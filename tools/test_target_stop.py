"""Self-check: un solo obiettivo di ricarica (number.*_obiettivo_ricarica).

    py -3 tools/test_target_stop.py

Il fermo carica, le stime e la ripresa GSE non devono piu' usare il SoC
della programmazione salvata ne' charge_stop_soc: l'obiettivo e' quello
generale, modificabile anche da Automazioni e Wallbox.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMP = ROOT / "custom_components" / "renault_ev_center"
SRC = (COMP / "coordinator.py").read_text(encoding="utf-8")
PANEL = (COMP / "www" / "renault-ev-center-panel.js").read_text(encoding="utf-8")

# niente piu' override del SoC salvato nella programmazione / charge_stop_soc
assert '_sc_prog.get("soc")' not in SRC, "la programmazione sovrascrive ancora il target"
assert 'sc.get("soc")' not in SRC, "GSE usa ancora il SoC della programmazione"
assert "stop_target" not in SRC, "fermo carica ancora legato a un target separato"

# stime verso l'obiettivo generale
est = SRC[SRC.index("# --- stime ricarica"):SRC.index("needed_pct = max")]
assert "target = self.target_soc" in est and "schedule" not in est, "stime non allineate al target"

# ripresa GSE sotto l'obiettivo generale
gse = SRC[SRC.index("def _gse_resume_ok"):SRC.index("async def _balance_solar")]
assert "target = self.target_soc" in gse, "ripresa GSE non usa il target generale"

# fermo in entrambe le modalita' (orario e percentuale) al target generale
sched = SRC[SRC.index("mode = self._setting_opt(\"charge_sched_mode\""):
            SRC.index("async def _press_start")]
assert "target = self.target_soc" in sched, "fermo carica non usa il target generale"
assert "battery >= target" in sched and "not in_window or battery >= target" in sched, \
    "fermo carica non confronta col target generale"
assert "charge_stop_soc" not in sched, "fermo carica usa ancora charge_stop_soc"

# pannello: stesso input number.*_obiettivo_ricarica in Automazioni, Impostazioni, Wallbox
assert PANEL.count('data-n="n_target"') >= 3, "manca l'input obiettivo in una delle tre pagine"
p9 = PANEL[PANEL.index("p9: `"):PANEL.index("p10: `")]
p10 = PANEL[PANEL.index("p10: `"):PANEL.index("p11: `")]
p11 = PANEL[PANEL.index("p11: `"):PANEL.index("p12: `")]
assert 'data-k="soc"' not in p9, "la programmazione ha ancora un SoC separato"
assert 'data-n="n_target"' in p9 and 'data-n="n_target"' in p10 and 'data-n="n_target"' in p11, \
    "n_target deve essere presente in Automazioni, Impostazioni e Wallbox"

# il salvataggio programmazione invia il target corrente
save = PANEL[PANEL.index("_saveSchedule(tipo)"):PANEL.index("/** 8 righe zona/prezzo")]
assert 'n_target' in save, "il salvataggio programmazione non legge il target"

print("OK: target unico in fermo carica, stime, GSE e pannello (p9/p10/p11)")
