"""Renault EV Center: statistiche viaggi/ricariche per Renault elettriche via entità esistenti."""
from __future__ import annotations

import json
import logging
import math
import os
from datetime import datetime as dt

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry
from homeassistant.exceptions import ServiceValidationError
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.util import dt as dt_util

from .const import (
    CONF_CREATE_DASHBOARD,
    DOMAIN,
    EXPORT_DIR,
    PLATFORMS,
    WEEKDAYS,
)
from .coordinator import RenaultMateCoordinator
from .smart import AZIONI
from .dashboard import (
    async_register_static,
    async_remove_dashboard,
    async_setup_dashboard,
    entry_name,
    register_card_resource,
    slugify,
)

_LOGGER = logging.getLogger(__name__)


def _read_manifest_version() -> str:
    """Lettura bloccante del manifest: va eseguita in executor, MAI nell'event loop."""
    try:
        path = os.path.join(os.path.dirname(__file__), "manifest.json")
        with open(path, encoding="utf-8") as fh:
            return str(json.load(fh).get("version") or "")
    except Exception:  # noqa: BLE001
        return ""


async def _integration_version(hass: HomeAssistant) -> str:
    """Versione dell'integrazione, letta fuori dall'event loop."""
    try:
        return await hass.async_add_executor_job(_read_manifest_version)
    except Exception:  # noqa: BLE001
        return ""

SERVICE_CLOSE_TRIP = "close_trip"
SERVICE_RESET_COUNTERS = "reset_counters"
SERVICE_EXPORT_CSV = "export_trips_csv"
SERVICE_ADD_CHARGE = "add_manual_charge"
SERVICE_DELETE_CHARGE = "delete_charge"
SERVICE_UPDATE_CHARGE = "update_charge"
SERVICE_SPLIT_CHARGE = "split_charge"
SERVICE_SET_CHARGE_ZONES = "set_charge_zones"
SERVICE_SET_NOTIFY_TEXTS = "set_notify_texts"
SERVICE_EXPORT_DATA = "export_data"
SERVICE_IMPORT_DATA = "import_data"
SERVICE_DELETE_TRIP = "delete_trip"
SERVICE_ADD_MAINTENANCE = "add_maintenance"
SERVICE_DELETE_MAINTENANCE = "delete_maintenance"
SERVICE_RENEW_INSURANCE = "renew_insurance"
SERVICE_SET_SCADENZA = "set_scadenza"
SERVICE_SET_TAGLIANDO = "set_tagliando"
SERVICE_CREATE_DASHBOARD = "create_dashboard"
SERVICE_SET_LOW_SOC_DAYS = "set_low_soc_days"

RESET_SCOPES = ["km", "energia", "costi", "viaggi", "ricariche", "all"]


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Configura l'entry: crea il coordinator e le piattaforme."""
    hass.data.setdefault(DOMAIN, {})
    coordinator = RenaultMateCoordinator(hass, entry)
    opts = {**entry.data, **entry.options}
    try:
        await coordinator.async_load_store()
    except Exception as err:  # noqa: BLE001
        raise ConfigEntryNotReady(f"Impossibile leggere lo storage: {err}") from err

    # recupera l'orario della carica programmata dall'automazione: non si perde agli update
    try:
        await coordinator.async_sync_schedule_from_automation()
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("Sync orario carica programmata fallita: %s", err)

    # rimuove le automazioni legacy (es. 'batteria bassa fuori casa'): la notifica è nativa
    await coordinator.async_cleanup_automations()

    await coordinator.async_config_entry_first_refresh()
    hass.data[DOMAIN][entry.entry_id] = coordinator

    # versione letta UNA volta, in executor: mai I/O nell'event loop
    coordinator.version = await _integration_version(hass)

    # reattività: refresh immediato al cambio delle entità sorgente
    entry.async_on_unload(coordinator.start_source_listeners())
    # pulsanti premuti sulle notifiche dell'app
    entry.async_on_unload(coordinator.smart_listen())

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)

    # foto del modello + dashboard automatica nella barra laterale
    if opts.get(CONF_CREATE_DASHBOARD, True):
        try:
            await async_setup_dashboard(hass, entry, entry_name(entry),
                                        coordinator.version)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Dashboard automatica non creata: %s", err)
    try:
        await async_register_static(hass)
        await register_card_resource(hass)
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("Card non registrata: %s", err)

    entry.async_on_unload(entry.add_update_listener(_async_update_listener))

    # ---------------------------------------------------------------- servizi
    # Handlers (definiti una sola volta, usano _all_coordinators per multi-entry)
    async def handle_close_trip(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            rec = coord.service_close_trip()
            if rec:
                _LOGGER.info("Viaggio chiuso manualmente: %s km", rec.get("km"))

    async def handle_smart_action(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            await coord.smart_action(call.data["azione"])

    async def handle_reset_counters(call: ServiceCall) -> None:
        scope = call.data.get("scope", "all")
        for coord in _targets(hass, call):
            coord.service_reset_counters(scope)

    async def handle_export_csv(call: ServiceCall) -> dict | None:
        paths = []
        for coord in _targets(hass, call):
            paths.extend(await coord.service_export_csv())
        _LOGGER.info("Export CSV completato: %s", ", ".join(paths))
        return {"paths": paths} if call.return_response else None

    async def handle_export_data(call: ServiceCall) -> dict | None:
        out: dict = {}
        for coord in _targets(hass, call):
            out = await coord.service_export_data()
        return out if call.return_response else None

    async def handle_import_data(call: ServiceCall) -> dict | None:
        path = str(call.data.get("path") or "")
        raw = call.data.get("data")
        if not raw and not path:
            raise ServiceValidationError("Serve 'path' (file JSON) oppure 'data' (oggetto)")
        if path and not raw:
            # solo file prodotti da export_data: nessuna apertura arbitraria di percorsi
            def _read() -> object:
                base = os.path.realpath(hass.config.path(EXPORT_DIR))
                try:
                    inside = os.path.commonpath([base, os.path.realpath(path)]) == base
                except ValueError:
                    inside = False
                if not inside or not path.endswith(".json"):
                    raise ServiceValidationError(
                        "Percorso non consentito: usa la cartella " + EXPORT_DIR)
                with open(path, "r", encoding="utf-8") as fh:
                    return json.load(fh)

            try:
                raw = await hass.async_add_executor_job(_read)
            except (OSError, ValueError) as err:
                raise ServiceValidationError(f"File non leggibile: {err}") from err
        out: dict = {}
        for coord in _targets(hass, call):
            out = await coord.service_import_data(raw)
            try:
                await coord.async_request_refresh()
            except Exception:  # noqa: BLE001 - l'entry può ricaricarsi
                pass
        return out if call.return_response else None

    async def handle_add_charge(call: ServiceCall) -> None:
        kwh = float(call.data["kwh"])
        costo = float(call.data.get("costo", 0))
        tipo = call.data.get("tipo", "Pubblica")
        quando_raw = call.data.get("quando")
        quando = _parse_quando(quando_raw) if quando_raw else dt_util.now()
        if isinstance(quando, dt) and quando.tzinfo is None:
            quando = quando.replace(tzinfo=dt_util.DEFAULT_TIME_ZONE)
        durata_min = int(float(call.data.get("durata_min", 0) or 0))
        for coord in _targets(hass, call):
            rec = coord.service_add_manual_charge(kwh, costo, tipo, quando,
                                                 str(call.data.get("descrizione", "") or ""),
                                                 durata_min,
                                                 float(call.data.get("km", 0) or 0))
            _LOGGER.info("Ricarica manuale aggiunta: %s kWh (%s)", rec["kwh"], rec["tipo"])
            await coord.async_request_refresh()

    async def handle_delete_charge(call: ServiceCall) -> None:
        charge_id = int(call.data["charge_id"])
        for coord in _targets(hass, call):
            if coord.service_delete_charge(charge_id):
                _LOGGER.info("Ricarica %s eliminata", charge_id)
            await coord.async_request_refresh()

    async def handle_update_charge(call: ServiceCall) -> None:
        charge_id = int(call.data["charge_id"])
        fields = {k: call.data[k] for k in
                  ("kwh", "costo", "tipo", "descrizione", "quando", "durata_min", "km",
                   "soc_start", "soc_end") if k in call.data}
        if fields.get("quando"):
            _parse_quando(fields["quando"])
        for coord in _targets(hass, call):
            if coord.service_update_charge(charge_id, fields):
                _LOGGER.info("Ricarica %s modificata", charge_id)
            await coord.async_request_refresh()

    async def handle_set_notify_texts(call: ServiceCall) -> None:
        texts = call.data.get("texts") or {}
        for coord in _targets(hass, call):
            saved = coord.service_set_notify_texts(texts)
            _LOGGER.info("Testi notifiche aggiornati: %s", list(saved))

    async def handle_test_notification(call: ServiceCall) -> None:
        tipo = str(call.data.get("tipo") or "cs")
        for coord in _targets(hass, call):
            ok = await coord.service_test_notification(tipo)
            if ok:
                _LOGGER.info("Notifica di prova '%s' inviata via %s", tipo, coord.notify_service)
            else:
                _LOGGER.warning(
                    "Notifica di prova '%s' NON inviata: tipo sconosciuto o servizio notify "
                    "non configurato (Configura > Notifiche)", tipo)

    async def handle_set_charge_zones(call: ServiceCall) -> None:
        pairs = call.data.get("zones") or []
        for coord in _targets(hass, call):
            saved = coord.service_set_charge_zones(pairs)
            _LOGGER.info("Zone ricariche aggiornate: %s", saved)
            try:
                await coord.async_request_refresh()
            except Exception:  # noqa: BLE001 - l'entry si ricarica dalle opzioni
                pass

    async def handle_split_charge(call: ServiceCall) -> None:
        charge_id = int(call.data["charge_id"])
        for coord in _targets(hass, call):
            if coord.service_split_charge(charge_id):
                _LOGGER.info("Ricarica %s separata", charge_id)
            await coord.async_request_refresh()

    async def handle_delete_trip(call: ServiceCall) -> None:
        trip_id = int(call.data["trip_id"])
        for coord in _targets(hass, call):
            coord.service_delete_trip(trip_id)

    async def handle_refresh_car(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            await coord.service_refresh_car()

    async def handle_set_auto_state(call: ServiceCall) -> None:
        entity_id = str(call.data["entity_id"])
        state = str(call.data.get("state", "on"))
        for coord in _targets(hass, call):
            await coord.service_set_auto_state(entity_id, state)

    async def handle_add_maintenance(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            rec = coord.service_add_maintenance(
                str(call.data.get("data", "") or ""),
                call.data.get("km"),
                float(call.data.get("costo", 0) or 0),
                call.data.get("tipo", "Tagliando"),
                call.data.get("note", ""),
            )
            # refresh SUBITO: il pannello deve mostrare la riga, non fra 2 minuti (eco poll)
            await coord.async_request_refresh()
            _LOGGER.info("Manutenzione registrata: %s (%s km)", rec["data"], rec["km"])

    async def handle_set_maintenance(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            coord.service_set_maintenance(
                str(call.data.get("tipo", "tagliando")),
                call.data.get("km"),
                str(call.data.get("data", "") or ""),
            )
            await coord.async_request_refresh()

    async def handle_delete_maintenance(call: ServiceCall) -> None:
        mid = int(call.data["maintenance_id"])
        for coord in _targets(hass, call):
            coord.service_delete_maintenance(mid)
            await coord.async_request_refresh()

    async def handle_renew_insurance(call: ServiceCall) -> None:
        mesi = int(call.data.get("mesi", 12))
        data = str(call.data.get("data", "") or "")
        for coord in _targets(hass, call):
            nuova = coord.service_renew_insurance(mesi, data)
            await coord.async_request_refresh()
            _LOGGER.info("Assicurazione rinnovata fino al %s", nuova)

    async def handle_set_scadenza(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            coord.service_set_scadenza(call.data["nome"], call.data["data"])
            await coord.async_request_refresh()

    async def handle_set_tagliando(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            coord.service_set_tagliando(call.data["mode"], str(call.data["valore"]))
            await coord.async_request_refresh()

    async def handle_create_dashboard(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            await async_setup_dashboard(hass, coord.entry, entry_name(coord.entry),
                                        getattr(coord, "version", ""))

    async def handle_set_low_soc_days(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            giorni = coord.service_set_low_soc_days(list(call.data.get("giorni", []) or []))
            _LOGGER.info("Avviso batteria bassa — giorni: %s", giorni)

    async def handle_set_schedule(call: ServiceCall) -> None:
        for coord in _targets(hass, call):
            made = await coord.service_set_schedule(
                str(call.data.get("tipo", "ricarica")),
                bool(call.data.get("attivo", True)),
                str(call.data.get("inizio", "23:30")),
                str(call.data.get("fine", "07:00")),
                int(call.data.get("soc", 80) or 0),
                str(call.data.get("modo", "cool")),
                int(call.data.get("temperatura", 21) or 21),
                list(call.data.get("giorni", []) or []),
            )
            _LOGGER.info("Schedulazione %s: %s", call.data.get("tipo"), made)

    def _register(name, handler, schema=None, supports_response=None, admin=False):
        if hass.services.has_service(DOMAIN, name):
            return
        kwargs: dict = {}
        if schema is None:
            schema = vol.Schema({})
        # ogni servizio accetta l'auto di destinazione
        schema = schema.extend({vol.Optional("entry_id"): cv.string})
        kwargs["schema"] = schema
        if supports_response is not None:
            kwargs["supports_response"] = supports_response
        if admin or name in ADMIN_SERVICES:
            async_register_admin_service(hass, DOMAIN, name, handler, **kwargs)
        else:
            hass.services.async_register(DOMAIN, name, handler, **kwargs)

    _register(SERVICE_CLOSE_TRIP, handle_close_trip)
    _register(SERVICE_RESET_COUNTERS, handle_reset_counters,
              schema=vol.Schema({vol.Optional("scope", default="all"): vol.In(RESET_SCOPES)}))
    _register(SERVICE_EXPORT_CSV, handle_export_csv,
              supports_response=SupportsResponse.OPTIONAL)
    _register(SERVICE_SET_NOTIFY_TEXTS, handle_set_notify_texts,
              schema=vol.Schema({vol.Optional("texts", default={}): dict}))
    _register(SERVICE_EXPORT_DATA, handle_export_data,
              supports_response=SupportsResponse.OPTIONAL)
    _register(SERVICE_IMPORT_DATA, handle_import_data, admin=True,
              supports_response=SupportsResponse.OPTIONAL,
              schema=vol.Schema({
                  vol.Optional("path"): cv.string,
                  vol.Optional("data"): dict,
              }))
    _register(SERVICE_ADD_CHARGE, handle_add_charge,
              schema=vol.Schema({
                  vol.Required("kwh"): _KWH,
                  vol.Optional("costo", default=0.0): _COSTO,
                  vol.Optional("tipo", default="Pubblica"): str,
                  vol.Optional("descrizione", default=""): str,
                  vol.Optional("quando"): str,
                  vol.Optional("durata_min", default=0): _MINUTI,
                  vol.Optional("km", default=0.0): _KM,
              }))
    _register(SERVICE_DELETE_CHARGE, handle_delete_charge,
              schema=vol.Schema({vol.Required("charge_id"): cv.positive_int}))
    _register(SERVICE_UPDATE_CHARGE, handle_update_charge,
              schema=vol.Schema({
                  vol.Required("charge_id"): cv.positive_int,
                  vol.Optional("kwh"): _KWH,
                  vol.Optional("costo"): _COSTO,
                  vol.Optional("tipo"): str,
                  vol.Optional("descrizione"): str,
                  vol.Optional("quando"): str,
                  vol.Optional("durata_min"): _MINUTI,
                  vol.Optional("km"): _KM,
                  vol.Optional("soc_start"): _number(0, 100),
                  vol.Optional("soc_end"): _number(0, 100),
              }))
    _register(SERVICE_SPLIT_CHARGE, handle_split_charge,
              schema=vol.Schema({vol.Required("charge_id"): cv.positive_int}))
    _register(SERVICE_SET_CHARGE_ZONES, handle_set_charge_zones,
              schema=vol.Schema({vol.Required("zones"): vol.All(cv.ensure_list, [vol.Schema({
                  vol.Required("zone"): cv.string,
                  vol.Required("price"): _number(-10, 100),
              })])}))
    _register(SERVICE_DELETE_TRIP, handle_delete_trip,
              schema=vol.Schema({vol.Required("trip_id"): cv.positive_int}))
    _register(SERVICE_ADD_MAINTENANCE, handle_add_maintenance,
              schema=vol.Schema({
                  vol.Optional("data", default=""): str,
                  vol.Optional("km"): _KM,
                  vol.Optional("costo", default=0.0): _number(0, 1_000_000),
                  vol.Optional("tipo", default="Tagliando"): str,
                  vol.Optional("note", default=""): str,
              }))
    _register("set_maintenance", handle_set_maintenance,
              schema=vol.Schema({
                  vol.Required("tipo"): vol.In(["tagliando", "gomme"]),
                  vol.Optional("km"): _KM,
                  vol.Optional("data", default=""): str,
              }))
    _register(SERVICE_DELETE_MAINTENANCE, handle_delete_maintenance,
              schema=vol.Schema({vol.Required("maintenance_id"): cv.positive_int}))
    _register(SERVICE_RENEW_INSURANCE, handle_renew_insurance,
              schema=vol.Schema({
                  vol.Optional("mesi", default=12): vol.All(vol.Coerce(int), vol.In([6, 12])),
                  vol.Optional("data", default=""): str,
              }))
    _register(SERVICE_SET_SCADENZA, handle_set_scadenza,
              schema=vol.Schema({
                  vol.Required("nome"): vol.In(["assicurazione", "bollo", "revisione", "tagliando_data"]),
                  vol.Required("data"): str,
              }))
    _register(SERVICE_SET_TAGLIANDO, handle_set_tagliando,
              schema=vol.Schema({
                  vol.Required("mode"): vol.In(["km", "data"]),
                  vol.Required("valore"): str,
              }))
    _register(SERVICE_CREATE_DASHBOARD, handle_create_dashboard)
    _register("refresh_car", handle_refresh_car)
    _register("smart_action", handle_smart_action,
              schema=vol.Schema({vol.Required("azione"): vol.In(AZIONI)}))
    _register("test_notification", handle_test_notification,
              schema=vol.Schema({vol.Optional("tipo", default="cs"): str}))
    _register("set_auto_state", handle_set_auto_state, schema=vol.Schema({
        vol.Required("entity_id"): str,
        vol.Required("state"): vol.In(["on", "off"]),
    }))
    _register(SERVICE_SET_LOW_SOC_DAYS, handle_set_low_soc_days,
              vol.Schema({vol.Optional("giorni"): vol.All(list, [vol.In(WEEKDAYS)])}))
    _register("set_schedule", handle_set_schedule, schema=vol.Schema({
        vol.Required("tipo"): vol.In(["ricarica", "clima"]),
        vol.Optional("attivo", default=True): cv.boolean,
        vol.Optional("inizio", default="23:30"): str,
        vol.Optional("fine", default="07:00"): str,
        vol.Optional("soc", default=80): _number(0, 100, int),
        vol.Optional("modo", default="cool"): str,
        vol.Optional("temperatura", default=21): _number(-50, 60, int),
        vol.Optional("giorni", default=[]): [str],
    }))

    return True


# servizi che cancellano, sovrascrivono o esportano dati (posizioni GPS comprese)
ADMIN_SERVICES = {
    SERVICE_RESET_COUNTERS, SERVICE_DELETE_CHARGE, SERVICE_DELETE_TRIP,
    SERVICE_DELETE_MAINTENANCE, SERVICE_EXPORT_DATA, SERVICE_EXPORT_CSV,
    SERVICE_IMPORT_DATA, SERVICE_SET_NOTIFY_TEXTS, SERVICE_CREATE_DASHBOARD,
    "set_auto_state",
}


def _parse_quando(value: str) -> dt:
    """Data/ora di una ricarica: un testo non valido è un errore, non "adesso"."""
    try:
        q = dt_util.parse_datetime(str(value))
    except ValueError:
        q = None
    if q is None:
        raise ServiceValidationError(f"Data/ora non valida: {value}")
    return q


def _number(min_value: float, max_value: float, cast=float):
    """Numero finito dentro un intervallo sensato (vol.Coerce da solo accetta nan e inf)."""
    def _finite(value):
        number = float(value)
        if not math.isfinite(number):
            raise vol.Invalid(f"numero non valido: {value}")
        return cast(number)

    return vol.All(vol.Coerce(float), _finite, vol.Range(min=min_value, max=max_value))


_KWH = _number(0, 1000)
_COSTO = _number(-10_000, 100_000)
_MINUTI = _number(0, 44_640)          # un mese
_KM = _number(0, 2_000_000)


def _all_coordinators(hass: HomeAssistant) -> list[RenaultMateCoordinator]:
    return list(hass.data.get(DOMAIN, {}).values())


def _targets(hass: HomeAssistant, call: ServiceCall) -> list[RenaultMateCoordinator]:
    """Coordinator a cui è diretta la chiamata: mai "tutte le auto" in silenzio."""
    coords = hass.data.get(DOMAIN, {})
    entry_id = call.data.get("entry_id")
    if entry_id:
        if entry_id not in coords:
            raise ServiceValidationError(f"Auto non trovata: {entry_id}")
        return [coords[entry_id]]
    if len(coords) > 1:
        raise ServiceValidationError("Più auto configurate: indica entry_id")
    return list(coords.values())


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    # persisti PRIMA di buttare il coordinator: un reload (aggiornamento HACS)
    # non passa per EVENT_HOMEASSISTANT_STOP, senza questo i contatori
    # accumulati dall'ultimo persist() periodico venivano persi.
    coord = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if coord is not None:
        try:
            coord.persist(force=True)
            await coord.store.save_now()   # scrive SUBITO e annulla il save differito
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Persist all'unload fallito: %s", err)
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        hass.data[DOMAIN].pop(entry.entry_id, None)
        # nessun altro entry → rimuovi i servizi
        if not hass.data[DOMAIN]:
            for name in list(hass.services.async_services_for_domain(DOMAIN)):
                hass.services.async_remove(DOMAIN, name)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Rimozione integrazione: pulizia di dashboard, file, storage e notifiche."""
    name = entry_name(entry)

    # 1) dashboard laterale creata dall'integrazione
    await async_remove_dashboard(hass, name)

    # 2) notifiche persistenti create dall'integrazione
    for nid in (f"renault_ev_center_dashboard_{slugify(name)}",):
        await hass.services.async_call(
            "persistent_notification", "dismiss",
            {"notification_id": nid}, blocking=False,
        )

    # 3) YAML fallback e storage. /config/www NON si tocca: è dell'utente
    def _cleanup_files() -> None:
        storage_file = hass.config.path(".storage", f"renault_ev_center.{entry.entry_id}")
        for leftover in (
            hass.config.path(f"renault-ev-center_{slugify(name)}_dashboard.yaml"),
            storage_file,
        ):
            try:
                os.remove(leftover)
            except OSError:
                pass

    await hass.async_add_executor_job(_cleanup_files)
