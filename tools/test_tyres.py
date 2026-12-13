"""Self-check: pressione gomme (Zoe) — ricerca sensori, unità → bar.

    py -3 tools/test_tyres.py

Le funzioni sono nel coordinator (dipendono da Home Assistant): qui si esegue
solo il blocco degli helper con `_f`/`_unit` minimi, senza importare HA.
"""
from pathlib import Path

SRC = (Path(__file__).resolve().parents[1] / "custom_components"
       / "renault_ev_center" / "coordinator.py").read_text(encoding="utf-8")
BLOCK = SRC[SRC.index("_TYRE_WHEELS ="):SRC.index("def _new_cost_meter")]


def _f(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _unit(hass, entity_id):
    st = hass.states.get(entity_id) if entity_id else None
    return str(st.attributes.get("unit_of_measurement", "")) if st else ""


NS = {"Any": object, "HomeAssistant": object, "STATE_UNKNOWN": "unknown",
      "STATE_UNAVAILABLE": "unavailable", "_f": _f, "_unit": _unit}
exec(BLOCK, NS)  # noqa: S102


class _State:
    def __init__(self, state, unit="mbar"):
        self.state = state
        self.attributes = {"unit_of_measurement": unit}


class _States:
    def __init__(self, data):
        self.data = data

    def async_entity_ids(self, domain):
        return [k for k in self.data if k.startswith(domain + ".")]

    def get(self, entity_id):
        return self.data.get(entity_id)


class _Hass:
    def __init__(self, data):
        self.states = _States(data)


FULL = {
    "sensor.zoe_front_left_pressure": _State("2200"),
    "sensor.zoe_front_right_pressure": _State("1900"),
    "sensor.zoe_rear_left_pressure": _State("2300"),
    "sensor.zoe_rear_right_pressure": _State("2100"),
}
hass = _Hass(FULL)
ids = NS["tyre_entities"](hass)
assert len(ids) == 4 and ids["front_right_pressure"] == "sensor.zoe_front_right_pressure", ids
assert NS["tyre_bar"](hass, ids["front_left_pressure"]) == 2.2
assert NS["tyre_bar"](hass, ids["front_right_pressure"]) == 1.9
# unità diverse (HA converte) e stati non numerici
hass_psi = _Hass({"sensor.z_front_left_pressure": _State("32", "psi")})
assert NS["tyre_bar"](hass_psi, "sensor.z_front_left_pressure") == 2.21
assert NS["tyre_bar"](hass, "sensor.zoe_rear_left_pressure") == 2.3
hass_bad = _Hass({"sensor.z_front_left_pressure": _State("unknown")})
assert NS["tyre_bar"](hass_bad, "sensor.z_front_left_pressure") is None
# coda "_tyre_pressure" (altre versioni dell'integrazione) e "_tire_pressure"
TYRE_NAMED = {
    "sensor.zoe_front_left_tyre_pressure": _State("2000"),
    "sensor.zoe_front_right_tyre_pressure": _State("2000"),
    "sensor.zoe_rear_left_tyre_pressure": _State("2000"),
    "sensor.zoe_rear_right_tyre_pressure": _State("2000"),
}
hass_t = _Hass(TYRE_NAMED)
ids_t = NS["tyre_entities"](hass_t)
assert ids_t["rear_left_pressure"] == "sensor.zoe_rear_left_tyre_pressure", ids_t
assert NS["tyre_bar"](hass_t, ids_t["rear_left_pressure"]) == 2.0
hass_ti = _Hass({k.replace("_tyre_", "_tire_"): v for k, v in TYRE_NAMED.items()})
assert len(NS["tyre_entities"](hass_ti)) == 4
# una ruota mancante = niente blocco (non si mostra mezzo widget)
hass_partial = _Hass({k: v for k, v in FULL.items() if "rear_right" not in k})
assert NS["tyre_entities"](hass_partial) == {}
print("OK: tyre_entities/tyre_bar (4 ruote, mbar/psi, mancante, unknown)")
