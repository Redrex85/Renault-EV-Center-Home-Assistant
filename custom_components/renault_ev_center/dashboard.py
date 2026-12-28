"""Creazione automatica della dashboard laterale e della foto dell'auto."""
from __future__ import annotations

import copy
import json
import logging
import os
import re
from typing import Any

from homeassistant.components import frontend
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.util import slugify as _ha_slugify

from .const import DOMAIN, CONF_AC_BUTTON, CONF_CHARGE_START_BUTTON, CONF_CLIMATE_ENTITY
from .const import (
    CONF_BATTERY_LEVEL, CONF_CHARGING_ENTITY, CONF_ODOMETER, CONF_RANGE,
    CONF_LOCATION_ENTITY, CONF_LIGHT_ENTITY, CONF_HORN_ENTITY, CONF_WB_STOP_SWITCH,
    CONF_WB_POWER, CONF_WB_CURRENT, CONF_WB_VOLTAGE, CONF_WB_STATE,
    CONF_WB_SESSION_ENERGY, CONF_WB_TOTAL_ENERGY,
    CONF_WB_MAX_CURRENT, CONF_WB_CHARGE_SWITCH,
    CONF_WALLBOX_ENABLED, CONF_PROFILE,
)

_LOGGER = logging.getLogger(__name__)

# asset serviti DIRETTAMENTE dalla cartella dell'integrazione (mai /config/www)
WWW_DIR = "renault_ev_center"
JS_URL = f"/{WWW_DIR}/www"
IMG_URL = f"/{WWW_DIR}/images"
LEGACY_DIR = "renault-ev-center"   # vecchia /local/renault-ev-center (solo per la pulizia)


def slugify(text: str) -> str:
    # STESSO slug che HA usa per gli entity_id: la funzione locale prima
    # cancellava i trattini invece di renderli "_" ("Clio E-Tech" -> "clio_etech"
    # invece di "clio_e_tech") e il campo car: della card non trovava i fallback.
    return _ha_slugify(str(text or ""))


def entry_name(entry: ConfigEntry) -> str:
    """Nome auto con la STESSA risoluzione usata dalle piattaforme.

    `entry.data` non ha sempre la chiave "name": in quel caso le piattaforme
    cadono su `entry.title`, mentre un default fisso qui ("Renault") produceva
    un prefisso diverso e la dashboard cercava `sensor.<altro>_…` inesistenti →
    pannello tutto vuoto pur con i sensori popolati.
    """
    return str(entry.data.get("name") or entry.title or "Renault")


def _pkg_dir(*parts: str) -> str:
    return os.path.join(os.path.dirname(__file__), *parts)


def _version() -> str:
    try:
        with open(_pkg_dir("manifest.json"), encoding="utf-8") as fh:
            return str(json.load(fh).get("version", "dev"))
    except Exception:  # noqa: BLE001
        return "dev"


async def async_register_static(hass: HomeAssistant) -> None:
    """Serve card e immagini dalla cartella dell'integrazione (nessuna copia in /config/www)."""
    from homeassistant.components.http import StaticPathConfig

    paths = [
        StaticPathConfig(JS_URL, _pkg_dir("www"), cache_headers=False),
        StaticPathConfig(IMG_URL, _pkg_dir("images"), cache_headers=False),
    ]
    try:
        await hass.http.async_register_static_paths(paths)
        _LOGGER.debug("Asset statici registrati: %s e %s", JS_URL, IMG_URL)
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("Impossibile registrare gli asset statici: %s", err)


async def register_card_resource(hass: HomeAssistant) -> None:
    """Registra le card come risorse Lovelace, con cache-busting e pulizia vecchie URL."""
    lovelace = hass.data.get("lovelace")
    resources = getattr(lovelace, "resources", None)
    if resources is None or not hasattr(resources, "async_create_item"):
        _LOGGER.warning(
            "Registro risorse Lovelace non trovato: registra le card a mano "
            "(Impostazioni → Dashboard → ⋮ → Risorse → %s/renault-ev-center-card.js "
            "e %s/renault-ev-center-panel.js)",
            JS_URL, JS_URL,
        )
        return
    ver = await hass.async_add_executor_job(_version)
    for fn in ("renault-ev-center-card.js", "renault-ev-center-panel.js"):
        base = f"{JS_URL}/{fn}"
        url = f"{base}?v={ver}"
        try:
            items = list(resources.async_items())
            for item in items:
                old = item.get("url") or ""
                # vecchia risorsa in /local/... o versione superata della nuova URL
                if (old.startswith(f"/local/{LEGACY_DIR}/") or old == base
                        or (old.startswith(f"{base}?v=") and old != url)):
                    item_id = item.get("id")
                    if item_id and hasattr(resources, "async_delete_item"):
                        await resources.async_delete_item(item_id)
            if not any(item.get("url") == url for item in resources.async_items()):
                await resources.async_create_item({"res_type": "js", "url": url})
                _LOGGER.info("Risorsa card registrata: %s", url)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Registrazione risorsa %s fallita: %s", url, err)


def custom_car_photo(hass: HomeAssistant) -> str | None:
    """Foto auto caricata dall'utente: /config/www/renault-ev-center/auto.png.

    Nessuna copia: HA serve già /config/www come /local/. Il mtime fa da
    cache-busting, così sostituire il file aggiorna l'immagine.
    """
    photo = hass.config.path("www", "renault-ev-center", "auto.png")
    if not os.path.isfile(photo):
        return None
    try:
        stamp = int(os.path.getmtime(photo))
    except OSError:
        stamp = 0
    return f"/local/renault-ev-center/auto.png?v={stamp}"


def _entry_model(entry: ConfigEntry) -> str:
    """Modello scelto nel wizard: sta in options dopo un «Configura»."""
    return str(
        (entry.options or {}).get("model")
        or entry.data.get("model")
        or "Custom"
    )


def _user_image(hass: HomeAssistant, slug: str) -> str | None:
    """Foto dell'utente: /config/www/renault-ev-center/<slug>.png.

    Sta FUORI dalla cartella dell'integrazione, che gli aggiornamenti (HACS)
    sostituiscono in blocco: una foto messa lì dentro sparisce al primo update.
    """
    if not slug:
        return None
    path = hass.config.path("www", "renault-ev-center", f"{slug}.png")
    if not os.path.isfile(path):
        return None
    try:
        stamp = int(os.path.getmtime(path))
    except OSError:
        stamp = 0
    return f"/local/renault-ev-center/{slug}.png?v={stamp}"


def car_image_url(hass: HomeAssistant, entry: ConfigEntry) -> str:
    """URL della foto del modello: prima la tua, poi quella inclusa."""
    # il modello può stare in entry.data (setup iniziale) O in entry.options
    # (flusso «Configura»): leggere solo data faceva cadere sul default "Custom"
    # → copiava la macchinina generica anche per chi aveva scelto il modello.
    model = _entry_model(entry)
    slug = slugify(model)
    # i file immagine usano "etech", lo slug di HA produce "e_tech"
    # ("Megane E-Tech" -> "megane_e_tech.png" ma il file e' "megane_etech.png")
    alt = re.sub(r"_e_tech$", "_etech", slug)
    for name in (slug, alt):
        url = _user_image(hass, name)
        if url:
            return url
    src = _pkg_dir("images", f"{slug}.png")
    if not os.path.isfile(src):
        src = _pkg_dir("images", f"{alt}.png")
        slug = alt
    if not os.path.isfile(src):
        _LOGGER.info("Nessuna immagine per il modello %s: uso quella generica", model)
        return _user_image(hass, "custom") or f"{IMG_URL}/custom.png"
    return f"{IMG_URL}/{slug}.png"


def _panel_view(name: str, image: str | None, overrides: dict[str, Any] | None = None,
                version: str = "", opts_wb: bool = True,
                opts_profile: str = "", image_fallback: str | None = None,
                model: str = "", entry_id: str = "") -> dict[str, Any]:
    """Vista unica tipo panel: una sola card custom full-width."""
    card: dict[str, Any] = {
        "type": "custom:renault-ev-center-panel",
        "name": name,
        "car": slugify(name),
        "image": f"{IMG_URL}/custom.png",
        "version": version,
        # il pannello usa questo per risolvere SOLO le entità di questa auto
        "entry_id": entry_id,
        # il pannello usa questi per nascondere le parti non attive (profilo base/pro)
        "wallbox": bool(opts_wb),
        "profile": opts_profile,
    }
    if model:
        # la Zoe è l'unica con i 4 sensori di pressione gomme
        card["model"] = model
    if image:
        card["image"] = image
    if image_fallback:
        card["imageFallback"] = image_fallback
    if overrides:
        card["overrides"] = overrides
    return {"title": f"{name} EV Center", "path": "ev-center", "type": "panel",
            "cards": [card]}


_PANEL_TYPE = "custom:renault-ev-center-panel"
# chiavi scritte dall'integrazione: quelle aggiunte a mano nella card restano
_CARD_KEYS = ("name", "car", "image", "version", "entry_id", "wallbox", "profile",
              "model", "imageFallback", "overrides")
_OVERRIDE_KEYS = (
    "battery", "range", "odometer", "charging", "start_charge", "ac_button", "climate",
    "light", "horn", "location", "wallbox_power", "wallbox_current", "wallbox_voltage",
    "wallbox_state", "wallbox_session_energy", "wallbox_total_energy",
    "wallbox_max_current", "wb_charge_switch", "wb_stop_switch", "wallbox_temperature",
)


def _panel_cards(node: Any):
    """Le card del pannello, anche se annidate in stack o sezioni."""
    if isinstance(node, dict):
        if node.get("type") == _PANEL_TYPE:
            yield node
            return
        node = list(node.values())
    if isinstance(node, list):
        for child in node:
            yield from _panel_cards(child)


def _merge_config(current: dict[str, Any] | None, view: dict[str, Any]) -> dict[str, Any]:
    """Aggiorna la nostra card e lascia intatto tutto il resto della dashboard."""
    config = copy.deepcopy(current) if current else {}
    views = config.get("views")
    views = views if isinstance(views, list) else []
    new = view["cards"][0]
    cards = [c for c in _panel_cards(views)
             if c.get("entry_id") == new["entry_id"]
             or (not c.get("entry_id") and c.get("car") in (None, new["car"]))]
    if not cards:
        cards = [c for v in views if isinstance(v, dict) and v.get("path") == view["path"]
                 for c in _panel_cards(v)]
    for card in cards:
        old = card.get("overrides")
        overrides = {k: v for k, v in (old if isinstance(old, dict) else {}).items()
                     if k not in _OVERRIDE_KEYS}
        overrides.update(new.get("overrides") or {})
        for key in _CARD_KEYS:
            card.pop(key, None)
        card.update(copy.deepcopy(new))
        if overrides:
            card["overrides"] = overrides
    if not cards:
        paths = {v.get("path") for v in views if isinstance(v, dict)}
        path, n = view["path"], 1
        while path in paths:
            n += 1
            path = f"{view['path']}-{n}"
        views = [{**view, "path": path}, *views]
    config["views"] = views
    return config


async def _load_config(store: Any) -> dict[str, Any] | None:
    """Configurazione salvata della dashboard; None se non è mai stata scritta."""
    from homeassistant.components.lovelace.const import ConfigNotFound

    try:
        return await store.async_load(False)
    except ConfigNotFound:
        return None


async def _has_user_content(store: Any) -> bool:
    """Vero se la dashboard contiene qualcosa oltre alla vista generata da noi."""
    try:
        config = await _load_config(store)
        if not config:
            return False
        return "strategy" in config or not all(
            v.get("type") == "panel" and len(v.get("cards") or []) == 1
            and any(_panel_cards(v))
            for v in config.get("views") or [])
    except Exception:  # noqa: BLE001 - nel dubbio non si cancella
        return True


def _export_yaml_fallback(hass: HomeAssistant, name: str, views: list[dict[str, Any]]) -> str:
    """Scrive il dashboard completo pronto da incollare (piano B)."""
    import yaml

    path = hass.config.path(f"renault-ev-center_{slugify(name)}_dashboard.yaml")
    with open(path, "w", encoding="utf-8") as fh:
        yaml.dump({"title": f"{name} EV Center", "views": views}, fh,
                  allow_unicode=True, sort_keys=False)
    return path


async def _notify_fallback(hass: HomeAssistant, name: str, path: str) -> None:
    await hass.services.async_call(
        "persistent_notification", "create",
        {
            "title": "Renault EV Center — Dashboard da creare a mano",
            "message": (
                f"La creazione automatica non è riuscita su questa versione di HA.\n"
                f"1) Impostazioni → Dashboard → Aggiungi dashboard → nome '{name} EV Center'\n"
                f"2) Aprila → matita → ⋮ → 'Modifica configurazione UI in YAML'\n"
                f"3) Incolla il contenuto del file: {path}"
            ),
            "notification_id": f"renault_ev_center_dashboard_{slugify(name)}",
        },
        blocking=False,
    )


def _get_dashboards(hass: HomeAssistant):
    """Registro dashboard: dict {url_path: LovelaceStorage} (HA nuova) o collection (HA vecchia)."""
    lovelace_data = hass.data.get("lovelace")
    return getattr(lovelace_data, "dashboards", None) if lovelace_data is not None else None


def _panel_exists(hass: HomeAssistant, url_path: str) -> bool:
    # frontend.async_panel_exists non c'è in tutte le versioni (manca in 2025.11)
    return url_path in hass.data.get(getattr(frontend, "DATA_PANELS", "frontend_panels"), {})


async def _create_new_api(hass: HomeAssistant, dashboards: dict, url_path: str, title: str):
    """HA ≥ 2025.9: crea la voce dashboard e registra panel + store in memoria.

    ponytail: la collection di lovelace non è esposta in hass.data, quindi si
    usa un'istanza propria che scrive .storage/lovelace_dashboards; se l'utente
    modifica altre dashboard nella stessa sessione il save di quella collection
    può scartare la voce — al riavvio di HA il pannello ricompare.
    """
    try:
        from homeassistant.components.lovelace.dashboard import (
            DashboardsCollection,
            LovelaceStorage,
        )
    except ImportError:  # struttura moduli diversa in altre versioni HA
        _LOGGER.warning("Modulo lovelace.dashboard non disponibile: uso il piano B")
        return None
    try:
        coll = DashboardsCollection(hass)
        await coll.async_load()
        item = next(
            (it for it in coll.async_items() if it.get("url_path") == url_path),
            None,
        )
        if item is None:
            if _panel_exists(hass, url_path):
                # pannello orfano di un tentativo precedente senza item salvato:
                # async_create_item alzerebbe "url_already_exists" → rimuovilo
                try:
                    frontend.async_remove_panel(hass, url_path)
                except TypeError:  # signature senza warn_if_unknown
                    frontend.async_remove_panel(hass, url_path)
            item = await coll.async_create_item(
                {
                    "title": title,
                    "icon": "mdi:car-electric",
                    "url_path": url_path,
                    "show_in_sidebar": True,
                }
            )
        store = LovelaceStorage(hass, dict(item))
        if not _panel_exists(hass, url_path):
            kwargs = {"sidebar_title": title, "sidebar_icon": "mdi:car-electric",
                      "frontend_url_path": url_path, "config": {"mode": "storage"}}
            try:
                frontend.async_register_built_in_panel(
                    hass, "lovelace", show_in_sidebar=True, **kwargs)
            except TypeError:  # signature senza show_in_sidebar (es. 2025.11)
                frontend.async_register_built_in_panel(hass, "lovelace", **kwargs)
        dashboards[url_path] = store
        _LOGGER.info("Dashboard '%s' creata nella barra laterale", title)
        return store
    except Exception as err:  # noqa: BLE001
        _LOGGER.error("Creazione dashboard fallita: %s — uso il piano B", err)
        return None


_DASH_PREFIX = "renault-ev-center-"


def _renault_dash_paths(dashboards: Any) -> list[str]:
    """url_path di TUTTE le dashboard laterali create da noi."""
    try:
        if isinstance(dashboards, dict):
            return [str(k) for k in dashboards if str(k).startswith(_DASH_PREFIX)]
        if hasattr(dashboards, "async_items"):
            return [str(i.get("url_path") or "") for i in dashboards.async_items()
                    if str(i.get("url_path") or "").startswith(_DASH_PREFIX)]
    except Exception:  # noqa: BLE001
        return []
    return []


async def _purge_orphans(hass: HomeAssistant, keep: str) -> None:
    """Cancella le dashboard laterali create con un nome di entry precedente.

    Rinominare l'entry cambia lo `url_path`: la vecchia restava in sidebar e
    l'utente apriva quella, che non aveva i sensori nuovi.
    """
    if len(hass.config_entries.async_entries(DOMAIN)) != 1:
        # con piu' entry la regola "una sola per installazione" non regge:
        # ognuna si ricreerebbe cancellando quella dell'altra a ogni avvio.
        return
    dashboards = _get_dashboards(hass)
    if dashboards is None:
        return
    for old in _renault_dash_paths(dashboards):
        if not old or old == keep:
            continue
        if isinstance(dashboards, dict) and await _has_user_content(dashboards[old]):
            _LOGGER.info("Dashboard '%s' modificata a mano: non viene rimossa", old)
            continue
        try:
            await async_remove_dashboard(hass, old[len(_DASH_PREFIX):])
            _LOGGER.info("Dashboard orfana rimossa: %s", old)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Rimozione dashboard orfana '%s' fallita: %s", old, err)


async def async_setup_dashboard(hass: HomeAssistant, entry: ConfigEntry, name: str,
                                version: str = "") -> None:
    """Crea (una sola volta) la dashboard laterale con la vista panel."""
    url_path = f"renault-ev-center-{slugify(name)}"
    title = f"{name} EV Center"
    opts = {**entry.data, **entry.options}
    _ov = {
        # entità scelte nel wizard: il pannello le usa PRIMA dei fallback _car(),
        # che presumono che il device Renault ufficiale si chiami come l'entry
        # (es. device `gy966mh` ≠ entry "Renault" → prima erano tutte vuote)
        "battery": opts.get(CONF_BATTERY_LEVEL),
        "range": opts.get(CONF_RANGE),
        "odometer": opts.get(CONF_ODOMETER),
        "charging": opts.get(CONF_CHARGING_ENTITY),
        "start_charge": opts.get(CONF_CHARGE_START_BUTTON),
        "ac_button": opts.get(CONF_AC_BUTTON),
        "climate": opts.get(CONF_CLIMATE_ENTITY),
        "light": opts.get(CONF_LIGHT_ENTITY),
        "horn": opts.get(CONF_HORN_ENTITY),
        "location": opts.get(CONF_LOCATION_ENTITY),
        "wallbox_power": opts.get(CONF_WB_POWER),
        "wallbox_current": opts.get(CONF_WB_CURRENT),
        "wallbox_voltage": opts.get(CONF_WB_VOLTAGE),
        "wallbox_state": opts.get(CONF_WB_STATE),
        "wallbox_session_energy": opts.get(CONF_WB_SESSION_ENERGY),
        "wallbox_total_energy": opts.get(CONF_WB_TOTAL_ENERGY),
        "wallbox_max_current": opts.get(CONF_WB_MAX_CURRENT),
        "wb_charge_switch": opts.get(CONF_WB_CHARGE_SWITCH),
        "wb_stop_switch": opts.get(CONF_WB_STOP_SWITCH),
        "wallbox_temperature": opts.get("wallbox_temp_entity"),
    }
    overrides = {k: v for k, v in _ov.items() if v}
    # ricerca delle foto su disco: fuori dall'event loop
    model_img, photo = await hass.async_add_executor_job(
        lambda: (car_image_url(hass, entry), custom_car_photo(hass)))
    views = [_panel_view(name, photo or model_img, overrides, version,
                         bool(opts.get(CONF_WALLBOX_ENABLED, True)),
                         str(opts.get(CONF_PROFILE) or ""), model_img,
                         _entry_model(entry), entry.entry_id)]

    async def piano_b() -> None:
        path = await hass.async_add_executor_job(_export_yaml_fallback, hass, name, views)
        await _notify_fallback(hass, name, path)

    dashboards = _get_dashboards(hass)
    if dashboards is None:
        _LOGGER.warning("Lovelace non in modalità storage: uso il piano B")
        await piano_b()
        return

    store = None
    if isinstance(dashboards, dict):
        # HA ≥ 2025.9: {url_path: LovelaceStorage} già popolato al boot
        store = dashboards.get(url_path)
        if store is None:
            store = await _create_new_api(hass, dashboards, url_path, title)
    elif hasattr(dashboards, "async_create_item"):
        # HA vecchie: DashboardsCollection, listener ufficiale registra il panel
        già_presente = False
        try:
            for item in dashboards.async_items():
                if item.get("url_path") == url_path:
                    già_presente = True
                    break
        except Exception:  # noqa: BLE001
            pass
        if not già_presente:
            try:
                res = dashboards.async_create_item(
                    {
                        "title": title,
                        "icon": "mdi:car-electric",
                        "url_path": url_path,
                        "show_in_sidebar": True,
                        "mode": "storage",
                    }
                )
                if hasattr(res, "__await__"):
                    await res
                _LOGGER.info("Dashboard '%s' creata nella barra laterale", title)
            except Exception as err:  # noqa: BLE001
                _LOGGER.error("Creazione dashboard fallita: %s — uso il piano B", err)
                await piano_b()
                return
        for getter in ("async_get_or_create", "async_get", "async_get_item"):
            fn = getattr(dashboards, getter, None)
            if fn is None:
                continue
            try:
                res = fn(url_path)
                if hasattr(res, "__await__"):
                    res = await res
                if res is not None and hasattr(res, "async_save"):
                    store = res
                    break
            except Exception:  # noqa: BLE001
                continue

    if store is None or not hasattr(store, "async_save"):
        _LOGGER.error("Store della dashboard non trovato — uso il piano B")
        await piano_b()
        return

    try:
        current = await _load_config(store)
    except Exception as err:  # noqa: BLE001
        # quello che non si riesce a leggere non si sovrascrive
        _LOGGER.error("Dashboard '%s' non leggibile, lasciata com'è: %s", title, err)
        return

    try:
        if current and "strategy" in current:
            _LOGGER.info("Dashboard '%s' gestita da una strategia: lasciata com'è", title)
        else:
            merged = _merge_config(current, views[0])
            if merged != current:
                await store.async_save(merged)
                _LOGGER.info("Dashboard '%s' aggiornata", title)
        await _purge_orphans(hass, url_path)
    except Exception as err:  # noqa: BLE001
        _LOGGER.error("Salvataggio viste fallito: %s — uso il piano B", err)
        await piano_b()


async def async_remove_dashboard(hass: HomeAssistant, name: str) -> None:
    """Rimuove la dashboard laterale creata dall'integrazione."""
    url_path = f"renault-ev-center-{slugify(name)}"
    dashboards = _get_dashboards(hass)
    if dashboards is None:
        return

    if isinstance(dashboards, dict):
        # HA ≥ 2025.9: dict {url_path: LovelaceStorage}
        store = dashboards.pop(url_path, None)
        if store is not None:
            try:
                await store.async_delete()
            except Exception as err:  # noqa: BLE001
                _LOGGER.warning("Rimozione store dashboard fallita: %s", err)
            try:
                frontend.async_remove_panel(hass, url_path, warn_if_unknown=False)
            except TypeError:  # signature senza warn_if_unknown
                frontend.async_remove_panel(hass, url_path)
            _LOGGER.info("Dashboard '%s' rimossa", url_path)
        try:
            from homeassistant.components.lovelace.dashboard import DashboardsCollection
            coll = DashboardsCollection(hass)
            await coll.async_load()
            for iid, it in list(coll.data.items()):
                if it.get("url_path") == url_path:
                    await coll.async_delete_item(iid)
                    break
        except ImportError:
            pass
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Rimozione voce da lovelace_dashboards fallita: %s", err)
        return

    if hasattr(dashboards, "async_delete_item"):
        # HA vecchie: collection con listener ufficiale
        try:
            for item in list(dashboards.async_items()):
                if item.get("url_path") == url_path:
                    res = dashboards.async_delete_item(item["id"])
                    if hasattr(res, "__await__"):
                        await res
                    break
            frontend.async_remove_panel(hass, url_path)
            _LOGGER.info("Dashboard '%s' rimossa", url_path)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("Rimozione dashboard fallita: %s", err)
