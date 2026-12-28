"""Ripristino delle entità che partono da un'opzione di «Configura»."""
from __future__ import annotations

from typing import Any

from homeassistant.core import State
from homeassistant.helpers.restore_state import ExtraStoredData, RestoreEntity


class _Option(ExtraStoredData):
    def __init__(self, value: Any) -> None:
        self.value = value

    def as_dict(self) -> dict[str, Any]:
        return {"option": self.value}


class OptionRestoreEntity(RestoreEntity):
    """L'ultimo stato vale solo finché l'opzione di partenza non cambia."""

    _option_value: Any = None   # opzione in vigore (tipo JSON)
    _option_off_wins = False    # opzione spenta mai applicata dalle vecchie versioni

    @property
    def extra_restore_state_data(self) -> ExtraStoredData:
        return _Option(self._option_value)

    async def async_get_restored_state(self) -> State | None:
        """Ultimo stato, oppure None se l'opzione è cambiata: vale quella nuova."""
        last = await self.async_get_last_state()
        extra = await self.async_get_last_extra_data()
        saved = extra.as_dict() if extra else {}
        # dati salvati dalle versioni precedenti: nessuna opzione, si ripristina
        # (tranne dove spegnere l'opzione non aveva alcun effetto)
        if "option" not in saved:
            return None if self._option_off_wins and self._option_value is False else last
        if saved["option"] != self._option_value:
            return None
        return last
