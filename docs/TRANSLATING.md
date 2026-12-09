# Translating the panel and the integration

Thanks for helping! The integration already speaks Italian, English, French, Spanish,
German, Croatian and Dutch. Adding a language means editing **three places**, and none of
them requires changing any key or entity ID.

Dutch (`nl`) was contributed by a user (see the release notes) and is complete; the
`nl` objects in the panel are filled, and only new keys added later start as English.

## 1. Home Assistant strings — `custom_components/renault_ev_center/translations/nl.json`

This file is a copy of `en.json`: same structure, same keys. Replace the **values** only,
never the keys. It covers:

- `config.step.*` and `options.step.*` — the setup/options wizard
- `entity.*` — names of the entities, switches, numbers, buttons, sensors
- `services.*` — service descriptions
- `selector.*` — dropdown labels

Keep placeholders and technical tokens exactly as they are: `{host}`, `{name}`, `%`,
`kWh`, `km`, `€`, `€/kWh`.

## 2. Panel strings — `custom_components/renault_ev_center/www/renault-ev-center-panel.js`

The panel is a single JavaScript file with all UI text. Search for `Nederlands (nl)`.
You only fill in the four objects at the top, near the line
`// --- Nederlands (nl) ---`. Nothing else in that file has to be touched.

| Object | Keys | What it is | Example |
|---|---|---|---|
| `NL_I18N` | `I18N` keys (`nav_p1`, `lbl_data`, `h3_risparmio…`) | main labels | `nav_p1: "Overzicht"` |
| `NL_UI` | the **Italian** source string | texts passed to `_ui()` | `"Nessun dato": "Geen gegevens"` |
| `NL_UI2` | the **Italian** source string | dynamic texts | `"Oggi": "Vandaag"` |
| `NL_PHRASES` | the **Italian** source string | sentences rewritten in place | `"Nessun viaggio.": "Geen ritten."` |

How to find the right text: the `UI`, `UI2` and `PHRASES` objects above the Dutch block
contain the Italian key **and** the English value side by side:

```js
"Nessun dato": {
  "en": "No data",
  "fr": "Aucune donnée",
  ...
},
```

Use the English value as the source language and add your Dutch text as the value of
the matching key in `NL_UI` / `NL_UI2` / `NL_PHRASES`. Leave a key out and it falls back
to English automatically, so you can translate in several passes.

Placeholders like `{km}`, `{soc}`, `{kwh}`, `{costo}` and HTML tags (`<b>`, `</b>`) must
stay unchanged, and `%` must stay where it is.

## 3. Python labels — `custom_components/renault_ev_center/coordinator.py` (optional)

Some texts become *entity names* and *state values* in Home Assistant, so they cannot be
translated by Lovelace. They live in `_UI_L10N`. English is used until you add a block:

```python
"nl": {
    "model": "Renault E-Tech elektrisch",
    "risp_totale": "Totale besparing vs", "risp_mese": "Maandelijkse besparing vs",
    "risp_anno": "Jaarlijkse besparing vs", "risp_tagliandi": "Besparing onderhoud vs",
    "risp_bollo": "Besparing wegenbelasting vs", "risp_netto": "Nettobesparing vs",
    "tipo_nessuna": "Niet aan het laden", "tipo_casa": "Laden thuis",
    "tipo_fv": "Laden op zonne-energie", "tipo_pubblica": "Openbaar laden",
    "scad_assicurazione": "Verzekering", "scad_bollo": "Wegenbelasting",
    "scad_revisione": "APK", "scad_tagliandi": "Onderhoud",
    "scad_gomme": "Bandenwissel", "scad_tagliandi_annuale": "Jaarlijks onderhoud (aflevering)",
},
```

The notification texts (`ready_title`, `ready_body`, …) are in the same block if you want
to translate them too.

## Testing

1. Copy the integration into `config/custom_components/renault_ev_center/`.
2. Set Home Assistant to Dutch, or force it in the panel: **Instellingen → Taal** and pick
   Nederlands.
3. Hard-refresh (Ctrl+Shift+R). Check the browser console: `node --check` equivalent is
   `node --check renault-ev-center-panel.js` before committing — a syntax error there
   makes the whole panel disappear.
4. Reload `nl.json` checking that it stays valid JSON: `python -m json.tool nl.json`.

## Tips

- Keep the same punctuation style as the English text: short labels without a final dot,
  sentences with one.
- Units stay as they are: `kWh`, `kW`, `km`, `€/kWh`, `°C`.
- Emoji at the start of a label are part of the string; keep them.
- Don't rename keys, don't reorder them, don't remove entries you don't understand —
  leave them out of the Dutch objects instead.
