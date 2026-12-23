"""Self-check: corrente e tensione wallbox mappabili dalla configurazione.

    py -3 tools/test_wallbox_mapping.py

Senza i due campi il pannello cercava solo entità con "wallbox" nel nome:
con wallbox tipo Easee corrente e tensione restavano "-" o 0.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMP = ROOT / "custom_components" / "renault_ev_center"
CONST = (COMP / "const.py").read_text(encoding="utf-8")
CFG = (COMP / "config_flow.py").read_text(encoding="utf-8")
DASH = (COMP / "dashboard.py").read_text(encoding="utf-8")
PANEL = (COMP / "www" / "renault-ev-center-panel.js").read_text(encoding="utf-8")

assert 'CONF_WB_CURRENT = "wallbox_current_entity"' in CONST, "manca CONF_WB_CURRENT"
assert 'CONF_WB_VOLTAGE = "wallbox_voltage_entity"' in CONST, "manca CONF_WB_VOLTAGE"
wb = CFG[CFG.index("def _wallbox_schema"):CFG.index("def _settings_schema")]
assert "CONF_WB_CURRENT" in wb and "CONF_WB_VOLTAGE" in wb, \
    "campi corrente/tensione non nello schema wallbox"
assert wb.count('EntitySelector(EntitySelectorConfig(domain="sensor"))') >= 2
assert '"wallbox_current": opts.get(CONF_WB_CURRENT)' in DASH, \
    "dashboard non passa wallbox_current"
assert '"wallbox_voltage": opts.get(CONF_WB_VOLTAGE)' in DASH, \
    "dashboard non passa wallbox_voltage"
assert 'S._ov("wallbox_current")' in PANEL and 'S._ov("wallbox_voltage")' in PANEL, \
    "il pannello non usa gli override corrente/tensione"

paths = [COMP / "strings.json"] + sorted((COMP / "translations").glob("*.json"))
assert len(paths) == 8, "attesi strings.json + 7 lingue"
for path in paths:
    d = json.loads(path.read_text(encoding="utf-8"))
    sections = [
        d["config"]["step"]["wallbox"]["sections"]["wallbox"]["data"],
        d["config"]["step"]["settings"]["sections"]["wallbox"]["data"],
        d["options"]["step"]["init"]["sections"]["wallbox"]["data"],
    ]
    for data in sections:
        for key in ("wallbox_current_entity", "wallbox_voltage_entity"):
            assert str(data.get(key) or "").strip(), f"{path.name}: manca {key}"

print("OK: wallbox current/voltage configurabili, dashboard + pannello + 7 lingue")
