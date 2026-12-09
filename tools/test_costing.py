"""Self-check del costo integrato (tariffe dinamiche).

    py -3 tools/test_costing.py
"""
import importlib
import sys
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "custom_components" / "renault_ev_center"
PKG = "renault_ev_center"
_mod = types.ModuleType(PKG)
_mod.__path__ = [str(ROOT)]
sys.modules[PKG] = _mod
C = importlib.import_module(f"{PKG}.costing")  # noqa: E402


def test_prezzo_costante():
    # prezzo flat: due campioni da 5 kWh valgono 5*0.25 cadauno
    acc, priced = C.sample(0.0, 0.0, 5.0, 5.0, 0.25, 0.0)
    acc, priced = C.sample(acc, priced, 5.0, 5.0, 0.25, 0.0)
    assert priced == 10.0
    assert round(C.final(acc, priced, 10.0, 0.25), 4) == 2.5


def test_prezzo_dinamico():
    # 5 kWh a 0.10 e 5 kWh a 0.50 -> 0.5 + 2.5 (non 10 kWh * un prezzo solo)
    acc, priced = C.sample(0.0, 0.0, 5.0, 5.0, 0.10, 0.0)
    acc, priced = C.sample(acc, priced, 5.0, 5.0, 0.50, 0.0)
    assert round(C.final(acc, priced, 10.0, 0.50), 4) == 3.0


def test_split_rete_fv():
    # 4 kWh wallbox, 1 in rete, 3 dal FV (0.00): si paga solo la rete
    acc, priced = C.sample(0.0, 0.0, 4.0, 1.0, 0.30, 0.0)
    assert round(C.final(acc, priced, 4.0, 0.30), 4) == 0.30


def test_buco_al_prezzo_ultimo():
    # integrale ha visto 8 dei 10 kWh: i 2 mancanti al prezzo piu' recente
    acc, priced = C.sample(0.0, 0.0, 8.0, 8.0, 0.20, 0.0)
    assert round(C.final(acc, priced, 10.0, 0.30), 4) == round(1.6 + 0.6, 4)


def test_integrale_oltre_il_misurato():
    # l'integrale ha visto piu' kWh del misurato: costo scalato, non gonfiato
    acc, priced = C.sample(0.0, 0.0, 12.0, 12.0, 0.25, 0.0)
    assert round(C.final(acc, priced, 10.0, 0.25), 4) == 2.5


def test_nessun_campione():
    # sessione senza campioni validi: None -> si ricade sul calcolo classico
    assert C.final(0.0, 0.0, 20.0, 0.25) is None
    assert C.final(1.0, 0.0, 20.0, 0.25) is None


def test_kwh_rete_negativo_o_oltre():
    # clamp: quota rete negativa o maggiore del campione non altera il totale
    acc, _ = C.sample(0.0, 0.0, 3.0, -1.0, 0.5, 0.0)
    assert acc == 0.0
    acc, _ = C.sample(0.0, 0.0, 3.0, 99.0, 0.5, 0.0)
    assert acc == 1.5


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("OK", name)
    print("tutti i self-check passati")
