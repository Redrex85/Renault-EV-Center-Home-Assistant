"""Shadow mode: registra l'intenzione del controllore e la confronta con la realtà.

Solo validazione: non comanda la wallbox, non avvia cariche, non scrive ampere.
Logica pura senza import di Home Assistant.
"""
from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

QUARTER = 15 * 60        # secondi per quartod'ora
MAX_GAP = 20 * 60        # buco maggiore = riavvio: quel quartod'ora non ha prova
KEEP_DAYS = 60           # giorni di record tenuti


def decide(*, soc: float | None, target_soc: float | None, plugged: bool | None,
           charging: bool | None, plan_window: bool) -> str:
    """Intenzione del controllore per il quartod'ora: "charge" | "pause" | "none"."""
    if not plugged or soc is None:
        return "none"
    if plan_window:
        return "charge" if target_soc is None or soc < target_soc else "pause"
    # fuori finestra: se sta caricando la intenzione sarebbe di fermarla
    return "pause" if charging else "none"


class ShadowLog:
    """Quarti d'ora con [timestamp, intenzione, realta', kWh]."""

    def __init__(self, data: dict[str, Any] | None) -> None:
        raw = data.get("entries") if isinstance(data, dict) else None
        self.entries: list[list] = []
        for e in raw or []:
            if isinstance(e, (list, tuple)) and len(e) >= 3 and isinstance(e[0], (int, float)):
                self.entries.append([int(e[0]), str(e[1]), bool(e[2]),
                                     _f(e[3]) if len(e) > 3 else 0.0])
        self.entries.sort(key=lambda e: e[0])

    def to_dict(self) -> dict:
        return {"entries": self.entries}

    def update(self, now: datetime, decision: str | None, charging: bool | None,
               energy_kwh: float | None) -> bool:
        """Scrive il quartod'ora corrente. True se i dati sono cambiati (da salvare)."""
        if decision is None or charging is None:
            return False
        ts = int(now.replace(second=0, microsecond=0).timestamp()) // QUARTER * QUARTER
        row = [ts, str(decision), bool(charging), round(max(_f(energy_kwh), 0.0), 3)]
        if self.entries:
            last = self.entries[-1]
            if ts < last[0]:
                return False            # orologio indietro: non sporcare lo storico
            if ts == last[0]:
                if last == row:
                    return False        # stesso quartod'ora, niente di nuovo
                self.entries[-1] = row
                return True
        self.entries.append(row)
        cutoff = int((now - timedelta(days=KEEP_DAYS)).timestamp()) // QUARTER * QUARTER
        vivi = [e for e in self.entries if e[0] >= cutoff]
        if len(vivi) != len(self.entries):
            self.entries = vivi
        return True

    def summary(self, now: datetime, days: int = 7) -> dict:
        """{"giorni": n, "accordo_pct": float, "quarti": n} sugli ultimi `days` giorni.

        L'accordo conta solo i quarti consecutivi: un buco maggiore di MAX_GAP
        (riavvio di HA) rompe la continuità e non e' prova di niente.
        """
        cutoff = int((now - timedelta(days=days)).timestamp()) // QUARTER * QUARTER
        quarti = accordo = 0
        giorni: set[str] = set()
        prev: int | None = None
        for e in self.entries:
            if e[0] < cutoff:
                continue
            if prev is not None and e[0] - prev > MAX_GAP:
                prev = e[0]
                continue
            prev = e[0]
            quarti += 1
            giorni.add(datetime.fromtimestamp(e[0], now.tzinfo).date().isoformat())
            if (e[1] == "charge") == bool(e[2]):
                accordo += 1
        return {"giorni": len(giorni),
                "accordo_pct": round(accordo / quarti * 100, 1) if quarti else 0.0,
                "quarti": quarti}


def _f(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default
