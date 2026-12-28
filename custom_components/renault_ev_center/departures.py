"""Partenze apprese: statistiche per giorno della settimana e bisogno di ricarica.

Logica pura senza import di Home Assistant (esempio: zones.py), cosi' i self-check
in tools/ girano senza un'installazione di HA.
"""
from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import datetime, time, timedelta
from statistics import median
from typing import Any

from .const import DEFAULT_EFFICIENCY

MIN_SAMPLES = 3          # giorni minimi per fidarsi del giorno della settimana
MAX_DAYS = 8             # record tenuti per giorno della settimana
MAX_CONSUMPTION = 20     # valori di consumo tenuti
MIN_DRIVE_KM = 2.0       # sotto questo l'auto non si è mossa
MAX_PLAUSIBLE_KM_DAY = 1500.0
HIGH_QUANTILE = 0.8
NIGHT_END_HOUR = 4.0     # una prima partenza prima delle 4:00 è il rientro della sera prima
MIN_CHARGE_KWH = 1.0     # sotto questo non si sa dove si è caricato
DEFAULT_CONSUMPTION = 0.20   # kWh/km
MIN_PLAUSIBLE_CONSUMPTION = 0.08
MAX_PLAUSIBLE_CONSUMPTION = 0.60
MODE_FLOOR = "floor"
MODE_PLUS = "plus"
# "tipo" di ricarica: a casa = zona casa o fotovoltaico, il resto e' fuori
HOME_CHARGE_TYPES = ("casa", "fotovoltaico")


@dataclass(frozen=True)
class DayStat:
    weekday: int                   # 0 = lunedì
    samples: int                   # giorni con km utilizzabili
    km_median: float | None
    km_p80: float | None           # quantile nearest-rank; con <4 valori il massimo
    first_move_hour: float | None  # mediana delle prime partenze, es. 7.5
    drive_share: float | None      # 0..1
    home_charge_share: float | None
    consumption: float | None      # kWh/km


@dataclass(frozen=True)
class Need:
    km: float
    kwh: float
    target_soc: float
    charge_kwh: float
    reachable: bool
    source: str                    # "reserve" | "learned" | "away" | "plus"


def _f(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _weekday(day: str) -> int | None:
    """Giorno della settimana di 'YYYY-MM-DD' (0 = lunedì), None se il dato e' corrotto."""
    try:
        return datetime.strptime(day, "%Y-%m-%d").weekday()
    except (TypeError, ValueError):
        return None


def _hour(hhmm: Any) -> float | None:
    """'07:30' -> 7.5; None se il campo manca o e' corrotto."""
    try:
        parts = str(hhmm).split(":")
        return int(parts[0]) + int(parts[1]) / 60.0
    except (IndexError, TypeError, ValueError):
        return None


def _quantile(values: list[float], q: float) -> float | None:
    """Quantile nearest-rank; con meno di 4 valori torna il massimo."""
    if not values:
        return None
    ordered = sorted(values)
    if len(ordered) < 4:
        return ordered[-1]
    return ordered[min(math.ceil(q * len(ordered)), len(ordered)) - 1]


def _home_share(charges: list[dict] | None, wd: int) -> float | None:
    """Energia a casa / totale, solo sui giorni con una carica >= MIN_CHARGE_KWH."""
    tot = casa = 0.0
    for c in charges or []:
        if not isinstance(c, dict) or _weekday(str(c.get("data") or "")) != wd:
            continue
        kwh = _f(c.get("kwh"))
        if kwh < MIN_CHARGE_KWH:
            continue
        tot += kwh
        if str(c.get("tipo") or "").strip().lower() in HOME_CHARGE_TYPES:
            casa += kwh
    if tot <= 0:
        return None
    return round(casa / tot, 3)


def weekday_stats(trips: list[dict], daily: list[dict], *, now: datetime,
                  charges: list[dict] | None = None) -> dict[int, DayStat]:
    """Statistiche per giorno della settimana dai record gia' salvati.

    I campi mancanti degradano (None), non fanno crashare: i record vecchi non
    hanno tutti gli stessi chiavi. `now` rende la funzione deterministica.
    """
    km_day: dict[str, float] = {}
    first_day: dict[str, float] = {}
    cons_day: dict[str, list[float]] = {}
    days: set[str] = set()
    oggi = now.strftime("%Y-%m-%d")

    for d in daily or []:
        if not isinstance(d, dict):
            continue
        day = str(d.get("data") or "")
        if len(day) != 10 or _weekday(day) is None or day > oggi:
            continue
        days.add(day)
        km_day[day] = _f(d.get("km"))

    for t in trips or []:
        if not isinstance(t, dict):
            continue
        day = str(t.get("data") or "")
        if len(day) != 10 or _weekday(day) is None or day > oggi:
            continue
        days.add(day)
        # lo storico giornaliero ha la precedenza: i viaggi servono solo senza riga
        if day not in km_day:
            km_day[day] = km_day.get(day, 0.0) + _f(t.get("km"))
        h = _hour(t.get("ora_inizio"))
        if h is not None and h < first_day.get(day, 24.0):
            first_day[day] = h
        v = _f(t.get("kwh_per_100km"))
        if v <= 0:
            km = _f(t.get("km"))
            kwh = _f(t.get("kwh_consumati"))
            v = kwh / km * 100.0 if km > 0 and kwh > 0 else 0.0
        cons = v / 100.0
        if MIN_PLAUSIBLE_CONSUMPTION <= cons <= MAX_PLAUSIBLE_CONSUMPTION:
            cons_day.setdefault(day, []).append(cons)

    by_wd: dict[int, list[str]] = {}
    for day in days:
        wd = _weekday(day)
        if wd is not None:
            by_wd.setdefault(wd, []).append(day)

    stats: dict[int, DayStat] = {}
    for wd, gg in by_wd.items():
        gg = sorted(gg, reverse=True)[:MAX_DAYS]     # solo gli ultimi 8 giorni
        driven = [km_day[d] for d in gg
                  if MIN_DRIVE_KM <= km_day.get(d, 0.0) <= MAX_PLAUSIBLE_KM_DAY]
        firsts = [first_day[d] for d in gg if d in first_day]
        if len(firsts) >= 2:
            tipica = median(firsts)
            firsts = [h for h in firsts
                      if not (h < NIGHT_END_HOUR and tipica >= NIGHT_END_HOUR)]
        cons = [c for d in gg for c in cons_day.get(d, [])][:MAX_CONSUMPTION]
        stats[wd] = DayStat(
            weekday=wd,
            samples=len(driven),
            km_median=round(median(driven), 1) if driven else None,
            km_p80=round(_quantile(driven, HIGH_QUANTILE), 1) if driven else None,
            first_move_hour=round(median(firsts), 2) if firsts else None,
            drive_share=round(len(driven) / len(gg), 3) if gg else None,
            home_charge_share=_home_share(charges, wd),
            consumption=round(median(cons), 3) if cons else None,
        )
    return stats


def need_for(stat: DayStat | None, reserve_km: float, soc: float | None,
             capacity_kwh: float, consumption_kwh_km: float | None, *,
             efficiency: float = DEFAULT_EFFICIENCY, max_soc: float = 100.0,
             min_soc: float = 20.0, winter_factor: float = 1.0,
             mode: str = MODE_FLOOR, learn_km: bool = True) -> Need:
    """Quanta energia serve per la partenza tipica: la riserva e' il pavimento.

    `soc=None` (SoC ignoto) fa caricare tutto il target.
    """
    reserve = max(_f(reserve_km), 0.0)
    km = reserve
    source = "reserve"
    home = stat.home_charge_share if stat else None
    samples = stat.samples if stat else 0
    if home is not None and home < 0.3:
        # viaggio quasi sempre fuori casa: la riserva basta, il tragitto si copre altrove
        source = "away"
    elif learn_km and stat is not None and samples >= MIN_SAMPLES and stat.km_p80:
        if mode == MODE_PLUS:
            km = reserve + stat.km_p80
            source = "plus"
        elif stat.km_p80 > reserve:
            km = stat.km_p80
            source = "learned"
    cons = _f(consumption_kwh_km, DEFAULT_CONSUMPTION) or DEFAULT_CONSUMPTION
    kwh = km * cons * max(_f(winter_factor, 1.0), 0.0)
    cap = _f(capacity_kwh, 0.0)
    wanted = kwh / cap * 100.0 if cap > 0 else 0.0
    target = min(max(wanted, min_soc), max_soc)
    soc_now = 0.0 if soc is None else _f(soc, 0.0)
    charge = max(0.0, (target - soc_now) / 100.0 * cap)
    if efficiency > 0:
        charge /= efficiency
    return Need(km=round(km, 1), kwh=round(kwh, 2), target_soc=round(target, 1),
                charge_kwh=round(charge, 2), reachable=wanted <= max_soc,
                source=source)


def next_departure(now: datetime, stats: dict[int, DayStat], *,
                   reserve_km: float) -> datetime | None:
    """Prossimo giorno con guida tipica, all'ora media di partenza (7.5 se ignota).

    `reserve_km` tiene la firma allineata a need_for: qui non serve.
    """
    del reserve_km
    for off in range(8):        # 8 giorni coprono una settimana intera
        day = (now + timedelta(days=off)).date()
        stat = stats.get(day.weekday())
        if not stat or stat.samples < MIN_SAMPLES or not (stat.drive_share or 0) > 0.5:
            continue
        h = stat.first_move_hour if stat.first_move_hour is not None else 7.5
        minuti = min(max(int(round(h * 60)), 0), 23 * 60 + 59)
        cand = datetime.combine(day, time(minuti // 60, minuti % 60),
                                tzinfo=now.tzinfo)
        if cand > now:
            return cand
    return None


def summary(stats: dict[int, DayStat]) -> list[dict]:
    """Tabella serializzabile per gli attributi del sensore."""
    return [{
        "weekday": s.weekday,
        "km_median": s.km_median,
        "km_p80": s.km_p80,
        "departure_hour": s.first_move_hour,
        "samples": s.samples,
        "source": "learned" if s.samples >= MIN_SAMPLES else "reserve",
    } for _, s in sorted((stats or {}).items())]
