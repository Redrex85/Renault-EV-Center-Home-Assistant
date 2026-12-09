"""Costo di ricarica integrato campione per campione (tariffe dinamiche).

Con Octopus/Nord Pool il prezzo cambia anche dentro la stessa sessione: ogni
kWh va pagato al prezzo del momento in cui e' passato, non al prezzo letto
all'avvio. Modulo puro, senza dipendenze da Home Assistant.
"""
from __future__ import annotations


def sample(cost_accum: float, kwh_priced: float, kwh_tot: float, kwh_rete: float,
           prezzo_rete: float, prezzo_fv: float) -> tuple[float, float]:
    """Aggiunge un campione: ritorna (costo accumulato, kWh gia' prezzati).

    `kwh_rete` e' la quota pagata (min(wallbox, prelievo rete)); il resto e'
    fotovoltaico o batteria di casa e vale `prezzo_fv`.
    """
    kwh_rete = min(max(kwh_rete, 0.0), max(kwh_tot, 0.0))
    return (cost_accum + kwh_rete * prezzo_rete
            + (kwh_tot - kwh_rete) * prezzo_fv, kwh_priced + kwh_tot)


def final(cost_accum: float, kwh_priced: float, kwh: float,
          prezzo_ultimo: float) -> float | None:
    """Costo di fine sessione, None se non c'e' nessun campione valido.

    Energia mai campionata (poller fermo, auto addormentata, timeout cloud) va
    al prezzo piu' recente invece di sparire; se l'integrale ha visto piu' kWh
    del misurato, il costo viene scalato per restare coerente.
    """
    if kwh_priced <= 0.01 or kwh <= 0:
        return None
    if kwh < kwh_priced:
        return cost_accum * (kwh / kwh_priced)
    return cost_accum + (kwh - kwh_priced) * prezzo_ultimo
