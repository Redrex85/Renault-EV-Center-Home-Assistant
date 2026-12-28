"""Persistenza su file (viaggi, ricariche, storico giornaliero, contatori)."""
from __future__ import annotations

import logging
import math
import re
from datetime import date
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.storage import Store

_RE_DATA = re.compile(r"^\d{4}-\d{2}-\d{2}$")

_LOGGER = logging.getLogger(__name__)

STORAGE_VERSION = 1
SAVE_DELAY = 10
# chiavi create a runtime dal coordinator: senza salvarle si perdono a ogni riavvio
EXTRA_KEYS = {"migrations": dict, "auto_states": dict, "geocache": dict, "pos_history": list,
              "smart_log": list}

# contatori che sono DATI (meter, viaggio, giornata): l'import li prende dal file.
# Gli altri (ultime notifiche inviate, pause, target ricordato) restano quelli in corso.
_DATA_COUNTERS = re.compile(r"^(cost_total|trip|today_rec|vamp_ref|pct_(up|down)|(km|wb|cost|kwh)_.+)$")


def _is_num(v: Any) -> bool:
    """Numero utilizzabile nei calcoli: finito e di grandezza plausibile."""
    return (isinstance(v, (int, float)) and not isinstance(v, bool)
            and math.isfinite(v) and abs(v) <= 1e12)


def _to_num(v: Any, default: float | None) -> float | None:
    if _is_num(v):
        return v
    try:
        f = float(v)
    except (TypeError, ValueError, OverflowError):
        return default
    return f if _is_num(f) else default


def _clean(rec: Any, num: str = "", opt: str = "", txt: str = "") -> dict[str, Any]:
    """Copia di un record con i campi presenti riportati al tipo giusto.

    `num`: numeri (non validi → 0), `opt`: numeri facoltativi (→ None), `txt`: testi.
    Si correggono i campi, non si butta il record: i dati dell'utente restano.
    """
    out = dict(rec) if isinstance(rec, dict) else {}
    for keys, default in ((num, 0.0), (opt, None)):
        for k in keys.split():
            if k in out and not (out[k] is None and default is None):
                out[k] = _to_num(out[k], default)
    for k in txt.split():
        if k in out and not isinstance(out[k], str):
            out[k] = str(out[k]) if _is_num(out[k]) else ""
    for k in out:
        if k.startswith("gps"):
            gps = out[k]
            ok = isinstance(gps, dict) and _is_num(gps.get("lat")) and _is_num(gps.get("lon"))
            out[k] = gps if ok else {}
    return out


def _records(value: Any) -> list[dict]:
    return [r for r in value if isinstance(r, dict)] if isinstance(value, list) else []


def _clean_trip(t: dict) -> dict:
    out = _clean(t, num="km kwh_consumati durata_min kwh_per_100km batteria_delta batteria_inizio "
                        "batteria_fine mileage_inizio mileage_fine costo_stimato",
                 opt="temp_est",
                 txt="data ora_inizio ora_fine zona_partenza zona_arrivo luogo_partenza "
                     "luogo_arrivo paese_partenza paese_arrivo verifica carica_precedente")
    for k, v in (("km", 0.0), ("data", ""), ("ora_inizio", "")):
        out.setdefault(k, v)
    return out


def _clean_charge(c: dict) -> dict:
    out = _clean(c, num="kwh costo durata_min km soc_start soc_end potenza_media_kw "
                        "potenza_max_kw src_fv src_bat src_rete end_ts _merged efficienza "
                        "perdite_kwh rete_kwh batteria_kwh",
                 txt="data ora_inizio ora_fine tipo zona note luogo paese")
    for k, v in (("kwh", 0.0), ("data", ""), ("ora_inizio", "")):
        out.setdefault(k, v)
    if "_split_parts" in out:
        out["_split_parts"] = [_clean_charge(p) for p in _records(out["_split_parts"])]
    return out


def _clean_day(d: Any) -> dict:
    return _clean(d, num="km kwh pct eff vamp drain prezzo_carburante",
                  opt="soc_start soc_end temp", txt="data")


def _clean_counters(raw: dict) -> dict[str, Any]:
    out = dict(raw)
    for k, v in raw.items():
        if k == "cost_total":
            out[k] = _to_num(v, 0.0)
        elif k == "today_rec":
            out[k] = _clean_day(v)
        elif k == "trip":
            out[k] = _clean(v, num="mileage_start battery_start ts_start ts_last_change "
                                   "mono_start mono_last_change mileage_now battery_now",
                            opt="lat_start lon_start", txt="zone_start")
        elif k.startswith(("km_", "wb_", "kwh_", "pct_", "cost_")):
            out[k] = _clean(v, num="value last", opt="baseline ref_last", txt="key dir")
        elif k == "balance_last":
            out[k] = _clean(v)
    return out


def _clean_session(raw: Any) -> dict[str, Any] | None:
    """Ricarica in corso: senza un istante di inizio valido non è recuperabile."""
    if not isinstance(raw, dict):
        return None
    out = _clean(raw, num="start_ts soc_start soc_now kwh_accum wb_accum fv_accum bat_accum "
                          "rete_accum ts_last power_max_kw power_kw odometro_inizio "
                          "cost_accum kwh_priced id",
                 opt="counter_start total_start prezzo", txt="zone")
    if not 0 < (out.get("start_ts") or 0) < 4e9:
        return None
    out["id"] = int(out.get("id") or out["start_ts"])
    return out


def _clean_piano(r: dict) -> dict | None:
    """Riga del registro della carica intelligente; None se manca un istante valido."""
    out = _clean(r, num="da soc0 soc1 partenza obiettivo kwh", opt="fino costo", txt="modo")
    if not all(0 < (out.get(k) or 0) < 4e9 for k in ("da", "partenza")):
        return None
    if out.get("fino") is not None and not 0 < out["fino"] < 4e9:
        return None
    out["blocchi"] = [b[:2] for b in out.get("blocchi") or [] if isinstance(b, list)
                      and len(b) >= 2 and all(_is_num(x) and 0 < x < 4e9 for x in b[:2])] \
        if isinstance(out.get("blocchi"), list) else []
    return out


def _clean_settings(raw: Any, numbers: str, texts: str) -> dict[str, Any]:
    """Dizionari di impostazioni: un valore non valido si toglie (torna il default)."""
    out = dict(raw) if isinstance(raw, dict) else {}
    for k in numbers.split():
        if k in out:
            v = _to_num(out[k], None)
            if v is None:
                out.pop(k)
            else:
                out[k] = v
    for k in texts.split():
        if k in out and not isinstance(out[k], str):
            out.pop(k)
    return out


def unique_ids(records: list[dict], sessions: list[dict] | None = None) -> bool:
    """Rinumera gli id doppi o non validi: il primo resta, l'ordine non cambia.

    Vale anche per i pezzi di una ricarica fusa, che "Separa" rimette in elenco.
    Modifica i record sul posto e ritorna True se ha cambiato qualcosa.
    """
    def _as_id(v: Any) -> int | None:
        n = _to_num(v, None)
        return int(n) if n is not None and n >= 0 and int(n) == n else None

    def _all(recs):
        for r in recs:
            yield r
            yield from r.get("_split_parts") or []

    presenti = {_as_id(r.get("id")) for r in _all(records)}
    visti: set[int] = set()
    changed = False

    def _fix(r: dict) -> None:
        nonlocal changed
        old = _as_id(r.get("id"))
        new = old
        if old is None or old in visti:
            new = old or 1
            while new in presenti or new in visti:
                new += 1
            # la sessione di salute della batteria segue la sua ricarica
            for s in sessions or []:
                if (old is not None and s.get("id") == old and s.get("data") == r.get("data")
                        and s.get("kwh") == r.get("kwh")):
                    s["id"] = new
                    break
        if type(r.get("id")) is not int or r["id"] != new:
            r["id"] = new
            changed = True
        visti.add(new)

    for r in records:
        _fix(r)
        parts = r.get("_split_parts") or []
        if parts:
            # il primo pezzo E' il record fuso: stesso id
            if parts[0].get("id") != r["id"]:
                parts[0]["id"] = r["id"]
                changed = True
            for p in parts[1:]:
                _fix(p)
    return changed




class MateStore:
    """Wrapper attorno a helpers.storage.Store per un solo entry."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._store = Store(hass, STORAGE_VERSION, f"renault_ev_center.{entry_id}")
        self.data: dict[str, Any] = {
            "trips": [],
            "charges": [],
            "daily": [],
            "counters": {},
            "health": {},
            "maintenance": [],
            "monthly_km": {},
            "scadenze": {},
            "install": {},
            "schedule": {},
            "charge_session": None,
            "shadow": {},
        }

    async def async_load(self) -> None:
        try:
            raw = await self._store.async_load()
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Store corrotto, riparto vuoto: %s", err)
            return
        if isinstance(raw, dict):
            new, rinumerati = self._sanitize(raw)
            self.data.update(new)
            if rinumerati:
                self.save()  # gli id nuovi devono restare gli stessi al prossimo avvio
        _LOGGER.debug("Store caricato: %d viaggi, %d ricariche, %d giorni",
                      len(self.data["trips"]), len(self.data["charges"]), len(self.data["daily"]))

    @staticmethod
    def export_payload(raw: Any) -> dict[str, Any]:
        """I dati dentro un export; rifiuta i file che non ne hanno l'aspetto."""
        if isinstance(raw, dict) and isinstance(raw.get("data"), dict):
            raw = raw["data"]
        if not isinstance(raw, dict) or not any(
                isinstance(raw.get(k), list) for k in ("trips", "charges", "daily")):
            raise ServiceValidationError("File non riconosciuto: nessun viaggio/ricarica/storico")
        return raw

    def apply_data(self, raw: Any) -> dict[str, int]:
        """Sostituisce i dati con quelli di un export (stessa sanificazione del load)."""
        # tutto pronto PRIMA di toccare i dati: se qualcosa fallisce restano com'erano
        new, _ = self._sanitize(self.export_payload(raw))
        cur = self.data
        counters = {k: v for k, v in new.get("counters", {}).items() if _DATA_COUNTERS.match(k)}
        counters.update({k: v for k, v in cur["counters"].items() if not _DATA_COUNTERS.match(k)})
        new["counters"] = counters
        # stato di QUESTA installazione, non del file
        new["charge_session"] = cur.get("charge_session")
        # le riparazioni dei dati valgono per il file; le scelte sulle scadenze per qui
        new["migrations"] = {**new.get("migrations", {}), **{
            k: v for k, v in cur.get("migrations", {}).items() if k.startswith("scad")}}
        new["geocache"] = {**new.get("geocache", {}), **cur.get("geocache", {})}
        new["auto_states"] = cur.get("auto_states", {})
        new.setdefault("pos_history", [])
        self.data.update(new)
        return {"trips": len(self.data["trips"]),
                "charges": len(self.data["charges"]),
                "daily": len(self.data["daily"]),
                "maintenance": len(self.data["maintenance"])}

    def _sanitize(self, raw: dict[str, Any]) -> tuple[dict[str, Any], bool]:
        """Dati letti (file o storage) resi sicuri per i calcoli, senza modificare `raw`."""
        def _dict(key: str) -> dict:
            v = raw.get(key)
            return v if isinstance(v, dict) else {}

        trips = [_clean_trip(t) for t in _records(raw.get("trips"))]
        charges = [_clean_charge(c) for c in _records(raw.get("charges"))]
        maintenance = [_clean(m, num="km costo", txt="data tipo note")
                       for m in _records(raw.get("maintenance"))]
        for m in maintenance:
            m.setdefault("data", "")
        for nome, items in (("viaggi", trips), ("ricariche", charges)):
            persi = len(raw.get("trips" if nome == "viaggi" else "charges") or []) - len(items)
            if persi > 0:
                _LOGGER.warning("Scartati %d %s illeggibili", persi, nome)

        health = _clean_settings(_dict("health"), "last_eff last_perdite_kwh last_rete_kwh "
                                 "last_batteria_kwh last_delta_pct soh_stimato", "")
        if "sessions" in health:
            health["sessions"] = [_clean(s, num="kwh eff perdite_kwh delta_pct", txt="data")
                                  for s in _records(health["sessions"])]
        schedule = {
            k: _clean_settings(v, "soc temperatura", "inizio fine modo")
            for k, v in _dict("schedule").items() if isinstance(v, dict)
        }
        for v in schedule.values():
            if not isinstance(v.get("giorni", []), list):
                v.pop("giorni")

        rinumerati = unique_ids(trips)
        rinumerati = unique_ids(charges, health.get("sessions")) or rinumerati
        rinumerati = unique_ids(maintenance) or rinumerati

        new: dict[str, Any] = {
            "trips": trips,
            "charges": charges,
            # una riga di storico senza data non è collocabile
            "daily": [_clean_day(d) for d in _records(raw.get("daily"))
                      if isinstance(d.get("data"), str)],
            "health": health,
            "maintenance": maintenance,
            "monthly_km": {str(k): _to_num(v, 0.0) for k, v in _dict("monthly_km").items()},
            "scadenze": _clean_settings(
                _dict("scadenze"), "tagliando_km gomme_km",
                "assicurazione bollo revisione tagliando_data gomme_data tagliando_mode"),
            "install": _clean_settings(_dict("install"), "odometer", "date mode"),
            "schedule": schedule,
            "shadow": _dict("shadow"),
            # sessione di ricarica in corso: deve sopravvivere al riavvio, altrimenti la
            # ricarica non viene mai registrata (nessun record, energia persa)
            "charge_session": _clean_session(raw.get("charge_session")),
        }
        if isinstance(raw.get("counters", {}), dict):
            new["counters"] = _clean_counters(_dict("counters"))
        for key, tipo in EXTRA_KEYS.items():
            if isinstance(raw.get(key), tipo):
                new[key] = raw[key]
        if "pos_history" in new:
            new["pos_history"] = _records(new["pos_history"])
        if "smart_log" in new:
            new["smart_log"] = [r for r in map(_clean_piano, _records(new["smart_log"])) if r]
        return new, rinumerati

    def _payload(self) -> dict[str, Any]:
        # forma identica a quella letta da async_load: contatori/install/schedule
        # devono restare annidati, altrimenti al riavvio tornano vuoti
        return {
            "trips": self.data["trips"][-2000:],
            "charges": self.data["charges"][-2000:],
            "daily": self.data["daily"][-365:],
            "counters": self.data["counters"],
            "health": self.data.get("health", {}),
            "maintenance": self.data.get("maintenance", [])[-200:],
            "monthly_km": self.data.get("monthly_km", {}),
            "scadenze": self.data.get("scadenze", {}),
            "install": self.data.get("install", {}),
            "schedule": self.data.get("schedule", {}),
            "shadow": self.data.get("shadow", {}),
            "charge_session": self.data.get("charge_session"),
            **{k: self.data[k] for k in EXTRA_KEYS if k in self.data},
        }

    def save(self) -> None:
        """Salvataggio differito (debounce)."""
        self._store.async_delay_save(self._payload, SAVE_DELAY)

    async def save_now(self) -> None:
        """Salvataggio immediato (shutdown), stessa forma di save()."""
        await self._store.async_save(self._payload())
