"""check_status.py — Verifica lo stato del progetto Renault EV Center e indica cosa riprendere.

Uso:  py tools\\check_status.py
Esce con codice 0 se tutto ok, 1 se ci sono problemi.
"""
import glob
import os
import ast
import py_compile
import re
import sys
import json

try:
    import yaml
except ImportError:
    yaml = None

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CC = os.path.join(BASE, "custom_components", "renault_ev_center")

problemi = []
done = []


def ok(msg):
    done.append(msg)
    print(f"  OK   {msg}")


def bad(msg):
    problemi.append(msg)
    print(f"  ERR  {msg}")


print("=" * 62)
print("STATO PROGETTO RENAULT EV CENTER")
print("=" * 62)

# ---------------------------------------------------------------- file chiave
print("\n[1] File principali")
attesi = [
    "custom_components/renault_ev_center/__init__.py",
    "custom_components/renault_ev_center/config_flow.py",
    "custom_components/renault_ev_center/coordinator.py",
    "custom_components/renault_ev_center/sensor.py",
    "custom_components/renault_ev_center/binary_sensor.py",
    "custom_components/renault_ev_center/button.py",
    "custom_components/renault_ev_center/number.py",
    "custom_components/renault_ev_center/select.py",
    "custom_components/renault_ev_center/store.py",
    "custom_components/renault_ev_center/meters.py",
    "custom_components/renault_ev_center/trip_engine.py",
    "custom_components/renault_ev_center/const.py",
    "custom_components/renault_ev_center/manifest.json",
    "custom_components/renault_ev_center/services.yaml",
    "custom_components/renault_ev_center/strings.json",
    "custom_components/renault_ev_center/translations/it.json",
    "custom_components/renault_ev_center/translations/en.json",
    "hacs.json", "README.md", "LICENSE", "CHANGELOG.md", "agent.md",
    "VERSION",
    "dashboards/01_panoramica.yaml",
    "dashboards/02_viaggi.yaml",
    "dashboards/03_statistiche.yaml",
    "dashboards/04_ricariche.yaml",
    "dashboards/05_salute_batteria.yaml",
    "dashboards/06_impostazioni.yaml",
    "dashboards/07_extra.yaml",
    "dashboards/08_manutenzione.yaml",
    "themes/renault-giallo.yaml",
    "themes/renault-blu.yaml",
    "themes/renault-luce.yaml",
    "themes/renault-verde.yaml",
    "themes/renault-aviation.yaml",
    "custom_components/renault_ev_center/dashboard.py",
    "custom_components/renault_ev_center/www/renault-ev-center-card.js",
    "www/renault-ev-center-card.js",
    "preview/card_demo.html",
    "custom_components/renault_ev_center/switch.py",
    "custom_components/renault_ev_center/time.py",
    "dashboards/10_automazioni.yaml",
    "dashboards/11_mobile.yaml",
    "dashboards/12_gestione.yaml",
    "examples/automazioni_esempio.yaml",
    "docs/INSTALLAZIONE.md", "docs/INSTALLATION.md",
]
for rel in attesi:
    if os.path.isfile(os.path.join(BASE, rel)):
        ok(rel)
    else:
        bad(f"manca il file {rel}")

# ---------------------------------------------------------------- python
print("\n[2] Sintassi Python")
for path in sorted(glob.glob(os.path.join(CC, "*.py"))):
    try:
        py_compile.compile(path, doraise=True)
        ok(os.path.basename(path))
    except py_compile.PyCompileError as e:
        bad(f"{os.path.basename(path)}: {e}")

# ---------------------------------------------------------------- yaml/json
print("\n[3] YAML / JSON")
for path in (
    sorted(glob.glob(os.path.join(BASE, "dashboards", "*.yaml")))
    + sorted(glob.glob(os.path.join(BASE, "examples", "*.yaml")))
    + [os.path.join(CC, "services.yaml"), os.path.join(CC, "manifest.json"),
       os.path.join(CC, "strings.json"), os.path.join(CC, "translations", "it.json"),
       os.path.join(CC, "translations", "en.json"), os.path.join(CC, "translations", "fr.json"),
       os.path.join(BASE, "hacs.json")]
):
    nome = os.path.basename(path)
    try:
        with open(path, encoding="utf-8") as fh:
            if path.endswith(".json"):
                json.load(fh)
            elif yaml is not None:
                yaml.safe_load(fh)
        ok(nome)
    except Exception as e:
        bad(f"{nome}: {e}")

# ---------------------------------------------------------------- coerenza entità
print("\n[4] Coerenza entità dashboard <-> integrazione")


def slugify(text):
    s = re.sub(r"[^\w\s]", "", text.lower())
    return re.sub(r"\s+", "_", s.strip())


NAME = "Renault"
friendly = [
    f"{NAME} Km per kWh", f"{NAME} kWh per 100km",
    f"{NAME} kWh per 100km Giornaliero",
    f"{NAME} Batteria kWh Disponibili",
    f"{NAME} kWh Totali Consumati", f"{NAME} Batteria % per 100km",
    f"{NAME} Costo per km", f"{NAME} Costo per 100 km",
    *[f"{NAME} Km {l}" for l in ("Giornalieri", "Settimanali", "Mensili", "Annuali")],
    *[f"{NAME} Energia Caricata {l}" for l in ("Giornaliera", "Settimanale", "Mensile", "Annuale", "Totale")],
    *[f"{NAME} Costo Ricarica {l}" for l in ("Giornaliero", "Settimanale", "Mensile", "Annuale", "Totale")],
    f"{NAME} Batteria % Caricata Oggi", f"{NAME} Batteria % Scaricata Oggi",
    *[f"{NAME} Energia Batteria {l}" for l in ("Giornaliera", "Settimanale", "Mensile", "Annuale")],
    f"{NAME} Tempo Ricarica Stimato", f"{NAME} Ora Completamento Ricarica",
    f"{NAME} Costo Ricarica Corrente Stimato", f"{NAME} Tipo Ricarica Attuale",
    f"{NAME} Trip Attivo", f"{NAME} Km Trip Corrente", f"{NAME} Durata Trip Corrente",
    f"{NAME} Ultimo Trip", f"{NAME} Trip Completati Oggi", f"{NAME} Km Oggi (Trip)",
    f"{NAME} Statistiche Viaggi", f"{NAME} Viaggi Recenti", f"{NAME} Storico Giornaliero",
    f"{NAME} Archivio Viaggi", f"{NAME} Lista Ricariche", f"{NAME} Report Generale",
    f"{NAME} Ultima Ricarica", f"{NAME} Delta % Ultima Carica",
    f"{NAME} Ricariche Oggi", f"{NAME} Ricariche Mese",
    *[f"{NAME} Risparmio {l} vs Diesel" for l in ("Totale", "Mese", "Anno")],
    f"{NAME} Wallbox Potenza",
    f"{NAME} Efficienza Ricarica", f"{NAME} Perdite Ultima Ricarica", f"{NAME} SOH Stimato",
    f"{NAME} Energia Batteria Ultima Ricarica", f"{NAME} kWh per 1% Batteria",
    f"{NAME} Tagliandi",
    *[f"{NAME} Risparmio {l} vs Diesel" for l in ("Tagliandi", "Bollo", "Netto")],
    f"{NAME} Batteria Persa da Fermo Oggi", f"{NAME} Consumo per Zona",
    f"{NAME} CO2 Risparmiata", f"{NAME} Prossima Scadenza", f"{NAME} Programmazione",
    f"{NAME} Viaggio Top/Stop del Mese", f"{NAME} Energia Caricata Casa (totale)",
    f"{NAME} Percorrenza", f"{NAME} Assicurazione", f"{NAME} Ricaricato Fotovoltaico Mese",
    f"{NAME} Energia Caricata Fotovoltaico (totale)",
]
generated = {"sensor." + slugify(f) for f in friendly}
generated |= {
    "binary_sensor." + slugify(f"{NAME} In Carica"),
    "binary_sensor." + slugify(f"{NAME} Wallbox in Carica"),
    "number." + slugify(f"{NAME} Costo Energia Casa"),
    "number." + slugify(f"{NAME} Costo Colonnina"),
    "number." + slugify(f"{NAME} Costo Fotovoltaico"),
    "number." + slugify(f"{NAME} Prezzo Carburante"),
    "number." + slugify(f"{NAME} Capacita Batteria"),
    "number." + slugify(f"{NAME} Obiettivo Ricarica"),
    "number." + slugify(f"{NAME} SOH Ufficiale"),
    "number." + slugify(f"{NAME} Costo Assicurazione"),
    "time." + slugify(f"{NAME} Promemoria Inizio"),
    "time." + slugify(f"{NAME} Promemoria Fine"),
    "time." + slugify(f"{NAME} Carica Orario Avvio"),
    "time." + slugify(f"{NAME} Carica Orario Stop"),
    "number." + slugify(f"{NAME} Batteria Minima Promemoria"),
    "number." + slugify(f"{NAME} Carica Avvio Sotto"),
    "number." + slugify(f"{NAME} Carica Ferma Sopra"),
    "select." + slugify(f"{NAME} Filtro Tipo Ricarica"),
    "select." + slugify(f"{NAME} Filtro Periodo Ricariche"),
    "select." + slugify(f"{NAME} Filtro Anno Ricariche"),
    "button." + slugify(f"{NAME} Chiudi Viaggio Ora"),
    "button." + slugify(f"{NAME} Esporta Viaggi CSV"),
    "button." + slugify(f"{NAME} Reset Contatori Km"),
    "button." + slugify(f"{NAME} Reset Contatori Energia"),
    "button." + slugify(f"{NAME} Reset Contatori Costi"),
    "switch." + slugify(f"{NAME} Bilanciamento Solare"),
    "number." + slugify(f"{NAME} Bilanciamento Ampere Minimi"),
    "number." + slugify(f"{NAME} Bilanciamento Ampere Massimi"),
    "number." + slugify(f"{NAME} Priorita Batteria Casa"),
}
ALLOWED = {
    "sensor.battery_level", "sensor.battery_autonomy", "sensor.mileage",
    "device_tracker.location", "binary_sensor.charging", "sensor.charge_state",
    "sensor.plug_state", "binary_sensor.plugged_in", "sensor.charging_remaining_time",
    "button.start_air_conditioner", "button.start_charge", "number.charge_target",
}
for path in sorted(glob.glob(os.path.join(BASE, "dashboards", "*.yaml"))):
    txt = open(path, encoding="utf-8").read()
    txt = "\n".join(l.split("#")[0] if not l.lstrip().startswith("#") else "" for l in txt.splitlines())
    for e in sorted(set(re.findall(r"\b((?:sensor|binary_sensor|device_tracker|button|number|select)\.[a-z0-9_]+)", txt))):
        if e not in generated and e not in ALLOWED:
            bad(f"{os.path.basename(path)}: entità '{e}' non generata dall'integrazione")
if not problemi or all("entità" not in p for p in problemi):
    ok(f"{len(generated)} entità generate, dashboard coerenti")

# ---------------------------------------------------------------- versione
print("\n[5b] Versione")
try:
    version = open(os.path.join(BASE, "VERSION"), encoding="utf-8").read().strip()
    if version:
        ok(f"version {version}")
    else:
        bad("VERSION vuoto")
except Exception as e:
    version = None
    bad(f"VERSION illeggibile: {e}")
try:
    man = json.load(open(os.path.join(CC, "manifest.json"), encoding="utf-8"))
    if version and man.get("version") == version:
        ok("manifest version = VERSION")
    else:
        bad(f"manifest version = {man.get('version')} (attesa {version})")
except Exception as e:
    bad(f"manifest.json illeggibile: {e}")

# ---------------------------------------------------------------- preview
print("\n[5] Preview")
p_old = os.path.join(BASE, "preview", "index.html")
p_new = os.path.join(BASE, "preview", "index_new.html")
if os.path.isfile(p_new):
    bad("preview/index_new.html esiste ancora: cancellalo e tieni solo index.html")
elif os.path.isfile(p_old):
    txt = open(p_old, encoding="utf-8").read()
    if "Salute batteria" in txt and "Manutenzione" in txt and f"v{version}" in txt:
        ok(f"preview/index.html (8 tab, palette, v{version})")
    else:
        bad("preview/index.html non aggiornato alla versione corrente")
else:
    bad("preview/index.html mancante")

# ---------------------------------------------------------------- todo da agent.md
print("\n[6] Attività aperte (da agent.md sezione 3)")
agent = os.path.join(BASE, "agent.md")
if os.path.isfile(agent):
    aperte = [l.strip() for l in open(agent, encoding="utf-8")
              if l.strip().startswith("- [ ]")]
    if aperte:
        for a in aperte:
            print(f"  TODO {a[6:].strip()}")
    else:
        ok("nessuna attività aperta dichiarata in agent.md")

print("\n[7] Riepilogo giornaliero")
try:
    import ast
    from jinja2 import Environment

    with open(os.path.join(CC, "coordinator.py"), encoding="utf-8") as fh:
        tree = ast.parse(fh.read())
    # etichette localizzate: il messaggio ora usa self._tr(...) → shim con le IT
    l10n = next(ast.literal_eval(node.value) for node in ast.walk(tree)
                if isinstance(node, (ast.Assign, ast.AnnAssign))
                and getattr(node, "value", None) is not None
                and any(isinstance(t, ast.Name) and t.id == "_NOTIFY_L10N"
                        for t in (node.targets if isinstance(node, ast.Assign) else [node.target])))
    _it = l10n["it"]

    class _Shim:
        def _tr(self, key, **kw):
            s = _it.get(key, key)
            return s.format(**kw) if kw else s

    message = next(node.args[2] for node in ast.walk(tree)
                   if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
                   and node.func.id == "_pn" and isinstance(node.args[0], ast.JoinedStr)
                   and node.args[0].values[0].value == "rec_sum_")
    template = Environment().from_string(eval(
        compile(ast.Expression(message), "<daily-summary>", "eval"),
        {"__builtins__": {}, "n": "renault", "self": _Shim()}))
    for energy, price, expected in (
        ("12", "0.25", "3.0 €"), ("0", "0.25", "0.0 €"),
        ("12", "0", "0.0 €"), ("unknown", "0.25", "non disponibile"),
        ("12", "unavailable", "non disponibile"),
    ):
        states = {"sensor.renault_energia_batteria_giornaliero": energy,
                  "number.renault_costo_energia_casa": price}
        rendered = template.render(states=lambda entity: states.get(entity, "unknown"))
        assert expected in rendered, rendered
        if energy == "12":
            assert "12.0 kWh" in rendered, rendered
    ok("riepilogo: consumo, costo, valori zero e dati mancanti")
except Exception as e:
    bad(f"riepilogo giornaliero: {e}")

print("\n[8] Contatori persistenti")
try:
    with open(os.path.join(CC, "coordinator.py"), encoding="utf-8") as fh:
        linee = fh.readlines()
    colpevoli = [i + 1 for i, l in enumerate(linee)
                 if re.search(r'self\.store\.data\["counters"\]\s*=', l)]
    assert not colpevoli, (
        "assegnazione che azzera i contatori (perde last_notify/balance_last): "
        f"coordinator.py:{colpevoli}")
    assert any('counters", {}).update(c)' in l for l in linee)
    ok("nessuna sovrascrittura di counters (last_notify/balance_last sopravvivono)")
except Exception as e:
    bad(f"contatori: {e}")

print("\n[9] Campi Configura tradotti")
try:
    const_src = open(os.path.join(CC, "const.py"), encoding="utf-8").read()
    valori = dict(re.findall(r'^(CONF_[A-Z0-9_]+)\s*=\s*"([^"]+)"', const_src, re.M))
    flow_src = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    usati = {valori[c] for c in re.findall(r'vol\.(?:Optional|Required)\(\s*(CONF_[A-Z0-9_]+)', flow_src)
             if c in valori}
    for nome in ("strings.json",) + tuple(f"translations/{l}.json" for l in ("it", "en", "fr")):
        testo = open(os.path.join(CC, nome), encoding="utf-8").read()
        mancanti = sorted(k for k in usati if f'"{k}"' not in testo)
        assert not mancanti, f"{nome}: non tradotti {mancanti}"
    ok(f"{len(usati)} campi Configura presenti nelle 4 traduzioni")
except Exception as e:
    bad(f"traduzioni config: {e}")

print("\n[10] Energia ricarica misurata")
try:
    with open(os.path.join(CC, "coordinator.py"), encoding="utf-8") as fh:
        tree10 = ast.parse(fh.read())
    ns10: dict = {"_f": lambda v, d=0.0: float(v) if v not in (None, "") else d}
    for nome in ("_best_measured_delta", "_charge_energy"):
        fnn = next(n for n in tree10.body if isinstance(n, ast.FunctionDef) and n.name == nome)
        exec(compile(ast.Module(body=[fnn], type_ignores=[]), f"<{nome}>", "exec"), ns10)
    delta = ns10["_best_measured_delta"]
    assert delta([(10.0, 20.0), (5.0, 8.0)]) == 10.0
    assert round(delta([(100.0, 2.0), (50.0, 88.24)]), 2) == 38.24  # contatore sessione azzerato
    assert delta([(None, 5.0), (None, None)]) == 0.0
    assert delta([]) == 0.0
    en = ns10["_charge_energy"]
    assert en(38.24, 0, "Casa", 20, 80, 60) == (38.24, None)  # misura: vince sempre
    assert en(0, 12.5, "Casa", 20, 80, 60) == (12.5, "potenza_istantanea")  # integrale potenza
    assert (round(en(0, 0, "Pubblica", 20, 50, 60)[0], 2), en(0, 0, "Pubblica", 20, 50, 60)[1]) \
        == (18.0, "fuori_casa")  # stima dal SoC: caso normale fuori casa
    assert en(0, 0, "Casa", 20, 50, 60)[1] == "casa_senza_misura"  # a casa: ripiego da segnalare
    ok("energia ricarica: misura, integrale potenza, stima fuori casa / ripiego a casa")
except Exception as e:
    bad(f"energia ricarica: {e}")

print("\n[11] Auto-refresh pannello/card")
try:
    version = open(os.path.join(BASE, "VERSION"), encoding="utf-8").read().strip()
    for fname, const in (("renault-ev-center-panel.js", "REC_VER"),
                         ("renault-ev-center-card.js", "CARD_VER")):
        js = open(os.path.join(CC, "www", fname), encoding="utf-8").read()
        m = re.search(rf'const {const} = "([^"]+)"', js)
        assert m, f"{const} non trovato in {fname}"
        assert m.group(1) == version, f"{fname}: {const} {m.group(1)} != VERSION {version}"
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    assert '"version": version' in dash, \
        "dashboard.py non passa la versione alla card: l'auto-refresh non scatta"
    assert 'version: str = ""' in dash, "async_setup_dashboard non accetta la versione"
    # la versione NON deve essere letta con I/O dentro l'event loop (era un blocking call)
    flow = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    assert "async_add_executor_job(_read_manifest_version)" in flow, \
        "la versione va letta in executor, non nell'event loop"
    assert "open(" not in open(os.path.join(CC, "const.py"), encoding="utf-8").read(), \
        "const.py non deve fare I/O (blocking call nell'event loop)"
    ok(f"REC_VER/CARD_VER = VERSION ({version}) · card dichiara la versione · letta in executor")
except Exception as e:
    bad(f"auto-refresh: {e}")

print("\n[12] Bilanciamento tag <div> nel pannello")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    aperti = len(re.findall(r"<div\b", js))
    chiusi = len(re.findall(r"</div>", js))
    assert aperti == chiusi, (
        f"<div> sbilanciati: {aperti} aperti vs {chiusi} chiusi "
        "(un </div> orfano sposta tutte le pagine)/")
    ok(f"markup pannello bilanciato ({aperti} div)")
except Exception as e:
    bad(f"markup pannello: {e}")

print("\n[13] Versione compatibile HACS")
try:
    version = open(os.path.join(BASE, "VERSION"), encoding="utf-8").read().strip()
    assert re.fullmatch(r"\d+\.\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.\-]+)?", version), (
        f"VERSION '{version}' non valida: serve x.y.z oppure x.y.z-suffix "
        "(es. 1.0.10-beta). NB: con 4 numeri (x.y.z.w) l'ordine su HACS puo' rompersi "
        "(1.0.6.8 prima di 1.0.6.12) -> preferisci x.y.z o x.y.z-beta"
    )
    kind = "beta/pre-release" if "-" in version else ("semver a 4 numeri" if version.count(".") == 3 else "stabile (semver x.y.z)")
    ok(f"VERSION {version} valida — {kind}")
except Exception as e:
    bad(f"versione HACS: {e}")

print("\n[14] Pannello: setConfig assegna _cfg prima di usarlo")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    start = js.index("setConfig(config)")
    body = js[start:start + 900]           # corpo di setConfig: ampiamente sufficiente
    i_cfg = body.index("this._cfg = {")
    for call in ("this._checkVersion(", "this._startVersionWatch("):
        if call in body:
            assert body.index(call) > i_cfg, (
                f"{call} chiamata PRIMA di this._cfg = {{...}}: "
                "this._sid() legge _cfg.name -> TypeError, la card non si configura"
            )
    ok("_cfg assegnato prima di _checkVersion/_startVersionWatch")
except Exception as e:
    bad(f"setConfig: {e}")

print("\n[15] Costi/energia ricariche derivati dai record")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # il bug: percorrenza/cost/wb_energy letti dai meter live (che restano 0 se lo stato
    # wallbox non è "charging" nel polling). Devono venire dai record salvati.
    assert "def _chg_sum(" in src, "manca _chg_sum: costi/energia non derivano dalle ricariche"
    assert '"wb_energy": {p: {"value": chg[p][0]' in src, "wb_energy non usa i record"
    assert '"cost": {p: {"value": chg[p][1]' in src, "cost non usa i record"
    assert 'chg["daily"][0]' in src and 'chg["monthly"][0]' in src, \
        "percorrenza.caricati non usa i record"
    # la vecchia fonte (meter live) non deve più comparire in percorrenza
    assert 'self.wb_meters["daily"].value' not in src, \
        "percorrenza.caricati usa ancora il meter live (resta 0)"
    ok("costi/energia ricariche sommati dai record (percorrenza, cost, wb_energy)")
except Exception as e:
    bad(f"costi ricariche: {e}")

print("\n[16] AC/DC e statistiche ricariche")
try:
    with open(os.path.join(CC, "coordinator.py"), encoding="utf-8") as fh:
        tree16 = ast.parse(fh.read())
    ns16: dict = {"_f": lambda v, d=0.0: float(v) if v not in (None, "") else d}
    fn16 = next(n for n in tree16.body
                if isinstance(n, ast.FunctionDef) and n.name == "_ac_dc_from_power")
    exec(compile(ast.Module(body=[fn16], type_ignores=[]), "<acdc>", "exec"), ns16)
    acdc = ns16["_ac_dc_from_power"]
    assert acdc(11.0) == "AC", "11 kW deve essere AC"
    assert acdc(22.0) == "AC", "22 kW (3 fase 32 A) resta AC"
    assert acdc(110.0) == "DC", "110 kW deve essere DC"
    assert acdc(0, 50.0) == "DC", "senza picco usa la media"
    assert acdc(0, 0) is None, "potenza ignota -> None"
    src16 = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert '"charges_stats": cstats' in src16, "charges_stats non esposto nei dati"
    assert "power_max_kw" in src16, "picco di potenza non registrato nella sessione"
    ok("AC/DC dalla potenza + statistiche ricariche esposte")
except Exception as e:
    bad(f"AC/DC ricariche: {e}")

print("\n[17] Pannello: stato espansione, consumi/temperatura, descrizione ricarica")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    # lo storico mensile non deve riaprirsi da solo al re-render
    assert "_mesiOpen" in js, "storico mensile senza memoria di espansione (si riapre da solo)"
    assert 'details[data-mk]' in js, "manca il listener di stato sui <details> dello storico mensile"
    # grafico consumi vs temperatura
    assert 'id="tempchart"' in js and "_drawTempChart" in js, "manca il grafico consumi/temperatura"
    # descrizione ricarica manuale
    assert 'data-mc="descrizione"' in js, "manca il campo Descrizione nella ricarica manuale"
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert '"consumi_temp": consumi_temp' in src, "consumi_temp non esposto nei dati"
    assert 'descrizione: str = ""' in src, "add_manual_charge non accetta la descrizione"
    flow = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    assert 'vol.Optional("descrizione"' in flow, "schema servizio senza descrizione"
    ok("storico mensile stabile · tempchart · descrizione ricarica · consumi_temp")
except Exception as e:
    bad(f"pannello/storico: {e}")

print("\n[18] Risparmi: confronto termica/elettrica dai record")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    for chiave in ('savings["termica"] = {', 'savings["elettrica"] = {',
                   'savings["differenza"] =', 'savings["fv_eur"] ='):
        assert chiave in src, f"manca {chiave}"
    # i costi del periodo NON devono più usare i meter live
    assert 'costo_elet = _f(self.cost_meters' not in src, \
        "il risparmio per periodo usa ancora i meter live (restano a 0)"
    assert 'def _chg_cost(' in src, "manca _chg_cost: costo ricariche dai record"
    assert 'def _periodo(' in src, "manca _periodo: km con ripiego sui viaggi"
    # ricariche dichiarate prima dell'installazione
    assert 'CONF_PRE_KWH' in src and 'CONF_PRE_EUR' in src, "mancano i valori pre-installazione"
    assert 'ricariche_pre' in src, "il valore pre-installazione non è esposto separatamente"
    # i valori dichiarati devono entrare anche nei totali ufficiali (sensore Risparmio Totale)
    assert 'savings["elettrico_totale"] = round(ric_reg + pre_eur, 2)' in src, \
        "il valore dichiarato non entra nel totale ufficiale: Risparmi incoerenti"
    # base odometro all'installazione e confronto "da installazione"
    assert 'savings["da_installazione"]' in src, "manca il confronto da installazione"
    st = open(os.path.join(CC, "store.py"), encoding="utf-8").read()
    assert '"install"' in st and 'install' in st, "la base odometro non è persistita"
    sen = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert 'return savings' in sen, "il sensore risparmio non espone il dettaglio completo"
    ok("risparmi: termica/elettrica + differenza + FV in €, costi dai record")
except Exception as e:
    bad(f"risparmi: {e}")

print("\n[19] Peso sul database (recorder)")
try:
    sen = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert "_unrecorded_attributes" in sen, (
        "nessuna esclusione dal recorder: gli archivi grandi (fino a ~650 KB) "
        "finiscono nel database a ogni aggiornamento"
    )
    for chiave in ("trips", "days", "mesi", "consumi_temp", "items", "report"):
        assert f'"{chiave}"' in sen, f"{chiave} non escluso dal recorder"
    ok("attributi grandi esclusi dal recorder (restano solo per la UI)")
except Exception as e:
    bad(f"peso database: {e}")

print("\n[20] Automazioni: entita', date e schedulazioni")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # il trigger della fine ricarica deve usare il NOSTRO binary_sensor (sempre on/off)
    assert 'charging = f"binary_sensor.{n}_in_carica"' in src, \
        "il trigger fine ricarica usa l'entità sorgente (può essere testuale: non scatterebbe)"
    # niente condizione sulla data: scartava le ricariche notturne
    assert "state_attr('sensor.\" + n + \"_ultima_ricarica', 'data') == now()" not in src, \
        "la fine ricarica ha ancora la condizione sulla data (ricariche notturne perse)"
    # date gg-mm-aaaa nelle notifiche
    assert "%d-%m-%Y" in src, "le date nelle notifiche non sono gg-mm-aaaa"
    # schedulazioni persistite
    assert 'setdefault("schedule", {})[tipo]' in src, "le schedulazioni non vengono salvate"
    assert '"schedule": dict(self.store.data' in src, "le schedulazioni non sono esposte nei dati"
    sen = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert "class Programmazione(" in sen, "manca il sensore Programmazione"
    st = open(os.path.join(CC, "store.py"), encoding="utf-8").read()
    assert '"schedule"' in st, "lo store non persiste le schedulazioni"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'this._ov("wb_stop_switch")' in js, "il tasto stop wallbox usa ancora l'entità sbagliata"
    assert "_schTouched" in js and "_lowTouched" in js, \
        "i campi giorni verrebbero sovrascritti durante la scelta"
    ok("trigger on/off, date gg-mm-aaaa, schedulazioni persistite, stop wallbox corretto")
except Exception as e:
    bad(f"automazioni: {e}")

print("\n[21] Sperimentazione GSE (fasce orarie)")
try:
    from datetime import datetime as _dt21

    with open(os.path.join(CC, "coordinator.py"), encoding="utf-8") as fh:
        tree21 = ast.parse(fh.read())
    fn21 = next(n for n in ast.walk(tree21)
                if isinstance(n, ast.FunctionDef) and n.name == "_gse_limite_kw")
    ns21: dict = {}
    exec(compile(ast.Module(body=[fn21], type_ignores=[]), "<gse>", "exec"), ns21)

    class _Fake:
        gse_domenica = True
        gse_kw_max = 6.0
        gse_kw_ridotta = 3.0
        gse_start = "23:00"
        gse_end = "07:00"
        gse_holiday = ""
        hass = None

    f = ns21["_gse_limite_kw"].__get__(_Fake())
    assert f(_dt21(2026, 9, 20, 12, 0)) == 6.0, "domenica: deve essere piena potenza"   # domenica
    assert f(_dt21(2026, 9, 21, 23, 30)) == 6.0, "feriale in fascia: piena potenza"
    assert f(_dt21(2026, 9, 21, 6, 0)) == 6.0, "feriale dopo mezzanotte: piena potenza"
    assert f(_dt21(2026, 9, 21, 12, 0)) == 3.0, "feriale fuori fascia: potenza ridotta"
    assert f(_dt21(2026, 9, 21, 22, 59)) == 3.0, "un minuto prima della fascia: ridotta"
    src21 = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert 'self._switch_on("gse")' in src21, "lo switch GSE non è controllato"
    assert "class Programmazione(" in open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    ok("GSE: domenica 24h, fascia 23–07 piena, fuori fascia ridotta")
except Exception as e:
    bad(f"GSE: {e}")

print("\n[22] Wallbox, stima e scadenze")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # l'automazione 'batteria bassa' non va più creata e va rimossa sempre
    assert "def _legacy(" in src and '"_batteria_bassa"' in src, \
        "l'automazione 'batteria bassa' non viene rimossa"
    # la stima deve usare il SoC della carica programmata quando attiva
    assert '_sc_prog = (self.store.data.get("schedule"' in src, \
        "la stima ricarica ignora il SoC dell'automazione (due valori diversi)"
    # tagliando: niente doppione km + consegna
    assert 's["nome"] != "Tagliando"' in src, "tagliando duplicato (km + consegna)"
    # stop carica: usa lo stop dedicato e rispetta il SoC obiettivo anche in modalità orario
    assert "self.wb_stop_switch" in src, "lo stop carica non usa l'entità di stop dedicata"
    assert "target_ent = ent if avvia else" in src, "il fermo carica ripiega sull'avvio"
    assert "battery >= stop_target" in src, "in modalità orario il SoC obiettivo viene ignorato"
    # una sola notifica di fine carica (l'automazione), con la posizione
    assert 'Notifica fine ricarica nativa rimossa' not in src
    assert '"zona": self._zone_label(' in src, "la ricarica non salva la posizione"
    assert "finished.get('soc_start')" not in src, \
        "la notifica di fine carica è ancora inviata due volte (nativa + automazione)"
    assert "'zona') or '—'" in src, "la notifica di fine carica non include la posizione"
    # programmazione: l'orario mostrato in Panoramica viene dalla programmazione salvata
    assert "_pg.attributes.schedule.ricarica" in open(
        os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read(), \
        "Panoramica: 'Carica programmata' non legge l'orario dell'automazione"
    # FONTE UNICA del prezzo carburante (prima: coordinator da config, pannello da localStorage)
    assert '_setting_num("fuel_price"' in src, "il prezzo carburante non usa il number dell'integrazione"
    num = open(os.path.join(CC, "number.py"), encoding="utf-8").read()
    assert '("fuel_price"' in num, "manca il number Prezzo Carburante"
    js2 = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'this._num(this._nid("prezzo_carburante"))' in js2, \
        "il pannello non legge il prezzo carburante dall'entità (usa ancora localStorage)"
    assert 'localStorage.getItem("rec_diesel")' not in js2.split("_dieselPrice", 1)[0], \
        "il pannello ha ancora il vecchio prezzo diesel come fonte primaria"
    # il sensore Programmazione deve leggere lo store (dati sempre freschi)
    sen2 = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert 'coordinator.store.data.get("schedule")' in sen2, \
        "Programmazione legge dati vecchi: il form si resetta dopo il salvataggio"
    # gomme: il valore impostato è l'ULTIMO CAMBIO, l'obiettivo si calcola aggiungendo l'intervallo
    assert "last_change=" in src and "kmv = _f(kmv) + interval_km" in src, \
        "gomme: la scadenza non somma l'intervallo all'ultimo cambio"
    assert '_due("Cambio gomme", "gomme", self.tyre_interval, last_change=True)' in src, \
        "il calcolo gomme non è marcato come 'ultimo cambio'"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert "_findState(" in js, "wallbox: corrente/tensione/temperatura senza ricerca per nome"
    assert 'live.textContent = `${S._fmt(amps, 0)} A`' in js, "lo slider ampere non mostra il valore"
    assert "return x * 1000;" in js, "il grafico wallbox non converte kW → W (resta invisibile)"
    assert "max: 7000" not in js, "il grafico wallbox ha ancora il massimo fisso"
    assert "#22c55e,#16a34a" in js and "#ef4444,#b91c1c" in js, \
        "i tasti Avvia/Ferma wallbox non sono verde/rosso grandi"
    ok("batteria bassa rimossa, stima col SoC programmato, tagliando unico, wallbox a posto")
except Exception as e:
    bad(f"wallbox/stima: {e}")

print("\n[23] Profili di installazione (base / pro / enterprise)")
try:
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert "async def async_step_user" in flow and "async def async_step_settings" in flow, \
        "manca il passo profilo / la schermata unica di configurazione"
    # la schermata unica deve contenere TUTTE le sezioni (auto + wallbox + impostazioni)
    assert "**_car_schema({}).schema" in flow and "**_settings_schema({}).schema" in flow, \
        "la schermata unica non unisce auto + impostazioni"
    assert "PROFILE_BASE" in flow and "PROFILE_ENTERPRISE" in flow, "profili non usati nel wizard"
    assert 'if profile != PROFILE_BASE:' in flow, "la sezione GSE non è legata al profilo"
    assert 'if profile == PROFILE_ENTERPRISE:' in flow, "la sezione fotovoltaico non è solo enterprise"
    assert 'user_input[CONF_WALLBOX_ENABLED] = prof != PROFILE_BASE' in flow, \
        "il profilo base non disattiva la wallbox"
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    assert '"wallbox": bool(opts_wb)' in dash and '"profile": opts_profile' in dash, \
        "la card non riceve profilo/wallbox: il pannello non può nascondere la pagina"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert "_navItems()" in js and "_pages()" in js, "il pannello non filtra le pagine"
    assert 'id === "p11"' in js, "la pagina Wallbox non è nascosta col profilo base"
    # scadenze: km mancanti (gomme) invece dei soli giorni + mappa alta come il grafico
    assert "haKm" in js, "le scadenze non mostrano i km mancanti (cambio gomme)"
    assert "grid-auto-rows:330px" in js, "la mappa non ha la stessa altezza del grafico a fianco"
    tr = json.load(open(os.path.join(CC, "strings.json"), encoding="utf-8"))
    assert "car" in tr["config"]["step"] and "user" in tr["config"]["step"], \
        "traduzioni: mancano gli step car/user"
    assert "profile" in tr.get("selector", {}), "traduzioni: manca selector.profile"
    ok("profili base/pro/enterprise: wizard, sezioni, pagina Wallbox e traduzioni")
except Exception as e:
    bad(f"profili: {e}")

print("\n[24] Bilanciamento casa (consumo contatore)")
try:
    cst = open(os.path.join(CC, "const.py"), encoding="utf-8").read()
    for k in ("CONF_HOME_POWER_SENSOR", "CONF_HOME_METER_KW",
              "CONF_HOME_MAX_AMPS", "CONF_HOME_REDUCE_AMPS", "HOME_METER_OPTIONS"):
        assert k in cst, f"const mancante: {k}"
    sw = open(os.path.join(CC, "switch.py"), encoding="utf-8").read()
    assert '"home_balance"' in sw and "Bilanciamento Casa" in sw, "switch bilanciamento casa assente"
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "async def _home_balance" in src, "manca _home_balance"
    assert "self._switch_on(\"home_balance\")" in src, "lo switch casa non è controllato"
    assert "await self._home_balance(wb_state)" in src, "_home_balance non è chiamato nel ciclo"
    assert "self.home_meter_kw * 1000.0" in src and "hi * 0.8" in src, \
        "soglie non derivate dal contatore (alta = contatore, bassa = 80%)"
    assert ">= 600" in src and ">= 900" in src, "isteresi 10 min / 15 min mancante"
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert "CONF_HOME_POWER_SENSOR" in flow and '"home"' in flow, \
        "la sezione Bilanciamento casa non è nel config flow"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'data-sw="sw_home"' in js, "switch casa assente nel pannello"
    assert 'case "sw_home": return S._swid("bilanciamento_casa")' in js, \
        "il pannello non mappa lo switch casa"
    assert 'data-wb="home_w"' in js and 'data-wb="home_hi"' in js, \
        "il pannello non mostra consumo/soglia casa"
    for fn in ("strings.json", "translations/it.json", "translations/en.json", "translations/fr.json"):
        t = json.load(open(os.path.join(CC, fn), encoding="utf-8"))
        secs = t["config"]["step"]["wallbox"]["sections"]
        assert "home" in secs and "home_power_sensor" in secs["home"]["data"], \
            f"{fn}: manca la sezione Bilanciamento casa"
    ok("bilanciamento casa: switch, soglie da contatore, isteresi, pannello e traduzioni")
except Exception as e:
    bad(f"bilanciamento casa: {e}")

print("\n[25] Fix 1.0.24.1: orari automazione, toggle, filtri, mappa")
try:
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert "vol.Optional(CONF_CHARGE_START_TIME" not in flow \
        and "vol.Optional(CONF_CHARGE_STOP_TIME" not in flow, \
        "gli orari della carica programmata non vanno più chiesti nel wizard"
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert '_sc_prog.get("inizio")' in src and '_sc_prog.get("fine")' in src, \
        "lo scheduler nativo non usa gli orari dell'automazione salvata"
    assert "prev_state" in src and "prev_auto" in src, \
        "le automazioni non conservano lo stato on/off al reload"
    sel = open(os.path.join(CC, "select.py"), encoding="utf-8").read()
    assert '"filtro_mese", MESI, "Tutti"' in sel, \
        "il filtro mese deve partire da Tutti: e' il periodo a dare la finestra"
    assert 'if num_mese:\n            start = ""' in src, \
        "il mese scelto non sostituisce la finestra: un mese non corrente resta vuoto"
    assert "self._filtri_sig()" in src and "def _filtri_sig" in src, \
        "i filtri ricariche non entrano nella firma dell'early-exit (lista sempre vecchia)"
    assert 'self._key != "filtro_mese"' in sel, "il filtro mese non deve ripristinare il vecchio valore"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'data-sw="sw_bal"' in js, "il bilanciamento solare non ha lo switch on/off"
    assert "wb_bal_toggle" not in js, "resta il vecchio pulsante bilanciamento solare"
    assert "if (!box.clientHeight)" in js, "la mappa non attende l'altezza del riquadro"
    # BUG noto: il loop della percorrenza selezionava TUTTI i [data-per], svuotando le
    # tile di Ricariche (che usano data-per per il filtro) -> valori sempre "—".
    assert '[data-per*="|"]' in js, "il loop percorrenza non è ristretto alle celle 'periodo|chiave'"
    assert 'querySelectorAll("[data-per]")' not in js, \
        "il loop percorrenza tocca di nuovo le tile di Ricariche (data-per)"
    assert 'data-per="Settimana"' in js and 'data-per="Mese"' in js and 'data-per="Anno"' in js, \
        "le tile di Ricariche non hanno più il filtro data-per"
    assert "prevKey" in js and 'k === prevKey ? "" : "open"' in js, \
        "il mese precedente dell'albero viaggi non resta chiuso di default"
    assert "_vs_diesel" not in js, \
        "il pannello punta a '_vs_diesel' fisso: con un carburante diverso i risparmi restano '-'"
    # risparmio: km dall'attivazione + contatori wallbox normalizzati a kWh
    assert "km_tot = odometer - _base0" in src, \
        "il costo termico usa l'odometro intero, non i km dall'attivazione"
    assert "def _num_kwh" in src \
        and "return _num_kwh(self.hass, self.opts.get(CONF_WB_TOTAL_ENERGY))" in src, \
        "i contatori wallbox non vengono normalizzati a kWh (Wh -> valori 1000x)"
    assert "S._kwhE(" in js, "il pannello wallbox non converte Wh -> kWh"
    assert 'S._rispNum("totale")' in js and 'S._sensorByPrefix("risparmio_totale_vs")' in js, \
        "i risparmi non cercano il sensore per prefisso (nome carburante configurabile)"
    ok("fix 1.0.24.1: orari automazione, stato toggle, filtro mese, switch solare, mappa")
except Exception as e:
    bad(f"fix 1.0.24.1: {e}")

print("\n[26] Fix 1.0.24.2: SOH, persistenza orario, Base senza wallbox/schedule")
try:
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    se = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert "delta_pct >= 15" in co and "min(soh, 100.0)" in co, \
        "la stima SOH non richiede una ricarica significativa o non è limitata a 100%"
    assert "min(float(v or 0.0), 100.0)" in se, "il sensore SOH non è limitato a 100%"
    assert "async def async_sync_schedule_from_automation" in co, \
        "manca il recupero dell'orario carica dall'automazione"
    ini = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    assert "async_sync_schedule_from_automation()" in ini, \
        "l'orario carica non viene recuperato all'avvio"
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert 'vol.Required("schedule")' not in flow, \
        "la sezione 'Carica programmata' non è stata rimossa dalla configurazione"
    assert "if profile != PROFILE_BASE:\n        schema[vol.Required(\"wallbox\")]" in flow, \
        "la sezione Wallbox non è legata al profilo (Base non deve averla)"
    # il Target di carica è ora in Comandi Renault
    assert 'vol.Required("commands")' in flow and "CONF_CHARGE_TARGET_NUMBER" in flow, \
        "il Target di carica non è stato spostato nei Comandi Renault"
    ok("fix 1.0.24.2: SOH≤100%, orario persistente, Base senza wallbox/schedule")
except Exception as e:
    bad(f"fix 1.0.24.2: {e}")

print("\n[27] Fix 1.0.24.3: stato automazioni, batteria bassa duplicata, ritocchi UI")
try:
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "prev_auto: dict[str, str]" in co and 'async_all("automation")' in co, \
        "il reload non ripristina lo stato di TUTTE le automazioni"
    assert '" _batteria_bassa" ' not in co and '"_batteria_bassa_" in aid' in co, \
        "le automazioni 'batteria bassa fuori casa' non vengono rimosse"
    assert "async def async_cleanup_automations" in co, "manca la pulizia delle automazioni legacy"
    ini = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    assert "async_cleanup_automations()" in ini, "la pulizia automazioni non è chiamata all'avvio"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert js.count('data-sw="sw_low"') == 1, "c'è ancora il doppio interruttore Avviso batteria bassa"
    assert "hours_to_show: 48" in js, "la mappa non ha più la traccia 48h"
    assert 'data-sv="prezzo"]' in js and "_fmt(a.prezzo_termico, 2)" in js, \
        "il prezzo carburante non è a 2 decimali"
    ok("fix 1.0.24.3: stato automazioni, batteria bassa unica, UI")
except Exception as e:
    bad(f"fix 1.0.24.3: {e}")

print("\n[28] Fix 1.0.24.4: logo nella sidebar")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert '<div class="logo">' in js, "manca la sidebar"
    assert '<div class="ph">🚗</div>' not in js.split('<div class="logo">')[1][:400], \
        "la sidebar usa ancora la macchinina 🚗"
    assert 'stroke="currentColor"' in js and '#FFCB00' in js, \
        "il logo Renault EV Center non è nella sidebar"
    ok("fix 1.0.24.4: logo Renault EV Center nella sidebar")
except Exception as e:
    bad(f"fix 1.0.24.4: {e}")

print("\n[29] Consumi dal SoC reale (non dai kWh dei viaggi)")
try:
    se = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    i = se.find("class PercPer100km")
    body = se[i:se.find("\nclass ", i + 10)]
    assert "eff_kwh_100km" in body and "_eff_capacity()" in body, \
        "il %/100km non è coerente col kWh/100km (consumo ÷ capacità)"
    te = open(os.path.join(CC, "trip_engine.py"), encoding="utf-8").read()
    assert te.find("if batt_delta > 0:") < te.find("elif eff_live_kwh_100km"), \
        "il kWh dei viaggi non dà priorità al SoC"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'S._sid("batteria_scaricata_oggi")' in js, \
        "la % consumata oggi non usa il SoC reale"
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "def _eff_capacity" in co and 'soh_official' in co[co.find("def _eff_capacity"):co.find("def _eff_capacity") + 400], \
        "manca la capacità effettiva (nominale × SOH)"
    assert "self.trip.capacity_kwh = self._eff_capacity()" in co, \
        "i viaggi non usano la capacità effettiva (SOH)"
    assert "pct / 100.0 * self._eff_capacity()" in co, \
        "i kWh per periodo non usano la capacità effettiva (SOH)"
    ok("consumi dal SoC reale con capacità effettiva (SOH)")
except Exception as e:
    bad(f"consumi dal SoC: {e}")

print("\n[30] % caricata oggi + SoC della programmazione")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'S._num(S._sid("batteria_caricata_oggi")' in js, \
        "la % caricata oggi non usa il sensore giusto"
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    i = co.find("async def async_sync_schedule_from_automation")
    body = co[i:co.find("async def ", i + 10)]
    assert "soc = int(float(val))" in body, \
        "il sync della programmazione non recupera il SoC dall'automazione"
    assert "def _read_temp" in co and 'weather.forecast_casa' in co, \
        "manca il ripiego temperatura su weather"
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert 'domain=["sensor", "weather"]' in flow, \
        "il selettore Temperatura esterna non accetta entità weather"
    ok("% caricata oggi, SoC programmazione e temperatura (weather) recuperati")
except Exception as e:
    bad(f"% caricata/SoC: {e}")

print("\n[31] Pagina Wallbox ridisegnata (1.0.26)")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    i = js.find("p11:")
    body = js[i:js.find("`,\n};", i)]
    assert "/local/renault-ev-center/wallbox.png" in body, "manca l'immagine wallbox nello Stato"
    assert body.find("Stato wallbox") < body.find("Sessione corrente") < body.find("Stima ricarica"), \
        "Stato / Sessione / Stima non sono nell'ordine giusto"
    assert "grid g3" in body, "i bilanciamenti o la riga Stato/Sessione/Stima non sono a 3 colonne"
    for k in ("sw_home", "sw_gse", "sw_bal"):
        assert f'data-sw="{k}"' in body, f"manca lo switch {k} nella pagina Wallbox"
    assert body.count('id="wb_amp"') == 1, "la corrente di carica non è unica/dentro Sessione"
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    assert 'wallbox.png' in dash, "l'immagine wallbox non viene copiata in /local"
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "_programma_promemoria" in co and "_promemoria_collegamento" in co, \
        "l'automazione Promemoria collegamento non viene rimossa"
    assert "_legacy(d)" in co and 'entry.get("alias")' in co, \
        "la rimozione legacy non controlla anche l'alias"
    assert "def save_auto_states" in co and "async def async_restore_auto_states" in co, \
        "lo stato on/off delle automazioni non persiste tra riavvii"
    assert "async_restore_auto_states()" in co and "if self._auto_restored:" in co, \
        "lo stato automazioni non viene imposto a ogni ciclo"
    assert "async def service_set_auto_state" in co, "manca set_auto_state (salva+applica la scelta)"
    assert '_register("set_auto_state"' in open(os.path.join(CC, "__init__.py"), encoding="utf-8").read(), \
        "il servizio set_auto_state non è registrato"
    js0 = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert "Temperatura esterna (°C)" in js0 and "kWh/100km" in js0, \
        "il grafico consumi vs temperatura non è lo scatter SVG nativo (x = °C)"
    ok("pagina Wallbox ridisegnata + automazioni legacy/stato persistente")
except Exception as e:
    bad(f"pagina Wallbox: {e}")

print("\n[32] Nessuna collisione globale (CSS.escape)")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert "\nconst CSS = " not in js and "\nconst CSS=" not in js, \
        "il pannello ombreggia window.CSS (rompe CSS.escape di altre card)"
    assert "const REC_CSS = " in js and "${REC_CSS}" in js, "REC_CSS non definito/usato"
    ok("nessuna collisione: window.CSS intatto")
except Exception as e:
    bad(f"collisione CSS: {e}")

print("\n[33] Multi-auto: sessione solo se QUESTA auto è collegata")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'S._chargeOn() || S._plugOn()' in js and "autoColl" in js, \
        "la sessione wallbox non è vincolata all'auto collegata"
    assert 's.state !== "unavailable"' in js, "le automazioni legacy (unavailable) restano in lista"
    assert 'graph_span: "48h"' in js, "il grafico wallbox non è a 48h"
    assert 'data-sw="sw_night"' in js and 'case "sw_night"' in js, \
        "manca lo switch Batteria solo senza sole nel pannello"
    sw = open(os.path.join(CC, "switch.py"), encoding="utf-8").read()
    assert '"battery_night_only"' in sw, "manca lo switch batteria-solo-senza-sole"
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert '_switch_on("battery_night_only")' in co, "il bilanciamento ignora lo switch batteria-notte"
    assert "_last_pos_loc" in co and '"pos_history"' in co, \
        "la cronologia posizione non viene registrata"
    assert "_drawPosHistory" in js and 'data-c="pos-history"' in js, \
        "manca la card Cronologia posizione nel pannello"
    ok("multi-auto + grafico 48h + switch Batteria solo senza sole + cronologia posizione")
except Exception as e:
    bad(f"multi-auto: {e}")

print("\n[35] Form schedulazioni: switch coerente con lo store")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'onEl.checked = !!(v && v.attivo)' in js, \
        "lo switch 'Attivo' non viene imposto dallo store (resta il checked del markup)"
    assert 'data-schon="clima" checked' not in js and 'data-schon="ricarica" checked' not in js, \
        "il markup ha ancora checked di default sugli switch schedulazione"
    ok("form schedulazioni: switch dallo store, no checked di default")
except Exception as e:
    bad(f"form schedulazioni: {e}")

print("\n[36] Pagina Extra: 2 grafici affiancati (scatter + barre)")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'id="tempbars"' in js and "_drawTempBars" in js, "manca il grafico a barre per fascia"
    i = js.find("Consumi vs temperatura")
    body = js[max(0, i - 400):i + 900]
    assert "grid g2" in body, "i 2 grafici non sono affiancati"
    assert "min-height:160px" in body, "il grafico scatter non è ridotto"
    ok("pagina Extra: scatter + barre affiancati con SVG ridotto")
except Exception as e:
    bad(f"pagina Extra: {e}")

print("\n[37] Pagina Extra: 8 grafici")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    for fn in ("_drawTrendMese", "_drawEffZona", "_drawDrainWeek", "_drawCostMese",
               "_drawPrezzoMese", "_drawRisparmio", "_drawOrari", "_drawRange"):
        assert f"  {fn}(root)" in js, f"manca {fn}"
    for c in ("trend_mese", "eff_zona", "drain_week", "cost_mese",
              "prezzo_mese", "risp_cmp", "orari", "range_cmp"):
        assert f'data-c="{c}"' in js, f"manca il contenitore {c}"
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert '"drain": round(_vamp_oggi, 1)' in co, \
        "il drain giornaliero non è salvato nello storico"
    ok("8 grafici pagina Extra + drain nello storico")
except Exception as e:
    bad(f"grafici Extra: {e}")

print("\n[34] Config flow: default validi (contatore, data acquisto)")
try:
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert "def _meter_opt" in flow and "default=_meter_opt(" in flow, \
        "il contatore ha un default non valido (es. '6.0' invece di '6')"
    assert "def _sugg_date" in flow and "**_sugg_date(" in flow, \
        "la data acquisto usa un suggested_value vuoto (errore di parsing)"
    # il default non deve produrre '.0'
    import typing as _ty
    import logging as _lg
    from datetime import datetime as _dt
    ns: dict = {"Any": _ty.Any, "datetime": _dt, "_LOGGER": _lg.getLogger(__name__)}
    src = flow[flow.find("def _meter_opt"):flow.find("def _car_schema")]
    exec(src, ns)  # noqa: S102
    assert ns["_meter_opt"](6.0) == "6" and ns["_meter_opt"](4.5) == "4.5", "_meter_opt errato"
    assert ns["_sugg_date"]("") == {} and ns["_sugg_date"]("2026-01-01"), "_sugg_date errato"
    assert ns["_norm_date"]("15/03/2027") == "2027-03-15", "_norm_date non normalizza"
    assert ns["_norm_date"]("1789638036") == "", "_norm_date accetta un numero come data"
    ok("config flow: contatore e data acquisto con default validi")
except Exception as e:
    bad(f"config flow default: {e}")

print("\n[35] Refresh forzato auto (posizione/odometro dal cloud)")
try:
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "async def service_refresh_car" in co and '"homeassistant", "update_entity"' in co, \
        "manca il refresh forzato delle entità auto"
    ini = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    assert 'handle_refresh_car' in ini and '_register("refresh_car"' in ini, \
        "il servizio refresh_car non è registrato"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert 'data-cmd="refresh_car"' in js and 'case "refresh_car"' in js, \
        "manca il tasto Aggiorna auto nel pannello"
    assert "_refresh_auto" in co and '"action": "renault_ev_center.refresh_car"' in co, \
        "manca l'automazione periodica Aggiorna posizione auto"
    ok("refresh forzato auto: servizio + tasto + automazione periodica")
except Exception as e:
    bad(f"refresh auto: {e}")

print("\n[38] Range: dichiarato = WLTP casa madre, reale = media viaggi")
try:
    se = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert "WLTP_RANGES" in se and "def wltp_km" in se, "manca la tabella WLTP"
    for m in ("Megane E-Tech", "New Megane E-Tech", "Scenic E-Tech", "Renault 5",
              "Renault 4", "Zoe", "Twingo E-Tech", "Alpine A290"):
        assert f'"{m}"' in se, f"tabella WLTP senza {m}"
    assert '"wltp_km": wltp_km(' in se, "StatisticheViaggi non espone wltp_km"
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    body = js[js.find("  _drawRange(root)"):js.find("  _drawPrezzoMese(root)")]
    assert '["wltp_km", "wltp"]' in body, "il dichiarato non usa il WLTP"
    assert '["efficienza_media", "kwh_per_100km"]' in body, \
        "il reale non usa la media di tutti i viaggi"
    assert "_num(this._sid(\"kwh_per_100km\"))" in body, "manca il fallback sensore live"
    assert "display:flex" in body and "Dichiarato · WLTP" in body, \
        "il box range non è affiancato (media a sinistra, dichiarato a destra)"
    assert body.find("Reale · media") < body.find("Dichiarato · WLTP"), \
        "ordine errato: prima Reale (sinistra) poi Dichiarato (destra)"
    ok("range: WLTP 100% a destra + reale da media a sinistra")
except Exception as e:
    bad(f"range WLTP: {e}")

print("\n[39] Ricariche: controllo spina + wallbox di un'altra auto")
try:
    cn = open(os.path.join(CC, "const.py"), encoding="utf-8").read()
    assert "PLUG_CONNECTED_VALUES" in cn, "manca PLUG_CONNECTED_VALUES"
    co = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "def _plug_connected" in co, "manca il controllo della spina"
    assert "plug_ours = self._plug_connected() is not False" in co, \
        "l'energia wallbox non viene vincolata alla nostra auto"
    # i contatori/la spina devono vincolare TUTTI e 3 i punti: meter, costo, sessione
    assert "allow=wb_enabled and plug_ours and wb_state" in co, \
        "i meter wallbox contano anche con spina scollegata"
    assert "if charging_wb and wb_delta > 0 and plug_ours:" in co, \
        "il costo della wallbox viene contato anche per un'altra auto"
    assert '"wb_accum": 0.0' in co and '"plug_ok": self._plug_connected()' in co, \
        "la sessione non registra delta passo-passo e stato spina"
    assert 'if s.get("plug_ok") is False:' in co and "_charge_energy(\n            measured, accum" in co, \
        "_finalize_charge non scarta la wallbox con spina scollegata"
    assert 'accum = max(_f(s.get("kwh_accum")), _f(s.get("wb_accum")))' in co, \
        "manca il delta passo-passo tra le sorgenti di energia"
    ok("ricariche: spina verificata, wallbox altrui non conteggiata, delta passo-passo")
except Exception as e:
    bad(f"controllo spina wallbox: {e}")

print("\n[40] Pagina Extra: range nel box Top&Stop, drain+costo+prezzo su una riga g3")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    tpl = js[js.find("  p8: `"):js.find("  p9: `")]
    assert tpl, "template pagina Extra (p8) non trovato"
    # range accorpato dentro Top & Stop, niente card dedicata
    assert "Top &amp; Stop" in tpl and 'data-c="range_cmp"' in tpl, \
        "manca range_cmp nel template Extra"
    assert tpl.find("Top &amp; Stop") < tpl.find('data-c="range_cmp"'), \
        "range_cmp non è dentro il box Top & Stop"
    assert '<h3>🧭 Range reale vs dichiarato</h3>' not in tpl, \
        "la card autonoma del range non è stata rimossa"
    assert tpl.count('data-c="range_cmp"') == 1, "range_cmp duplicato"
    # drain + costo ricarica + prezzo medio: tre card, stessa riga g3
    h_drain = tpl.find('_t("h3_vampire_drain_7_gg"')
    h_cost = tpl.find('_t("h3_costo_ricarica_mese"')
    h_prez = tpl.find('_t("h3_prezzo_medio_kwh"')
    assert h_drain >= 0 and h_cost >= 0 and h_prez >= 0, \
        "manca una delle tre card (drain / costo / prezzo)"
    gi = tpl.rfind('class="grid g3"', 0, h_drain)
    assert gi >= 0, "la riga drain+costo+prezzo non usa grid g3"
    assert gi < h_drain < h_cost < h_prez, "le tre card non sono nella stessa riga g3"
    assert 'class="grid g2"' not in tpl[gi:h_prez], \
        "c'è ancora una grid g2 dentro la riga drain/costo/prezzo"
    assert tpl.rfind('<div class="card"', gi, h_cost) != tpl.rfind('<div class="card"', gi, h_prez), \
        "costo e prezzo devono restare due card separate"
    assert tpl.count('data-c="cost_mese"') == 1 and tpl.count('data-c="prezzo_mese"') == 1, \
        "cost_mese/prezzo_mese duplicati"
    # chiavi I18N: un nome-chiave NON quotato deve essere un identificatore JS valido.
    # Una chiave con "×"/spazi senza virgolette = SyntaxError che rompe tutto il pannello.
    _i = js.find("const I18N = {")
    _j = js.find("\n};", _i)
    assert _i >= 0 and _j > _i, "blocco I18N non trovato"
    for _m in re.finditer(r"^    ([^\s:]+): ", js[_i:_j], re.M):
        _k = _m.group(1)
        if _k.startswith('"') and _k.endswith('"'):
            continue
        assert all(c.isalnum() or c == "_" for c in _k), \
            "chiave I18N non quotata non valida in JS: %s" % _k
    # README: zona casa fortemente consigliata + valori che servono km
    md = open(os.path.join(BASE, "README.md"), encoding="utf-8").read()
    assert "Fortemente consigliato" in md and "zona Casa" in md, \
        "manca nel README l'avviso sulla zona Casa"
    assert "qualche decina di km" in md, \
        "manca nel README l'avviso sui valori che servono dopo aver guidato"
    # README trilingue: la sezione EN deve coprire tutto l'IT, la FR tutto l'IT
    i_en = md.find("# \U0001F1EC\U0001F1E7 English")
    i_fr = md.find("# \U0001F1EB\U0001F1F7 Français")
    assert i_en > 0 and i_fr > i_en, "sezioni EN/FR mancanti nel README"
    en = md[i_en:i_fr]
    fr = md[i_fr:]
    for s in ("Strongly recommended: at least the Home zone",
              "few tens of km",
              "### Requirements", "### Setup", "### What it creates",
              "### Included dashboards", "### Services", "### FAQ",
              "create_dashboard", "add_manual_charge"):
        assert s in en, f"sezione inglese incompleta: manca {s!r}"
    for s in ("Fortement recommandé : au moins la zone Maison",
              "quelques dizaines de km",
              "## 📈 Ce que ça crée", "## 🎛️ Tableaux de bord inclus",
              "## 🛠️ Services", "## ❓ FAQ",
              "create_dashboard", "add_manual_charge"):
        assert s in fr, f"sezione francese incompleta: manca {s!r}"
    # stessi avvisi nelle guide di installazione (IT/EN/FR)
    for doc, zona, km in (
        ("docs/INSTALLAZIONE.md", "zona Casa", "qualche decina di km"),
        ("docs/INSTALLATION.md", "Home zone", "few tens of km"),
        ("docs/INSTALLATION_FR.md", "zone Maison", "quelques dizaines de km"),
    ):
        d = open(os.path.join(BASE, doc), encoding="utf-8").read()
        assert zona in d and km in d, f"manca l'avviso zona/km in {doc}"
    ok("Extra: 3 card su riga g3, README trilingue completo")
except Exception as e:
    bad(f"layout Extra/README: {e}")

print("\n[41] Nome auto: dashboard e piattaforme devono usare la stessa sorgente")
try:
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    init = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    # helper: stessa risoluzione di sensor.py (entry.data → entry.title)
    i = dash.find("def entry_name(")
    assert i >= 0, "manca entry_name() in dashboard.py"
    helper = dash[i:i + 600]
    assert 'entry.data.get("name")' in helper and "entry.title" in helper, \
        "entry_name() non risolve più data → title"
    # la dashboard non deve più usare un default fisso diverso
    assert "opts.get(CONF_NAME" not in init, \
        "__init__.py usa ancora opts.get(CONF_NAME) con default fisso"
    # id/alias/condizioni delle automazioni: stesso prefisso dei sensori, altrimenti
    # la condizione del riepilogo giornaliero punta a sensor.<altro>_km_giornalieri
    # inesistente e la notifica non parte MAI
    coord = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "opts.get(CONF_NAME" not in coord, \
        "coordinator.py usa ancora opts.get(CONF_NAME) con default fisso"
    assert coord.count("slugify(entry_name(self.entry))") >= 4, \
        "automazioni/schedule del coordinatore non usano entry_name()"
    assert init.count("entry_name(entry") >= 2 and "entry_name(coord.entry)" in init, \
        "entry_name() non usato in tutte le chiamate a async_setup_dashboard"
    # le 9 piattaforme leggono entry.data → entry.title (testa comune)
    for pf in ("sensor", "binary_sensor", "button", "climate", "device_tracker",
               "number", "select", "switch", "time"):
        src = open(os.path.join(CC, f"{pf}.py"), encoding="utf-8").read()
        assert 'entry.data.get("name") or entry.title' in src, \
            f"{pf}.py non usa più data → title"
    # fix: entità scelte nel wizard forwardate al pannello via overrides
    i = dash.find("_ov = {")
    ov = dash[i:i + 900]
    for k in ("battery", "range", "odometer", "charging"):
        assert f'"{k}": opts.get(' in ov, f'manca override {k} nel pannello'
    ok("entry_name() unico · overrides batteria/range/odometro/carica inoltrati")
except Exception as e:
    bad(f"nome auto/overrides: {e}")

print("\n[42] Capacità da modello · no entry duplicate · niente import YAML legacy")
try:
    const = open(os.path.join(CC, "const.py"), encoding="utf-8").read()
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    # A) default capacità dal modello (R5/R4/Zoe/Twingo/A290 non hanno 60 kWh)
    assert "MODEL_CAPACITY" in const, "manca MODEL_CAPACITY in const.py"
    for model, cap in (("Renault 5", "52.0"), ("Renault 4", "52.0"),
                       ("Twingo E-Tech", "27.5"), ("Alpine A290", "52.0")):
        assert f'"{model}": {cap}' in const, f"MANCA {model} -> {cap} kWh"
    assert "def _capacity_for_model(" in flow, "manca _capacity_for_model()"
    assert flow.count("_capacity_for_model(") >= 3, \
        "_capacity_for_model() non chiamato in wizard e options"
    assert "MODEL_CAPACITY.get(str(defaults.get(CONF_MODEL)" in flow, \
        "lo schema non precompila la capacità dal modello"
    # C) unique_id sullo slug (non .lower() grezzo) + pre-check sulle entry esistenti
    assert "def _slug_name(" in flow, "manca _slug_name()"
    assert 'f"{DOMAIN}_{nuovo}"' in flow, "il unique_id non usa lo slug"
    assert "async_entries(DOMAIN)" in flow and 'reason="already_configured"' in flow, \
        "manca il rifiuto delle entry con stesso prefisso"
    # B) i doc non devono più invitare a importare i YAML legacy
    for doc in ("docs/INSTALLATION.md", "docs/INSTALLATION_FR.md", "docs/INSTALLAZIONE.md"):
        d = open(os.path.join(BASE, doc), encoding="utf-8").read().lower()
        assert "import the yaml files" not in d and "importez les yaml" not in d \
            and "incolla." not in d, f"{doc} invita ancora a importare dashboards/"
        assert "create_dashboard" in d, f"{doc} non indica più il servizio create_dashboard"
        assert "legacy" in d or "obsol" in d, f"{doc} non avverte che dashboards/ è legacy"
    ok("capacità da modello · no entry duplicate · YAML legacy deprecati")
except Exception as e:
    bad(f"modello/entry/doc: {e}")

print("\n[43] Stop carica mappata � SOH ufficiale � prezzo kWh � dashboard orfane")
try:
    panel = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    # A) i button sono SEMPRE "unknown" in HA: il lookup dei comandi deve ignorare lo stato
    assert "_cmdEnt(...cands) {" in panel, "manca _cmdEnt() (lookup senza filtro sullo stato)"
    for call in ('_cmdEnt(this._ov("wb_stop_switch"))',
                 '_cmdEnt(this._ov("wb_charge_switch"))',
                 '_cmdEnt(this._ov("start_charge"))'):
        assert call in panel, f"comando senza _cmdEnt: {call}"
    assert "_ent(this._ov(" not in panel, "_ent() collide con il metodo KPI _ent(k)"
    # B) le override non devono cortocircuitare i fallback (entita' mappata sparita = "-")
    assert 'case "batt": return S._num(S._ov("battery"), S._car(' in panel, \
        "l'override battery cortocircuita ancora i fallback"
    assert 'case "charging": return S._st(S._ov("charging"), S._bid(' in panel, \
        "l'override charging cortocircuita ancora i fallback"
    # C) capacita' stimata: SOH UFFICIALE della concessionaria prima di quello stimato
    assert 'S._num(S._nid("soh_ufficiale"), S._sid("soh_stimato")' in panel, \
        "cap_stim ignora ancora il SOH ufficiale"
    # D) prezzo medio kwh: 2 decimali, arrotondato per eccesso
    assert "dec: 2" in panel, "prezzo medio €/kWh senza 2 decimali"
    assert "Math.ceil((costo / kwh) * 100" in panel, "prezzo medio kwh non arrotondato per eccesso"
    # E) wallbox: potenza e stato OBBLIGATORI in pro/enterprise
    flat = "".join(flow.split())
    assert "vol.Required(CONF_WB_POWER" in flat, "CONF_WB_POWER non obbligatorio"
    assert "vol.Required(CONF_WB_STATE" in flat, "CONF_WB_STATE non obbligatorio"
    assert "vol.Optional(CONF_WB_POWER" not in flat, "CONF_WB_POWER tornato opzionale"
    # F) rinominare l'entry lasciava la vecchia dashboard in sidebar
    assert "def _purge_orphans(" in dash, "manca _purge_orphans()"
    assert "_purge_orphans(hass, url_path)" in dash, "_purge_orphans() mai chiamata"
    assert "_DASH_PREFIX" in dash, "manca _DASH_PREFIX"
    ok("comandi senza filtro stato � override con fallback � SOH ufficiale � kWh 2 dec � wallbox Required � dashboard orfane")
except Exception as e:
    bad(f"comandi/override/dashboard: {e}")

print("\n[44] set_auto_state usa turn_on/turn_off � baseline installazione configurabile")
try:
    const = open(os.path.join(CC, "const.py"), encoding="utf-8").read()
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    coord = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    strings = open(os.path.join(CC, "strings.json"), encoding="utf-8").read()
    # A) i servizi automation sono turn_on/turn_off, mai on/off
    assert "CONF_INSTALL_ODO" in const, "manca CONF_INSTALL_ODO in const.py"
    assert '"turn_on" if saved[entity_id] == "on" else "turn_off"' in coord, \
        "service_set_auto_state non usa turn_on/turn_off"
    assert '"automation", saved[entity_id]' not in coord, \
        "service_set_auto_state chiama ancora automation.on/off (servizio inesistente)"
    # B) baseline del confronto "da installazione": campo nel wizard + logica in coordinatore
    assert "CONF_INSTALL_ODO" in flow, "il campo odometro installazione non e' nello schema"
    assert flow.count("CONF_INSTALL_ODO") >= 2, "import o campo CONF_INSTALL_ODO mancante"
    assert '_man = _f(self.opts.get(CONF_INSTALL_ODO), 1.0)' in coord, \
        "il coordinatore non legge la baseline manuale"
    assert "_man > 0" in coord and '_inst["odometer"] = _man' in coord, \
        "la baseline manuale non prevale su quella automatica"
    assert strings.count('"install_odo"') >= 2, "install_odo non tradotto in strings.json"
    ok("automation turn_on/turn_off � odometro installazione in Configura")
except Exception as e:
    bad(f"set_auto_state/baseline install: {e}")

print("\n[45] Card Ultima ricarica: costo dal record, non dalla stima in corso")
try:
    panel = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    # la riga "Costo · Eff." della card Ultima ricarica deve leggere l'attributo
    # costo del record ultima_ricarica: costo_stimato = needed_kwh * prezzo = 0
    # appena la carica finisce (needed_pct <= 0)
    assert 'case "costo_ult": {' in panel, "manca case costo_ult"
    assert '_attrAny(s, ["costo"])' in panel, "costo_ult non legge l'attributo costo"
    assert 'data-f="costo_ult"' in panel, "la card Ultima ricarica non usa costo_ult"
    assert 'data-f="costo_ult" data-dec="2"' in panel, "costo_ult senza 2 decimali"
    # costo_corr resta solo per la stima a carica in corso (pagina Ricarica)
    assert panel.count('data-f="costo_corr"') == 1, \
        "costo_corr compare ancora piu' di una volta nel markup"
    ok("costo ultima ricarica dal record + 2 decimali")
except Exception as e:
    bad(f"costo ultima ricarica: {e}")

print("\n[46] Il pannello deve trovare i sensori anche se il nome della card non combacia")
try:
    panel = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    # il pannello costruiva gli id col solo slug(name): se la card dice
    # "Renault" ma le entita' sono sensor.renault_scenic_* la pagina resta vuota.
    assert "  _pfx() {" in panel, "manca _pfx() (prefisso reale delle entita')"
    assert "  _eid(dom, rest) {" in panel, "manca _eid()"
    # 6 metodi devono passare da _eid() e non costruire l'id a mano
    for dom in ("sensor", "number", "binary_sensor", "switch", "time", "select"):
        assert f'_eid("{dom}", rest)' in panel, f"{dom} non usa _eid()"
    assert panel.count("this._slug(this._cfg.name)}_${rest}`; }") == 0, \
        "restano metodi che costruiscono l'id solo con il nome della card"
    # ambiguita' con piu' entry: meglio nessun prefisso che uno indovinato
    assert "bestN > 0 && !pari" in panel, \
        "con piu' famiglie vive il prefisso deve restare ambiguo (niente indovinamenti)"
    # ... ma se una famiglia e' morta (orfani di una entry cancellata) vince quella viva
    assert 'st.state !== "unavailable"' in panel, \
        "_pfx() non distingue entita' vive da orfane unavailable"
    assert "this._hass ? this._hass.states : null" in panel, \
        "_eid() deve tollerare hass non ancora assegnato"
    ok("prefisso reale delle entita' con fallback al nome della card")
except Exception as e:
    bad(f"prefisso entita' pannello: {e}")

print("\n[47] Configura mantiene i valori inseriti � efficienza non va a 0")
try:
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    coord = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # A) niente pop() incondizionati: i valori inseriti devono restare anche se la
    #    feature e' spenta (tagliando, bollo, scadenze)
    assert "def _pop_vuoti(" in flow, "manca _pop_vuoti()"
    assert "user_input.pop(CONF_NOTIFY_SERVICE" not in flow, \
        "notify_service viene rimosso: non dipende dalla manutenzione"
    assert "user_input.pop(CONF_NOTIFY_DAYS" not in flow, \
        "notify_days viene rimosso: non dipende dalla manutenzione"
    assert "user_input.pop(CONF_TAGLIANDO_DATA" not in flow, \
        "tagliando_data viene rimosso ancora"
    assert "user_input.pop(CONF_SCAD_BOLLO" not in flow, \
        "scadenza bollo viene rimossa ancora"
    # B) efficienza live: senza dati (auto ferma, range/batteria non aggiornati)
    #    mantieni l'ultima media utile, non azzerare (la media a 7gg crollava)
    assert "self._prev_eff_km_kwh" in coord and "self._prev_eff_kwh_100" in coord, \
        "manca la memoria dell'ultima efficienza valida"
    assert "_prev_eff_km_kwh, self._prev_eff_kwh_100 = eff_km_kwh, eff_kwh_100" in coord, \
        "l'ultima efficienza valida non viene memorizzata"
    assert "eff_km_kwh = self._prev_eff_km_kwh" in coord, \
        "l'efficienza non viene mantenuta quando i dati mancano"
    azzerati = [l for l in coord.splitlines() if re.match(r"\s+eff_km_kwh = 0\.0$", l)]
    assert not azzerati, f"l'efficienza viene ancora azzerata: {azzerati}"
    ok("Configura non perde i valori inseriti � efficienza mantiene la media")
except Exception as e:
    bad(f"valori config/efficienza: {e}")

print("\n[48] slugify dello dashboard = slugify di HA (niente clivo_etech)")
try:
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    # la funzione locale cancellava i trattini: "Clio E-Tech" -> "clio_etech"
    # mentre HA genera "clio_e_tech" per gli entity_id -> campo car: errato
    assert "from homeassistant.util import slugify as _ha_slugify" in dash, \
        "dashboard.py non importa lo slugify di HA"
    assert "_ha_slugify(str(text or" in dash, "slugify() non delega a HA"
    assert 're.sub(r"\\s+", "_"' not in dash and 're.sub(r"[^\\w\\s]", "", ' not in dash, \
        "resta la regex locale di slugify"
    # default del nome: tutte le piattaforme e config_flow usano lo stesso ("Renault")
    for pf in ("sensor", "button", "binary_sensor", "climate", "number",
               "select", "switch", "time", "device_tracker"):
        src = open(os.path.join(CC, f"{pf}.py"), encoding="utf-8").read()
        assert 'or "Renault")' in src, f"{pf}.py default nome inatteso (atteso \"Renault\")"
    ok("slugify di HA + default nome unificato su tutte le piattaforme")
except Exception as e:
    bad(f"slugify/naming: {e}")

print("\n[49] Chiusura viaggio robusta ai riavvii di HA")
try:
    eng = open(os.path.join(CC, "trip_engine.py"), encoding="utf-8").read()
    # mono_last_change ripristinato dallo store: dopo un riavvio time.monotonic()
    # riparte da un altro valore -> elapsed_min negativo -> il viaggio non si chiudeva mai
    assert "if elapsed_min < 0 or elapsed_min > 24 * 60:" in eng, \
        "should_close() non rileva i mono fuori scala"
    assert "time.time() - self.ts_last_change" in eng, \
        "manca il ripiego sull'orologio di parete"
    ok("chiusura viaggio con ripiego wall-clock dopo i riavvii")
except Exception as e:
    bad(f"chiusura viaggio: {e}")

print("\n[50] Chiusura viaggio per zona di partenza (GPS fluttuante in casa)")
try:
    coo = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "tornato_a_base" in coo, "manca la chiusura per zona di partenza"
    assert "location == self.trip.zone_start" in coo, \
        "la zona di arrivo non viene confrontata con quella di partenza"
    ok("viaggio chiuso al ritorno nella zona di partenza (>= 5 min)")
except Exception as e:
    bad(f"chiusura per zona: {e}")

print("\n[51] Viaggio salvato con delta batteria + odometro (mai perso)")
try:
    eng = open(os.path.join(CC, "trip_engine.py"), encoding="utf-8").read()
    coo = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # prima: `km < min_km or durata < min` scartava il viaggio, e il cloud Renault
    # aggiorna l'odometro solo a motore spento -> km = 0 -> il viaggio spariva.
    # Ora: salva se c'e' l'odometro oppure una guida plausibile (batt >= 5% in <= 4h),
    # altrimenti lo scarta (standby = viaggio fantasma 0 km Casa->Casa).
    assert "ok_km = km >= self.min_km" in eng, "manca il criterio di salvataggio km"
    assert "ok_batt = batt_delta >= 5.0 and durata_min <= 240" in eng, \
        "manca il criterio guida plausibile senza odometro"
    assert "scartato = (not (ok_km or ok_batt))" in eng, \
        "la logica di scarto non tiene conto dei due criteri"
    assert "if km < self.min_km or durata_min" not in eng, \
        "rimasto lo scarto in OR che perdeva i viaggi"
    assert "km_zero and consumo" in coo, \
        "manca l'attesa dell'odometro prima di chiudere"
    ok("viaggio sempre registrato: delta batteria + delta odometro")
except Exception as e:
    bad(f"registro viaggi: {e}")

print("\n[52] Naming unificato + date come DateSelector + virgola it-IT")
try:
    # A: stesso default del nome in TUTTE le piattaforme (prima "Auto" vs "Renault")
    plat = ["sensor.py", "button.py", "binary_sensor.py", "climate.py", "number.py",
            "select.py", "switch.py", "time.py", "device_tracker.py"]
    badn = [f for f in plat
            if 'or "Renault")' not in open(os.path.join(CC, f), encoding="utf-8").read()]
    assert not badn, f"default nome non allineato: {badn}"
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert 'or e.title or "Renault")' in flow, \
        "_entry_name non usa lo stesso default (unique_id vuoto)"
    # B/E: campi data con DateSelector + _sugg_date, non TextSelector
    for k in ("CONF_ASSICURAZIONE_DATA", "CONF_TAGLIANDO_DATA", "CONF_SCAD_BOLLO",
              "CONF_SCAD_REVISIONE", "CONF_SCAD_ASSICURAZIONE"):
        assert f"{k}, **_sugg_date" in flow, f"{k} non usa DateSelector"
        assert f"{k}, description" not in flow, f"{k} ancora TextSelector"
    # C: _car() prova piu' prefissi (config, name, device Renault ufficiale) e tra
    #    gli omonimi vuole quello VIVO (gli orfani unavailable rubavano il posto)
    pan = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    assert "for (const c of cands) if (vivo(c)) return c;" in pan \
        and "cands.find((c) => st[c]) || cands[0]" in pan, \
        "_car() prova un solo prefisso"
    # D: _txt() forma i decimali con la virgola
    assert 'String(n).replace(".", ",")' in pan, "_txt() lascia il punto decimale"
    ok("naming unificato, date DateSelector, virgola it-IT, _car multi-prefisso")
except Exception as e:
    bad(f"naming/date/decimali: {e}")

print("\n[53] Wallbox: avvio/stop obbligatori in Pro/Enterprise")
try:
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    i = flow.find("def _wallbox_schema")
    j = flow.find("# fotovoltaico: SOLO enterprise")
    blk = flow[i:j if j > i else i + 4000]
    for k in ("CONF_WB_POWER", "CONF_WB_STATE", "CONF_WB_CHARGE_SWITCH", "CONF_WB_STOP_SWITCH"):
        assert f"vol.Required(\n                {k}" in blk, f"{k} non e' Required"
        assert f"vol.Optional(\n                {k}" not in blk, f"{k} ancora Optional"
    ok("wallbox: potenza, stato, avvio e stop obbligatori (Pro/Enterprise)")
except Exception as e:
    bad(f"wallbox required: {e}")

print("\n[54] Valori configurati non proporzionati + consumo giornaliero + install_odo in car")
try:
    coo = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    sen = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    # bollo e tagliandi termici = costo ANNUO x ANNI dall'acquisto
    # (350 x 3 = 1050, 450 x 3 = 1350); senza data si torna ai valori vecchi
    assert "bollo_termica = (anni or 1) * self.bollo_termico" in coo, \
        "bollo termico non e' moltiplicato per gli anni"
    assert "bollo_ev = (anni or 1) * self.bollo_ev" in coo, \
        "bollo EV non e' moltiplicato per gli anni"
    assert "tagliandi_termici = anni or int(km_tot" in coo, \
        "tagliandi termici non usano gli anni dall'acquisto"
    assert "tag_termica = tagliandi_termici * self.tag_termico" in coo, \
        "tagliando termico non e' il totale stimato"
    # % utilizzo giornaliero: massimo tra delta netto, DeltaMeter e percorrenza
    assert 'if self._direction == "down":' in sen and "val = max(val," in sen, \
        "il consumo giornaliero usa solo il delta netto (crolla con le ricariche)"
    # install_odo: nel menu Auto, non in Prezzi energia
    i = flow.find("def _car_schema"); j = flow.find("def _wallbox_schema")
    assert "CONF_INSTALL_ODO" in flow[i:j], "install_odo non e' nel menu Auto"
    k = flow.find("def _settings_schema")
    assert "CONF_INSTALL_ODO" not in flow[k:], "install_odo ancora in Prezzi energia"
    # etichetta aggiornata in tutte le lingue
    for rel in ("strings.json", "translations/it.json", "translations/en.json",
                "translations/fr.json"):
        txt = open(os.path.join(CC, rel), encoding="utf-8").read()
        assert "install_odo" in txt, f"{rel}: chiave install_odo scomparsa"
        assert "Odometro all'installazione" not in txt and "Odometer at installation" not in txt, \
            f"{rel}: etichetta install_odo non aggiornata"
    ok("valori configurati, consumo giornaliero corretto, install_odo in menu Auto")
except Exception as e:
    bad(f"valori/consumo/install_odo: {e}")

print("\n[55] Opzioni sempre fresche + etichetta Chilometri all'attivazione")
try:
    coo = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # opts copiata una volta in __init__ -> un valore impostato in Configura
    # non veniva piu' letto fino al reload (install_odo "non si salvava")
    assert "def opts(self)" in coo, "self.opts non e' una proprieta'"
    assert "self.opts = " not in coo, "self.opts ancora copiata una volta in __init__"
    assert "{**self.entry.data, **self.entry.options}" in coo, \
        "opts non legge entry.data/entry.options direttamente"
    # etichetta italiana esatta
    for rel in ("strings.json", "translations/it.json"):
        txt = open(os.path.join(CC, rel), encoding="utf-8").read()
        assert "Chilometri all'attivazione" in txt, f"{rel}: etichetta errata"
        assert '"Kilometri all' not in txt, f"{rel}: ortografia vecchia (Kilometri)"
    ok("opts fresche senza reload + etichetta Chilometri all'attivazione")
except Exception as e:
    bad(f"opts/etichetta: {e}")

print("\n[56] Tagliandi termici totali + viaggio fantasma + temp wallbox mappabile")
try:
    coo = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    eng = open(os.path.join(CC, "trip_engine.py"), encoding="utf-8").read()
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    dash = open(os.path.join(CC, "dashboard.py"), encoding="utf-8").read()
    # tagliandi: termica = TOTALE stimato (km/intervallo x costo), non 1 intervento
    assert "tag_termica = tagliandi_termici * self.tag_termico" in coo, \
        "termica dei tagliandi non e' il totale stimato"
    assert "tag_termica = self.tag_termico" not in coo, \
        "la termica e' ancora il costo di un singolo intervento"
    # viaggio fantasma (0 km, standby, Casa->Casa): non salvare
    assert "ok_batt = batt_delta >= 5.0 and durata_min <= 240" in eng, \
        "manca il filtro guida plausibile senza odometro"
    # temp wallbox: campo mappabile + override passato al pannello
    assert '"wallbox_temp_entity"' in flow, "manca il campo temperatura wallbox"
    assert '"wallbox_temperature": opts.get("wallbox_temp_entity")' in dash, \
        "l'override wallbox_temperature non arriva alla card"
    for rel in ("strings.json", "translations/it.json"):
        txt = open(os.path.join(CC, rel), encoding="utf-8").read()
        assert "wallbox_temp_entity" in txt, f"{rel}: etichetta temp wallbox assente"
    ok("tagliandi totali, viaggio fantasma bloccato, temp wallbox mappabile")
except Exception as e:
    bad(f"tagliandi/viaggio/temp: {e}")

print("\n[57] Tile 'Best efficienza' rimosso + record con filtro km")
try:
    js = open(os.path.join(CC, "www", "renault-ev-center-panel.js"), encoding="utf-8").read()
    coo = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    # il tile era il minimo di TUTTI i viaggi: tratti da 1-2 km battevano il record
    # e producevano 4 kWh/100km (impossibile per un'EV)
    assert 'data-t="eff_best"' not in js, "il tile Best efficienza non e' stato rimosso"
    assert '"Best efficienza"' not in js, "l'etichetta Best efficienza e' rimasta"
    assert "set(\"eff_best\"" not in js, "c'e' ancora il set di eff_best"
    assert 'if _f(t.get("km")) < 3.0:' in coo, "best_eff non filtra i viaggi corti"
    assert "0 < e <= 40.0" in coo, "best_eff non ha la soglia massima"
    ok("tile Best efficienza rimosso, record limitato a viaggi >= 3 km")
except Exception as e:
    bad(f"best_eff: {e}")

print("\n[58] Opzioni: i valori gia' salvati non sparisccono se il form non li riusa")
try:
    flow = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    i = flow.find("class RenaultMateOptionsFlow")
    blk = flow[i:]
    # async_create_entry(data=...) sostituisce entry.options: senza preserve una
    # chiave non inviata (sezione collapsed) spariva e tornava a 0
    assert "for k, v in base.items():" in blk, "manca la preservazione dei valori"
    assert "data.setdefault(k, v)" in blk, "manca il setdefault nei valori salvati"
    assert blk.find("data = _flat(user_input)") < blk.find("data.setdefault(k, v)"), \
        "l'ordine dello preserve e' sbagliato"
    # e install_odo resta un solo campo (non duplicato che sovrascrive)
    assert flow.count("vol.Optional(CONF_INSTALL_ODO") == 1, \
        "CONF_INSTALL_ODO appare piu' di una volta nello schema"
    ok("opzioni non perdono piu' i valori non riusati dal form")
except Exception as e:
    bad(f"preserve opzioni: {e}")

# ---------------------------------------------------------------- [59] risparmio
print("\n[59] Risparmio: solo i TAGLIANDI entrano, non gomme/riparazioni")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    i = src.find("tagliandi_termici = anni or int(km_tot")
    j = src.find("bollo_termica = (anni or 1) * self.bollo_termico")
    blk = src[i:j]
    assert 'm.get("tipo")' in blk, "tag_ev non filtra per tipo intervento"
    assert '"tagliando"' in blk, "manca il filtro tipo == 'tagliando'"
    assert "sum(_f(m.get(\"costo\")) for m in self.store.data.get(\"maintenance\", [])), 2)" \
        not in blk, "tag_ev conta ancora TUTTI i costi manutenzione (gomme incluse)"
    ok("gomme/riparazioni escluse dal risparmio, contano solo i tagliandi")
except Exception as e:
    bad(f"filtro tagliandi risparmio: {e}")

# ---------------------------------------------------------------- [60] persist
print("\n[60] Persist anche su early-exit e unload (restart non perde i contatori)")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    i = src.find("if self._last_inputs == _curr_inputs")
    j = src.find("self._last_inputs = _curr_inputs", i)
    blk = src[i:j]
    assert blk.rstrip().endswith("return self.data"), "struttura early-exit cambiata"
    assert "self.persist()" in blk, "early-exit non salva piu' (restart perde i contatori)"
    ps = src.find("def persist")
    pblk = src[ps:src.find("def register_setting", ps)]
    assert "if force:" in pblk and "self._last_inputs = None" in pblk, \
        "persist(force) non invalida l'early-exit: un record nuovo resta invisibile"
    init = open(os.path.join(CC, "__init__.py"), encoding="utf-8").read()
    assert init.count("await coord.async_request_refresh()") >= 6, \
        "i servizi manutenzione/scadenze non rifrescano subito (riga non appare)"
    u = init.find("async def async_unload_entry")
    v = init.find("async def async_remove_entry", u)
    ublk = init[u:v]
    assert "persist(force=True)" in ublk, "unload non persiste (reload perde i contatori)"
    assert ublk.find("persist(force=True)") < ublk.find("async_unload_platforms"), \
        "persist all'unload avviene dopo il rilascio del coordinator"
    ok("salvataggio su early-exit + unload: il riavvio/riavvio integrazione non azzera piu'")
except Exception as e:
    bad(f"persist early-exit/unload: {e}")

# ---------------------------------------------------------------- [61] shutdown save
print("\n[61] Shutdown: il file resta nella forma letta da async_load (counters/install/schedule)")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    i = src.find("async def _async_save_on_stop")
    j = src.find("def persist", i)
    blk = src[i:j]
    assert "store.save_now()" in blk, "shutdown non usa piu' save_now()"
    assert 'store.data["counters"] |' not in blk, \
        "shutdown salva i contatori appiattiti al top-level (al riavvio tornano vuoti)"
    st = open(os.path.join(CC, "store.py"), encoding="utf-8").read()
    a = st.find("def _payload")
    b = st.find("async def save_now", a)
    pay = st[a:b]
    for k in ("counters", "install", "schedule", "trips", "charges"):
        assert f'"{k}"' in pay, f"_payload() non scrive piu' la chiave {k}"
    assert st.find("async_delay_save(self._payload") > 0, "save() differito non usa piu' _payload"
    ok("salvataggio shutdown con la stessa forma di async_load: contatori/install/schedule non sparisco")
except Exception as e:
    bad(f"shutdown save: {e}")

# ---------------------------------------------------------------- [62] pavimento viaggi
print("\n[62] Periodi lunghi: km/kWh mai sotto il valore dei viaggi + kWh disponibili con SOH")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "def _km_shown" in src, "manca _km_shown (pavimento dai viaggi)"
    assert "def _kwh_shown" in src, "manca _kwh_shown (pavimento dai viaggi)"
    assert '"km": {p: {**self.km_meters[p].to_dict(), "value": self._km_shown(p)}' in src, \
        "data['km'] non applica piu' il pavimento dai viaggi"
    assert '"value": (self._kwh_shown(p)' in src, "data['kwh_batt']['down'] senza pavimento"
    assert 'arch_mese[mese_key_now] = round(self._km_shown("monthly"), 1)' in src, \
        "l'archivio mensile puo' essere congelato a 0"
    assert 'self._km_shown("monthly")' in src and 'self._km_shown("yearly")' in src, \
        "risparmio mese/anno usa ancora il meter crudo"
    assert '"battery_kwh": round(battery * self._eff_capacity() / 100.0, 2)' in src, \
        "kWh disponibili usa la capacita' nominale e smentisce kwh_per_1pct"
    assert "self._floor_off = {p: keys[p] for p in PERIODS}" in src, \
        "reset 'Azzera km' non spegne il pavimento: il reset non si vedrebbe"
    assert "self._kwh_floor_off = {p: keys[p] for p in PERIODS}" in src, \
        "reset energia non spegne il pavimento kWh"
    assert 'getattr(self, "_floor_off", None)' in src, "_km_shown non legge lo stato del reset"
    ok("km/kWh periodici pavimentati coi viaggi, archivio mensile protetto, kWh con SOH")
except Exception as e:
    bad(f"pavimento viaggi: {e}")

# ---------------------------------------------------------------- [63] carica programmata
print("\n[63] Carica programmata: il fermo (SoC/fine finestra) non e' piu' irraggiungibile")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "self.charge_sched_enabled" not in src, \
        "il gate usa ancora charge_sched_enabled, opzione assente da ogni schema -> sempre False"
    i = src.find("# --- carica programmata")
    j = src.find("return", i)
    blk = src[i:j]
    assert 'if not self._switch_on("charge_sched")' in blk, \
        "gate carica programmata cambiato: controlla lo switch"
    assert "_switch_on(\"charge_sched\")" in blk, "manca il gate sullo switch"
    assert "battery >= stop_target" in src, "ferma a SoC obiettivo rimossa"
    assert "not in_window" in src, "ferma a fine finestra rimosso"
    cf = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert 'CONF_CHARGE_SCHED_ENABLED, description' not in cf, \
        "l'opzione e' ora nello schema: valuta di riattivarla invece di cancellarla"
    ok("ferma carica attivo con lo switch: SoC obiettivo e fine finestra raggiungibili")
except Exception as e:
    bad(f"carica programmata: {e}")

# ---------------------------------------------------------------- [64] solo l'automazione avvia
print("\n[64] Carica programmata: l'AVVIO lo fa solo l'automazione, il coordinatore ferma")
try:
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "_wb_charge(True" not in src, "il coordinatore preme ancora l'avvio (doppio start)"
    assert "_sched_done_key" not in src, "residuo contatore di avvio giornaliero"
    i = src.find("# SOLO FERMO")
    assert i > 0, "manca il blocco 'solo ferma'"
    blk = src[i:src.find("_press_start", i)]
    assert "_wb_charge(False" in blk, "il fermo e' sparito dal blocco carica programmata"
    assert "wb_stop_switch or self.charge_target_number or ent" in src, \
        "stop senza fallback sul target Renault"
    ok("coordinatore non avvia piu': parte solo l'automazione della vista Automazioni")
except Exception as e:
    bad(f"avvio carica: {e}")

# ---------------------------------------------------------------- [65] date configurazione
print("\n[65] Date del modulo Configura sempre in formato ISO (DateSelector)")
try:
    cf = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert "def _norm_date" in cf, "manca la normalizzazione delle date"
    assert 'datetime.strptime(s, fmt).strftime("%Y-%m-%d")' in cf, \
        "la normalizzazione non riporta a YYYY-MM-DD"
    i = cf.find("async def async_step_init")
    assert "for _k in (CONF_PURCHASE_DATE" in cf[i:], \
        "base non sanificata: la data vecchia resta in entry.options e il modulo non si apre"
    assert 'return {"description": {"suggested_value": s}} if s else {}' in cf, \
        "_sugg_date puo' ancora passare un valore non valido"
    ok("date normalizzate a YYYY-MM-DD prima del DateSelector, sei campi coperti")
except Exception as e:
    bad(f"date configurazione: {e}")


# ---------------------------------------------------------------- [70] partenze apprese
print("\n[70] Partenze apprese (uso tipico + notifica auto pronta)")
try:
    dep = os.path.join(CC, "departures.py")
    assert os.path.exists(dep), "manca departures.py"
    dsrc = open(dep, encoding="utf-8").read()
    for name in ("DayStat", "Need", "weekday_stats", "need_for", "next_departure", "summary"):
        assert f"def {name}" in dsrc or f"class {name}" in dsrc, f"manca {name} in departures.py"
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "_refresh_departures" in src and "_check_departure_ready" in src, "manca wiring partenze nel coordinator"
    assert '_switch_on("notify_ready")' in src, "manca gate notify_ready"
    sens = open(os.path.join(CC, "sensor.py"), encoding="utf-8").read()
    assert "UsoTipico" in sens and "ShadowAccordo" in sens, "mancano sensori partenze/shadow"
    sw = open(os.path.join(CC, "switch.py"), encoding="utf-8").read()
    assert 'notify_ready' in sw, "manca switch notify_ready"
    cf = open(os.path.join(CC, "config_flow.py"), encoding="utf-8").read()
    assert "CONF_RESERVE_KM" in cf, "manca opzione reserve_km"
    const = open(os.path.join(CC, "const.py"), encoding="utf-8").read()
    assert 'CONF_RESERVE_KM = "reserve_km"' in const, "manca costante reserve_km"
    for lang in ("strings.json", "translations/it.json", "translations/en.json",
                 "translations/fr.json", "translations/es.json", "translations/de.json", "translations/hr.json"):
        txt = open(os.path.join(CC, lang), encoding="utf-8").read()
        assert '"notify_ready"' in txt, f"notify_ready mancante in {lang}"
        assert '"reserve_km"' in txt, f"reserve_km mancante in {lang}"
    ok("modulo partenze, sensori, switch, opzione e i18n presenti")
except Exception as e:
    bad(f"partenze apprese: {e}")

# ---------------------------------------------------------------- [71] shadow mode
print("\n[71] Shadow mode (validazione, nessun controllo)")
try:
    sh = os.path.join(CC, "shadow.py")
    assert os.path.exists(sh), "manca shadow.py"
    src = open(os.path.join(CC, "coordinator.py"), encoding="utf-8").read()
    assert "_shadow_tick" in src and "ShadowLog" in src, "shadow non collegato nel coordinator"
    sto = open(os.path.join(CC, "store.py"), encoding="utf-8").read()
    assert '"shadow"' in sto, "shadow non persistito nello store"
    ok("shadow mode: modulo puro, log quarti, sensore accordo, persistenza store")
except Exception as e:
    bad(f"shadow mode: {e}")

# ---------------------------------------------------------------- esito
print("\n" + "=" * 62)
if problemi:
    print(f"PROBLEMI: {len(problemi)}  → correggi quanto sopra e rilancia lo script")
    for p in problemi:
        print("  -", p)
    print("Riprendi il lavoro seguendo agent.md sezione 3 e 4.")
    sys.exit(1)
print(f"TUTTO OK ({len(done)} controlli superati). Progetto pronto per test/pubblicazione.")
