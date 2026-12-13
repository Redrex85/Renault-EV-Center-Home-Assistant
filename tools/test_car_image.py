"""Self-check: la foto dell'auto dell'utente vince su quella dell'integrazione.

    py -3 tools/test_car_image.py

Le foto vanno in /config/www/renault-ev-center/: quella cartella non viene
toccata dagli aggiornamenti, mentre custom_components/renault_ev_center/images
viene sostituita in blocco da HACS. Qui si eseguono solo le due funzioni
`_user_image` e `car_image_url` con uno hass finto (HA non è installato).
"""
import ast
import logging
import os
import re
import tempfile
from pathlib import Path

PKG = (Path(__file__).resolve().parents[1] / "custom_components"
       / "renault_ev_center")
SRC = (PKG / "dashboard.py").read_text(encoding="utf-8")
tree = ast.parse(SRC)
mod = ast.Module(body=[n for n in tree.body
                       if isinstance(n, ast.FunctionDef)
                       and n.name in ("_user_image", "car_image_url")],
                 type_ignores=[])
assert len(mod.body) == 2, "funzioni rinominate: aggiorna il test"

TMP = tempfile.mkdtemp()
WWW = os.path.join(TMP, "www", "renault-ev-center")
os.makedirs(WWW)


class _Cfg:
    def path(self, *parts):
        return os.path.join(TMP, *parts)


class _Hass:
    config = _Cfg()


NS = {
    "os": os, "re": re,
    "_LOGGER": logging.getLogger("test"),
    "_pkg_dir": lambda *parts: os.path.join(str(PKG), *parts),
    "_entry_model": lambda entry: entry,
    "slugify": lambda t: t.lower().replace(" ", "_").replace("-", "_"),
    "IMG_URL": "/renault_ev_center/images",
    "HomeAssistant": object, "ConfigEntry": object,
}
exec(compile(mod, "<dashboard>", "exec"), NS)  # noqa: S102
url = NS["car_image_url"]
hass = _Hass()

# 1) nessuna foto utente: si usa quella del modello inclusa
assert url(hass, "Zoe") == "/renault_ev_center/images/zoe.png", url(hass, "Zoe")
# 2) "Megane E-Tech" -> lo slug HA è megane_e_tech, il file è megane_etech.png
assert url(hass, "Megane E-Tech") == "/renault_ev_center/images/megane_etech.png"
# 3) modello senza immagine: macchinina generica
assert url(hass, "Clio") == "/renault_ev_center/images/custom.png"

# 4) foto utente: vince, e ha il cache-busting del mtime
with open(os.path.join(WWW, "zoe.png"), "wb") as fh:
    fh.write(b"x")
got = url(hass, "Zoe")
assert got.startswith("/local/renault-ev-center/zoe.png?v="), got
# 5) anche per un modello che l'integrazione non ha
with open(os.path.join(WWW, "clio.png"), "wb") as fh:
    fh.write(b"x")
assert url(hass, "Clio").startswith("/local/renault-ev-center/clio.png?v=")
# 6) custom.png dell'utente al posto della macchinina generica
with open(os.path.join(WWW, "custom.png"), "wb") as fh:
    fh.write(b"x")
os.remove(os.path.join(WWW, "clio.png"))
assert url(hass, "Clio").startswith("/local/renault-ev-center/custom.png?v=")
print("OK: foto utente prima, poi modello, poi macchinina generica")
