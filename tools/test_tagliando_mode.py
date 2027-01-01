"""Self-check modalita' tagliando: con una data salvata e nessun km conta solo la data.

    py -3 tools/test_tagliando_mode.py
"""
from __future__ import annotations

import importlib
import sys
import types
from datetime import datetime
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

NOW = datetime(2026, 6, 1)
INTERVALLO = 30000.0
ULTIMO_KM = 45000.0
# manutenzione di esempio: tagliando a 45000 km -> stima 75000, a 80000 e' superata
MAINT = [{"tipo": "Tagliando", "data": "2025-03-01", "km": ULTIMO_KM, "id": 1}]


def _coord(cfg, maint=None):
    c = C.RenaultMateCoordinator.__new__(C.RenaultMateCoordinator)
    c.scadenze_enabled = True
    c.maint_enabled = False
    c.tagliando_intervallo = INTERVALLO
    c.tyre_interval = 10000.0
    c.purchase_date = ""
    c.scad_assicurazione = c.scad_bollo = c.scad_revisione = ""
    c.store = SimpleNamespace(data={
        "scadenze": dict(cfg),
        "install": {"date": "2025-01-01", "odometer": 40000},
        "maintenance": list(maint if maint is not None else MAINT),
    })
    c._ui = lambda k: k
    return c


def _rows(cfg, maint=None, odometer=80000.0):
    return _coord(cfg, maint)._build_scadenze(odometer, NOW)


def test_data_sola_senza_km():
    # il difetto: data salvata, stima a km gia superata -> prima arrivava anche la riga a km
    rows = _rows({"tagliando_data": "2027-06-01"})
    tag = [r for r in rows if r["key"] == "tagliando"]
    assert len(tag) == 1, tag
    assert "km" not in tag[0], "la riga a km non deve esistere con la sola data"
    assert tag[0]["data"] == "2027-06-01"
    assert tag[0]["giorni"] == 365


def test_km_solo():
    rows = _rows({"tagliando_km": 75000})
    tag = [r for r in rows if r["key"] == "tagliando"]
    assert len(tag) == 1 and "km" in tag[0], tag
    assert tag[0]["km"] == -5000  # 75000 - 80000: superata, resta a km


def test_entrambi_decide_la_modalita():
    base = {"tagliando_km": 75000, "tagliando_data": "2027-06-01"}
    rows = _rows({**base, "tagliando_mode": "data"})
    tag = [r for r in rows if r["key"] == "tagliando"]
    assert len(tag) == 1 and "km" not in tag[0], tag
    rows = _rows({**base, "tagliando_mode": "km"})
    tag = [r for r in rows if r["key"] == "tagliando"]
    assert len(tag) == 1 and "km" in tag[0], tag


def test_niente_salvato_stima_a_km():
    # senza data ne km la stima dall'ultimo tagliando resta come prima
    rows = _rows({})
    tag = [r for r in rows if r["key"] == "tagliando"]
    assert len(tag) == 1 and "km" in tag[0], tag
    assert tag[0]["data"] == "75000 km"


def test_gomme_non_esclusive():
    # le gomme hanno km e data insieme, senza modalita: entrambe le righe
    rows = _rows({"gomme_km": 40000, "gomme_data": "2027-01-01"}, maint=[])
    gom = [r for r in rows if r["key"] == "gomme"]
    assert len(gom) == 2, gom
    assert sum(1 for r in gom if "km" in r) == 1
    assert sum(1 for r in gom if "km" not in r) == 1


if __name__ == "__main__":
    test_data_sola_senza_km()
    test_km_solo()
    test_entrambi_decide_la_modalita()
    test_niente_salvato_stima_a_km()
    test_gomme_non_esclusive()
    print("OK test_tagliando_mode: 5/5")
