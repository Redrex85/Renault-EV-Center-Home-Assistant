"""Self-check: unità tabella ricariche, modifica ricarica e risoluzione multi-auto.

    py -3 tools/test_panel_units_multi_car.py

Bug 1: nella tabella ricariche kWh/kW erano formattati come euro e la modifica
di una ricarica riscriveva l'ora a mezzogiorno.
Bug 2: con più auto la mappa globale del registro è ambigua: ogni card deve
usare solo le entità della propria entry (entry_id nella config della card).
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COMP = ROOT / "custom_components" / "renault_ev_center"
PANEL = (COMP / "www" / "renault-ev-center-panel.js").read_text(encoding="utf-8")
DASH = (COMP / "dashboard.py").read_text(encoding="utf-8")
COORD = (COMP / "coordinator.py").read_text(encoding="utf-8")

# --- Bug 1: unità tabella ricariche -----------------------------------------
tab = PANEL[PANEL.index("  _tableRicariche(root) {"):PANEL.index("  _tableSalute(root) {")]
assert "this._fmt(parseFloat(r.kwh ?? r.energia ?? 0), 2)} kWh" in tab, \
    "colonna kWh non usa kWh"
assert "this._fmt(parseFloat(r.potenza_media_kw ?? r.kw_medio ?? 0), 2)} kW" in tab, \
    "colonna potenza media non usa kW"
assert "_fmtMoney(parseFloat(r.kwh ?? r.energia ?? 0), 2)" not in tab, \
    "kWh ancora formattato come valuta"
assert "_fmtMoney(totKwh, 2)" not in tab, "totale kWh ancora formattato come valuta"
assert "this._fmt(totKwh, 2)} kWh" in tab, "totale kWh non usa kWh"

# --- Bug 1: modifica ricarica non azzera l'ora -------------------------------
edit = PANEL[PANEL.index("  _editCharge(id) {"):PANEL.index("  _calRic(root) {", PANEL.index("  _editCharge(id) {"))]
assert "this._editWhen = { data:" in edit, "manca memoria data/ora originale"
cmd = PANEL[PANEL.index('case "add_charge_manual":'):PANEL.index('case "tfilter-reset":')]
edit_branch = cmd[cmd.index("if (this._editCid)"):cmd.index("} else {")]
assert "data !== orig.data" in edit_branch, \
    "la modifica manda sempre quando e sovrascrive l'ora"
assert "T12:00:00" not in edit_branch, "ora originale ancora persa in modifica"
assert "orig.time" in edit_branch, "la data modificata non conserva l'ora originale"

# update_charge ricalcola ora_fine dalla durata
svc = COORD[COORD.index("def service_update_charge"):]
svc = svc[:svc.index("    def ", svc.index("def service_update_charge") + 10)]
assert "timedelta(minutes=int(_dur))" in svc, "ora_fine non ricalcolata dalla durata"

# --- Bug 1: costi casa a 0 senza pinza rete ---------------------------------
# senza sensore rete valido si paga tutto (non fotovoltaico gratis)
assert "_grid_st.state not in (STATE_UNKNOWN, STATE_UNAVAILABLE)" in COORD, \
    "fallback senza sensore rete mancante"
assert "def _repair_home_costs" in COORD, "manca riparazione costi casa a 0"
assert '_f(c.get("soc_end")) > 0 or _f(c.get("soc_start")) > 0' in COORD, \
    "la riparazione non deve toccare le ricariche manuali"

# --- Bug 2: entry_id nella config della card ---------------------------------
assert "entry_id: str = \"\"" in DASH, "_panel_view non accetta entry_id"
assert '"entry_id": entry_id' in DASH, "la card non riceve entry_id"
assert "entry.entry_id)]" in DASH, "dashboard non passa entry_id della entry"
assert 'entryId: config.entry_id || ""' in PANEL, "il pannello non legge entry_id"

# --- Bug 2: registro filtrato per entry e niente fallback ambiguo -------------
reg = PANEL[PANEL.index("_loadReg()"):PANEL.index("/** entity_id dal registro")]
assert "e.config_entry_id === eid" in reg, "registro non filtrato per entry_id"
assert "isOwn" in reg and "if (isOwn) put(mo, kk, id)" in reg, \
    "mappa propria non distinta da quella globale"
assert "fams.add" in reg and "this._regSingle = fams.size <= 1" in reg, \
    "manca rilevamento più entry"

rid = PANEL[PANEL.index("_regId(dom, key)"):PANEL.index("/** id entita integrazione")]
own_pos = rid.index("const own = this._regOwn")
glob_pos = rid.index("const m = this._regM")
assert own_pos < glob_pos, "la mappa globale non deve precedere quella propria"
assert "if (this._regSingle === false) return null" in rid, \
    "con più auto la mappa globale resta ambigua"

pfx = PANEL[PANEL.index("_pfx()"):PANEL.index("/** Mappa degli id vera")]
assert "if (this._regSingle === false)" in pfx, \
    "_pfx con più auto può ancora scegliere l'altra macchina"
assert "if (this._regPfx) return this._regPfx" in pfx, \
    "_pfx non usa il prefisso proprio dal registro"

# _car non deve pescare entità dell'integrazione (di un'altra auto)
car = PANEL[PANEL.index("_car(dom, rest)"):PANEL.index("/** chiamata servizio")]
assert "if (this._regIds && this._regIds.has(id)) continue" in car, \
    "_car può ancora prendere un'entità dell'integrazione"

print("OK: unità ricariche, modifica ora e risoluzione multi-auto")
