"""Climate Renault EV Center: pre-climatizzazione abitacolo (wrap del climate Renault)."""
from __future__ import annotations

import logging

from homeassistant.components.climate import (
    ClimateEntity,
    ClimateEntityFeature,
    HVACMode,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN, UnitOfTemperature
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util.unit_conversion import TemperatureConverter

from .const import DOMAIN
from .coordinator import RenaultMateCoordinator
from .dashboard import slugify

_LOGGER = logging.getLogger(__name__)


def _find_climate(hass: HomeAssistant, coordinator: RenaultMateCoordinator, name: str) -> str | None:
    registry = er.async_get(hass)

    def _nostra(entity_id: str) -> bool:
        # al riavvio il nostro climate è già negli stati: non deve avvolgere sé stesso
        reg = registry.async_get(entity_id)
        return reg is not None and reg.platform == DOMAIN

    scelta = str(coordinator.opts.get("climate_entity") or "")
    if scelta and _nostra(scelta):
        scelta = ""
    for cand in (scelta, f"climate.{slugify(name)}"):
        if cand and not _nostra(cand) and (hass.states.get(cand) or registry.async_get(cand)):
            return cand
    lname = str(name).lower()
    for state in hass.states.async_all("climate"):
        friendly = str(state.attributes.get("friendly_name", "")).lower()
        if (lname in friendly or "renault" in friendly) and not _nostra(state.entity_id):
            return state.entity_id
    # scelta in Configura ma non ancora caricata: resta non disponibile finché non arriva
    return scelta or None


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator: RenaultMateCoordinator = hass.data[DOMAIN][entry.entry_id]
    name = str(entry.data.get("name") or entry.title or "Renault")
    source = _find_climate(hass, coordinator, name)
    if not source:
        _LOGGER.info("Nessuna entità climate Renault trovata: climate non creato")
        return
    async_add_entities([MateClimate(coordinator, name, source)])


class MateClimate(CoordinatorEntity[RenaultMateCoordinator], ClimateEntity):
    """Pre-climatizzazione: inoltra i comandi al climate dell'integrazione Renault."""

    _attr_has_entity_name = False
    _attr_hvac_modes = [HVACMode.OFF, HVACMode.HEAT_COOL]
    _attr_supported_features = (
        ClimateEntityFeature.TARGET_TEMPERATURE
        | ClimateEntityFeature.TURN_ON
        | ClimateEntityFeature.TURN_OFF
    )
    _attr_target_temperature_step = 1

    def __init__(self, coordinator: RenaultMateCoordinator, name: str, source: str) -> None:
        super().__init__(coordinator)
        self._source = source
        self._attr_device_info = coordinator.device_info
        self._attr_unique_id = f"{coordinator.entry.entry_id}_climate"
        self._attr_name = f"{name} Climatizzatore"
        # le temperature dell'entità sorgente sono già nell'unità di Home Assistant
        self._attr_temperature_unit = coordinator.hass.config.units.temperature_unit

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(async_track_state_change_event(
            self.hass, [self._source], self._source_changed))

    @callback
    def _source_changed(self, event) -> None:  # noqa: ARG002
        self.async_write_ha_state()

    @property
    def _src(self):
        return self.hass.states.get(self._source)

    def _src_attr(self, key: str):
        s = self._src
        return s.attributes.get(key) if s else None

    @property
    def available(self) -> bool:
        s = self._src
        return super().available and s is not None and s.state != STATE_UNAVAILABLE

    @property
    def hvac_mode(self) -> HVACMode | None:
        s = self._src
        if s is None or s.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return None
        return HVACMode.OFF if s.state == HVACMode.OFF else HVACMode.HEAT_COOL

    @property
    def target_temperature(self) -> float | None:
        return self._src_attr("temperature")

    @property
    def current_temperature(self) -> float | None:
        return self._src_attr("current_temperature")

    def _limits(self) -> tuple[float, float]:
        """15-25 °C, ristretti ai limiti dell'entità sorgente."""
        low, high = (TemperatureConverter.convert(t, UnitOfTemperature.CELSIUS, self.temperature_unit)
                     for t in (15, 25))
        src_low, src_high = self._src_attr("min_temp"), self._src_attr("max_temp")
        if src_low is None or src_high is None:
            return low, high
        if max(low, src_low) > min(high, src_high):
            return src_low, src_high
        return max(low, src_low), min(high, src_high)

    @property
    def min_temp(self) -> float:
        return self._limits()[0]

    @property
    def max_temp(self) -> float:
        return self._limits()[1]

    async def _call(self, service: str, **data) -> None:
        await self.hass.services.async_call(
            "climate", service, {"entity_id": self._source, **data},
            blocking=True, context=self._context,
        )

    async def async_set_hvac_mode(self, hvac_mode: HVACMode) -> None:
        off = hvac_mode == HVACMode.OFF
        needed = ClimateEntityFeature.TURN_OFF if off else ClimateEntityFeature.TURN_ON
        if not (self._src_attr("supported_features") or 0) & needed:
            # sorgente senza turn_on/turn_off: si passa dalla modalità
            modes = self._src_attr("hvac_modes") or []
            wanted = ("off",) if off else ("heat_cool", "auto", "heat", "cool")
            mode = next((m for m in wanted if m in modes), None)
            if mode:
                await self._call("set_hvac_mode", hvac_mode=mode)
                return
        await self._call("turn_off" if off else "turn_on")

    async def async_set_temperature(self, **kwargs) -> None:
        if (mode := kwargs.get("hvac_mode")) is not None:
            await self.async_set_hvac_mode(mode)
        if (temp := kwargs.get("temperature")) is not None:
            await self._call("set_temperature", temperature=temp)
