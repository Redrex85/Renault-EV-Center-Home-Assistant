"""Self-check: le azioni a orario devono girare anche nell'early-exit.

    py -3 tools/test_schedule_guard.py

L'early-exit confronta una firma ORARIA: senza queste due chiamate la
programmazione di ricarica al minuto (es. 23:05) si perde per tutta l'ora.
"""
from pathlib import Path

SRC = (Path(__file__).resolve().parents[1] / "custom_components"
       / "renault_ev_center" / "coordinator.py").read_text(encoding="utf-8")

start = SRC.index("if self._last_inputs == _curr_inputs")
end = SRC.index("return self.data", start)
block = SRC[start:end]

assert "_handle_charge_events({}, self.data, now)" in block, "manca il controllo programmazione"
assert "_check_daily_summary(now)" in block, "manca il riepilogo giornaliero"
print("OK: early-exit esegue programmazione + riepilogo")
