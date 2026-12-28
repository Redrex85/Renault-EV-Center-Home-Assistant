"""Switch Renault EV Center: abilita notifiche e automazioni di ricarica."""
from __future__ import annotations

import logging

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import (
    CONF_LOW_SOC_ENABLED,
    CONF_MODEL,
    CONF_NOTIFY_CHARGE_END,
    CONF_NOTIFY_CHARGE_START,
    DOMAIN,
    TYRE_MODEL,
)
from .coordinator import RenaultMateCoordinator
from .restore import OptionRestoreEntity

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    coordinator: RenaultMateCoordinator = hass.data[DOMAIN][entry.entry_id]
    base = {**entry.data, **entry.options}

    def opzione(key: str) -> bool:
        return bool(base.get(key, True))

    entities = [
        MateSwitch(coordinator, "notify_daily", True, "mdi:calendar-today"),
        MateSwitch(coordinator, "notify_deadline", True, "mdi:calendar-alert"),
        MateSwitch(coordinator, "notify_ready", True, "mdi:car-clock"),
        MateSwitch(coordinator, "notify_start", opzione(CONF_NOTIFY_CHARGE_START), "mdi:battery-charging"),
        MateSwitch(coordinator, "notify_end", opzione(CONF_NOTIFY_CHARGE_END), "mdi:battery-charging-complete"),
        MateSwitch(coordinator, "low_soc", opzione(CONF_LOW_SOC_ENABLED), "mdi:battery-alert"),
        MateSwitch(coordinator, "charge_sched", False, "mdi:calendar-clock"),
        MateSwitch(coordinator, "balance", False, "mdi:solar-power"),
        MateSwitch(coordinator, "home_balance", False, "mdi:home-lightning-bolt"),
        MateSwitch(coordinator, "battery_night_only", False, "mdi:weather-night"),
    ]
    # lo switch GSE esiste solo se la sperimentazione è abilitata in configurazione
    if getattr(coordinator, "gse_enabled", False):
        entities.append(MateSwitch(coordinator, "gse", False, "mdi:transmission-tower"))
    # avviso pressione gomme: solo per la Zoe (unica con i 4 sensori Renault)
    if str(base.get(CONF_MODEL) or "").strip().lower().startswith(TYRE_MODEL):
        entities.append(MateSwitch(coordinator, "tyre_alert", True, "mdi:car-tire-alert"))
    async_add_entities(entities)


class MateSwitch(CoordinatorEntity[RenaultMateCoordinator], OptionRestoreEntity, SwitchEntity):
    _attr_has_entity_name = True

    def __init__(self, coordinator, key, default, icon) -> None:
        super().__init__(coordinator)
        self._key = key
        self._default = default
        self._option_value = default
        # le uniche tre con un'opzione in «Configura»
        self._option_off_wins = key in ("notify_start", "notify_end", "low_soc")
        self._attr_device_info = coordinator.device_info
        self._attr_unique_id = f"{coordinator.entry.entry_id}_sw_{key}"
        self._attr_translation_key = key
        self._attr_icon = icon
        self._attr_is_on = default

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_restored_state()
        if last is not None and last.state in ("on", "off"):
            self._attr_is_on = last.state == "on"
        self.coordinator.register_setting("switch", self._key, self.entity_id)

    @property
    def is_on(self) -> bool:
        return bool(self._attr_is_on)

    @property
    def extra_state_attributes(self):
        if self._key == "low_soc":
            # usati dalla vista Automazioni per mostrare soglia/orari/giorni correnti
            return {"giorni": list(getattr(self.coordinator, "low_soc_days", [])),
                    "soglia": getattr(self.coordinator, "low_soc_threshold", None),
                    "dalle": getattr(self.coordinator, "low_soc_start", None),
                    "alle": getattr(self.coordinator, "low_soc_end", None)}
        return {}

    async def async_turn_on(self, **kwargs) -> None:
        self._attr_is_on = True
        self.async_write_ha_state()
        await self.coordinator.async_request_refresh()

    async def async_turn_off(self, **kwargs) -> None:
        self._attr_is_on = False
        self.async_write_ha_state()
        await self.coordinator.async_request_refresh()
