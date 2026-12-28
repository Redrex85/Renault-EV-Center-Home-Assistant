"""Carica intelligente: prezzi delle prossime ore e scelta di quando caricare.

Logica pura senza import di Home Assistant (come departures.py): i self-check in
tools/ girano senza un'installazione di HA. Gli istanti sono secondi epoch.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta, tzinfo
from statistics import median
from typing import Any, Callable

QUARTO = 900                 # durata di uno slot, in secondi
MIN_KWH = 0.3                # sotto questa energia non si avvia niente
PONTE = 1800                 # una carica in corso non si ferma se riparte entro mezz'ora
TOLLERANZA = 0.05            # un blocco unico può costare fino al 5% (o 5 centesimi) in più
_INIZIO = ("start", "start_time", "starts_at", "startsAt", "valid_from", "from",
           "time", "datetime", "hour")
_FINE = ("end", "end_time", "ends_at", "endsAt", "valid_to", "till", "to")
_VALORE = ("value_inc_vat", "total", "value", "price_per_kwh", "price", "electricity_price")
_CHIAVE_DATA = re.compile(r"^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}")


# ------------------------------------------------------------------ prezzi
def _ts(v: Any, tz: tzinfo) -> float | None:
    """Istante da datetime o testo ISO; senza fuso vale quello di casa."""
    if isinstance(v, str):
        try:
            v = datetime.fromisoformat(v.strip().replace("Z", "+00:00"))
        except ValueError:
            return None
    if not isinstance(v, datetime):
        return None
    return (v if v.tzinfo else v.replace(tzinfo=tz)).timestamp()


def _numero(v: Any) -> float | None:
    if isinstance(v, bool) or v is None:
        return None
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    return f if abs(f) < 1e9 else None      # scarta anche nan e inf


def _primo(d: dict, chiavi: tuple[str, ...]) -> Any:
    return next((d[k] for k in chiavi if d.get(k) is not None), None)


def righe_prezzo(righe: Any, tz: tzinfo) -> list[tuple[float, float | None, float]]:
    """(inizio, fine, prezzo) da un elenco di dizionari; [] se non sono prezzi."""
    out = []
    for r in righe if isinstance(righe, (list, tuple)) else []:
        if not isinstance(r, dict):
            continue
        t0, p = _ts(_primo(r, _INIZIO), tz), _numero(_primo(r, _VALORE))
        if p is None:                       # EPEX Spot: "price_per_kwh" tradotto
            p = next((_numero(v) for k, v in r.items() if str(k).startswith("price")), None)
        if t0 is not None and p is not None:
            out.append((t0, _ts(_primo(r, _FINE), tz), p))
    return out


def unisci(righe: list[tuple[float, float | None, float]]) -> list[tuple[float, float, float]]:
    """Ordina, toglie i doppioni e dà una fine a chi non ce l'ha."""
    per_inizio = {t0: (t0, t1, p) for t0, t1, p in righe}
    ordinate = [per_inizio[k] for k in sorted(per_inizio)]
    passi = [b[0] - a[0] for a, b in zip(ordinate, ordinate[1:])]
    passo = min(median(passi), 3600.0) if passi else 3600.0
    out = []
    for i, (t0, t1, p) in enumerate(ordinate):
        dopo = ordinate[i + 1][0] if i + 1 < len(ordinate) else None
        if t1 is None or t1 <= t0:
            t1 = t0 + passo if dopo is None else min(dopo, t0 + max(passo, 3600.0))
        if dopo is not None:
            t1 = min(t1, dopo)
        out.append((t0, t1, p))
    return out


def prezzi_da_attributi(attributi: dict[str, Any], tz: tzinfo) -> list[tuple[float, float, float]]:
    """Prezzi orari o al quarto d'ora negli attributi di un'entità.

    Riconosce Nord Pool (HACS), Octopus Energy, ENTSO-e, EPEX Spot e simili (elenchi di
    dizionari) e Prezzi PUN (una chiave per istante).
    """
    righe: list[tuple[float, float | None, float]] = []
    for k, v in (attributi or {}).items():
        if isinstance(v, (list, tuple)):
            righe += righe_prezzo(v, tz)
        elif isinstance(k, str) and _CHIAVE_DATA.match(k):
            t0, p = _ts(k, tz), _numero(v)
            if t0 is not None and p is not None:
                righe.append((t0, None, p))
    return unisci(righe)


def prezzo_a(segmenti: list[tuple[float, float, float]], t: float) -> float | None:
    return next((p for t0, t1, p in segmenti if t0 <= t < t1), None)


def in_euro(segmenti: list[tuple[float, float, float]], unita: str,
            adesso: float, prezzo_ora: float | None) -> tuple[list[tuple[float, float, float]], bool]:
    """Riporta i prezzi a valuta/kWh. False: scala ignota, il costo non va mostrato.

    L'ordine delle ore è giusto comunque: la scala serve solo per il costo.
    """
    if not segmenti:
        return [], False
    u = (unita or "").lower().replace(" ", "")
    fattore = 0.001 if "mwh" in u else 0.01 if re.search(r"^(c|ct|cent|cents|p|pence|öre|øre|ore)/", u) else 1.0
    noto = bool(u) and "/" in u
    qui = prezzo_a(segmenti, adesso)
    if prezzo_ora and qui:                  # il prezzo attuale dice la scala
        for f in (1.0, 0.01, 0.001):
            if abs(qui * f - prezzo_ora) <= abs(prezzo_ora) * 0.02 + 1e-6:
                fattore, noto = f, True
                break
    if not noto:
        noto = median(abs(p) for _, _, p in segmenti) < 2.0
    return [(a, b, p * fattore) for a, b, p in segmenti], noto


# ------------------------------------------------------------------ fasce italiane
def _pasquetta(anno: int) -> date:
    a, b, c = anno % 19, anno // 100, anno % 100
    d = (19 * a + b - b // 4 - (b - (b + 8) // 25 + 1) // 3 + 15) % 30
    e = (32 + 2 * (b % 4) + 2 * (c // 4) - d - c % 4) % 7
    f = d + e - 7 * ((a + 11 * d + 22 * e) // 451) + 114
    return date(anno, f // 31, f % 31 + 1) + timedelta(days=1)


_FESTE = {(1, 1), (1, 6), (4, 25), (5, 1), (6, 2), (8, 15), (11, 1), (12, 8), (12, 25), (12, 26)}


def fascia(dt: datetime) -> str:
    """Fascia oraria ARERA: "f1", "f2" o "f3" (festività nazionali in f3)."""
    g, h = dt.date(), dt.hour
    if g.weekday() == 6 or (g.month, g.day) in _FESTE or g == _pasquetta(g.year):
        return "f3"
    if h < 7 or h >= 23:
        return "f3"
    if g.weekday() == 5:
        return "f2"
    return "f1" if 8 <= h < 19 else "f2"


# ------------------------------------------------------------------ scelta delle ore
@dataclass(frozen=True)
class Slot:
    t0: float
    t1: float
    prezzo: float
    kw: float                    # potenza alla presa; 0 = slot non utilizzabile
    noto: bool = True            # prezzo pubblicato, non stimato
    fuori: int = 0               # 1 = fuori dalle ore preferite (spareggio a parità di prezzo)

    @property
    def kwh(self) -> float:
        return self.kw * (self.t1 - self.t0) / 3600.0


@dataclass
class Piano:
    blocchi: list[tuple[float, float]] = field(default_factory=list)
    kwh: float = 0.0
    costo: float = 0.0
    basta: bool = True           # entro la partenza ci sta tutta l'energia
    stimato: bool = False        # almeno un prezzo del piano non è ancora pubblicato

    def attivo(self, t: float) -> bool:
        return any(a <= t < b for a, b in self.blocchi)


def crea_slot(adesso: float, fine: float, prezzo: Callable[[float], tuple[float, bool]],
              kw: Callable[[float], float], fuori: Callable[[float], int] | None = None) -> list[Slot]:
    """Quarti d'ora da adesso alla fine; il primo comincia adesso."""
    out, t = [], adesso
    while t < fine - 1:
        t1 = min((t // QUARTO + 1) * QUARTO, fine)
        p, noto = prezzo(t)
        out.append(Slot(t, t1, p, max(kw(t), 0.0), noto, fuori(t) if fuori else 0))
        t = t1
    return out


def _piano(slots: list[Slot], kwh: float, basta: bool) -> Piano:
    """Piano dagli slot scelti: l'ultimo in ordine di tempo si ferma a energia raggiunta."""
    out = Piano(basta=basta)
    manca = kwh
    for s in sorted(slots, key=lambda x: x.t0):
        e = min(s.kwh, manca)
        if e <= 1e-9:
            break
        fine = s.t0 + e / s.kw * 3600.0
        if out.blocchi and s.t0 - out.blocchi[-1][1] < 1:
            out.blocchi[-1] = (out.blocchi[-1][0], fine)
        else:
            out.blocchi.append((s.t0, fine))
        out.kwh += e
        out.costo += e * s.prezzo
        out.stimato = out.stimato or not s.noto
        manca -= e
    return out


def _a_ore(slots: list[Slot], kwh: float, in_corso: bool = False) -> list[Slot]:
    """Le ore più economiche, un'ora per volta: meno avvii e stop della wallbox."""
    ore: dict[int, list[Slot]] = {}
    for s in slots:
        if s.kwh > 0:
            ore.setdefault(int(s.t0 // 3600), []).append(s)

    def peso(gruppo: list[Slot]) -> tuple:
        e = sum(s.kwh for s in gruppo)
        medio = sum(s.kwh * s.prezzo for s in gruppo) / e
        return round(medio, 5), sum(s.fuori for s in gruppo) / len(gruppo), gruppo[0].t0

    scelti: dict[int, list[Slot]] = {}
    manca = kwh
    for h in sorted(ore, key=lambda k: peso(ore[k])):
        gruppo = ore[h]
        if sum(s.kwh for s in gruppo) >= manca:
            # l'ora più cara tra le scelte: solo i quarti che servono, attaccati alla vicina
            dopo = h + 1 in scelti and h - 1 not in scelti
            if in_corso and gruppo[0] is slots[0]:
                # si sta già caricando: niente stop per ripartire fra pochi minuti
                scelti[h] = gruppo if dopo else gruppo[:max(1, sum(
                    1 for i in range(len(gruppo)) if sum(s.kwh for s in gruppo[:i]) < manca - 1e-9))]
                break
            giro = list(reversed(gruppo)) if dopo else gruppo
            presi, e = [], 0.0
            for s in giro:
                if e >= manca - 1e-9:
                    break
                presi.append(s)
                e += s.kwh
            scelti[h] = presi
            break
        scelti[h] = gruppo
        manca -= sum(s.kwh for s in gruppo)
    return [s for g in scelti.values() for s in g]


def _di_fila(slots: list[Slot], kwh: float, da: int) -> list[Slot] | None:
    """Gli slot consecutivi da "da" che bastano, None se non ci arrivano."""
    presi, e = [], 0.0
    for s in slots[da:]:
        if s.kwh <= 0:
            return None
        presi.append(s)
        e += s.kwh
        if e >= kwh - 1e-9:
            return presi
    return None


def scegli(slots: list[Slot], kwh: float, *, in_corso: bool = False) -> Piano:
    """Quando caricare per avere "kwh" al minor costo entro l'ultimo slot.

    Un blocco unico è preferito se costa quasi uguale. "in_corso": una carica già
    partita continua, se non conviene davvero spostarla.
    """
    if kwh < MIN_KWH or not slots:
        return Piano(basta=kwh < MIN_KWH)
    utili = [s for s in slots if s.kwh > 0]
    totale = sum(s.kwh for s in utili)
    if totale <= kwh:
        return _piano(utili, kwh, basta=totale >= kwh - 0.05)
    if in_corso and slots[0].kwh > 0 and totale - kwh <= slots[0].kw * 2 * PONTE / 3600.0:
        return _piano(utili, kwh, True)      # margine quasi nullo: fermarsi non serve
    base_slot = _a_ore(slots, kwh, in_corso)
    if in_corso:
        primo = min(s.t0 for s in base_slot)
        ponte = [s for s in slots if s.t0 < primo]
        if primo - slots[0].t0 <= PONTE and all(s.kwh > 0 for s in ponte):
            base_slot = ponte + base_slot
    base = _piano(base_slot, kwh, True)

    def fuori(scelti: list[Slot]) -> float:
        return round(sum(s.kwh * s.fuori for s in scelti), 2)

    limite = base.costo + max(abs(base.costo) * TOLLERANZA, 0.05)
    fuori_base = fuori(base_slot)
    unici = []
    for i in range(len(slots)):
        fila = _di_fila(slots, kwh, i)
        if fila is None:
            continue
        p = _piano(fila, kwh, True)
        if p.costo <= limite and fuori(fila) <= fuori_base + 0.01:
            if i == 0 and in_corso:
                return p
            unici.append((round(p.costo, 2), fuori(fila), p.blocchi[0][0], p))
    if not unici or (in_corso and base.attivo(slots[0].t0)):
        return base
    if len(base.blocchi) == 1:
        unici.append((round(base.costo, 2), fuori_base, base.blocchi[0][0], base))
    return min(unici, key=lambda x: x[:3])[3]
