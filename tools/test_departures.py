"""Self-check partenze apprese (eseguibile senza Home Assistant).

    py -3 tools/test_departures.py
"""
from __future__ import annotations

import importlib
import sys
import types
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "custom_components" / "renault_ev_center"
PKG = "renault_ev_center"
_mod = types.ModuleType(PKG)
_mod.__path__ = [str(ROOT)]
sys.modules[PKG] = _mod
D = importlib.import_module(f"{PKG}.departures")  # noqa: E402


def test_quantile():
    # 1 valore -> massimo; 3 valori -> massimo; 5 valori -> nearest-rank 80%
    assert D._quantile([10.0], 0.8) == 10.0
    assert D._quantile([10.0, 20.0, 30.0], 0.8) == 30.0
    assert D._quantile([10, 20, 30, 40, 50], 0.8) == 40


def test_non_driven_day():
    # giorno con km < MIN_DRIVE_KM: non conta come giorno guidato
    now = datetime(2026, 6, 10, 12, 0)  # mercoledi
    daily = [{"data": "2026-06-03", "km": 1.0, "soc_start": 80, "soc_end": 79}]
    trips = [{"data": "2026-06-03", "ora_inizio": "08:00", "km": 1.0, "kwh_per_100km": 15}]
    st = D.weekday_stats(trips, daily, now=now)
    stat = st[2]  # mercoledi
    assert stat.samples == 0
    assert stat.km_p80 is None


def test_consumption_out_of_range():
    # consumo fuori range plausibile viene scartato
    now = datetime(2026, 6, 10, 12, 0)
    daily = [{"data": "2026-06-03", "km": 20.0}]
    trips = [
        {"data": "2026-06-03", "ora_inizio": "08:00", "km": 20.0, "kwh_per_100km": 2.0},   # 0.02 kWh/km, troppo basso
        {"data": "2026-06-03", "ora_inizio": "08:10", "km": 20.0, "kwh_per_100km": 90.0},  # 0.90, troppo alto
    ]
    st = D.weekday_stats(trips, daily, now=now)
    assert st[2].consumption is None


def test_night_return_discarded():
    # prima partenza < NIGHT_END_HOUR e tipica piu' tardi -> scartata (rientro serale)
    now = datetime(2026, 6, 17, 12, 0)  # mercoledi
    daily = [
        {"data": "2026-06-03", "km": 30.0},
        {"data": "2026-06-10", "km": 32.0},
    ]
    trips = [
        {"data": "2026-06-03", "ora_inizio": "07:30", "km": 15.0, "kwh_per_100km": 16},
        {"data": "2026-06-03", "ora_inizio": "01:30", "km": 15.0, "kwh_per_100km": 16},  # rientro
        {"data": "2026-06-10", "ora_inizio": "07:45", "km": 32.0, "kwh_per_100km": 16},
    ]
    st = D.weekday_stats(trips, daily, now=now)
    stat = st[2]
    assert stat.first_move_hour is not None
    assert stat.first_move_hour >= D.NIGHT_END_HOUR


def test_mode_plus():
    stat = D.DayStat(weekday=0, samples=5, km_median=20.0, km_p80=30.0,
                     first_move_hour=7.5, drive_share=1.0, home_charge_share=1.0,
                     consumption=0.20)
    n_floor = D.need_for(stat, 20.0, 10.0, 60.0, 0.20, mode=D.MODE_FLOOR, min_soc=0.0)
    n_plus = D.need_for(stat, 20.0, 10.0, 60.0, 0.20, mode=D.MODE_PLUS, min_soc=0.0)
    assert n_floor.km == 30.0
    assert n_floor.source == "learned"
    assert n_plus.km == 50.0   # reserve + p80
    assert n_plus.source == "plus"
    assert n_plus.charge_kwh > n_floor.charge_kwh


def test_soc_none():
    stat = D.DayStat(weekday=0, samples=5, km_median=20.0, km_p80=30.0,
                     first_move_hour=7.5, drive_share=1.0, home_charge_share=1.0,
                     consumption=0.20)
    n = D.need_for(stat, 20.0, None, 60.0, 0.20)
    # soc None = parte da 0 -> carica tutto il target
    assert n.charge_kwh > 0
    assert n.target_soc > 0


def test_reachable_false():
    stat = D.DayStat(weekday=0, samples=5, km_median=400.0, km_p80=500.0,
                     first_move_hour=7.5, drive_share=1.0, home_charge_share=1.0,
                     consumption=0.30)
    n = D.need_for(stat, 20.0, 80.0, 10.0, 0.30, max_soc=100.0)
    assert n.reachable is False
    assert n.target_soc == 100.0


def test_empty_stats_no_crash():
    now = datetime(2026, 6, 10, 12, 0)
    st = D.weekday_stats([], [], now=now)
    assert st == {}
    assert D.summary(st) == []
    assert D.next_departure(now, st, reserve_km=50.0) is None
    n = D.need_for(None, 50.0, 40.0, 60.0, None)
    assert n.source == "reserve"
    assert n.km == 50.0


if __name__ == "__main__":
    test_quantile()
    test_non_driven_day()
    test_consumption_out_of_range()
    test_night_return_discarded()
    test_mode_plus()
    test_soc_none()
    test_reachable_false()
    test_empty_stats_no_crash()
    print("TUTTI I TEST DEPARTURES OK")
