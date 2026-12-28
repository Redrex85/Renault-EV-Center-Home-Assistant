"""Carica intelligente: collega smart_charge.py a Home Assistant e alla wallbox.

Tre modalità (select "smart_charge"): "spenta", "prova" (calcola e registra, nessun
comando) e "attiva" (avvia e ferma la wallbox). Le forzature dell'utente ("carica
ora", "salta stanotte", "porta al 100%") valgono anche senza la modalità attiva.

La decisione passa da _smart_want e _smart_drive, chiamate da _charge_schedule: finché
decidono loro, il programma a orario fisso non interviene. La GSE resta sopra tutto.
"""
from __future__ import annotations

import asyncio
import logging
import math
from datetime import datetime, timedelta
from statistics import median
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from . import smart_charge as sc
from .const import (
    CONF_PRICE_F1,
    CONF_PRICE_F2,
    CONF_PRICE_F3,
    CONF_PRICE_FORECAST,
    CONF_WB_MAX_CURRENT,
    CONF_WB_POWER,
    CONF_WB_STATE,
    DEFAULT_SMART_MIN,
    SMART_ATTIVA,
    SMART_MODES,
    SMART_PROVA,
    SMART_SPENTA,
)
from .departures import MODE_PLUS, need_for, next_departure
from .shadow import _f

_LOGGER = logging.getLogger(__name__)

EVENTO_APP = "mobile_app_notification_action"
AZIONI = ("ora", "salta", "pieno", "annulla")
MARGINE_S = 1800             # la carica finisce mezz'ora prima della partenza
ORIZZONTE_S = 72 * 3600      # non si pianifica oltre tre giorni
SOC_EMERGENZA = 20.0         # sotto questa carica si parte subito, a qualunque prezzo
KW_DEFAULT = 3.0             # nessuna ricarica passata né limite noto: stima prudente
KW_CASA = 0.3                # consumo di base della casa tolto dal budget GSE
RIPROVA_S = 900              # attesa fra due avvii andati a vuoto
TENTATIVI = 3
MINIMO_S = 1800              # durata minima di un'accensione e di una pausa decise dal piano
PRESA_S = 600                # il SoC arriva dal cloud in ritardo: si aspetta dopo la spina
REGISTRO_MAX = 60
PREZZI_S = 3600              # aggiornamento dei prezzi letti con un servizio


class SmartMixin:
    """Metodi di RenaultMateCoordinator per la carica intelligente."""

    def _init_smart(self, opts: dict[str, Any]) -> None:
        elenco = opts.get(CONF_PRICE_FORECAST) or []
        self.price_forecast = [elenco] if isinstance(elenco, str) else [str(e) for e in elenco if e]
        self.price_bands = tuple(_f(opts.get(k)) for k in (CONF_PRICE_F1, CONF_PRICE_F2, CONF_PRICE_F3))
        self._smart: dict[str, Any] | None = None    # ultimo calcolo
        self._smart_key: tuple | None = None         # ingressi dell'ultimo calcolo
        self._smart_vuole: bool | None = None        # None: decide il programma a orario
        self._smart_try = {"n": 0, "ts": 0.0, "avviso": False}
        self._smart_da = {"acceso": 0.0, "spento": 0.0}  # ultimo cambio deciso dal piano
        self._presa_dal: float | None = None
        self._prezzi_srv: dict[str, dict[str, Any]] = {}
        self._prezzi_busy = False

    # -------------------------------------------------------------- impostazioni
    @property
    def smart_mode(self) -> str:
        """Modalità scelta; all'avvio, finché il select non c'è, vale quella salvata."""
        salvata = str(self.store.data["counters"].get("smart_mode") or SMART_PROVA)
        modo = self._setting_opt("smart_charge", salvata)
        return modo if modo in SMART_MODES else SMART_PROVA

    def _bands_on(self) -> bool:
        return all(p > 0 for p in self.price_bands)

    def _band_price(self, dt: datetime) -> float:
        return self.price_bands[int(sc.fascia(dt)[1]) - 1]

    # -------------------------------------------------------------- prezzi
    def _prezzi_piattaforma(self, ent: str) -> Any:
        """Voce di registro se i prezzi futuri si leggono solo con un servizio."""
        reg = er.async_get(self.hass).async_get(ent)
        return reg if reg and reg.platform in ("nordpool", "tibber") else None

    def _prezzi_entita(self) -> list[str]:
        return self.price_forecast or ([self.price_home_entity] if self.price_home_entity else [])

    def _righe_prezzi(self) -> tuple[list[tuple[float, float, float]], str, float | None]:
        """(prezzi, unità, prezzo di adesso) dalle entità configurate."""
        righe: list[tuple[float, float | None, float]] = []
        unita, adesso = "", None
        for ent in self._prezzi_entita():
            st = self.hass.states.get(ent)
            if st is None:
                continue
            sue = sc.prezzi_da_attributi(dict(st.attributes), dt_util.DEFAULT_TIME_ZONE)
            u = str(st.attributes.get("unit_of_measurement") or "")
            if not sue and (salvati := self._prezzi_srv.get(ent)):
                sue, u = salvati["righe"], salvati["unita"]
            righe += sue
            unita = unita or u
            if adesso is None and st.state not in (STATE_UNKNOWN, STATE_UNAVAILABLE):
                adesso = _f(st.state, None)
        return sc.unisci(righe), unita, adesso

    def _smart_prices_refresh(self, now: datetime) -> None:
        """Nord Pool e Tibber ufficiali: i prezzi futuri arrivano da un servizio."""
        if self._prezzi_busy or self.smart_mode == SMART_SPENTA:
            return
        da_leggere = []
        for ent in self._prezzi_entita():
            voce = self._prezzi_srv.get(ent)
            if voce and now.timestamp() - voce["ts"] < (PREZZI_S if voce["righe"] else 600):
                continue
            st = self.hass.states.get(ent)
            reg = self._prezzi_piattaforma(ent)
            if reg and st and not sc.prezzi_da_attributi(dict(st.attributes), dt_util.DEFAULT_TIME_ZONE):
                da_leggere.append((ent, reg))
        if da_leggere:
            self._prezzi_busy = True
            self.hass.async_create_task(self._prezzi_leggi(da_leggere, now))

    async def _prezzi_leggi(self, elenco: list[tuple[str, Any]], now: datetime) -> None:
        tz = dt_util.DEFAULT_TIME_ZONE
        try:
            for ent, reg in elenco:
                righe: list = []
                try:
                    async with asyncio.timeout(20):
                        if reg.platform == "nordpool":
                            for giorno in (now.date(), now.date() + timedelta(days=1)):
                                res = await self.hass.services.async_call(
                                    "nordpool", "get_prices_for_date",
                                    {"config_entry": reg.config_entry_id, "date": giorno.isoformat()},
                                    blocking=True, return_response=True) or {}
                                zona = str(reg.unique_id).split("-")[0]
                                righe += sc.righe_prezzo(res.get(zona) or next(iter(res.values()), []), tz)
                            unita = "EUR/MWh"
                        else:
                            oggi = dt_util.start_of_local_day(now)
                            res = await self.hass.services.async_call(
                                "tibber", "get_prices",
                                {"start": oggi.isoformat(), "end": (oggi + timedelta(days=2)).isoformat()},
                                blocking=True, return_response=True) or {}
                            case = list((res.get("prices") or {}).values())
                            righe, unita = sc.righe_prezzo(case[0] if case else [], tz), "EUR/kWh"
                except Exception as err:  # noqa: BLE001
                    _LOGGER.debug("Prezzi futuri non letti da %s: %s", ent, err)
                    unita = ""
                vecchi = self._prezzi_srv.get(ent) or {}
                self._prezzi_srv[ent] = {
                    "ts": now.timestamp(), "unita": unita or vecchi.get("unita", ""),
                    "righe": sc.unisci(righe) if righe else vecchi.get("righe", [])}
            self._smart_key = None  # si ricalcola al prossimo giro
        finally:
            self._prezzi_busy = False

    def _prezzi_fonte(self, now: datetime):
        """(funzione prezzo(t) → (prezzo, pubblicato), fonte, costo mostrabile)."""
        t0 = now.timestamp()
        righe, unita, adesso = self._righe_prezzi()
        if any(b > t0 for _, b, _ in righe):
            seg, noto = sc.in_euro(righe, unita, t0, adesso)
            medio = median(p for _, _, p in seg)

            def da_previsione(t: float) -> tuple[float, bool]:
                p = sc.prezzo_a(seg, t)
                if p is not None:
                    return p, True
                # non ancora pubblicato: la stessa ora dei giorni prima
                for g in (1, 2, 3):
                    p = sc.prezzo_a(seg, t - g * 86400)
                    if p is not None:
                        return p, False
                return medio, False

            return da_previsione, "previsione", noto
        tz = dt_util.DEFAULT_TIME_ZONE
        if self._bands_on():
            return (lambda t: (self._band_price(datetime.fromtimestamp(t, tz)), True)), "fasce", True
        prezzo = self._home_price()
        return (lambda t: (prezzo, True)), "fisso", True

    # -------------------------------------------------------------- calcolo
    def _charge_kw(self) -> float:
        """Potenza attesa, a scatti e per difetto: pochi watt di differenza fra una
        ricarica e l'altra non devono cambiare il piano a metà notte."""
        kw = self._charge_kw_visti()
        passo = 0.5 if kw >= 3 else 0.25
        return max(math.floor(kw / passo + 1e-6) * passo, 1.0)

    def _charge_kw_visti(self) -> float:
        """Ricariche passate a casa, poi ultima potenza vista, poi limite della wallbox."""
        viste = [_f(c.get("potenza_media_kw")) for c in reversed(self.store.data.get("charges") or [])
                 if str(c.get("tipo")) in ("Casa", "Fotovoltaico") and _f(c.get("kwh")) >= 2]
        viste = [p for p in viste if 1.0 <= p <= 22.0][:5]
        if viste:
            return median(viste)
        # l'ultima potenza vista resta valida anche a carica ferma: senza, il piano
        # cambierebbe lunghezza a ogni stop
        ultima = _f(self.store.data["counters"].get("smart_kw"))
        if ultima > 1.0:
            return min(ultima, 22.0)
        st = self.hass.states.get(self.opts.get(CONF_WB_MAX_CURRENT) or "")
        amps = _f(st.state) if st is not None else 0.0
        return min(amps * 230.0 / 1000.0, 22.0) if amps >= 6 else KW_DEFAULT

    def _slot_kw(self, kw: float):
        """Potenza disponibile a un'ora data: con la GSE attiva vale il suo limite."""
        if not self._gse_active():
            return lambda t: kw
        tz, minimo = dt_util.DEFAULT_TIME_ZONE, 6 * self.gse_wpa / 1000.0

        def con_gse(t: float) -> float:
            libera = self._gse_limite_kw(datetime.fromtimestamp(t, tz)) - KW_CASA
            return min(kw, libera) if libera >= minimo else 0.0

        return con_gse

    def _smart_build(self, data: dict[str, Any], now: datetime) -> dict[str, Any]:
        """Il piano per la prossima partenza, o il motivo per cui non c'è."""
        dep = next_departure(now, self._dep_stats or {}, reserve_km=self.reserve_km)
        if dep is None:
            return {"stato": "impara"}
        battery = _f(data.get("battery"), 0.0)
        if not 0 < battery <= 100:
            return {"stato": "soc_ignoto"}
        stat, cap, eff = self.dep_stat, self._eff_capacity(), max(self.charging_eff, 0.5)
        minimo = self._setting_num("smart_min", DEFAULT_SMART_MIN)
        need = need_for(stat, self.reserve_km, battery, cap, stat.consumption if stat else None,
                        efficiency=eff, mode=MODE_PLUS)
        tetto = self.target_soc
        obiettivo = tetto if self._ov_pieno() else min(math.ceil(max(need.target_soc, minimo)), tetto)
        manca = obiettivo - battery
        out: dict[str, Any] = {
            "stato": "basta", "partenza": dep.timestamp(), "obiettivo": round(obiettivo),
            "km": round(need.km), "corto": need.target_soc > tetto + 0.5 or not need.reachable,
            "kwh": 0.0, "piano": sc.Piano()}
        t0, tp = now.timestamp(), dep.timestamp()
        prezzo, out["fonte"], out["costo_noto"] = self._prezzi_fonte(now)
        fine = min(tp - MARGINE_S if tp - MARGINE_S > t0 + sc.QUARTO else tp, t0 + ORIZZONTE_S)
        tz = dt_util.DEFAULT_TIME_ZONE
        fuori = None
        if out["fonte"] == "fisso":
            # prezzo uguale a tutte le ore: si preferisce la finestra del programma
            prog = (self.store.data.get("schedule") or {}).get("ricarica") or {}
            da = str(prog.get("inizio") or "")[:5] or self._setting_time("charge_start_time", self.charge_start_time)[:5]
            al = str(prog.get("fine") or "")[:5] or self._setting_time("charge_stop_time", self.charge_stop_time)[:5]

            def fuori(t: float) -> int:
                h = datetime.fromtimestamp(t, tz).strftime("%H:%M")
                return 0 if (da <= h < al if da <= al else h >= da or h < al) else 1

        slots = sc.crea_slot(t0, fine, prezzo, self._slot_kw(self._charge_kw()), fuori)
        in_corso = bool(data.get("charging")) or self._wb_eroga()
        # sotto l'1,5% non si riparte, ma una carica in corso arriva fino in fondo
        if manca >= 1.5 or (in_corso and manca > 0):
            out["stato"] = "piano"
            out["kwh"] = manca / 100.0 * cap / eff
            out["piano"] = sc.scegli(slots, out["kwh"], in_corso=in_corso)
        out["ore"] = self._smart_ore(slots, out["piano"])
        return out

    @staticmethod
    def _smart_ore(slots: list[sc.Slot], piano: sc.Piano) -> list[list]:
        """Prezzo ora per ora per il grafico: [istante, prezzo, pubblicato, minuti in carica]."""
        ore: dict[int, list] = {}
        for s in slots:
            h = int(s.t0 // 3600) * 3600
            if h - slots[0].t0 > 36 * 3600:
                break
            r = ore.setdefault(h, [0.0, 0.0, True, 0.0])
            d = s.t1 - s.t0
            r[0] += s.prezzo * d
            r[1] += d
            r[2] = r[2] and s.noto
            r[3] += sum(max(0.0, min(s.t1, b) - max(s.t0, a)) for a, b in piano.blocchi)
        return [[h, round(r[0] / r[1], 4), r[2], round(r[3] / 60)] for h, r in sorted(ore.items())]

    # -------------------------------------------------------------- forzature
    def _ov(self, now: datetime | None = None) -> dict[str, Any] | None:
        """Forzatura in vigore; tolta quando scade o l'auto viene staccata."""
        counters = self.store.data["counters"]
        ov = counters.get("smart_ov")
        if not isinstance(ov, dict):
            return None
        scaduta = (now or dt_util.now()).timestamp() >= _f(ov.get("fino"))
        if not scaduta and ov.get("tipo") != "salta":
            plug = self._plug_connected()
            if plug is True and not ov.get("collegata"):
                ov["collegata"] = True
                self.persist(force=True)
            scaduta = ((plug is False and bool(ov.get("collegata")) and not self._wb_eroga())
                       or (plug is None and not self._car_at_home()))
        if scaduta:
            counters.pop("smart_ov", None)
            self.persist(force=True)
            return None
        return ov

    def _ov_pieno(self) -> bool:
        ov = self.store.data["counters"].get("smart_ov")
        return isinstance(ov, dict) and bool(ov.get("pieno"))

    def _smart_plans(self) -> bool:
        """La carica intelligente comanda davvero e ha un piano."""
        return (self.smart_mode == SMART_ATTIVA and self._smart is not None
                and self._smart["stato"] in ("piano", "basta"))

    async def smart_action(self, azione: str) -> str:
        """Forzatura chiesta dal pannello, da un servizio o da una notifica; torna l'esito."""
        if azione not in AZIONI:
            raise ServiceValidationError(f"Azione non valida: {azione}")
        now = dt_util.now()
        counters = self.store.data["counters"]
        vecchia = self._ov(now) or {}
        if azione == "annulla":
            counters.pop("smart_ov", None)
            esito = self._tr("ov_annulla")
        elif azione == "salta":
            # la notte che viene (o quella in corso): fino a mezzogiorno
            giorno = now if now.hour < 6 else now + timedelta(days=1)
            fino = giorno.replace(hour=12, minute=0, second=0, microsecond=0)
            counters["smart_ov"] = {"tipo": "salta", "fino": fino.timestamp()}
            esito = self._tr("ov_salta", ora=fino.strftime("%d/%m %H:%M"))
        else:
            if not (self.charge_start_button or self.wb_stop_switch):
                raise ServiceValidationError(self._tr("ov_no_cmd"))
            pieno = azione == "pieno" or bool(vecchia.get("pieno"))
            # "porta al 100%" segue un piano o un programma, se c'è; se no parte subito
            segue = azione == "pieno" and vecchia.get("tipo") != "ora" and (
                self._smart_plans() or self._switch_on("charge_sched"))
            tetto = 100.0 if pieno else self._setting_num("target", self._cfg_target_soc)
            soc = _f((self.data or {}).get("battery"), 0.0)
            if soc >= tetto:
                return self._tr("ov_gia", soc=round(soc))
            if not segue and not self.charge_start_button:
                raise ServiceValidationError(self._tr("ov_no_cmd"))
            counters["smart_ov"] = {
                "tipo": "piano" if segue else "ora", "pieno": pieno,
                "fino": (now + timedelta(hours=36 if pieno else 24)).timestamp(),
                "collegata": self._plug_connected() is True}
            if pieno:
                await self._full_target()
            pronta = self._plug_connected() is not False and self._car_at_home()
            esito = self._tr("ov_pieno" if segue else "ov_ora" if pronta else "ov_ora_spina",
                             soc=round(tetto))
        self._smart_key = None
        self._smart_try = {"n": 0, "ts": 0.0, "avviso": False}
        self._smart_da = {"acceso": 0.0, "spento": 0.0}
        self._stop_ts = 0.0
        self.persist(force=True)
        await self.async_request_refresh()
        return esito

    async def _full_target(self) -> None:
        """Anche l'auto ha un suo limite: per arrivare al 100% va alzato, e poi rimesso."""
        counters = self.store.data["counters"]
        if not self.charge_target_number or counters.get("full_memo"):
            return
        cur, _ = self._target_state()
        abbassato = counters.pop("target_memo", None)
        orig = _f(abbassato.get("orig"), None) if isinstance(abbassato, dict) else cur
        if orig is None or orig >= 99.5:
            return
        counters["full_memo"] = {"orig": orig, "ts": dt_util.now().timestamp()}
        await self._set_target(100)

    async def _full_restore(self, now: datetime) -> None:
        """Finita la carica al 100%: rimette il limite dell'auto scelto dall'utente."""
        counters = self.store.data["counters"]
        memo = counters.get("full_memo")
        if not isinstance(memo, dict) or self._ov_pieno():
            return
        orig = _f(memo.get("orig"), None)
        abbassato = counters.get("target_memo")
        if isinstance(abbassato, dict):      # uno stop l'ha abbassato: ripristina lui
            counters["target_memo"] = {**abbassato, "orig": orig}
        elif orig is not None and self.charge_target_number:
            cur, _ = self._target_state()
            if cur is None:
                return                       # non leggibile: si riprova
            if cur >= 99.5 or now.timestamp() - _f(memo.get("ts")) < RIPROVA_S:
                await self._set_target(orig)
        counters.pop("full_memo", None)
        self.persist(force=True)

    # -------------------------------------------------------------- decisione e comandi
    def _sun_up(self, now: datetime) -> bool:
        st = self.hass.states.get("sun.sun")
        return st.state == "above_horizon" if st is not None else 8 <= now.hour < 18

    def _smart_want(self, data: dict[str, Any], now: datetime) -> tuple[bool | None, str]:
        """(True carica, False ferma, None decide il programma a orario), motivo."""
        battery = _f(data.get("battery"), 0.0)
        in_corso = bool(data.get("charging")) or self._wb_eroga()
        ov = self._ov(now)
        if "select.smart_charge" not in self.setting_ids and (ov or self.smart_mode == SMART_ATTIVA):
            return None, "attesa"            # obiettivo e interruttori non sono ancora leggibili
        if ov and ov["tipo"] == "salta":
            return False, "salta"
        if ov and ov["tipo"] == "ora" and battery > 0:
            if battery < self.target_soc:
                return True, "ora"
            if not in_corso and not ov.get("pieno"):
                self.store.data["counters"].pop("smart_ov", None)
                self.persist(force=True)
            return False, "ora"
        if not self._smart_plans() or not self.charge_start_button or not self._stop_entity():
            return None, ""
        if battery < SOC_EMERGENZA:
            return True, "minimo"
        piano, ts = self._smart["piano"], now.timestamp()
        if piano.attivo(ts):
            # appena fermata: si riparte fra un po', se il tempo per la partenza basta
            if not in_corso and piano.basta and ts - self._smart_da["spento"] < MINIMO_S:
                return False, "piano"
            return True, "piano"
        if in_corso and self._smart["stato"] == "piano" and ts - self._smart_da["acceso"] < MINIMO_S:
            return True, "piano"             # niente accensioni di pochi minuti
        if (in_corso and battery < self.target_soc and self._switch_on("balance")
                and self.balance_grid_sensor and self._sun_up(now)):
            return True, "sole"              # di giorno la regola il bilanciamento solare
        return False, "piano"

    def _da_fermare(self, data: dict[str, Any]) -> bool:
        """C'è una carica da fermare: se la wallbox parla, conta lei.

        L'auto dice "in carica" ancora per minuti dopo lo stop: ripetere il comando a un
        pulsante che fa da avvio e da stop riaccenderebbe la wallbox.
        """
        letture = [self.hass.states.get(self.opts.get(k) or "") for k in (CONF_WB_STATE, CONF_WB_POWER)]
        if any(st is not None and st.state not in (STATE_UNKNOWN, STATE_UNAVAILABLE, "") for st in letture):
            return self._wb_eroga()
        return bool(data.get("charging"))

    async def _smart_drive(self, data: dict[str, Any], now: datetime, vuole: bool,
                           motivo: str) -> None:
        """Porta la wallbox nello stato voluto, senza ripetere i comandi a raffica."""
        ts, battery = now.timestamp(), _f(data.get("battery"), 0.0)
        eroga = self._wb_eroga()
        in_corso = bool(data.get("charging")) or eroga
        plug, prova = self._plug_connected(), self._smart_try
        self._sched_stop = not vuole
        self.store.data["counters"].pop("gse_attesa", None)
        if not vuole:
            self._smart_try = {"n": 0, "ts": 0.0, "avviso": False}
            if not self._da_fermare(data):
                self._stop_ts = 0.0
            elif (self._car_at_home() and not (eroga and plug is False) and self._stop_entity()
                    and ts - self._stop_ts >= RIPROVA_S / 3):
                # con la spina staccata la wallbox sta caricando un'altra auto
                self._stop_ts = ts
                if motivo == "piano":
                    self._smart_da["spento"] = ts
                await self._wb_charge(False, battery)
            return
        self._stop_ts = 0.0
        if in_corso:
            prova["ts"] = ts                 # fermata da qualcuno: si aspetta prima di riavviare
            return
        if plug is False or not self._car_at_home() or not self.charge_start_button:
            prova.update(n=0, ts=0.0)
            return
        if self._gse_no_start() or ts - prova["ts"] < RIPROVA_S:
            return
        # un pulsante senza letture dalla wallbox è un toggle alla cieca: una volta sola
        cieca = not self.charge_start_button.startswith("switch.") and not (
            self.opts.get(CONF_WB_STATE) or self.opts.get(CONF_WB_POWER))
        if prova["n"] >= (1 if cieca else TENTATIVI):
            if not prova["avviso"]:
                prova["avviso"] = True
                await self._send_notify(self._tr("sm_fail_title"), self._tr("sm_fail_body", soc=round(battery)))
            return
        prova.update(n=prova["n"] + 1, ts=ts)
        self._smart_da["acceso"] = ts if motivo == "piano" else 0.0
        self._set_gse_paused(False)
        _LOGGER.info("Carica intelligente: avvio (%s), tentativo %s", motivo, prova["n"])
        await self._press_start()

    async def _smart_tick(self, data: dict[str, Any], now: datetime) -> None:
        """A ogni lettura: scadenza delle forzature, piano, registro, stato per il pannello."""
        counters = self.store.data["counters"]
        modo = self.smart_mode
        if counters.get("smart_mode") != modo:
            counters["smart_mode"] = modo
            self.persist(force=True)
        ora = self._wb_power_kw()
        if ora > 1.0 and self._car_at_home() and self._plug_connected() is not False:
            vecchia = _f(counters.get("smart_kw"))
            if abs(ora - vecchia) > 0.5:
                counters["smart_kw"] = round(ora, 1)
        ov = self._ov(now)
        await self._full_restore(now)
        self._smart_prices_refresh(now)
        if modo == SMART_SPENTA:
            self._smart = self._smart_key = None
        else:
            dep = next_departure(now, self._dep_stats or {}, reserve_km=self.reserve_km)
            key = (modo, int(now.timestamp() // sc.QUARTO), _f(data.get("battery")), self.target_soc,
                   self._setting_num("smart_min", DEFAULT_SMART_MIN), self._plug_connected(),
                   bool(data.get("charging")) or self._wb_eroga(), dep, repr(ov),
                   # prezzi nuovi (quelli di domani escono nel pomeriggio): piano nuovo
                   tuple(st.last_updated for e in self._prezzi_entita() if (st := self.hass.states.get(e))))
            if key != self._smart_key:
                self._smart, self._smart_key = self._smart_build(data, now), key
            self._smart_registra(data, now)
        data["smart"] = self._smart_info(data, now, ov)
        await self._smart_avviso(now)

    # -------------------------------------------------------------- registro
    def _smart_registra(self, data: dict[str, Any], now: datetime) -> None:
        """Un piano per ogni volta che l'auto viene collegata, da confrontare con la realtà."""
        plug, ts = self._plug_connected(), now.timestamp()
        log = self.store.data.setdefault("smart_log", [])
        aperto = log[-1] if log and not log[-1].get("fino") else None
        if plug is None:
            return
        if not plug or not self._car_at_home():
            self._presa_dal = None
            if aperto and not self._wb_eroga():
                aperto.update(fino=ts, soc1=_f(data.get("battery")))
                self.persist(force=True)
            return
        self._presa_dal = self._presa_dal or ts
        s = self._smart
        if aperto or not s or s["stato"] not in ("piano", "basta") or ts - self._presa_dal < PRESA_S:
            return
        p = s["piano"]
        log.append({"da": ts, "modo": self.smart_mode, "soc0": _f(data.get("battery")),
                    "partenza": s["partenza"], "obiettivo": s["obiettivo"], "kwh": round(p.kwh, 2),
                    "costo": round(p.costo, 3) if s["costo_noto"] else None,
                    "blocchi": [[round(a), round(b)] for a, b in p.blocchi]})
        del log[:-REGISTRO_MAX]
        self.persist(force=True)

    def _smart_registro(self) -> list[dict[str, Any]]:
        """Ultimi confronti chiusi: piano contro ricariche registrate nello stesso periodo."""
        out = []
        for r in reversed(self.store.data.get("smart_log") or []):
            if not r.get("fino"):
                continue
            vere = [c for c in self.store.data.get("charges") or []
                    if r["da"] - PRESA_S - 60 <= _f(c.get("end_ts")) <= r["fino"] + 1800
                    and str(c.get("tipo")) != "Pubblica"]
            out.append({**r, "kwh_veri": round(sum(_f(c.get("kwh")) for c in vere), 2),
                        "costo_vero": round(sum(_f(c.get("costo")) for c in vere), 2)})
            if len(out) == 14:
                break
        return out

    def _smart_info(self, data: dict[str, Any], now: datetime, ov: dict | None) -> dict[str, Any]:
        """Stato e attributi del sensore "Carica intelligente"."""
        s, modo = self._smart, self.smart_mode
        in_corso = bool(data.get("charging")) or self._wb_eroga()
        plug = self._plug_connected()

        def iso(t: float) -> str:
            return datetime.fromtimestamp(t, dt_util.DEFAULT_TIME_ZONE).isoformat(timespec="minutes")

        if ov and ov["tipo"] == "salta":
            stato = "saltata"
        elif ov and ov["tipo"] == "ora":
            stato = "subito"
        elif modo == SMART_SPENTA or s is None:
            stato = "spenta"
        elif s["stato"] != "piano":
            stato = s["stato"]
        elif not self._car_at_home():
            stato = "fuori_casa"
        elif plug is False:
            stato = "da_collegare"
        elif in_corso and s["piano"].attivo(now.timestamp()):
            stato = "in_corso"
        else:
            stato = "programmata"
        info: dict[str, Any] = {
            "stato": stato, "modo": modo, "pieno": self._ov_pieno(),
            "comandi": bool(self.charge_start_button and self._stop_entity()),
            "avvio": bool(self.charge_start_button), "spina": plug,
            "casa": self._car_at_home(),
            "forzatura": ov["tipo"] if ov else None, "fino": iso(ov["fino"]) if ov else None,
            "minimo": round(self._setting_num("smart_min", DEFAULT_SMART_MIN)),
            "registro": [{**r, "da": iso(r["da"]), "fino": iso(r["fino"]), "partenza": iso(r["partenza"]),
                          "blocchi": [[iso(a), iso(b)] for a, b in r.get("blocchi") or []]}
                         for r in self._smart_registro()]}
        if s and "piano" in s:
            p = s["piano"]
            info.update({
                "partenza": iso(s["partenza"]), "obiettivo": s["obiettivo"], "km": s["km"],
                "corto": s["corto"], "basta": p.basta, "stimato": p.stimato, "fonte": s["fonte"],
                "kwh": round(p.kwh, 1), "costo": round(p.costo, 2) if s["costo_noto"] else None,
                "prezzo_noto": s["costo_noto"],
                "piano": [{"inizio": iso(a), "fine": iso(b)} for a, b in p.blocchi],
                "ore": s["ore"]})
        return info

    # -------------------------------------------------------------- notifiche
    async def _smart_avviso(self, now: datetime) -> None:
        """La sera, con l'auto collegata: quando caricherà, con i pulsanti per cambiare."""
        s = self._smart
        if (not self.notify_service or not self._smart_plans() or not self._switch_on("notify_ready")
                or self._plug_connected() is not True or not self._car_at_home()
                or not s["piano"].blocchi or self._ov(now)):
            return
        counters = self.store.data["counters"]
        oggi = now.date().isoformat()
        if (now.strftime("%H:%M") < self.notify_ready_time or counters.get("last_smart") == oggi
                or s["partenza"] - now.timestamp() > 86400):
            return
        counters["last_smart"] = oggi
        self.persist(force=True)
        tz, p = dt_util.DEFAULT_TIME_ZONE, s["piano"]

        def hm(t: float) -> str:
            return datetime.fromtimestamp(t, tz).strftime("%H:%M")

        testo = self._tr("sm_plan_body", ore=", ".join(f"{hm(a)}–{hm(b)}" for a, b in p.blocchi),
                         soc=s["obiettivo"], ora=hm(s["partenza"]))
        if s["costo_noto"] and p.costo > 0:
            testo += "\n" + self._tr("sm_plan_cost", kwh=round(p.kwh, 1), costo=f"{p.costo:.2f}")
        if s["corto"] or not p.basta:
            testo += "\n" + self._tr("sm_plan_short")
        await self._send_notify(self._tr("sm_plan_title"), testo, ("ora", "salta", "pieno"))

    def _notify_buttons(self, azioni: tuple[str, ...]) -> dict[str, Any] | None:
        """Pulsanti per l'app di Home Assistant; gli altri servizi notify non li conoscono."""
        servizio = self.notify_service.split(".", 1)[-1]
        if not azioni or not servizio.startswith("mobile_app_"):
            return None
        if not (self.charge_start_button or self.wb_stop_switch):
            return None                      # senza comandi i pulsanti non farebbero niente
        return {"actions": [{"action": f"REC_{a.upper()}_{self.entry.entry_id}",
                             "title": self._tr(f"act_{a}")} for a in azioni]}

    def smart_listen(self):
        """Ascolta i pulsanti premuti sulle notifiche; torna la funzione per smettere."""
        return self.hass.bus.async_listen(EVENTO_APP, self._on_notify_action)

    @callback
    def _on_notify_action(self, event) -> None:
        nome = str(event.data.get("action") or "")
        azione = next((a for a in AZIONI if nome == f"REC_{a.upper()}_{self.entry.entry_id}"), None)
        if azione:
            self.hass.async_create_task(self._notify_action(azione))

    async def _notify_action(self, azione: str) -> None:
        try:
            esito = await self.smart_action(azione)
        except ServiceValidationError as err:
            esito = str(err)
        ov = self.store.data["counters"].get("smart_ov")
        await self._send_notify(self._tr("ov_title"), esito, ("annulla",) if ov else ())
