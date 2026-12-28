"""Config flow Renault EV Center: selezione guidata delle entità."""
from __future__ import annotations

import logging
import math
from datetime import datetime
from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.util import slugify
from homeassistant.helpers.selector import (
    BooleanSelector,
    EntitySelector,
    EntitySelectorConfig,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectOptionDict,
    TextSelector,
    TimeSelector,
    DateSelector,
)

from .const import (
    CONF_BATTERY_LEVEL,
    CONF_BOLLO_EV,
    CONF_BOLLO_TERMICO,
    CONF_CAPACITY,
    CONF_CHARGING_EFFICIENCY,
    CONF_CHARGING_ENTITY,
    CONF_CHARGE_SCHED_MODE,
    CONF_CHARGE_MERGE,
    CONF_CHARGE_START_TIME,
    CONF_CHARGE_STOP_TIME,
    CONF_CHARGE_START_SOC,
    CONF_CHARGE_STOP_SOC,
    CONF_CHARGE_START_BUTTON,
    CONF_AC_BUTTON,
    CONF_CLIMATE_ENTITY,
    CONF_CHARGE_TARGET_NUMBER,
    CONF_CREATE_DASHBOARD,
    CONF_WB_CHARGE_SWITCH,
    CONF_WB_STOP_SWITCH,
    CONF_LIGHT_ENTITY,
    CONF_HORN_ENTITY,
    CONF_HAS_PV,
    CONF_PROFILE,
    PROFILES,
    PROFILE_BASE,
    PROFILE_PRO,
    PROFILE_ENTERPRISE,
    DEFAULT_PROFILE,
    CONF_BALANCE_GRID_SENSOR,
    CONF_BALANCE_BATTERY_SENSOR,
    CONF_BALANCE_INVERT_GRID,
    CONF_BALANCE_INCLUDE_BATTERY,
    CONF_BALANCE_WPA,
    CONF_BALANCE_BATTERY_SOC_SENSOR,
    CONF_BATTERY_PRIORITY_MIN,
    CONF_LOW_SOC_ENABLED,
    CONF_LOW_SOC_THRESHOLD,
    CONF_LOW_SOC_START,
    CONF_LOW_SOC_END,
    CONF_LOW_SOC_DAYS,
    DEFAULT_LOW_SOC_DAYS,
    WEEKDAYS as WEEKDAY_KEYS,
    CONF_MODEL,
    MODELS,
    CONF_CO2_ENABLED,
    CONF_GEOCODE_ENABLED,
    CONF_AVG_KMH,
    CONF_CO2_GRID_GKWH,
    CONF_CO2_THERMAL_GKM,
    CONF_DIESEL_PRICE_ENTITY,
    CONF_FUEL_CONSUMPTION,
    CONF_FUEL_ENABLED,
    CONF_FUEL_LABEL,
    CONF_FUEL_PRICE,
    CONF_LOCATION_ENTITY,
    CONF_MAINT_ENABLED,
    CONF_ASSICURAZIONE_COSTO,
    CONF_ASSICURAZIONE_DATA,
    CONF_NOTIFY_CHARGE_END,
    CONF_NOTIFY_CHARGE_START,
    CONF_NOTIFY_DAYS,
    CONF_NOTIFY_SCADENZE_TIME,
    CONF_NOTIFY_SERVICE,
    CONF_RESERVE_KM,
    CONF_NOTIFY_SUMMARY_TIME,
    CONF_NOTIFY_READY_TIME,
    CONF_TAGLIANDO_DATA,
    CONF_TAGLIANDO_MODE,
    CONF_NAME,
    CONF_ODOMETER,
    CONF_PLUG_ENTITY,
    CONF_POLL_INTERVAL,
    CONF_PRICE_HOME,
    CONF_PRICE_HOME_ENTITY,
    CONF_PRICE_FORECAST,
    CONF_PRICE_F1,
    CONF_PRICE_F2,
    CONF_PRICE_F3,
    CONF_PRICE_PUBLIC,
    CONF_PRICE_SOLAR,
    CONF_ZONE_PRICES,
    CONF_PRE_KWH,
    CONF_PRE_EUR,
    CONF_INSTALL_ODO,
    CONF_RANGE,
    CONF_SCAD_ASSICURAZIONE,
    CONF_SCAD_BOLLO,
    CONF_SCAD_REVISIONE,
    CONF_SCADENZE_ENABLED,
    CONF_SOLAR_ZONE,
    CONF_TAG_EV,
    CONF_TAG_TERMICO,
    CONF_TAGLIANDO_INTERVALLO,
    CONF_TYRE_INTERVAL,
    CONF_PURCHASE_DATE,
    CONF_TARGET_SOC,
    CONF_TEMP_ENTITY,
    CONF_TRIP_TIMEOUT,
    CONF_WALLBOX_ENABLED,
    CONF_WB_MAX_CURRENT,
    CONF_GSE_ENABLED,
    CONF_GSE_WPA,
    CONF_GSE_KW_MAX,
    CONF_GSE_KW_RIDOTTA,
    CONF_GSE_START,
    CONF_GSE_END,
    CONF_GSE_DOMENICA,
    CONF_GSE_HOLIDAY,
    CONF_HOME_POWER_SENSOR,
    CONF_HOME_METER_KW,
    CONF_HOME_MAX_AMPS,
    CONF_HOME_REDUCE_AMPS,
    DEFAULT_HOME_METER_KW,
    DEFAULT_HOME_MAX_AMPS,
    DEFAULT_HOME_REDUCE_AMPS,
    HOME_METER_OPTIONS,
    DEFAULT_GSE_WPA,
    DEFAULT_GSE_KW_MAX,
    DEFAULT_GSE_KW_RIDOTTA,
    DEFAULT_GSE_START,
    DEFAULT_GSE_END,
    CONF_WB_CURRENT,
    CONF_WB_POWER,
    CONF_WB_SESSION_ENERGY,
    CONF_WB_SESSION_TIME,
    CONF_WB_STATE,
    CONF_WB_TOTAL_ENERGY,
    CONF_WB_VOLTAGE,
    DEFAULT_BOLLO_EV,
    DEFAULT_BOLLO_TERMICO,
    DEFAULT_CAPACITY,
    MODEL_CAPACITY,
    DEFAULT_CO2_GRID_GKWH,
    DEFAULT_CO2_THERMAL_GKM,
    DEFAULT_EFFICIENCY,
    DEFAULT_FUEL_CONSUMPTION,
    DEFAULT_FUEL_LABEL,
    DEFAULT_FUEL_PRICE,
    DEFAULT_NAME,
    DEFAULT_LOW_SOC_THRESHOLD,
    DEFAULT_MAX_AMPS,
    DEFAULT_MIN_AMPS,
    DEFAULT_BATTERY_PRIORITY,
    DEFAULT_WPA,
    DEFAULT_WPA_LEGACY,
    DEFAULT_LOW_SOC_START,
    DEFAULT_LOW_SOC_END,
    DEFAULT_NOTIFY_DAYS,
    DEFAULT_RESERVE_KM,
    DEFAULT_NOTIFY_SCADENZE_TIME,
    DEFAULT_NOTIFY_SUMMARY_TIME,
    DEFAULT_NOTIFY_READY_TIME,
    DEFAULT_POLL_INTERVAL,
    DEFAULT_PRICE_HOME,
    DEFAULT_PRICE_PUBLIC,
    DEFAULT_PRICE_SOLAR,
    DEFAULT_SOLAR_ZONE,
    DEFAULT_TAG_EV,
    DEFAULT_TAG_TERMICO,
    DEFAULT_TAGLIANDO_INTERVALLO,
    DEFAULT_TYRE_INTERVAL,
    DEFAULT_ASSICURAZIONE_COSTO,
    DEFAULT_TARGET_SOC,
    DEFAULT_TRIP_TIMEOUT,
    DOMAIN,
)

_LOGGER = logging.getLogger(__name__)

PERCENT_SENSOR = EntitySelectorConfig(domain="sensor", device_class="battery")
ENERGY_SENSOR = EntitySelectorConfig(domain="sensor", device_class=["energy", "energy_storage"])

WEEKDAY_LABELS = {
    "mon": "Lunedì", "tue": "Martedì", "wed": "Mercoledì", "thu": "Giovedì",
    "fri": "Venerdì", "sat": "Sabato", "sun": "Domenica",
}
WEEKDAY_OPTIONS = [SelectOptionDict(value=k, label=v) for k, v in WEEKDAY_LABELS.items()]

# HA non traduce le label dei SelectSelector né lo unit_of_measurement dei NumberSelector:
# si passano già nella lingua di Home Assistant.
_WEEKDAYS = {
    "it": ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"],
    "en": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "fr": ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    "es": ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
    "de": ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
    "hr": ["Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota", "Nedjelja"],
    "nl": ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"],
}
_WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
_UNITS = {
    "€/anno": {"en": "€/year", "fr": "€/an", "es": "€/año", "de": "€/Jahr", "hr": "€/godina", "nl": "€/jaar"},
    "gg": {"en": "days", "fr": "j", "es": "días", "de": "Tage", "hr": "dana", "nl": "dagen"},
}
_MODE_LABELS = {
    "it": "data", "en": "date", "fr": "date", "es": "fecha", "de": "Datum", "hr": "datum", "nl": "datum",
}
_MODEL_LABELS = {
    "it": "Custom", "en": "Custom", "fr": "Personnalisé", "es": "Personalizado",
    "de": "Benutzerdefiniert", "hr": "Prilagođeno", "nl": "Aangepast",
}


def _flow_lang(hass: Any) -> str:
    lang = str(getattr(getattr(hass, "config", None), "language", "") or "it")
    return (lang.split("-")[0] or "it").lower()


def _unit(lang: str, unit: str) -> str:
    return _UNITS.get(unit, {}).get(lang, unit)


def _weekday_options(lang: str) -> list[SelectOptionDict]:
    labels = _WEEKDAYS.get(lang) or _WEEKDAYS["it"]
    return [SelectOptionDict(value=k, label=labels[i]) for i, k in enumerate(_WEEKDAY_KEYS)]


def _tagliando_mode_options(lang: str) -> list[SelectOptionDict]:
    return [SelectOptionDict(value="km", label="km"),
            SelectOptionDict(value="data", label=_MODE_LABELS.get(lang, "data"))]


def _model_options(lang: str) -> list[SelectOptionDict]:
    return [SelectOptionDict(value=m, label=(_MODEL_LABELS.get(lang, "Custom")
                                            if m == "Custom" else m)) for m in MODELS]


def _flat(data: dict[str, Any]) -> dict[str, Any]:
    """Appiattisce i campi dentro le sezioni (config flow con section())."""
    out: dict[str, Any] = {}
    for k, v in data.items():
        if isinstance(v, dict):
            out.update(v)
        else:
            out[k] = v
    return out


ZONE_SLOTS = 8


def _zone_pairs(raw: Any) -> list[tuple[str, float]]:
    """Coppie (zona, prezzo) dall'opzione `zone_prices` (dict o testo)."""
    if isinstance(raw, dict):
        items = list(raw.items())
    else:
        items = [p.partition("=")[::2] for p in str(raw or "").split(",") if "=" in p]
    out: list[tuple[str, float]] = []
    for key, value in items:
        z = str(key or "").strip().lower()
        if z.startswith("zone."):
            z = z[5:]
        if not z:
            continue
        try:
            out.append((z, float(value)))
        except (TypeError, ValueError):
            continue
    return out


def _zone_slot_schema(defaults: dict[str, Any]) -> dict[Any, Any]:
    """8 righe zona/prezzo: dropdown delle zone HA + tariffa da applicare."""
    pairs = _zone_pairs(defaults.get(CONF_ZONE_PRICES))
    sch: dict[Any, Any] = {}
    for i in range(1, ZONE_SLOTS + 1):
        z, p = pairs[i - 1] if i <= len(pairs) else ("", 0.0)
        desc = {"suggested_value": f"zone.{z}"} if z else {}
        sch[vol.Optional(f"zone_{i}", description=desc)] = EntitySelector(
            EntitySelectorConfig(domain="zone"))
        sch[vol.Optional(f"price_{i}", default=p)] = NumberSelector(
            NumberSelectorConfig(min=0, max=10, step=0.001, unit_of_measurement="€/kWh",
                                 mode=NumberSelectorMode.BOX))
    return sch


def _collect_zone_prices(data: dict[str, Any]) -> None:
    """zone_N/price_N → `zone_prices` {zona: prezzo}, togliendo le chiavi del form.

    Se la sezione non è stata inviata (collassata) il valore salvato resta intatto.
    """
    if not any(f"zone_{i}" in data for i in range(1, ZONE_SLOTS + 1)):
        return
    pairs: dict[str, float] = {}
    for i in range(1, ZONE_SLOTS + 1):
        z = str(data.pop(f"zone_{i}", "") or "").strip().lower()
        p = data.pop(f"price_{i}", None)
        if z.startswith("zone."):
            z = z[5:]
        if not z:
            continue
        try:
            pairs[z] = float(p) if p not in (None, "") else 0.0
        except (TypeError, ValueError):
            pairs[z] = 0.0
    data[CONF_ZONE_PRICES] = pairs


def _meter_opt(v: Any) -> str:
    """Contatore come opzione valida ('3' · '4.5' · '6' · '10'): niente '.0' finale."""
    try:
        f = float(v)
    except (TypeError, ValueError):
        return "6"
    return str(int(f)) if f == int(f) else str(f)


def _finite(data: dict[str, Any]) -> dict[str, Any]:
    """NumberSelector accetta "nan" (i confronti con min/max sono falsi): si scarta."""
    return {k: v for k, v in data.items() if not (isinstance(v, float) and not math.isfinite(v))}


def _norm_date(v: Any) -> str:
    """Riporta al formato ISO YYYY-MM-DD, l'unico che il DateSelector di HA accetta.

    Un valore vuoto o non interpretabile diventa "": il campo resta vuoto invece
    di far saltare la validazione con «Could not parse date at 'sezione.campo'».
    """
    s = str(v or "").strip()
    if not s:
        return ""
    for fmt in ("%Y-%m-%d", "%Y/%m/%d", "%Y%m%d", "%d/%m/%Y", "%d-%m-%Y", "%d.%m.%Y"):
        try:
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    _LOGGER.warning("Data non valida nel modulo Configura (%r): campo azzerato", v)
    return ""


def _sugg_date(v: Any) -> dict:
    """suggested_value per DateSelector: SOLO una data ISO valida (altrimento errore di parsing)."""
    s = _norm_date(v)
    return {"description": {"suggested_value": s}} if s else {}


def _car_schema(defaults: dict[str, Any], lang: str = "it") -> vol.Schema:
    return vol.Schema({
        vol.Required("car"): section(vol.Schema({
            # PRIMO campo: il modello decide la foto dell'auto (e la dashboard)
            vol.Required(CONF_MODEL, default=defaults.get(CONF_MODEL, MODELS[0])): SelectSelector(
                SelectSelectorConfig(options=_model_options(lang))),
            vol.Required(CONF_NAME, default=defaults.get(CONF_NAME, DEFAULT_NAME)): str,
            vol.Required(
                CONF_ODOMETER, description={"suggested_value": defaults.get(CONF_ODOMETER)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor", device_class="distance")),
            vol.Required(
                CONF_BATTERY_LEVEL, description={"suggested_value": defaults.get(CONF_BATTERY_LEVEL)}
            ): EntitySelector(PERCENT_SENSOR),
            vol.Required(
                CONF_RANGE, description={"suggested_value": defaults.get(CONF_RANGE)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor", device_class="distance")),
            vol.Required(
                CONF_CHARGING_ENTITY, description={"suggested_value": defaults.get(CONF_CHARGING_ENTITY)}
            ): EntitySelector(EntitySelectorConfig(domain=["binary_sensor", "sensor"])),
            vol.Optional(
                CONF_PLUG_ENTITY, description={"suggested_value": defaults.get(CONF_PLUG_ENTITY)}
            ): EntitySelector(EntitySelectorConfig(domain=["binary_sensor", "sensor"])),
            vol.Optional(
                CONF_LOCATION_ENTITY, description={"suggested_value": defaults.get(CONF_LOCATION_ENTITY)}
            ): EntitySelector(EntitySelectorConfig(domain=["device_tracker", "sensor"])),
            # baseline del confronto: 0 = dall'inizio vita dell'auto, 1 = dal giorno
            # dell'installazione, da 100 in su = i km alla data d'acquisto (auto usata)
            vol.Optional(CONF_INSTALL_ODO, default=defaults.get(CONF_INSTALL_ODO, 1.0)): NumberSelector(
                NumberSelectorConfig(min=0, max=1000000, step=1, unit_of_measurement="km",
                                     mode=NumberSelectorMode.BOX)),
        }), {"collapsed": True}),
        vol.Required("commands"): section(vol.Schema({
            vol.Optional(
                CONF_CHARGE_START_BUTTON, description={"suggested_value": defaults.get(CONF_CHARGE_START_BUTTON)}
            ): EntitySelector(EntitySelectorConfig(domain=["button", "switch"])),
            vol.Optional(
                CONF_AC_BUTTON, description={"suggested_value": defaults.get(CONF_AC_BUTTON)}
            ): EntitySelector(EntitySelectorConfig(domain=["button", "switch"])),
            vol.Optional(
                CONF_CLIMATE_ENTITY, description={"suggested_value": defaults.get(CONF_CLIMATE_ENTITY)}
            ): EntitySelector(EntitySelectorConfig(domain="climate")),
            vol.Optional(
                CONF_LIGHT_ENTITY, description={"suggested_value": defaults.get(CONF_LIGHT_ENTITY)}
            ): EntitySelector(EntitySelectorConfig(domain=["light", "switch", "button"])),
            vol.Optional(
                CONF_HORN_ENTITY, description={"suggested_value": defaults.get(CONF_HORN_ENTITY)}
            ): EntitySelector(EntitySelectorConfig(domain=["button", "switch"])),
            # Target di carica Renault: usato dall'automazione «Programma ricarica» (vista Automazioni)
            vol.Optional(
                CONF_CHARGE_TARGET_NUMBER,
                description={"suggested_value": defaults.get(CONF_CHARGE_TARGET_NUMBER)},
            ): EntitySelector(EntitySelectorConfig(domain="number")),
        }), {"collapsed": True}),
    })


def _wallbox_schema(defaults: dict[str, Any], profile: str = DEFAULT_PROFILE) -> vol.Schema:
    """Sezioni wallbox + GSE + (solo enterprise) fotovoltaico."""
    schema: dict[Any, Any] = {}
    # Wallbox (+ Bilanciamento casa + GSE): solo con una wallbox (pro/enterprise).
    # In Base NON compare la sezione Wallbox.
    if profile != PROFILE_BASE:
        schema[vol.Required("wallbox")] = section(vol.Schema({
            vol.Required(CONF_WALLBOX_ENABLED, default=defaults.get(CONF_WALLBOX_ENABLED, True)): BooleanSelector(),
            # opzionali anche potenza e stato: chi misura solo con una pinza
            # (Shelly EM) o ha una wallbox senza stato non deve restare bloccato.
            # Senza potenza la pagina Wallbox e il bilanciamento restano fermi;
            # senza stato il tipo di ricarica resta "Non in Carica".
            vol.Optional(
                CONF_WB_POWER, description={"suggested_value": defaults.get(CONF_WB_POWER)}
            ): EntitySelector(EntitySelectorConfig(domain=["sensor", "number"])),
            vol.Optional(
                CONF_WB_CURRENT, description={"suggested_value": defaults.get(CONF_WB_CURRENT)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            vol.Optional(
                CONF_WB_VOLTAGE, description={"suggested_value": defaults.get(CONF_WB_VOLTAGE)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            vol.Optional(
                CONF_WB_STATE, description={"suggested_value": defaults.get(CONF_WB_STATE)}
            ): EntitySelector(EntitySelectorConfig(domain=["sensor", "binary_sensor"])),
            vol.Optional(
                CONF_WB_SESSION_ENERGY, description={"suggested_value": defaults.get(CONF_WB_SESSION_ENERGY)}
            ): EntitySelector(ENERGY_SENSOR),
            vol.Optional(
                CONF_WB_TOTAL_ENERGY, description={"suggested_value": defaults.get(CONF_WB_TOTAL_ENERGY)}
            ): EntitySelector(ENERGY_SENSOR),
            vol.Optional(
                CONF_WB_MAX_CURRENT, description={"suggested_value": defaults.get(CONF_WB_MAX_CURRENT)}
            ): EntitySelector(EntitySelectorConfig(domain=["number"])),
            vol.Optional(
                CONF_WB_SESSION_TIME, description={"suggested_value": defaults.get(CONF_WB_SESSION_TIME)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            # opzionali: molte wallbox non espongono uno switch di avvio/stop
            # (o l'utente non ha wallbox) e i campi obbligatori bloccavano il salvataggio
            vol.Optional(
                CONF_WB_CHARGE_SWITCH, description={"suggested_value": defaults.get(CONF_WB_CHARGE_SWITCH)}
            ): EntitySelector(EntitySelectorConfig(domain=["switch", "button"])),
            vol.Optional(
                CONF_WB_STOP_SWITCH, description={"suggested_value": defaults.get(CONF_WB_STOP_SWITCH)}
            ): EntitySelector(EntitySelectorConfig(domain=["switch", "button"])),
            # temperatura wallbox: senza questa entita' mappata la pagina Wallbox
            # mostrava 0,0 C (il fallback cercava solo *wallbox*temperature*)
            vol.Optional(
                "wallbox_temp_entity", description={"suggested_value": defaults.get("wallbox_temp_entity", "")}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
        }), {"collapsed": True})
        schema[vol.Required("home")] = section(vol.Schema({
            vol.Optional(
                CONF_HOME_POWER_SENSOR, description={"suggested_value": defaults.get(CONF_HOME_POWER_SENSOR)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            vol.Optional(CONF_HOME_METER_KW, default=_meter_opt(defaults.get(CONF_HOME_METER_KW, DEFAULT_HOME_METER_KW))): SelectSelector(
                SelectSelectorConfig(options=HOME_METER_OPTIONS)),
            vol.Optional(CONF_HOME_MAX_AMPS, default=defaults.get(CONF_HOME_MAX_AMPS, DEFAULT_HOME_MAX_AMPS)): NumberSelector(
                NumberSelectorConfig(min=6, max=32, step=1, unit_of_measurement="A", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_HOME_REDUCE_AMPS, default=defaults.get(CONF_HOME_REDUCE_AMPS, DEFAULT_HOME_REDUCE_AMPS)): NumberSelector(
                NumberSelectorConfig(min=6, max=32, step=1, unit_of_measurement="A", mode=NumberSelectorMode.BOX)),
        }), {"collapsed": True})
        schema[vol.Required("gse")] = section(vol.Schema({
            vol.Optional(CONF_GSE_ENABLED, default=defaults.get(CONF_GSE_ENABLED, False)): BooleanSelector(),
            vol.Optional(CONF_GSE_KW_MAX, default=defaults.get(CONF_GSE_KW_MAX, DEFAULT_GSE_KW_MAX)): NumberSelector(
                NumberSelectorConfig(min=1, max=50, step=0.1, unit_of_measurement="kW",
                                     mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_GSE_KW_RIDOTTA, default=defaults.get(CONF_GSE_KW_RIDOTTA, DEFAULT_GSE_KW_RIDOTTA)): NumberSelector(
                NumberSelectorConfig(min=1, max=50, step=0.1, unit_of_measurement="kW",
                                     mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_GSE_START, default=defaults.get(CONF_GSE_START, DEFAULT_GSE_START)): TimeSelector(),
            vol.Optional(CONF_GSE_END, default=defaults.get(CONF_GSE_END, DEFAULT_GSE_END)): TimeSelector(),
            vol.Optional(CONF_GSE_DOMENICA, default=defaults.get(CONF_GSE_DOMENICA, True)): BooleanSelector(),
            vol.Optional(CONF_GSE_HOLIDAY, description={"suggested_value": defaults.get(CONF_GSE_HOLIDAY)}): EntitySelector(
                EntitySelectorConfig(domain=["binary_sensor", "input_boolean"])),
            vol.Optional(CONF_GSE_WPA, default=defaults.get(CONF_GSE_WPA, DEFAULT_GSE_WPA)): NumberSelector(
                NumberSelectorConfig(min=100, max=800, step=10, unit_of_measurement="W/A",
                                     mode=NumberSelectorMode.BOX)),
        }), {"collapsed": True})
    # fotovoltaico: SOLO enterprise
    if profile == PROFILE_ENTERPRISE:
        schema[vol.Required("solar")] = section(vol.Schema({
            vol.Required(CONF_HAS_PV, default=defaults.get(CONF_HAS_PV, False)): BooleanSelector(),
            vol.Optional(
                CONF_BALANCE_GRID_SENSOR, description={"suggested_value": defaults.get(CONF_BALANCE_GRID_SENSOR)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            vol.Optional(
                CONF_BALANCE_BATTERY_SENSOR, description={"suggested_value": defaults.get(CONF_BALANCE_BATTERY_SENSOR)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            vol.Optional(CONF_BALANCE_INVERT_GRID, default=defaults.get(CONF_BALANCE_INVERT_GRID, False)): BooleanSelector(),
            vol.Optional(CONF_BALANCE_INCLUDE_BATTERY, default=defaults.get(CONF_BALANCE_INCLUDE_BATTERY, False)): BooleanSelector(),
            vol.Optional(CONF_BALANCE_WPA, default=defaults.get(CONF_BALANCE_WPA, DEFAULT_WPA)): NumberSelector(
                NumberSelectorConfig(min=100, max=1500, step=10, unit_of_measurement="W/A", mode=NumberSelectorMode.BOX)),
            vol.Optional(
                CONF_BALANCE_BATTERY_SOC_SENSOR, description={"suggested_value": defaults.get(CONF_BALANCE_BATTERY_SOC_SENSOR)}
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
            vol.Optional(CONF_BATTERY_PRIORITY_MIN, default=defaults.get(CONF_BATTERY_PRIORITY_MIN, DEFAULT_BATTERY_PRIORITY)): NumberSelector(
                NumberSelectorConfig(min=0, max=100, step=5, unit_of_measurement="%")),
        }), {"collapsed": True})
    return vol.Schema(schema)


def _home_values(data: dict[str, Any]) -> tuple[str, float, float, float] | None:
    """(sensore casa, ampere ridotti, contatore kW, watt per ampere); None se non in uso."""
    if not data.get(CONF_HOME_POWER_SENSOR):
        return None
    try:
        return (str(data[CONF_HOME_POWER_SENSOR]),
                float(data.get(CONF_HOME_REDUCE_AMPS) or DEFAULT_HOME_REDUCE_AMPS),
                float(data.get(CONF_HOME_METER_KW) or DEFAULT_HOME_METER_KW),
                # il più alto dichiarato: in trifase basta che lo dica uno dei due
                max(float(data.get(CONF_GSE_WPA) or DEFAULT_GSE_WPA),
                    float(data.get(CONF_BALANCE_WPA) or 0)))
    except (TypeError, ValueError):
        return None


def _reduce_over_meter(data: dict[str, Any]) -> bool:
    """La corrente "ridotta" da sola supera la potenza del contatore."""
    v = _home_values(data)
    return v is not None and v[1] * v[3] > v[2] * 1000.0


def _slug_name(v: Any) -> str:
    """Prefisso come lo genererebbe HA per gli entity_id.

    Il unique_id vecchio usava `.lower()` grezzo: "Renault " e "Renault" avevano
    unique_id diversi ma slug identico → due entry, entità col suffisso `_2`.
    """
    return slugify(str(v or ""))


def _entry_name(e: "config_entries.ConfigEntry") -> str:
    """Stessa risoluzione del nome usata dalle piattaforme (vedi dashboard.entry_name)."""
    return str(e.data.get("name") or e.title or "Renault")


def _capacity_for_model(user_input: dict[str, Any]) -> None:
    """Se la capacità è ancora il default 60 e il modello ha una nota, usala."""
    real = MODEL_CAPACITY.get(str(user_input.get(CONF_MODEL) or ""))
    if not real or float(real) == float(DEFAULT_CAPACITY):
        return
    cap = user_input.get(CONF_CAPACITY)
    if cap is None or float(cap) == float(DEFAULT_CAPACITY):
        user_input[CONF_CAPACITY] = real


def _settings_schema(defaults: dict[str, Any], lang: str = "it") -> vol.Schema:
    return vol.Schema({
        vol.Required("battery"): section(vol.Schema({
            vol.Required(CONF_CAPACITY, default=defaults.get(
                CONF_CAPACITY,
                MODEL_CAPACITY.get(str(defaults.get(CONF_MODEL) or ""), DEFAULT_CAPACITY),
            )): NumberSelector(
                NumberSelectorConfig(min=20, max=150, step=0.5, unit_of_measurement="kWh", mode=NumberSelectorMode.BOX)),
            vol.Required(CONF_TARGET_SOC, default=defaults.get(CONF_TARGET_SOC, DEFAULT_TARGET_SOC)): NumberSelector(
                NumberSelectorConfig(min=50, max=100, step=1, unit_of_measurement="%")),
            vol.Required(CONF_CHARGING_EFFICIENCY, default=defaults.get(CONF_CHARGING_EFFICIENCY, DEFAULT_EFFICIENCY * 100)): NumberSelector(
                NumberSelectorConfig(min=50, max=100, step=1, unit_of_measurement="%")),
        }), {"collapsed": True}),
        vol.Required("prices"): section(vol.Schema({
            vol.Required(CONF_PRICE_HOME, default=defaults.get(CONF_PRICE_HOME, DEFAULT_PRICE_HOME)): NumberSelector(
                NumberSelectorConfig(min=0, max=10, step=0.001, unit_of_measurement="€/kWh", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_PRICE_HOME_ENTITY, description={"suggested_value": defaults.get(CONF_PRICE_HOME_ENTITY)}): EntitySelector(
                EntitySelectorConfig(domain=["sensor", "number", "input_number"])),
            vol.Optional(CONF_PRICE_FORECAST, default=defaults.get(CONF_PRICE_FORECAST) or []): EntitySelector(
                EntitySelectorConfig(domain=["sensor", "event"], multiple=True)),
            **{vol.Optional(k, default=defaults.get(k, 0.0)): NumberSelector(
                NumberSelectorConfig(min=0, max=10, step=0.001, unit_of_measurement="€/kWh", mode=NumberSelectorMode.BOX))
               for k in (CONF_PRICE_F1, CONF_PRICE_F2, CONF_PRICE_F3)},
            vol.Required(CONF_PRICE_PUBLIC, default=defaults.get(CONF_PRICE_PUBLIC, DEFAULT_PRICE_PUBLIC)): NumberSelector(
                NumberSelectorConfig(min=0, max=10, step=0.001, unit_of_measurement="€/kWh", mode=NumberSelectorMode.BOX)),
            vol.Required(CONF_PRICE_SOLAR, default=defaults.get(CONF_PRICE_SOLAR, DEFAULT_PRICE_SOLAR)): NumberSelector(
                NumberSelectorConfig(min=0, max=10, step=0.001, unit_of_measurement="€/kWh", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_SOLAR_ZONE, default=defaults.get(CONF_SOLAR_ZONE, DEFAULT_SOLAR_ZONE)): TextSelector(),
            **_zone_slot_schema(defaults),
            vol.Optional(CONF_PRE_KWH, default=defaults.get(CONF_PRE_KWH, 0.0)): NumberSelector(
                NumberSelectorConfig(min=0, max=200000, step=0.1, unit_of_measurement="kWh",
                                     mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_PRE_EUR, default=defaults.get(CONF_PRE_EUR, 0.0)): NumberSelector(
                NumberSelectorConfig(min=0, max=200000, step=1, unit_of_measurement="€",
                                     mode=NumberSelectorMode.BOX)),
        }), {"collapsed": True}),
        vol.Required("fuel"): section(vol.Schema({
            vol.Required(CONF_FUEL_ENABLED, default=defaults.get(CONF_FUEL_ENABLED, True)): BooleanSelector(),
            vol.Optional(CONF_FUEL_LABEL, default=defaults.get(CONF_FUEL_LABEL, DEFAULT_FUEL_LABEL)): TextSelector(),
            vol.Optional(CONF_FUEL_CONSUMPTION, default=defaults.get(CONF_FUEL_CONSUMPTION, DEFAULT_FUEL_CONSUMPTION)): NumberSelector(
                NumberSelectorConfig(min=1, max=20, step=0.1, unit_of_measurement="l/100km", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_FUEL_PRICE, default=defaults.get(CONF_FUEL_PRICE, DEFAULT_FUEL_PRICE)): NumberSelector(
                NumberSelectorConfig(min=0.5, max=5, step=0.01, unit_of_measurement="€/l", mode=NumberSelectorMode.BOX)),
            vol.Optional(
                CONF_DIESEL_PRICE_ENTITY,
                description={"suggested_value": defaults.get(CONF_DIESEL_PRICE_ENTITY)},
            ): EntitySelector(EntitySelectorConfig(domain="sensor")),
        }), {"collapsed": True}),
        vol.Required("maint"): section(vol.Schema({
            vol.Required(CONF_MAINT_ENABLED, default=defaults.get(CONF_MAINT_ENABLED, True)): BooleanSelector(),
            vol.Optional(CONF_TAG_TERMICO, default=defaults.get(CONF_TAG_TERMICO, DEFAULT_TAG_TERMICO)): NumberSelector(
                NumberSelectorConfig(min=0, max=1000, step=5, unit_of_measurement=_unit(lang, "€/anno"), mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_TAG_EV, default=defaults.get(CONF_TAG_EV, DEFAULT_TAG_EV)): NumberSelector(
                NumberSelectorConfig(min=0, max=1000, step=5, unit_of_measurement="€", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_BOLLO_TERMICO, default=defaults.get(CONF_BOLLO_TERMICO, DEFAULT_BOLLO_TERMICO)): NumberSelector(
                NumberSelectorConfig(min=0, max=2000, step=5, unit_of_measurement=_unit(lang, "€/anno"), mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_BOLLO_EV, default=defaults.get(CONF_BOLLO_EV, DEFAULT_BOLLO_EV)): NumberSelector(
                NumberSelectorConfig(min=0, max=2000, step=5, unit_of_measurement=_unit(lang, "€/anno"), mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_TAGLIANDO_INTERVALLO, default=defaults.get(CONF_TAGLIANDO_INTERVALLO, DEFAULT_TAGLIANDO_INTERVALLO)): NumberSelector(
                NumberSelectorConfig(min=5000, max=50000, step=1000, unit_of_measurement="km", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_TYRE_INTERVAL, default=defaults.get(CONF_TYRE_INTERVAL, DEFAULT_TYRE_INTERVAL)): NumberSelector(
                NumberSelectorConfig(min=5000, max=150000, step=1000, unit_of_measurement="km", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_PURCHASE_DATE, **_sugg_date(defaults.get(CONF_PURCHASE_DATE))): DateSelector(),
            vol.Optional(CONF_ASSICURAZIONE_COSTO, default=defaults.get(CONF_ASSICURAZIONE_COSTO, DEFAULT_ASSICURAZIONE_COSTO)): NumberSelector(
                NumberSelectorConfig(min=0, max=3000, step=10, unit_of_measurement=_unit(lang, "€/anno"), mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_ASSICURAZIONE_DATA, **_sugg_date(defaults.get(CONF_ASSICURAZIONE_DATA))): DateSelector(),
        }), {"collapsed": True}),
        vol.Required("notify"): section(vol.Schema({
            vol.Optional(CONF_NOTIFY_SERVICE, description={"suggested_value": defaults.get(CONF_NOTIFY_SERVICE, "")}): TextSelector(),
            vol.Optional(CONF_NOTIFY_DAYS, default=defaults.get(CONF_NOTIFY_DAYS, DEFAULT_NOTIFY_DAYS)): NumberSelector(
                NumberSelectorConfig(min=1, max=90, step=1, unit_of_measurement=_unit(lang, "gg"))),
            vol.Optional(CONF_NOTIFY_SUMMARY_TIME, default=defaults.get(CONF_NOTIFY_SUMMARY_TIME, DEFAULT_NOTIFY_SUMMARY_TIME)): TimeSelector(),
            vol.Optional(CONF_NOTIFY_READY_TIME, default=defaults.get(CONF_NOTIFY_READY_TIME, DEFAULT_NOTIFY_READY_TIME)): TimeSelector(),
            vol.Optional(CONF_NOTIFY_SCADENZE_TIME, default=defaults.get(CONF_NOTIFY_SCADENZE_TIME, DEFAULT_NOTIFY_SCADENZE_TIME)): TimeSelector(),
            vol.Required(CONF_NOTIFY_CHARGE_START, default=defaults.get(CONF_NOTIFY_CHARGE_START, True)): BooleanSelector(),
            vol.Required(CONF_NOTIFY_CHARGE_END, default=defaults.get(CONF_NOTIFY_CHARGE_END, True)): BooleanSelector(),
            vol.Required(CONF_LOW_SOC_ENABLED, default=defaults.get(CONF_LOW_SOC_ENABLED, True)): BooleanSelector(),
            vol.Optional(CONF_LOW_SOC_THRESHOLD, default=defaults.get(CONF_LOW_SOC_THRESHOLD, DEFAULT_LOW_SOC_THRESHOLD)): NumberSelector(
                NumberSelectorConfig(min=5, max=80, step=1, unit_of_measurement="%")),
            vol.Optional(CONF_LOW_SOC_START, default=defaults.get(CONF_LOW_SOC_START, DEFAULT_LOW_SOC_START)): TimeSelector(),
            vol.Optional(CONF_LOW_SOC_END, default=defaults.get(CONF_LOW_SOC_END, DEFAULT_LOW_SOC_END)): TimeSelector(),
            vol.Optional(CONF_LOW_SOC_DAYS, default=defaults.get(CONF_LOW_SOC_DAYS, DEFAULT_LOW_SOC_DAYS)): SelectSelector(
                SelectSelectorConfig(options=_weekday_options(lang), multiple=True)),
            vol.Optional(CONF_RESERVE_KM, default=defaults.get(CONF_RESERVE_KM, DEFAULT_RESERVE_KM)): NumberSelector(
                NumberSelectorConfig(min=0, max=500, step=5, unit_of_measurement="km", mode=NumberSelectorMode.BOX)),
        }), {"collapsed": True}),
        vol.Required("advanced"): section(vol.Schema({
            vol.Required(CONF_POLL_INTERVAL, default=defaults.get(CONF_POLL_INTERVAL, DEFAULT_POLL_INTERVAL)): NumberSelector(
                NumberSelectorConfig(min=10, max=300, step=5, unit_of_measurement="s")),
            vol.Required(CONF_TRIP_TIMEOUT, default=defaults.get(CONF_TRIP_TIMEOUT, DEFAULT_TRIP_TIMEOUT)): NumberSelector(
                NumberSelectorConfig(min=5, max=60, step=1, unit_of_measurement="min")),
            vol.Optional(CONF_TAGLIANDO_MODE, default=defaults.get(CONF_TAGLIANDO_MODE, "km")): SelectSelector(
                SelectSelectorConfig(options=_tagliando_mode_options(lang))),
            vol.Optional(CONF_TAGLIANDO_DATA, **_sugg_date(defaults.get(CONF_TAGLIANDO_DATA))): DateSelector(),
            vol.Optional(
                CONF_TEMP_ENTITY,
                description={"suggested_value": defaults.get(CONF_TEMP_ENTITY)},
            ): EntitySelector(EntitySelectorConfig(domain=["sensor", "weather"])),
            vol.Required(CONF_CO2_ENABLED, default=defaults.get(CONF_CO2_ENABLED, True)): BooleanSelector(),
            vol.Optional(CONF_CO2_THERMAL_GKM, default=defaults.get(CONF_CO2_THERMAL_GKM, DEFAULT_CO2_THERMAL_GKM)): NumberSelector(
                NumberSelectorConfig(min=50, max=300, step=5, unit_of_measurement="g/km", mode=NumberSelectorMode.BOX)),
            vol.Optional(CONF_CO2_GRID_GKWH, default=defaults.get(CONF_CO2_GRID_GKWH, DEFAULT_CO2_GRID_GKWH)): NumberSelector(
                NumberSelectorConfig(min=0, max=800, step=10, unit_of_measurement="g/kWh", mode=NumberSelectorMode.BOX)),
            vol.Required(CONF_GEOCODE_ENABLED, default=defaults.get(CONF_GEOCODE_ENABLED, False)): BooleanSelector(),
            vol.Required(CONF_CHARGE_MERGE, default=defaults.get(CONF_CHARGE_MERGE, True)): BooleanSelector(),
            vol.Required(CONF_AVG_KMH, default=defaults.get(CONF_AVG_KMH, 30.0)): NumberSelector(
                NumberSelectorConfig(min=10, max=120, step=1, unit_of_measurement="km/h", mode=NumberSelectorMode.BOX)),
            vol.Required(CONF_SCADENZE_ENABLED, default=defaults.get(CONF_SCADENZE_ENABLED, False)): BooleanSelector(),
            vol.Optional(CONF_SCAD_BOLLO, **_sugg_date(defaults.get(CONF_SCAD_BOLLO))): DateSelector(),
            vol.Optional(CONF_SCAD_REVISIONE, **_sugg_date(defaults.get(CONF_SCAD_REVISIONE))): DateSelector(),
            vol.Optional(CONF_SCAD_ASSICURAZIONE, **_sugg_date(defaults.get(CONF_SCAD_ASSICURAZIONE))): DateSelector(),
        }), {"collapsed": True}),
    })


class RenaultMateConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Wizard in tre passi."""

    VERSION = 1

    def __init__(self) -> None:
        self._data: dict[str, Any] = {}

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        """PRIMO passo: profilo di installazione."""
        if user_input is not None:
            self._data[CONF_PROFILE] = str(user_input.get(CONF_PROFILE, DEFAULT_PROFILE))
            return await self.async_step_settings()
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema({
                vol.Required(CONF_PROFILE, default=DEFAULT_PROFILE): SelectSelector(
                    SelectSelectorConfig(options=PROFILES, translation_key="profile")),
            }),
        )

    def _profile(self) -> str:
        return str(self._data.get(CONF_PROFILE) or DEFAULT_PROFILE)

    async def async_step_settings(self, user_input: dict[str, Any] | None = None):
        """Schermata UNICA di configurazione: tutte le sezioni (come le Opzioni)."""
        errors: dict[str, str] = {}
        inseriti: dict[str, Any] = {}
        if user_input is not None:
            user_input = _finite(_flat(user_input))
            _collect_zone_prices(user_input)
            if _reduce_over_meter(user_input):
                errors["base"] = "home_reduce_over_meter"
                inseriti, user_input = user_input, None  # ripresenta il modulo compilato
        if user_input is not None:
            # rifiuta la seconda entry che produrrebbe lo STESSO prefisso
            # (→ entità col suffisso `_2`, dashboard che punta a quelle vecchie)
            nuovo = _slug_name(user_input.get(CONF_NAME))
            for e in self.hass.config_entries.async_entries(DOMAIN):
                if _slug_name(_entry_name(e)) == nuovo:
                    return self.async_abort(reason="already_configured")
            await self.async_set_unique_id(f"{DOMAIN}_{nuovo}")
            self._abort_if_unique_id_configured()
            _capacity_for_model(user_input)
            prof = self._profile()
            user_input[CONF_WALLBOX_ENABLED] = prof != PROFILE_BASE
            user_input[CONF_HAS_PV] = prof == PROFILE_ENTERPRISE
            eff = float(user_input.get(CONF_CHARGING_EFFICIENCY, DEFAULT_EFFICIENCY * 100))
            user_input[CONF_CHARGING_EFFICIENCY] = eff
            # I valori INSERITI dall'utente NON si buttano mai, anche se la feature
            # corrispondente e' spenta: prima venivano rimossi con un pop() incondizionato
            # e l'utente li ritrovava azzerati ("non mantiene tagliando e bollo").
            # Si rimuove solo cio' che e' davvero vuoto (None o stringa vuota).
            def _pop_vuoti(keys: tuple[str, ...]) -> None:
                for k in keys:
                    if user_input.get(k) in (None, ""):
                        user_input.pop(k, None)

            if not user_input.get(CONF_FUEL_ENABLED):
                _pop_vuoti((CONF_FUEL_LABEL, CONF_FUEL_CONSUMPTION,
                            CONF_FUEL_PRICE, CONF_DIESEL_PRICE_ENTITY))
            if not user_input.get(CONF_MAINT_ENABLED):
                _pop_vuoti((CONF_TAG_TERMICO, CONF_TAG_EV, CONF_BOLLO_TERMICO,
                            CONF_BOLLO_EV, CONF_TAGLIANDO_INTERVALLO,
                            CONF_TAGLIANDO_MODE, CONF_TAGLIANDO_DATA,
                            CONF_ASSICURAZIONE_COSTO, CONF_ASSICURAZIONE_DATA))
            if not user_input.get(CONF_CO2_ENABLED):
                _pop_vuoti((CONF_CO2_THERMAL_GKM, CONF_CO2_GRID_GKWH))
            if not user_input.get(CONF_GSE_ENABLED):
                _pop_vuoti((CONF_GSE_KW_MAX, CONF_GSE_KW_RIDOTTA, CONF_GSE_START,
                            CONF_GSE_END, CONF_GSE_DOMENICA, CONF_GSE_HOLIDAY, CONF_GSE_WPA))
            if not user_input.get(CONF_SCADENZE_ENABLED):
                _pop_vuoti((CONF_SCAD_BOLLO, CONF_SCAD_REVISIONE, CONF_SCAD_ASSICURAZIONE))
            if not user_input.get(CONF_LOW_SOC_ENABLED):
                _pop_vuoti((CONF_LOW_SOC_THRESHOLD, CONF_LOW_SOC_START,
                            CONF_LOW_SOC_END, CONF_LOW_SOC_DAYS))
            # notify_* NON dipendono dalla manutenzione: mai rimossi (erano nel blocco
            # sbagliato per un copia-incolla)
            user_input.setdefault(CONF_BALANCE_WPA, DEFAULT_WPA)  # voci nuove: monofase
            self._data.update(user_input)
            return self.async_create_entry(title=self._data[CONF_NAME], data=self._data)
        # schermata unica: auto + comandi + wallbox (dal profilo) + tutte le impostazioni
        prof = self._profile()
        schema: dict[Any, Any] = {
            **_car_schema(inseriti).schema,
            **_wallbox_schema(inseriti, prof).schema,
            **_settings_schema(inseriti, _flow_lang(self.hass)).schema,
            vol.Required(CONF_CREATE_DASHBOARD,
                         default=inseriti.get(CONF_CREATE_DASHBOARD, True)): BooleanSelector(),
        }
        return self.async_show_form(step_id="settings", data_schema=vol.Schema(schema),
                                    errors=errors)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: config_entries.ConfigEntry):
        return RenaultMateOptionsFlow()


class RenaultMateOptionsFlow(config_entries.OptionsFlow):
    """Modifica entità e impostazioni dopo l'installazione."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None):
        base = {**self.config_entry.data, **self.config_entry.options}
        # date salvate in un formato che il frontend non sa leggere (campo testo nelle
        # vecchie versioni): normalizzate qui, sennò restano in entry.options e il
        # modulo «Configura» non si apre più.
        for _k in (CONF_PURCHASE_DATE, CONF_ASSICURAZIONE_DATA, CONF_TAGLIANDO_DATA,
                   CONF_SCAD_BOLLO, CONF_SCAD_REVISIONE, CONF_SCAD_ASSICURAZIONE):
            if _k in base:
                base[_k] = _norm_date(base[_k])
        errors: dict[str, str] = {}
        if user_input is not None:
            data = _finite(_flat(user_input))
            _collect_zone_prices(data)
            # solo se si cambiano questi valori: una voce già salvata così non
            # blocca le altre modifiche (in esecuzione la corrente viene limitata)
            nuovi = {**base, **data}
            prova, prima = dict(nuovi), dict(base)
            # voce senza il valore: il 690 mostrato era il default di prima, non vuol
            # dire trifase. Se invece è salvato nella voce vale come dichiarato
            if CONF_BALANCE_WPA not in base and data.get(CONF_BALANCE_WPA) in (None, DEFAULT_WPA_LEGACY):
                prova.pop(CONF_BALANCE_WPA, None)
                prima.pop(CONF_BALANCE_WPA, None)
            if _reduce_over_meter(prova) and _home_values(prova) != _home_values(prima):
                errors["base"] = "home_reduce_over_meter"
                base, user_input = nuovi, None
        if user_input is not None:
            _capacity_for_model(data)
            # I campi dentro una sezione collapsed possono NON essere riusati dal
            # form: async_create_entry(data=...) SOSTITUISCE entry.options, quindi
            # una chiave non inviata spariva del tutto e al riaprire tornava a 0
            # (es. "Chilometri all'attivazione"). Preserva i valori gia' salvati;
            # un valore esplicitamente vuoto (None/"") resta vuoto.
            for k, v in base.items():
                data.setdefault(k, v)
            return self.async_create_entry(title="", data=data)
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema({
                **_car_schema(base, _flow_lang(self.hass)).schema,
                # voce senza il valore: mostra quello in uso (690), non il 230 dei nuovi
                **_wallbox_schema({CONF_BALANCE_WPA: DEFAULT_WPA_LEGACY, **base},
                                  str(base.get(CONF_PROFILE) or DEFAULT_PROFILE)).schema,
                **_settings_schema(base, _flow_lang(self.hass)).schema,
            }),
            errors=errors,
        )
