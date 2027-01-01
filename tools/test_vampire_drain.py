"""Self-check vampire drain (Zoe che aggiorna il SoC solo alla riaccensione).

    py -3 tools/test_vampire_drain.py
"""
from __future__ import annotations

import importlib
import sys
import types
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1] / "custom_components" / "renault_ev_center"
PKG = "renault_ev_center"


def _mod(name, **attrs):
    m = types.ModuleType(name)
    for k, v in attrs.items():
        setattr(m, k, v)
    sys.modules[name] = m
    return m


class _Base:
    def __init__(self, *a, **k):
        pass


class _Dummy:
    pass


_mod("homeassistant")
_mod("homeassistant.exceptions", ServiceValidationError=Exception)
_mod("homeassistant.config_entries", ConfigEntry=_Dummy)
_mod("homeassistant.const", EVENT_HOMEASSISTANT_STOP="x",
     STATE_UNAVAILABLE="unavailable", STATE_UNKNOWN="unknown")
_mod("homeassistant.core", HomeAssistant=_Dummy, callback=lambda f: f)
_mod("homeassistant.helpers")
_mod("homeassistant.helpers.entity_registry")
_mod("homeassistant.helpers.device_registry", DeviceInfo=dict)
_mod("homeassistant.helpers.event", async_track_state_change_event=lambda *a, **k: None)
_mod("homeassistant.helpers.update_coordinator", DataUpdateCoordinator=_Base, UpdateFailed=Exception)
_mod("homeassistant.util")
_mod("homeassistant.util.dt", DEFAULT_TIME_ZONE=None, now=lambda: None, utcnow=lambda: None)
_mod("homeassistant.helpers.storage", Store=_Base)

pkg = types.ModuleType(PKG)
pkg.__path__ = [str(ROOT)]
sys.modules[PKG] = pkg
C = importlib.import_module(f"{PKG}.coordinator")
T = importlib.import_module(f"{PKG}.trip_engine")


def _coord():
    c = C.RenaultMateCoordinator.__new__(C.RenaultMateCoordinator)
    c._vamp_ref_batt = None
    c._vamp_ref_ts = None
    c._vamp_ref_odo = None
    c.today_rec = {"data": "2026-12-23", "vamp": 0.0}
    c.store = SimpleNamespace(data={"daily": []})
    return c


def test_calo_zoe_differito():
    c = _coord()
    t0 = 1_700_000_000.0
    c._vamp_ref_batt, c._vamp_ref_ts, c._vamp_ref_odo = 60.0, t0, 1000.0
    # la Zoe resta a 60% per 3 giorni, poi alla riaccensione scende a 57%
    out = c._vamp_drop(57.0, 1000.0, t0 + 3 * 86400)
    assert out is not None and out[0] == 3.0 and out[1] == t0, out
    assert c._vamp_ref_batt == 57.0


def test_stesso_soc_non_sposta_il_tempo():
    c = _coord()
    t0 = 1_700_000_000.0
    c._vamp_ref_batt, c._vamp_ref_ts, c._vamp_ref_odo = 60.0, t0, 1000.0
    assert c._vamp_drop(60.0, 1000.0, t0 + 600) is None
    assert c._vamp_ref_ts == t0, "il riferimento non deve ripartire a ogni poll"
    out = c._vamp_drop(59.5, 1000.0, t0 + 86400)
    assert out is not None and out[0] == 0.5, out


def test_calo_veloce_non_e_vampire():
    c = _coord()
    t0 = 1_700_000_000.0
    c._vamp_ref_batt, c._vamp_ref_ts, c._vamp_ref_odo = 60.0, t0, 1000.0
    # 1% in 10 minuti = 6%/h: guida/errore, non sosta
    assert c._vamp_drop(59.0, 1000.0, t0 + 600) is None
    assert c._vamp_ref_batt == 59.0, "il riferimento deve avanzare comunque"


def test_odometro_mosso_non_conta():
    c = _coord()
    t0 = 1_700_000_000.0
    c._vamp_ref_batt, c._vamp_ref_ts, c._vamp_ref_odo = 60.0, t0, 1000.0
    assert c._vamp_drop(55.0, 1050.0, t0 + 3 * 86400) is None


def test_batteria_salita_riparte():
    c = _coord()
    t0 = 1_700_000_000.0
    c._vamp_ref_batt, c._vamp_ref_ts, c._vamp_ref_odo = 40.0, t0, 1000.0
    assert c._vamp_drop(45.0, 1000.0, t0 + 3600) is None
    assert c._vamp_ref_batt == 45.0


def test_drain_distribuito_sui_giorni():
    c = _coord()
    c.store.data["daily"] = [
        {"data": "2026-12-21", "km": 10.0, "vamp": 0.0, "drain": 0.0},
        {"data": "2026-12-22", "km": 0.0, "vamp": 0.0, "drain": 0.0},
    ]
    now = datetime(2026, 12, 23, 12, 0, tzinfo=timezone.utc)
    t1 = now.timestamp()
    t0 = t1 - 2 * 86400
    c._add_drain(3.0, t0, t1, now)
    rows = {r["data"]: r for r in c.store.data["daily"]}
    assert abs(rows["2026-12-21"]["vamp"] - 0.75) < 0.02, rows
    assert abs(rows["2026-12-22"]["vamp"] - 1.5) < 0.02, rows
    assert abs(rows["2026-12-22"]["drain"] - 1.5) < 0.02, rows
    assert abs(c.today_rec["vamp"] - 0.75) < 0.02, c.today_rec


def test_calo_sottratto_al_viaggio():
    te = T.TripEngine(timeout_minuti=20, capacity_kwh=52.0)
    te.tick(1000.0, 60.0, "home", 0.0, now_wall=1000.0, now_mono=100.0)
    # alla riaccensione (Zoe): stesso odometro, SoC sceso di 3 punti
    opened, _ = te.tick(1000.0, 57.0, "home", 0.0, now_wall=1000.0 + 3 * 86400,
                        now_mono=100.0 + 3 * 86400)
    assert opened and te.battery_start == 60.0 and te.battery_now == 57.0
    # correzione fatta dal coordinator col calo da fermo misurato
    te.battery_start = max(0.0, te.battery_start - 3.0)
    rec = te.close("home", 0.0, now_wall=1000.0 + 3 * 86400 + 1200)
    assert rec is None, "il calo da fermo non deve creare un viaggio fantasma"


def test_hook_e_persistenza():
    src = (ROOT / "coordinator.py").read_text(encoding="utf-8")
    assert "_vamp_credit = self._vamp_drop(battery, odometer, now_wall)" in src
    assert "self.trip.battery_start = max(0.0, self.trip.battery_start - _vamp_credit[0])" in src
    assert '"vamp_ref": {"batt": self._vamp_ref_batt' in src
    assert '"drain": round(_vamp_oggi, 1)' in src


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("OK", name)
    print("OK: vampire drain Zoe (calo differito, giorni, viaggio)")
