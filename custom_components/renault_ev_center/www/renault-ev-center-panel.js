/**
 * Renault EV Center Panel
 * =======================
 * Plancia custom stile "LeapMotor": replica preview/index.html con dati reali.
 * Una sola card full-width (vista "panel"), 10 pagine, palette Renault,
 * binding su entità dell'integrazione + entità auto Renault core.
 *
 * ponytail: binding per nome entità derivato da slug(friendly_name) con
 * candidate multipli per campo; dove lo schema attributi cambia nelle
 * prossime versioni HA, i valori mostrano "—" invece di rompersi.
 * Override puntuali: config.overrides = { chiave: "sensor.xyz" }.
 *
 * Config:
 *   type: custom:renault-ev-center-panel
 *   name: Megane          # nome auto (prefisso entità integrazione)
 *   car: megane           # slug entità Renault core (battery, range, odometer, location)
 *   image: /renault_ev_center/images/custom.png
 *   notify: notify.mobile_app_phone
 *   overrides: {battery: "sensor.megane_battery", ...}
 */

/** Versione compilata: usata per l'auto-refresh quando l'integrazione viene aggiornata. */
const REC_VER = "1.5.1-beta";
let _recVerChecked = false;
/** il carattere del pannello: file locale, nessuna richiesta fuori casa. Una @font-face dentro
    lo shadow DOM non vale: si registra nel documento, una volta (la card usa la stessa funzione) */
(function () {
  if (typeof document === "undefined" || !document.fonts || typeof FontFace === "undefined" || window.__recFont) return;
  window.__recFont = true;
  const base = "/renault_ev_center/www/ev-center-sans";
  const latino = "U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212";
  // "EV Center Cifre" è lo stesso file col riquadro stretto: i numeri grandi non invadono le righe vicine
  for (const [nome, file, unicodeRange, metrica] of [
    ["EV Center Sans", "", latino], ["EV Center Sans", "-ext", "U+0100-0130,U+0132-0151,U+0154-017F"],
    ["EV Center Cifre", "", latino, { ascentOverride: "80%", descentOverride: "10%", lineGapOverride: "0%" }]]) {
    try { document.fonts.add(new FontFace(nome, `url(${base}${file}.woff2?v=${REC_VER}) format("woff2")`, { weight: "400 700", stretch: "100% 125%", display: "swap", unicodeRange, ...metrica })); }
    catch (e) { /* resta il carattere di Home Assistant */ }
  }
})();
/** timestamp del caricamento pagina: cache-busting della foto utente senza flicker */
const _REC_PAGE_TS = Date.now();

// --- i18n del pannello: lingua da hass.language (IT base, EN/FR). ES/DE in arrivo ---
const I18N = {
  it: {
    nav_p1: "Panoramica", nav_p2: "Viaggi", nav_p3: "Statistiche", nav_p4: "Ricariche",
    nav_p11: "Wallbox", nav_p5: "Salute batteria", nav_p6: "Manutenzione", nav_p7: "Risparmi",
    nav_p8: "Extra", nav_p9: "Automazioni", nav_p10: "Impostazioni",
        nav_p12: "Pronto per partire",
    h3_apprendimento: "Pronto per partire",
    lrn_st_pronto: "Pronto per domani",
    lrn_st_da_caricare: "Carica consigliata",
    lrn_st_in_apprendimento: "In apprendimento",
    lrn_st_disattivo: "Avviso disattivo",
    lrn_nessun_dato: "Nessun dato",
  },
  en: {
    nav_p1: "Overview", nav_p2: "Trips", nav_p3: "Stats", nav_p4: "Charges",
    nav_p11: "Wallbox", nav_p5: "Battery health", nav_p6: "Maintenance", nav_p7: "Savings",
    nav_p8: "Extra", nav_p9: "Automations", nav_p10: "Settings",
    h3_comandi_renault: "Renault commands",
    h3_efficienza: "Efficiency",
    h3_oggi_a_colpo_d_occhio: "Today at a glance",
    h3_ultima_ricarica: "Last charge",
    h3_km_percorsi_7_giorni: "Distance driven (7 days)",
    h3_cronologia_posizione: "Location history",
    h3_automazioni_attive: "Active automations",
    h3_scadenze_e_manutenzione: "Deadlines & maintenance",
    h3_archivio: "Archive",
    h3_dettaglio_viaggi_recenti: "Recent trips detail",
    h3_energia_caricata_differenziata: "Charged energy by source",
    h3_percorrenza: "Mileage",
    h3_rotte_consumo_per_zona: "Routes (consumption by area)",
    h3_storico_mensile_tutti_gli_anni: "Monthly history (all years)",
    h3_aggiungi_ricarica_manuale: "Add manual charge",
    ttl_km_ricarica: "km driven with this charge: used for the savings comparison",
    h3_distribuzione_ricariche: "Verdeling laadbeurten",
    h3_storico_ricariche: "Charge history",
    h3_soh_ufficiale: "Official SOH ",
    h3_soh_stimato: "Estimated SOH",
    h3_kwh_per_1: "kWh per 1%",
    h3_dove_finisce_l_energia: "Where energy goes",
    h3_sessioni_analizzate: "Sessions analysed",
    h3_tagliando: "Service",
    h3_cambio_gomme: "Tyre change",
    h3_assicurazione: "Insurance",
    h3_registra_intervento: "Log maintenance",
    h3_interventi_registrati: "Logged services",
    h3_risparmio_manutenzione: "Maintenance savings",
    h3_termica_vs_elettrica: "Petrol vs electric",
    h3_confronto_costi: "Cost comparison",
    h3_risparmio_per_periodo: "Savings by period",
    h3_fotovoltaico: "Solar",
    h3_come_si_calcola: "How it is calculated",
    h3_affidabilità_del_confronto: "Comparison reliability",
    h3_vampire_drain: "Vampire drain",
    h3_co2_evitata: "CO2 avoided",
    h3_scadenze: "Deadlines",
    h3_meteo_vs_consumi: "Weather vs consumption",
    h3_top_e_stop_mese: "Top & Stop \u00B7 month",
    h3_consumi_vs_temperatura: "Consumption vs temperature",
    h3_consumi_per_fascia: "Consumption by time band",
    h3_trend_mensile_kwh_100km: "Monthly trend kWh/100km",
    h3_efficienza_per_zona: "Efficiency by area",
    h3_vampire_drain_7_gg: "Vampire drain (7 days)",
    h3_costo_ricarica_mese: "Charging cost \u00B7 month",
    h3_prezzo_medio_kwh: "Average price \u20AC/kWh",
    h3_risparmio_vs_termica: "Savings vs petrol",
    h3_orario_di_partenza: "Departure time",
    h3_note: "Notes",
    h3_notifiche: "Notifications",
    h3_programma_ricarica: "Charge schedule",
    h3_programma_clima: "Climate schedule",
    h3_avviso_batteria_bassa: "Low battery alert",
    h3_come_si_cambiano_i_parametri: "How to change settings",
    h3_prezzi_energia: "Energy prices",
    h3_batteria: "Battery",
    h3_reset_e_export: "Reset & export",
    h3_palette_colori_renault: "Palet (Renault kleuren)",
    h3_automazioni: "Automations",
    h3_stato_wallbox: "Wallbox status",
    h3_sessione_corrente: "Current session",
    h3_stima_ricarica: "Charge estimate",
    h3_potenza_wallbox_48_h: "Wallbox power (48 h)",
    h3_bilanciamento_casa: "Home load balancing",
    h3_sperimentazione_gse: "GSE trial",
    h3_bilanciamento_fotovoltaico: "Solar balancing",
    h3_lingua: "Language",
    h3_aspetto_lingua: "Aspetto e lingua",
        nav_p12: "Ready to leave",
    h3_apprendimento: "Ready to leave",
    lrn_st_pronto: "Ready for tomorrow",
    lrn_st_da_caricare: "Charge recommended",
    lrn_st_in_apprendimento: "Learning",
    lrn_st_disattivo: "Alert disabled",
    lrn_nessun_dato: "No data",
    h3_unita_visualizzazione: "Unità e visualizzazione",
    lbl_dist_unit: "Unità distanza",
    lbl_currency: "Valuta",
    lbl_fx_gbp: "Tasso EUR→GBP",
    lbl_dec_sep: "Separatore decimali",
    opt_dec_locale: "Locale (lingua)",
    opt_dec_comma: "Virgola (1.234,56)",
    opt_dec_dot: "Punto (1,234.56)",
    note_display_only: "Solo visualizzazione pannello: sensori e storico restano in km/€.",

    lbl_viaggio_in_corso: "Trip in progress",
    lbl_wallbox_ora: "Wallbox now",
    lbl_carburante_evitato: "Fuel avoided",
    lbl_tagliandi: "+ Services",
    lbl_bollo: "+ Road tax",
    lbl_consumata_oggi: "Consumed today",
    lbl_kwh_usati_oggi: "kWh used today",
    lbl_km_oggi: "Km today",
    lbl_ricaricati_oggi: "Charged today",
    lbl_ricariche_oggi: "Charges today",
    lbl_ricariche_mensili: "Monthly charges",
    lbl_data: "Date",
    lbl_energia: "Energy",
    lbl_batteria: "Battery",
    lbl_media: "Average",
    lbl_costo_eff: "Cost · Eff.",
    lbl_casa_wallbox: "Home (wallbox)",
    lbl_fotovoltaico: "Solar",
    lbl_colonnine: "Public chargers",
    lbl_dalla_rete_ac: "From grid (AC)",
    lbl_in_batteria: "Into battery",
    lbl_dispersa: "Lost",
    lbl_efficienza: "Efficiency",
    lbl_prossimo_km: "Next (km)",
    lbl_speso_finora: "Spent so far",
    lbl_scadenza_a_km: "Due by km",
    lbl_scadenza_a_data: "Due by date",
    lbl_ultimo_cambio_a: "Last change at",
    lbl_prossimo_cambio: "Next change",
    lbl_ultimo_cambio_km: "Last change (km)",
    lbl_scadenza_a_data_opz: "Due by date (opt.)",
    lbl_scadenza: "Due",
    lbl_costo_annuo: "Annual cost",
    "lbl_termica_teorica_450_×_tagliandi": "Theoretical ICE (450 € × services)",
    lbl_spesa_reale_ev: "Actual EV cost",
    lbl_risparmio_tagliandi: "Service savings",
    lbl_risparmio_bollo: "Road-tax savings",
    lbl_mese: "Month",
    lbl_anno: "Year",
    lbl_km_miei_dall_attivazione: "My km (since activation)",
    lbl_prezzo_carburante: "Fuel price",
    lbl_risparmiato_col_fv: "Saved with solar",
    lbl_energia_dal_fv: "Energy from solar",
    lbl_ricaricato_fv_questo_mese: "Solar charged this month",
    lbl_energia_fv_totale: "Total solar energy",
    lbl_temperatura_esterna: "Outdoor temperature",
    lbl_consumo_attuale: "Current consumption",
    lbl_migliore: "Best",
    lbl_peggiore: "Worst",
    lbl_energia_casa_totale: "Home energy (total)",
    lbl_servizio_notify: "Notify service",
    lbl_attivo: "Active",
    lbl_inizio: "Start",
    lbl_fine: "End",
    lbl_soc_obiettivo: "Target SoC %",
    lbl_giorni: "Days",
    lbl_orario: "Time",
    lbl_soglia: "Threshold",
    lbl_dalle: "From",
    lbl_alle: "To",
    lbl_costo_casa: "Home cost",
    lbl_costo_colonnina: "Public charger cost",
    lbl_costo_fotovoltaico: "Solar cost",
    lbl_obiettivo_ricarica: "Charge target",
    lbl_capacità: "Capacity",
    lbl_soh_ufficiale: "Official SOH",
    lbl_costo_assicurazione: "Insurance cost",
    lbl_servizio_notify_2: "Notify service",
    lbl_preavviso_scadenze: "Deadline reminder",
    lbl_lingua_pannello: "Panel language",
    lbl_potenza_ora: "Power now",
    lbl_corrente: "Current",
    lbl_tensione: "Voltage",
    lbl_temperatura: "Temperature",
    lbl_motivo_limite: "Limit reason",
    lbl_tempo_di_ricarica: "Charge time",
    lbl_potenza_wallbox: "Wallbox power",
    lbl_energia_totale: "Total energy",
    lbl_limite: "Limit",
    lbl_tempo_stimato: "Estimated time",
    lbl_orario_stimato: "Estimated time",
    lbl_costo_stimato: "Estimated cost",
    lbl_consumo_casa: "Home consumption",
    lbl_soglia_contatore: "Meter threshold",
    lbl_ampere_wallbox: "Wallbox amps",
    lbl_attiva: "Active",
    lbl_limite_adesso: "Limit now",
    lbl_fascia_piena: "Full band",
    lbl_batteria_solo_senza_sole: "Battery only without sun",
    lbl_surplus_rete: "Grid surplus",
    lbl_prelievo_rete: "Grid draw",
    lbl_ampere_impostati: "Amps set",
    opt_tutti_gli_anni: "All years",
    opt_tutti_i_mesi: "All months",
    opt_casa: "Home",
    opt_fotovoltaico: "Solar",
    opt_pubblica: "Public",
    opt_manuale: "Manual",
    opt_tagliando: "Service",
    opt_cambio_gomme: "Tyre change",
    opt_riparazione: "Repair",
    opt_altro: "Other",
    opt_settimana: "Week",
    opt_mese: "Month",
    opt_stagione: "Season",
    opt_tutto: "All",
    opt_automatica_home_assistant: "Automatic (Home Assistant)",
    note_stima_verso_il_obiettivo_configurato_con: "Estimate towards the configured target %. With the car not charging it shows the last state.",
    note_sopra_la_soglia_10_min_ridotta_a_sotto_l: "Above the threshold for 10 min → Reduced A; below 80% for 15 min → Max A. Sensor/meter in <b>Settings → Home balancing</b>.",
    note_fuori_fascia_la_wallbox_è_limitata_alla_: "Outside the band the wallbox is limited to the reduced power. Times in <b>Settings → GSE trial</b>.",
    note_adatta_gli_ampere_per_tenere_il_prelievo: "Adjusts the amps to keep grid draw ~0. With <b>Battery only without sun</b> the car charges on <b>pure solar</b> by day; the battery kicks in only when the grid imports (evening/night). Sensors in <b>Settings → Solar</b>.",
    ph_es_colonnina_dc_autostrada: "e.g. DC charger",
    ph_es_60000: "e.g. 60000",
    ttl_filtra_settimana: "Filter: week",
    ttl_filtra_mese: "Filter: month",
    ttl_filtra_anno: "Filter: year",
    note_confronto: "The <b>since installation</b> comparison is the most reliable: both sides come from real data\n      (km driven with the integration active vs recorded charges). The <b>total</b> one depends on the\n      kWh/€ you entered in Settings → Prices. Both use the km <b>since activation</b>, not the\n      full odometer: kilometres already driven by others (used car) do not enter the comparison.",
    note_crea: "Notifications (start, charge finished, low battery) are sent by the integration itself: no automations needed. If you still have the old \"Renault EV Center\" automations, delete them in Settings → Automations to avoid duplicate notifications. Ready-made examples in examples/.",
    mesi: "January|February|March|April|May|June|July|August|September|October|November|December",
    lbl_nt_start: "Start title",
    lbl_nt_end_title: "Finished title",
    lbl_nt_end_body: "Finished message",
    ph_nt_body: "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}",
    btn_notify_save: "Save texts",
   nt_sum: "Daily summary",
   nt_start: "Charging started notification",
   nt_end: "Charging finished notification",
   nt_low: "Low battery reminder",
   nt_deadline: "Deadline reminder",
   nt_time_saved: "Time saved",
    nt_ready: "Car ready",
    lbl_prova_notifiche: "Send a test notification (sample data)",
    note_nt_vars: "Variables: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Empty = default text.",
    toast_notify_saved: "Texts saved",
    h3_backup: "Data backup",
    btn_export_data: "Export all data",
    btn_import_data: "Import from file",
    note_backup: "One JSON file with trips, charges, history and counters. Importing it on another installation replaces the data.",
    toast_export_ok: "Backup downloaded",
    toast_import_ok: "Data imported",
    toast_import_err: "Invalid file or failed operation",
    confirm_import: "Replace all data with the file content? This cannot be undone.",
    h3_zone_ricariche: "Charge zones",
    btn_salva_zone: "Save zones",
    note_zone: "Charges in these zones count as public, with the price you set. Home stays the zone for wallbox balancing and solar.",
    toast_zone_salvate: "Zones saved",
    mode_dark: "Dark",
    mode_light: "Light",
    theme_ev: "EV Center",
    theme_blu: "Blue Megane",
    theme_giallo: "R5 Yellow",
    theme_verde: "R4 Green",
    theme_aviation: "Aviation Grey",
    chip_in_carica: "Charging",
    chip_non_in_carica: "Not charging",
    state_in_carica: "Charging",
    state_non_in_carica: "Not charging",
    chip_collegata: "Plugged in",
    chip_scollegata: "Unplugged",
    state_collegata: "Plugged in",
    state_scollegata: "Unplugged",
    wb_attiva: "Wallbox active",
    st_available: "Ready",
    st_charging: "Charging",
    st_preparing: "Preparing",
    st_suspended: "Paused",
    st_finishing: "Finishing",
    st_faulted: "Error",
    st_idle: "Idle",
    st_connected: "Connected",
    st_disconnected: "Disconnected",
    st_completed: "Complete",
    st_error: "Error",
    st_need_auth: "Connected, waiting",
    st_paused: "Paused",
    st_locked: "Locked",
    toast_no_ac: "No car A/C command found",
    toast_no_start: "No charge-start found (map 'Charge start button' in Settings)",
    toast_no_wb_start: "Wallbox start command not found (configure the wallbox)",
    toast_no_wb_stop: "Wallbox stop not mapped (Settings → Wallbox → Charge stop)",
    toast_no_horn: "Horn not mapped (Settings → Commands)",
    toast_no_lights: "Lights not mapped (Settings → Commands)",
    toast_kwh: "Enter the kWh",
    confirm_del_charge: "Delete this charge?",
    btn_save_charge: "Save changes",
    btn_add_charge: "Log charge",
    ttl_edit_charge: "Edit",
    ttl_del_charge: "Delete",
    ttl_split_charge: "Split",
    toast_charge_split: "Charge split",
    ph_cerca: "Search…",
    cal_today: "Today",
    toast_charge_added: "Charge logged",
    toast_charge_updated: "Charge updated",
    toast_charge_deleted: "Charge deleted",
    toast_no_stop: "Charge stop not mapped (Settings → Wallbox)",
  },
  fr: {
    nav_p1: "Aperçu", nav_p2: "Trajets", nav_p3: "Statistiques", nav_p4: "Recharges",
    nav_p11: "Wallbox", nav_p5: "Santé batterie", nav_p6: "Entretien", nav_p7: "Économies",
    nav_p8: "Extra", nav_p9: "Automatisations", nav_p10: "Réglages",
    h3_comandi_renault: "Commandes Renault",
    h3_efficienza: "Efficacité",
    h3_oggi_a_colpo_d_occhio: "Aujourd'hui en un coup d'œil",
    h3_ultima_ricarica: "Dernière recharge",
    h3_km_percorsi_7_giorni: "Km parcourus (7 jours)",
    h3_cronologia_posizione: "Historique de position",
    h3_automazioni_attive: "Automatisations actives",
    h3_scadenze_e_manutenzione: "Échéances et entretien",
    h3_archivio: "Archives",
    h3_dettaglio_viaggi_recenti: "Détail des trajets récents",
    h3_energia_caricata_differenziata: "Énergie rechargée par source",
    h3_percorrenza: "Kilométrage",
    h3_rotte_consumo_per_zona: "Itinéraires (consommation par zone)",
    h3_storico_mensile_tutti_gli_anni: "Historique mensuel (toutes années)",
    h3_aggiungi_ricarica_manuale: "Ajouter une recharge manuelle",
    ttl_km_ricarica: "km parcourus avec cette recharge : servent à la comparaison des économies",
    h3_distribuzione_ricariche: "Répartition des recharges",
    h3_storico_ricariche: "Historique des recharges",
    h3_soh_ufficiale: "SOH officiel ",
    h3_soh_stimato: "SOH estimé",
    h3_kwh_per_1: "kWh par 1 %",
    h3_dove_finisce_l_energia: "Où va l'énergie",
    h3_sessioni_analizzate: "Sessions analysées",
    h3_tagliando: "Révision",
    h3_cambio_gomme: "Changement de pneus",
    h3_assicurazione: "Assurance",
    h3_registra_intervento: "Enregistrer une intervention",
    h3_interventi_registrati: "Interventions enregistrées",
    h3_risparmio_manutenzione: "Économies d'entretien",
    h3_termica_vs_elettrica: "Thermique vs électrique",
    h3_confronto_costi: "Comparaison des coûts",
    h3_risparmio_per_periodo: "Économies par période",
    h3_fotovoltaico: "Photovoltaïque",
    h3_come_si_calcola: "Comment c'est calculé",
    h3_affidabilità_del_confronto: "Fiabilité de la comparaison",
    h3_vampire_drain: "Décharge à l'arrêt",
    h3_co2_evitata: "CO2 évitée",
    h3_scadenze: "Échéances",
    h3_meteo_vs_consumi: "Météo vs consommation",
    h3_top_e_stop_mese: "Top & Stop \u00B7 mois",
    h3_consumi_vs_temperatura: "Consommation vs température",
    h3_consumi_per_fascia: "Consommation par plage",
    h3_trend_mensile_kwh_100km: "Tendance mensuelle kWh/100km",
    h3_efficienza_per_zona: "Efficacité par zone",
    h3_vampire_drain_7_gg: "Décharge à l'arrêt (7 j)",
    h3_costo_ricarica_mese: "Coût de recharge \u00B7 mois",
    h3_prezzo_medio_kwh: "Prix moyen \u20AC/kWh",
    h3_risparmio_vs_termica: "Économies vs thermique",
    h3_orario_di_partenza: "Heure de départ",
    h3_note: "Notes",
    h3_notifiche: "Notifications",
    h3_programma_ricarica: "Programme de recharge",
    h3_programma_clima: "Programme climatisation",
    h3_avviso_batteria_bassa: "Alerte batterie faible",
    h3_come_si_cambiano_i_parametri: "Comment modifier les paramètres",
    h3_prezzi_energia: "Prix de l'énergie",
    h3_batteria: "Batterie",
    h3_reset_e_export: "Réinitialiser & exporter",
    h3_palette_colori_renault: "Palette (couleurs Renault)",
    h3_automazioni: "Automatisations",
    h3_stato_wallbox: "État de la wallbox",
    h3_sessione_corrente: "Session en cours",
    h3_stima_ricarica: "Estimation de recharge",
    h3_potenza_wallbox_48_h: "Puissance wallbox (48 h)",
    h3_bilanciamento_casa: "Équilibrage maison",
    h3_sperimentazione_gse: "Expérimentation GSE",
    h3_bilanciamento_fotovoltaico: "Équilibrage solaire",
    h3_lingua: "Langue",
    h3_aspetto_lingua: "Apparence et langue",
        nav_p12: "Prêt au départ",
    h3_apprendimento: "Prêt au départ",
    lrn_st_pronto: "Prêt pour demain",
    lrn_st_da_caricare: "Charge recommandée",
    lrn_st_in_apprendimento: "Apprentissage",
    lrn_st_disattivo: "Alerte désactivée",
    lrn_nessun_dato: "Aucune donnée",
    h3_unita_visualizzazione: "Unités et affichage",
    lbl_dist_unit: "Unité de distance",
    lbl_currency: "Devise",
    lbl_fx_gbp: "Taux EUR→GBP",
    lbl_dec_sep: "S?parateur d?cimal",
    opt_dec_locale: "Locale (langue)",
    opt_dec_comma: "Virgule (1.234,56)",
    opt_dec_dot: "Point (1,234.56)",
    note_display_only: "Affichage panneau uniquement : capteurs et historique restent en km/€.",

    lbl_viaggio_in_corso: "Trajet en cours",
    lbl_wallbox_ora: "Wallbox maintenant",
    lbl_carburante_evitato: "Carburant évité",
    lbl_tagliandi: "+ Révisions",
    lbl_bollo: "+ Taxe auto",
    lbl_consumata_oggi: "Consommé aujourd'hui",
    lbl_kwh_usati_oggi: "kWh utilisés aujourd'hui",
    lbl_km_oggi: "Km aujourd'hui",
    lbl_ricaricati_oggi: "Rechargés aujourd'hui",
    lbl_ricariche_oggi: "Recharges aujourd'hui",
    lbl_ricariche_mensili: "Recharges mensuelles",
    lbl_data: "Date",
    lbl_energia: "Énergie",
    lbl_batteria: "Batterie",
    lbl_media: "Moyenne",
    lbl_costo_eff: "Coût · Eff.",
    lbl_casa_wallbox: "Maison (wallbox)",
    lbl_fotovoltaico: "Photovoltaïque",
    lbl_colonnine: "Bornes publiques",
    lbl_dalla_rete_ac: "Depuis le réseau (AC)",
    lbl_in_batteria: "Dans la batterie",
    lbl_dispersa: "Perdue",
    lbl_efficienza: "Efficacité",
    lbl_prossimo_km: "Prochain (km)",
    lbl_speso_finora: "Dépensé jusqu'ici",
    lbl_scadenza_a_km: "Échéance en km",
    lbl_scadenza_a_data: "Échéance par date",
    lbl_ultimo_cambio_a: "Dernier changement à",
    lbl_prossimo_cambio: "Prochain changement",
    lbl_ultimo_cambio_km: "Dernier changement (km)",
    lbl_scadenza_a_data_opz: "Échéance par date (opt.)",
    lbl_scadenza: "Échéance",
    lbl_costo_annuo: "Coût annuel",
    "lbl_termica_teorica_450_×_tagliandi": "Thermique théorique (450 € × révisions)",
    lbl_spesa_reale_ev: "Coût réel VE",
    lbl_risparmio_tagliandi: "Économies révisions",
    lbl_risparmio_bollo: "Économies taxe auto",
    lbl_mese: "Mois",
    lbl_anno: "Année",
    lbl_km_miei_dall_attivazione: "Mes km (depuis l'activation)",
    lbl_prezzo_carburante: "Prix du carburant",
    lbl_risparmiato_col_fv: "Économisé avec le PV",
    lbl_energia_dal_fv: "Énergie du PV",
    lbl_ricaricato_fv_questo_mese: "Rechargé PV ce mois",
    lbl_energia_fv_totale: "Énergie PV totale",
    lbl_temperatura_esterna: "Température extérieure",
    lbl_consumo_attuale: "Consommation actuelle",
    lbl_migliore: "Meilleur",
    lbl_peggiore: "Pire",
    lbl_energia_casa_totale: "Énergie maison (totale)",
    lbl_servizio_notify: "Service notify",
    lbl_attivo: "Actif",
    lbl_inizio: "Début",
    lbl_fine: "Fin",
    lbl_soc_obiettivo: "SoC cible %",
    lbl_giorni: "Jours",
    lbl_orario: "Heure",
    lbl_soglia: "Seuil",
    lbl_dalle: "De",
    lbl_alle: "À",
    lbl_costo_casa: "Coût maison",
    lbl_costo_colonnina: "Coût borne",
    lbl_costo_fotovoltaico: "Coût photovoltaïque",
    lbl_obiettivo_ricarica: "Objectif de recharge",
    lbl_capacità: "Capacité",
    lbl_soh_ufficiale: "SOH officiel",
    lbl_costo_assicurazione: "Coût assurance",
    lbl_servizio_notify_2: "Service notify",
    lbl_preavviso_scadenze: "Rappel des échéances",
    lbl_lingua_pannello: "Langue du panneau",
    lbl_potenza_ora: "Puissance actuelle",
    lbl_corrente: "Courant",
    lbl_tensione: "Tension",
    lbl_temperatura: "Température",
    lbl_motivo_limite: "Raison de la limite",
    lbl_tempo_di_ricarica: "Temps de recharge",
    lbl_potenza_wallbox: "Puissance wallbox",
    lbl_energia_totale: "Énergie totale",
    lbl_limite: "Limite",
    lbl_tempo_stimato: "Temps estimé",
    lbl_orario_stimato: "Heure estimée",
    lbl_costo_stimato: "Coût estimé",
    lbl_consumo_casa: "Consommation maison",
    lbl_soglia_contatore: "Seuil du compteur",
    lbl_ampere_wallbox: "Ampères wallbox",
    lbl_attiva: "Active",
    lbl_limite_adesso: "Limite actuelle",
    lbl_fascia_piena: "Plage pleine",
    lbl_batteria_solo_senza_sole: "Batterie uniquement sans soleil",
    lbl_surplus_rete: "Surplus réseau",
    lbl_prelievo_rete: "Prélèvement réseau",
    lbl_ampere_impostati: "Ampères définis",
    opt_tutti_gli_anni: "Toutes les années",
    opt_tutti_i_mesi: "Tous les mois",
    opt_casa: "Maison",
    opt_fotovoltaico: "Photovoltaïque",
    opt_pubblica: "Publique",
    opt_manuale: "Manuelle",
    opt_tagliando: "Révision",
    opt_cambio_gomme: "Changement de pneus",
    opt_riparazione: "Réparation",
    opt_altro: "Autre",
    opt_settimana: "Semaine",
    opt_mese: "Mois",
    opt_stagione: "Saison",
    opt_tutto: "Tout",
    opt_automatica_home_assistant: "Automatique (Home Assistant)",
    note_stima_verso_il_obiettivo_configurato_con: "Estimation vers le % cible configuré. Si la voiture ne charge pas, affiche le dernier état.",
    note_sopra_la_soglia_10_min_ridotta_a_sotto_l: "Au-dessus du seuil pendant 10 min → A réduits ; sous 80% pendant 15 min → A max. Capteur/compteur dans <b>Réglages → Équilibrage maison</b>.",
    note_fuori_fascia_la_wallbox_è_limitata_alla_: "Hors plage, la wallbox est limitée à la puissance réduite. Horaires dans <b>Réglages → Expérimentation GSE</b>.",
    note_adatta_gli_ampere_per_tenere_il_prelievo: "Ajuste les ampères pour maintenir le prélèvement réseau ~0. Avec <b>Batterie seule sans soleil</b>, la voiture charge en <b>solaire pur</b> le jour ; la batterie n'intervient que lorsque le réseau importe (soir/nuit). Capteurs dans <b>Réglages → Photovoltaïque</b>.",
    ph_es_colonnina_dc_autostrada: "ex. borne DC",
    ph_es_60000: "ex. 60000",
    ttl_filtra_settimana: "Filtrer : semaine",
    ttl_filtra_mese: "Filtrer : mois",
    ttl_filtra_anno: "Filtrer : année",
    note_confronto: "La comparaison <b>depuis l'installation</b> est la plus fiable : les deux côtés viennent de données réelles\n      (km parcourus avec l'intégration active contre recharges enregistrées). La <b>totale</b> dépend des\n      kWh/€ saisis dans Réglages → Prix. Les deux utilisent les km <b>depuis l'activation</b>, pas\n      l'odomètre complet : les kilomètres déjà parcourus par d'autres (voiture d'occasion) n'entrent pas dans la comparaison.",
    note_crea: "Les notifications (début, recharge terminée, batterie faible) sont envoyées par l'intégration : aucune automatisation nécessaire. Si tu as encore les anciennes automatisations « Renault EV Center », supprime-les dans Réglages → Automatisations pour éviter les doublons. Exemples prêts dans examples/.",
    mesi: "Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre",
    lbl_nt_start: "Titre de début",
    lbl_nt_end_title: "Titre de fin",
    lbl_nt_end_body: "Message de fin",
    ph_nt_body: "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 {costo:.2f} €",
    btn_notify_save: "Enregistrer les textes",
   nt_sum: "Résumé quotidien",
   nt_start: "Notification début de charge",
   nt_end: "Notification fin de charge",
   nt_low: "Rappel batterie faible",
   nt_deadline: "Rappel des échéances",
   nt_time_saved: "Heure enregistrée",
    nt_ready: "Voiture prête",
    lbl_prova_notifiche: "Envoyer une notification de test (données d'exemple)",
    note_nt_vars: "Variables : {zona} {kwh} {durata} {soc0} {soc1} {costo}. Vide = texte par défaut.",
    toast_notify_saved: "Textes enregistrés",
    h3_backup: "Sauvegarde",
    btn_export_data: "Exporter toutes les données",
    btn_import_data: "Importer depuis un fichier",
    note_backup: "Un seul fichier JSON avec trajets, recharges, historique et compteurs. L'import sur une autre installation remplace les données.",
    toast_export_ok: "Sauvegarde téléchargée",
    toast_import_ok: "Données importées",
    toast_import_err: "Fichier invalide ou opération échouée",
    confirm_import: "Remplacer toutes les données par celles du fichier ? Action irréversible.",
    h3_zone_ricariche: "Zones de recharge",
    btn_salva_zone: "Enregistrer les zones",
    note_zone: "Les recharges dans ces zones comptent comme publiques, avec le prix indiqué. Home reste la zone de l'équilibrage wallbox et du solaire.",
    toast_zone_salvate: "Zones enregistrées",
    mode_dark: "Sombre",
    mode_light: "Clair",
    theme_ev: "EV Center",
    theme_blu: "Bleu Mégane",
    theme_giallo: "Jaune R5",
    theme_verde: "Vert R4",
    theme_aviation: "Gris Aviation",
    chip_in_carica: "En charge",
    chip_non_in_carica: "Pas en charge",
    state_in_carica: "En charge",
    state_non_in_carica: "Pas en charge",
    chip_collegata: "Branchée",
    chip_scollegata: "Débranchée",
    state_collegata: "Branchée",
    state_scollegata: "Débranchée",
    wb_attiva: "Wallbox active",
    st_available: "Prête",
    st_charging: "En charge",
    st_preparing: "Préparation",
    st_suspended: "En pause",
    st_finishing: "Finalisation",
    st_faulted: "Erreur",
    st_idle: "Inactive",
    st_connected: "Connectée",
    st_disconnected: "Déconnectée",
    st_completed: "Terminée",
    st_error: "Erreur",
    st_need_auth: "Connectée, en attente",
    st_paused: "En pause",
    st_locked: "Verrouillée",
    toast_no_ac: "Aucune commande A/C de la voiture trouvée",
    toast_no_start: "Aucun démarrage de recharge trouvé (mappe « Bouton démarrer recharge » dans Réglages)",
    toast_no_wb_start: "Commande de démarrage wallbox introuvable (configurez la wallbox)",
    toast_no_wb_stop: "Arrêt wallbox non mappé (Réglages → Wallbox → Arrêt recharge)",
    toast_no_horn: "Klaxon non mappé (Réglages → Commandes)",
    toast_no_lights: "Feux non mappés (Réglages → Commandes)",
    toast_kwh: "Saisissez les kWh",
    confirm_del_charge: "Supprimer cette recharge ?",
    btn_save_charge: "Enregistrer",
    btn_add_charge: "Enregistrer la recharge",
    ttl_edit_charge: "Modifier",
    ttl_del_charge: "Supprimer",
    ttl_split_charge: "Séparer",
    toast_charge_split: "Recharge séparée",
    ph_cerca: "Rechercher…",
    cal_today: "Aujourd'hui",
    toast_charge_added: "Recharge enregistrée",
    toast_charge_updated: "Recharge modifiée",
    toast_charge_deleted: "Recharge supprimée",
    toast_no_stop: "Arrêt recharge non mappé (Réglages → Wallbox)",
  },
  es: {
    nav_p1: "Resumen",
    nav_p2: "Viajes",
    nav_p3: "Estadísticas",
    nav_p4: "Recargas",
    nav_p11: "Wallbox",
    nav_p5: "Salud batería",
    nav_p6: "Mantenimiento",
    nav_p7: "Ahorros",
    nav_p8: "Extra",
    nav_p9: "Automatizaciones",
    nav_p10: "Ajustes",
    h3_comandi_renault: "Comandos Renault",
    h3_efficienza: "Eficiencia",
    h3_oggi_a_colpo_d_occhio: "Hoy de un vistazo",
    h3_ultima_ricarica: "Última recarga",
    h3_km_percorsi_7_giorni: "Distancia recorrida (7 días)",
    h3_cronologia_posizione: "Historial de ubicación",
    h3_automazioni_attive: "Automatizaciones activas",
    h3_scadenze_e_manutenzione: "Vencimientos y mantenimiento",
    h3_archivio: "Archivo",
    h3_dettaglio_viaggi_recenti: "Detalle de viajes recientes",
    h3_energia_caricata_differenziata: "Energía cargada por origen",
    h3_percorrenza: "Kilometraje",
    h3_rotte_consumo_per_zona: "Rutas (consumo por zona)",
    h3_storico_mensile_tutti_gli_anni: "Historial mensual (todos los años)",
    h3_aggiungi_ricarica_manuale: "Añadir recarga manual",
    ttl_km_ricarica: "km recorridos con esta recarga: se usan en la comparación de ahorro",
    h3_distribuzione_ricariche: "Distribución de recargas",
    h3_storico_ricariche: "Historial de recargas",
    h3_soh_ufficiale: "SOH oficial",
    h3_soh_stimato: "SOH estimado",
    h3_kwh_per_1: "kWh por 1%",
    h3_dove_finisce_l_energia: "Dónde va la energía",
    h3_sessioni_analizzate: "Sesiones analizadas",
    h3_tagliando: "Revisión",
    h3_cambio_gomme: "Cambio de neumáticos",
    h3_assicurazione: "Seguro",
    h3_registra_intervento: "Registrar mantenimiento",
    h3_interventi_registrati: "Mantenimientos registrados",
    h3_risparmio_manutenzione: "Ahorro en mantenimiento",
    h3_termica_vs_elettrica: "Térmico vs eléctrico",
    h3_confronto_costi: "Comparación de costes",
    h3_risparmio_per_periodo: "Ahorro por periodo",
    h3_fotovoltaico: "Solar",
    h3_come_si_calcola: "Cómo se calcula",
    h3_affidabilità_del_confronto: "Fiabilidad de la comparación",
    h3_vampire_drain: "Descarga parásita",
    h3_co2_evitata: "CO2 evitada",
    h3_scadenze: "Vencimientos",
    h3_meteo_vs_consumi: "Clima vs consumo",
    h3_top_e_stop_mese: "Top & Stop · mes",
    h3_consumi_vs_temperatura: "Consumo vs temperatura",
    h3_consumi_per_fascia: "Consumo por franja",
    h3_trend_mensile_kwh_100km: "Tendencia mensual kWh/100km",
    h3_efficienza_per_zona: "Eficiencia por zona",
    h3_vampire_drain_7_gg: "Descarga parásita (7 días)",
    h3_costo_ricarica_mese: "Coste de recarga · mes",
    h3_prezzo_medio_kwh: "Precio medio €/kWh",
    h3_risparmio_vs_termica: "Ahorro vs gasolina",
    h3_orario_di_partenza: "Hora de salida",
    h3_note: "Notas",
    h3_notifiche: "Notificaciones",
    h3_programma_ricarica: "Programa de recarga",
    h3_programma_clima: "Programa de clima",
    h3_avviso_batteria_bassa: "Aviso batería baja",
    h3_come_si_cambiano_i_parametri: "Cómo cambiar los parámetros",
    h3_prezzi_energia: "Precios de energía",
    h3_batteria: "Batería",
    h3_reset_e_export: "Reinicio y exportación",
    h3_palette_colori_renault: "Paleta (colores Renault)",
    h3_automazioni: "Automatizaciones",
    h3_stato_wallbox: "Estado wallbox",
    h3_sessione_corrente: "Sesión actual",
    h3_stima_ricarica: "Estimación de recarga",
    h3_potenza_wallbox_48_h: "Potencia wallbox (48 h)",
    h3_bilanciamento_casa: "Balanceo del hogar",
    h3_sperimentazione_gse: "Prueba GSE",
    h3_bilanciamento_fotovoltaico: "Balanceo solar",
    h3_lingua: "Idioma",
    h3_aspetto_lingua: "Aspecto e idioma",
        nav_p12: "Listo para salir",
    h3_apprendimento: "Listo para salir",
    lrn_st_pronto: "Listo para mañana",
    lrn_st_da_caricare: "Carga recomendada",
    lrn_st_in_apprendimento: "Aprendiendo",
    lrn_st_disattivo: "Aviso desactivado",
    lrn_nessun_dato: "Sin datos",
    h3_unita_visualizzazione: "Unidades y visualización",
    lbl_dist_unit: "Unidad de distancia",
    lbl_currency: "Moneda",
    lbl_fx_gbp: "Tasa EUR→GBP",
    lbl_dec_sep: "Separador decimal",
    opt_dec_locale: "Local (idioma)",
    opt_dec_comma: "Coma (1.234,56)",
    opt_dec_dot: "Punto (1,234.56)",
    note_display_only: "Solo visualización del panel: sensores e historial siguen en km/€.",

    lbl_viaggio_in_corso: "Viaje en curso",
    lbl_wallbox_ora: "Wallbox ahora",
    lbl_carburante_evitato: "Combustible evitado",
    lbl_tagliandi: "+ Revisiones",
    lbl_bollo: "+ Impuesto",
    lbl_consumata_oggi: "Consumido hoy",
    lbl_kwh_usati_oggi: "kWh usados hoy",
    lbl_km_oggi: "Km hoy",
    lbl_ricaricati_oggi: "Cargado hoy",
    lbl_ricariche_oggi: "Recargas hoy",
    lbl_ricariche_mensili: "Recargas mensuales",
    lbl_data: "Fecha",
    lbl_energia: "Energía",
    lbl_batteria: "Batería",
    lbl_media: "Media",
    lbl_costo_eff: "Coste · Efic.",
    lbl_casa_wallbox: "Casa (wallbox)",
    lbl_fotovoltaico: "Solar",
    lbl_colonnine: "Puntos de carga",
    lbl_dalla_rete_ac: "De la red (AC)",
    lbl_in_batteria: "A la batería",
    lbl_dispersa: "Perdida",
    lbl_efficienza: "Eficiencia",
    lbl_prossimo_km: "Próximo (km)",
    lbl_speso_finora: "Gastado hasta ahora",
    lbl_scadenza_a_km: "Vence por km",
    lbl_scadenza_a_data: "Vence por fecha",
    lbl_ultimo_cambio_a: "Último cambio a",
    lbl_prossimo_cambio: "Próximo cambio",
    lbl_ultimo_cambio_km: "Último cambio (km)",
    lbl_scadenza_a_data_opz: "Vence por fecha (opc.)",
    lbl_scadenza: "Vence",
    lbl_costo_annuo: "Coste anual",
    "lbl_termica_teorica_450_×_tagliandi": "Térmico teórico (450 € × revisiones)",
    lbl_spesa_reale_ev: "Coste real EV",
    lbl_risparmio_tagliandi: "Ahorro en revisiones",
    lbl_risparmio_bollo: "Ahorro en impuesto",
    lbl_mese: "Mes",
    lbl_anno: "Año",
    lbl_km_miei_dall_attivazione: "Mis km (desde activación)",
    lbl_prezzo_carburante: "Precio combustible",
    lbl_risparmiato_col_fv: "Ahorrado con solar",
    lbl_energia_dal_fv: "Energía solar",
    lbl_ricaricato_fv_questo_mese: "Solar cargado este mes",
    lbl_energia_fv_totale: "Energía solar total",
    lbl_temperatura_esterna: "Temperatura exterior",
    lbl_consumo_attuale: "Consumo actual",
    lbl_migliore: "Mejor",
    lbl_peggiore: "Peor",
    lbl_energia_casa_totale: "Energía hogar (total)",
    lbl_servizio_notify: "Servicio de notificación",
    lbl_attivo: "Activo",
    lbl_inizio: "Inicio",
    lbl_fine: "Fin",
    lbl_soc_obiettivo: "SoC objetivo %",
    lbl_giorni: "Días",
    lbl_orario: "Hora",
    lbl_soglia: "Umbral",
    lbl_dalle: "Desde",
    lbl_alle: "Hasta",
    lbl_costo_casa: "Coste hogar",
    lbl_costo_colonnina: "Coste punto de carga",
    lbl_costo_fotovoltaico: "Coste solar",
    lbl_obiettivo_ricarica: "Objetivo de recarga",
    lbl_capacità: "Capacidad",
    lbl_soh_ufficiale: "SOH oficial",
    lbl_costo_assicurazione: "Coste del seguro",
    lbl_servizio_notify_2: "Servicio de notificación",
    lbl_preavviso_scadenze: "Aviso de vencimientos",
    lbl_lingua_pannello: "Idioma del panel",
    lbl_potenza_ora: "Potencia ahora",
    lbl_corrente: "Corriente",
    lbl_tensione: "Voltaje",
    lbl_temperatura: "Temperatura",
    lbl_motivo_limite: "Motivo del límite",
    lbl_tempo_di_ricarica: "Tiempo de recarga",
    lbl_potenza_wallbox: "Potencia wallbox",
    lbl_energia_totale: "Energía total",
    lbl_limite: "Límite",
    lbl_tempo_stimato: "Tiempo estimado",
    lbl_orario_stimato: "Hora estimada",
    lbl_costo_stimato: "Coste estimado",
    lbl_consumo_casa: "Consumo del hogar",
    lbl_soglia_contatore: "Umbral del contador",
    lbl_ampere_wallbox: "Amperios wallbox",
    lbl_attiva: "Activa",
    lbl_limite_adesso: "Límite ahora",
    lbl_fascia_piena: "Franja completa",
    lbl_batteria_solo_senza_sole: "Batería solo sin sol",
    lbl_surplus_rete: "Excedente a la red",
    lbl_prelievo_rete: "Consumo de red",
    lbl_ampere_impostati: "Amperios ajustados",
    opt_tutti_gli_anni: "Todos los años",
    opt_tutti_i_mesi: "Todos los meses",
    opt_casa: "Casa",
    opt_fotovoltaico: "Solar",
    opt_pubblica: "Pública",
    opt_manuale: "Manual",
    opt_tagliando: "Revisión",
    opt_cambio_gomme: "Cambio de neumáticos",
    opt_riparazione: "Reparación",
    opt_altro: "Otro",
    opt_settimana: "Semana",
    opt_mese: "Mes",
    opt_stagione: "Temporada",
    opt_tutto: "Todo",
    opt_automatica_home_assistant: "Automática (Home Assistant)",
    note_stima_verso_il_obiettivo_configurato_con: "Estimación hacia el objetivo configurado %. Con el coche sin cargar muestra el último estado.",
    note_sopra_la_soglia_10_min_ridotta_a_sotto_l: "Por encima del umbral durante 10 min → A reducidos; por debajo del 80% durante 15 min → A máximos. Sensor/contador en <b>Ajustes → Balanceo del hogar</b>.",
    note_fuori_fascia_la_wallbox_è_limitata_alla_: "Fuera de la franja la wallbox se limita a la potencia reducida. Horas en <b>Ajustes → Prueba GSE</b>.",
    note_adatta_gli_ampere_per_tenere_il_prelievo: "Ajusta los amperios para mantener el consumo de red ~0. Con <b>Batería solo sin sol</b> el coche carga con <b>solar puro</b> de día; la batería entra solo cuando hay importación de red (tarde/noche). Sensores en <b>Ajustes → Solar</b>.",
    ph_es_colonnina_dc_autostrada: "ej. cargador DC",
    ph_es_60000: "ej. 60000",
    ttl_filtra_settimana: "Filtro: semana",
    ttl_filtra_mese: "Filtro: mes",
    ttl_filtra_anno: "Filtro: año",
    note_confronto: "La comparación <b>desde la instalación</b> es la más fiable: ambos lados vienen de datos reales\n      (km recorridos con la integración activa vs recargas registradas). La <b>total</b> depende de los\n      kWh/€ que introdujiste en Ajustes → Precios. Ambas usan los km <b>desde la activación</b>, no\n      el odómetro completo: los kilómetros ya recorridos por otros (coche usado) no entran en la comparación.",
    note_crea: "Las notificaciones (inicio, recarga terminada, batería baja) las envía la propia integración: no hacen falta automatizaciones. Si aún tienes las antiguas automatizaciones «Renault EV Center», bórralas en Ajustes → Automatizaciones para evitar notificaciones duplicadas. Ejemplos listos en examples/.",
    mesi: "Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre",
    lbl_nt_start: "Título de inicio",
    lbl_nt_end_title: "Título de fin",
    lbl_nt_end_body: "Mensaje de fin",
    ph_nt_body: "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 {costo:.2f} €",
    btn_notify_save: "Guardar textos",
   nt_sum: "Resumen diario",
   nt_start: "Notificación inicio de carga",
   nt_end: "Notificación fin de carga",
   nt_low: "Recordatorio batería baja",
   nt_deadline: "Recordatorio de vencimientos",
   nt_time_saved: "Hora guardada",
    nt_ready: "Coche listo",
    lbl_prova_notifiche: "Enviar una notificación de prueba (datos de ejemplo)",
    note_nt_vars: "Variables: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Vacío = texto por defecto.",
    toast_notify_saved: "Textos guardados",
    h3_backup: "Copia de datos",
    btn_export_data: "Exportar todos los datos",
    btn_import_data: "Importar desde archivo",
    note_backup: "Un solo archivo JSON con viajes, recargas, historial y contadores. Al importarlo en otra instalación se sustituyen los datos.",
    toast_export_ok: "Copia descargada",
    toast_import_ok: "Datos importados",
    toast_import_err: "Archivo no válido u operación fallida",
    confirm_import: "¿Sustituir todos los datos con los del archivo? Operación irreversible.",
    h3_zone_ricariche: "Zonas de recarga",
    btn_salva_zone: "Guardar zonas",
    note_zone: "Las recargas en estas zonas cuentan como públicas, con el precio indicado. Home sigue siendo la zona del balanceo wallbox y del solar.",
    toast_zone_salvate: "Zonas guardadas",
    mode_dark: "Oscuro",
    mode_light: "Claro",
    theme_ev: "EV Center",
    theme_blu: "Azul Mégane",
    theme_giallo: "Amarillo R5",
    theme_verde: "Verde R4",
    theme_aviation: "Gris Aviation",
    chip_in_carica: "Cargando",
    chip_non_in_carica: "Sin cargar",
    state_in_carica: "Cargando",
    state_non_in_carica: "Sin cargar",
    chip_collegata: "Enchufado",
    chip_scollegata: "Desenchufado",
    state_collegata: "Enchufado",
    state_scollegata: "Desenchufado",
    wb_attiva: "Wallbox activa",
    st_available: "Lista",
    st_charging: "Cargando",
    st_preparing: "Preparando",
    st_suspended: "En pausa",
    st_finishing: "Finalizando",
    st_faulted: "Error",
    st_idle: "Inactiva",
    st_connected: "Conectada",
    st_disconnected: "Desconectada",
    st_completed: "Completa",
    st_error: "Error",
    st_need_auth: "Conectada, esperando",
    st_paused: "En pausa",
    st_locked: "Bloqueada",
    toast_no_ac: "No se encontró comando A/C del coche",
    toast_no_start: "No se encontró inicio de recarga (mapea 'Botón iniciar recarga' en Ajustes)",
    toast_no_wb_start: "Comando de inicio de wallbox no encontrado (configura la wallbox)",
    toast_no_wb_stop: "Parada de wallbox no mapeada (Ajustes → Wallbox → Parar recarga)",
    toast_no_horn: "Claxon no mapeado (Ajustes → Comandos)",
    toast_no_lights: "Luces no mapeadas (Ajustes → Comandos)",
    toast_kwh: "Introduce los kWh",
    confirm_del_charge: "¿Eliminar esta recarga?",
    btn_save_charge: "Guardar cambios",
    btn_add_charge: "Registrar recarga",
    ttl_edit_charge: "Editar",
    ttl_del_charge: "Eliminar",
    ttl_split_charge: "Separar",
    toast_charge_split: "Recarga separada",
    ph_cerca: "Buscar…",
    cal_today: "Hoy",
    toast_charge_added: "Recarga registrada",
    toast_charge_updated: "Recarga modificada",
    toast_charge_deleted: "Recarga eliminada",
    toast_no_stop: "Parada de recarga no mapeada (Ajustes → Wallbox)",
  },
  de: {
    nav_p1: "Übersicht",
    nav_p2: "Fahrten",
    nav_p3: "Statistiken",
    nav_p4: "Ladevorgänge",
    nav_p11: "Wallbox",
    nav_p5: "Batteriezustand",
    nav_p6: "Wartung",
    nav_p7: "Ersparnisse",
    nav_p8: "Extra",
    nav_p9: "Automatisierungen",
    nav_p10: "Einstellungen",
    h3_comandi_renault: "Renault-Befehle",
    h3_efficienza: "Effizienz",
    h3_oggi_a_colpo_d_occhio: "Heute auf einen Blick",
    h3_ultima_ricarica: "Letzte Ladung",
    h3_km_percorsi_7_giorni: "Gefahrene Strecke (7 Tage)",
    h3_cronologia_posizione: "Standortverlauf",
    h3_automazioni_attive: "Aktive Automatisierungen",
    h3_scadenze_e_manutenzione: "Fristen & Wartung",
    h3_archivio: "Archiv",
    h3_dettaglio_viaggi_recenti: "Details letzte Fahrten",
    h3_energia_caricata_differenziata: "Geladene Energie nach Quelle",
    h3_percorrenza: "Kilometerstand",
    h3_rotte_consumo_per_zona: "Routen (Verbrauch nach Zone)",
    h3_storico_mensile_tutti_gli_anni: "Monatsverlauf (alle Jahre)",
    h3_aggiungi_ricarica_manuale: "Manuelle Ladung hinzufügen",
    ttl_km_ricarica: "km mit dieser Ladung: werden für den Ersparnisvergleich genutzt",
    h3_distribuzione_ricariche: "Verteilung der Ladevorgänge",
    h3_storico_ricariche: "Ladeverlauf",
    h3_soh_ufficiale: "Offizieller SOH",
    h3_soh_stimato: "Geschätzter SOH",
    h3_kwh_per_1: "kWh pro 1 %",
    h3_dove_finisce_l_energia: "Wohin die Energie geht",
    h3_sessioni_analizzate: "Analysierte Sitzungen",
    h3_tagliando: "Inspektion",
    h3_cambio_gomme: "Reifenwechsel",
    h3_assicurazione: "Versicherung",
    h3_registra_intervento: "Wartung erfassen",
    h3_interventi_registrati: "Erfasste Wartungen",
    h3_risparmio_manutenzione: "Wartungsersparnis",
    h3_termica_vs_elettrica: "Verbrenner vs. Elektro",
    h3_confronto_costi: "Kostenvergleich",
    h3_risparmio_per_periodo: "Ersparnis nach Zeitraum",
    h3_fotovoltaico: "Solar",
    h3_come_si_calcola: "Berechnung",
    h3_affidabilità_del_confronto: "Zuverlässigkeit des Vergleichs",
    h3_vampire_drain: "Ruhestromverlust",
    h3_co2_evitata: "Vermiedenes CO2",
    h3_scadenze: "Fristen",
    h3_meteo_vs_consumi: "Wetter vs. Verbrauch",
    h3_top_e_stop_mese: "Top & Stop · Monat",
    h3_consumi_vs_temperatura: "Verbrauch vs. Temperatur",
    h3_consumi_per_fascia: "Verbrauch nach Zeitfenster",
    h3_trend_mensile_kwh_100km: "Monatstrend kWh/100km",
    h3_efficienza_per_zona: "Effizienz nach Zone",
    h3_vampire_drain_7_gg: "Ruhestromverlust (7 Tage)",
    h3_costo_ricarica_mese: "Ladekosten · Monat",
    h3_prezzo_medio_kwh: "Durchschnittspreis €/kWh",
    h3_risparmio_vs_termica: "Ersparnis vs. Benzin",
    h3_orario_di_partenza: "Abfahrtszeit",
    h3_note: "Notizen",
    h3_notifiche: "Benachrichtigungen",
    h3_programma_ricarica: "Ladeplan",
    h3_programma_clima: "Klimaplan",
    h3_avviso_batteria_bassa: "Warnung bei niedriger Batterie",
    h3_come_si_cambiano_i_parametri: "Parameter ändern",
    h3_prezzi_energia: "Energiepreise",
    h3_batteria: "Batterie",
    h3_reset_e_export: "Zurücksetzen & Export",
    h3_palette_colori_renault: "Palette (Renault-Farben)",
    h3_automazioni: "Automatisierungen",
    h3_stato_wallbox: "Wallbox-Status",
    h3_sessione_corrente: "Aktuelle Sitzung",
    h3_stima_ricarica: "Ladeschätzung",
    h3_potenza_wallbox_48_h: "Wallbox-Leistung (48 h)",
    h3_bilanciamento_casa: "Hauslastausgleich",
    h3_sperimentazione_gse: "GSE-Test",
    h3_bilanciamento_fotovoltaico: "Solarausgleich",
    h3_lingua: "Sprache",
    h3_aspetto_lingua: "Darstellung & Sprache",
        nav_p12: "Bereit zur Abfahrt",
    h3_apprendimento: "Bereit zur Abfahrt",
    lrn_st_pronto: "Bereit für morgen",
    lrn_st_da_caricare: "Laden empfohlen",
    lrn_st_in_apprendimento: "Lernt",
    lrn_st_disattivo: "Warnung aus",
    lrn_nessun_dato: "Keine Daten",
    h3_unita_visualizzazione: "Einheiten & Anzeige",
    lbl_dist_unit: "Entfernungseinheit",
    lbl_currency: "Währung",
    lbl_fx_gbp: "EUR→GBP-Kurs",
    lbl_dec_sep: "Dezimaltrennzeichen",
    opt_dec_locale: "Locale (Sprache)",
    opt_dec_comma: "Komma (1.234,56)",
    opt_dec_dot: "Punkt (1,234.56)",
    note_display_only: "Nur Panel-Anzeige: Sensoren und Verlauf bleiben in km/€.",

    lbl_viaggio_in_corso: "Fahrt läuft",
    lbl_wallbox_ora: "Wallbox jetzt",
    lbl_carburante_evitato: "Vermiedener Kraftstoff",
    lbl_tagliandi: "+ Inspektionen",
    lbl_bollo: "+ Kfz-Steuer",
    lbl_consumata_oggi: "Heute verbraucht",
    lbl_kwh_usati_oggi: "Heute verbrauchte kWh",
    lbl_km_oggi: "Km heute",
    lbl_ricaricati_oggi: "Heute geladen",
    lbl_ricariche_oggi: "Ladungen heute",
    lbl_ricariche_mensili: "Monatliche Ladungen",
    lbl_data: "Datum",
    lbl_energia: "Energie",
    lbl_batteria: "Batterie",
    lbl_media: "Durchschnitt",
    lbl_costo_eff: "Kosten · Eff.",
    lbl_casa_wallbox: "Zuhause (Wallbox)",
    lbl_fotovoltaico: "Solar",
    lbl_colonnine: "Öffentliche Ladesäulen",
    lbl_dalla_rete_ac: "Aus dem Netz (AC)",
    lbl_in_batteria: "In die Batterie",
    lbl_dispersa: "Verloren",
    lbl_efficienza: "Effizienz",
    lbl_prossimo_km: "Nächste (km)",
    lbl_speso_finora: "Bisher ausgegeben",
    lbl_scadenza_a_km: "Fällig nach km",
    lbl_scadenza_a_data: "Fällig am Datum",
    lbl_ultimo_cambio_a: "Letzter Wechsel bei",
    lbl_prossimo_cambio: "Nächster Wechsel",
    lbl_ultimo_cambio_km: "Letzter Wechsel (km)",
    lbl_scadenza_a_data_opz: "Fällig am Datum (opt.)",
    lbl_scadenza: "Fällig",
    lbl_costo_annuo: "Jahreskosten",
    "lbl_termica_teorica_450_×_tagliandi": "Theoretisch Verbrenner (450 € × Inspektionen)",
    lbl_spesa_reale_ev: "Tatsächliche EV-Kosten",
    lbl_risparmio_tagliandi: "Ersparnis Inspektionen",
    lbl_risparmio_bollo: "Ersparnis Kfz-Steuer",
    lbl_mese: "Monat",
    lbl_anno: "Jahr",
    lbl_km_miei_dall_attivazione: "Meine km (seit Aktivierung)",
    lbl_prezzo_carburante: "Kraftstoffpreis",
    lbl_risparmiato_col_fv: "Mit Solar gespart",
    lbl_energia_dal_fv: "Energie aus Solar",
    lbl_ricaricato_fv_questo_mese: "Solar geladen diesen Monat",
    lbl_energia_fv_totale: "Gesamtenergie Solar",
    lbl_temperatura_esterna: "Außentemperatur",
    lbl_consumo_attuale: "Aktueller Verbrauch",
    lbl_migliore: "Beste",
    lbl_peggiore: "Schlechteste",
    lbl_energia_casa_totale: "Hausenergie (gesamt)",
    lbl_servizio_notify: "Benachrichtigungsdienst",
    lbl_attivo: "Aktiv",
    lbl_inizio: "Beginn",
    lbl_fine: "Ende",
    lbl_soc_obiettivo: "Ziel-SoC %",
    lbl_giorni: "Tage",
    lbl_orario: "Uhrzeit",
    lbl_soglia: "Schwelle",
    lbl_dalle: "Von",
    lbl_alle: "Bis",
    lbl_costo_casa: "Hauskosten",
    lbl_costo_colonnina: "Kosten Ladesäule",
    lbl_costo_fotovoltaico: "Solarkosten",
    lbl_obiettivo_ricarica: "Ladeziel",
    lbl_capacità: "Kapazität",
    lbl_soh_ufficiale: "Offizieller SOH",
    lbl_costo_assicurazione: "Versicherungskosten",
    lbl_servizio_notify_2: "Benachrichtigungsdienst",
    lbl_preavviso_scadenze: "Fristen-Erinnerung",
    lbl_lingua_pannello: "Sprache des Panels",
    lbl_potenza_ora: "Leistung jetzt",
    lbl_corrente: "Strom",
    lbl_tensione: "Spannung",
    lbl_temperatura: "Temperatur",
    lbl_motivo_limite: "Grund der Begrenzung",
    lbl_tempo_di_ricarica: "Ladezeit",
    lbl_potenza_wallbox: "Wallbox-Leistung",
    lbl_energia_totale: "Gesamtenergie",
    lbl_limite: "Grenze",
    lbl_tempo_stimato: "Geschätzte Zeit",
    lbl_orario_stimato: "Geschätzte Uhrzeit",
    lbl_costo_stimato: "Geschätzte Kosten",
    lbl_consumo_casa: "Hausverbrauch",
    lbl_soglia_contatore: "Zählerschwelle",
    lbl_ampere_wallbox: "Wallbox-Ampere",
    lbl_attiva: "Aktiv",
    lbl_limite_adesso: "Grenze jetzt",
    lbl_fascia_piena: "Volles Zeitfenster",
    lbl_batteria_solo_senza_sole: "Nur Batterie ohne Sonne",
    lbl_surplus_rete: "Netzüberschuss",
    lbl_prelievo_rete: "Netzbezug",
    lbl_ampere_impostati: "Eingestellte Ampere",
    opt_tutti_gli_anni: "Alle Jahre",
    opt_tutti_i_mesi: "Alle Monate",
    opt_casa: "Zuhause",
    opt_fotovoltaico: "Solar",
    opt_pubblica: "Öffentlich",
    opt_manuale: "Manuell",
    opt_tagliando: "Inspektion",
    opt_cambio_gomme: "Reifenwechsel",
    opt_riparazione: "Reparatur",
    opt_altro: "Andere",
    opt_settimana: "Woche",
    opt_mese: "Monat",
    opt_stagione: "Saison",
    opt_tutto: "Alle",
    opt_automatica_home_assistant: "Automatisch (Home Assistant)",
    note_stima_verso_il_obiettivo_configurato_con: "Schätzung zum konfigurierten Ziel %. Bei nicht ladendem Auto wird der letzte Zustand angezeigt.",
    note_sopra_la_soglia_10_min_ridotta_a_sotto_l: "Über der Schwelle für 10 min → reduzierte A; unter 80 % für 15 min → max. A. Sensor/Zähler in <b>Einstellungen → Hauslastausgleich</b>.",
    note_fuori_fascia_la_wallbox_è_limitata_alla_: "Außerhalb des Zeitfensters wird die Wallbox auf die reduzierte Leistung begrenzt. Zeiten in <b>Einstellungen → GSE-Test</b>.",
    note_adatta_gli_ampere_per_tenere_il_prelievo: "Passt die Ampere an, um den Netzbezug bei ~0 zu halten. Mit <b>Nur Batterie ohne Sonne</b> lädt das Auto tagsüber mit <b>reinem Solar</b>; die Batterie greift nur bei Netzbezug ein (Abend/Nacht). Sensoren in <b>Einstellungen → Solar</b>.",
    ph_es_colonnina_dc_autostrada: "z. B. DC-Lader",
    ph_es_60000: "z. B. 60000",
    ttl_filtra_settimana: "Filter: Woche",
    ttl_filtra_mese: "Filter: Monat",
    ttl_filtra_anno: "Filter: Jahr",
    note_confronto: "Der Vergleich <b>seit Installation</b> ist der zuverlässigste: beide Seiten stammen aus realen Daten\n      (km mit aktiver Integration vs. erfasste Ladungen). Der <b>Gesamt</b>-Vergleich hängt von den\n      kWh/€ ab, die du unter Einstellungen → Preise eingegeben hast. Beide nutzen die km <b>seit Aktivierung</b>, nicht\n      den gesamten Kilometerstand: bereits von anderen gefahrene Kilometer (Gebrauchtwagen) fließen nicht ein.",
    note_crea: "Benachrichtigungen (Start, Ladung beendet, niedriger Akku) sendet die Integration selbst: keine Automatisierungen nötig. Falls noch alte \"Renault EV Center\"-Automatisierungen existieren, lösche sie unter Einstellungen → Automatisierungen, um doppelte Meldungen zu vermeiden. Beispiele in examples/.",
    mesi: "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember",
    lbl_nt_start: "Starttitel",
    lbl_nt_end_title: "Titel bei Ende",
    lbl_nt_end_body: "Meldung bei Ende",
    ph_nt_body: "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 {costo:.2f} €",
    btn_notify_save: "Texte speichern",
   nt_sum: "Tageszusammenfassung",
   nt_start: "Benachrichtigung Ladebeginn",
   nt_end: "Benachrichtigung Ladeende",
   nt_low: "Erinnerung niedrige Batterie",
   nt_deadline: "Fristenerinnerung",
   nt_time_saved: "Uhrzeit gespeichert",
    nt_ready: "Auto bereit",
    lbl_prova_notifiche: "Testbenachrichtigung senden (Beispieldaten)",
    note_nt_vars: "Variablen: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Leer = Standardtext.",
    toast_notify_saved: "Texte gespeichert",
    h3_backup: "Daten-Backup",
    btn_export_data: "Alle Daten exportieren",
    btn_import_data: "Aus Datei importieren",
    note_backup: "Eine einzige JSON-Datei mit Fahrten, Ladungen, Verlauf und Zählern. Beim Import auf einer anderen Installation werden die Daten ersetzt.",
    toast_export_ok: "Backup heruntergeladen",
    toast_import_ok: "Daten importiert",
    toast_import_err: "Ungültige Datei oder Vorgang fehlgeschlagen",
    confirm_import: "Alle Daten durch die der Datei ersetzen? Nicht rückgängig zu machen.",
    h3_zone_ricariche: "Ladezonen",
    btn_salva_zone: "Zonen speichern",
    note_zone: "Ladungen in diesen Zonen zählen als öffentlich, mit dem angegebenen Preis. Home bleibt die Zone für Wallbox-Balancierung und Solar.",
    toast_zone_salvate: "Zonen gespeichert",
    mode_dark: "Dunkel",
    mode_light: "Hell",
    theme_ev: "EV Center",
    theme_blu: "Blaues Mégane",
    theme_giallo: "R5 Gelb",
    theme_verde: "R4 Grün",
    theme_aviation: "Aviation Grau",
    chip_in_carica: "Lädt",
    chip_non_in_carica: "Lädt nicht",
    state_in_carica: "Lädt",
    state_non_in_carica: "Lädt nicht",
    chip_collegata: "Angesteckt",
    chip_scollegata: "Nicht angesteckt",
    state_collegata: "Angesteckt",
    state_scollegata: "Nicht angesteckt",
    wb_attiva: "Wallbox aktiv",
    st_available: "Bereit",
    st_charging: "Lädt",
    st_preparing: "Vorbereitung",
    st_suspended: "Pausiert",
    st_finishing: "Abschluss",
    st_faulted: "Fehler",
    st_idle: "Inaktiv",
    st_connected: "Verbunden",
    st_disconnected: "Getrennt",
    st_completed: "Abgeschlossen",
    st_error: "Fehler",
    st_need_auth: "Verbunden, wartet",
    st_paused: "Pausiert",
    st_locked: "Verriegelt",
    toast_no_ac: "Kein A/C-Befehl des Autos gefunden",
    toast_no_start: "Kein Ladestart gefunden ('Ladestart-Button' in Einstellungen zuordnen)",
    toast_no_wb_start: "Wallbox-Startbefehl nicht gefunden (Wallbox konfigurieren)",
    toast_no_wb_stop: "Wallbox-Stopp nicht zugeordnet (Einstellungen → Wallbox → Ladestopp)",
    toast_no_horn: "Hupe nicht zugeordnet (Einstellungen → Befehle)",
    toast_no_lights: "Lichter nicht zugeordnet (Einstellungen → Befehle)",
    toast_kwh: "kWh eingeben",
    confirm_del_charge: "Diese Ladung löschen?",
    btn_save_charge: "Änderungen speichern",
    btn_add_charge: "Ladung erfassen",
    ttl_edit_charge: "Bearbeiten",
    ttl_del_charge: "Löschen",
    ttl_split_charge: "Trennen",
    toast_charge_split: "Ladung getrennt",
    ph_cerca: "Suchen…",
    cal_today: "Heute",
    toast_charge_added: "Ladung erfasst",
    toast_charge_updated: "Ladung geändert",
    toast_charge_deleted: "Ladung gelöscht",
    toast_no_stop: "Ladestopp nicht zugeordnet (Einstellungen → Wallbox)",
  },
};

const UI = {
  "\"Automatica\" segue la lingua di HA.": {
    "en": "\"Automatic\" follows the HA language.",
    "fr": "« Automatique » suit la langue de HA.",
    "es": "\"Automática\" sigue el idioma de HA.",
    "de": "„Automatisch\" folgt der Sprache von HA."
  },
  "% batt./100km": {
    "en": "% batt./100km",
    "fr": "% batt./100km",
    "es": "% bat./100km",
    "de": "% Batt./100km"
  },
  "% batteria persa da fermo ogni giorno.": {
    "en": "% battery lost while parked per day.",
    "fr": "% de batterie perdus à l'arrêt par jour.",
    "es": "% de batería perdida en reposo al día.",
    "de": "% Batterieverlust im Stand pro Tag."
  },
  "% consumata oggi": {
    "en": "% consumed today",
    "fr": "% consommé aujourd'hui",
    "es": "% consumido hoy",
    "de": "% heute verbraucht"
  },
  "% oggi": {
    "en": "% today",
    "fr": "% aujourd'hui",
    "es": "% hoy",
    "de": "% heute"
  },
  "(dichiarate,": {
    "en": "(declared,",
    "fr": "(déclarées,",
    "es": "(declaradas,",
    "de": "(deklariert,"
  },
  "(revisione/bollo/assicurazione).": {
    "en": "(inspection/road tax/insurance).",
    "fr": "(contrôle/taxe/assurance).",
    "es": "(revisión/impuesto/seguro).",
    "de": "(HU/Kfz-Steuer/Versicherung)."
  },
  ", sotto la soglia, nella fascia oraria e nei giorni scelti.": {
    "en": ", below the threshold, in the chosen time window and days.",
    "fr": ", sous le seuil, dans la plage horaire et les jours choisis.",
    "es": ", por debajo del umbral, en la franja horaria y los días elegidos.",
    "de": ", unter dem Schwellenwert, im gewählten Zeitfenster und an den Tagen."
  },
  ". La linea tratteggiata è la tendenza. Passa il mouse sui punti per i dettagli.": {
    "en": ". The dashed line is the trend. Hover the points for details.",
    "fr": ". La ligne pointillée est la tendance. Survolez les points pour les détails.",
    "es": ". La línea discontinua es la tendencia. Pasa el ratón por los puntos para ver detalles.",
    "de": ". Die gestrichelte Linie ist der Trend. Fahre mit der Maus über die Punkte für Details."
  },
  ": km × consumo × prezzo carburante + tagliandi + bollo.": {
    "en": ": km × consumption × fuel price + services + road tax.",
    "fr": ": km × consommation × prix carburant + entretiens + taxe.",
    "es": ": km × consumo × precio combustible + revisiones + impuesto.",
    "de": ": km × Verbrauch × Kraftstoffpreis + Wartungen + Kfz-Steuer."
  },
  ": l'integrazione aggiunge l'": {
    "en": ": the integration adds the",
    "fr": ": l'intégration ajoute l'",
    "es": ": la integración añade el",
    "de": ": die Integration fügt den"
  },
  ": ricariche registrate + quelle dichiarate + tagliandi reali + bollo EV.": {
    "en": ": recorded charges + declared ones + actual services + EV road tax.",
    "fr": ": recharges enregistrées + celles déclarées + entretiens réels + taxe EV.",
    "es": ": recargas registradas + las declaradas + revisiones reales + impuesto EV.",
    "de": ": erfasste Ladungen + deklarierte + tatsächliche Wartungen + EV-Kfz-Steuer."
  },
  ": servizio notify, % minima e fascia oraria del promemoria, modalità programmazione (orario o %), orari e % di avvio/stop, pulsante di avvio carica e number target per lo stop. Gli interruttori si trovano anche tra i dispositivi (\"Renault EV Center\" → switch).": {
    "en": ": notify service, reminder min % and time window, schedule mode (time or %), start/stop times and %, charge start button and target number for stop. The switches are also under the devices (\"Renault EV Center\" → switch).",
    "fr": ": service notify, % minimale et plage horaire du rappel, mode de programmation (heure ou %), heures et % de départ/arrêt, bouton de démarrage et number cible pour l'arrêt. Les interrupteurs sont aussi dans les appareils (« Renault EV Center » → switch).",
    "es": ": servicio notify, % mínima y franja horaria del recordatorio, modo de programación (hora o %), horas y % de inicio/parada, botón de inicio y number objetivo para la parada. Los interruptores también están en los dispositivos (\"Renault EV Center\" → switch).",
    "de": ": Notify-Dienst, Mindest-% und Zeitfenster der Erinnerung, Planungsmodus (Zeit oder %), Start-/Stoppzeiten und -%, Ladestart-Button und Ziel-Number für den Stopp. Die Schalter finden sich auch bei den Geräten („Renault EV Center\" → switch)."
  },
  ": termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.": {
    "en": ": thermal − electric. Periods (month/year) use that period's data.",
    "fr": ": thermique − électrique. Les périodes (mois/année) utilisent les données de cette période.",
    "es": ": térmico − eléctrico. Los periodos (mes/año) usan los datos de ese periodo.",
    "de": ": Verbrenner − Elektro. Zeiträume (Monat/Jahr) nutzen die Daten dieses Zeitraums."
  },
  "= capacità × SOH ÷ 100": {
    "en": "= capacity × SOH ÷ 100",
    "fr": "= capacité × SOH ÷ 100",
    "es": "= capacidad × SOH ÷ 100",
    "de": "= Kapazität × SOH ÷ 100"
  },
  "A che ora parti di più: histogram per ora.": {
    "en": "When you leave most: histogram by hour.",
    "fr": "À quelle heure tu pars le plus : histogramme par heure.",
    "es": "A qué hora sales más: histograma por hora.",
    "de": "Wann du am häufigsten losfährst: Histogramm pro Stunde."
  },
  "Anno:": {
    "en": "Year:",
    "fr": "Année :",
    "es": "Año:",
    "de": "Jahr:"
  },
  "Arrivo · via · paese": {
    "en": "Arrival · street · country",
    "fr": "Arrivée · rue · pays",
    "es": "Llegada · calle · país",
    "de": "Ankunft · Straße · Land"
  },
  "Automazioni": {
    "en": "Automations",
    "fr": "Automatisations",
    "es": "Automatizaciones",
    "de": "Automatisierungen"
  },
  "Avg efficienza": {
    "en": "Avg efficiency",
    "fr": "Efficacité moy.",
    "es": "Eficiencia media",
    "de": "Ø Effizienz"
  },
  "Avvia A/C": {
    "en": "Start A/C",
    "fr": "Démarrer A/C",
    "es": "Iniciar A/C",
    "de": "A/C starten"
  },
  "Avvia carica": {
    "en": "Start charge",
    "fr": "Démarrer recharge",
    "es": "Iniciar recarga",
    "de": "Laden starten"
  },
  "Batteria": {
    "en": "Battery",
    "fr": "Batterie",
    "es": "Batería",
    "de": "Batterie"
  },
  "Batteria FV": {
    "en": "PV battery",
    "fr": "Batterie PV",
    "es": "Batería FV",
    "de": "PV-Batterie"
  },
  "Capacità stim. (kWh)": {
    "en": "Est. capacity (kWh)",
    "fr": "Capacité est. (kWh)",
    "es": "Capacidad est. (kWh)",
    "de": "Gesch. Kapazität (kWh)"
  },
  "CO2 evitata vs termica (termica − rete).": {
    "en": "CO2 avoided vs petrol (petrol − grid).",
    "fr": "CO2 évitée vs thermique (thermique − réseau).",
    "es": "CO2 evitada vs térmico (térmico − red).",
    "de": "Vermiedenes CO2 vs Verbrenner (Verbrenner − Netz)."
  },
  "Carica": {
    "en": "Charge",
    "fr": "Recharge",
    "es": "Carga",
    "de": "Laden"
  },
  "Caricati": {
    "en": "Charged",
    "fr": "Chargés",
    "es": "Cargados",
    "de": "Geladen"
  },
  "Casa vs Pubblica": {
    "en": "Home vs Public",
    "fr": "Maison vs Publique",
    "es": "Casa vs Pública",
    "de": "Zuhause vs Öffentlich"
  },
  "Clacson": {
    "en": "Horn",
    "fr": "Klaxon",
    "es": "Claxon",
    "de": "Hupe"
  },
  "Configura → Wallbox → Potenza istantanea": {
    "en": "Settings → Wallbox → Instant power",
    "fr": "Réglages → Wallbox → Puissance instantanée",
    "es": "Ajustes → Wallbox → Potencia instantánea",
    "de": "Einstellungen → Wallbox → Momentanleistung"
  },
  "Consumata": {
    "en": "Consumed",
    "fr": "Consommé",
    "es": "Consumido",
    "de": "Verbraucht"
  },
  "Consumo medio kWh/100km": {
    "en": "Average consumption kWh/100km",
    "fr": "Consommation moyenne kWh/100km",
    "es": "Consumo medio kWh/100km",
    "de": "Ø Verbrauch kWh/100km"
  },
  "Costo": {
    "en": "Cost",
    "fr": "Coût",
    "es": "Coste",
    "de": "Kosten"
  },
  "Costo totale €": {
    "en": "Total cost €",
    "fr": "Coût total €",
    "es": "Coste total €",
    "de": "Gesamtkosten €"
  },
  "Costo €": {
    "en": "Cost €",
    "fr": "Coût €",
    "es": "Coste €",
    "de": "Kosten €"
  },
  "Da installazione": {
    "en": "Since installation",
    "fr": "Depuis l'installation",
    "es": "Desde la instalación",
    "de": "Seit Installation"
  },
  "Data": {
    "en": "Date",
    "fr": "Date",
    "es": "Fecha",
    "de": "Datum"
  },
  "Descrizione": {
    "en": "Description",
    "fr": "Description",
    "es": "Descripción",
    "de": "Beschreibung"
  },
  "Distanza km": {
    "en": "Distance km",
    "fr": "Distance km",
    "es": "Distancia km",
    "de": "Strecke km"
  },
  "Distanza viaggi (km)": {
    "en": "Trip distance (km)",
    "fr": "Distance trajets (km)",
    "es": "Distancia viajes (km)",
    "de": "Fahrtstrecke (km)"
  },
  "Dom": {
    "en": "Sun",
    "fr": "Dim",
    "es": "Dom",
    "de": "So"
  },
  "Durata": {
    "en": "Duration",
    "fr": "Durée",
    "es": "Duración",
    "de": "Dauer"
  },
  "Durata min": {
    "en": "Duration min",
    "fr": "Durée min",
    "es": "Duración min",
    "de": "Dauer min"
  },
  "Durata media": {
    "en": "Average duration",
    "fr": "Durée moyenne",
    "es": "Duración media",
    "de": "Ø Dauer"
  },
  "Eff.": {
    "en": "Eff.",
    "fr": "Rend.",
    "es": "Efic.",
    "de": "Eff."
  },
  "Elettrica": {
    "en": "Electric",
    "fr": "Électrique",
    "es": "Eléctrico",
    "de": "Elektro"
  },
  "Energia caricata kWh": {
    "en": "Energy charged kWh",
    "fr": "Énergie chargée kWh",
    "es": "Energía cargada kWh",
    "de": "Geladene Energie kWh"
  },
  "Energia totale kWh": {
    "en": "Total energy kWh",
    "fr": "Énergie totale kWh",
    "es": "Energía total kWh",
    "de": "Gesamtenergie kWh"
  },
  "Energia usata kWh": {
    "en": "Energy used kWh",
    "fr": "Énergie utilisée kWh",
    "es": "Energía usada kWh",
    "de": "Verbrauchte Energie kWh"
  },
  "Extra": {
    "en": "Extra",
    "fr": "Extra",
    "es": "Extra",
    "de": "Extra"
  },
  "Fine ricarica": {
    "en": "Charge end",
    "fr": "Fin recharge",
    "es": "Fin de recarga",
    "de": "Ladeende"
  },
  "Freddo = blu, caldo = rosso": {
    "en": "Cold = blue, warm = red",
    "fr": "Froid = bleu, chaud = rouge",
    "es": "Frío = azul, calor = rojo",
    "de": "Kalt = blau, warm = rot"
  },
  "Gio": {
    "en": "Thu",
    "fr": "Jeu",
    "es": "Jue",
    "de": "Do"
  },
  "Il risparmio è la differenza fra quello che avresti speso con l'auto termica e quello che hai speso davvero.": {
    "en": "The saving is the difference between what you would have spent with a petrol car and what you actually spent.",
    "fr": "L'économie est la différence entre ce que vous auriez dépensé avec une voiture thermique et ce que vous avez réellement dépensé.",
    "es": "El ahorro es la diferencia entre lo que habrías gastado con un coche térmico y lo que gastaste realmente.",
    "de": "Die Ersparnis ist die Differenz zwischen dem, was du mit einem Verbrenner ausgegeben hättest, und dem, was du tatsächlich ausgegeben hast."
  },
  "Impostazioni": {
    "en": "Settings",
    "fr": "Réglages",
    "es": "Ajustes",
    "de": "Einstellungen"
  },
  "Impostazioni → Integrazioni → Renault EV Center → Configura": {
    "en": "Settings → Integrations → Renault EV Center → Configure",
    "fr": "Réglages → Intégrations → Renault EV Center → Configurer",
    "es": "Ajustes → Integraciones → Renault EV Center → Configurar",
    "de": "Einstellungen → Integrationen → Renault EV Center → Konfigurieren"
  },
  "Indirizzo": {
    "en": "Address",
    "fr": "Adresse",
    "es": "Dirección",
    "de": "Adresse"
  },
  "Inserisci i": {
    "en": "Enter the",
    "fr": "Saisissez les",
    "es": "Introduce los",
    "de": "Gib die"
  },
  "Km": {
    "en": "Km",
    "fr": "Km",
    "es": "Km",
    "de": "Km"
  },
  "Km / Giorni": {
    "en": "Km / Days",
    "fr": "Km / Jours",
    "es": "Km / Días",
    "de": "Km / Tage"
  },
  "La schedulazione crea/aggiorna un'": {
    "en": "The schedule creates/updates an",
    "fr": "La planification crée/met à jour une",
    "es": "La programación crea/actualiza una",
    "de": "Der Zeitplan erstellt/aktualisiert eine"
  },
  "Lampeggia": {
    "en": "Flash",
    "fr": "Clignoter",
    "es": "Destello",
    "de": "Blinken"
  },
  "Lun": {
    "en": "Mon",
    "fr": "Lun",
    "es": "Lun",
    "de": "Mo"
  },
  "Manutenzione": {
    "en": "Maintenance",
    "fr": "Entretien",
    "es": "Mantenimiento",
    "de": "Wartung"
  },
  "Mar": {
    "en": "Tue",
    "fr": "Mar",
    "es": "Mar",
    "de": "Di"
  },
  "Media kWh/100km in ogni fascia di temperatura. Passa il mouse sulle barre per i dettagli.": {
    "en": "Average kWh/100km in each temperature band. Hover the bars for details.",
    "fr": "Moyenne kWh/100km dans chaque plage de température. Survolez les barres pour les détails.",
    "es": "Media kWh/100km en cada franja de temperatura. Pasa el ratón por las barras para ver detalles.",
    "de": "Ø kWh/100km in jeder Temperaturspanne. Fahre mit der Maus über die Balken für Details."
  },
  "Media mensile del consumo: vedi se migliora o peggiora.": {
    "en": "Monthly average consumption: see if it improves or worsens.",
    "fr": "Consommation mensuelle moyenne : voyez si elle s'améliore ou se dégrade.",
    "es": "Consumo medio mensual: mira si mejora o empeora.",
    "de": "Monatlicher Durchschnittsverbrauch: sieh, ob er sich verbessert oder verschlechtert."
  },
  "Media per stagione": {
    "en": "Average by season",
    "fr": "Moyenne par saison",
    "es": "Media por estación",
    "de": "Durchschnitt pro Jahreszeit"
  },
  "Mer": {
    "en": "Wed",
    "fr": "Mer",
    "es": "Mié",
    "de": "Mi"
  },
  "Nominale (kWh)": {
    "en": "Nominal (kWh)",
    "fr": "Nominal (kWh)",
    "es": "Nominal (kWh)",
    "de": "Nominal (kWh)"
  },
  "Nessun cambio di posizione registrato.": {
    "en": "No location change recorded.",
    "fr": "Aucun changement de position enregistré.",
    "es": "Ningún cambio de ubicación registrado.",
    "de": "Keine Standortänderung erfasst."
  },
  "Nessuna scadenza": {
    "en": "No deadline",
    "fr": "Aucune échéance",
    "es": "Sin vencimiento",
    "de": "Keine Frist"
  },
  "Non in carica": {
    "en": "Not charging",
    "fr": "Pas en charge",
    "es": "Sin cargar",
    "de": "Lädt nicht"
  },
  "Ora": {
    "en": "Time",
    "fr": "Heure",
    "es": "Hora",
    "de": "Uhrzeit"
  },
  "Panoramica": {
    "en": "Overview",
    "fr": "Aperçu",
    "es": "Resumen",
    "de": "Übersicht"
  },
  "Partenza · via · paese": {
    "en": "Departure · street · country",
    "fr": "Départ · rue · pays",
    "es": "Salida · calle · país",
    "de": "Abfahrt · Straße · Land"
  },
  "Periodo": {
    "en": "Period",
    "fr": "Période",
    "es": "Periodo",
    "de": "Zeitraum"
  },
  "Potenza picco kW": {
    "en": "Peak power kW",
    "fr": "Puissance crête kW",
    "es": "Potencia pico kW",
    "de": "Spitzenleistung kW"
  },
  "Premi": {
    "en": "Press",
    "fr": "Appuyez",
    "es": "Pulsa",
    "de": "Drücken"
  },
  "Preme il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).": {
    "en": "Presses the Start A/C button at the chosen time (mode/temperature can't be sent with Renault buttons).",
    "fr": "Appuie sur le bouton Démarrer A/C à l'heure choisie (mode/température non envoyables avec les boutons Renault).",
    "es": "Pulsa el botón Iniciar A/C a la hora elegida (modo/temperatura no se pueden enviar con los botones Renault).",
    "de": "Drückt den A/C-Start-Button zur gewählten Zeit (Modus/Temperatur können mit Renault-Buttons nicht gesendet werden)."
  },
  "Presa": {
    "en": "Plug",
    "fr": "Prise",
    "es": "Enchufe",
    "de": "Stecker"
  },
  "Prezzo medio di ogni kWh ricaricato.": {
    "en": "Average price of each charged kWh.",
    "fr": "Prix moyen de chaque kWh rechargé.",
    "es": "Precio medio de cada kWh cargado.",
    "de": "Durchschnittspreis jeder geladenen kWh."
  },
  "Prezzo medio €/kWh": {
    "en": "Average price €/kWh",
    "fr": "Prix moyen €/kWh",
    "es": "Precio medio €/kWh",
    "de": "Ø Preis €/kWh"
  },
  "Prossima scadenza": {
    "en": "Next deadline",
    "fr": "Prochaine échéance",
    "es": "Próximo vencimiento",
    "de": "Nächste Frist"
  },
  "Quanto avresti speso a termica vs quanto hai speso con l'EV.": {
    "en": "What you would have spent on petrol vs what you spent on the EV.",
    "fr": "Ce que vous auriez dépensé en thermique vs ce que vous avez dépensé en EV.",
    "es": "Lo que habrías gastado en térmico vs lo que gastaste con el EV.",
    "de": "Was du mit Verbrenner ausgegeben hättest vs was du mit dem EV ausgegeben hast."
  },
  "Quanto spendi ogni mese in ricariche.": {
    "en": "How much you spend each month on charges.",
    "fr": "Combien vous dépensez chaque mois en recharges.",
    "es": "Cuánto gastas cada mes en recargas.",
    "de": "Wie viel du monatlich für Ladungen ausgibst."
  },
  "Rete": {
    "en": "Grid",
    "fr": "Réseau",
    "es": "Red",
    "de": "Netz"
  },
  "Ricariche": {
    "en": "Charges",
    "fr": "Recharges",
    "es": "Recargas",
    "de": "Ladungen"
  },
  "Rinnova +1 anno": {
    "en": "Renew +1 year",
    "fr": "Renouveler +1 an",
    "es": "Renovar +1 año",
    "de": "+1 Jahr verlängern"
  },
  "Rinnova +6 mesi": {
    "en": "Renew +6 months",
    "fr": "Renouveler +6 mois",
    "es": "Renovar +6 meses",
    "de": "+6 Monate verlängern"
  },
  "Risparmi": {
    "en": "Savings",
    "fr": "Économies",
    "es": "Ahorros",
    "de": "Ersparnisse"
  },
  "Risparmio": {
    "en": "Saving",
    "fr": "Économie",
    "es": "Ahorro",
    "de": "Ersparnis"
  },
  "Risparmio = kWh dal FV × (costo rete casa − costo FV).": {
    "en": "Saving = kWh from PV × (home grid cost − PV cost).",
    "fr": "Économie = kWh du PV × (coût réseau maison − coût PV).",
    "es": "Ahorro = kWh del FV × (coste red casa − coste FV).",
    "de": "Ersparnis = kWh aus PV × (Netzkosten Haus − PV-Kosten)."
  },
  "Rotta": {
    "en": "Route",
    "fr": "Itinéraire",
    "es": "Ruta",
    "de": "Route"
  },
  "Sab": {
    "en": "Sat",
    "fr": "Sam",
    "es": "Sáb",
    "de": "Sa"
  },
  "Salute batteria": {
    "en": "Battery health",
    "fr": "Santé batterie",
    "es": "Salud batería",
    "de": "Batteriezustand"
  },
  "Scadenze: da": {
    "en": "Deadlines: from",
    "fr": "Échéances : de",
    "es": "Vencimientos: de",
    "de": "Fristen: ab"
  },
  "Sensore preso da": {
    "en": "Sensor from",
    "fr": "Capteur depuis",
    "es": "Sensor de",
    "de": "Sensor aus"
  },
  "Sessioni": {
    "en": "Sessions",
    "fr": "Sessions",
    "es": "Sesiones",
    "de": "Sitzungen"
  },
  "Settimana:": {
    "en": "Week:",
    "fr": "Semaine :",
    "es": "Semana:",
    "de": "Woche:"
  },
  "Sono le automazioni create in Home Assistant (Impostazioni → Automazioni). Accendile/spegni da qui, senza YAML.": {
    "en": "These are the automations created in Home Assistant (Settings → Automations). Turn them on/off here, without YAML.",
    "fr": "Ce sont les automatisations créées dans Home Assistant (Réglages → Automatisations). Activez/désactivez-les ici, sans YAML.",
    "es": "Son las automatizaciones creadas en Home Assistant (Ajustes → Automatizaciones). Actívalas/desactívalas aquí, sin YAML.",
    "de": "Das sind die in Home Assistant erstellten Automatisierungen (Einstellungen → Automatisierungen). Hier ein-/ausschalten, ohne YAML."
  },
  "Spesa": {
    "en": "Spend",
    "fr": "Dépense",
    "es": "Gasto",
    "de": "Ausgabe"
  },
  "Statistiche": {
    "en": "Stats",
    "fr": "Statistiques",
    "es": "Estadísticas",
    "de": "Statistiken"
  },
  "Temi HA in /themes: renault-blu, giallo, verde, aviation": {
    "en": "HA themes in /themes: renault-blu, giallo, verde, aviation",
    "fr": "Thèmes HA dans /themes : renault-blu, giallo, verde, aviation",
    "es": "Temas HA en /themes: renault-blu, giallo, verde, aviation",
    "de": "HA-Themes in /themes: renault-blu, giallo, verde, aviation"
  },
  "Tempo di guida": {
    "en": "Driving time",
    "fr": "Temps de conduite",
    "es": "Tiempo de conducción",
    "de": "Fahrzeit"
  },
  "Termica": {
    "en": "Petrol",
    "fr": "Thermique",
    "es": "Térmico",
    "de": "Verbrenner"
  },
  "Tipo": {
    "en": "Type",
    "fr": "Type",
    "es": "Tipo",
    "de": "Typ"
  },
  "Totale": {
    "en": "Total",
    "fr": "Total",
    "es": "Total",
    "de": "Gesamt"
  },
  "Totale viaggi": {
    "en": "Total trips",
    "fr": "Trajets totaux",
    "es": "Viajes totales",
    "de": "Fahrten gesamt"
  },
  "Tutto in": {
    "en": "All in",
    "fr": "Tout dans",
    "es": "Todo en",
    "de": "Alles unter"
  },
  "Un punto per viaggio (≥3 km): kWh/100km vs temperatura.": {
    "en": "One point per trip (≥3 km): kWh/100km vs temperature.",
    "fr": "Un point par trajet (≥3 km) : kWh/100km vs température.",
    "es": "Un punto por viaje (≥3 km): kWh/100km vs temperatura.",
    "de": "Ein Punkt pro Fahrt (≥3 km): kWh/100km vs Temperatur."
  },
  "Una notifica al giorno quando l'auto è": {
    "en": "One notification a day when the car is",
    "fr": "Une notification par jour quand la voiture est",
    "es": "Una notificación al día cuando el coche está",
    "de": "Eine Benachrichtigung pro Tag, wenn das Auto"
  },
  "Usati": {
    "en": "Used",
    "fr": "Utilisés",
    "es": "Usados",
    "de": "Verbraucht"
  },
  "Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.": {
    "en": "Useful for DC chargers. If you leave the cost empty, it stays 0 €.",
    "fr": "Utile pour les bornes DC. Si vous laissez le coût vide, il reste 0 €.",
    "es": "Útil para cargadores DC. Si dejas el coste vacío, queda 0 €.",
    "de": "Nützlich für DC-Lader. Leer lässt die Kosten bei 0 €."
  },
  "Vampire drain: % persa a fermo (batteria spenta).": {
    "en": "Vampire drain: % lost while parked (car off).",
    "fr": "Vampire drain : % perdu à l'arrêt (voiture éteinte).",
    "es": "Vampire drain: % perdido en reposo (coche apagado).",
    "de": "Ruhestromverlust: % im Stand verloren (Auto aus)."
  },
  "Ven": {
    "en": "Fri",
    "fr": "Ven",
    "es": "Vie",
    "de": "Fr"
  },
  "Viaggi": {
    "en": "Trips",
    "fr": "Trajets",
    "es": "Viajes",
    "de": "Fahrten"
  },
  "Viaggi totali": {
    "en": "Total trips",
    "fr": "Trajets totaux",
    "es": "Viajes totales",
    "de": "Fahrten gesamt"
  },
  "Voce": {
    "en": "Item",
    "fr": "Poste",
    "es": "Concepto",
    "de": "Posten"
  },
  "WLTP casa madre a 100% vs reale (capacità ÷ media di tutti i viaggi).": {
    "en": "Manufacturer WLTP at 100% vs real (capacity ÷ average of all trips).",
    "fr": "WLTP constructeur à 100% vs réel (capacité ÷ moyenne de tous les trajets).",
    "es": "WLTP del fabricante al 100% vs real (capacidad ÷ media de todos los viajes).",
    "de": "Hersteller-WLTP bei 100% vs real (Kapazität ÷ Durchschnitt aller Fahrten)."
  },
  "Zona ricarica": {
    "en": "Charging area",
    "fr": "Zone de recharge",
    "es": "Zona de recarga",
    "de": "Ladezone"
  },
  "a": {
    "en": "to",
    "fr": "à",
    "es": "a",
    "de": "bis"
  },
  "a casa": {
    "en": "at home",
    "fr": "à la maison",
    "es": "en casa",
    "de": "zuhause"
  },
  "automazione": {
    "en": "automation",
    "fr": "automatisation",
    "es": "automatización",
    "de": "Automatisierung"
  },
  "configurato e ti dice a quanti km cambiarle.": {
    "en": "configured and tells you at how many km to change them.",
    "fr": "configuré et vous dit à combien de km les changer.",
    "es": "configurado y te dice a cuántos km cambiarlos.",
    "de": "konfiguriert und sagt dir, bei wie vielen km sie zu wechseln sind."
  },
  "costo/100km": {
    "en": "cost/100km",
    "fr": "coût/100km",
    "es": "coste/100km",
    "de": "Kosten/100km"
  },
  "costo/km": {
    "en": "cost/km",
    "fr": "coût/km",
    "es": "coste/km",
    "de": "Kosten/km"
  },
  "da": {
    "en": "from",
    "fr": "de",
    "es": "desde",
    "de": "ab"
  },
  "dalle ricariche a casa": {
    "en": "from home charges",
    "fr": "des recharges à la maison",
    "es": "de las recargas en casa",
    "de": "aus Heimladungen"
  },
  "evitata = termica − rete": {
    "en": "avoided = petrol − grid",
    "fr": "évitée = thermique − réseau",
    "es": "evitada = térmico − red",
    "de": "vermieden = Verbrenner − Netz"
  },
  "gg": {
    "en": "d",
    "fr": "j",
    "es": "d",
    "de": "T"
  },
  "in Home Assistant (orario + giorni) che preme il tasto di avvio.": {
    "en": "in Home Assistant (time + days) that presses the start button.",
    "fr": "dans Home Assistant (heure + jours) qui appuie sur le bouton de démarrage.",
    "es": "en Home Assistant (hora + días) que pulsa el botón de inicio.",
    "de": "in Home Assistant (Zeit + Tage), die den Start-Button drückt."
  },
  "intervallo gomme": {
    "en": "tyre interval",
    "fr": "intervalle pneus",
    "es": "intervalo neumáticos",
    "de": "Reifenintervall"
  },
  "interventi)": {
    "en": "services)",
    "fr": "entretiens)",
    "es": "revisiones)",
    "de": "Wartungen)"
  },
  "kWh a bordo": {
    "en": "kWh on board",
    "fr": "kWh à bord",
    "es": "kWh a bordo",
    "de": "kWh an Bord"
  },
  "kWh oggi": {
    "en": "kWh today",
    "fr": "kWh aujourd'hui",
    "es": "kWh hoy",
    "de": "kWh heute"
  },
  "kWh oggi · ieri": {
    "en": "kWh today · yesterday",
    "fr": "kWh aujourd'hui · hier",
    "es": "kWh hoy · ayer",
    "de": "kWh heute · gestern"
  },
  "kWh) · Mese:": {
    "en": "kWh) · Month:",
    "fr": "kWh) · Mois :",
    "es": "kWh) · Mes:",
    "de": "kWh) · Monat:"
  },
  "kWh/100km medi per zona d'arrivo: dove consumi di più.": {
    "en": "Average kWh/100km by arrival area: where you consume most.",
    "fr": "kWh/100km moyens par zone d'arrivée : où vous consommez le plus.",
    "es": "kWh/100km medios por zona de llegada: dónde consumes más.",
    "de": "Ø kWh/100km nach Ankunftszone: wo du am meisten verbrauchst."
  },
  "km dal": {
    "en": "km since",
    "fr": "km depuis",
    "es": "km desde",
    "de": "km seit"
  },
  "km dall'attivazione (odometro − km iniziali)": {
    "en": "km since activation (odometer − initial km)",
    "fr": "km depuis l'activation (odomètre − km initiaux)",
    "es": "km desde la activación (odómetro − km iniciales)",
    "de": "km seit Aktivierung (Tacho − Anfangskm)"
  },
  "km dell'ultimo cambio": {
    "en": "km of the last change",
    "fr": "km du dernier changement",
    "es": "km del último cambio",
    "de": "km des letzten Wechsels"
  },
  "modificabile, si salva nel number": {
    "en": "editable, saved in the number",
    "fr": "modifiable, enregistré dans le number",
    "es": "modificable, se guarda en el number",
    "de": "änderbar, wird im Number gespeichert"
  },
  "· termica": {
    "en": "· petrol",
    "fr": "· thermique",
    "es": "· térmico",
    "de": "· Verbrenner"
  },
  "— include i valori dichiarati": {
    "en": "— includes declared values",
    "fr": "— inclut les valeurs déclarées",
    "es": "— incluye los valores declarados",
    "de": "— enthält deklarierte Werte"
  },
  "— solo dati reali": {
    "en": "— real data only",
    "fr": "— données réelles uniquement",
    "es": "— solo datos reales",
    "de": "— nur echte Daten"
  },
  "€ vs elettrica": {
    "en": "€ vs electric",
    "fr": "€ vs électrique",
    "es": "€ vs eléctrico",
    "de": "€ vs Elektro"
  },
  "€/anno": {
    "en": "€/year",
    "fr": "€/an",
    "es": "€/año",
    "de": "€/Jahr"
  },
  "FERMA": {
    "en": "STOP",
    "fr": "ARRÊTER",
    "es": "PARAR",
    "de": "STOPP"
  },
  "AVVIA": {
    "en": "START",
    "fr": "DÉMARRER",
    "es": "INICIAR",
    "de": "START"
  },
  "NETTO": {
    "en": "NET",
    "fr": "NET",
    "es": "NETO",
    "de": "NETTO"
  },
  "Carburante": {
    "en": "Fuel",
    "fr": "Carburant",
    "es": "Combustible",
    "de": "Kraftstoff"
  },
  "azzera date": {
    "en": "clear dates",
    "fr": "effacer les dates",
    "es": "borrar fechas",
    "de": "Daten löschen"
  },
  "Crea automazioni consigliate": {
    "en": "Create recommended automations",
    "fr": "Créer les automatisations recommandées",
    "es": "Crear automatizaciones recomendadas",
    "de": "Empfohlene Automatisierungen erstellen"
  },
  "Aggiungi intervento": {
    "en": "Add service",
    "fr": "Ajouter une intervention",
    "es": "Añadir intervención",
    "de": "Wartung hinzufügen"
  },
  "Corrente di carica (A)": {
    "en": "Charging current (A)",
    "fr": "Courant de charge (A)",
    "es": "Corriente de carga (A)",
    "de": "Ladestrom (A)"
  },
  "Chiudi viaggio ora": {
    "en": "Close trip now",
    "fr": "Fermer le trajet",
    "es": "Cerrar viaje ahora",
    "de": "Fahrt jetzt schließen"
  },
  "Differenza": {
    "en": "Difference",
    "fr": "Différence",
    "es": "Diferencia",
    "de": "Differenz"
  },
  "Risparmio netto": {
    "en": "Net saving",
    "fr": "Économie nette",
    "es": "Ahorro neto",
    "de": "Nettoersparnis"
  },
  "Applica corrente": {
    "en": "Apply current",
    "fr": "Appliquer le courant",
    "es": "Aplicar corriente",
    "de": "Strom übernehmen"
  },
  "Registra ricarica": {
    "en": "Log charge",
    "fr": "Enregistrer la recharge",
    "es": "Registrar recarga",
    "de": "Ladung erfassen"
  },
  "Salva": {
    "en": "Save",
    "fr": "Enregistrer",
    "es": "Guardar",
    "de": "Speichern"
  },
  "Salva giorni": {
    "en": "Save days",
    "fr": "Enregistrer les jours",
    "es": "Guardar días",
    "de": "Tage speichern"
  },
  "Salva programma clima": {
    "en": "Save climate schedule",
    "fr": "Enregistrer le programme climat",
    "es": "Guardar programa clima",
    "de": "Klimaplan speichern"
  },
  "Salva programma ricarica": {
    "en": "Save charge schedule",
    "fr": "Enregistrer le programme de recharge",
    "es": "Guardar programa de recarga",
    "de": "Ladeplan speichern"
  },
  "Salva scadenza tagliando": {
    "en": "Save service deadline",
    "fr": "Enregistrer l'échéance d'entretien",
    "es": "Guardar vencimiento de mantenimiento",
    "de": "Wartungsfrist speichern"
  },
  "Bollo": {
    "en": "Road tax",
    "fr": "Taxe",
    "es": "Impuesto",
    "de": "Kfz-Steuer"
  },
  "Esporta viaggi CSV": {
    "en": "Export trips CSV",
    "fr": "Exporter les trajets CSV",
    "es": "Exportar viajes CSV",
    "de": "Fahrten als CSV exportieren"
  },
  "Aggiorna posizione auto": {
    "en": "Update car position",
    "fr": "Actualiser la position",
    "es": "Actualizar posición",
    "de": "Position aktualisieren"
  },
  "Reset contatori Costi": {
    "en": "Reset cost counters",
    "fr": "Réinitialiser les coûts",
    "es": "Reiniciar contadores de costes",
    "de": "Kosten zurücksetzen"
  },
  "Reset contatori Energia": {
    "en": "Reset energy counters",
    "fr": "Réinitialiser l'énergie",
    "es": "Reiniciar contadores de energía",
    "de": "Energie zurücksetzen"
  },
  "Reset contatori Km": {
    "en": "Reset km counters",
    "fr": "Réinitialiser les km",
    "es": "Reiniciar contadores de km",
    "de": "Km zurücksetzen"
  },
  "Tagliandi": {
    "en": "Services",
    "fr": "Entretiens",
    "es": "Revisiones",
    "de": "Wartungen"
  },
  "Auto termica": {
    "en": "Petrol car",
    "fr": "Voiture thermique",
    "es": "Coche térmico",
    "de": "Verbrenner"
  },
  "Ricariche prima": {
    "en": "Prior charges",
    "fr": "Recharges antérieures",
    "es": "Recargas anteriores",
    "de": "Frühere Ladungen"
  },
  "Auto elettrica": {
    "en": "Electric car",
    "fr": "Voiture électrique",
    "es": "Coche eléctrico",
    "de": "Elektroauto"
  },
  "Automazioni create — attiva/disattiva": {
    "en": "Created automations — on/off",
    "fr": "Automatisations créées — activer/désactiver",
    "es": "Automatizaciones creadas — activar/desactivar",
    "de": "Erstellte Automatisierungen — ein/aus"
  },
  "Range reale vs dichiarato": {
    "en": "Real vs declared range",
    "fr": "Autonomie réelle vs déclarée",
    "es": "Autonomía real vs declarada",
    "de": "Reichweite real vs angegeben"
  },
  "Sconosciuto": {
    "en": "Unknown",
    "fr": "Inconnu",
    "es": "Desconocido",
    "de": "Unbekannt"
  },
  "attivo": {
    "en": "active",
    "fr": "actif",
    "es": "activo",
    "de": "aktiv"
  },
  "spento": {
    "en": "off",
    "fr": "éteint",
    "es": "apagado",
    "de": "aus"
  },
  "Netto": {
    "en": "Net",
    "fr": "Net",
    "es": "Neto",
    "de": "Netto"
  },
  "Reale · media viaggi": {
    "en": "Real · trips average",
    "fr": "Réel · moyenne trajets",
    "es": "Real · media viajes",
    "de": "Real · Ø Fahrten"
  },
  "Dichiarato · WLTP": {
    "en": "Declared · WLTP",
    "fr": "Déclaré · WLTP",
    "es": "Declarado · WLTP",
    "de": "Angegeben · WLTP"
  },
  "casa madre al 100%": {
    "en": "manufacturer at 100%",
    "fr": "constructeur à 100%",
    "es": "fabricante al 100%",
    "de": "Hersteller bei 100%"
  },
  "Nessun number corrente wallbox in configurazione": {
    "en": "No wallbox current number configured",
    "fr": "Aucun number de courant wallbox configuré",
    "es": "Ningún number de corriente wallbox configurado",
    "de": "Keine Wallbox-Stromstärke-Nummer konfiguriert"
  },
  "Nessun viaggio per il filtro scelto": {
    "en": "No trips for the selected filter",
    "fr": "Aucun trajet pour le filtre choisi",
    "es": "Ningún viaje para el filtro elegido",
    "de": "Keine Fahrten für den gewählten Filter"
  },
  "n. viaggi": {
    "en": "no. trips",
    "fr": "n. trajets",
    "es": "n.º viajes",
    "de": "Anz. Fahrten"
  },
  "ora di partenza": {
    "en": "departure time",
    "fr": "heure de départ",
    "es": "hora de salida",
    "de": "Abfahrtszeit"
  },
  "zona d'arrivo": {
    "en": "arrival area",
    "fr": "zone d'arrivée",
    "es": "zona de llegada",
    "de": "Ankunftszone"
  },
  "giorno": {
    "en": "day",
    "fr": "jour",
    "es": "día",
    "de": "Tag"
  },
  "mese": {
    "en": "month",
    "fr": "mois",
    "es": "mes",
    "de": "Monat"
  },
  "Km Percorsi": {
    "en": "Km driven",
    "fr": "Km parcourus",
    "es": "Km recorridos",
    "de": "Gefahrene km"
  },
  "Media Consumi": {
    "en": "Avg consumption",
    "fr": "Conso moyenne",
    "es": "Consumo medio",
    "de": "Ø Verbrauch"
  },
  "Primavera": {
    "en": "Spring",
    "fr": "Printemps",
    "es": "Primavera",
    "de": "Frühling"
  },
  "Estate": {
    "en": "Summer",
    "fr": "Été",
    "es": "Verano",
    "de": "Sommer"
  },
  "Autunno": {
    "en": "Autumn",
    "fr": "Automne",
    "es": "Otoño",
    "de": "Herbst"
  },
  "Inverno": {
    "en": "Winter",
    "fr": "Hiver",
    "es": "Invierno",
    "de": "Winter"
  },
  "Cambio gomme": {
    "en": "Tyre change",
    "fr": "Changement de pneus",
    "es": "Cambio de neumáticos",
    "de": "Reifenwechsel"
  },
  "Assicurazione": {
    "en": "Insurance",
    "fr": "Assurance",
    "es": "Seguro",
    "de": "Versicherung"
  },
  "Tagliando": {
    "en": "Service",
    "fr": "Entretien",
    "es": "Mantenimiento",
    "de": "Wartung"
  },
  "Bollo": {
    "en": "Road tax",
    "fr": "Taxe",
    "es": "Impuesto",
    "de": "Kfz-Steuer"
  },
  "Revisione": {
    "en": "Inspection",
    "fr": "Contrôle technique",
    "es": "Revisión",
    "de": "HU"
  },
  "Gomme": {
    "en": "Tyres",
    "fr": "Pneus",
    "es": "Neumáticos",
    "de": "Reifen"
  },
  "Scadenza": {
    "en": "Deadline",
    "fr": "Échéance",
    "es": "Vencimiento",
    "de": "Frist"
  },
  "giorni": {
    "en": "days",
    "fr": "jours",
    "es": "días",
    "de": "Tage"
  },
  "Km mancanti": {
    "en": "km remaining",
    "fr": "km restants",
    "es": "km restantes",
    "de": "verbleibende km"
  },
  "Nessun dato": {
    "en": "No data",
    "fr": "Aucune donnée",
    "es": "Sin datos",
    "de": "Keine Daten"
  },
  "Nessun intervento": {
    "en": "No service",
    "fr": "Aucune intervention",
    "es": "Sin intervenciones",
    "de": "Keine Wartung"
  },
  "Ricarica": {
    "en": "Charge",
    "fr": "Recharge",
    "es": "Recarga",
    "de": "Laden"
  },
  "Avvia": {
    "en": "Start",
    "fr": "Démarrer",
    "es": "Iniciar",
    "de": "Starten"
  },
  "Ferma": {
    "en": "Stop",
    "fr": "Arrêter",
    "es": "Parar",
    "de": "Stoppen"
  }
};

const UI2 = {
  "Oggi": {
    "en": "Today",
    "fr": "Aujourd'hui",
    "es": "Hoy",
    "de": "Heute"
  },
  "Ieri": {
    "en": "Yesterday",
    "fr": "Hier",
    "es": "Ayer",
    "de": "Gestern"
  },
  "Settimana": {
    "en": "Week",
    "fr": "Semaine",
    "es": "Semana",
    "de": "Woche"
  },
  "Mese": {
    "en": "Month",
    "fr": "Mois",
    "es": "Mes",
    "de": "Monat"
  },
  "Anno": {
    "en": "Year",
    "fr": "Année",
    "es": "Año",
    "de": "Jahr"
  },
  "Fuori": {
    "en": "Outside",
    "fr": "Dehors",
    "es": "Fuera",
    "de": "Außerhalb"
  },
  "Casa": {
    "en": "Home",
    "fr": "Maison",
    "es": "Casa",
    "de": "Zuhause"
  },
  "Pubblica": {
    "en": "Public",
    "fr": "Publique",
    "es": "Pública",
    "de": "Öffentlich"
  },
  "attesa": {
    "en": "waiting",
    "fr": "en attente",
    "es": "esperando",
    "de": "wartet"
  },
  "viaggi": {
    "en": "trips",
    "fr": "trajets",
    "es": "viajes",
    "de": "Fahrten"
  },
  "AC (lenta)": {
    "en": "AC (slow)",
    "fr": "AC (lente)",
    "es": "AC (lenta)",
    "de": "AC (langsam)"
  },
  "DC (fast)": {
    "en": "DC (fast)",
    "fr": "DC (rapide)",
    "es": "DC (rápida)",
    "de": "DC (schnell)"
  },
  "i filtri": {
    "en": "the filters",
    "fr": "les filtres",
    "es": "los filtros",
    "de": "die Filter"
  },
  "in archivio": {
    "en": "in the archive",
    "fr": "dans l'archive",
    "es": "en el archivo",
    "de": "im Archiv"
  },
  "Tagliando annuale": {
    "en": "Annual service",
    "fr": "Entretien annuel",
    "es": "Mantenimiento anual",
    "de": "Jährliche Wartung"
  },
  "(consegna)": {
    "en": "(delivery)",
    "fr": "(livraison)",
    "es": "(entrega)",
    "de": "(Übergabe)"
  },
  "Nessun dato stagionale": {
    "en": "No seasonal data",
    "fr": "Aucune donnée saisonnière",
    "es": "Sin datos estacionales",
    "de": "Keine saisonalen Daten"
  },
  "Nessun viaggio nel periodo scelto (servono viaggi ≥3 km con la temperatura esterna).": {
    "en": "No trip in the selected period (trips ≥3 km with outdoor temperature required).",
    "fr": "Aucun trajet sur la période choisie (trajets ≥3 km avec température extérieure requis).",
    "es": "Ningún viaje en el periodo elegido (se requieren viajes ≥3 km con la temperatura exterior).",
    "de": "Keine Fahrt im gewählten Zeitraum (Fahrten ≥3 km mit Außentemperatur erforderlich)."
  },
  "Tutte": {
    "en": "All",
    "fr": "Toutes",
    "es": "Todas",
    "de": "Alle"
  },
  "Tutto": {
    "en": "All",
    "fr": "Tout",
    "es": "Todo",
    "de": "Alles"
  },
  "Tutti": {
    "en": "All",
    "fr": "Tous",
    "es": "Todos",
    "de": "Alle"
  },
  "Auto in movimento": {
    "en": "Car driving",
    "fr": "Voiture en mouvement",
    "es": "Coche en movimiento",
    "de": "Auto in Bewegung"
  },
  "Auto parcheggiata": {
    "en": "Car parked",
    "fr": "Voiture garée",
    "es": "Coche aparcada",
    "de": "Auto geparkt"
  },
  "Inattiva": {
    "en": "Inactive",
    "fr": "Inactive",
    "es": "Inactiva",
    "de": "Inaktiv"
  },
  "Km oggi": {
    "en": "Km today",
    "fr": "Km aujourd'hui",
    "es": "Km hoy",
    "de": "Km heute"
  },
  // --- ajouts fr/en/es/de : valeurs d'etat HA, messages vides, toasts (traduits par _translateDom) ---
  "Fotovoltaico": {
      "en": "Solar",
      "fr": "Photovoltaïque",
      "es": "Solar",
      "de": "Photovoltaik"
  },
  "Gennaio": {
      "en": "January",
      "fr": "Janvier",
      "es": "Enero",
      "de": "Januar"
  },
  "Febbraio": {
      "en": "February",
      "fr": "Février",
      "es": "Febrero",
      "de": "Februar"
  },
  "Marzo": {
      "en": "March",
      "fr": "Mars",
      "es": "Marzo",
      "de": "März"
  },
  "Aprile": {
      "en": "April",
      "fr": "Avril",
      "es": "Abril",
      "de": "April"
  },
  "Maggio": {
      "en": "May",
      "fr": "Mai",
      "es": "Mayo",
      "de": "Mai"
  },
  "Giugno": {
      "en": "June",
      "fr": "Juin",
      "es": "Junio",
      "de": "Juni"
  },
  "Luglio": {
      "en": "July",
      "fr": "Juillet",
      "es": "Julio",
      "de": "Juli"
  },
  "Agosto": {
      "en": "August",
      "fr": "Août",
      "es": "Agosto",
      "de": "August"
  },
  "Settembre": {
      "en": "September",
      "fr": "Septembre",
      "es": "Septiembre",
      "de": "September"
  },
  "Ottobre": {
      "en": "October",
      "fr": "Octobre",
      "es": "Octubre",
      "de": "Oktober"
  },
  "Novembre": {
      "en": "November",
      "fr": "Novembre",
      "es": "Noviembre",
      "de": "November"
  },
  "Dicembre": {
      "en": "December",
      "fr": "Décembre",
      "es": "Diciembre",
      "de": "Dezember"
  },
  "Ricarica a Casa": {
      "en": "Home charging",
      "fr": "Recharge à la maison",
      "es": "Carga en casa",
      "de": "Laden zu Hause"
  },
  "Ricarica Pubblica": {
      "en": "Public charging",
      "fr": "Recharge publique",
      "es": "Carga pública",
      "de": "Öffentliches Laden"
  },
  "Non disponibile": {
      "en": "Not available",
      "fr": "Non disponible",
      "es": "No disponible",
      "de": "Nicht verfügbar"
  },
  "In carica (potenza non nota)": {
      "en": "Charging (power unknown)",
      "fr": "En charge (puissance inconnue)",
      "es": "Cargando (potencia desconocida)",
      "de": "Lädt (Leistung unbekannt)"
  },
  "Nessun viaggio.": {
      "en": "No trips.",
      "fr": "Aucun trajet.",
      "es": "Ningún viaje.",
      "de": "Keine Fahrten."
  },
  "Nessuna ricarica registrata": {
      "en": "No charges logged",
      "fr": "Aucune recharge enregistrée",
      "es": "Ninguna recarga registrada",
      "de": "Keine Ladungen erfasst"
  },
  "Nessuna sessione": {
      "en": "No sessions",
      "fr": "Aucune session",
      "es": "Ninguna sesión",
      "de": "Keine Sitzungen"
  },
  "Nessun dato storico.": {
      "en": "No historical data.",
      "fr": "Aucune donnée historique.",
      "es": "Sin datos históricos.",
      "de": "Keine Verlaufsdaten."
  },
  "Nessun dato risparmio.": {
      "en": "No savings data.",
      "fr": "Aucune donnée d'économies.",
      "es": "Sin datos de ahorro.",
      "de": "Keine Ersparnisdaten."
  },
  "Nessun dato per le fasce.": {
      "en": "No data for the time bands.",
      "fr": "Aucune donnée pour les plages.",
      "es": "Sin datos para las franjas.",
      "de": "Keine Daten für die Zeitfenster."
  },
  "Nessun dato per il filtro": {
      "en": "No data for the filter",
      "fr": "Aucune donnée pour le filtre",
      "es": "Sin datos para el filtro",
      "de": "Keine Daten für den Filter"
  },
  "Nessun dato per l'anno scelto": {
      "en": "No data for the selected year",
      "fr": "Aucune donnée pour l'année choisie",
      "es": "Sin datos para el año elegido",
      "de": "Keine Daten für das gewählte Jahr"
  },
  "Nessun intervento registrato": {
      "en": "No maintenance logged",
      "fr": "Aucune intervention enregistrée",
      "es": "Ningún mantenimiento registrado",
      "de": "Keine Wartung erfasst"
  },
  "Dati insufficienti.": {
      "en": "Insufficient data.",
      "fr": "Données insuffisantes.",
      "es": "Datos insuficientes.",
      "de": "Unzureichende Daten."
  },
  "Grafico non disponibile.": {
      "en": "Chart not available.",
      "fr": "Graphique indisponible.",
      "es": "Gráfico no disponible.",
      "de": "Diagramm nicht verfügbar."
  },
  "Mappa non disponibile": {
      "en": "Map not available",
      "fr": "Carte indisponible",
      "es": "Mapa no disponible",
      "de": "Karte nicht verfügbar"
  },
  "Posizione non disponibile": {
      "en": "Location not available",
      "fr": "Position indisponible",
      "es": "Ubicación no disponible",
      "de": "Standort nicht verfügbar"
  },
  "Nessuna automazione attiva (Renault/Wallbox/Bilanciamento).": {
      "en": "No active automations (Renault/Wallbox/Balancing).",
      "fr": "Aucune automatisation active (Renault/Wallbox/Équilibrage).",
      "es": "Ninguna automatización activa (Renault/Wallbox/Balanceo).",
      "de": "Keine aktiven Automatisierungen (Renault/Wallbox/Ausgleich)."
  },
  "Nessuna automazione Renault trovata. Usa \"Crea automazioni consigliate\" in Impostazioni.": {
      "en": "No Renault automation found. Use \"Create recommended automations\" in Settings.",
      "fr": "Aucune automatisation Renault trouvée. Utilise « Créer les automatisations recommandées » dans Réglages.",
      "es": "No se encontró ninguna automatización Renault. Usa \"Crear automatizaciones recomendadas\" en Ajustes.",
      "de": "Keine Renault-Automatisierung gefunden. Nutze \"Empfohlene Automatisierungen erstellen\" in den Einstellungen."
  },
  "Elimina": {
      "en": "Delete",
      "fr": "Supprimer",
      "es": "Eliminar",
      "de": "Löschen"
  },
  "Modifica": {
      "en": "Edit",
      "fr": "Modifier",
      "es": "Editar",
      "de": "Bearbeiten"
  },
  "Fascia di temperatura": {
      "en": "Temperature band",
      "fr": "Plage de température",
      "es": "Franja de temperatura",
      "de": "Temperaturbereich"
  },
  "kWh/100km (media)": {
      "en": "kWh/100km (average)",
      "fr": "kWh/100km (moyenne)",
      "es": "kWh/100km (media)",
      "de": "kWh/100km (Durchschnitt)"
  },
  "Ricariche FV": {
      "en": "Solar charges",
      "fr": "Recharges PV",
      "es": "Recargas solares",
      "de": "Solar-Ladungen"
  },
  "Ricariche Pubbliche": {
      "en": "Public charges",
      "fr": "Recharges publiques",
      "es": "Recargas públicas",
      "de": "Öffentliche Ladungen"
  },
  "SOH stimato %": {
      "en": "Estimated SOH %",
      "fr": "SOH estimé %",
      "es": "SOH estimado %",
      "de": "Geschätzter SOH %"
  },
  "Potenza istantanea wallbox": {
      "en": "Instant wallbox power",
      "fr": "Puissance instantanée wallbox",
      "es": "Potencia instantánea wallbox",
      "de": "Momentane Wallbox-Leistung"
  },
  "Mappa il sensore": {
      "en": "Map the sensor",
      "fr": "Associe le capteur",
      "es": "Asigna el sensor",
      "de": "Ordne den Sensor zu"
  },
  "in Configura → Wallbox.": {
      "en": "in Settings → Wallbox.",
      "fr": "dans Réglages → Wallbox.",
      "es": "en Ajustes → Wallbox.",
      "de": "unter Einstellungen → Wallbox."
  },
  "Serve la card «apexcharts-card»": {
      "en": "The «apexcharts-card» card is required",
      "fr": "La carte «apexcharts-card» est nécessaire",
      "es": "Se necesita la tarjeta «apexcharts-card»",
      "de": "Die Karte «apexcharts-card» wird benötigt"
  },
  "Per vedere questo grafico installa da": {
      "en": "To see this chart, install from",
      "fr": "Pour voir ce graphique, installe depuis",
      "es": "Para ver este gráfico, instala desde",
      "de": "Um dieses Diagramm zu sehen, installiere über"
  },
  "poi riavvia Home Assistant e ricarica la pagina.": {
      "en": "then restart Home Assistant and reload the page.",
      "fr": "puis redémarre Home Assistant et recharge la page.",
      "es": "luego reinicia Home Assistant y recarga la página.",
      "de": "starte dann Home Assistant neu und lade die Seite neu."
  },
  "Attiva il confronto con l'auto termica in": {
      "en": "Enable the comparison with the petrol car in",
      "fr": "Active la comparaison avec la voiture thermique dans",
      "es": "Activa la comparación con el coche térmico en",
      "de": "Aktiviere den Vergleich mit dem Verbrenner unter"
  },
  "Configura → Risparmi": {
      "en": "Settings → Savings",
      "fr": "Réglages → Économies",
      "es": "Ajustes → Ahorros",
      "de": "Einstellungen → Ersparnisse"
  },
  "Nessuno storico mensile ancora": {
      "en": "No monthly history yet",
      "fr": "Pas encore d'historique mensuel",
      "es": "Aún no hay historial mensual",
      "de": "Noch kein Monatsverlauf"
  },
  "Ricaricati": {
      "en": "Charged",
      "fr": "Rechargés",
      "es": "Cargado",
      "de": "Geladen"
  },
  "SOH ufficiale %": {
      "en": "Official SOH %",
      "fr": "SOH officiel %",
      "es": "SOH oficial %",
      "de": "Offizieller SOH %"
  },
  "Temperatura esterna (°C)": {
      "en": "Outdoor temperature (°C)",
      "fr": "Température extérieure (°C)",
      "es": "Temperatura exterior (°C)",
      "de": "Außentemperatur (°C)"
  },
  "A/C avviata": {
      "en": "A/C started",
      "fr": "Clim démarrée",
      "es": "A/C iniciado",
      "de": "Klima gestartet"
  },
  "Avvia carica (auto)": {
      "en": "Start charge (car)",
      "fr": "Démarrer la recharge (voiture)",
      "es": "Iniciar carga (coche)",
      "de": "Laden starten (Auto)"
  },
  "Viaggio chiuso": {
      "en": "Trip closed",
      "fr": "Trajet clôturé",
      "es": "Viaje cerrado",
      "de": "Fahrt beendet"
  },
  "CSV esportato": {
      "en": "CSV exported",
      "fr": "CSV exporté",
      "es": "CSV exportado",
      "de": "CSV exportiert"
  },
  "Aggiornamento auto richiesto": {
      "en": "Car refresh requested",
      "fr": "Actualisation de la voiture demandée",
      "es": "Actualización del coche solicitada",
      "de": "Fahrzeugaktualisierung angefordert"
  },
  "Km azzerati": {
      "en": "Km reset",
      "fr": "Km remis à zéro",
      "es": "Km reiniciados",
      "de": "Km zurückgesetzt"
  },
  "Energia azzerata": {
      "en": "Energy reset",
      "fr": "Énergie remise à zéro",
      "es": "Energía reiniciada",
      "de": "Energie zurückgesetzt"
  },
  "Costi azzerati": {
      "en": "Costs reset",
      "fr": "Coûts remis à zéro",
      "es": "Costes reiniciados",
      "de": "Kosten zurückgesetzt"
  },
  "Rinnovata +6 mesi": {
      "en": "Renewed +6 months",
      "fr": "Renouvelée +6 mois",
      "es": "Renovado +6 meses",
      "de": "Verlängert +6 Monate"
  },
  "Rinnovata +1 anno": {
      "en": "Renewed +1 year",
      "fr": "Renouvelée +1 an",
      "es": "Renovado +1 año",
      "de": "Verlängert +1 Jahr"
  },
  "Ricarica avviata": {
      "en": "Charge started",
      "fr": "Recharge démarrée",
      "es": "Carga iniciada",
      "de": "Ladung gestartet"
  },
  "Ricarica fermata": {
      "en": "Charge stopped",
      "fr": "Recharge arrêtée",
      "es": "Carga detenida",
      "de": "Ladung gestoppt"
  },
  "Luci": {
      "en": "Lights",
      "fr": "Feux",
      "es": "Luces",
      "de": "Lichter"
  },
  "Luci lampeggianti": {
      "en": "Flashing lights",
      "fr": "Appel de phares",
      "es": "Luces intermitentes",
      "de": "Lichthupe"
  },
  "Giorni avviso salvati": {
      "en": "Alert days saved",
      "fr": "Jours d'alerte enregistrés",
      "es": "Días de aviso guardados",
      "de": "Warntage gespeichert"
  },
  "Stop carica": {
      "en": "Stop charge",
      "fr": "Arrêter la recharge",
      "es": "Detener carga",
      "de": "Laden stoppen"
  },
  "Intervento registrato": {
      "en": "Maintenance logged",
      "fr": "Intervention enregistrée",
      "es": "Mantenimiento registrado",
      "de": "Wartung erfasst"
  },
  "Notifiche — attiva/disattiva": {
    "en": "Notifications — on/off",
    "fr": "Notifications — activer/désactiver",
    "es": "Notificaciones — activar/desactivar",
    "de": "Benachrichtigungen — ein/aus"
  },
  "Notifica attivata": {
    "en": "Notification enabled",
    "fr": "Notification activée",
    "es": "Notificación activada",
    "de": "Benachrichtigung aktiviert"
  },
  "Notifica disattivata": {
    "en": "Notification disabled",
    "fr": "Notification désactivée",
    "es": "Notificación desactivada",
    "de": "Benachrichtigung deaktiviert"
  },
  "Automazione attivata": {
    "en": "Automation enabled",
    "fr": "Automatisation activée",
    "es": "Automatización activada",
    "de": "Automatisierung aktiviert"
  },
  "Automazione disattivata": {
    "en": "Automation disabled",
    "fr": "Automatisation désactivée",
    "es": "Automatización desactivada",
    "de": "Automatisierung deaktiviert"
  },
  // --- pulsanti test notifica (p10): label letterali, tradotte da _translateDom ---
  "Avvio ricarica": { "en": "Charge start", "fr": "Démarrage recharge", "es": "Inicio de carga", "de": "Ladestart" },
  "Batteria bassa": { "en": "Low battery", "fr": "Batterie faible", "es": "Batería baja", "de": "Batterie niedrig" },
  "Riepilogo giornaliero": { "en": "Daily summary", "fr": "Récapitulatif du jour", "es": "Resumen diario", "de": "Tageszusammenfassung" },
  "Scadenze": { "en": "Deadlines", "fr": "Échéances", "es": "Vencimientos", "de": "Fristen" },
  "Bilanciamento casa": { "en": "Home balancing", "fr": "Équilibrage maison", "es": "Balanceo del hogar", "de": "Hausausgleich" },
  "Bilanciamento solare": { "en": "Solar balancing", "fr": "Équilibrage solaire", "es": "Balanceo solar", "de": "Solarausgleich" },
  "GSE stop": { "en": "GSE stop", "fr": "GSE stop", "es": "GSE parada", "de": "GSE-Stopp" },
  "GSE ripresa": { "en": "GSE resume", "fr": "GSE reprise", "es": "GSE reanudar", "de": "GSE Fortsetzung" },
  "Avvio programmato": { "en": "Scheduled start", "fr": "Démarrage programmé", "es": "Inicio programado", "de": "Geplanter Start" },
  // --- testi composti nel codice (prima letterali solo in italiano) ---
  "da configurare": { "en": "to be configured", "fr": "à configurer", "es": "por configurar", "de": "nicht konfiguriert" },
  "TOTALE": { "en": "TOTAL", "fr": "TOTAL", "es": "TOTAL", "de": "GESAMT" },
  "sess": { "en": "sess", "fr": "sess", "es": "ses.", "de": "Sitz." },
  "gg": { "en": "days", "fr": "j", "es": "días", "de": "Tage" },
  "giorni": { "en": "days", "fr": "jours", "es": "días", "de": "Tage" },
  "FV": { "en": "PV", "fr": "PV", "es": "FV", "de": "PV" },
  "Bat": { "en": "Bat", "fr": "Batt", "es": "Bat", "de": "Batt" },
  "Pub": { "en": "Pub", "fr": "Pub", "es": "Púb.", "de": "Öff." },
  "Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.": {
    "en": "kWh/€ charged before are missing: this value is inflated (earlier charges are not counted). Fill in Settings → Prices.",
    "fr": "Les kWh/€ chargés avant manquent : cette valeur est gonflée (les recharges précédentes ne sont pas comptées). Renseigne Réglages → Prix.",
    "es": "Faltan los kWh/€ cargados antes: este valor está inflado (las cargas anteriores no se cuentan). Rellena Ajustes → Precios.",
    "de": "Es fehlen die vorher geladenen kWh/€: dieser Wert ist überhöht (frühere Ladungen zählen nicht mit). Trage Einstellungen → Preise ein."
  },
  // --- toasts / messages encore absents de UI2 (traduits par _trText / _toast) ---
  "Nessun dato.": {
    "en": "No data.",
    "fr": "Aucune donnée.",
    "es": "Sin datos.",
    "de": "Keine Daten."
  },
  "inviato": {
    "en": "sent",
    "fr": "envoyé",
    "es": "enviado",
    "de": "gesendet"
  },
  "Filtro": {
    "en": "Filter",
    "fr": "Filtre",
    "es": "Filtro",
    "de": "Filter"
  },
  "Limite corrente": {
    "en": "Current limit",
    "fr": "Limite de courant",
    "es": "Límite de corriente",
    "de": "Stromlimit"
  },
  "Intervento eliminato": {
    "en": "Maintenance deleted",
    "fr": "Intervention supprimée",
    "es": "Mantenimiento eliminado",
    "de": "Wartung gelöscht"
  },
  "Ricarica eliminata": {
    "en": "Charge deleted",
    "fr": "Recharge supprimée",
    "es": "Recarga eliminada",
    "de": "Ladung gelöscht"
  },
  "Ricarica separata": {
    "en": "Charge split",
    "fr": "Recharge séparée",
    "es": "Recarga separada",
    "de": "Ladung geteilt"
  },
  "Ricarica modificata": {
    "en": "Charge updated",
    "fr": "Recharge modifiée",
    "es": "Recarga actualizada",
    "de": "Ladung aktualisiert"
  },
  "Ricarica registrata": {
    "en": "Charge logged",
    "fr": "Recharge enregistrée",
    "es": "Recarga registrada",
    "de": "Ladung erfasst"
  },
  "Notifica di prova inviata": {
    "en": "Test notification sent",
    "fr": "Notification de test envoyée",
    "es": "Notificación de prueba enviada",
    "de": "Testbenachrichtigung gesendet"
  },
  "Testi salvati": {
    "en": "Texts saved",
    "fr": "Textes enregistrés",
    "es": "Textos guardados",
    "de": "Texte gespeichert"
  },
  "Zone salvate": {
    "en": "Zones saved",
    "fr": "Zones enregistrées",
    "es": "Zonas guardadas",
    "de": "Zonen gespeichert"
  },
  "A/C: 21 °C": {
    "en": "A/C: 21 °C",
    "fr": "Clim : 21 °C",
    "es": "A/A: 21 °C",
    "de": "A/C: 21 °C"
  },
  "Configura → Bilanciamento casa": {
    "en": "Settings → Home balancing",
    "fr": "Configurer → Équilibrage maison",
    "es": "Configurar → Balanceo del hogar",
    "de": "Einstellungen → Hausausgleich"
  },
  "Configura → Fotovoltaico": {
    "en": "Settings → Solar",
    "fr": "Configurer → Photovoltaïque",
    "es": "Configurar → Solar",
    "de": "Einstellungen → Photovoltaik"
  },
  "Configura → Sperimentazione GSE": {
    "en": "Settings → GSE trial",
    "fr": "Configurer → Essai GSE",
    "es": "Configurar → Prueba GSE",
    "de": "Einstellungen → GSE-Test"
  },
  "Configura → Prezzi": {
    "en": "Settings → Prices",
    "fr": "Configurer → Prix",
    "es": "Configurar → Precios",
    "de": "Einstellungen → Preise"
  },
  "Configura → Comandi": {
    "en": "Settings → Commands",
    "fr": "Configurer → Commandes",
    "es": "Configurar → Comandos",
    "de": "Einstellungen → Befehle"
  },
  "Configura → Wallbox": {
    "en": "Settings → Wallbox",
    "fr": "Configurer → Wallbox",
    "es": "Configurar → Wallbox",
    "de": "Einstellungen → Wallbox"
  },
  "Batteria solo senza sole": {
    "en": "Battery only without sun",
    "fr": "Batterie uniquement sans soleil",
    "es": "Batería solo sin sol",
    "de": "Batterie nur ohne Sonne"
  },
  "Archivio viaggi vuoto": {
    "en": "Trip archive empty",
    "fr": "Archive des trajets vide",
    "es": "Archivo de viajes vacío",
    "de": "Fahrtarchiv leer"
  },
};

// Frasi da tradurre anche dentro testi piu lunghi (tooltip, celle con numeri, ecc.).
const PHRASES = [
  [
    "km mancanti",
    {
      "it": "km mancanti",
      "en": "km remaining",
      "fr": "km restants",
      "es": "km restantes",
      "de": "km übrig"
    }
  ],
  [
    "in archivio",
    {
      "it": "in archivio",
      "en": "in the archive",
      "fr": "dans l'archive",
      "es": "en el archivo",
      "de": "im Archiv"
    }
  ],
  [
    "i filtri",
    {
      "it": "i filtri",
      "en": "the filters",
      "fr": "les filtres",
      "es": "los filtros",
      "de": "die Filter"
    }
  ],
  [
    "Tagliando annuale",
    {
      "it": "Tagliando annuale",
      "en": "Annual service",
      "fr": "Entretien annuel",
      "es": "Mantenimiento anual",
      "de": "Jährliche Wartung"
    }
  ],
  [
    "attesa",
    {
      "it": "attesa",
      "en": "waiting",
      "fr": "en attente",
      "es": "esperando",
      "de": "wartet"
    }
  ],
  [
    "viaggi",
    {
      "it": "viaggi",
      "en": "trips",
      "fr": "trajets",
      "es": "viajes",
      "de": "Fahrten"
    }
  ],
  [
    "giorni",
    {
      "it": "giorni",
      "en": "days",
      "fr": "jours",
      "es": "días",
      "de": "Tage"
    }
  ],
  [
    "charge history",
    {
      "it": "storico ricariche",
      "en": "charge history",
      "fr": "historique des recharges",
      "es": "historial de recargas",
      "de": "Ladeverlauf"
    }
  ],
  [
    "(ridotta)",
    {
      "it": "(ridotta)",
      "en": "(reduced)",
      "fr": "(réduite)",
      "es": "(reducida)",
      "de": "(reduziert)"
    }
  ],
  [
    "(piena)",
    {
      "it": "(piena)",
      "en": "(full)",
      "fr": "(pleine)",
      "es": "(completa)",
      "de": "(voll)"
    }
  ],
  // "Fuori" esce dentro testi composti ("Fuori → Fuori" nella tabella Rotte): l'indice
  // per chiave esatta non lo prende, qui sì.
  [
    "Fuori",
    {
      "it": "Fuori",
      "en": "Outside",
      "fr": "Dehors",
      "es": "Fuera",
      "de": "Außerhalb"
    }
  ]
];

// --- Hrvatski prijevod (hr) ---
I18N.hr = {"nav_p12":"Spreman za polazak","h3_apprendimento":"Spreman za polazak","lrn_status":"Status","lrn_samples":"Uzorci","lrn_week":"Tipičan tjedan","lrn_next":"Sljedeći polazak","lrn_source":"Izvor","lrn_missing":"Nedostaje kWh","lrn_target":"Ciljni SoC","lrn_notify":"Obavijesti","lrn_shadow":"Sjenski način","lrn_only":"Samo obavijesti: bez upravljanja punjačem","lrn_reserve":"Rezervni km","lrn_src_learned":"naučeno","lrn_src_reserve":"rezerva","lrn_src_away":"izvan kuće","lrn_src_plus":"rezerva + putovanje","lrn_st_pronto":"Spreman za sutra","lrn_st_in_apprendimento":"Uči","lrn_st_da_caricare":"Preporučeno punjenje","lrn_st_disattivo":"Obavijest isključena","lrn_plug_true":"priključen","lrn_plug_false":"iskopčan","lrn_plug_null":"nepoznato","lrn_avviso_serale":"Večernja obavijest","lrn_avviso_carica_ora":"Puni sada","lrn_nessun_dato":"Nema podataka","h3_aspetto_lingua":"Izgled i jezik","h3_unita_visualizzazione":"Jedinice i prikaz","lbl_dist_unit":"Jedinica udaljenosti","lbl_currency":"Valuta","lbl_fx_gbp":"Tečaj EUR→GBP","lbl_dec_sep":"Decimalni separator","opt_dec_locale":"Lokalno (jezik)","opt_dec_comma":"Zarez (1.234,56)","opt_dec_dot":"Točka (1,234.56)","note_display_only":"Samo prikaz panela: senzori i povijest ostaju u km/€.","nav_p1":"Pregled","nav_p2":"Vožnje","nav_p3":"Statistika","nav_p4":"Punjenja","nav_p11":"Wallbox","nav_p5":"Zdravlje baterije","nav_p6":"Održavanje","nav_p7":"Uštede","nav_p8":"Dodatno","nav_p9":"Automatizacije","nav_p10":"Postavke","h3_comandi_renault":"Renault naredbe","h3_efficienza":"Učinkovitost","h3_oggi_a_colpo_d_occhio":"Danas ukratko","h3_ultima_ricarica":"Zadnje punjenje","h3_km_percorsi_7_giorni":"Prijeđeni km (7 dana)","h3_cronologia_posizione":"Povijest lokacija","h3_automazioni_attive":"Aktivne automatizacije","h3_scadenze_e_manutenzione":"Rokovi i održavanje","h3_archivio":"Arhiva","h3_dettaglio_viaggi_recenti":"Detalji nedavnih vožnji","h3_energia_caricata_differenziata":"Napunjena energija po izvoru","h3_percorrenza":"Kilometraža","h3_rotte_consumo_per_zona":"Rute (potrošnja po području)","h3_storico_mensile_tutti_gli_anni":"Mjesečna povijest (sve godine)","h3_aggiungi_ricarica_manuale":"Dodaj ručno punjenje","h3_distribuzione_ricariche":"Raspodjela punjenja","h3_storico_ricariche":"Povijest punjenja","h3_soh_ufficiale":"Službeni SOH","h3_soh_stimato":"Procijenjeni SOH","h3_kwh_per_1":"kWh po 1 %","h3_dove_finisce_l_energia":"Kamo odlazi energija","h3_sessioni_analizzate":"Analizirana punjenja","h3_tagliando":"Servis","h3_cambio_gomme":"Zamjena guma","h3_assicurazione":"Osiguranje","h3_registra_intervento":"Upiši održavanje","h3_interventi_registrati":"Upisani servisi","h3_risparmio_manutenzione":"Ušteda na održavanju","h3_termica_vs_elettrica":"Fosilno vs električno","h3_confronto_costi":"Usporedba troškova","h3_risparmio_per_periodo":"Ušteda po razdoblju","h3_fotovoltaico":"Solar","h3_come_si_calcola":"Kako se računa","h3_affidabilità_del_confronto":"Pouzdanost usporedbe","h3_vampire_drain":"Gubitak u mirovanju","h3_co2_evitata":"Izbjegnuti CO2","h3_scadenze":"Rokovi","h3_meteo_vs_consumi":"Vrijeme vs potrošnja","h3_top_e_stop_mese":"Najbolje i najgore · mjesec","h3_consumi_vs_temperatura":"Potrošnja vs temperatura","h3_consumi_per_fascia":"Potrošnja po dobu dana","h3_trend_mensile_kwh_100km":"Mjesečni trend kWh/100 km","h3_efficienza_per_zona":"Učinkovitost po području","h3_vampire_drain_7_gg":"Gubitak u mirovanju (7 dana)","h3_costo_ricarica_mese":"Trošak punjenja · mjesec","h3_prezzo_medio_kwh":"Prosječna cijena €/kWh","h3_risparmio_vs_termica":"Ušteda vs fosilno","h3_orario_di_partenza":"Vrijeme polaska","h3_note":"Napomene","h3_notifiche":"Obavijesti","h3_programma_ricarica":"Raspored punjenja","h3_programma_clima":"Raspored klime","h3_avviso_batteria_bassa":"Upozorenje: prazna baterija","h3_come_si_cambiano_i_parametri":"Kako mijenjati postavke","h3_prezzi_energia":"Cijene energije","h3_batteria":"Baterija","h3_reset_e_export":"Reset i izvoz","h3_palette_colori_renault":"Paleta (Renault boje)","h3_automazioni":"Automatizacije","h3_stato_wallbox":"Stanje wallboxa","h3_sessione_corrente":"Trenutno punjenje","h3_stima_ricarica":"Procjena punjenja","h3_potenza_wallbox_48_h":"Snaga wallboxa (48 h)","h3_bilanciamento_casa":"Balansiranje kućne potrošnje","h3_sperimentazione_gse":"GSE pokus","h3_bilanciamento_fotovoltaico":"Solarno balansiranje","h3_lingua":"Jezik","lbl_viaggio_in_corso":"Vožnja u tijeku","lbl_wallbox_ora":"Wallbox sada","lbl_carburante_evitato":"Ušteđeno gorivo","lbl_tagliandi":"+ Servisi","lbl_bollo":"+ Cestarina","lbl_consumata_oggi":"Potrošeno danas","lbl_kwh_usati_oggi":"kWh potrošeno danas","lbl_km_oggi":"Km danas","lbl_ricaricati_oggi":"Napunjeno danas","lbl_ricariche_oggi":"Punjenja danas","lbl_ricariche_mensili":"Punjenja ovaj mjesec","lbl_data":"Datum","lbl_energia":"Energija","lbl_batteria":"Baterija","lbl_media":"Prosjek","lbl_costo_eff":"Trošak · Učink.","lbl_casa_wallbox":"Kuća (wallbox)","lbl_fotovoltaico":"Solar","lbl_colonnine":"Javne punionice","lbl_dalla_rete_ac":"Iz mreže (AC)","lbl_in_batteria":"U bateriju","lbl_dispersa":"Izgubljeno","lbl_efficienza":"Učinkovitost","lbl_prossimo_km":"Sljedeći (km)","lbl_speso_finora":"Potrošeno do sada","lbl_scadenza_a_km":"Rok po km","lbl_scadenza_a_data":"Rok po datumu","lbl_ultimo_cambio_a":"Zadnja zamjena na","lbl_prossimo_cambio":"Sljedeća zamjena","lbl_ultimo_cambio_km":"Zadnja zamjena (km)","lbl_scadenza_a_data_opz":"Rok po datumu (opc.)","lbl_scadenza":"Rok","lbl_costo_annuo":"Godišnji trošak","lbl_termica_teorica_450_×_tagliandi":"Teorijski fosilni (450 € × servisi)","lbl_spesa_reale_ev":"Stvarni trošak EV-a","lbl_risparmio_tagliandi":"Ušteda na servisima","lbl_risparmio_bollo":"Ušteda na cestarini","lbl_mese":"Mjesec","lbl_anno":"Godina","lbl_km_miei_dall_attivazione":"Moji km (od aktivacije)","lbl_prezzo_carburante":"Cijena goriva","lbl_risparmiato_col_fv":"Ušteđeno solarom","lbl_energia_dal_fv":"Energija iz solara","lbl_ricaricato_fv_questo_mese":"Napunjeno solarom ovaj mjesec","lbl_energia_fv_totale":"Ukupno solarne energije","lbl_temperatura_esterna":"Vanjska temperatura","lbl_consumo_attuale":"Trenutna potrošnja","lbl_migliore":"Najbolje","lbl_peggiore":"Najgore","lbl_energia_casa_totale":"Energija kod kuće (ukupno)","lbl_servizio_notify":"Servis obavijesti","lbl_attivo":"Aktivno","lbl_inizio":"Početak","lbl_fine":"Kraj","lbl_soc_obiettivo":"Ciljni SoC %","lbl_giorni":"Dani","lbl_orario":"Vrijeme","lbl_soglia":"Prag","lbl_dalle":"Od","lbl_alle":"Do","lbl_costo_casa":"Cijena kod kuće","lbl_costo_colonnina":"Cijena javne punionice","lbl_costo_fotovoltaico":"Cijena solara","lbl_obiettivo_ricarica":"Cilj punjenja","lbl_capacità":"Kapacitet","lbl_soh_ufficiale":"Službeni SOH","lbl_costo_assicurazione":"Cijena osiguranja","lbl_servizio_notify_2":"Servis obavijesti","lbl_preavviso_scadenze":"Podsjetnik na rokove","lbl_lingua_pannello":"Jezik panela","lbl_potenza_ora":"Snaga sada","lbl_corrente":"Struja","lbl_tensione":"Napon","lbl_temperatura":"Temperatura","lbl_motivo_limite":"Razlog ograničenja","lbl_tempo_di_ricarica":"Vrijeme punjenja","lbl_potenza_wallbox":"Snaga wallboxa","lbl_energia_totale":"Ukupna energija","lbl_limite":"Ograničenje","lbl_tempo_stimato":"Procijenjeno trajanje","lbl_orario_stimato":"Procijenjeno vrijeme","lbl_costo_stimato":"Procijenjeni trošak","lbl_consumo_casa":"Potrošnja kuće","lbl_soglia_contatore":"Prag brojila","lbl_ampere_wallbox":"Ampera wallboxa","lbl_attiva":"Aktivno","lbl_limite_adesso":"Ograničenje sada","lbl_fascia_piena":"Puni pojas","lbl_batteria_solo_senza_sole":"Baterija samo bez sunca","lbl_surplus_rete":"Višak u mrežu","lbl_prelievo_rete":"Uzimanje iz mreže","lbl_ampere_impostati":"Postavljeni amperi","opt_tutti_gli_anni":"Sve godine","opt_tutti_i_mesi":"Svi mjeseci","opt_casa":"Kuća","opt_fotovoltaico":"Solar","opt_pubblica":"Javno","opt_manuale":"Ručno","opt_tagliando":"Servis","opt_cambio_gomme":"Zamjena guma","opt_riparazione":"Popravak","opt_altro":"Ostalo","opt_settimana":"Tjedan","opt_mese":"Mjesec","opt_stagione":"Sezona","opt_tutto":"Sve","opt_automatica_home_assistant":"Automatski (Home Assistant)","note_stima_verso_il_obiettivo_configurato_con":"Procjena do postavljenog ciljnog %. Kad se auto ne puni, prikazuje zadnje stanje.","note_sopra_la_soglia_10_min_ridotta_a_sotto_l":"Iznad praga 10 min → smanjeni A; ispod 80 % 15 min → maks. A. Senzor/brojilo u <b>Postavke → Balansiranje kuće</b>.","note_fuori_fascia_la_wallbox_è_limitata_alla_":"Izvan pojasa wallbox je ograničen na smanjenu snagu. Vremena u <b>Postavke → GSE pokus</b>.","note_adatta_gli_ampere_per_tenere_il_prelievo":"Prilagođava ampere da uzimanje iz mreže bude ~0. Uz <b>Baterija samo bez sunca</b> auto se danju puni <b>čistim solarom</b>; kućna baterija uskače tek kad se uzima iz mreže (večer/noć). Senzori u <b>Postavke → Solar</b>.","ph_es_colonnina_dc_autostrada":"npr. DC punionica","ph_es_60000":"npr. 60000","ttl_filtra_settimana":"Filtar: tjedan","ttl_filtra_mese":"Filtar: mjesec","ttl_filtra_anno":"Filtar: godina","note_confronto":"Usporedba <b>od instalacije</b> je najpouzdanija: obje strane dolaze iz stvarnih podataka (km odvoženi uz aktivnu integraciju vs upisana punjenja). <b>Ukupna</b> ovisi o kWh/€ upisanima u Postavke → Cijene. Obje koriste km <b>od aktivacije</b>, ne cijelu kilometražu: km koje su odvozili drugi (rabljeni auto) ne ulaze u usporedbu.","note_crea":"Obavijesti (početak, kraj punjenja, prazna baterija) šalje sama integracija: automatizacije nisu potrebne. Ako još imaš stare \"Renault EV Center\" automatizacije, obriši ih u Postavke → Automatizacije da ne dobivaš dvostruke obavijesti. Gotovi primjeri su u examples/.","mesi":"siječanj|veljača|ožujak|travanj|svibanj|lipanj|srpanj|kolovoz|rujan|listopad|studeni|prosinac","lbl_nt_start":"Naslov početka","lbl_nt_end_title":"Naslov završetka","lbl_nt_end_body":"Poruka završetka","ph_nt_body":"📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}","btn_notify_save":"Spremi tekstove","nt_sum":"Dnevni sažetak","nt_start":"Obavijest o početku punjenja","nt_end":"Obavijest o kraju punjenja","nt_low":"Podsjetnik: prazna baterija","nt_deadline":"Podsjetnik na rokove","nt_ready":"Obavijest o polasku","nt_time_saved":"Vrijeme spremljeno","lbl_prova_notifiche":"Pošalji probnu obavijest (primjer podataka)","note_nt_vars":"Varijable: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Prazno = zadani tekst.","toast_notify_saved":"Tekstovi spremljeni","h3_backup":"Sigurnosna kopija podataka","btn_export_data":"Izvezi sve podatke","btn_import_data":"Uvezi iz datoteke","note_backup":"Jedna JSON datoteka s vožnjama, punjenjima, poviješću i brojačima. Uvoz na drugoj instalaciji zamjenjuje podatke.","toast_export_ok":"Kopija preuzeta","toast_import_ok":"Podaci uvezeni","toast_import_err":"Neispravna datoteka ili neuspjela radnja","confirm_import":"Zamijeniti sve podatke sadržajem datoteke? Ovo se ne može poništiti.","h3_zone_ricariche":"Zone punjenja","btn_salva_zone":"Spremi zone","note_zone":"Punjenja u ovim zonama računaju se kao javna, po cijeni koju postaviš. Kuća (home) ostaje zona za balansiranje wallboxa i solar.","toast_zone_salvate":"Zone spremljene","mode_dark":"Tamno","mode_light":"Svijetlo","theme_ev":"EV Center","theme_blu":"Plavi Megane","theme_giallo":"R5 žuta","theme_verde":"R4 zelena","theme_aviation":"Aviation siva","chip_in_carica":"Puni se","chip_non_in_carica":"Ne puni se","state_in_carica":"Puni se","state_non_in_carica":"Ne puni se","chip_collegata":"Priključen","chip_scollegata":"Iskopčan","state_collegata":"Priključen","state_scollegata":"Iskopčan","wb_attiva":"Wallbox aktivan","st_available":"Spreman","st_charging":"Puni","st_preparing":"Priprema","st_suspended":"Pauzirano","st_finishing":"Završava","st_faulted":"Greška","st_idle":"Miruje","st_connected":"Priključen","st_disconnected":"Isključen","st_completed":"Završeno","st_error":"Greška","st_need_auth":"Priključen, čeka","st_paused":"Pauzirano","st_locked":"Zaključan","toast_no_ac":"Nije pronađena naredba za klimu u autu","toast_no_start":"Nije pronađen početak punjenja (poveži 'Charge start button' u postavkama)","toast_no_wb_start":"Nije pronađena naredba za pokretanje wallboxa (postavi wallbox)","toast_no_wb_stop":"Zaustavljanje wallboxa nije povezano (Postavke → Wallbox → Charge stop)","toast_no_horn":"Sirena nije povezana (Postavke → Naredbe)","toast_no_lights":"Svjetla nisu povezana (Postavke → Naredbe)","toast_kwh":"Upiši kWh","confirm_del_charge":"Obrisati ovo punjenje?","btn_save_charge":"Spremi promjene","btn_add_charge":"Upiši punjenje","ttl_edit_charge":"Uredi","ttl_del_charge":"Obriši","ttl_split_charge":"Podijeli","toast_charge_split":"Punjenje podijeljeno","ph_cerca":"Traži…","cal_today":"Danas","toast_charge_added":"Punjenje upisano","toast_charge_updated":"Punjenje ažurirano","toast_charge_deleted":"Punjenje obrisano","toast_no_stop":"Zaustavljanje punjenja nije povezano (Postavke → Wallbox)"};
(function () {
  const ui = {"\"Automatica\" segue la lingua di HA.":"\"Automatski\" prati jezik HA.","% batt./100km":"% bat./100 km","% batteria persa da fermo ogni giorno.":"% baterije izgubljeno u mirovanju dnevno.","% consumata oggi":"% potrošeno danas","% oggi":"% danas","(dichiarate,":"(deklarirano,","(revisione/bollo/assicurazione).":"(tehnički/cestarina/osiguranje).",", sotto la soglia, nella fascia oraria e nei giorni scelti.":", ispod praga, u odabranom vremenu i danima.",". La linea tratteggiata è la tendenza. Passa il mouse sui punti per i dettagli.":". Isprekidana linija je trend. Prijeđi mišem preko točaka za detalje.",": km × consumo × prezzo carburante + tagliandi + bollo.":": km × potrošnja × cijena goriva + servisi + cestarina.",": l'integrazione aggiunge l'":": integracija dodaje ",": ricariche registrate + quelle dichiarate + tagliandi reali + bollo EV.":": upisana punjenja + deklarirana + stvarni servisi + cestarina za EV.",": servizio notify, % minima e fascia oraria del promemoria, modalità programmazione (orario o %), orari e % di avvio/stop, pulsante di avvio carica e number target per lo stop. Gli interruttori si trovano anche tra i dispositivi (\"Renault EV Center\" → switch).":": servis obavijesti, min. % podsjetnika i vremenski prozor, način rasporeda (vrijeme ili %), vremena i % početka/kraja, gumb za početak punjenja i ciljni broj za zaustavljanje. Prekidači su i pod uređajima (\"Renault EV Center\" → prekidač).",": termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.":": fosilno − električno. Razdoblja (mjesec/godina) koriste podatke tog razdoblja.","= capacità × SOH ÷ 100":"= kapacitet × SOH ÷ 100","A che ora parti di più: histogram per ora.":"Kad najčešće krećeš: histogram po satu.","Anno:":"Godina:","Arrivo · via · paese":"Dolazak · ulica · država","Automazioni":"Automatizacije","Avg efficienza":"Prosj. učinkovitost","Avvia A/C":"Upali klimu","Avvia carica":"Pokreni punjenje","Batteria":"Baterija","Batteria FV":"Baterija FN","Capacità stim. (kWh)":"Procij. kapacitet (kWh)","CO2 evitata vs termica (termica − rete).":"Izbjegnuti CO2 vs benzin (benzin − mreža).","Carica":"Punjenje","Caricati":"Napunjeno","Casa vs Pubblica":"Kuća vs javno","Clacson":"Sirena","Configura → Wallbox → Potenza istantanea":"Postavke → Wallbox → Trenutna snaga","Consumata":"Potrošeno","Consumo medio kWh/100km":"Prosječna potrošnja kWh/100 km","Costo":"Trošak","Costo totale €":"Ukupni trošak €","Costo €":"Trošak €","Da installazione":"Od instalacije","Data":"Datum","Descrizione":"Opis","Distanza km":"Udaljenost km","Distanza viaggi (km)":"Udaljenost vožnje (km)","Dom":"Ned","Durata":"Trajanje","Durata min":"Trajanje min","Durata media":"Prosječno trajanje","Eff.":"Učink.","Elettrica":"Električni","Energia caricata kWh":"Napunjena energija kWh","Energia totale kWh":"Ukupna energija kWh","Energia usata kWh":"Potrošena energija kWh","Extra":"Dodatno","Fine ricarica":"Kraj punjenja","Freddo = blu, caldo = rosso":"Hladno = plavo, toplo = crveno","Gio":"Čet","Il risparmio è la differenza fra quello che avresti speso con l'auto termica e quello che hai speso davvero.":"Ušteda je razlika između onoga što bi potrošio s fosilnim autom i onoga što si stvarno potrošio.","Impostazioni":"Postavke","Impostazioni → Integrazioni → Renault EV Center → Configura":"Postavke → Integracije → Renault EV Center → Configure","Indirizzo":"Adresa","Inserisci i":"Upiši","Km":"Km","Km / Giorni":"Km / dani","La schedulazione crea/aggiorna un'":"Raspored stvara/ažurira","Lampeggia":"Žmigavci","Lun":"Pon","Manutenzione":"Održavanje","Mar":"Uto","Media kWh/100km in ogni fascia di temperatura. Passa il mouse sulle barre per i dettagli.":"Prosječni kWh/100 km u svakom temperaturnom pojasu. Prijeđi mišem preko stupaca za detalje.","Media mensile del consumo: vedi se migliora o peggiora.":"Mjesečna prosječna potrošnja: vidi poboljšava li se ili pogoršava.","Media per stagione":"Prosjek po sezoni","Mer":"Sri","Nominale (kWh)":"Nazivni (kWh)","Nessun cambio di posizione registrato.":"Nema zabilježene promjene lokacije.","Nessuna scadenza":"Nema roka","Non in carica":"Ne puni se","Ora":"Vrijeme","Panoramica":"Pregled","Partenza · via · paese":"Polazak · ulica · država","Periodo":"Razdoblje","Potenza picco kW":"Vršna snaga kW","Premi":"Pritisni","Preme il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).":"Pritišće gumb za klimu u odabrano vrijeme (način/temperatura se ne mogu poslati Renault gumbima).","Presa":"Utikač","Prezzo medio di ogni kWh ricaricato.":"Prosječna cijena svakog napunjenog kWh.","Prezzo medio €/kWh":"Prosječna cijena €/kWh","Prossima scadenza":"Sljedeći rok","Quanto avresti speso a termica vs quanto hai speso con l'EV.":"Koliko bi potrošio na gorivo vs koliko si potrošio na EV.","Quanto spendi ogni mese in ricariche.":"Koliko svaki mjesec trošiš na punjenje.","Rete":"Mreža","Ricariche":"Punjenja","Rinnova +1 anno":"Obnovi +1 godina","Rinnova +6 mesi":"Obnovi +6 mjeseci","Risparmi":"Uštede","Risparmio":"Ušteda","Risparmio = kWh dal FV × (costo rete casa − costo FV).":"Ušteda = kWh iz solara × (cijena mreže kod kuće − cijena solara).","Rotta":"Ruta","Sab":"Sub","Salute batteria":"Zdravlje baterije","Scadenze: da":"Rokovi: od","Sensore preso da":"Senzor iz","Sessioni":"Punjenja","Settimana:":"Tjedan:","Sono le automazioni create in Home Assistant (Impostazioni → Automazioni). Accendile/spegni da qui, senza YAML.":"Ovo su automatizacije stvorene u Home Assistantu (Postavke → Automatizacije). Pali ih i gasi ovdje, bez YAML-a.","Spesa":"Trošak","Statistiche":"Statistika","Temi HA in /themes: renault-blu, giallo, verde, aviation":"HA teme u /themes: renault-blu, giallo, verde, aviation","Tempo di guida":"Vrijeme vožnje","Termica":"Benzin","Tipo":"Vrsta","Totale":"Ukupno","Totale viaggi":"Ukupno vožnji","Tutto in":"Sve uključeno","Un punto per viaggio (≥3 km): kWh/100km vs temperatura.":"Jedna točka po vožnji (≥3 km): kWh/100 km vs temperatura.","Una notifica al giorno quando l'auto è":"Jedna obavijest dnevno kad je auto","Usati":"Iskorišteno","Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.":"Korisno za DC punionice. Ako ostaviš cijenu praznu, ostaje 0 €.","Vampire drain: % persa a fermo (batteria spenta).":"Gubitak u mirovanju: % izgubljen dok auto stoji (ugašen).","Ven":"Pet","Viaggi":"Vožnje","Viaggi totali":"Ukupno vožnji","Voce":"Stavka","WLTP casa madre a 100% vs reale (capacità ÷ media di tutti i viaggi).":"Tvornički WLTP na 100 % vs stvarni (kapacitet ÷ prosjek svih vožnji).","Zona ricarica":"Zona punjenja","a":"do","a casa":"kod kuće","automazione":"automatizacija","configurato e ti dice a quanti km cambiarle.":" i javlja ti na koliko km ih mijenjati.","costo/100km":"trošak/100 km","costo/km":"trošak/km","da":"od","dalle ricariche a casa":"od punjenja kod kuće","evitata = termica − rete":"izbjegnuto = benzin − mreža","gg":"d","in Home Assistant (orario + giorni) che preme il tasto di avvio.":"u Home Assistantu (vrijeme + dani) koja pritišće gumb za početak.","intervallo gomme":"postavljeni interval guma","interventi)":"servisa)","kWh a bordo":"kWh u bateriji","kWh oggi":"kWh danas","kWh oggi · ieri":"kWh danas · jučer","kWh) · Mese:":"kWh) · Mjesec:","kWh/100km medi per zona d'arrivo: dove consumi di più.":"Prosječni kWh/100 km po području dolaska: gdje najviše trošiš.","km dal":"km od","km dall'attivazione (odometro − km iniziali)":"km od aktivacije (kilometraža − početni km)","km dell'ultimo cambio":"km zadnje zamjene","modificabile, si salva nel number":"može se mijenjati, sprema se u broj","· termica":"· benzin","— include i valori dichiarati":"— uključuje deklarirane vrijednosti","— solo dati reali":"— samo stvarni podaci","€ vs elettrica":"€ vs električni","€/anno":"€/godina","FERMA":"STOP","AVVIA":"START","NETTO":"NETO","Carburante":"Gorivo","azzera date":"obriši datume","Crea automazioni consigliate":"Stvori preporučene automatizacije","Aggiungi intervento":"Dodaj servis","Corrente di carica (A)":"Struja punjenja (A)","Chiudi viaggio ora":"Zatvori vožnju sada","Differenza":"Razlika","Risparmio netto":"Neto ušteda","Applica corrente":"Primijeni struju","Registra ricarica":"Upiši punjenje","Salva":"Spremi","Salva giorni":"Spremi dane","Salva programma clima":"Spremi raspored klime","Salva programma ricarica":"Spremi raspored punjenja","Salva scadenza tagliando":"Spremi rok servisa","Bollo":"Cestarina","Esporta viaggi CSV":"Izvezi vožnje u CSV","Aggiorna posizione auto":"Osvježi lokaciju auta","Reset contatori Costi":"Resetiraj brojače troškova","Reset contatori Energia":"Resetiraj brojače energije","Reset contatori Km":"Resetiraj brojače km","Tagliandi":"Servisi","Auto termica":"Fosilni auto","Ricariche prima":"Ranija punjenja","Auto elettrica":"Električni auto","Automazioni create — attiva/disattiva":"Stvorene automatizacije — uklj./isklj.","Range reale vs dichiarato":"Stvarni vs deklarirani domet","Sconosciuto":"Nepoznato","attivo":"aktivno","spento":"isključeno","Netto":"Neto","Reale · media viaggi":"Stvarni · prosjek vožnji","Dichiarato · WLTP":"Deklarirani · WLTP","casa madre al 100%":"tvornički na 100 %","Nessun number corrente wallbox in configurazione":"Nije postavljen broj za struju wallboxa","Nessun viaggio per il filtro scelto":"Nema vožnji za odabrani filtar","n. viaggi":"br. vožnji","ora di partenza":"vrijeme polaska","zona d'arrivo":"područje dolaska","giorno":"dan","mese":"mjesec","Km Percorsi":"Prijeđeni km","Media Consumi":"Prosj. potrošnja","Primavera":"Proljeće","Estate":"Ljeto","Autunno":"Jesen","Inverno":"Zima","Cambio gomme":"Zamjena guma","Assicurazione":"Osiguranje","Tagliando":"Servis","Bollo":"Cestarina","Revisione":"Tehnički","Gomme":"Gume","Scadenza":"Rok","giorni":"dana","Km mancanti":"km preostalo","Nessun dato":"Nema podataka","Nessun intervento":"Nema servisa","Ricarica":"Punjenje","Avvia":"Početak","Ferma":"Stop"};
  const ui2 = {"Oggi":"Danas","Ieri":"Jučer","Settimana":"Tjedan","Mese":"Mjesec","Anno":"Godina","Fuori":"Vani","Casa":"Kuća","Pubblica":"Javno","attesa":"čeka","viaggi":"vožnji","AC (lenta)":"AC (sporo)","DC (fast)":"DC (brzo)","i filtri":"filtere","in archivio":"u arhivi","Tagliando annuale":"Godišnji servis","(consegna)":"(isporuka)","Nessun dato stagionale":"Nema sezonskih podataka","Nessun viaggio nel periodo scelto (servono viaggi ≥3 km con la temperatura esterna).":"Nema vožnje u odabranom razdoblju (potrebne vožnje ≥3 km s vanjskom temperaturom).","Tutte":"Sve","Tutto":"Sve","Tutti":"Sve","Auto in movimento":"Auto u vožnji","Auto parcheggiata":"Auto parkiran","Inattiva":"Neaktivno","Km oggi":"Km danas","Fotovoltaico":"Solar","Gennaio":"Siječanj","Febbraio":"Veljača","Marzo":"Ožujak","Aprile":"Travanj","Maggio":"Svibanj","Giugno":"Lipanj","Luglio":"Srpanj","Agosto":"Kolovoz","Settembre":"Rujan","Ottobre":"Listopad","Novembre":"Studeni","Dicembre":"Prosinac","Ricarica a Casa":"Punjenje kod kuće","Ricarica Pubblica":"Javno punjenje","Non disponibile":"Nije dostupno","In carica (potenza non nota)":"Puni se (snaga nepoznata)","Nessun viaggio.":"Nema vožnji.","Nessuna ricarica registrata":"Nema zabilježenih punjenja","Nessuna sessione":"Nema sesija","Nessun dato storico.":"Nema povijesnih podataka.","Nessun dato risparmio.":"Nema podataka o uštedi.","Nessun dato per le fasce.":"Nema podataka po tarifama.","Nessun dato per il filtro":"Nema podataka za odabrani filtar","Nessun dato per l'anno scelto":"Nema podataka za odabranu godinu","Nessun intervento registrato":"Nema zabilježenih servisa","Dati insufficienti.":"Nedovoljno podataka.","Grafico non disponibile.":"Grafikon nije dostupan.","Mappa non disponibile":"Karta nije dostupna","Posizione non disponibile":"Lokacija nije dostupna","Nessuna automazione attiva (Renault/Wallbox/Bilanciamento).":"Nema aktivnih automatizacija (Renault/Wallbox/Balansiranje).","Nessuna automazione Renault trovata. Usa \"Crea automazioni consigliate\" in Impostazioni.":"Nije pronađena Renault automatizacija. Koristi \"Stvori preporučene automatizacije\" u Postavkama.","Elimina":"Izbriši","Modifica":"Uredi","Fascia di temperatura":"Raspon temperature","kWh/100km (media)":"kWh/100 km (prosjek)","Ricariche FV":"Punjenja iz solara","Ricariche Pubbliche":"Javna punjenja","SOH stimato %":"Procijenjeni SOH %","Potenza istantanea wallbox":"Trenutna snaga wallboxa","Mappa il sensore":"Poveži senzor","in Configura → Wallbox.":"u Postavkama → Wallbox.","Serve la card «apexcharts-card»":"Potrebna je kartica «apexcharts-card»","Per vedere questo grafico installa da":"Za prikaz ovog grafikona instaliraj iz","poi riavvia Home Assistant e ricarica la pagina.":"zatim ponovno pokreni Home Assistant i osvježi stranicu.","Attiva il confronto con l'auto termica in":"Omogući usporedbu s benzinskim autom u","Configura → Risparmi":"Postavke → Uštede","Nessuno storico mensile ancora":"Još nema mjesečne povijesti","Ricaricati":"Napunjeno","SOH ufficiale %":"Službeni SOH %","Temperatura esterna (°C)":"Vanjska temperatura (°C)","A/C avviata":"Klima pokrenuta","Avvia carica (auto)":"Pokreni punjenje (auto)","Viaggio chiuso":"Vožnja završena","CSV esportato":"CSV izvezen","Aggiornamento auto richiesto":"Zatraženo osvježavanje auta","Km azzerati":"Kilometri vraćeni na nulu","Energia azzerata":"Energija vraćena na nulu","Costi azzerati":"Troškovi vraćeni na nulu","Rinnovata +6 mesi":"Produljeno za 6 mjeseci","Rinnovata +1 anno":"Produljeno za 1 godinu","Ricarica avviata":"Punjenje pokrenuto","Ricarica fermata":"Punjenje zaustavljeno","Luci":"Svjetla","Luci lampeggianti":"Bljeskanje svjetlima","Giorni avviso salvati":"Dani upozorenja spremljeni","Stop carica":"Zaustavi punjenje","Intervento registrato":"Servis zabilježen","Notifiche — attiva/disattiva":"Obavijesti — uključi/isključi","Notifica attivata":"Obavijest uključena","Notifica disattivata":"Obavijest isključena","Automazione attivata":"Automatizacija uključena","Automazione disattivata":"Automatizacija isključena","Avvio ricarica":"Početak punjenja","Batteria bassa":"Niska razina baterije","Riepilogo giornaliero":"Dnevni sažetak","Scadenze":"Rokovi","Bilanciamento casa":"Balansiranje opterećenja kuće","Bilanciamento solare":"Balansiranje prema solaru","GSE stop":"GSE zaustavljanje","GSE ripresa":"GSE nastavak","Avvio programmato":"Planirani početak","da configurare":"treba postaviti","TOTALE":"UKUPNO","sess":"sesija","gg":"dana","giorni":"dana","FV":"Sol","Bat":"Bat","Pub":"Jav","Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.":"Nedostaju kWh/€ napunjeni prije integracije: ova vrijednost je prenapuhana (ranija punjenja nisu uračunata). Ispuni Postavke → Cijene.","Nessun dato.":"Nema podataka.","inviato":"poslano","Filtro":"Filtar","Limite corrente":"Ograničenje struje","Intervento eliminato":"Servis obrisan","Ricarica eliminata":"Punjenje obrisano","Ricarica separata":"Punjenje podijeljeno","Ricarica modificata":"Punjenje ažurirano","Ricarica registrata":"Punjenje upisano","Notifica di prova inviata":"Probna obavijest poslana","Testi salvati":"Tekstovi spremljeni","Zone salvate":"Zone spremljene","A/C: 21 °C":"Klima: 21 °C","Configura → Bilanciamento casa":"Postavke → Balansiranje kuće","Configura → Fotovoltaico":"Postavke → Solar","Configura → Sperimentazione GSE":"Postavke → GSE pokus","Configura → Prezzi":"Postavke → Cijene","Configura → Comandi":"Postavke → Naredbe","Configura → Wallbox":"Postavke → Wallbox","Batteria solo senza sole":"Baterija samo bez sunca","Archivio viaggi vuoto":"Arhiva vožnji prazna","Per vedere questo grafico installa da":"Za prikaz ovog grafikona instaliraj iz","poi riavvia Home Assistant e ricarica la pagina.":"zatim ponovno pokreni Home Assistant i osvježi stranicu."};
  const ph = {"km mancanti":"km preostalo","in archivio":"u arhivi","i filtri":"filtere","Tagliando annuale":"Godišnji servis","attesa":"čeka","viaggi":"vožnji","giorni":"dana","charge history":"povijest punjenja","(ridotta)":"(smanjeno)","(piena)":"(puno)","Fuori":"Vani"};
  for (const k in ui) if (UI[k]) UI[k].hr = ui[k];
  for (const k in ui2) if (UI2[k]) UI2[k].hr = ui2[k];
  PHRASES.forEach(([s, m]) => { if (ph[s]) m.hr = ph[s]; });
})();
// --- Nederlands (nl) ---
// Base inglese finche' la traduzione non e' completa: si compilano SOLO questi
// quattro oggetti, lasciando le chiavi identiche. Vedi docs/TRANSLATING.md.
const NL_I18N = {nav_p1: "Overzicht",nav_p2: "Ritten",nav_p3: "Statistieken",nav_p4: "Laadbeurten",nav_p5: "Batterijconditie",nav_p6: "Onderhoud",nav_p7: "Besparingen",nav_p8: "Extra",nav_p9: "Automatiseringen",nav_p10: "Instellingen",nav_p11: "Laadpaal",nav_p12: "Klaar voor vertrek",h3_comandi_renault: "Renault commando's",h3_efficienza: "Efficiëntie",h3_oggi_a_colpo_d_occhio: "Vandaag in een notendop",h3_ultima_ricarica: "Laatste lading",h3_km_percorsi_7_giorni: "Gereden afstand (7 dagen)",h3_cronologia_posizione: "Locatie historiek",h3_automazioni_attive: "Actieve automatiseringen",h3_scadenze_e_manutenzione: "Deadlines & onderhoud",h3_archivio: "Archief",h3_dettaglio_viaggi_recenti: "Detail recente ritten",h3_energia_caricata_differenziata: "Geladen energie volgens bron",h3_percorrenza: "Kilometerstand",h3_rotte_consumo_per_zona: "Routes (consumptie per zone)",h3_storico_mensile_tutti_gli_anni: "Maandelijkse historiek (alle jaren)",h3_aggiungi_ricarica_manuale: "Voeg manuele laadbeurt toe",ttl_km_ricarica: "km afgelegd met deze laadbeurt: gebruikt voor besparingsoverzicht",h3_distribuzione_ricariche: "Verdeling laadbeurten",h3_storico_ricariche: "Laad historiek",h3_soh_ufficiale: "Officiële SOH ",h3_soh_stimato: "Geraamde SOH",h3_kwh_per_1: "kWh per 1%",h3_dove_finisce_l_energia: "Waar de energie naar toe gaat",h3_sessioni_analizzate: "Sessie analyse",h3_tagliando: "Onderhoudsbeurt",h3_cambio_gomme: "Bandenwissel",h3_assicurazione: "Verzekering",h3_registra_intervento: "Onderhouds logboek",h3_interventi_registrati: "Geregistreerd onderhoud",h3_risparmio_manutenzione: "Onderhoudsbesparingen",h3_termica_vs_elettrica: "Brandstof vs elektrisch",h3_confronto_costi: "Kostenvergelijking",h3_risparmio_per_periodo: "Besparingen per periode",h3_fotovoltaico: "Zonne-energie",h3_come_si_calcola: "Hoe alles berekend wordt",h3_affidabilità_del_confronto: "Vergelijkingsbetrouwbaarheid",h3_vampire_drain: "Sluipverbruik",h3_co2_evitata: "Vermeden CO2",h3_scadenze: "Deadlines",h3_meteo_vs_consumi: "Weer vs consumptie",h3_top_e_stop_mese: "Top & Stop \u00B7 maand",h3_consumi_vs_temperatura: "Consumptie vs temperatuur",h3_consumi_per_fascia: "Consumptie per tijdsblok",h3_trend_mensile_kwh_100km: "Maandelijkse trend kWh/100km",h3_efficienza_per_zona: "Efficiëntie per zone",h3_vampire_drain_7_gg: "Sluipverbruik (7 dagen)",h3_costo_ricarica_mese: "Laadkosten \u00B7 maand",h3_prezzo_medio_kwh: "Gemiddelde prijs \u20AC/kWh",h3_risparmio_vs_termica: "Besparingen tov brandstof",h3_orario_di_partenza: "Vertrektijd",h3_note: "Nota's",h3_notifiche: "Notificaties",h3_programma_ricarica: "Laadschema",h3_programma_clima: "Klimaatschema",h3_avviso_batteria_bassa: "Waarschuwing batterij laag",h3_come_si_cambiano_i_parametri: "Hoe instellingen wijzigen",h3_prezzi_energia: "Energieprijzen",h3_batteria: "Batterij",h3_reset_e_export: "Reset & export",h3_palette_colori_renault: "Palet (Renault kleuren)",h3_automazioni: "Automatiseringen",h3_stato_wallbox: "Laadpaal status",h3_sessione_corrente: "Huidige sessie",h3_stima_ricarica: "Geraamde lading",h3_potenza_wallbox_48_h: "Laadpaal vermogen (48 h)",h3_bilanciamento_casa: "Load balancing thuis",h3_sperimentazione_gse: "GSE proef",h3_bilanciamento_fotovoltaico: "Load balancing zonne-energie",h3_lingua: "Taal",h3_aspetto_lingua: "Uiterlijk en taal",h3_apprendimento: "Klaar voor vertrek",lrn_st_pronto: "Klaar voor vertrek",lrn_st_da_caricare: "Laden aanbevolen",lrn_st_in_apprendimento: "Aan het leren",lrn_st_disattivo: "Waarschuwing uitgeschakeld",lrn_nessun_dato: "Geen gegevens",h3_unita_visualizzazione: "Eenheid en weergave",lbl_dist_unit: "Afstands-eenheid",lbl_currency: "Valuta",lbl_fx_gbp: "Wisselkoers EUR→GBP",lbl_dec_sep: "Decimaal scheidingsteken",opt_dec_locale: "Lokale (taal)",opt_dec_comma: "Komma (1.234,56)",opt_dec_dot: "Punt (1,234.56)",note_display_only: "Alleen paneelweergave: sensoren en geschiedenis blijven in km/€.",lbl_viaggio_in_corso: "Rit in uitvoering",lbl_wallbox_ora: "Laadpaal nu",lbl_carburante_evitato: "Vermeden brandstof",lbl_tagliandi: "+ Onderhoudsbeurten",lbl_bollo: "+ Verkeersbelasting",lbl_consumata_oggi: "Verbruikt vandaag",lbl_kwh_usati_oggi: "kWh Verbruikt vandaag",lbl_km_oggi: "Km vandaag",lbl_ricaricati_oggi: "Geladen vandaag",lbl_ricariche_oggi: "Laadbeurten vandaag",lbl_ricariche_mensili: "Maandelijkse laadbeurten",lbl_data: "Datum",lbl_energia: "Energie",lbl_batteria: "Batterij",lbl_media: "Gemiddelde",lbl_costo_eff: "Kost · Eff.",lbl_casa_wallbox: "Thuis (wallbox)",lbl_fotovoltaico: "Zonne-energie",lbl_colonnine: "Publieke laadpaal",lbl_dalla_rete_ac: "Van het net (AC)",lbl_in_batteria: "Naar de batterij",lbl_dispersa: "Verlies",lbl_efficienza: "Efficiëntie",lbl_prossimo_km: "Volgende (km)",lbl_speso_finora: "Tot nu toe uitgegeven",lbl_scadenza_a_km: "Kost per km",lbl_scadenza_a_data: "Vervaldatum duur",lbl_ultimo_cambio_a: "Laatste wijziging om",lbl_prossimo_cambio: "Volgende wijziging",lbl_ultimo_cambio_km: "Laatste wijziging (km)",lbl_scadenza_a_data_opz: "Vervaldatum datum (opt.)",lbl_scadenza: "Vervaldatum",lbl_costo_annuo: "Jaarlijkser kostprijs","lbl_termica_teorica_450_×_tagliandi": "Theoretical ICE (450 € × services)",lbl_spesa_reale_ev: "Huidige kostprijs EV",lbl_risparmio_tagliandi: "Besparingen op onderhoud",lbl_risparmio_bollo: "Besparingen op verkeersbelasting",lbl_mese: "Maand",lbl_anno: "Jaar",lbl_km_miei_dall_attivazione: "Mijn km (sinds activering)",lbl_prezzo_carburante: "Brandstofprijs",lbl_risparmiato_col_fv: "Besparingen met zonne-energie",lbl_energia_dal_fv: "Zonne-energie",lbl_ricaricato_fv_questo_mese: "Laadbeurten op zonne-energie deze maand",lbl_energia_fv_totale: "Totaal zonne-energie",lbl_temperatura_esterna: "Buitentemperatuur",lbl_consumo_attuale: "Huidig verbruik",lbl_migliore: "Beste",lbl_peggiore: "Slechtste",lbl_energia_casa_totale: "Thuis energie (totaal)",lbl_servizio_notify: "Meldingsdienst",lbl_attivo: "Actief",lbl_inizio: "Start",lbl_fine: "Einde",lbl_soc_obiettivo: "Doel SoC %",lbl_giorni: "Dagen",lbl_orario: "Tijd",lbl_soglia: "Drempelwaarde",lbl_dalle: "Van",lbl_alle: "Tot",lbl_costo_casa: "Kosten Thuis",lbl_costo_colonnina: "Kosten Publieke laadpaal",lbl_costo_fotovoltaico: "Kosten zonne-energie",lbl_obiettivo_ricarica: "Laaddoel",lbl_capacità: "Capaciteit",lbl_soh_ufficiale: "Officiële SOH",lbl_costo_assicurazione: "Kosten Verzekering",lbl_servizio_notify_2: "Meldingsdienst",lbl_preavviso_scadenze: "Herinnering Deadline",lbl_lingua_pannello: "Taal voor het Paneel",lbl_potenza_ora: "Vermogen nu",lbl_corrente: "Stroom",lbl_tensione: "Voltage",lbl_temperatura: "Temperatuur",lbl_motivo_limite: "Limietreden",lbl_tempo_di_ricarica: "Laadtijd",lbl_potenza_wallbox: "Vermogen laadpaal",lbl_energia_totale: "Totale energie",lbl_limite: "Limiet",lbl_tempo_stimato: "Geschatte duur",lbl_orario_stimato: "Geschatte tijd",lbl_costo_stimato: "Geschatte kosten",lbl_consumo_casa: "Eigen verbruik",lbl_soglia_contatore: "Drempelwaarde meter",lbl_ampere_wallbox: "Amperage Laadpaal",lbl_attiva: "Actief",lbl_limite_adesso: "Huidige limiet",lbl_fascia_piena: "Volledige bandbreedte",lbl_batteria_solo_senza_sole: "Enkel batterij zonder zon",lbl_surplus_rete: "Net overschot",lbl_prelievo_rete: "Net afname",lbl_ampere_impostati: "Stel Amp. in",opt_tutti_gli_anni: "Alle jaren",opt_tutti_i_mesi: "Alle maanden",opt_casa: "Thuis",opt_fotovoltaico: "Solar",opt_pubblica: "Publiek",opt_manuale: "Manueel",opt_tagliando: "Onderhoud",opt_cambio_gomme: "Bandenwissel",opt_riparazione: "Herstelling",opt_altro: "Ander",opt_settimana: "Week",opt_mese: "Maand",opt_stagione: "Seizoen",opt_tutto: "Alle",opt_automatica_home_assistant: "Automatisch (Home Assistant)",note_stima_verso_il_obiettivo_configurato_con: "Schatting tot het ingestelde doel-%. Wanneer de auto niet laadt, toont dit de laatste status.",note_sopra_la_soglia_10_min_ridotta_a_sotto_l: "Boven de drempel gedurende 10 min → Verlaagde A; onder 80% gedurende 15 min → Max A. Sensor/meter in <b>Instellingen → Load balancing thuis</b>.",note_fuori_fascia_la_wallbox_è_limitata_alla_: "Buiten het tijdvak is de wallbox beperkt tot het verlaagde vermogen. Tijden in <b>Instellingen → GSE-proef</b>.",note_adatta_gli_ampere_per_tenere_il_prelievo: "Past het ampèrage aan om netafname op ~0 te houden. Met <b>Batterij alleen zonder zon</b> laadt de auto overdag op puur zonne-energie; de batterij springt pas bij als er stroom van het net wordt afgenomen (avond/nacht). <b>Sensoren in Instellingen → Zon</b>.",ph_es_colonnina_dc_autostrada: "bijv. DC-lader",ph_es_60000: "bijv. 60000",ttl_filtra_settimana: "Filter: week",ttl_filtra_mese: "Filter: maand",ttl_filtra_anno: "Filter: jaar",note_confronto: "De vergelijking <b>sinds installatie</b> is het meest betrouwbaar: beide kanten komen uit echte gegevens\n      (gereden km met actieve integratie vs. geregistreerde laadsessies). De <b>totale</b> vergelijking hangt af van de\n      kWh/€ die je hebt ingevoerd bij Instellingen → Prijzen. Beide gebruiken de km <b>sinds activatie</b>, niet de\n      volledige kilometerstand: kilometers die al door anderen zijn gereden (tweedehandsauto) tellen niet mee in de vergelijking.",note_crea: "Meldingen (start, opladen voltooid, lage batterij) worden door de integratie zelf verzonden: er zijn geen automatiseringen nodig. Als je de oude \"Renault EV Center\"-automatiseringen nog hebt, verwijder deze dan in Instellingen → Automatiseringen om dubbele meldingen te voorkomen. Kant-en-klare voorbeelden in examples/.",mesi: "Januari|Februari|Maart|April|Mei|Juni|Juli|Augustus|September|Oktober|November|December",lbl_nt_start: "Starttitel",lbl_nt_end_title: "Eindtitel",lbl_nt_end_body: "Eindbericht",ph_nt_body: "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}",btn_notify_save: "Teksten opslaan",nt_sum: "Dagelijks overzicht",nt_start: "Melding opladen gestart",nt_end: "Melding opladen voltooid",nt_low: "Herinnering lage batterij",nt_deadline: "Herinnering deadline",nt_time_saved: "Tijd opgeslagen",nt_ready: "Auto klaar",lbl_prova_notifiche: "Testmelding verzenden (voorbeeldgegevens)",note_nt_vars: "Variabelen: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Leeg = standaardtekst.",toast_notify_saved: "Teksten opgeslagen",h3_backup: "Gegevensback-up",btn_export_data: "Alle gegevens exporteren",btn_import_data: "Importeren uit bestand",note_backup: "Eén JSON-bestand met ritten, laadsessies, geschiedenis en tellers. Importeren op een andere installatie vervangt de gegevens.",toast_export_ok: "Back-up gedownload",toast_import_ok: "Gegevens geïmporteerd",toast_import_err: "Ongeldig bestand of bewerking mislukt",confirm_import: "Alle gegevens vervangen door de inhoud van het bestand? Dit kan niet ongedaan worden gemaakt.",h3_zone_ricariche: "Laadzones",btn_salva_zone: "Zones opslaan",note_zone: "Laadsessies in deze zones tellen als openbaar, tegen de door jou ingestelde prijs. Thuis blijft de zone voor wallbox-balancering en zonne-energie.",toast_zone_salvate: "Zones opgeslagen",mode_dark: "Donker",mode_light: "Licht",theme_ev: "EV Center",theme_blu: "Megane Blauw",theme_giallo: "R5 Geel",theme_verde: "R4 Groen",theme_aviation: "Aviation Grijs",chip_in_carica: "Aan het laden",chip_non_in_carica: "Niet aan het laden",state_in_carica: "Aan het laden",state_non_in_carica: "Niet aan het laden",chip_collegata: "Aangesloten",chip_scollegata: "Niet aangesloten",state_collegata: "Aangesloten",state_scollegata: "Niet aangesloten",wb_attiva: "Wallbox actief",st_available: "Klaar",st_charging: "Aan het laden",st_preparing: "Voorbereiden",st_suspended: "Gepauzeerd",st_finishing: "Afronden",st_faulted: "Fout",st_idle: "Inactief",st_connected: "Verbonden",st_disconnected: "Verbinding verbroken",st_completed: "Voltooid",st_error: "Fout",st_need_auth: "Verbonden, wachtend",st_paused: "Gepauzeerd",st_locked: "Vergrendeld",toast_no_ac: "Geen opdracht voor auto-airco gevonden",toast_no_start: "Geen laadstart gevonden (koppel 'Startknop opladen' in Instellingen)",toast_no_wb_start: "Startopdracht wallbox niet gevonden (configureer de wallbox)",toast_no_wb_stop: "Stopopdracht wallbox niet gekoppeld (Instellingen → Wallbox → Opladen stoppen)",toast_no_horn: "Claxon niet gekoppeld (Instellingen → Opdrachten)",toast_no_lights: "Verlichting niet gekoppeld (Instellingen → Opdrachten)",toast_kwh: "Voer het aantal kWh in",confirm_del_charge: "Deze laadsessie verwijderen?",btn_save_charge: "Wijzigingen opslaan",btn_add_charge: "Laadsessie registreren",ttl_edit_charge: "Bewerken",ttl_del_charge: "Verwijderen",ttl_split_charge: "Splitsen",toast_charge_split: "Laadsessie gesplitst",ph_cerca: "Zoeken…",cal_today: "Vandaag",toast_charge_added: "Laadsessie geregistreerd",toast_charge_updated: "Laadsessie bijgewerkt",toast_charge_deleted: "Laadsessie verwijderd",toast_no_stop: "Opladen stoppen niet gekoppeld (Instellingen → Wallbox)",lrn_status: "Status",lrn_samples: "Metingen",lrn_week: "Typische week",lrn_next: "Volgend vertrek",lrn_source: "Bron",lrn_missing: "kWh tekort",lrn_target: "Doel-SoC",lrn_notify: "Meldingen",lrn_shadow: "Schaduwmodus",lrn_only: "Alleen meldingen: geen sturing van de laadpaal",lrn_reserve: "Reserve-km",lrn_src_learned: "geleerd",lrn_src_reserve: "reserve",lrn_src_away: "buitenshuis",lrn_src_plus: "reserve + reis",lrn_plug_true: "aangesloten",lrn_plug_false: "niet aangesloten",lrn_plug_null: "onbekend",lrn_avviso_serale: "Avondmelding",lrn_avviso_carica_ora: "Nu laden"};      // chiave I18N -> olandese (es. nav_p1: "Overzicht")
const NL_UI = {"\"Automatica\" segue la lingua di HA.": "\"Automatisch\" volgt de taal van HA.","% batt./100km": "% batt./100km","% batteria persa da fermo ogni giorno.": "% batterijverlies bij parkeren per dag.","% consumata oggi": "% vandaag verbruikt","% oggi": "% vandaag","(dichiarate,": "(opgegeven,","(revisione/bollo/assicurazione).": "(keuring/wegenbelasting/verzekering).",", sotto la soglia, nella fascia oraria e nei giorni scelti.": ", onder de drempelwaarde, binnen het gekozen tijdvenster en de gekozen dagen.",". La linea tratteggiata è la tendenza. Passa il mouse sui punti per i dettagli.": ". De stippellijn is de trend. Beweeg de muis over de punten voor details.",": km × consumo × prezzo carburante + tagliandi + bollo.": ": km × verbruik × brandstofprijs + onderhoudsbeurten + wegenbelasting.",": l'integrazione aggiunge l'": ": de integratie voegt de",": ricariche registrate + quelle dichiarate + tagliandi reali + bollo EV.": ": geregistreerde laadbeurten + opgegeven laadbeurten + werkelijke onderhoudsbeurten + EV-wegenbelasting.",": servizio notify, % minima e fascia oraria del promemoria, modalità programmazione (orario o %), orari e % di avvio/stop, pulsante di avvio carica e number target per lo stop. Gli interruttori si trovano anche tra i dispositivi (\"Renault EV Center\" → switch).": ": notify-service, min. % en tijdvenster voor herinnering, planningsmodus (tijd of %), start-/stoptijden en %, startknop voor laden en doelwaarde voor stoppen. De schakelaars zijn ook te vinden onder de apparaten (\"Renault EV Center\" → switch).",": termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.": ": brandstof − elektrisch. Periodes (maand/jaar) gebruiken de gegevens van die periode.","= capacità × SOH ÷ 100": "= capaciteit × SOH ÷ 100","A che ora parti di più: histogram per ora.": "Wanneer je het vaakst vertrekt: histogram per uur.","Anno:": "Jaar:","Arrivo · via · paese": "Aankomst · straat · land","Automazioni": "Automatiseringen","Avg efficienza": "Gem. efficiëntie","Avvia A/C": "Start airco","Avvia carica": "Start laden","Batteria": "Batterij","Batteria FV": "Zonnebatterij","Capacità stim. (kWh)": "Geschatte capaciteit (kWh)","CO2 evitata vs termica (termica − rete).": "Bespaarde CO2 vs brandstof (brandstof − net).","Carica": "Laden","Caricati": "Geladen","Casa vs Pubblica": "Thuis vs Openbaar","Clacson": "Claxon","Configura → Wallbox → Potenza istantanea": "Instellingen → Wallbox → Huidig vermogen","Consumata": "Verbruikt","Consumo medio kWh/100km": "Gemiddeld verbruik kWh/100km","Costo": "Kosten","Costo totale €": "Totale kosten €","Costo €": "Kosten €","Da installazione": "Sinds installatie","Data": "Datum","Descrizione": "Beschrijving","Distanza km": "Afstand km","Distanza viaggi (km)": "Ritafstand (km)","Dom": "Zo","Durata": "Duur","Durata min": "Duur min","Durata media": "Gemiddelde duur","Eff.": "Eff.","Elettrica": "Elektrisch","Energia caricata kWh": "Geladen energie kWh","Energia totale kWh": "Totale energie kWh","Energia usata kWh": "Verbruikte energie kWh","Extra": "Extra","Fine ricarica": "Einde laden","Freddo = blu, caldo = rosso": "Koud = blauw, warm = rood","Gio": "Do","Il risparmio è la differenza fra quello che avresti speso con l'auto termica e quello che hai speso davvero.": "De besparing is het verschil tussen wat je met een brandstofauto had uitgegeven en wat je daadwerkelijk hebt uitgegeven.","Impostazioni": "Instellingen","Impostazioni → Integrazioni → Renault EV Center → Configura": "Instellingen → Integraties → Renault EV Center → Configureren","Indirizzo": "Adres","Inserisci i": "Voer de","Km": "Km","Km / Giorni": "Km / Dagen","La schedulazione crea/aggiorna un'": "De planning maakt/werkt een","Lampeggia": "Knipperen","Lun": "Ma","Manutenzione": "Onderhoud","Mar": "Di","Media kWh/100km in ogni fascia di temperatura. Passa il mouse sulle barre per i dettagli.": "Gemiddelde kWh/100km per temperatuurbereik. Beweeg de muis over de balken voor details.","Media mensile del consumo: vedi se migliora o peggiora.": "Maandelijks gemiddeld verbruik: zie of het verbetert of verslechtert.","Media per stagione": "Gemiddelde per seizoen","Mer": "Wo","Nominale (kWh)": "Nominaal (kWh)","Nessun cambio di posizione registrato.": "Geen locatiewijziging geregistreerd.","Nessuna scadenza": "Geen vervaldatum","Non in carica": "Niet aan het laden","Ora": "Tijd","Panoramica": "Overzicht","Partenza · via · paese": "Vertrek · straat · land","Periodo": "Periode","Potenza picco kW": "Piekvermogen kW","Premi": "Druk op","Preme il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).": "Drukt op de knop Start airco op het gekozen tijdstip (modus/temperatuur kunnen niet worden verzonden via Renault-knoppen).","Presa": "Stekker","Prezzo medio di ogni kWh ricaricato.": "Gemiddelde prijs van elke geladen kWh.","Prezzo medio €/kWh": "Gemiddelde prijs €/kWh","Prossima scadenza": "Volgende vervaldatum","Quanto avresti speso a termica vs quanto hai speso con l'EV.": "Wat je aan brandstof had uitgegeven vs wat je met de EV hebt uitgegeven.","Quanto spendi ogni mese in ricariche.": "Hoeveel je elke maand uitgeeft aan opladen.","Rete": "Net","Ricariche": "Laadbeurten","Rinnova +1 anno": "Verleng +1 jaar","Rinnova +6 mesi": "Verleng +6 maanden","Risparmi": "Besparingen","Risparmio": "Besparing","Risparmio = kWh dal FV × (costo rete casa − costo FV).": "Besparing = kWh van zonnepanelen × (netkosten thuis − zonnepaneelkosten).","Rotta": "Route","Sab": "Za","Salute batteria": "Batterijconditie","Scadenze: da": "Vervaldata: vanaf","Sensore preso da": "Sensor van","Sessioni": "Sessies","Settimana:": "Week:","Sono le automazioni create in Home Assistant (Impostazioni → Automazioni). Accendile/spegni da qui, senza YAML.": "Dit zijn de automatiseringen die in Home Assistant zijn aangemaakt (Instellingen → Automatiseringen). Zet ze hier aan/uit, zonder YAML.","Spesa": "Uitgaven","Statistiche": "Statistieken","Temi HA in /themes: renault-blu, giallo, verde, aviation": "HA-thema's in /themes: renault-blu, giallo, verde, aviation","Tempo di guida": "Rijtijd","Termica": "Brandstof","Tipo": "Type","Totale": "Totaal","Totale viaggi": "Totaal aantal ritten","Tutto in": "Alles in","Un punto per viaggio (≥3 km): kWh/100km vs temperatura.": "Eén punt per rit (≥3 km): kWh/100km vs temperatuur.","Una notifica al giorno quando l'auto è": "Eén melding per dag wanneer de auto","Usati": "Verbruikt","Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.": "Handig voor snelladers (DC). Als je de kosten leeg laat, blijft dit 0 €.","Vampire drain: % persa a fermo (batteria spenta).": "Sluipverbruik: % verloren tijdens stilstand (auto uit).","Ven": "Vr","Viaggi": "Ritten","Viaggi totali": "Totaal aantal ritten","Voce": "Onderdeel","WLTP casa madre a 100% vs reale (capacità ÷ media di tutti i viaggi).": "Fabrieksopgave WLTP bij 100% vs werkelijk (capaciteit ÷ gemiddelde van alle ritten).","Zona ricarica": "Laadlocatie","a": "tot","a casa": "thuis","automazione": "automatisering","configurato e ti dice a quanti km cambiarle.": "geconfigureerd en geeft aan bij hoeveel km je ze moet vervangen.","costo/100km": "kosten/100km","costo/km": "kosten/km","da": "van","dalle ricariche a casa": "van thuislaadbeurten","evitata = termica − rete": "bespaard = brandstof − net","gg": "d","in Home Assistant (orario + giorni) che preme il tasto di avvio.": "in Home Assistant (tijd + dagen) bij die op de startknop drukt.","intervallo gomme": "bandeninterval","interventi)": "onderhoudsbeurten)","kWh a bordo": "kWh aan boord","kWh oggi": "kWh vandaag","kWh oggi · ieri": "kWh vandaag · gisteren","kWh) · Mese:": "kWh) · Maand:","kWh/100km medi per zona d'arrivo: dove consumi di più.": "Gemiddelde kWh/100km per aankomstlocatie: waar je het meest verbruikt.","km dal": "km sinds","km dall'attivazione (odometro − km iniziali)": "km sinds activering (kilometerteller − beginkm)","km dell'ultimo cambio": "km van de laatste wissel","modificabile, si salva nel number": "bewerkbaar, wordt opgeslagen in het getal","· termica": "· brandstof","— include i valori dichiarati": "— inclusief opgegeven waarden","— solo dati reali": "— alleen werkelijke gegevens","€ vs elettrica": "€ vs elektrisch","€/anno": "€/jaar","FERMA": "STOP","AVVIA": "START","NETTO": "NETTO","Carburante": "Brandstof","azzera date": "datums wissen","Crea automazioni consigliate": "Aanbevolen automatiseringen maken","Aggiungi intervento": "Onderhoudsbeurt toevoegen","Corrente di carica (A)": "Laadstroom (A)","Chiudi viaggio ora": "Rit nu beëindigen","Differenza": "Verschil","Risparmio netto": "Netto besparing","Applica corrente": "Stroom toepassen","Registra ricarica": "Laadbeurt registreren","Salva": "Opslaan","Salva giorni": "Dagen opslaan","Salva programma clima": "Klimaatschema opslaan","Salva programma ricarica": "Laadschema opslaan","Salva scadenza tagliando": "Vervaldatum onderhoud opslaan","Bollo": "Wegenbelasting","Esporta viaggi CSV": "Ritten exporteren als CSV","Aggiorna posizione auto": "Autolocatie bijwerken","Reset contatori Costi": "Kostentellers resetten","Reset contatori Energia": "Energietellers resetten","Reset contatori Km": "Km-tellers resetten","Tagliandi": "Onderhoudsbeurten","Auto termica": "Brandstofauto","Ricariche prima": "Eerdere laadbeurten","Auto elettrica": "Elektrische auto","Automazioni create — attiva/disattiva": "Aangemaakte automatiseringen — aan/uit","Range reale vs dichiarato": "Werkelijk vs opgegeven bereik","Sconosciuto": "Onbekend","attivo": "actief","spento": "uit","Netto": "Netto","Reale · media viaggi": "Werkelijk · ritgemiddelde","Dichiarato · WLTP": "Opgegeven · WLTP","casa madre al 100%": "fabrieksopgave bij 100%","Nessun number corrente wallbox in configurazione": "Geen wallbox-stroomsterkte geconfigureerd","Nessun viaggio per il filtro scelto": "Geen ritten voor het gekozen filter","n. viaggi": "aantal ritten","ora di partenza": "vertrektijd","zona d'arrivo": "aankomstlocatie","giorno": "dag","mese": "maand","Km Percorsi": "Gereden km","Media Consumi": "Gem. verbruik","Primavera": "Lente","Estate": "Zomer","Autunno": "Herfst","Inverno": "Winter","Cambio gomme": "Bandenwissel","Assicurazione": "Verzekering","Tagliando": "Onderhoudsbeurt","Bollo": "Wegenbelasting","Revisione": "Keuring","Gomme": "Banden","Scadenza": "Vervaldatum","giorni": "dagen","Km mancanti": "resterende km","Nessun dato": "Geen gegevens","Nessun intervento": "Geen onderhoudsbeurt","Ricarica": "Laden","Avvia": "Start","Ferma": "Stop",};        // chiave = stringa italiana sorgente di UI
const NL_UI2 = {"Oggi": "Vandaag","Ieri": "Gisteren","Settimana": "Week","Mese": "Maand","Anno": "Jaar","Fuori": "Buiten","Casa": "Thuis","Pubblica": "Openbaar","attesa": "wachten","viaggi": "ritten","AC (lenta)": "AC (langzaam)","DC (fast)": "DC (snel)","i filtri": "de filters","in archivio": "in het archief","Tagliando annuale": "Jaarlijkse onderhoudsbeurt","(consegna)": "(levering)","Nessun dato stagionale": "Geen seizoensgegevens","Nessun viaggio nel periodo scelto (servono viaggi ≥3 km con la temperatura esterna).": "Geen rit in de gekozen periode (ritten ≥3 km met buitentemperatuur vereist).","Tutte": "Alle","Tutto": "Alles","Tutti": "Alle","Auto in movimento": "Auto rijdt","Auto parcheggiata": "Auto geparkeerd","Inattiva": "Inactief","Km oggi": "Km vandaag","Fotovoltaico": "Zonne-energie","Gennaio": "Januari","Febbraio": "Februari","Marzo": "Maart","Aprile": "April","Maggio": "Mei","Giugno": "Juni","Luglio": "Juli","Agosto": "Augustus","Settembre": "September","Ottobre": "Oktober","Novembre": "November","Dicembre": "December","Ricarica a Casa": "Thuisladen","Ricarica Pubblica": "Openbaar laden","Non disponibile": "Niet beschikbaar","In carica (potenza non nota)": "Aan het laden (vermogen onbekend)","Nessun viaggio.": "Geen ritten.","Nessuna ricarica registrata": "Geen laadbeurten geregistreerd","Nessuna sessione": "Geen sessies","Nessun dato storico.": "Geen historische gegevens.","Nessun dato risparmio.": "Geen besparingsgegevens.","Nessun dato per le fasce.": "Geen gegevens voor de tijdvakken.","Nessun dato per il filtro": "Geen gegevens voor het filter","Nessun dato per l'anno scelto": "Geen gegevens voor het gekozen jaar","Nessun intervento registrato": "Geen onderhoud geregistreerd","Dati insufficienti.": "Onvoldoende gegevens.","Grafico non disponibile.": "Grafiek niet beschikbaar.","Mappa non disponibile": "Kaart niet beschikbaar","Posizione non disponibile": "Locatie niet beschikbaar","Nessuna automazione attiva (Renault/Wallbox/Bilanciamento).": "Geen actieve automatiseringen (Renault/Wallbox/Balancering).","Nessuna automazione Renault trovata. Usa \"Crea automazioni consigliate\" in Impostazioni.": "Geen Renault-automatisering gevonden. Gebruik \"Aanbevolen automatiseringen maken\" in Instellingen.","Elimina": "Verwijderen","Modifica": "Bewerken","Fascia di temperatura": "Temperatuurbereik","kWh/100km (media)": "kWh/100km (gemiddelde)","Ricariche FV": "Zonne-laadbeurten","Ricariche Pubbliche": "Openbare laadbeurten","SOH stimato %": "Geschatte SOH %","Potenza istantanea wallbox": "Huidig vermogen wallbox","Mappa il sensore": "Koppel de sensor","in Configura → Wallbox.": "in Instellingen → Wallbox.","Serve la card «apexcharts-card»": "De kaart «apexcharts-card» is vereist","Per vedere questo grafico installa da": "Om deze grafiek te zien, installeer via","poi riavvia Home Assistant e ricarica la pagina.": "herstart daarna Home Assistant en laad de pagina opnieuw.","Attiva il confronto con l'auto termica in": "Schakel de vergelijking met de brandstofauto in via","Configura → Risparmi": "Instellingen → Besparingen","Nessuno storico mensile ancora": "Nog geen maandelijkse geschiedenis","Ricaricati": "Geladen","SOH ufficiale %": "Officiële SOH %","Temperatura esterna (°C)": "Buitentemperatuur (°C)","A/C avviata": "Airco gestart","Avvia carica (auto)": "Start laden (auto)","Viaggio chiuso": "Rit beëindigd","CSV esportato": "CSV geëxporteerd","Aggiornamento auto richiesto": "Autoverversing aangevraagd","Km azzerati": "Km gereset","Energia azzerata": "Energie gereset","Costi azzerati": "Kosten gereset","Rinnovata +6 mesi": "Verlengd +6 maanden","Rinnovata +1 anno": "Verlengd +1 jaar","Ricarica avviata": "Laden gestart","Ricarica fermata": "Laden gestopt","Luci": "Verlichting","Luci lampeggianti": "Knipperende lichten","Giorni avviso salvati": "Waarschuwingsdagen opgeslagen","Stop carica": "Stop laden","Intervento registrato": "Onderhoud geregistreerd","Notifiche — attiva/disattiva": "Meldingen — aan/uit","Notifica attivata": "Melding ingeschakeld","Notifica disattivata": "Melding uitgeschakeld","Automazione attivata": "Automatisering ingeschakeld","Automazione disattivata": "Automatisering uitgeschakeld","Avvio ricarica": "Start laden","Batteria bassa": "Batterij bijna leeg","Riepilogo giornaliero": "Dagelijks overzicht","Scadenze": "Vervaldata","Bilanciamento casa": "Load balancing thuis","Bilanciamento solare": "Load balancing zonne-energie","GSE stop": "GSE stop","GSE ripresa": "GSE hervatten","Avvio programmato": "Geplande start","da configurare": "nog te configureren","TOTALE": "TOTAAL","sess": "sess","gg": "dagen","giorni": "dagen","FV": "Zon","Bat": "Bat","Pub": "Opb","Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.": "Eerder geladen kWh/€ ontbreken: deze waarde is vertekend (eerdere laadbeurten zijn niet meegeteld). Vul Instellingen → Prijzen in.","Nessun dato.": "Geen gegevens.","inviato": "verzonden","Filtro": "Filter","Limite corrente": "Stroomlimiet","Intervento eliminato": "Onderhoud verwijderd","Ricarica eliminata": "Laadbeurt verwijderd","Ricarica separata": "Laadbeurt gesplitst","Ricarica modificata": "Laadbeurt bijgewerkt","Ricarica registrata": "Laadbeurt geregistreerd","Notifica di prova inviata": "Testmelding verzonden","Testi salvati": "Teksten opgeslagen","Zone salvate": "Zones opgeslagen","A/C: 21 °C": "Airco: 21 °C","Configura → Bilanciamento casa": "Instellingen → Load balancing thuis","Configura → Fotovoltaico": "Instellingen → Zonne-energie","Configura → Sperimentazione GSE": "Instellingen → GSE-proef","Configura → Prezzi": "Instellingen → Prijzen","Configura → Comandi": "Instellingen → Opdrachten","Configura → Wallbox": "Instellingen → Wallbox","Batteria solo senza sole": "Batterij alleen zonder zon","Archivio viaggi vuoto": "Ritarchief leeg",};       // chiave = stringa italiana sorgente di UI2
const NL_PHRASES = {"km mancanti": "resterende km","in archivio": "in het archief","i filtri": "de filters","Tagliando annuale": "Jaarlijkse onderhoudsbeurt","attesa": "wachten","viaggi": "ritten","giorni": "dagen","charge history": "laadgeschiedenis","(ridotta)": "(beperkt)","(piena)": "(vol)","Fuori": "buiten",};   // chiave = stringa italiana sorgente di PHRASES
I18N.nl = Object.assign({}, I18N.en, NL_I18N);
for (const k in UI) UI[k].nl = NL_UI[k] || UI[k].en || UI[k].it;
for (const k in UI2) UI2[k].nl = NL_UI2[k] || UI2[k].en || UI2[k].it;
PHRASES.forEach(([s, m]) => { m.nl = NL_PHRASES[s] || m.en || m.it; });

// pressione gomme (solo Zoe): chiavi nuove in un blocco unico per le 7 lingue,
// così non si toccano i dizionari I18N già grandi
const TYRE_I18N = {
  it: {
    h3_pressione_gomme: "Pressione gomme",
    lbl_avviso_pressione: "Avviso pressione",
    lbl_pressione_minima: "Pressione minima",
    note_pressione_gomme: "Una notifica al giorno quando una gomma scende sotto la soglia",
    note_gomme_soglia: "In rosso sotto la soglia: la imposti in Impostazioni.",
    lbl_gomma_fl: "Ant. sx", lbl_gomma_fr: "Ant. dx",
    lbl_gomma_rl: "Post. sx", lbl_gomma_rr: "Post. dx",
  },
  en: {
    h3_pressione_gomme: "Tyre pressure",
    lbl_avviso_pressione: "Tyre pressure warning",
    lbl_pressione_minima: "Minimum pressure",
    note_pressione_gomme: "One notification a day when a tyre drops below the threshold",
    note_gomme_soglia: "Red below the threshold: set it in Settings.",
    lbl_gomma_fl: "Front left", lbl_gomma_fr: "Front right",
    lbl_gomma_rl: "Rear left", lbl_gomma_rr: "Rear right",
  },
  fr: {
    h3_pressione_gomme: "Pression des pneus",
    lbl_avviso_pressione: "Alerte pression",
    lbl_pressione_minima: "Pression minimale",
    note_pressione_gomme: "Une notification par jour quand un pneu passe sous le seuil",
    note_gomme_soglia: "En rouge sous le seuil : réglez-le dans Réglages.",
    lbl_gomma_fl: "Av. gauche", lbl_gomma_fr: "Av. droit",
    lbl_gomma_rl: "Ar. gauche", lbl_gomma_rr: "Ar. droit",
  },
  es: {
    h3_pressione_gomme: "Presión de neumáticos",
    lbl_avviso_pressione: "Aviso de presión",
    lbl_pressione_minima: "Presión mínima",
    note_pressione_gomme: "Una notificación al día cuando un neumático baja del umbral",
    note_gomme_soglia: "En rojo bajo el umbral: se ajusta en Ajustes.",
    lbl_gomma_fl: "Del. izq.", lbl_gomma_fr: "Del. dcha.",
    lbl_gomma_rl: "Tras. izq.", lbl_gomma_rr: "Tras. dcha.",
  },
  de: {
    h3_pressione_gomme: "Reifendruck",
    lbl_avviso_pressione: "Reifendruck-Warnung",
    lbl_pressione_minima: "Minimaler Druck",
    note_pressione_gomme: "Eine Benachrichtigung pro Tag, wenn ein Reifen unter die Schwelle fällt",
    note_gomme_soglia: "Rot unter der Schwelle: in den Einstellungen anpassbar.",
    lbl_gomma_fl: "Vorne links", lbl_gomma_fr: "Vorne rechts",
    lbl_gomma_rl: "Hinten links", lbl_gomma_rr: "Hinten rechts",
  },
  hr: {
    h3_pressione_gomme: "Tlak u gumama",
    lbl_avviso_pressione: "Upozorenje na tlak",
    lbl_pressione_minima: "Najmanji tlak",
    note_pressione_gomme: "Jedna obavijest dnevno kad guma padne ispod granice",
    note_gomme_soglia: "Crveno ispod granice: postavlja se u Postavkama.",
    lbl_gomma_fl: "Prednja lijevo", lbl_gomma_fr: "Prednja desno",
    lbl_gomma_rl: "Stražnja lijevo", lbl_gomma_rr: "Stražnja desno",
  },
  nl: {
    h3_pressione_gomme: "Bandenspanning",
    lbl_avviso_pressione: "Waarschuwing bandenspanning",
    lbl_pressione_minima: "Minimale spanning",
    note_pressione_gomme: "Eén melding per dag wanneer een band onder de drempel zakt",
    note_gomme_soglia: "Rood onder de drempel: in te stellen bij Instellingen.",
    lbl_gomma_fl: "Voor links", lbl_gomma_fr: "Voor rechts",
    lbl_gomma_rl: "Achter links", lbl_gomma_rr: "Achter rechts",
  },
};
for (const _lg in TYRE_I18N) Object.assign(I18N[_lg], TYRE_I18N[_lg]);

// testi aggiunti (permessi, conferme, errori, scadenze superate) per le 7 lingue
const EXTRA_I18N = {
  it: {
    admin_only: "Solo gli amministratori possono usare questi comandi",
    err_panel: "Errore del pannello. Ricarica la pagina: i dettagli sono nella console del browser.",
    confirm_reset: "Azzerare questi contatori? L'operazione non si può annullare.",
    confirm_del_maint: "Eliminare questo intervento? L'operazione non si può annullare.",
    confirm_del_charge: "Eliminare questa ricarica? L'operazione non si può annullare.",
    toast_fail: "Comando non riuscito",
    toast_no_wb_current: "Limite di corrente wallbox non mappato (Configura → Wallbox)",
    warn_clima_no_ac: "Nessun pulsante A/C mappato: il programma non verrà eseguito. Impostalo in Configura.",
    due_today: "oggi",
    due_over_km: "scaduta da {v}",
    quarti: "quarti",
    lrn_status: "Stato",
    lrn_samples: "Campioni",
    lrn_week: "Settimana tipica",
    lrn_next: "Prossima partenza",
    lrn_source: "Fonte",
    lrn_missing: "kWh mancanti",
    lrn_target: "SoC target",
    lrn_notify: "Notifiche",
    lrn_shadow: "Shadow mode",
    lrn_only: "Solo avvisi: nessun controllo wallbox",
    lrn_reserve: "Riserva km",
    lrn_src_learned: "appreso",
    lrn_src_reserve: "riserva",
    lrn_src_away: "fuori casa",
    lrn_src_plus: "riserva + viaggio",
    lrn_plug_true: "collegata",
    lrn_plug_false: "scollegata",
    lrn_plug_null: "sconosciuta",
    lrn_avviso_serale: "Avviso serale",
    lrn_avviso_carica_ora: "Carica ora",
    lrn_plug: "Spina",
    btn_cancel_edit: "Annulla modifica",
    ntf_dove: "Si cambia in Impostazioni → Dispositivi e servizi → Renault EV Center → Configura → Notifiche",
    ntf_browser: "Salvato in questo browser e non usato: {v}",
    toast_maint_empty: "Inserisci almeno data, km o costo",
    btn_csv: "Salva CSV su Home Assistant",
    toast_csv: "CSV salvati in Home Assistant, cartella config/renault_ev_center_export",
    lbl_teo_tag: "Termica teorica",
    lbl_spesa_tagliandi_ev: "Spesa reale tagliandi EV",
    lbl_tot_carb: "Totale (solo carburante)",
    note_tot_pre: "Il Totale sottrae anche {v} di ricariche dichiarate prima dell'installazione, che Mese e Anno non contano: per questo può essere minore di Anno",
  },
  en: {
    admin_only: "Only administrators can use these controls",
    err_panel: "Panel error. Reload the page: details are in the browser console.",
    confirm_reset: "Reset these counters? This cannot be undone.",
    confirm_del_maint: "Delete this maintenance entry? This cannot be undone.",
    confirm_del_charge: "Delete this charge? This cannot be undone.",
    toast_fail: "Command failed",
    toast_no_wb_current: "Wallbox current limit not mapped (Configure → Wallbox)",
    warn_clima_no_ac: "No A/C button mapped: the schedule will not run. Set it in Configure.",
    due_today: "today",
    due_over_km: "overdue by {v}",
    quarti: "quarters",
    lrn_status: "Status",
    lrn_samples: "Samples",
    lrn_week: "Typical week",
    lrn_next: "Next departure",
    lrn_source: "Source",
    lrn_missing: "Missing kWh",
    lrn_target: "Target SoC",
    lrn_notify: "Notifications",
    lrn_shadow: "Shadow mode",
    lrn_only: "Alerts only: no wallbox control",
    lrn_reserve: "Reserve km",
    lrn_src_learned: "learned",
    lrn_src_reserve: "reserve",
    lrn_src_away: "away from home",
    lrn_src_plus: "reserve + trip",
    lrn_plug_true: "plugged in",
    lrn_plug_false: "unplugged",
    lrn_plug_null: "unknown",
    lrn_avviso_serale: "Evening alert",
    lrn_avviso_carica_ora: "Charge now",
    lrn_plug: "Plug",
    btn_cancel_edit: "Cancel edit",
    ntf_dove: "Change it in Settings → Devices & services → Renault EV Center → Configure → Notifications",
    ntf_browser: "Saved in this browser and not used: {v}",
    toast_maint_empty: "Enter at least a date, km or cost",
    btn_csv: "Save CSV on Home Assistant",
    toast_csv: "CSV saved in Home Assistant, folder config/renault_ev_center_export",
    lbl_teo_tag: "Theoretical ICE",
    lbl_spesa_tagliandi_ev: "Actual EV service cost",
    lbl_tot_carb: "Total (fuel only)",
    note_tot_pre: "The Total also subtracts {v} of charges declared from before installation, which Month and Year do not count: that is why it can be lower than Year",
  },
  fr: {
    admin_only: "Seuls les administrateurs peuvent utiliser ces commandes",
    err_panel: "Erreur du panneau. Rechargez la page : les détails sont dans la console du navigateur.",
    confirm_reset: "Remettre ces compteurs à zéro ? Action irréversible.",
    confirm_del_maint: "Supprimer cette intervention ? Action irréversible.",
    confirm_del_charge: "Supprimer cette recharge ? Action irréversible.",
    toast_fail: "Échec de la commande",
    toast_no_wb_current: "Limite de courant wallbox non associée (Configurer → Wallbox)",
    warn_clima_no_ac: "Aucun bouton A/C associé : la programmation ne sera pas exécutée. Réglez-le dans Configurer.",
    due_today: "aujourd'hui",
    due_over_km: "en retard de {v}",
    quarti: "quarts",
    lrn_status: "État",
    lrn_samples: "Échantillons",
    lrn_week: "Semaine type",
    lrn_next: "Prochain départ",
    lrn_source: "Source",
    lrn_missing: "kWh manquants",
    lrn_target: "SoC cible",
    lrn_notify: "Notifications",
    lrn_shadow: "Mode observation",
    lrn_only: "Alertes seulement : aucun contrôle de la wallbox",
    lrn_reserve: "Réserve km",
    lrn_src_learned: "appris",
    lrn_src_reserve: "réserve",
    lrn_src_away: "hors domicile",
    lrn_src_plus: "réserve + trajet",
    lrn_plug_true: "branchée",
    lrn_plug_false: "débranchée",
    lrn_plug_null: "inconnue",
    lrn_avviso_serale: "Alerte du soir",
    lrn_avviso_carica_ora: "Recharger maintenant",
    lrn_plug: "Prise",
    btn_cancel_edit: "Annuler la modification",
    ntf_dove: "À modifier dans Paramètres → Appareils et services → Renault EV Center → Configurer → Notifications",
    ntf_browser: "Enregistré dans ce navigateur et non utilisé : {v}",
    toast_maint_empty: "Saisissez au moins une date, des km ou un coût",
    btn_csv: "Enregistrer les CSV sur Home Assistant",
    toast_csv: "CSV enregistrés dans Home Assistant, dossier config/renault_ev_center_export",
    lbl_teo_tag: "Thermique théorique",
    lbl_spesa_tagliandi_ev: "Coût réel des révisions VE",
    lbl_tot_carb: "Total (carburant seul)",
    note_tot_pre: "Le Total déduit aussi {v} de recharges déclarées avant l'installation, que Mois et Année ne comptent pas : il peut donc être inférieur à Année",
  },
  es: {
    admin_only: "Solo los administradores pueden usar estos controles",
    err_panel: "Error del panel. Recarga la página: los detalles están en la consola del navegador.",
    confirm_reset: "¿Poner estos contadores a cero? No se puede deshacer.",
    confirm_del_maint: "¿Eliminar esta intervención? No se puede deshacer.",
    confirm_del_charge: "¿Eliminar esta recarga? No se puede deshacer.",
    toast_fail: "La orden ha fallado",
    toast_no_wb_current: "Límite de corriente del wallbox sin asignar (Configurar → Wallbox)",
    warn_clima_no_ac: "Ningún botón de A/C asignado: la programación no se ejecutará. Configúralo en Configurar.",
    due_today: "hoy",
    due_over_km: "vencida hace {v}",
    quarti: "cuartos",
    lrn_status: "Estado",
    lrn_samples: "Muestras",
    lrn_week: "Semana típica",
    lrn_next: "Próxima salida",
    lrn_source: "Fuente",
    lrn_missing: "kWh que faltan",
    lrn_target: "SoC objetivo",
    lrn_notify: "Notificaciones",
    lrn_shadow: "Modo sombra",
    lrn_only: "Solo avisos: sin control del wallbox",
    lrn_reserve: "Reserva km",
    lrn_src_learned: "aprendido",
    lrn_src_reserve: "reserva",
    lrn_src_away: "fuera de casa",
    lrn_src_plus: "reserva + viaje",
    lrn_plug_true: "enchufado",
    lrn_plug_false: "desenchufado",
    lrn_plug_null: "desconocido",
    lrn_avviso_serale: "Aviso de la tarde",
    lrn_avviso_carica_ora: "Cargar ahora",
    lrn_plug: "Enchufe",
    btn_cancel_edit: "Cancelar edición",
    ntf_dove: "Se cambia en Ajustes → Dispositivos y servicios → Renault EV Center → Configurar → Notificaciones",
    ntf_browser: "Guardado en este navegador y no utilizado: {v}",
    toast_maint_empty: "Introduce al menos fecha, km o coste",
    btn_csv: "Guardar CSV en Home Assistant",
    toast_csv: "CSV guardados en Home Assistant, carpeta config/renault_ev_center_export",
    lbl_teo_tag: "Térmico teórico",
    lbl_spesa_tagliandi_ev: "Coste real de revisiones EV",
    lbl_tot_carb: "Total (solo combustible)",
    note_tot_pre: "El Total también resta {v} de recargas declaradas anteriores a la instalación, que Mes y Año no cuentan: por eso puede ser menor que Año",
  },
  de: {
    admin_only: "Nur Administratoren können diese Funktionen nutzen",
    err_panel: "Fehler im Panel. Seite neu laden: Details stehen in der Browser-Konsole.",
    confirm_reset: "Diese Zähler zurücksetzen? Das kann nicht rückgängig gemacht werden.",
    confirm_del_maint: "Diesen Wartungseintrag löschen? Das kann nicht rückgängig gemacht werden.",
    confirm_del_charge: "Diese Ladung löschen? Das kann nicht rückgängig gemacht werden.",
    toast_fail: "Befehl fehlgeschlagen",
    toast_no_wb_current: "Wallbox-Stromgrenze nicht zugeordnet (Konfigurieren → Wallbox)",
    warn_clima_no_ac: "Keine A/C-Taste zugeordnet: Das Programm wird nicht ausgeführt. In Konfigurieren festlegen.",
    due_today: "heute",
    due_over_km: "{v} überfällig",
    quarti: "Viertel",
    lrn_status: "Status",
    lrn_samples: "Stichproben",
    lrn_week: "Typische Woche",
    lrn_next: "Nächste Abfahrt",
    lrn_source: "Quelle",
    lrn_missing: "Fehlende kWh",
    lrn_target: "Ziel-SoC",
    lrn_notify: "Benachrichtigungen",
    lrn_shadow: "Schattenmodus",
    lrn_only: "Nur Hinweise: keine Wallbox-Steuerung",
    lrn_reserve: "Reserve-km",
    lrn_src_learned: "gelernt",
    lrn_src_reserve: "Reserve",
    lrn_src_away: "auswärts",
    lrn_src_plus: "Reserve + Fahrt",
    lrn_plug_true: "angesteckt",
    lrn_plug_false: "nicht angesteckt",
    lrn_plug_null: "unbekannt",
    lrn_avviso_serale: "Abendhinweis",
    lrn_avviso_carica_ora: "Jetzt laden",
    lrn_plug: "Stecker",
    btn_cancel_edit: "Bearbeiten abbrechen",
    ntf_dove: "Ändern unter Einstellungen → Geräte & Dienste → Renault EV Center → Konfigurieren → Benachrichtigungen",
    ntf_browser: "In diesem Browser gespeichert und nicht verwendet: {v}",
    toast_maint_empty: "Mindestens Datum, km oder Kosten eingeben",
    btn_csv: "CSV in Home Assistant speichern",
    toast_csv: "CSV in Home Assistant gespeichert, Ordner config/renault_ev_center_export",
    lbl_teo_tag: "Theoretisch Verbrenner",
    lbl_spesa_tagliandi_ev: "Tatsächliche EV-Inspektionskosten",
    lbl_tot_carb: "Gesamt (nur Kraftstoff)",
    note_tot_pre: "Gesamt zieht auch {v} an Ladungen ab, die für die Zeit vor der Installation angegeben wurden und die Monat und Jahr nicht zählen: Deshalb kann es kleiner als Jahr sein",
  },
  hr: {
    admin_only: "Ove naredbe mogu koristiti samo administratori",
    err_panel: "Greška na ploči. Ponovno učitajte stranicu: detalji su u konzoli preglednika.",
    confirm_reset: "Poništiti ove brojače? Radnja se ne može vratiti.",
    confirm_del_maint: "Izbrisati ovaj servisni zapis? Radnja se ne može vratiti.",
    confirm_del_charge: "Izbrisati ovo punjenje? Radnja se ne može vratiti.",
    toast_fail: "Naredba nije uspjela",
    toast_no_wb_current: "Ograničenje struje punjača nije mapirano (Konfiguriraj → Wallbox)",
    warn_clima_no_ac: "Nijedna tipka klime nije mapirana: program se neće izvršiti. Postavite je u Konfiguriraj.",
    due_today: "danas",
    due_over_km: "prekoračeno za {v}",
    quarti: "četvrti",
    lrn_plug: "Utikač",
    btn_cancel_edit: "Odustani od izmjene",
    ntf_dove: "Mijenja se u Postavke → Uređaji i usluge → Renault EV Center → Konfiguriraj → Obavijesti",
    ntf_browser: "Spremljeno u ovom pregledniku i ne koristi se: {v}",
    toast_maint_empty: "Unesite barem datum, km ili trošak",
    btn_csv: "Spremi CSV na Home Assistant",
    toast_csv: "CSV spremljen na Home Assistant, mapa config/renault_ev_center_export",
    lbl_teo_tag: "Teoretski termički",
    lbl_spesa_tagliandi_ev: "Stvarni trošak EV servisa",
    lbl_tot_carb: "Ukupno (samo gorivo)",
    note_tot_pre: "Ukupno oduzima i {v} punjenja prijavljenih prije instalacije, koja Mjesec i Godina ne broje: zato može biti manje od Godine",
  },
  nl: {
    admin_only: "Alleen beheerders kunnen deze bediening gebruiken",
    err_panel: "Fout in het paneel. Herlaad de pagina: details staan in de browserconsole.",
    confirm_reset: "Deze tellers resetten? Dit kan niet ongedaan worden gemaakt.",
    confirm_del_maint: "Deze onderhoudsbeurt verwijderen? Dit kan niet ongedaan worden gemaakt.",
    confirm_del_charge: "Deze laadbeurt verwijderen? Dit kan niet ongedaan worden gemaakt.",
    toast_fail: "Opdracht mislukt",
    toast_no_wb_current: "Stroomlimiet van de wallbox niet gekoppeld (Configureren → Wallbox)",
    warn_clima_no_ac: "Geen A/C-knop gekoppeld: het programma wordt niet uitgevoerd. Stel die in bij Configureren.",
    due_today: "vandaag",
    due_over_km: "{v} te laat",
    quarti: "kwartieren",
    lrn_plug: "Stekker",
    btn_cancel_edit: "Bewerken annuleren",
    ntf_dove: "Wijzigen via Instellingen → Apparaten & diensten → Renault EV Center → Configureren → Meldingen",
    ntf_browser: "In deze browser opgeslagen en niet gebruikt: {v}",
    toast_maint_empty: "Vul ten minste datum, km of kosten in",
    btn_csv: "CSV op Home Assistant opslaan",
    toast_csv: "CSV opgeslagen in Home Assistant, map config/renault_ev_center_export",
    lbl_teo_tag: "Theoretisch brandstofauto",
    lbl_spesa_tagliandi_ev: "Werkelijke EV-onderhoudskosten",
    lbl_tot_carb: "Totaal (alleen brandstof)",
    note_tot_pre: "Totaal trekt ook {v} aan opgegeven laadbeurten van vóór de installatie af, die Maand en Jaar niet meetellen: daarom kan het lager zijn dan Jaar",
  },
};
for (const _lg in EXTRA_I18N) Object.assign(I18N[_lg], EXTRA_I18N[_lg]);

// testi del ridisegno: chiave|it|en|fr|es|de|hr|nl
const NUOVI_TESTI = `
costi_moto|Animazioni|Animations|Animations|Animaciones|Animationen|Animacije|Animaties
costi_moto_nota|Vale solo in questo browser. Se il sistema chiede meno movimento, restano spente comunque.|Applies to this browser only. If your system asks for less motion, they stay off anyway.|Valable uniquement dans ce navigateur. Si le système demande moins de mouvement, elles restent désactivées.|Solo vale en este navegador. Si el sistema pide menos movimiento, siguen apagadas.|Gilt nur in diesem Browser. Wenn das System weniger Bewegung verlangt, bleiben sie aus.|Vrijedi samo u ovom pregledniku. Ako sustav traži manje pokreta, ostaju isključene.|Geldt alleen in deze browser. Als het systeem om minder beweging vraagt, blijven ze uit.
p9_sched_nota|Non serve un'<b>automazione</b> di Home Assistant. All'ora scelta l'integrazione avvia la carica e la ferma a fine orario o all'obiettivo.|No Home Assistant <b>automation</b> is needed. At the chosen time the integration starts charging and stops it at the end time or at the target.|Pas besoin d'une <b>automatisation</b> Home Assistant. À l'heure choisie, l'intégration lance la charge et l'arrête à la fin de la plage ou à l'objectif.|No hace falta una <b>automatización</b> de Home Assistant. A la hora elegida la integración inicia la carga y la detiene al final del horario o al llegar al objetivo.|Eine <b>Automatisierung</b> in Home Assistant ist nicht nötig. Zur gewählten Zeit startet die Integration das Laden und beendet es am Ende des Zeitfensters oder beim Ziel.|Nije potrebna <b>automatizacija</b> u Home Assistantu. U odabrano vrijeme integracija pokreće punjenje i zaustavlja ga na kraju termina ili na cilju.|Er is geen <b>automatisering</b> in Home Assistant nodig. Op de gekozen tijd start de integratie het laden en stopt het aan het einde van het tijdvak of bij het doel.
grp_adesso|Adesso|Now|Maintenant|Ahora|Jetzt|Sada|Nu
grp_ricarica|Ricarica|Charging|Recharge|Recarga|Laden|Punjenje|Laden
grp_viaggi|Viaggi|Trips|Trajets|Viajes|Fahrten|Putovanja|Ritten
grp_auto|Auto e costi|Car and costs|Voiture et coûts|Coche y costes|Auto und Kosten|Auto i troškovi|Auto en kosten
grp_imposta|Imposta|Setup|Réglages|Configurar|Einrichten|Postavke|Instellen
nav_sezioni|Sezioni|Sections|Rubriques|Secciones|Bereiche|Odjeljci|Onderdelen
nav_pagine|Pagine del gruppo|Pages in this group|Pages du groupe|Páginas del grupo|Seiten der Gruppe|Stranice grupe|Pagina's in deze groep
dlg_annulla|Annulla|Cancel|Annuler|Cancelar|Abbrechen|Odustani|Annuleren
st_nodati|L'auto non ha ancora inviato dati. Premi Aggiorna dati auto.|The car has not sent any data yet. Press Refresh car data.|La voiture n'a pas encore envoyé de données. Appuyez sur Actualiser les données.|El coche aún no ha enviado datos. Pulsa Actualizar datos.|Das Auto hat noch keine Daten gesendet. Tippe auf Fahrzeugdaten aktualisieren.|Auto još nije poslao podatke. Pritisnite Osvježi podatke.|De auto heeft nog geen gegevens gestuurd. Druk op Gegevens vernieuwen.
st_viaggio|In viaggio|Driving|En route|En trayecto|Unterwegs|Na putu|Onderweg
st_viaggio_km|In viaggio da {km}|Driving for {km}|En route depuis {km}|En trayecto desde hace {km}|Seit {km} unterwegs|Na putu već {km}|Onderweg sinds {km}
st_carica|In carica|Charging|En charge|Cargando|Lädt|Puni se|Aan het laden
st_kw| a {kw} kW| at {kw} kW| à {kw} kW| a {kw} kW| mit {kw} kW| na {kw} kW| met {kw} kW
st_obiettivo|, {al}{soc}% alle {ora}|, {soc}% at {ora}|, {soc} % à {ora}|, {soc} % a las {ora}|, {soc} % um {ora}|, {soc} % u {ora}|, {soc}% om {ora}
st_fine|, fine alle {ora}|, done at {ora}|, fin à {ora}|, termina a las {ora}|, fertig um {ora}|, gotovo u {ora}|, klaar om {ora}
st_costo|, circa {costo}|, about {costo}|, environ {costo}|, unos {costo}|, etwa {costo}|, oko {costo}|, ongeveer {costo}
st_collegata|Collegata, non in carica, {dove}|Plugged in, not charging, {dove}|Branchée, pas en charge, {dove}|Enchufado, sin cargar, {dove}|Angesteckt, lädt nicht, {dove}|Priključen, ne puni se, {dove}|Aangesloten, laadt niet, {dove}
st_staccata|Scollegata, {dove}|Unplugged, {dove}|Débranchée, {dove}|Desenchufado, {dove}|Nicht angesteckt, {dove}|Iskopčan, {dove}|Niet aangesloten, {dove}
st_a|a {luogo}|at {luogo}|à {luogo}|en {luogo}|bei {luogo}|na lokaciji {luogo}|bij {luogo}
st_a_casa|a Casa|at Home|à la maison|en Casa|zu Hause|kod Kuće|thuis
st_fuori|fuori casa|away from home|hors de la maison|fuera de casa|außer Haus|izvan kuće|niet thuis
u_autonomia|di autonomia|of range|d'autonomie|de autonomía|Reichweite|dometa|actieradius
u_batteria_pct|Batteria {pct}%|Battery {pct}%|Batterie {pct} %|Batería {pct} %|Batterie {pct} %|Baterija {pct} %|Accu {pct}%
u_obiettivo|Obiettivo {soc}%|Target {soc}%|Objectif {soc} %|Objetivo {soc} %|Ziel {soc} %|Cilj {soc} %|Doel {soc}%
u_aggiornato|Dati dell'auto: {quando}|Car data: {quando}|Données de la voiture : {quando}|Datos del coche: {quando}|Fahrzeugdaten: {quando}|Podaci auta: {quando}|Autogegevens: {quando}
u_aggiorna|Aggiorna dati auto|Refresh car data|Actualiser les données|Actualizar datos|Fahrzeugdaten aktualisieren|Osvježi podatke|Gegevens vernieuwen
u_avvia_carica|Avvia carica|Start charging|Démarrer la charge|Iniciar carga|Laden starten|Pokreni punjenje|Laden starten
u_ferma_carica|Ferma carica|Stop charging|Arrêter la charge|Detener carga|Laden stoppen|Zaustavi punjenje|Laden stoppen
u_avvia_clima|Avvia clima|Start climate|Démarrer la clim|Encender clima|Klima starten|Pokreni klimu|Klimaat starten
u_trova|Trova l'auto|Find the car|Trouver la voiture|Encontrar el coche|Auto finden|Pronađi auto|Auto zoeken
u_lampeggia|Lampeggia|Flash lights|Faire clignoter|Destellar|Blinken|Zatrepći|Knipperen
u_clacson|Clacson|Horn|Klaxon|Claxon|Hupe|Truba|Claxon
av_scaduta|{nome}: scadenza passata da {n} giorni|{nome}: overdue by {n} days|{nome} : en retard de {n} jours|{nome}: plazo vencido hace {n} días|{nome}: seit {n} Tagen überfällig|{nome}: rok prošao prije {n} dana|{nome}: {n} dagen te laat
av_oggi|{nome}: scade oggi|{nome}: due today|{nome} : échéance aujourd'hui|{nome}: vence hoy|{nome}: heute fällig|{nome}: istječe danas|{nome}: vervalt vandaag
av_tra|{nome}: scade tra {n} giorni|{nome}: due in {n} days|{nome} : échéance dans {n} jours|{nome}: vence en {n} días|{nome}: in {n} Tagen fällig|{nome}: istječe za {n} dana|{nome}: vervalt over {n} dagen
av_km_oltre|{nome}: soglia superata di {km}|{nome}: exceeded by {km}|{nome} : seuil dépassé de {km}|{nome}: límite superado en {km}|{nome}: um {km} überschritten|{nome}: granica prekoračena za {km}|{nome}: {km} over de grens
av_km_tra|{nome}: mancano {km}|{nome}: {km} to go|{nome} : encore {km}|{nome}: faltan {km}|{nome}: noch {km}|{nome}: još {km}|{nome}: nog {km}
lbl_clima_breve|Clima|Climate|Clim|Clima|Klima|Klima|Klimaat
u_risparmio_netto|Risparmio netto|Net savings|Économie nette|Ahorro neto|Nettoersparnis|Neto ušteda|Netto besparing
u_netto|Netto|Net|Net|Neto|Netto|Neto|Netto
u_azzera_date|Azzera date|Clear dates|Effacer les dates|Borrar fechas|Daten löschen|Obriši datume|Datums wissen
cal_titolo|Calendario|Calendar|Calendrier|Calendario|Kalender|Kalendar|Kalender
cal_prec|Mese precedente|Previous month|Mois précédent|Mes anterior|Voriger Monat|Prethodni mjesec|Vorige maand
cal_succ|Mese successivo|Next month|Mois suivant|Mes siguiente|Nächster Monat|Sljedeći mjesec|Volgende maand
av_sc_scadute|Scadute: {elenco}|Overdue: {elenco}|En retard : {elenco}|Vencidos: {elenco}|Überfällig: {elenco}|Isteklo: {elenco}|Te laat: {elenco}
av_sc_arrivo|In scadenza: {elenco}|Due soon: {elenco}|Bientôt à échéance : {elenco}|Por vencer: {elenco}|Bald fällig: {elenco}|Uskoro istječe: {elenco}|Binnenkort: {elenco}
u_odometro|Contachilometri|Odometer|Compteur|Cuentakilómetros|Kilometerstand|Brojač kilometara|Kilometerstand
u_grafico|Grafico|Chart|Graphique|Gráfico|Diagramm|Grafikon|Grafiek
u_sess|ricariche|charges|recharges|recargas|Ladungen|punjenja|laadbeurten
av_gomme|Pressione gomme bassa: {elenco}|Low tyre pressure: {elenco}|Pression des pneus basse : {elenco}|Presión de neumáticos baja: {elenco}|Reifendruck niedrig: {elenco}|Nizak tlak u gumama: {elenco}|Lage bandenspanning: {elenco}
av_batt|Batteria al {batt}%, sotto la soglia del {soglia}%|Battery at {batt}%, below the {soglia}% threshold|Batterie à {batt} %, sous le seuil de {soglia} %|Batería al {batt} %, por debajo del umbral del {soglia} %|Batterie bei {batt} %, unter der Schwelle von {soglia} %|Baterija na {batt} %, ispod praga od {soglia} %|Accu op {batt}%, onder de drempel van {soglia}%
av_problema|Ultimo aggiornamento dei dati non riuscito|The last data update failed|La dernière mise à jour des données a échoué|La última actualización de datos falló|Die letzte Datenaktualisierung ist fehlgeschlagen|Zadnje osvježavanje podataka nije uspjelo|De laatste gegevensupdate is mislukt
tr_titolo|La giornata|Your day|La journée|El día|Der Tag|Tijek dana|De dag
tr_ora|adesso {ora}|now {ora}|maintenant {ora}|ahora {ora}|jetzt {ora}|sada {ora}|nu {ora}
tr_viaggio|In viaggio|Driving|En route|En trayecto|Unterwegs|Na putu|Onderweg
tr_altri|Altri luoghi|Other places|Autres lieux|Otros lugares|Andere Orte|Ostala mjesta|Andere plaatsen
tr_ignoto|Luogo non noto|Unknown place|Lieu inconnu|Lugar desconocido|Unbekannter Ort|Nepoznato mjesto|Onbekende plaats
p1_leg_ignota|Ricarica, luogo non noto|Charging, place unknown|Recharge, lieu inconnu|Carga, lugar desconocido|Laden, Ort unbekannt|Punjenje, mjesto nepoznato|Laden, plaats onbekend
ev_incarica_fuori|In carica fuori casa|Charging away from home|En charge hors de la maison|Cargando fuera de casa|Lädt außer Haus|Puni se izvan kuće|Laadt niet thuis
p1_km7_vuoto|Nessun viaggio nel periodo|No trips in this period|Aucun trajet sur la période|Ningún viaje en el periodo|Keine Fahrten in diesem Zeitraum|Nema putovanja u ovom razdoblju|Geen ritten in deze periode
ev_ricarica_casa|Ricarica a Casa|Charge at Home|Recharge à la maison|Recarga en Casa|Ladung zu Hause|Punjenje kod Kuće|Laadbeurt thuis
ev_incarica_casa|In carica a Casa|Charging at Home|En charge à la maison|Cargando en Casa|Lädt zu Hause|Puni se kod Kuće|Laadt thuis
ev_spostamento_casa|Rientro a Casa senza viaggio registrato|Moved back Home with no recorded trip|Retour à la maison sans trajet enregistré|Regreso a Casa sin viaje registrado|Ortswechsel nach Hause ohne erfasste Fahrt|Premještanje kući bez zabilježenog putovanja|Verplaatsing naar huis zonder geregistreerde rit
ev_incorso_casa|In viaggio da Casa|Driving from Home|En route depuis la maison|En trayecto desde Casa|Unterwegs von zu Hause|Na putu od Kuće|Onderweg vanaf huis
ev_ricarica_fuori|Ricarica fuori casa ({tipo})|Charge away from home ({tipo})|Recharge hors de la maison ({tipo})|Recarga fuera de casa ({tipo})|Ladung außer Haus ({tipo})|Punjenje izvan kuće ({tipo})|Laadbeurt niet thuis ({tipo})
ev_spostamento_fuori|Spostamento fuori casa senza viaggio registrato|Moved away from home with no recorded trip|Déplacement hors de la maison sans trajet enregistré|Cambio fuera de casa sin viaje registrado|Ortswechsel außer Haus ohne erfasste Fahrt|Premještanje izvan kuće bez zabilježenog putovanja|Verplaatsing buitenshuis zonder geregistreerde rit
ev_incarica_ignoto|In carica, luogo non noto|Charging, place unknown|En charge, lieu inconnu|Cargando, lugar desconocido|Lädt, Ort unbekannt|Puni se, mjesto nepoznato|Laadt, plaats onbekend
ev_ricarica_ignoto|Ricarica, luogo non noto ({tipo})|Charge, place unknown ({tipo})|Recharge, lieu inconnu ({tipo})|Recarga, lugar desconocido ({tipo})|Ladung, Ort unbekannt ({tipo})|Punjenje, mjesto nepoznato ({tipo})|Laadbeurt, plaats onbekend ({tipo})
p1_wb_fuori|L'auto non risulta a casa: da qui la wallbox non si avvia|The car is not reported at home: the wallbox is not started from here|La voiture n'est pas signalée à la maison : la wallbox ne se lance pas d'ici|El coche no figura en casa: desde aquí no se inicia el wallbox|Das Auto wird nicht zu Hause gemeldet: Die Wallbox wird von hier aus nicht gestartet|Automobil se ne prijavljuje kod kuće: wallbox se odavde ne pokreće|De auto wordt niet thuis gemeld: de wallbox wordt hier niet gestart
p1_wb_ferma|L'auto non risulta in carica a casa: da qui la wallbox non si ferma|The car is not reported charging at home: the wallbox is not stopped from here|La voiture n'est pas signalée en charge à la maison : la wallbox ne s'arrête pas d'ici|El coche no figura cargando en casa: desde aquí no se detiene el wallbox|Das Auto wird nicht als zu Hause ladend gemeldet: Die Wallbox wird von hier aus nicht gestoppt|Automobil se ne prijavljuje na punjenju kod kuće: wallbox se odavde ne zaustavlja|De auto wordt niet als thuis ladend gemeld: de wallbox wordt hier niet gestopt
tr_casa|casa|home|maison|casa|Zuhause|kuća|thuis
tr_pubblica|pubblica|public|publique|pública|öffentlich|javno|openbaar
tr_sole|solare|solar|solaire|solar|Solar|solar|zon
tr_vuoto|Nessun viaggio né ricarica nelle ultime 8 ore|No trips or charges in the last 8 hours|Aucun trajet ni recharge ces 8 dernières heures|Ningún viaje ni recarga en las últimas 8 horas|Keine Fahrten oder Ladungen in den letzten 8 Stunden|Nema putovanja ni punjenja u zadnjih 8 sati|Geen ritten of laadbeurten in de laatste 8 uur
tr_dettagli|Dettagli della giornata|Day details|Détails de la journée|Detalles del día|Details zum Tag|Detalji dana|Details van de dag
tr_sommario|Tracciato delle ultime 8 ore e delle prossime 20|Timeline of the last 8 hours and the next 20|Chronologie des 8 dernières heures et des 20 prochaines|Cronología de las últimas 8 horas y las próximas 20|Verlauf der letzten 8 und der nächsten 20 Stunden|Tijek zadnjih 8 sati i sljedećih 20|Tijdlijn van de afgelopen 8 uur en de komende 20
tr_gse|GSE: piena potenza|GSE: full power|GSE : pleine puissance|GSE: potencia plena|GSE: volle Leistung|GSE: puna snaga|GSE: vol vermogen
tr_programma|Ricarica programmata|Scheduled charging|Recharge programmée|Carga programada|Geplantes Laden|Programirano punjenje|Gepland laden
tr_clima|Clima programmato|Scheduled climate|Clim programmée|Clima programado|Geplante Klimatisierung|Programirana klima|Gepland klimaat
tr_partenza|Partenza tipica|Typical departure|Départ habituel|Salida habitual|Übliche Abfahrt|Uobičajeni polazak|Gebruikelijk vertrek
ev_viaggio|Viaggio {da} → {a}|Trip {da} → {a}|Trajet {da} → {a}|Viaje {da} → {a}|Fahrt {da} → {a}|Putovanje {da} → {a}|Rit {da} → {a}
ev_incorso|In viaggio da {da}|Driving from {da}|En route depuis {da}|En trayecto desde {da}|Unterwegs ab {da}|Na putu od {da}|Onderweg vanaf {da}
ev_ricarica|Ricarica a {luogo} ({tipo})|Charge at {luogo} ({tipo})|Recharge à {luogo} ({tipo})|Recarga en {luogo} ({tipo})|Ladung bei {luogo} ({tipo})|Punjenje: {luogo} ({tipo})|Laadbeurt bij {luogo} ({tipo})
ev_incarica|In carica a {luogo}|Charging at {luogo}|En charge à {luogo}|Cargando en {luogo}|Lädt bei {luogo}|Puni se: {luogo}|Laadt bij {luogo}
ev_prevista|Fine carica prevista: {soc}%|Expected end of charge: {soc}%|Fin de charge prévue : {soc} %|Fin de carga prevista: {soc} %|Voraussichtliches Ladeende: {soc} %|Očekivani kraj punjenja: {soc} %|Verwacht einde laden: {soc}%
ev_prevista_s|Fine carica prevista|Expected end of charge|Fin de charge prévue|Fin de carga prevista|Voraussichtliches Ladeende|Očekivani kraj punjenja|Verwacht einde laden
ev_spostamento|Spostamento a {a} senza viaggio registrato|Moved to {a} with no recorded trip|Déplacement vers {a} sans trajet enregistré|Cambio a {a} sin viaje registrado|Ortswechsel nach {a} ohne erfasste Fahrt|Premještanje na {a} bez zabilježenog putovanja|Verplaatsing naar {a} zonder geregistreerde rit
ev_ora|adesso|now|maintenant|ahora|jetzt|sada|nu
u_ieri|ieri|yesterday|hier|ayer|gestern|jučer|gisteren
u_domani|domani|tomorrow|demain|mañana|morgen|sutra|morgen
u_oggi|oggi|today|aujourd'hui|hoy|heute|danas|vandaag
u_oggi_mese|Oggi e questo mese|Today and this month|Aujourd'hui et ce mois|Hoy y este mes|Heute und diesen Monat|Danas i ovaj mjesec|Vandaag en deze maand
u_km_oggi|percorsi oggi|driven today|parcourus aujourd'hui|recorridos hoy|heute gefahren|prijeđeno danas|vandaag gereden
u_km_oggi_odo|percorsi oggi, dal contachilometri|driven today, by the odometer|parcourus aujourd'hui, selon le compteur|recorridos hoy, según el cuentakilómetros|heute gefahren, laut Kilometerzähler|prijeđeno danas, prema brojaču kilometara|vandaag gereden, volgens de kilometerteller
u_consumata_viaggi|batteria usata nei viaggi di oggi|battery used on today's trips|batterie utilisée pour les trajets du jour|batería usada en los viajes de hoy|Batterie für die heutigen Fahrten|baterija potrošena na današnjim vožnjama|accu gebruikt op de ritten van vandaag
u_kwh_viaggi|energia usata nei viaggi di oggi|energy used on today's trips|énergie utilisée pour les trajets du jour|energía usada en los viajes de hoy|Energie für die heutigen Fahrten|energija potrošena na današnjim vožnjama|energie gebruikt op de ritten van vandaag
u_consumata_sosta|batteria usata oggi, sosta compresa|battery used today, parking included|batterie utilisée aujourd'hui, stationnement compris|batería usada hoy, incluido el aparcamiento|heute verbrauchte Batterie, mit Standzeit|potrošeno baterije danas, uključujući mirovanje|accu verbruikt vandaag, inclusief stilstand
u_kwh_sosta|energia usata oggi, sosta compresa|energy used today, parking included|énergie utilisée aujourd'hui, stationnement compris|energía usada hoy, incluido el aparcamiento|heute verbrauchte Energie, mit Standzeit|potrošena energija danas, uključujući mirovanje|energie verbruikt vandaag, inclusief stilstand
p1_fermo_oggi|Consumo da fermo oggi, fuori dai viaggi: {kwh} kWh, {pct}% di batteria|Loss while parked today, not part of the trips: {kwh} kWh, {pct}% of battery|Consommation à l'arrêt aujourd'hui, hors trajets : {kwh} kWh, {pct} % de batterie|Consumo en parado hoy, fuera de los viajes: {kwh} kWh, {pct} % de batería|Standverlust heute, nicht in den Fahrten enthalten: {kwh} kWh, {pct} % Batterie|Potrošnja u mirovanju danas, izvan vožnji: {kwh} kWh, {pct} % baterije|Verbruik bij stilstand vandaag, buiten de ritten: {kwh} kWh, {pct}% accu
p1_rete_oggi|erogati oggi|delivered today|délivrés aujourd'hui|suministrados hoy|heute abgegeben|isporučeno danas|vandaag geleverd
p1_rete_prima|erogati oggi, prima di questa ricarica|delivered today, before this charge|délivrés aujourd'hui, avant cette recharge|suministrados hoy, antes de esta recarga|heute abgegeben, vor dieser Ladung|isporučeno danas, prije ovog punjenja|vandaag geleverd, vóór deze laadbeurt
p1_batteria|batteria|battery|batterie|batería|Batterie|baterija|accu
p1_carb_netto|Carburante evitato, tolte anche le ricariche dichiarate|Fuel avoided, declared charges also deducted|Carburant évité, recharges déclarées aussi déduites|Combustible evitado, descontadas también las recargas declaradas|Vermiedener Kraftstoff, auch angegebene Ladungen abgezogen|Izbjegnuto gorivo, odbijena i prijavljena punjenja|Vermeden brandstof, ook opgegeven laadbeurten afgetrokken
p1_eff_nota|Stima di adesso, dall'autonomia che dichiara l'auto|Current estimate, from the range the car reports|Estimation actuelle, d'après l'autonomie annoncée par la voiture|Estimación actual, según la autonomía que indica el coche|Aktuelle Schätzung aus der Reichweite, die das Auto meldet|Trenutna procjena, prema dometu koji javlja auto|Huidige schatting, op basis van het bereik dat de auto meldt
cmd_muto|Il dispositivo non risponde: comando non inviato|The device is not responding: command not sent|L'appareil ne répond pas : commande non envoyée|El dispositivo no responde: comando no enviado|Das Gerät antwortet nicht: Befehl nicht gesendet|Uređaj ne odgovara: naredba nije poslana|Het apparaat reageert niet: opdracht niet verzonden
p1_wb_muta|Non risponde|Not responding|Ne répond pas|No responde|Antwortet nicht|Ne odgovara|Reageert niet
p11_nessuna_ricarica|Nessuna ricarica in corso|No charge in progress|Aucune recharge en cours|Ninguna recarga en curso|Keine Ladung läuft|Nema punjenja u tijeku|Geen laadbeurt bezig
p12_riserva|Calcolata sulla riserva di {km}|Calculated on the {km} reserve|Calculée sur la réserve de {km}|Calculada sobre la reserva de {km}|Berechnet mit der Reserve von {km}|Izračunato prema rezervi od {km}|Berekend op de reserve van {km}
p12_riserva_corti|Calcolata sulla riserva di {km}: i tuoi viaggi sono più corti|Calculated on the {km} reserve: your trips are shorter|Calculée sur la réserve de {km} : vos trajets sont plus courts|Calculada sobre la reserva de {km}: tus viajes son más cortos|Berechnet mit der Reserve von {km}: deine Fahrten sind kürzer|Izračunato prema rezervi od {km}: vaše su vožnje kraće|Berekend op de reserve van {km}: je ritten zijn korter
p6_solo_admin|Solo gli amministratori possono eliminare un intervento|Only administrators can delete a record|Seuls les administrateurs peuvent supprimer une intervention|Solo los administradores pueden eliminar una intervención|Nur Administratoren können einen Eintrag löschen|Samo administratori mogu izbrisati zahvat|Alleen beheerders kunnen een onderhoudsbeurt verwijderen
p10_solo_admin_testi|Solo gli amministratori possono modificare questi testi|Only administrators can change these texts|Seuls les administrateurs peuvent modifier ces textes|Solo los administradores pueden cambiar estos textos|Nur Administratoren können diese Texte ändern|Samo administratori mogu mijenjati ove tekstove|Alleen beheerders kunnen deze teksten wijzigen
st_costo_solo|: costerà circa {costo}|: it will cost about {costo}|: coût prévu d'environ {costo}|: costará unos {costo}|: wird etwa {costo} kosten|: koštat će oko {costo}|: kost ongeveer {costo}
p11_contatore|Contatore della wallbox|Wallbox meter|Compteur de la borne|Contador del wallbox|Zähler der Wallbox|Brojilo wallboxa|Meter van de wallbox
costi_prezzo_medio|Prezzo medio del carburante usato nel calcolo|Average fuel price used in the calculation|Prix moyen du carburant utilisé dans le calcul|Precio medio del combustible usado en el cálculo|Mittlerer Kraftstoffpreis in der Berechnung|Prosječna cijena goriva u izračunu|Gemiddelde brandstofprijs in de berekening
p10_prezzo_ora|Prezzo attuale del carburante|Current fuel price|Prix actuel du carburant|Precio actual del combustible|Aktueller Kraftstoffpreis|Trenutna cijena goriva|Huidige brandstofprijs
u_spesa_oggi|spesa ricariche oggi|charging cost today|coût des recharges aujourd'hui|coste de recargas hoy|Ladekosten heute|trošak punjenja danas|laadkosten vandaag
u_spesa_mese|spesa ricariche del mese|charging cost this month|coût des recharges ce mois|coste de recargas del mes|Ladekosten diesen Monat|trošak punjenja ovaj mjesec|laadkosten deze maand
u_posizione|Posizione|Location|Position|Ubicación|Standort|Lokacija|Locatie
u_zona|Zona|Zone|Zone|Zona|Zone|Zona|Zone
u_indirizzo|Indirizzo|Address|Adresse|Dirección|Adresse|Adresa|Adres
u_mostra_tutte|Mostra tutte le {n} posizioni|Show all {n} positions|Afficher les {n} positions|Mostrar las {n} posiciones|Alle {n} Standorte zeigen|Prikaži svih {n} lokacija|Alle {n} locaties tonen
u_km7|Km degli ultimi 7 giorni|Distance, last 7 days|Distance des 7 derniers jours|Distancia de los últimos 7 días|Strecke der letzten 7 Tage|Udaljenost zadnjih 7 dana|Afstand laatste 7 dagen
u_dati|Dati in tabella|Data table|Données en tableau|Datos en tabla|Daten als Tabelle|Podaci u tablici|Gegevens in tabel
u_giorno|Giorno|Day|Jour|Día|Tag|Dan|Dag
u_pronto_apri|Apri Pronto per partire|Open Ready to go|Ouvrir Prêt à partir|Abrir Listo para salir|Bereit zur Abfahrt öffnen|Otvori Spreman za polazak|Klaar voor vertrek openen
u_eff_perc|batteria ogni 100 km|battery per 100 km|batterie pour 100 km|batería cada 100 km|Batterie pro 100 km|baterije na 100 km|accu per 100 km
u_eff_kmkwh|km con 1 kWh|km per kWh|km avec 1 kWh|km por kWh|km pro kWh|km po kWh|km per kWh
u_eff_kwh100|kWh ogni 100 km|kWh per 100 km|kWh aux 100 km|kWh cada 100 km|kWh pro 100 km|kWh na 100 km|kWh per 100 km
u_eff_costokm|costo al km|cost per km|coût au km|coste por km|Kosten pro km|trošak po km|kosten per km
u_eff_costo100|costo ogni 100 km|cost per 100 km|coût aux 100 km|coste cada 100 km|Kosten pro 100 km|trošak na 100 km|kosten per 100 km
u_wallbox_ora|Wallbox adesso|Wallbox now|Borne maintenant|Wallbox ahora|Wallbox jetzt|Wallbox sada|Wallbox nu
u_spina|Spina|Plug|Prise|Enchufe|Stecker|Utikač|Stekker
u_fine_ric|Fine ricarica|Charge ends|Fin de charge|Fin de carga|Ladeende|Kraj punjenja|Einde laden
u_salvato|Salvato|Saved|Enregistré|Guardado|Gespeichert|Spremljeno|Opgeslagen
u_apri_mappa|Apri la mappa|Open map|Ouvrir la carte|Abrir mapa|Karte öffnen|Otvori kartu|Kaart openen
u_nessuna_scad|Nessuna scadenza registrata. Aggiungile in Manutenzione.|No due dates yet. Add them in Maintenance.|Aucune échéance. Ajoutez-les dans Entretien.|Sin vencimientos. Añádelos en Mantenimiento.|Keine Fälligkeiten. Unter Wartung hinzufügen.|Nema rokova. Dodajte ih u Održavanju.|Geen vervaldata. Voeg ze toe bij Onderhoud.
dlg_horn_t|Suonare il clacson?|Sound the horn?|Klaxonner ?|¿Tocar el claxon?|Hupen?|Zatrubiti?|Claxonneren?
dlg_horn_d|L'auto suona il clacson subito, ovunque si trovi.|The car sounds its horn right now, wherever it is.|La voiture klaxonne immédiatement, où qu'elle soit.|El coche toca el claxon ahora mismo, esté donde esté.|Das Auto hupt sofort, wo immer es steht.|Auto odmah trubi, gdje god se nalazio.|De auto claxonneert meteen, waar hij ook staat.
dlg_horn_si|Suona|Sound|Klaxonner|Tocar|Hupen|Zatrubi|Claxonneren
dlg_reset_km_t|Azzerare i contatori dei km?|Reset the distance counters?|Remettre à zéro les compteurs de km ?|¿Poner a cero los contadores de km?|Kilometerzähler zurücksetzen?|Resetirati brojače kilometara?|Kilometertellers op nul zetten?
dlg_reset_km_d|I km di oggi, settimana, mese e anno tornano a zero. I viaggi registrati restano.|Distance for today, week, month and year goes back to zero. Recorded trips are kept.|Les km du jour, de la semaine, du mois et de l'année repartent à zéro. Les trajets enregistrés restent.|Los km de hoy, semana, mes y año vuelven a cero. Los viajes registrados se conservan.|Kilometer für heute, Woche, Monat und Jahr werden auf 0 gesetzt. Erfasste Fahrten bleiben.|Kilometri za danas, tjedan, mjesec i godinu vraćaju se na nulu. Zabilježena putovanja ostaju.|Kilometers van vandaag, week, maand en jaar gaan naar nul. Geregistreerde ritten blijven.
dlg_reset_energia_t|Azzerare i contatori di energia?|Reset the energy counters?|Remettre à zéro les compteurs d'énergie ?|¿Poner a cero los contadores de energía?|Energiezähler zurücksetzen?|Resetirati brojače energije?|Energietellers op nul zetten?
dlg_reset_energia_d|L'energia di oggi, settimana, mese e anno torna a zero. Le ricariche registrate restano.|Energy for today, week, month and year goes back to zero. Recorded charges are kept.|L'énergie du jour, de la semaine, du mois et de l'année repart à zéro. Les recharges enregistrées restent.|La energía de hoy, semana, mes y año vuelve a cero. Las recargas registradas se conservan.|Energie für heute, Woche, Monat und Jahr wird auf 0 gesetzt. Erfasste Ladungen bleiben.|Energija za danas, tjedan, mjesec i godinu vraća se na nulu. Zabilježena punjenja ostaju.|Energie van vandaag, week, maand en jaar gaat naar nul. Geregistreerde laadbeurten blijven.
dlg_reset_costi_t|Azzerare i contatori dei costi?|Reset the cost counters?|Remettre à zéro les compteurs de coûts ?|¿Poner a cero los contadores de costes?|Kostenzähler zurücksetzen?|Resetirati brojače troškova?|Kostentellers op nul zetten?
dlg_reset_costi_d|Le spese per periodo e il totale tornano a zero. Le ricariche registrate restano.|Spending per period and the total go back to zero. Recorded charges are kept.|Les dépenses par période et le total repartent à zéro. Les recharges enregistrées restent.|El gasto por periodo y el total vuelven a cero. Las recargas registradas se conservan.|Ausgaben je Zeitraum und Gesamtsumme werden auf 0 gesetzt. Erfasste Ladungen bleiben.|Troškovi po razdoblju i ukupni iznos vraćaju se na nulu. Zabilježena punjenja ostaju.|Uitgaven per periode en het totaal gaan naar nul. Geregistreerde laadbeurten blijven.
dlg_azzera|Azzera|Reset|Remettre à zéro|Poner a cero|Zurücksetzen|Resetiraj|Op nul zetten
dlg_definitivo|Non si può annullare.|This cannot be undone.|Action irréversible.|No se puede deshacer.|Das lässt sich nicht rückgängig machen.|Ovo se ne može poništiti.|Dit kan niet ongedaan worden gemaakt.
dlg_import_t|Sostituire tutti i dati?|Replace all data?|Remplacer toutes les données ?|¿Sustituir todos los datos?|Alle Daten ersetzen?|Zamijeniti sve podatke?|Alle gegevens vervangen?
dlg_import_d|Viaggi, ricariche, storico e contatori vengono sostituiti con quelli di {file}, senza unirli. Prima viene salvata una copia dei dati attuali.|Trips, charges, history and counters are replaced with those in {file}, with no merging. A backup of the current data is saved first.|Trajets, recharges, historique et compteurs sont remplacés par ceux de {file}, sans fusion. Une copie des données actuelles est d'abord enregistrée.|Viajes, recargas, historial y contadores se sustituyen por los de {file}, sin mezclarlos. Antes se guarda una copia de los datos actuales.|Fahrten, Ladungen, Verlauf und Zähler werden durch die aus {file} ersetzt, ohne Zusammenführen. Vorher wird eine Sicherung gespeichert.|Putovanja, punjenja, povijest i brojači zamjenjuju se onima iz {file}, bez spajanja. Prije toga sprema se kopija trenutnih podataka.|Ritten, laadbeurten, geschiedenis en tellers worden vervangen door die uit {file}, zonder samenvoegen. Eerst wordt een kopie van de huidige gegevens opgeslagen.
dlg_import_si|Sostituisci|Replace|Remplacer|Sustituir|Ersetzen|Zamijeni|Vervangen
dlg_rinnova_t|Rinnovare l'assicurazione?|Renew the insurance?|Renouveler l'assurance ?|¿Renovar el seguro?|Versicherung verlängern?|Produžiti osiguranje?|Verzekering verlengen?
dlg_rinnova_d|La scadenza passa da {da} a {a}.|The expiry date moves from {da} to {a}.|L'échéance passe du {da} au {a}.|El vencimiento pasa del {da} al {a}.|Das Ablaufdatum wechselt von {da} auf {a}.|Datum isteka mijenja se s {da} na {a}.|De vervaldatum verschuift van {da} naar {a}.
dlg_rinnova_si|Rinnova|Renew|Renouveler|Renovar|Verlängern|Produži|Verlengen
dlg_delm_t|Eliminare l'intervento?|Delete this service entry?|Supprimer cette intervention ?|¿Eliminar esta intervención?|Eintrag löschen?|Izbrisati zahvat?|Deze beurt verwijderen?
dlg_delm_d|{cosa} viene tolto dal registro di manutenzione.|{cosa} is removed from the maintenance log.|{cosa} est retiré du carnet d'entretien.|{cosa} se quita del registro de mantenimiento.|{cosa} wird aus dem Wartungsprotokoll entfernt.|{cosa} uklanja se iz dnevnika održavanja.|{cosa} wordt uit het onderhoudslogboek verwijderd.
dlg_delc_t|Eliminare la ricarica?|Delete this charge?|Supprimer cette recharge ?|¿Eliminar esta recarga?|Ladung löschen?|Izbrisati punjenje?|Laadbeurt verwijderen?
dlg_delc_d|{cosa} viene tolta dallo storico e i totali si ricalcolano.|{cosa} is removed from the history and totals are recalculated.|{cosa} est retirée de l'historique et les totaux sont recalculés.|{cosa} se quita del historial y los totales se recalculan.|{cosa} wird aus dem Verlauf entfernt, die Summen werden neu berechnet.|{cosa} uklanja se iz povijesti i zbrojevi se ponovno računaju.|{cosa} wordt uit de geschiedenis verwijderd en de totalen worden herberekend.
dlg_elimina|Elimina|Delete|Supprimer|Eliminar|Löschen|Izbriši|Verwijderen
dlg_split_t|Separare la ricarica?|Split this charge?|Séparer cette recharge ?|¿Separar esta recarga?|Ladung trennen?|Razdvojiti punjenje?|Laadbeurt splitsen?
dlg_split_d|{cosa} torna nelle sessioni separate registrate dal sistema.|{cosa} goes back to the separate sessions recorded by the system.|{cosa} redevient les sessions séparées enregistrées par le système.|{cosa} vuelve a las sesiones separadas registradas por el sistema.|{cosa} wird wieder in die einzeln erfassten Sitzungen aufgeteilt.|{cosa} vraća se u zasebne sesije koje je zabilježio sustav.|{cosa} wordt weer de losse sessies die het systeem registreerde.
dlg_split_si|Separa|Split|Séparer|Separar|Trennen|Razdvoji|Splitsen
dlg_close_t|Chiudere il viaggio?|End the trip?|Terminer le trajet ?|¿Cerrar el viaje?|Fahrt beenden?|Zatvoriti putovanje?|Rit afsluiten?
dlg_close_d|Il viaggio in corso viene chiuso adesso e salvato nello storico con i km percorsi finora.|The current trip is ended now and saved to the history with the distance so far.|Le trajet en cours est terminé maintenant et enregistré avec la distance parcourue jusqu'ici.|El viaje en curso se cierra ahora y se guarda con la distancia recorrida hasta ahora.|Die laufende Fahrt wird jetzt beendet und mit der bisherigen Strecke gespeichert.|Trenutno putovanje zatvara se sada i sprema s dosad prijeđenom udaljenošću.|De huidige rit wordt nu afgesloten en opgeslagen met de tot nu toe gereden afstand.
dlg_close_si|Chiudi viaggio|End trip|Terminer|Cerrar viaje|Fahrt beenden|Zatvori putovanje|Rit afsluiten
p1_quando|Quando|When|Quand|Cuándo|Wann|Kada|Wanneer
p1_potenza|Potenza media|Average power|Puissance moyenne|Potencia media|Mittlere Leistung|Prosječna snaga|Gemiddeld vermogen
p1_costo|Costo|Cost|Coût|Coste|Kosten|Trošak|Kosten
p1_resa|Resa di ricarica|Charging efficiency|Rendement de charge|Rendimiento de carga|Ladewirkungsgrad|Učinkovitost punjenja|Laadrendement
p1_parti|parti {ora}|leave {ora}|départ {ora}|salida {ora}|Abfahrt {ora}|polazak {ora}|vertrek {ora}
p1_leg_casa|Ricarica a casa|Home charging|Recharge à domicile|Carga en casa|Laden zu Hause|Punjenje kod kuće|Thuis laden
p1_leg_pubblica|Ricarica pubblica|Public charging|Recharge publique|Carga pública|Öffentliches Laden|Javno punjenje|Openbaar laden
p1_leg_sole|Ricarica fotovoltaica|Solar charging|Recharge solaire|Carga solar|Solarladen|Solarno punjenje|Laden op zon
p1_leg_viaggio|Viaggio|Trip|Trajet|Viaje|Fahrt|Putovanje|Rit
p1_leg_previsto|Previsto|Expected|Prévu|Estimado|Erwartet|Predviđeno|Verwacht
p1_prog_alle|, carica programmata alle {ora}|, scheduled charge at {ora}|, recharge programmée à {ora}|, carga programada a las {ora}|, Laden geplant um {ora}|, punjenje programirano u {ora}|, laden gepland om {ora}
p1_oggi_vuoto|Compare quando l'auto invia i primi dati|Appears when the car sends its first data|S'affiche quand la voiture envoie ses premières données|Aparece cuando el coche envía sus primeros datos|Erscheint, sobald das Auto die ersten Daten sendet|Pojavit će se kad auto pošalje prve podatke|Verschijnt zodra de auto de eerste gegevens stuurt
p1_eff_vuoto|Compare dopo i primi viaggi registrati|Appears after the first recorded trips|S'affiche après les premiers trajets enregistrés|Aparece tras los primeros trayectos registrados|Erscheint nach den ersten erfassten Fahrten|Pojavit će se nakon prvih zabilježenih vožnji|Verschijnt na de eerste geregistreerde ritten
p1_ult_vuoto|Compare dopo la prima ricarica registrata|Appears after the first recorded charge|S'affiche après la première recharge enregistrée|Aparece tras la primera recarga registrada|Erscheint nach der ersten erfassten Ladung|Pojavit će se nakon prvog zabilježenog punjenja|Verschijnt na de eerste geregistreerde laadbeurt
p1_gomme_vuoto|Compare quando l'auto comunica la pressione|Appears when the car reports tyre pressure|S'affiche quand la voiture communique la pression|Aparece cuando el coche comunica la presión|Erscheint, sobald das Auto den Druck meldet|Pojavit će se kad auto javi tlak|Verschijnt zodra de auto de druk doorgeeft
p1_fermi|Dati dell'auto fermi da {quando}|Car data not updated since {quando}|Données de la voiture figées depuis {quando}|Datos del coche sin actualizar desde {quando}|Fahrzeugdaten unverändert seit {quando}|Podaci auta nisu osvježeni od {quando}|Autogegevens niet bijgewerkt sinds {quando}
p1_senza_partenza|Ancora nessuna partenza tipica: servono alcuni giorni di viaggi|No typical departure yet: a few days of trips are needed|Pas encore de départ habituel : quelques jours de trajets sont nécessaires|Aún no hay salida habitual: hacen falta unos días de viajes|Noch keine übliche Abfahrt: dafür braucht es einige Tage mit Fahrten|Još nema uobičajenog polaska: potrebno je nekoliko dana putovanja|Nog geen gebruikelijk vertrek: daarvoor zijn een paar dagen met ritten nodig
p1_tra|tra {n} giorni|in {n} days|dans {n} jours|en {n} días|in {n} Tagen|za {n} dana|over {n} dagen
p1_scaduta|scaduta da {n} giorni|overdue by {n} days|en retard de {n} jours|vencida hace {n} días|seit {n} Tagen überfällig|isteklo prije {n} dana|{n} dagen te laat
p1_scaduta_ieri|scaduta ieri|overdue since yesterday|échue hier|venció ayer|seit gestern überfällig|isteklo jučer|sinds gisteren te laat
p1_km_tra|tra {km}|in {km}|dans {km}|en {km}|in {km}|za {km}|over {km}
p1_km_oltre|superata di {km}|exceeded by {km}|dépassée de {km}|superada en {km}|um {km} überschritten|prekoračeno za {km}|{km} over de grens
p1_av_domani|{nome}: scade domani|{nome}: due tomorrow|{nome} : échéance demain|{nome}: vence mañana|{nome}: morgen fällig|{nome}: istječe sutra|{nome}: vervalt morgen
p1_av_ieri|{nome}: scaduta ieri|{nome}: overdue since yesterday|{nome} : échue hier|{nome}: venció ayer|{nome}: seit gestern überfällig|{nome}: isteklo jučer|{nome}: sinds gisteren te laat
p1_bassa|bassa|low|basse|baja|niedrig|nizak|laag
p1_a_bordo|A bordo|On board|À bord|En batería|An Bord|U bateriji|Aan boord
p1_obiettivo|Obiettivo|Target|Objectif|Objetivo|Ziel|Cilj|Doel
p1_miglia|Miglia|Miles|Milles|Millas|Meilen|Milje|Mijl
p1_gomme_nota|La soglia di avviso si imposta in Impostazioni|Set the warning threshold in Settings|Le seuil d'alerte se règle dans les Paramètres|El umbral de aviso se fija en Ajustes|Die Warnschwelle legst du in den Einstellungen fest|Prag upozorenja postavlja se u Postavkama|De waarschuwingsdrempel stel je in bij Instellingen
ric_prog_attivo|Programma attivo|Schedule on|Programme actif|Programa activo|Zeitplan aktiv|Raspored uključen|Schema aan
ric_obiettivo_subito|Obiettivo (si salva subito)|Target (saved at once)|Objectif (enregistré aussitôt)|Objetivo (se guarda al momento)|Ziel (sofort gespeichert)|Cilj (sprema se odmah)|Doel (direct opgeslagen)
ric_attivo_fascia|Attivo dalle {da} alle {a}, {giorni}|On from {da} to {a}, {giorni}|Actif de {da} à {a}, {giorni}|Activo de {da} a {a}, {giorni}|Aktiv von {da} bis {a}, {giorni}|Uključeno od {da} do {a}, {giorni}|Aan van {da} tot {a}, {giorni}
ric_spento_fascia|Spento. Orari impostati: dalle {da} alle {a}, {giorni}|Off. Times set: {da} to {a}, {giorni}|Désactivé. Horaires réglés : {da} à {a}, {giorni}|Apagado. Horario fijado: de {da} a {a}, {giorni}|Aus. Eingestellt: {da} bis {a}, {giorni}|Isključeno. Postavljeno: od {da} do {a}, {giorni}|Uit. Ingesteld: {da} tot {a}, {giorni}
ric_attivo_alle|Attivo alle {ora}, {giorni}|On at {ora}, {giorni}|Actif à {ora}, {giorni}|Activo a las {ora}, {giorni}|Aktiv um {ora}, {giorni}|Uključeno u {ora}, {giorni}|Aan om {ora}, {giorni}
ric_spento_alle|Spento. Orario impostato: {ora}, {giorni}|Off. Time set: {ora}, {giorni}|Désactivé. Heure réglée : {ora}, {giorni}|Apagado. Hora fijada: {ora}, {giorni}|Aus. Eingestellt: {ora}, {giorni}|Isključeno. Postavljeno: {ora}, {giorni}|Uit. Ingesteld: {ora}, {giorni}
ric_mancano_orari|Mancano gli orari: scrivili e salva|Times are missing: enter them and save|Horaires manquants : saisissez-les et enregistrez|Faltan las horas: escríbelas y guarda|Zeiten fehlen: eintragen und speichern|Nedostaju vremena: upišite ih i spremite|Tijden ontbreken: vul ze in en sla op
ric_tutti_giorni|tutti i giorni|every day|tous les jours|todos los días|täglich|svaki dan|elke dag
ric_nessun_giorno|nessun giorno scelto|no day selected|aucun jour choisi|ningún día elegido|kein Tag gewählt|nije odabran nijedan dan|geen dag gekozen
ric_prossimo|Prossimo avvio: {quando}|Next start: {quando}|Prochain démarrage : {quando}|Próximo inicio: {quando}|Nächster Start: {quando}|Sljedeći start: {quando}|Volgende start: {quando}
ric_in_corso|Fascia in corso, finisce {quando}|Window running, ends {quando}|Plage en cours, fin {quando}|Franja en curso, termina {quando}|Zeitfenster läuft, Ende {quando}|Termin u tijeku, završava {quando}|Venster loopt, eindigt {quando}
ric_parti|parti {ora}|leaving {ora}|départ {ora}|salida {ora}|Abfahrt {ora}|polazak {ora}|vertrek {ora}
ric_non_salvato|Modifiche non salvate|Unsaved changes|Modifications non enregistrées|Cambios sin guardar|Ungespeicherte Änderungen|Nespremljene promjene|Niet-opgeslagen wijzigingen
ric_telefono|Telefono per le notifiche|Phone for notifications|Téléphone pour les notifications|Teléfono para las notificaciones|Telefon für Benachrichtigungen|Telefon za obavijesti|Telefoon voor meldingen
ric_bassa|Batteria bassa|Low battery|Batterie faible|Batería baja|Niedriger Akkustand|Slaba baterija|Lage accu
ric_bassa_frase|Sotto il {soglia}%, dalle {da} alle {a}, {giorni}, quando l'auto è a casa|Below {soglia}%, from {da} to {a}, {giorni}, when the car is at home|Sous {soglia} %, de {da} à {a}, {giorni}, quand la voiture est à la maison|Por debajo del {soglia} %, de {da} a {a}, {giorni}, con el coche en casa|Unter {soglia} %, von {da} bis {a}, {giorni}, wenn das Auto zu Hause ist|Ispod {soglia}%, od {da} do {a}, {giorni}, kad je auto kod kuće|Onder {soglia}%, van {da} tot {a}, {giorni}, als de auto thuis is
ric_bassa_spenta|Spento. Avviserebbe sotto il {soglia}%, dalle {da} alle {a}, {giorni}|Off. Would alert below {soglia}%, {da} to {a}, {giorni}|Désactivé. Alerterait sous {soglia} %, de {da} à {a}, {giorni}|Apagado. Avisaría por debajo del {soglia} %, de {da} a {a}, {giorni}|Aus. Würde unter {soglia} % warnen, {da} bis {a}, {giorni}|Isključeno. Javio bi ispod {soglia}%, od {da} do {a}, {giorni}|Uit. Zou melden onder {soglia}%, {da} tot {a}, {giorni}
ric_bassa_nodati|Soglia o orari non disponibili: controlla che l'integrazione sia caricata|Threshold or times unavailable: check that the integration is loaded|Seuil ou horaires indisponibles : vérifiez que l'intégration est chargée|Umbral u horas no disponibles: comprueba que la integración esté cargada|Schwelle oder Zeiten nicht verfügbar: Prüfe, ob die Integration geladen ist|Prag ili vremena nisu dostupni: provjerite je li integracija učitana|Drempel of tijden niet beschikbaar: controleer of de integratie geladen is
ric_bassa_det|Soglia, orari e giorni|Threshold, times and days|Seuil, horaires et jours|Umbral, horas y días|Schwelle, Zeiten und Tage|Prag, vremena i dani|Drempel, tijden en dagen
ric_bassa_nota|Soglia e orari si salvano subito, i giorni con Salva giorni. Arriva una notifica al giorno.|Threshold and times are saved at once, days with Save days. One notification per day.|Le seuil et les horaires sont enregistrés aussitôt, les jours avec Enregistrer les jours. Une notification par jour.|El umbral y las horas se guardan al momento, los días con Guardar días. Una notificación al día.|Schwelle und Zeiten werden sofort gespeichert, Tage mit Tage speichern. Eine Benachrichtigung pro Tag.|Prag i vremena spremaju se odmah, dani gumbom Spremi dane. Jedna obavijest dnevno.|Drempel en tijden worden direct opgeslagen, dagen met Dagen opslaan. Eén melding per dag.
ric_autos|Automazioni di Home Assistant|Home Assistant automations|Automatisations Home Assistant|Automatizaciones de Home Assistant|Automatisierungen in Home Assistant|Automatizacije u Home Assistantu|Automatiseringen in Home Assistant
ric_salvato|{cosa}: salvato|{cosa}: saved|{cosa} : enregistré|{cosa}: guardado|{cosa}: gespeichert|{cosa}: spremljeno|{cosa}: opgeslagen
ric_salvato_solo|Salvato|Saved|Enregistré|Guardado|Gespeichert|Spremljeno|Opgeslagen
ric_serve|Carica necessaria|Charge needed|Charge nécessaire|Carga necesaria|Benötigter Ladestand|Potrebna napunjenost|Benodigde lading
ric_serve_nota|È la batteria che serve per la prossima partenza prevista, riserva compresa|This is the battery level needed for the next expected departure, reserve included|C'est le niveau nécessaire pour le prochain départ prévu, réserve comprise|Es la batería necesaria para la próxima salida prevista, reserva incluida|So viel Akku braucht die nächste erwartete Abfahrt, Reserve eingerechnet|Toliko baterije treba za sljedeći očekivani polazak, uključujući rezervu|Zoveel accu is nodig voor het volgende verwachte vertrek, inclusief reserve
ric_ora_batt|Adesso nella batteria: {soc}%|In the battery now: {soc}%|Dans la batterie maintenant : {soc} %|Ahora en la batería: {soc} %|Jetzt im Akku: {soc} %|Sada u bateriji: {soc}%|Nu in de accu: {soc}%
ric_batt_nodato|L'auto non ha ancora mandato la percentuale della batteria|The car has not sent the battery level yet|La voiture n'a pas encore envoyé le niveau de batterie|El coche aún no ha enviado el nivel de batería|Das Auto hat den Akkustand noch nicht gesendet|Auto još nije poslao razinu baterije|De auto heeft het accuniveau nog niet gestuurd
ric_prog_spento|Ricarica programmata spenta|Scheduled charging is off|Recharge programmée désactivée|Carga programada apagada|Geplantes Laden aus|Programirano punjenje isključeno|Gepland laden staat uit
ric_nessuna_partenza|Ancora nessuna partenza registrata|No departure recorded yet|Aucun départ enregistré pour l'instant|Aún no hay salidas registradas|Noch keine Abfahrt erfasst|Još nema zabilježenih polazaka|Nog geen vertrek geregistreerd
ric_settimana_vuota|Qui compariranno le tue partenze tipiche. Il pannello le impara dai viaggi: ne servono almeno 3.|Your typical departures will appear here. The panel learns them from your trips: at least 3 are needed.|Vos départs habituels apparaîtront ici. Le panneau les apprend de vos trajets : il en faut au moins 3.|Aquí aparecerán tus salidas habituales. El panel las aprende de tus viajes: hacen falta al menos 3.|Hier erscheinen deine typischen Abfahrten. Das Panel lernt sie aus deinen Fahrten: mindestens 3 sind nötig.|Ovdje će se pojaviti vaši uobičajeni polasci. Ploča ih uči iz vožnji: potrebne su najmanje 3.|Hier verschijnen je gebruikelijke vertrektijden. Het paneel leert ze uit je ritten: er zijn er minstens 3 nodig.
ric_nessuna|nessuna partenza|no departure|aucun départ|sin salida|keine Abfahrt|nema polaska|geen vertrek
ric_leg_appresa|partenza imparata dai viaggi, km previsti|departure learned from trips, expected distance|départ appris des trajets, distance prévue|salida aprendida de los viajes, distancia prevista|aus Fahrten gelernte Abfahrt, erwartete Strecke|polazak naučen iz vožnji, očekivani kilometri|uit ritten geleerd vertrek, verwachte afstand
ric_leg_stima|stimata, pochi viaggi|estimated, few trips|estimé, peu de trajets|estimada, pocos viajes|geschätzt, wenige Fahrten|procjena, malo vožnji|geschat, weinig ritten
ric_leg_banda|ricarica programmata|scheduled charging|recharge programmée|carga programada|geplantes Laden|programirano punjenje|gepland laden
ric_giorno|Giorno|Day|Jour|Día|Tag|Dan|Dag
ric_partenza|Partenza|Departure|Départ|Salida|Abfahrt|Polazak|Vertrek
ric_imparato|Come ha imparato|How it learned|Comment il a appris|Cómo ha aprendido|So wurde gelernt|Kako je naučio|Hoe het geleerd is
ric_partenze_viste|Partenze osservate|Departures observed|Départs observés|Salidas observadas|Beobachtete Abfahrten|Opaženi polasci|Waargenomen vertrekken
ric_verifica|Verifica previsioni|Forecast check|Vérification des prévisions|Comprobación de previsiones|Prognoseprüfung|Provjera predviđanja|Controle van voorspellingen
ric_shadow|{pct}% di accordo su {giorni} ({quarti} quarti d'ora)|{pct}% agreement over {giorni} ({quarti} quarter-hours)|{pct} % de concordance sur {giorni} ({quarti} quarts d'heure)|{pct} % de acierto en {giorni} ({quarti} cuartos de hora)|{pct} % Übereinstimmung an {giorni} ({quarti} Viertelstunden)|{pct}% podudaranja kroz {giorni} ({quarti} četvrtsati)|{pct}% overeenkomst over {giorni} ({quarti} kwartieren)
ric_mai|nessuno finora|none so far|aucun pour l'instant|ninguno por ahora|noch keiner|još nijedan|nog geen
ric_oggi|oggi|today|aujourd'hui|hoy|heute|danas|vandaag
ric_fine_alle|Fine prevista alle|Expected to finish at|Fin prévue à|Fin prevista a las|Voraussichtlich fertig um|Očekivani kraj u|Verwacht klaar om
ric_energia_sessione|caricati in questa sessione|charged in this session|chargés pendant cette session|cargados en esta sesión|in diesem Ladevorgang geladen|napunjeno u ovoj sesiji|geladen in deze sessie
ric_sessione_altra|Quest'auto non è collegata alla wallbox: la sessione non la riguarda|This car is not plugged into the wallbox: the session is not about it|Cette voiture n'est pas branchée à la borne : la session ne la concerne pas|Este coche no está conectado al cargador: la sesión no es suya|Dieses Auto ist nicht an der Wallbox angesteckt: der Ladevorgang betrifft es nicht|Ovaj auto nije spojen na punjač: sesija se ne odnosi na njega|Deze auto is niet op de laadpaal aangesloten: de sessie gaat niet over deze auto
ric_elettrici|Dati elettrici|Electrical readings|Mesures électriques|Datos eléctricos|Elektrische Werte|Električni podaci|Elektrische gegevens
ric_come_funziona|Come funziona|How it works|Fonctionnement|Cómo funciona|So funktioniert es|Kako radi|Hoe het werkt
ric_gse_sigla|GSE (Gestore dei Servizi Energetici): la sperimentazione dà più potenza nelle fasce notturne e festive|GSE (Italy's energy services operator): the trial grants more power at night and on holidays|GSE (gestionnaire italien des services énergétiques) : l'essai accorde plus de puissance la nuit et les jours fériés|GSE (gestor italiano de servicios energéticos): la prueba da más potencia de noche y en festivos|GSE (italienischer Energiedienstleister): Der Versuch gibt nachts und an Feiertagen mehr Leistung|GSE (talijanski operator energetskih usluga): pokus daje više snage noću i blagdanima|GSE (Italiaanse energiedienstenbeheerder): de proef geeft 's nachts en op feestdagen meer vermogen
ric_wb_muta|La wallbox non risponde: controlla che sia accesa e collegata|The wallbox is not responding: check that it is on and connected|La borne ne répond pas : vérifiez qu'elle est allumée et connectée|El cargador no responde: comprueba que está encendido y conectado|Die Wallbox antwortet nicht: Prüfe, ob sie eingeschaltet und verbunden ist|Punjač ne odgovara: provjerite je li uključen i spojen|De laadpaal reageert niet: controleer of hij aanstaat en verbonden is
ric_spesa|Quanto hai speso|What you spent|Ce que vous avez dépensé|Cuánto has gastado|Was du ausgegeben hast|Koliko ste potrošili|Wat je hebt uitgegeven
ric_periodi_nota|Tocca un periodo per vedere le sue ricariche nello storico|Tap a period to see its charges in the history|Touchez une période pour voir ses recharges dans l'historique|Toca un periodo para ver sus recargas en el historial|Zeitraum antippen, um seine Ladungen im Verlauf zu sehen|Dodirnite razdoblje da vidite njegova punjenja u povijesti|Tik op een periode om de laadbeurten in de geschiedenis te zien
ric_f_tipo|Tipo|Type|Type|Tipo|Art|Vrsta|Type
ric_f_periodo|Periodo|Period|Période|Periodo|Zeitraum|Razdoblje|Periode
ric_f_mese|Mese|Month|Mois|Mes|Monat|Mjesec|Maand
ric_f_anno|Anno|Year|Année|Año|Jahr|Godina|Jaar
ric_f_cerca|Cerca luogo o nota|Search place or note|Rechercher un lieu ou une note|Buscar lugar o nota|Ort oder Notiz suchen|Traži mjesto ili bilješku|Zoek plaats of notitie
ric_stai_vedendo|Filtro attivo: {cosa}|Active filter: {cosa}|Filtre actif : {cosa}|Filtro activo: {cosa}|Aktiver Filter: {cosa}|Aktivni filtar: {cosa}|Actief filter: {cosa}
ric_tutte|Stai vedendo tutte le ricariche|Showing all charges|Toutes les recharges sont affichées|Se muestran todas las recargas|Alle Ladungen werden angezeigt|Prikazana su sva punjenja|Alle laadbeurten worden weergegeven
ric_unita|Ricariche unite|Merged charges|Recharges fusionnées|Recargas unidas|Zusammengeführte Ladungen|Spojena punjenja|Samengevoegde laadbeurten
ric_finita|finita il {g}|ended {g}|terminée le {g}|terminada el {g}|beendet am {g}|završeno {g}|geëindigd op {g}
ric_mesi_nota|Una ricarica finita nel mese dopo qui sta nel mese in cui è iniziata; nei totali di settimana, mese e anno conta quando finisce|A charge that ends in the following month is listed here in the month it started; the week, month and year totals count it when it ends|Une recharge terminée le mois suivant figure ici dans le mois où elle a commencé ; les totaux semaine, mois et année la comptent quand elle finit|Una recarga terminada el mes siguiente aparece aquí en el mes en que empezó; los totales de semana, mes y año la cuentan cuando termina|Eine Ladung, die im Folgemonat endet, steht hier im Monat ihres Beginns; die Summen für Woche, Monat und Jahr zählen sie beim Ende|Punjenje koje završi u sljedećem mjesecu ovdje je u mjesecu u kojem je počelo; tjedni, mjesečni i godišnji zbrojevi broje ga kad završi|Een laadbeurt die in de volgende maand eindigt, staat hier in de maand waarin ze begon; de week-, maand- en jaartotalen tellen haar als ze eindigt
ric_graf_nota|Nei grafici ogni ricarica sta nel mese in cui è iniziata|In the charts each charge is in the month it started|Dans les graphiques, chaque recharge est dans le mois où elle a commencé|En los gráficos cada recarga está en el mes en que empezó|In den Diagrammen zählt jede Ladung in dem Monat, in dem sie begann|Na grafovima je svako punjenje u mjesecu u kojem je počelo|In de grafieken staat elke laadbeurt in de maand waarin ze begon
ric_solo_giorno|solo il {g}|only {g}|seulement le {g}|solo el {g}|nur am {g}|samo {g}|alleen {g}
ric_togli|Togli giorno e ricerca|Clear day and search|Retirer jour et recherche|Quitar día y búsqueda|Tag und Suche entfernen|Ukloni dan i pretragu|Dag en zoekopdracht wissen
ric_azioni|Azioni|Actions|Actions|Acciones|Aktionen|Radnje|Acties
ric_solo_admin|Solo gli amministratori di Home Assistant possono eliminare una ricarica|Only Home Assistant administrators can delete a charge|Seuls les administrateurs de Home Assistant peuvent supprimer une recharge|Solo los administradores de Home Assistant pueden eliminar una recarga|Nur Home-Assistant-Administratoren können eine Ladung löschen|Samo administratori Home Assistanta mogu izbrisati punjenje|Alleen beheerders van Home Assistant kunnen een laadbeurt verwijderen
ric_dettagli|Dettagli|Details|Détails|Detalles|Details|Detalji|Details
ric_d_durata|Durata|Duration|Durée|Duración|Dauer|Trajanje|Duur
ric_d_batt|Batteria|Battery|Batterie|Batería|Akku|Baterija|Accu
ric_d_potenza|Potenza media|Average power|Puissance moyenne|Potencia media|Mittlere Leistung|Prosječna snaga|Gemiddeld vermogen
ric_d_prezzo|Prezzo|Price|Prix|Precio|Preis|Cijena|Prijs
ric_d_dove|Luogo|Place|Lieu|Lugar|Ort|Mjesto|Plaats
ric_vuoto|Le ricariche si registrano da sole a fine carica. Quelle fatte alle colonnine si possono aggiungere a mano.|Charges are recorded automatically when they end. Charges at public stations can be added by hand.|Les recharges s'enregistrent seules à la fin. Celles aux bornes publiques peuvent être ajoutées à la main.|Las recargas se registran solas al terminar. Las de puntos públicos se pueden añadir a mano.|Ladungen werden am Ende automatisch erfasst. Ladungen an öffentlichen Säulen kann man von Hand eintragen.|Punjenja se bilježe sama po završetku. Ona na javnim punionicama mogu se dodati ručno.|Laadbeurten worden na afloop vanzelf geregistreerd. Die bij openbare palen kun je zelf toevoegen.
ric_nessun_risultato|Nessuna ricarica corrisponde. Togli il giorno o la ricerca.|No charge matches. Clear the day or the search.|Aucune recharge ne correspond. Retirez le jour ou la recherche.|Ninguna recarga coincide. Quita el día o la búsqueda.|Keine Ladung passt. Tag oder Suche entfernen.|Nijedno punjenje ne odgovara. Uklonite dan ili pretragu.|Geen laadbeurt komt overeen. Wis de dag of de zoekopdracht.
ric_costo_totale|Costo totale|Total cost|Coût total|Coste total|Gesamtkosten|Ukupni trošak|Totale kosten
ric_prezzo_medio|Prezzo medio per kWh|Average price per kWh|Prix moyen par kWh|Precio medio por kWh|Durchschnittspreis je kWh|Prosječna cijena po kWh|Gemiddelde prijs per kWh
ric_mesi_vuoto|I totali per mese compaiono dopo le prime ricariche|Monthly totals appear after the first charges|Les totaux mensuels apparaissent après les premières recharges|Los totales mensuales aparecen tras las primeras recargas|Monatssummen erscheinen nach den ersten Ladungen|Mjesečni zbrojevi pojavljuju se nakon prvih punjenja|Maandtotalen verschijnen na de eerste laadbeurten
ric_modifica_del|Modifica ricarica del {g}|Edit charge of {g}|Modifier la recharge du {g}|Editar la recarga del {g}|Ladung vom {g} bearbeiten|Uredi punjenje od {g}|Laadbeurt van {g} bewerken
ric_amp_manca|Limite di corrente della wallbox non configurato|Wallbox current limit not configured|Limite de courant de la borne non configurée|Límite de corriente del wallbox sin configurar|Stromgrenze der Wallbox nicht konfiguriert|Ograničenje struje wallboxa nije postavljeno|Stroomlimiet van de wallbox niet ingesteld
ric_wb_staccata|L'auto non è collegata: collega il cavo per avviare|The car is not plugged in: connect the cable to start|La voiture n'est pas branchée : branchez le câble pour démarrer|El coche no está enchufado: conecta el cable para empezar|Das Auto ist nicht angesteckt: Kabel verbinden, um zu starten|Auto nije priključen: spojite kabel za pokretanje|De auto is niet aangesloten: sluit de kabel aan om te starten
ric_wb_spina_ignota|Non si sa se l'auto è collegata: controlla il cavo prima di avviare|The plug state is unknown: check the cable before starting|État de la prise inconnu : vérifiez le câble avant de démarrer|No se sabe si el coche está enchufado: comprueba el cable antes de empezar|Steckerstatus unbekannt: vor dem Start das Kabel prüfen|Ne zna se je li auto priključen: provjerite kabel prije pokretanja|Onbekend of de auto is aangesloten: controleer de kabel voor het starten
ric_amp_nodato|La wallbox non comunica il limite attuale|The wallbox is not reporting the current limit|La borne n'indique pas la limite actuelle|El cargador no comunica el límite actual|Die Wallbox meldet die aktuelle Grenze nicht|Punjač ne javlja trenutno ograničenje|De laadpaal meldt de huidige limiet niet
ric_dom24|domenica tutto il giorno|all day Sunday|dimanche toute la journée|domingo todo el día|sonntags ganztägig|nedjeljom cijeli dan|zondag de hele dag
ric_non_attiva|non attivo|not active|inactive|inactivo|nicht aktiv|neaktivno|niet actief
ric_leg_ora|adesso|now|maintenant|ahora|jetzt|sada|nu
ric_salvata_ricarica|Programma di ricarica salvato|Charging schedule saved|Programme de recharge enregistré|Programa de carga guardado|Ladeplan gespeichert|Raspored punjenja spremljen|Laadschema opgeslagen
ric_salvata_clima|Programma clima salvato|Climate schedule saved|Programme de climatisation enregistré|Programa de climatización guardado|Klimaplan gespeichert|Raspored klime spremljen|Klimaatschema opgeslagen
ric_ttl_km|km percorsi con questa ricarica: servono al confronto risparmi|km driven on this charge: used for the savings comparison|km parcourus avec cette recharge : ils servent à la comparaison des économies|km recorridos con esta recarga: sirven para comparar el ahorro|Mit dieser Ladung gefahrene km: für den Ersparnisvergleich|km prijeđeni s ovim punjenjem: služe za usporedbu uštede|km gereden met deze laadbeurt: nodig voor de vergelijking van de besparing
ric_costo_obiettivo|Costo per arrivare all'obiettivo|Cost to reach the target|Coût pour atteindre l'objectif|Coste para llegar al objetivo|Kosten bis zum Ladeziel|Trošak do cilja|Kosten tot het laaddoel
ric_nota_stima|Stima fino all'obiettivo di ricarica impostato. Il tempo compare solo durante la carica.|Estimate up to the charging target you set. The time only shows while charging.|Estimation jusqu'à l'objectif de recharge réglé. La durée n'apparaît que pendant la charge.|Estimación hasta el objetivo de carga fijado. El tiempo solo aparece durante la carga.|Schätzung bis zum eingestellten Ladeziel. Die Zeit erscheint nur während des Ladens.|Procjena do zadanog cilja punjenja. Vrijeme se prikazuje samo tijekom punjenja.|Schatting tot het ingestelde laaddoel. De tijd verschijnt alleen tijdens het laden.
nav_p8|Analisi consumi|Consumption analysis|Analyse de consommation|Análisis de consumo|Verbrauchsanalyse|Analiza potrošnje|Verbruiksanalyse
vg_corso|Viaggio in corso|Trip in progress|Trajet en cours|Viaje en curso|Fahrt läuft|Putovanje u tijeku|Rit bezig
vg_adesso|adesso|now|maintenant|ahora|jetzt|sada|nu
vg_in_viaggio|In viaggio|On the road|En route|En camino|Unterwegs|Na putu|Onderweg
vg_batt_usata|{p}% di batteria usata|{p}% battery used|{p} % de batterie utilisée|{p} % de batería usada|{p} % Akku verbraucht|potrošeno {p} % baterije|{p}% batterij gebruikt
vg_l_in|in|over|en|en|in|u|in
vg_l_viaggi|viaggi|trips|trajets|viajes|Fahrten|vožnji|ritten
vg_l_media|consumo medio|average consumption|consommation moyenne|consumo medio|Durchschnittsverbrauch|prosječna potrošnja|gemiddeld verbruik
vg_h_elenco|Elenco dei viaggi|Trip list|Liste des trajets|Lista de viajes|Fahrtenliste|Popis vožnji|Rittenlijst
vg_cerca|Cerca luogo o data|Search place or date|Chercher lieu ou date|Buscar lugar o fecha|Ort oder Datum suchen|Traži mjesto ili datum|Zoek plaats of datum
vg_cerca_l|Cerca nei viaggi|Search trips|Rechercher dans les trajets|Buscar en los viajes|Fahrten durchsuchen|Pretraži vožnje|Ritten doorzoeken
vg_rotte_tutte|Mostra tutte le tratte ({n})|Show all routes ({n})|Afficher tous les trajets ({n})|Mostrar todas las rutas ({n})|Alle Strecken anzeigen ({n})|Prikaži sve rute ({n})|Alle routes tonen ({n})
vg_rotte_meno|Mostra meno|Show fewer|Afficher moins|Mostrar menos|Weniger anzeigen|Prikaži manje|Minder tonen
vg_per_fonti|Mostra le fonti|Show sources|Afficher les sources|Mostrar las fuentes|Quellen anzeigen|Prikaži izvore|Bronnen tonen
vg_per_fonti_no|Nascondi le fonti|Hide sources|Masquer les sources|Ocultar las fuentes|Quellen ausblenden|Sakrij izvore|Bronnen verbergen
cal_legenda|Sotto il giorno: kWh caricati|Under each day: kWh charged|Sous le jour : kWh rechargés|Bajo cada día: kWh cargados|Unter dem Tag: geladene kWh|Ispod dana: napunjeni kWh|Onder de dag: geladen kWh
vg_filtri|Filtri|Filters|Filtres|Filtros|Filter|Filtri|Filters
vg_anno|Anno|Year|Année|Año|Jahr|Godina|Jaar
vg_mese|Mese|Month|Mois|Mes|Monat|Mjesec|Maand
vg_dal|Dal|From|Du|Desde|Von|Od|Van
vg_al|Al|To|Au|Hasta|Bis|Do|Tot
vg_dal_p|dal {d}|from {d}|du {d}|desde {d}|ab {d}|od {d}|vanaf {d}
vg_al_p|al {d}|to {d}|au {d}|hasta {d}|bis {d}|do {d}|t/m {d}
vg_tutto|Tutto l'archivio|Whole archive|Toutes les archives|Todo el archivo|Gesamtes Archiv|Cijela arhiva|Hele archief
vg_th_percorso|Partenza e arrivo|From and to|Départ et arrivée|Salida y llegada|Start und Ziel|Polazak i dolazak|Vertrek en aankomst
vg_partenza|Partenza|Departure|Départ|Salida|Start|Polazak|Vertrek
vg_arrivo|Arrivo|Arrival|Arrivée|Llegada|Ziel|Dolazak|Aankomst
vg_distanza|Distanza|Distance|Distance|Distancia|Strecke|Udaljenost|Afstand
vg_batteria|Batteria|Battery|Batterie|Batería|Akku|Baterija|Batterij
vg_energia|Energia|Energy|Énergie|Energía|Energie|Energija|Energie
vg_consumo|Consumo|Consumption|Consommation|Consumo|Verbrauch|Potrošnja|Verbruik
vg_durata|Durata|Duration|Durée|Duración|Dauer|Trajanje|Duur
vg_spesa|Spesa|Cost|Coût|Coste|Kosten|Trošak|Kosten
vg_dettagli|Dettagli del viaggio delle {ora}|Details of the {ora} trip|Détails du trajet de {ora}|Detalles del viaje de las {ora}|Details der Fahrt um {ora}|Detalji vožnje u {ora}|Details van de rit van {ora}
vg_senza_percorso|Percorso non registrato|Route not recorded|Itinéraire non enregistré|Recorrido no registrado|Strecke nicht erfasst|Ruta nije zabilježena|Route niet vastgelegd
vg_stima|Il segno ≈ indica un orario stimato|≈ marks an estimated time|≈ indique une heure estimée|≈ indica una hora estimada|≈ steht für eine geschätzte Uhrzeit|≈ označava procijenjeno vrijeme|≈ betekent een geschatte tijd
vg_taglio|In elenco ci sono i {n} viaggi più recenti su {tot}. Il file CSV li contiene tutti.|The list holds the latest {n} of {tot} trips. The CSV file has them all.|La liste contient les {n} trajets les plus récents sur {tot}. Le fichier CSV les contient tous.|La lista contiene los {n} viajes más recientes de {tot}. El archivo CSV los incluye todos.|Die Liste zeigt die neuesten {n} von {tot} Fahrten. Die CSV-Datei enthält alle.|Popis sadrži {n} najnovijih od {tot} vožnji. CSV datoteka sadrži sve.|De lijst toont de nieuwste {n} van {tot} ritten. Het CSV-bestand bevat ze allemaal.
vg_altri|Mostra altri viaggi ({n} rimasti)|Show more trips ({n} left)|Afficher plus de trajets ({n} restants)|Mostrar más viajes (quedan {n})|Weitere Fahrten anzeigen (noch {n})|Prikaži više vožnji (preostalo {n})|Meer ritten tonen (nog {n})
vg_azzera|Azzera i filtri|Reset filters|Réinitialiser les filtres|Quitar filtros|Filter zurücksetzen|Poništi filtre|Filters wissen
vg_nessuno|Nessun viaggio registrato. Il primo compare qui dopo il prossimo spostamento dell'auto.|No trips recorded yet. The first one appears here after the car's next drive.|Aucun trajet enregistré. Le premier apparaîtra après le prochain déplacement de la voiture.|Todavía no hay viajes. El primero aparecerá aquí tras el próximo desplazamiento del coche.|Noch keine Fahrten erfasst. Die erste erscheint nach der nächsten Fahrt des Autos.|Još nema zabilježenih vožnji. Prva se pojavljuje nakon sljedeće vožnje auta.|Nog geen ritten vastgelegd. De eerste verschijnt na de volgende rit van de auto.
vg_nessuno_filtro|Nessun viaggio per questa ricerca. Togli un filtro o scegli un periodo più ampio.|No trips match. Remove a filter or pick a wider period.|Aucun trajet ne correspond. Retirez un filtre ou élargissez la période.|Ningún viaje coincide. Quita un filtro o elige un periodo más amplio.|Keine passenden Fahrten. Filter entfernen oder Zeitraum erweitern.|Nema vožnji za ovaj odabir. Uklonite filtar ili odaberite dulje razdoblje.|Geen ritten gevonden. Verwijder een filter of kies een ruimere periode.
vg_oggi|Oggi|Today|Aujourd'hui|Hoy|Heute|Danas|Vandaag
vg_ieri|Ieri|Yesterday|Hier|Ayer|Gestern|Jučer|Gisteren
vg_per_periodo|Per periodo|By period|Par période|Por periodo|Nach Zeitraum|Po razdoblju|Per periode
vg_periodo|Periodo|Period|Période|Periodo|Zeitraum|Razdoblje|Periode
vg_usata|Usata nei viaggi|Used on trips|Utilisée en trajet|Usada en viajes|Auf Fahrten verbraucht|Potrošeno u vožnji|Verbruikt in ritten
vg_caricata|Energia caricata|Energy charged|Énergie rechargée|Energía cargada|Geladene Energie|Napunjena energija|Geladen energie
vg_sole|Dal fotovoltaico|From solar|Du solaire|De la fotovoltaica|Aus Solarstrom|Iz solara|Uit zonnestroom
vg_batt_casa|Da batteria di casa|From home battery|De la batterie maison|De la batería de casa|Aus dem Hausspeicher|Iz kućne baterije|Uit de thuisbatterij
vg_colonnine|Da colonnine|From public chargers|Des bornes publiques|De puntos públicos|An öffentlichen Säulen|S javnih punionica|Bij openbare laders
vg_rete|Rete di casa|Home grid|Réseau domestique|Red de casa|Hausnetz|Kućna mreža|Thuisnet
vg_fonte_fv|Fotovoltaico|Solar|Solaire|Fotovoltaica|Solarstrom|Solar|Zonnestroom
vg_fonte_bat|Batteria di casa|Home battery|Batterie maison|Batería de casa|Hausspeicher|Kućna baterija|Thuisbatterij
vg_fonte_pub|Colonnine|Public chargers|Bornes publiques|Puntos públicos|Ladesäulen|Javne punionice|Openbare laders
vg_fonti_sommario|Energia caricata per fonte: {testo}|Charged energy by source: {testo}|Énergie rechargée par source : {testo}|Energía cargada por fuente: {testo}|Geladene Energie nach Quelle: {testo}|Napunjena energija po izvoru: {testo}|Geladen energie per bron: {testo}
vg_h_fonti|Energia caricata, per fonte|Charged energy by source|Énergie rechargée par source|Energía cargada por fuente|Geladene Energie nach Quelle|Napunjena energija po izvoru|Geladen energie per bron
vg_h_30|Ultimi 30 giorni|Last 30 days|30 derniers jours|Últimos 30 días|Letzte 30 Tage|Zadnjih 30 dana|Laatste 30 dagen
vg_usati_kwh|{kwh} kWh usati|{kwh} kWh used|{kwh} kWh utilisés|{kwh} kWh usados|{kwh} kWh verbraucht|{kwh} kWh potrošeno|{kwh} kWh verbruikt
vg_km_giorno|Distanza per giorno|Distance per day|Distance par jour|Distancia por día|Strecke pro Tag|Udaljenost po danu|Afstand per dag
vg_kwh_giorno|Energia usata per giorno|Energy used per day|Énergie utilisée par jour|Energía usada por día|Verbrauchte Energie pro Tag|Potrošena energija po danu|Verbruikte energie per dag
vg_graf_sommario|{nome}: totale {tot}, massimo {max} il {giorno}|{nome}: total {tot}, peak {max} on {giorno}|{nome} : total {tot}, maximum {max} le {giorno}|{nome}: total {tot}, máximo {max} el {giorno}|{nome}: gesamt {tot}, Höchstwert {max} am {giorno}|{nome}: ukupno {tot}, najviše {max} dana {giorno}|{nome}: totaal {tot}, hoogste {max} op {giorno}
vg_in_tabella|Dati in tabella|Show as table|Voir en tableau|Ver como tabla|Als Tabelle anzeigen|Prikaži kao tablicu|Als tabel tonen
vg_giorno|Giorno|Day|Jour|Día|Tag|Dan|Dag
vg_30_vuoto|Il grafico compare dopo il primo giorno con viaggi registrati|The chart appears after the first day with recorded trips|Le graphique apparaît après le premier jour avec des trajets enregistrés|El gráfico aparece tras el primer día con viajes registrados|Das Diagramm erscheint nach dem ersten Tag mit erfassten Fahrten|Grafikon se pojavljuje nakon prvog dana sa zabilježenim vožnjama|De grafiek verschijnt na de eerste dag met vastgelegde ritten
vg_h_totali|Dall'attivazione|Since activation|Depuis l'activation|Desde la activación|Seit der Aktivierung|Od aktivacije|Sinds de activering
vg_t_viaggi|Viaggi|Trips|Trajets|Viajes|Fahrten|Vožnje|Ritten
vg_t_consumo|Consumo medio|Average consumption|Consommation moyenne|Consumo medio|Durchschnittsverbrauch|Prosječna potrošnja|Gemiddeld verbruik
vg_t_tempo|Tempo di guida|Driving time|Temps de conduite|Tiempo de conducción|Fahrzeit|Vrijeme vožnje|Rijtijd
vg_t_ricariche|Ricariche|Charges|Recharges|Recargas|Ladevorgänge|Punjenja|Laadbeurten
vg_h_rotte|Percorsi|Routes|Itinéraires|Recorridos|Strecken|Rute|Routes
vg_h_mesi|Mese per mese|Month by month|Mois par mois|Mes a mes|Monat für Monat|Mjesec po mjesec|Maand na maand
vg_mesi_vuoti|Mesi senza viaggi né ricariche: {mesi}|Months with no trips or charges: {mesi}|Mois sans trajets ni recharges : {mesi}|Meses sin viajes ni recargas: {mesi}|Monate ohne Fahrten und Ladevorgänge: {mesi}|Mjeseci bez vožnji i punjenja: {mesi}|Maanden zonder ritten of laadbeurten: {mesi}
vg_mesi_nessuno|Lo storico mensile compare dopo il primo viaggio o la prima ricarica|Monthly history appears after the first trip or charge|L'historique mensuel apparaît après le premier trajet ou la première recharge|El historial mensual aparece tras el primer viaje o la primera recarga|Die Monatsübersicht erscheint nach der ersten Fahrt oder Ladung|Mjesečna povijest pojavljuje se nakon prve vožnje ili punjenja|De maandgeschiedenis verschijnt na de eerste rit of laadbeurt
h3_consumi_per_fascia|Consumi per temperatura|Consumption by temperature|Consommation par température|Consumo por temperatura|Verbrauch nach Temperatur|Potrošnja po temperaturi|Verbruik per temperatuur
h3_vampire_drain_7_gg|Consumo da fermo|Battery lost while parked|Perte à l'arrêt|Pérdida en reposo|Verlust im Stand|Gubitak u mirovanju|Verlies bij stilstand
vg_h_stagioni|Media per stagione|Average by season|Moyenne par saison|Media por estación|Durchschnitt je Jahreszeit|Prosjek po godišnjem dobu|Gemiddelde per seizoen
vg_stagioni_d|Efficienza, km e costo dai giorni registrati; il confronto è con la stessa stagione dell'anno prima. La temperatura media arriva dai viaggi recenti con temperatura registrata. Il trattino indica una stagione senza viaggi.|Efficiency, km and cost from recorded days; the comparison is with the same season last year. Average temperature comes from recent trips with a recorded temperature. A dash means a season with no trips.|Efficacité, km et coût d'après les jours enregistrés ; la comparaison porte sur la même saison l'année dernière. La température moyenne vient des trajets récents avec température enregistrée. Un tiret indique une saison sans trajets.|Eficiencia, km y coste de los días registrados; la comparación es con la misma estación del año pasado. La temperatura media viene de los viajes recientes con temperatura registrada. Un guion indica una estación sin viajes.|Effizienz, Km und Kosten aus den erfassten Tagen; der Vergleich gilt derselben Jahreszeit im Vorjahr. Die Durchschnittstemperatur stammt aus kürzlichen Fahrten mit erfasster Temperatur. Ein Strich steht für eine Jahreszeit ohne Fahrten.|Učinkovitost, km i trošak iz zabilježenih dana; usporedba je s istim godišnjim dobom prošle godine. Prosječna temperatura dolazi iz nedavnih vožnji s zabilježenom temperaturom. Crtica znači godišnje doba bez vožnji.|Efficiëntie, km en kosten uit de vastgelegde dagen; de vergelijking is met hetzelfde seizoen van vorig jaar. De gemiddelde temperatuur komt uit recente ritten met vastgelegde temperatuur. Een streepje is een seizoen zonder ritten.
vg_a_viaggio|a viaggio|per trip|par trajet|por viaje|pro Fahrt|po vožnji|per rit
vg_fascia_d|Consumo medio nei viaggi di almeno 3 km, per temperatura esterna|Average consumption on trips of 3 km or more, by outside temperature|Consommation moyenne des trajets d'au moins 3 km, selon la température extérieure|Consumo medio en viajes de 3 km o más, según la temperatura exterior|Durchschnittsverbrauch bei Fahrten ab 3 km nach Außentemperatur|Prosječna potrošnja na vožnjama od najmanje 3 km, prema vanjskoj temperaturi|Gemiddeld verbruik op ritten vanaf 3 km, per buitentemperatuur
vg_h_fasce_s|Consumo medio per fascia di temperatura|Average consumption by temperature band|Consommation moyenne par plage de température|Consumo medio por franja de temperatura|Durchschnittsverbrauch je Temperaturbereich|Prosječna potrošnja po rasponu temperature|Gemiddeld verbruik per temperatuurklasse
vg_zona_d|Per zona di arrivo, sui viaggi recenti; la più efficiente in cima|By arrival zone, from recent trips; most efficient first|Par zone d'arrivée, trajets récents ; la plus sobre en premier|Por zona de llegada, viajes recientes; primero la más eficiente|Nach Zielzone, letzte Fahrten; die sparsamste zuerst|Po zoni dolaska, nedavne vožnje; najštedljivija prva|Per aankomstzone, recente ritten; zuinigste eerst
vg_settimana|Settimana|Week|Semaine|Semana|Woche|Tjedan|Week
h3_trend_mensile_kwh_100km|Consumo mese per mese|Consumption month by month|Consommation mois par mois|Consumo mes a mes|Verbrauch Monat für Monat|Potrošnja po mjesecima|Verbruik per maand
h3_prezzo_medio_kwh|Prezzo medio per kWh|Average price per kWh|Prix moyen par kWh|Precio medio por kWh|Durchschnittspreis je kWh|Prosječna cijena po kWh|Gemiddelde prijs per kWh
vg_stat_nuovo|Ancora nessun viaggio né ricarica: i numeri partono da zero e si riempiono da soli|No trips or charges yet: the figures start at zero and fill in by themselves|Pas encore de trajet ni de recharge : les chiffres partent de zéro et se remplissent tout seuls|Todavía no hay viajes ni recargas: las cifras parten de cero y se rellenan solas|Noch keine Fahrten oder Ladungen: Die Zahlen beginnen bei null und füllen sich von selbst|Još nema vožnji ni punjenja: brojke kreću od nule i pune se same|Nog geen ritten of laadbeurten: de cijfers beginnen op nul en vullen zich vanzelf
vg_stag_vuoto|Ancora nessun viaggio: la media compare stagione per stagione|No trips yet: the average appears season by season|Aucun trajet pour l’instant : la moyenne apparaît saison par saison|Todavía no hay viajes: la media aparece estación por estación|Noch keine Fahrten: Der Durchschnitt erscheint Jahreszeit für Jahreszeit|Još nema vožnji: prosjek se pojavljuje po godišnjim dobima|Nog geen ritten: het gemiddelde verschijnt per seizoen
vg_prezzo_d|Quanto hai pagato in media ogni kWh ricaricato|What you paid on average for each kWh charged|Prix moyen payé pour chaque kWh rechargé|Lo que has pagado de media por cada kWh cargado|Durchschnittlicher Preis je geladener kWh|Prosječna cijena svakog napunjenog kWh|Gemiddelde prijs per geladen kWh
vg_autonomia_d|Reale: capacità della batteria divisa per il consumo medio di tutti i viaggi. Dichiarata: ciclo di prova WLTP del costruttore.|Real: battery capacity divided by the average consumption of all trips. Declared: the maker's WLTP test cycle.|Réelle : capacité de la batterie divisée par la consommation moyenne de tous les trajets. Annoncée : cycle d'essai WLTP du constructeur.|Real: capacidad de la batería dividida por el consumo medio de todos los viajes. Declarada: ciclo de prueba WLTP del fabricante.|Real: Akkukapazität geteilt durch den Durchschnittsverbrauch aller Fahrten. Angegeben: WLTP-Prüfzyklus des Herstellers.|Stvarni: kapacitet baterije podijeljen s prosječnom potrošnjom svih vožnji. Deklarirani: WLTP ispitni ciklus proizvođača.|Werkelijk: accucapaciteit gedeeld door het gemiddelde verbruik van alle ritten. Opgegeven: WLTP-testcyclus van de fabrikant.
vg_co2_d|CO2 che un'auto a benzina o diesel avrebbe emesso sugli stessi km, meno quella dell'elettricità di rete|CO2 a petrol or diesel car would have emitted over the same distance, minus that of grid electricity|CO2 qu'une voiture essence ou diesel aurait émis sur la même distance, moins celui de l'électricité du réseau|CO2 que un coche de gasolina o diésel habría emitido en la misma distancia, menos el de la electricidad de la red|CO2, das ein Benziner oder Diesel auf derselben Strecke ausgestoßen hätte, abzüglich des Netzstroms|CO2 koji bi benzinski ili dizelski auto ispustio na istoj udaljenosti, umanjen za CO2 struje iz mreže|CO2 die een benzine- of dieselauto over dezelfde afstand had uitgestoten, min die van netstroom
vg_assi|Consumo ({u}) rispetto alla temperatura esterna|Consumption ({u}) by outside temperature|Consommation ({u}) selon la température extérieure|Consumo ({u}) según la temperatura exterior|Verbrauch ({u}) nach Außentemperatur|Potrošnja ({u}) prema vanjskoj temperaturi|Verbruik ({u}) naar buitentemperatuur
vg_un_viaggio|un viaggio|one trip|un trajet|un viaje|eine Fahrt|jedna vožnja|één rit
vg_media_fascia|media per fascia|band average|moyenne par plage|media por franja|Mittel je Bereich|prosjek raspona|gemiddelde per klasse
vg_tendenza|tendenza|trend|tendance|tendencia|Trend|trend|trend
vg_tocca|Tocca un punto per leggere il viaggio|Tap a dot to read the trip|Touchez un point pour lire le trajet|Toca un punto para ver el viaje|Auf einen Punkt tippen, um die Fahrt zu lesen|Dodirnite točku za podatke o vožnji|Tik op een punt om de rit te lezen
vg_scatter_sommario|{n} viaggi. Consumo medio per fascia di temperatura ({u}): {fasce}|{n} trips. Average consumption by temperature band ({u}): {fasce}|{n} trajets. Consommation moyenne par plage de température ({u}) : {fasce}|{n} viajes. Consumo medio por franja de temperatura ({u}): {fasce}|{n} Fahrten. Durchschnittsverbrauch je Temperaturbereich ({u}): {fasce}|{n} vožnji. Prosječna potrošnja po rasponu temperature ({u}): {fasce}|{n} ritten. Gemiddeld verbruik per temperatuurklasse ({u}): {fasce}
vg_ultimi_n|In tabella gli ultimi {n} viaggi su {tot}|The table shows the latest {n} of {tot} trips|Le tableau montre les {n} derniers trajets sur {tot}|La tabla muestra los últimos {n} viajes de {tot}|Die Tabelle zeigt die letzten {n} von {tot} Fahrten|Tablica prikazuje zadnjih {n} od {tot} vožnji|De tabel toont de laatste {n} van {tot} ritten
vg_orari_sommario|Partenze per ora del giorno. Le più frequenti: {testo}|Departures by hour of day. Most frequent: {testo}|Départs par heure de la journée. Les plus fréquents : {testo}|Salidas por hora del día. Las más frecuentes: {testo}|Abfahrten je Tagesstunde. Am häufigsten: {testo}|Polasci po satu u danu. Najčešći: {testo}|Vertrekken per uur van de dag. Het vaakst: {testo}
vg_ora_partenza|Ora di partenza|Departure hour|Heure de départ|Hora de salida|Abfahrtsstunde|Sat polaska|Vertrekuur
costi_indice|Vai a una sezione|Jump to a section|Aller à une section|Ir a una sección|Zu einem Abschnitt|Idi na odjeljak|Ga naar een onderdeel
costi_s_prezzi|Prezzi e zone|Prices and zones|Prix et zones|Precios y zonas|Preise und Zonen|Cijene i zone|Prijzen en zones
costi_s_dati|Dati e backup|Data and backup|Données et sauvegarde|Datos y copia|Daten und Sicherung|Podaci i kopija|Gegevens en back-up
costi_s_azzera|Azzeramenti|Resets|Remises à zéro|Puestas a cero|Zurücksetzen|Resetiranje|Op nul zetten
costi_campi_subito|Ogni valore si salva appena esci dal campo|Each value is saved as soon as you leave the field|Chaque valeur est enregistrée dès que vous quittez le champ|Cada valor se guarda al salir del campo|Jeder Wert wird beim Verlassen des Felds gespeichert|Svaka se vrijednost sprema čim napustite polje|Elke waarde wordt opgeslagen zodra je het veld verlaat
costi_zona|Zona|Zone|Zone|Zona|Zone|Zona|Zone
costi_zona_prezzo|Prezzo (€/kWh)|Price (€/kWh)|Prix (€/kWh)|Precio (€/kWh)|Preis (€/kWh)|Cijena (€/kWh)|Prijs (€/kWh)
costi_zona_nessuna|Nessuna|None|Aucune|Ninguna|Keine|Nijedna|Geen
costi_piu_zona|Aggiungi zona|Add zone|Ajouter une zone|Añadir zona|Zone hinzufügen|Dodaj zonu|Zone toevoegen
costi_zone_vuoto|In Home Assistant c'è solo la zona Casa. Crea altre zone in Impostazioni → Zone per dare a ciascuna il suo prezzo.|Home Assistant only has the Home zone. Create more zones in Settings → Zones to give each its own price.|Home Assistant n'a que la zone Maison. Créez d'autres zones dans Paramètres → Zones pour leur donner un prix.|Home Assistant solo tiene la zona Casa. Crea más zonas en Ajustes → Zonas para darles un precio.|In Home Assistant gibt es nur die Zone Zuhause. Lege unter Einstellungen → Zonen weitere an, um ihnen Preise zu geben.|Home Assistant ima samo zonu Dom. Napravite više zona u Postavke → Zone i svakoj dajte cijenu.|Home Assistant heeft alleen de zone Thuis. Maak meer zones bij Instellingen → Zones om elk een prijs te geven.
costi_lingua_auto|Automatica|Automatic|Automatique|Automática|Automatisch|Automatski|Automatisch
costi_lingua_nota|Automatica segue la lingua di Home Assistant|Automatic follows the Home Assistant language|Automatique suit la langue de Home Assistant|Automática sigue el idioma de Home Assistant|Automatisch folgt der Sprache von Home Assistant|Automatski prati jezik Home Assistanta|Automatisch volgt de taal van Home Assistant
costi_s_aspetto|Aspetto e lingua|Appearance and language|Apparence et langue|Aspecto e idioma|Darstellung und Sprache|Izgled i jezik|Uiterlijk en taal
costi_unita|Unità e visualizzazione|Units and display|Unités et affichage|Unidades y visualización|Einheiten und Anzeige|Jedinice i prikaz|Eenheden en weergave
costi_u_dist|Unità di distanza|Distance unit|Unité de distance|Unidad de distancia|Entfernungseinheit|Jedinica udaljenosti|Afstandseenheid
costi_u_valuta|Valuta|Currency|Devise|Moneda|Währung|Novčana jedinica|Munteenheid
costi_u_cambio|Cambio da euro a sterline|Euro to pound rate|Taux euro vers livre|Cambio de euro a libra|Kurs Euro in Pfund|Tečaj eura u funtu|Koers euro naar pond
costi_u_dec|Separatore decimale|Decimal separator|Séparateur décimal|Separador decimal|Dezimaltrennzeichen|Decimalni separator|Decimaalteken
costi_dec_lingua|Secondo la lingua|Follow the language|Selon la langue|Según el idioma|Nach Sprache|Prema jeziku|Volgens de taal
costi_dec_virgola|Virgola (1.234,56)|Comma (1.234,56)|Virgule (1.234,56)|Coma (1.234,56)|Komma (1.234,56)|Zarez (1.234,56)|Komma (1.234,56)
costi_dec_punto|Punto (1,234.56)|Dot (1,234.56)|Point (1,234.56)|Punto (1,234.56)|Punkt (1,234.56)|Točka (1,234.56)|Punt (1,234.56)
costi_solo_vista|Cambiano solo ciò che vedi nel pannello: sensori e storico restano in km ed euro|They only change what you see in the panel: sensors and history stay in km and euros|Seul l'affichage du panneau change : capteurs et historique restent en km et en euros|Solo cambia lo que ves en el panel: sensores e historial siguen en km y euros|Ändert nur die Anzeige im Panel: Sensoren und Verlauf bleiben in km und Euro|Mijenja samo prikaz na ploči: senzori i povijest ostaju u km i eurima|Dit verandert alleen wat je in het paneel ziet: sensoren en geschiedenis blijven in km en euro
costi_modo|Scuro o chiaro|Dark or light|Sombre ou clair|Oscuro o claro|Dunkel oder hell|Tamno ili svijetlo|Donker of licht
costi_testi|Testi delle notifiche|Notification texts|Textes des notifications|Textos de las notificaciones|Texte der Mitteilungen|Tekstovi obavijesti|Teksten van meldingen
costi_csv_t|Viaggi e ricariche in CSV|Trips and charges as CSV|Trajets et recharges en CSV|Viajes y recargas en CSV|Fahrten und Ladungen als CSV|Vožnje i punjenja u CSV-u|Ritten en laadbeurten als CSV
costi_csv_d|Due file per foglio di calcolo, uno dei viaggi e uno delle ricariche, salvati su Home Assistant in config/renault_ev_center_export|Two spreadsheet files, one of trips and one of charges, saved on Home Assistant in config/renault_ev_center_export|Deux fichiers pour tableur, un des trajets et un des recharges, enregistrés sur Home Assistant dans config/renault_ev_center_export|Dos archivos para hoja de cálculo, uno de viajes y otro de recargas, guardados en Home Assistant en config/renault_ev_center_export|Zwei Tabellendateien, eine mit Fahrten und eine mit Ladungen, gespeichert auf Home Assistant in config/renault_ev_center_export|Dvije datoteke za proračunsku tablicu, jedna s vožnjama i jedna s punjenjima, spremljene na Home Assistant u config/renault_ev_center_export|Twee spreadsheetbestanden, een met ritten en een met laadbeurten, opgeslagen op Home Assistant in config/renault_ev_center_export
costi_backup_t|Copia completa dei dati|Full copy of your data|Copie complète des données|Copia completa de los datos|Vollständige Datenkopie|Potpuna kopija podataka|Volledige kopie van de gegevens
costi_reset_km|Contatori dei km|Distance counters|Compteurs de km|Contadores de km|Kilometerzähler|Brojači kilometara|Kilometertellers
costi_reset_energia|Contatori di energia|Energy counters|Compteurs d'énergie|Contadores de energía|Energiezähler|Brojači energije|Energietellers
costi_reset_costi|Contatori dei costi|Cost counters|Compteurs de coûts|Contadores de costes|Kostenzähler|Brojači troškova|Kostentellers
costi_g_nessuna|Ancora nessuna misura|No measurement yet|Aucune mesure pour l'instant|Aún sin medida|Noch keine Messung|Još nema mjerenja|Nog geen meting
costi_partenza|100% è il valore di partenza: scrivi qui sotto quello misurato in officina, oppure aspetta una ricarica a casa di almeno il 15%|100% is the starting value: enter the workshop figure below, or wait for a home charge of at least 15%|100 % est la valeur de départ : saisissez ci-dessous celle de l'atelier, ou attendez une recharge à domicile d'au moins 15 %|El 100 % es el valor inicial: escribe abajo el del taller o espera una recarga en casa de al menos un 15 %|100 % ist der Startwert: Trage unten den Werkstattwert ein oder warte auf eine Ladung zu Hause von mindestens 15 %|100 % je početna vrijednost: upišite ispod onu iz servisa ili pričekajte punjenje kod kuće od barem 15 %|100% is de beginwaarde: vul hieronder die van de werkplaats in, of wacht op een thuislaadbeurt van minstens 15%
costi_energia_vuoto|Compare dopo la prima ricarica a casa misurata dalla wallbox|It appears after the first home charge measured by the wallbox|Apparaît après la première recharge à domicile mesurée par la wallbox|Aparece tras la primera recarga en casa medida por el wallbox|Erscheint nach der ersten von der Wallbox gemessenen Ladung zu Hause|Pojavljuje se nakon prvog punjenja kod kuće koje izmjeri wallbox|Verschijnt na de eerste door de wallbox gemeten thuislaadbeurt
costi_valori|Valori|Values|Valeurs|Valores|Werte|Vrijednosti|Waarden
costi_soh_frase_uff|della capacità da nuova: SOH ufficiale, misurato in officina|of the capacity when new: official SoH, measured at a workshop|de la capacité d'origine : SoH officiel, mesuré en atelier|de la capacidad de origen: SoH oficial, medido en el taller|der Neukapazität: offizieller SoH, in der Werkstatt gemessen|izvornog kapaciteta: službeni SoH, izmjeren u servisu|van de nieuwe capaciteit: officiële SoH, gemeten in de werkplaats
costi_soh_frase_stima|della capacità da nuova: SOH stimato dalle ricariche|of the capacity when new: estimated SoH, worked out from charges|de la capacité d'origine : SoH estimé d'après les recharges|de la capacidad de origen: SoH estimado a partir de las recargas|der Neukapazität: geschätzter SoH, aus den Ladungen berechnet|izvornog kapaciteta: procijenjeni SoH iz punjenja|van de nieuwe capaciteit: geschatte SoH, berekend uit de laadbeurten
costi_soh_uff_campo|SOH ufficiale (%)|Official SoH (%)|SoH officiel (%)|SoH oficial (%)|Offizieller SoH (%)|Službeni SoH (%)|Officiële SoH (%)
costi_soh_uff_nota|SOH (stato di salute) è la capacità rimasta rispetto al nuovo. Qui va il valore misurato in officina.|SoH (state of health) is the capacity left compared with new. Enter the value measured by the workshop.|Le SoH (état de santé) est la capacité restante par rapport au neuf. Saisissez la valeur mesurée en atelier.|El SoH (estado de salud) es la capacidad que queda respecto a nueva. Aquí va el valor medido en el taller.|SoH (Zustand) ist die verbliebene Kapazität im Vergleich zu neu. Hier steht der in der Werkstatt gemessene Wert.|SOH (stanje zdravlja) je preostali kapacitet u odnosu na novu. Ovdje ide vrijednost iz servisa.|SoH (gezondheid) is de resterende capaciteit ten opzichte van nieuw. Vul hier de waarde van de werkplaats in.
costi_soh_stimato|SOH stimato|Estimated SoH|SoH estimé|SoH estimado|Geschätzter SoH|Procijenjeni SoH|Geschatte SoH
costi_cap_nom|Capacità nominale|Nominal capacity|Capacité nominale|Capacidad nominal|Nennkapazität|Nazivni kapacitet|Nominale capaciteit
costi_autonomia|Autonomia reale e dichiarata|Real and declared range|Autonomie réelle et annoncée|Autonomía real y declarada|Echte und angegebene Reichweite|Stvarni i deklarirani doseg|Werkelijke en opgegeven actieradius
costi_fermo|Consumo da fermo|Loss while parked|Consommation à l'arrêt|Consumo en parado|Standverlust|Potrošnja u mirovanju|Verbruik bij stilstand
costi_senza_wb|Servono le misure della wallbox: senza, il pannello non vede quanta energia va persa in ricarica|Wallbox measurements are needed: without them the panel cannot see how much energy is lost while charging|Les mesures de la wallbox sont nécessaires : sans elles, les pertes de recharge sont invisibles|Hacen falta las medidas del wallbox: sin ellas no se ve cuánta energía se pierde al cargar|Dafür sind Wallbox-Messwerte nötig: Ohne sie sind die Ladeverluste nicht sichtbar|Potrebna su mjerenja wallboxa: bez njih se ne vide gubici pri punjenju|Hiervoor zijn metingen van de wallbox nodig: zonder die zijn de laadverliezen niet zichtbaar
costi_ultima|Riguarda l'ultima ricarica|This is about the last charge|Concerne la dernière recharge|Se refiere a la última recarga|Betrifft die letzte Ladung|Odnosi se na zadnje punjenje|Dit gaat over de laatste laadbeurt
costi_ses_nota|Le ricariche a casa misurate dalla wallbox, dalla più recente|Home charges measured by the wallbox, newest first|Les recharges à domicile mesurées par la wallbox, les plus récentes d'abord|Recargas en casa medidas por el wallbox, las más recientes primero|Von der Wallbox gemessene Ladungen zu Hause, neueste zuerst|Punjenja kod kuće koja je izmjerio wallbox, najnovija prva|Thuislaadbeurten gemeten door de wallbox, nieuwste eerst
costi_h_delta|Carica aggiunta|Charge added|Charge ajoutée|Carga añadida|Zugeladen|Dodano punjenje|Bijgeladen
costi_h_rete|Erogata|Delivered|Délivrée|Suministrada|Abgegeben|Isporučeno|Geleverd
lbl_dalla_rete_ac|Erogata (AC)|Delivered (AC)|Délivrée (AC)|Suministrada (AC)|Abgegeben (AC)|Isporučeno (AC)|Geleverd (AC)
costi_h_batt|In batteria|Into the battery|Dans la batterie|A la batería|In die Batterie|U bateriju|In de batterij
costi_ses_vuoto|Nessuna ricarica analizzata: compaiono dopo la prima ricarica a casa misurata dalla wallbox|No charge analysed yet: they appear after the first home charge measured by the wallbox|Aucune recharge analysée : elles apparaissent après la première recharge à domicile mesurée par la wallbox|Aún no hay recargas analizadas: aparecen tras la primera recarga en casa medida por el wallbox|Noch keine Ladung ausgewertet: Sie erscheinen nach der ersten von der Wallbox gemessenen Ladung zu Hause|Još nema analiziranih punjenja: pojavljuju se nakon prvog punjenja kod kuće koje izmjeri wallbox|Nog geen laadbeurt geanalyseerd: ze verschijnen na de eerste door de wallbox gemeten thuislaadbeurt
costi_ses_altre|Altre ricariche: {n}|More charges: {n}|Autres recharges : {n}|Más recargas: {n}|Weitere Ladungen: {n}|Ostala punjenja: {n}|Meer laadbeurten: {n}
costi_soh_vuoto|Nessun dato sulla salute: scrivi qui sotto il SOH misurato in officina, oppure fai una ricarica a casa di almeno il 15%|No health data: enter below the SoH measured by the workshop, or charge at home by at least 15%|Aucune donnée : saisissez ci-dessous le SoH mesuré en atelier, ou rechargez à domicile d'au moins 15 %|Sin datos: escribe abajo el SoH medido en el taller o carga en casa al menos un 15 %|Keine Daten: Trage unten den in der Werkstatt gemessenen SoH ein oder lade zu Hause mindestens 15 %|Nema podataka: upišite ispod SoH iz servisa ili napunite kod kuće barem 15 %|Geen gegevens: vul hieronder de SoH van de werkplaats in, of laad thuis minstens 15% bij
costi_g_nuova|Come nuova|As good as new|Comme neuve|Como nueva|Wie neu|Kao nova|Zo goed als nieuw
costi_g_buona|In buona salute|In good health|En bonne santé|En buen estado|Gut in Form|U dobrom stanju|In goede conditie
costi_g_usura|Usura normale|Normal wear|Usure normale|Desgaste normal|Normaler Verschleiß|Uobičajeno trošenje|Normale slijtage
costi_g_marcata|Usura marcata|Noticeable wear|Usure marquée|Desgaste notable|Deutlicher Verschleiß|Izraženo trošenje|Duidelijke slijtage
costi_g_controllo|Da far controllare|Worth a check|À faire contrôler|Conviene revisarla|Überprüfen lassen|Trebalo bi provjeriti|Laat controleren
costi_uff_non_impostato|SOH ufficiale non ancora impostato: la stima viene dalle ricariche a casa|Official SoH not set yet: the estimate comes from home charges|SoH officiel non renseigné : l'estimation vient des recharges à domicile|SoH oficial sin indicar: la estimación sale de las recargas en casa|Offizieller SoH noch nicht eingetragen: Die Schätzung stammt aus den Ladungen zu Hause|Službeni SoH još nije upisan: procjena dolazi iz punjenja kod kuće|Officiële SoH nog niet ingevuld: de schatting komt uit thuislaadbeurten
costi_dice_stima|La stima dalle ricariche a casa dice {v}|The estimate from home charges says {v}|L'estimation d'après les recharges à domicile donne {v}|La estimación a partir de las recargas en casa da {v}|Die Schätzung aus den Ladungen zu Hause ergibt {v}|Procjena iz punjenja kod kuće kaže {v}|De schatting uit thuislaadbeurten geeft {v}
costi_stima_senza_wb|La stima automatica richiede una wallbox|The automatic estimate needs a wallbox|L'estimation automatique nécessite une wallbox|La estimación automática requiere un wallbox|Für die automatische Schätzung ist eine Wallbox nötig|Za automatsku procjenu potreban je wallbox|Voor de automatische schatting is een wallbox nodig
costi_stima_manca|Stima non ancora disponibile: serve una ricarica a casa di almeno il 15%|No estimate yet: it needs a home charge of at least 15%|Pas encore d'estimation : il faut une recharge à domicile d'au moins 15 %|Aún sin estimación: hace falta una recarga en casa de al menos un 15 %|Noch keine Schätzung: Dafür ist eine Ladung zu Hause von mindestens 15 % nötig|Procjene još nema: potrebno je punjenje kod kuće od barem 15 %|Nog geen schatting: daarvoor is een thuislaadbeurt van minstens 15% nodig
costi_cap_oggi|Capacità oggi|Capacity today|Capacité actuelle|Capacidad actual|Kapazität heute|Kapacitet danas|Capaciteit nu
costi_di|{a} di {b}|{a} of {b}|{a} sur {b}|{a} de {b}|{a} von {b}|{a} od {b}|{a} van {b}
costi_persi|Persi {kwh} ({pct}) rispetto al nuovo|{kwh} ({pct}) lost compared with new|{kwh} ({pct}) perdus par rapport au neuf|Perdidos {kwh} ({pct}) respecto a nueva|{kwh} ({pct}) weniger als im Neuzustand|Izgubljeno {kwh} ({pct}) u odnosu na novu|{kwh} ({pct}) verloren ten opzichte van nieuw
costi_persi_km|Persi {kwh} ({pct}) rispetto al nuovo, dopo {km}|{kwh} ({pct}) lost compared with new, after {km}|{kwh} ({pct}) perdus par rapport au neuf, après {km}|Perdidos {kwh} ({pct}) respecto a nueva, tras {km}|{kwh} ({pct}) weniger als im Neuzustand, nach {km}|Izgubljeno {kwh} ({pct}) u odnosu na novu, nakon {km}|{kwh} ({pct}) verloren ten opzichte van nieuw, na {km}
costi_nessuna_perdita|Nessuna perdita misurata rispetto al nuovo|No loss measured compared with new|Aucune perte mesurée par rapport au neuf|No se mide pérdida respecto a nueva|Kein Verlust gegenüber dem Neuzustand gemessen|Nije izmjeren gubitak u odnosu na novu|Geen verlies gemeten ten opzichte van nieuw
costi_uff|Ufficiale|Official|Officiel|Oficial|Offiziell|Službeni|Officieel
costi_stima|Stimata|Estimated|Estimé|Estimado|Geschätzt|Procijenjeni|Geschat
costi_autonomia_vuoto|Servono viaggi registrati per calcolare l'autonomia reale|Recorded trips are needed to work out the real range|Il faut des trajets enregistrés pour calculer l'autonomie réelle|Hacen falta viajes registrados para calcular la autonomía real|Für die echte Reichweite sind erfasste Fahrten nötig|Za stvarni doseg potrebne su zabilježene vožnje|Voor de werkelijke actieradius zijn geregistreerde ritten nodig
costi_reale|Reale, media dei tuoi viaggi|Real, average of your trips|Réelle, moyenne de vos trajets|Real, media de tus viajes|Echt, Mittel deiner Fahrten|Stvarni, prosjek vaših vožnji|Werkelijk, gemiddelde van je ritten
costi_wltp|Dichiarata WLTP|Declared (WLTP)|Annoncée WLTP|Declarada WLTP|Angegeben nach WLTP|Deklarirani (WLTP)|Opgegeven (WLTP)
costi_wltp_nota|Dato del costruttore a batteria piena|Manufacturer figure with a full battery|Donnée constructeur, batterie pleine|Dato del fabricante con batería llena|Herstellerangabe bei voller Batterie|Podatak proizvođača s punom baterijom|Fabrieksopgave bij een volle batterij
costi_auto_dice|Indicata dall'auto|Shown by the car|Affichée par la voiture|Indicada por el coche|Vom Auto angezeigt|Prikazuje automobil|Door de auto aangegeven
costi_auto_nota|L'autonomia residua che l'auto mostra adesso|The remaining range the car shows now|L'autonomie restante affichée maintenant|La autonomía restante que muestra ahora|Die aktuell angezeigte Restreichweite|Preostali doseg koji auto sada prikazuje|De resterende actieradius die de auto nu toont
costi_oggi|Oggi|Today|Aujourd'hui|Hoy|Heute|Danas|Vandaag
costi_ieri|Ieri|Yesterday|Hier|Ayer|Gestern|Jučer|Gisteren
costi_sette|Ultimi 7 giorni|Last 7 days|7 derniers jours|Últimos 7 días|Letzte 7 Tage|Zadnjih 7 dana|Laatste 7 dagen
costi_mese|Questo mese|This month|Ce mois-ci|Este mes|Diesen Monat|Ovaj mjesec|Deze maand
costi_fermo_graf|Consumo da fermo, ultimi 7 giorni|Loss while parked, last 7 days|Consommation à l'arrêt, 7 derniers jours|Consumo en parado, últimos 7 días|Standverlust der letzten 7 Tage|Potrošnja u mirovanju, zadnjih 7 dana|Verbruik bij stilstand, laatste 7 dagen
costi_fermo_vuoto|Nessuna perdita da fermo misurata finora: compare dopo qualche giorno di soste|No loss while parked measured so far: it appears after a few days of parking|Aucune perte à l'arrêt mesurée pour l'instant : elle apparaît après quelques jours de stationnement|Aún no se ha medido pérdida en parado: aparece tras unos días aparcado|Noch kein Standverlust gemessen: Er erscheint nach einigen Standtagen|Još nije izmjeren gubitak u mirovanju: pojavljuje se nakon nekoliko dana|Nog geen verlies bij stilstand gemeten: dat verschijnt na een paar dagen
costi_ses_ignoto|Il punto interrogativo segna le ricariche senza la misura della wallbox|A question mark means the wallbox did not measure that charge|Le point d'interrogation signale les recharges non mesurées par la wallbox|El signo de interrogación marca las recargas sin medida del wallbox|Ein Fragezeichen steht für Ladungen ohne Wallbox-Messung|Upitnik označava punjenja koja wallbox nije izmjerio|Een vraagteken betekent dat de wallbox die laadbeurt niet heeft gemeten
costi_gomme_nota|Scrivi i km dell'ultimo cambio: il pannello aggiunge l'intervallo impostato in Configura e ti dice a quanti km rifarlo|Enter the km of the last change: the panel adds the interval set in Configure and tells you at which km to do it again|Saisissez les km du dernier changement : le panneau ajoute l'intervalle réglé dans Configurer et indique à quel km le refaire|Escribe los km del último cambio: el panel suma el intervalo fijado en Configurar y te dice a cuántos km repetirlo|Trage die km beim letzten Wechsel ein: Das Panel addiert das unter Konfigurieren festgelegte Intervall und zeigt, bei welchem Stand wieder gewechselt wird|Upišite km zadnje zamjene: ploča dodaje razmak postavljen u Konfiguriraj i pokazuje na kojim kilometrima ponoviti|Vul de km van de laatste wissel in: het paneel telt het onder Configureren ingestelde interval erbij en toont bij welke stand je weer wisselt
costi_data_facolt|Scadenza a data (facoltativa)|Due date (optional)|Échéance à date (facultative)|Vencimiento por fecha (opcional)|Fällig am Datum (optional)|Rok po datumu (neobavezno)|Vervaldatum (optioneel)
costi_telefono|Telefono per le notifiche|Phone for notifications|Téléphone pour les notifications|Teléfono para las notificaciones|Telefon für Mitteilungen|Telefon za obavijesti|Telefoon voor meldingen
costi_fermo_nota|Batteria persa ogni giorno con l'auto ferma e spenta|Battery lost each day with the car parked and off|Batterie perdue chaque jour, voiture garée et éteinte|Batería perdida cada día con el coche aparcado y apagado|Täglich verlorene Ladung bei abgestelltem Auto|Baterija izgubljena svaki dan dok auto miruje ugašen|Batterij die per dag verloren gaat terwijl de auto uit staat
costi_tag_salvata|È la scadenza che hai salvato. Contando {int} dall'ultimo tagliando ({ult}) sarebbe a {km}.|This is the deadline you saved. Counting {int} from the last service ({ult}) it would be {km}.|C'est l'échéance que vous avez enregistrée. En comptant {int} depuis le dernier entretien ({ult}), ce serait {km}.|Es el vencimiento que has guardado. Contando {int} desde el último mantenimiento ({ult}) sería a {km}.|Das ist die gespeicherte Fälligkeit. Ab der letzten Wartung ({ult}) plus {int} wären es {km}.|To je rok koji ste spremili. Računajući {int} od zadnjeg servisa ({ult}) bio bi na {km}.|Dit is de termijn die je hebt opgeslagen. Gerekend {int} vanaf de laatste onderhoudsbeurt ({ult}) zou het {km} zijn.
costi_tag_stimata|Stima: {int} dopo l'ultimo tagliando ({ult}). Salva una scadenza a km per usare la tua.|Estimate: {int} after the last service ({ult}). Save a mileage deadline to use your own.|Estimation : {int} après le dernier entretien ({ult}). Enregistrez une échéance kilométrique pour utiliser la vôtre.|Estimación: {int} después del último mantenimiento ({ult}). Guarda un vencimiento por kilómetros para usar el tuyo.|Schätzung: {int} nach der letzten Wartung ({ult}). Speichere eine Kilometer-Fälligkeit, um deine eigene zu nutzen.|Procjena: {int} nakon zadnjeg servisa ({ult}). Spremite rok u kilometrima za vlastiti.|Schatting: {int} na de laatste onderhoudsbeurt ({ult}). Sla een kilometertermijn op om je eigen te gebruiken.
costi_tag_passo|Stima a intervalli di {int}. Salva una scadenza a km per usare la tua.|Estimate at intervals of {int}. Save a mileage deadline to use your own.|Estimation par intervalles de {int}. Enregistrez une échéance kilométrique pour utiliser la vôtre.|Estimación por intervalos de {int}. Guarda un vencimiento por kilómetros para usar el tuyo.|Schätzung im Abstand von {int}. Speichere eine Kilometer-Fälligkeit, um deine eigene zu nutzen.|Procjena u razmacima od {int}. Spremite rok u kilometrima za vlastiti.|Schatting met intervallen van {int}. Sla een kilometertermijn op om je eigen te gebruiken.
sc_per_km|a chilometri|by distance|au kilométrage|por kilómetros|nach Kilometern|po kilometrima|op kilometers
sc_per_data|a data|by date|à date fixe|por fecha|nach Datum|po datumu|op datum
costi_prossimo_tag|Prossimo tagliando|Next service|Prochain entretien|Próxima revisión|Nächste Inspektion|Sljedeći servis|Volgende beurt
costi_non_salvate|Modifiche non salvate|Unsaved changes|Modifications non enregistrées|Cambios sin guardar|Nicht gespeicherte Änderungen|Nespremljene promjene|Niet-opgeslagen wijzigingen
costi_data_ass|Data di scadenza|Expiry date|Date d'échéance|Fecha de vencimiento|Ablaufdatum|Datum isteka|Vervaldatum
costi_salva_data|Salva data|Save date|Enregistrer la date|Guardar fecha|Datum speichern|Spremi datum|Datum opslaan
costi_costo_annuo|Costo annuo (€)|Yearly cost (€)|Coût annuel (€)|Coste anual (€)|Jahreskosten (€)|Godišnji trošak (€)|Kosten per jaar (€)
costi_salva_subito|Si salva appena esci dal campo|Saved as soon as you leave the field|Enregistré dès que vous quittez le champ|Se guarda al salir del campo|Wird beim Verlassen des Felds gespeichert|Sprema se čim napustite polje|Wordt opgeslagen zodra je het veld verlaat
costi_distanza|Distanza|Distance|Distance|Distancia|Strecke|Udaljenost|Afstand
costi_costo|Costo|Cost|Coût|Coste|Kosten|Trošak|Kosten
costi_azioni|Azioni|Actions|Actions|Acciones|Aktionen|Radnje|Acties
costi_l_tipo|Tipo|Type|Type|Tipo|Art|Vrsta|Soort
costi_l_data|Data|Date|Date|Fecha|Datum|Datum|Datum
costi_l_km|Km|Km|Km|Km|Km|Km|Km
costi_l_costo|Costo (€)|Cost (€)|Coût (€)|Coste (€)|Kosten (€)|Trošak (€)|Kosten (€)
costi_data_vuota|Senza data vale oggi|Without a date it counts as today|Sans date, c'est aujourd'hui|Sin fecha cuenta como hoy|Ohne Datum gilt heute|Bez datuma vrijedi današnji|Zonder datum geldt vandaag
costi_neg|Km e costo non possono essere negativi|Km and cost cannot be negative|Les km et le coût ne peuvent pas être négatifs|Los km y el coste no pueden ser negativos|Km und Kosten dürfen nicht negativ sein|Km i trošak ne mogu biti negativni|Km en kosten kunnen niet negatief zijn
costi_reg|Registrato: {cosa}|Recorded: {cosa}|Enregistré : {cosa}|Registrado: {cosa}|Erfasst: {cosa}|Zabilježeno: {cosa}|Geregistreerd: {cosa}
costi_salvata_tag|Scadenza tagliando salvata|Service due date saved|Échéance d'entretien enregistrée|Vencimiento de revisión guardado|Inspektionstermin gespeichert|Rok servisa spremljen|Onderhoudstermijn opgeslagen
costi_salvata_gom|Scadenza gomme salvata|Tyre change due date saved|Échéance des pneus enregistrée|Vencimiento de neumáticos guardado|Reifenwechseltermin gespeichert|Rok zamjene guma spremljen|Termijn bandenwissel opgeslagen
costi_salvata_ass|Data assicurazione salvata|Insurance date saved|Date d'assurance enregistrée|Fecha del seguro guardada|Versicherungsdatum gespeichert|Datum osiguranja spremljen|Verzekeringsdatum opgeslagen
costi_nulla|Nessuna modifica da salvare|Nothing to save|Rien à enregistrer|No hay cambios que guardar|Nichts zu speichern|Nema promjena za spremanje|Niets om op te slaan
costi_dlg_canc_t|Cancellare la scadenza salvata?|Delete the saved due date?|Supprimer l'échéance enregistrée ?|¿Borrar el vencimiento guardado?|Gespeicherten Termin löschen?|Izbrisati spremljeni rok?|Opgeslagen termijn wissen?
costi_dlg_canc_d|Il campo è vuoto: salvando si cancella {cosa}.|The field is empty: saving deletes {cosa}.|Le champ est vide : l'enregistrement supprime {cosa}.|El campo está vacío: al guardar se borra {cosa}.|Das Feld ist leer: Beim Speichern wird {cosa} gelöscht.|Polje je prazno: spremanjem se briše {cosa}.|Het veld is leeg: opslaan wist {cosa}.
costi_dlg_canc_ass|Il campo è vuoto: salvando si cancella la data dell'assicurazione.|The field is empty: saving deletes the insurance date.|Le champ est vide : l'enregistrement supprime la date d'assurance.|El campo está vacío: al guardar se borra la fecha del seguro.|Das Feld ist leer: Beim Speichern wird das Versicherungsdatum gelöscht.|Polje je prazno: spremanjem se briše datum osiguranja.|Het veld is leeg: opslaan wist de verzekeringsdatum.
costi_dlg_canc_si|Salva e cancella|Save and delete|Enregistrer et supprimer|Guardar y borrar|Speichern und löschen|Spremi i izbriši|Opslaan en wissen
p11_graf_nome|Potenza della wallbox nelle ultime 48 ore|Wallbox power over the last 48 hours|Puissance de la wallbox sur les dernières 48 heures|Potencia del wallbox en las últimas 48 horas|Wallbox-Leistung in den letzten 48 Stunden|Snaga wallboxa u zadnjih 48 sati|Vermogen van de wallbox in de afgelopen 48 uur
p11_graf_ora|Potenza adesso: {p}.|Power now: {p}.|Puissance actuelle : {p}.|Potencia ahora: {p}.|Leistung jetzt: {p}.|Trenutna snaga: {p}.|Vermogen nu: {p}.
p11_graf_ora_no|Potenza di adesso non comunicata.|Current power not reported.|Puissance actuelle non communiquée.|Potencia actual no comunicada.|Aktuelle Leistung nicht gemeldet.|Trenutna snaga nije dostupna.|Huidig vermogen niet gemeld.
p11_graf_48|Ricariche dalla wallbox di casa nelle ultime 48 ore: {n}, per {kwh} kWh.|Charges from the home wallbox in the last 48 hours: {n}, {kwh} kWh in total.|Recharges sur la wallbox de la maison des dernières 48 heures : {n}, soit {kwh} kWh.|Recargas en el wallbox de casa en las últimas 48 horas: {n}, {kwh} kWh en total.|Ladungen an der Wallbox zu Hause in den letzten 48 Stunden: {n}, insgesamt {kwh} kWh.|Punjenja na kućnom wallboxu u zadnjih 48 sati: {n}, ukupno {kwh} kWh.|Laadbeurten via de wallbox thuis in de afgelopen 48 uur: {n}, samen {kwh} kWh.
p11_graf_48_no|Nessuna ricarica dalla wallbox di casa nelle ultime 48 ore.|No charge from the home wallbox in the last 48 hours.|Aucune recharge sur la wallbox de la maison dans les dernières 48 heures.|Ninguna recarga en el wallbox de casa en las últimas 48 horas.|Keine Ladung an der Wallbox zu Hause in den letzten 48 Stunden.|Nema punjenja na kućnom wallboxu u zadnjih 48 sati.|Geen laadbeurt via de wallbox thuis in de afgelopen 48 uur.
sc_n_assicurazione|Assicurazione|Insurance|Assurance|Seguro|Versicherung|Osiguranje|Verzekering
sc_n_bollo|Bollo|Road tax|Taxe auto|Impuesto|Kfz-Steuer|Cestarina|Wegenbelasting
sc_n_revisione|Revisione|Inspection|Contrôle technique|Revisión|HU|Tehnički pregled|APK
sc_n_tagliando|Tagliando|Service|Entretien|Mantenimiento|Wartung|Servis|Onderhoud
sc_n_gomme|Cambio gomme|Tyre change|Changement de pneus|Cambio de neumáticos|Reifenwechsel|Zamjena guma|Bandenwissel
sc_n_consegna|Tagliando annuale (consegna)|Yearly service (delivery)|Entretien annuel (livraison)|Mantenimiento anual (entrega)|Jahresservice (Übergabe)|Godišnji servis (isporuka)|Jaarlijks onderhoud (aflevering)
costi_sc_scadute|Scadute: {n}|Overdue: {n}|En retard : {n}|Vencidas: {n}|Überfällig: {n}|Isteklo: {n}|Te laat: {n}
costi_sc_arrivo|In arrivo: {n}|Coming up: {n}|Bientôt : {n}|Próximas: {n}|Bald fällig: {n}|Uskoro: {n}|Binnenkort: {n}
costi_sc_ok|Tutto in regola|Everything is in order|Tout est en ordre|Todo en regla|Alles in Ordnung|Sve je u redu|Alles is in orde
costi_sc_prima|Più urgente: {nome}, {quando}|Most urgent: {nome}, {quando}|Le plus urgent : {nome}, {quando}|Lo más urgente: {nome}, {quando}|Am dringendsten: {nome}, {quando}|Najhitnije: {nome}, {quando}|Meest dringend: {nome}, {quando}
costi_sc_prossima|La prossima: {nome}, {quando}|Next up: {nome}, {quando}|La prochaine : {nome}, {quando}|La siguiente: {nome}, {quando}|Als Nächstes: {nome}, {quando}|Sljedeće: {nome}, {quando}|De volgende: {nome}, {quando}
costi_sc_vuoto|Nessuna scadenza impostata. Scrivi qui sotto tagliando, cambio gomme e assicurazione; bollo e revisione si impostano in Configura → Avanzate.|No due dates set. Enter service, tyre change and insurance below; road tax and inspection are set in Configure → Advanced.|Aucune échéance. Saisissez ci-dessous entretien, pneus et assurance ; taxe et contrôle technique se règlent dans Configurer → Avancé.|No hay vencimientos. Escribe abajo revisión, neumáticos y seguro; impuesto e ITV se configuran en Configurar → Avanzado.|Keine Termine eingetragen. Inspektion, Reifenwechsel und Versicherung unten eintragen; Steuer und HU unter Konfigurieren → Erweitert.|Nema rokova. Servis, gume i osiguranje upišite ispod; porez i tehnički pregled postavljaju se u Konfiguriraj → Napredno.|Geen termijnen ingesteld. Vul onderhoud, banden en verzekering hieronder in; belasting en keuring stel je in via Configureren → Geavanceerd.
costi_sc_oltre|oltre un anno|more than a year away|dans plus d'un an|a más de un año|in über einem Jahr|za više od godinu dana|over meer dan een jaar
costi_sc_senza_data|data non impostata|no date set|date non renseignée|sin fecha|kein Datum eingetragen|datum nije postavljen|geen datum ingesteld
costi_sc_nota_km|Le scadenze a km sono collocate sulla linea stimando quanto guidi di solito|Distance-based due dates are placed on the line by estimating how much you usually drive|Les échéances au kilométrage sont placées selon votre usage habituel|Los vencimientos por km se sitúan según lo que sueles conducir|Kilometertermine werden nach deiner üblichen Fahrleistung eingeordnet|Rokovi po kilometrima smješteni su prema tome koliko inače vozite|Termijnen op kilometers zijn geplaatst op basis van hoeveel je gewoonlijk rijdt
costi_a_km|a {km}|at {km}|à {km}|a los {km}|bei {km}|na {km}|bij {km}
costi_mancano|mancano {km}|{km} to go|encore {km}|faltan {km}|noch {km}|još {km}|nog {km}
costi_int_vuoto|Nessun intervento registrato. Aggiungine uno con il modulo: la spesa entra nel confronto dei Risparmi.|No work recorded yet. Add one with the form: its cost counts in the Savings comparison.|Aucune intervention. Ajoutez-en une avec le formulaire : son coût entre dans la comparaison des Économies.|Aún no hay intervenciones. Añade una con el formulario: su coste cuenta en la comparación de Ahorros.|Noch keine Einträge. Füge einen über das Formular hinzu: Die Kosten zählen im Sparvergleich.|Još nema zahvata. Dodajte ga obrascem: trošak ulazi u usporedbu uštede.|Nog geen beurten. Voeg er een toe met het formulier: de kosten tellen mee in de besparingsvergelijking.
costi_vai_p7|Confronto completo in Risparmi|Full comparison in Savings|Comparaison complète dans Économies|Comparación completa en Ahorros|Ganzer Vergleich unter Ersparnis|Cijela usporedba u Uštedi|Volledige vergelijking bij Besparing
costi_confronto_off|Per sapere quanto risparmi rispetto a un'auto termica, attiva il confronto in Configura → Confronto carburante|To see how much you save compared with a fuel car, turn the comparison on in Configure → Fuel comparison|Pour savoir combien vous économisez par rapport à une voiture thermique, activez la comparaison dans Configurer → Comparaison carburant|Para saber cuánto ahorras frente a un coche de combustión, activa la comparación en Configurar → Comparación de carburante|Um zu sehen, wie viel du gegenüber einem Verbrenner sparst, aktiviere den Vergleich unter Konfigurieren → Kraftstoffvergleich|Za uštedu u odnosu na auto na gorivo uključite usporedbu u Konfiguriraj → Usporedba goriva|Zet de vergelijking aan via Configureren → Brandstofvergelijking om te zien hoeveel je bespaart ten opzichte van een brandstofauto
costi_risparmiati|risparmiati rispetto a un'auto termica|saved compared with a fuel car|économisés par rapport à une voiture thermique|ahorrados frente a un coche de combustión|gespart gegenüber einem Verbrenner|ušteđeno u odnosu na auto na gorivo|bespaard ten opzichte van een brandstofauto
costi_in_piu|spesi in più rispetto a un'auto termica|spent more than with a fuel car|dépensés en plus par rapport à une voiture thermique|gastados de más frente a un coche de combustión|mehr ausgegeben als mit einem Verbrenner|potrošeno više nego s autom na gorivo|meer uitgegeven dan met een brandstofauto
costi_perimetro|Su {km} dall'attivazione, contando {voci}|Over {km} since activation, counting {voci}|Sur {km} depuis l'activation, en comptant {voci}|En {km} desde la activación, contando {voci}|Auf {km} seit der Aktivierung, gezählt: {voci}|Na {km} od aktivacije, uračunato: {voci}|Over {km} sinds activering, geteld: {voci}
costi_perimetro_zero|Ancora nessun km dall'attivazione: per ora conta solo {voci}|No distance since activation yet: so far it only counts {voci}|Pas encore de kilomètres depuis l'activation : pour l'instant, le calcul ne compte que {voci}|Aún sin kilómetros desde la activación: de momento solo cuenta {voci}|Noch keine Kilometer seit der Aktivierung: die Rechnung enthält bisher nur {voci}|Još nema kilometara od aktivacije: zasad se broji samo {voci}|Nog geen kilometers sinds activering: voorlopig tellen we alleen {voci} mee
costi_v_carb|il carburante|fuel|le carburant|el carburante|Kraftstoff|gorivo|brandstof
costi_v_tag|i tagliandi|servicing|les entretiens|las revisiones|Inspektionen|servise|onderhoud
costi_v_bollo|il bollo|road tax|la taxe auto|el impuesto de circulación|Kfz-Steuer|porez na vozilo|wegenbelasting
costi_di_meno|{v} in meno|{v} less|{v} de moins|{v} menos|{v} weniger|{v} manje|{v} minder
costi_di_piu|{v} in più|{v} more|{v} de plus|{v} más|{v} mehr|{v} više|{v} meer
costi_termica|Auto termica|Fuel car|Voiture thermique|Coche de combustión|Verbrenner|Auto na gorivo|Brandstofauto
costi_elettrica|Auto elettrica|Electric car|Voiture électrique|Coche eléctrico|Elektroauto|Električni auto|Elektrische auto
costi_periodo_nota|Solo il carburante: tagliandi e bollo non si ripartiscono per periodo|Fuel only: servicing and road tax are not split by period|Carburant seul : entretiens et taxe ne sont pas répartis par période|Solo carburante: revisiones e impuesto no se reparten por periodo|Nur Kraftstoff: Inspektionen und Steuer werden nicht auf Zeiträume verteilt|Samo gorivo: servisi i porez ne dijele se po razdobljima|Alleen brandstof: onderhoud en belasting worden niet per periode verdeeld
costi_percorsi|Dall'attivazione, secondo il contachilometri|Since activation, by the odometer|Depuis l'activation, selon le compteur|Desde la activación, según el cuentakilómetros|Seit Aktivierung, laut Kilometerzähler|Od aktivacije, prema brojaču kilometara|Sinds activering, volgens de kilometerteller
costi_inst_nota|{km} dal {data} · auto termica {t}, elettrica {e}|{km} since {data} · fuel car {t}, electric {e}|{km} depuis le {data} · thermique {t}, électrique {e}|{km} desde el {data} · combustión {t}, eléctrico {e}|{km} seit dem {data} · Verbrenner {t}, elektrisch {e}|{km} od {data} · na gorivo {t}, električni {e}|{km} sinds {data} · brandstof {t}, elektrisch {e}
costi_dist_nota|{km} dall'attivazione (contatore meno il valore iniziale)|{km} since activation (odometer minus the starting value)|{km} depuis l'activation (compteur moins la valeur initiale)|{km} desde la activación (cuentakilómetros menos el valor inicial)|{km} seit der Aktivierung (Kilometerstand minus Startwert)|{km} od aktivacije (brojač minus početna vrijednost)|{km} sinds activering (teller min de beginwaarde)
costi_fv_vuoto|Nessuna energia dal fotovoltaico finora. Compare qui quando una ricarica usa l'energia dei pannelli.|No solar energy so far. It appears here when a charge uses power from your panels.|Aucune énergie solaire pour l'instant. Elle apparaîtra quand une recharge utilisera vos panneaux.|Aún no hay energía solar. Aparecerá cuando una recarga use tus paneles.|Noch kein Solarstrom. Er erscheint hier, sobald eine Ladung Strom von deinen Modulen nutzt.|Još nema solarne energije. Pojavit će se kad punjenje iskoristi vaše panele.|Nog geen zonne-energie. Die verschijnt hier zodra een laadbeurt stroom van je panelen gebruikt.
costi_co2_anno|Quest'anno|This year|Cette année|Este año|Dieses Jahr|Ove godine|Dit jaar
costi_co2_term|Emessa da un'auto termica|Emitted by a fuel car|Émis par une voiture thermique|Emitido por un coche de combustión|Ausstoß eines Verbrenners|Emisije auta na gorivo|Uitstoot van een brandstofauto
costi_co2_rete|Emessa per produrre l'elettricità|Emitted to generate the electricity|Émis pour produire l'électricité|Emitido al generar la electricidad|Ausstoß für die Stromerzeugung|Emisije za proizvodnju struje|Uitstoot voor de stroomopwekking
costi_solo_reali|solo dati reali|real data only|données réelles uniquement|solo datos reales|nur echte Daten|samo stvarni podaci|alleen echte gegevens
costi_con_dichiarati|con i valori dichiarati|including declared values|avec les valeurs déclarées|con los valores declarados|mit den angegebenen Werten|s prijavljenim vrijednostima|met de opgegeven waarden
p7_formula_fv|Risparmio = kWh dal fotovoltaico × (prezzo casa − prezzo fotovoltaico)|Saving = solar kWh × (home price − solar price)|Économie = kWh solaires × (prix à domicile − prix solaire)|Ahorro = kWh solares × (precio en casa − precio solar)|Ersparnis = Solar-kWh × (Preis zu Hause − Solarpreis)|Ušteda = kWh iz solara × (cijena kod kuće − cijena solara)|Besparing = kWh zonnestroom × (prijs thuis − prijs zonnestroom)
p7_calc_termica|: km × consumo × prezzo carburante + tagliandi + bollo.|: km × consumption × fuel price + services + road tax.| : km × consommation × prix du carburant + entretiens + taxe.|: km × consumo × precio del combustible + revisiones + impuesto.|: km × Verbrauch × Kraftstoffpreis + Wartungen + Kfz-Steuer.|: km × potrošnja × cijena goriva + servisi + cestarina.|: km × verbruik × brandstofprijs + onderhoudsbeurten + wegenbelasting.
p7_calc_elettrica|: ricariche registrate + quelle dichiarate + tagliandi reali + bollo.|: recorded charges + declared ones + actual services + road tax.| : recharges enregistrées + recharges déclarées + entretiens réels + taxe.|: recargas registradas + las declaradas + revisiones reales + impuesto.|: erfasste Ladungen + angegebene + tatsächliche Wartungen + Kfz-Steuer.|: upisana punjenja + prijavljena + stvarni servisi + cestarina.|: geregistreerde laadbeurten + opgegeven laadbeurten + werkelijke onderhoudsbeurten + wegenbelasting.
lbl_risparmiato_col_fv|Risparmiato col fotovoltaico|Saved with solar|Économisé grâce au solaire|Ahorrado con energía solar|Mit Solarstrom gespart|Ušteđeno solarom|Bespaard met zonnestroom
lbl_energia_dal_fv|Energia dal fotovoltaico|Solar energy|Énergie solaire|Energía solar|Energie aus Solar|Energija iz solara|Zonnestroom
lbl_ricaricato_fv_questo_mese|Dal fotovoltaico questo mese|Solar this month|Solaire ce mois-ci|Solar este mes|Solarstrom diesen Monat|Iz solara ovaj mjesec|Zonnestroom deze maand
h3_costo_ricarica_mese|Spesa per mese|Spending by month|Dépenses par mois|Gasto por mes|Ausgaben pro Monat|Troškovi po mjesecima|Uitgaven per maand
ric_l_picco|Potenza di picco|Peak power|Puissance de pointe|Potencia pico|Spitzenleistung|Vršna snaga|Piekvermogen
ric_h_acdc|AC e DC|AC and DC|AC et DC|AC y DC|AC und DC|AC i DC|AC en DC
ric_h_casa|Casa e pubblica|Home and public|Domicile et public|Casa y pública|Zuhause und öffentlich|Kod kuće i javno|Thuis en openbaar
ric_dc|DC (rapida)|DC (fast)|DC (rapide)|DC (rápida)|DC (schnell)|DC (brzo)|DC (snel)
ph_cerca|Cerca|Search|Rechercher|Buscar|Suchen|Traži|Zoeken
h3_consumi_vs_temperatura|Consumo di ogni viaggio|Consumption per trip|Consommation de chaque trajet|Consumo de cada viaje|Verbrauch je Fahrt|Potrošnja svake vožnje|Verbruik per rit
h3_top_e_stop_mese|Migliore e peggiore del mese|Best and worst this month|Meilleur et pire du mois|Mejor y peor del mes|Beste und schlechteste Fahrt im Monat|Najbolja i najgora vožnja mjeseca|Beste en slechtste van de maand
p9_clima_nota|All'ora scelta accende il clima dell'auto. Modo e temperatura non si possono inviare.|At the chosen time it starts the car's climate control. Mode and temperature can't be sent.|À l'heure choisie, la climatisation de la voiture démarre. Le mode et la température ne peuvent pas être envoyés.|A la hora elegida enciende la climatización del coche. El modo y la temperatura no se pueden enviar.|Zur gewählten Zeit startet die Klimaanlage des Autos. Modus und Temperatur lassen sich nicht senden.|U odabrano vrijeme uključuje klimu u autu. Način i temperatura ne mogu se poslati.|Op de gekozen tijd gaat de airco van de auto aan. Modus en temperatuur kunnen niet worden meegestuurd.
p9_auto_nota|Sono quelle con Renault, wallbox o bilanciamento nel nome. Qui le accendi e le spegni.|These have Renault, wallbox or balancing in their name. Turn them on and off here.|Ce sont celles dont le nom contient Renault, wallbox ou équilibrage. Activez-les ou désactivez-les ici.|Son las que llevan Renault, wallbox o balanceo en el nombre. Aquí las enciendes y apagas.|Alle mit Renault, Wallbox oder Ausgleich im Namen. Hier schaltest du sie ein und aus.|To su one koje u nazivu imaju Renault, wallbox ili balansiranje. Ovdje ih uključujete i isključujete.|Dit zijn die met Renault, wallbox of balancering in de naam. Zet ze hier aan en uit.
p9_auto_vuoto|Nessuna automazione di Renault, wallbox o bilanciamento|No Renault, wallbox or balancing automations|Aucune automatisation pour Renault, la wallbox ou l'équilibrage|Ninguna automatización de Renault, wallbox o balanceo|Keine Automatisierung für Renault, Wallbox oder Ausgleich|Nema automatizacija za Renault, wallbox ili balansiranje|Geen automatisering voor Renault, wallbox of balancering
p9_parametri|Il telefono per le notifiche, il promemoria batteria, i comandi dell'auto e la wallbox si cambiano in <b>Impostazioni → Dispositivi e servizi → Renault EV Center → Configura</b>. Gli orari di carica e clima si impostano in questa pagina. Gli interruttori si trovano anche tra i dispositivi di Renault EV Center.|The notification phone, the battery reminder, the car commands and the wallbox are changed in <b>Settings → Devices & services → Renault EV Center → Configure</b>. Charging and climate times are set on this page. The switches are also among the Renault EV Center devices.|Le téléphone des notifications, le rappel de batterie, les commandes de la voiture et la wallbox se changent dans <b>Paramètres → Appareils et services → Renault EV Center → Configurer</b>. Les horaires de charge et de climatisation se règlent sur cette page. Les interrupteurs sont aussi dans les appareils de Renault EV Center.|El teléfono de las notificaciones, el aviso de batería, los mandos del coche y el wallbox se cambian en <b>Ajustes → Dispositivos y servicios → Renault EV Center → Configurar</b>. Los horarios de carga y clima se ajustan en esta página. Los interruptores están también en los dispositivos de Renault EV Center.|Telefon für Mitteilungen, Batterie-Erinnerung, Fahrzeugbefehle und Wallbox werden unter <b>Einstellungen → Geräte & Dienste → Renault EV Center → Konfigurieren</b> geändert. Lade- und Klimazeiten stellst du auf dieser Seite ein. Die Schalter findest du auch bei den Geräten von Renault EV Center.|Telefon za obavijesti, podsjetnik za bateriju, naredbe auta i wallbox mijenjaju se u <b>Postavke → Uređaji i usluge → Renault EV Center → Konfiguriraj</b>. Vremena punjenja i klime postavljaju se na ovoj stranici. Prekidači su i među uređajima Renault EV Centera.|De telefoon voor meldingen, de batterijherinnering, de autobediening en de wallbox wijzig je via <b>Instellingen → Apparaten & diensten → Renault EV Center → Configureren</b>. Laad- en aircotijden stel je op deze pagina in. De schakelaars staan ook bij de apparaten van Renault EV Center.
costi_btn_reset_km|Azzera km|Reset km|Remettre les km à zéro|Poner a cero los km|Km zurücksetzen|Poništi km|Km op nul
costi_btn_reset_energia|Azzera energia|Reset energy|Remettre l'énergie à zéro|Poner a cero la energía|Energie zurücksetzen|Poništi energiju|Energie op nul
costi_btn_reset_costi|Azzera costi|Reset costs|Remettre les coûts à zéro|Poner a cero los costes|Kosten zurücksetzen|Poništi troškove|Kosten op nul
lbl_costo_casa|Prezzo casa|Home price|Prix à domicile|Precio en casa|Preis zu Hause|Cijena kod kuće|Prijs thuis
lbl_costo_colonnina|Prezzo colonnine|Public charger price|Prix aux bornes|Precio en puntos públicos|Preis an Ladesäulen|Cijena na punionicama|Prijs openbare laders
lbl_costo_fotovoltaico|Prezzo fotovoltaico|Solar price|Prix solaire|Precio solar|Preis Solarstrom|Cijena solara|Prijs zonnestroom
note_zone|Le ricariche in queste zone contano come pubbliche, con il prezzo che imposti. La zona Casa resta quella di bilanciamento wallbox e fotovoltaico.|Charges in these zones count as public, at the price you set. The Home zone stays the one for wallbox balancing and solar.|Les recharges dans ces zones comptent comme publiques, au prix indiqué. La zone Maison reste celle de l'équilibrage wallbox et du solaire.|Las recargas en estas zonas cuentan como públicas, al precio indicado. La zona Casa sigue siendo la del balanceo del wallbox y la solar.|Ladungen in diesen Zonen zählen als öffentlich, zum angegebenen Preis. Die Zone Zuhause bleibt die für Wallbox-Ausgleich und Solar.|Punjenja u ovim zonama računaju se kao javna, po cijeni koju postavite. Zona Kuća ostaje zona za balansiranje wallboxa i solar.|Laadbeurten in deze zones tellen als openbaar, tegen de ingestelde prijs. De zone Thuis blijft die voor wallbox-balancering en zonnestroom.
ntf_gse_stop|Pausa GSE|GSE pause|Pause GSE|Pausa GSE|GSE-Pause|GSE pauza|GSE-pauze
ntf_gse_go|Ripresa GSE|GSE resume|Reprise GSE|Reanudación GSE|GSE-Fortsetzung|GSE nastavak|GSE-hervatting
h3_palette_colori_renault|Colori del pannello|Panel colours|Couleurs du panneau|Colores del panel|Farben des Panels|Boje ploče|Paneelkleuren
lbl_potenza_ora|Potenza adesso|Power now|Puissance actuelle|Potencia ahora|Leistung jetzt|Trenutna snaga|Vermogen nu
ric_gse_piena|piena|full|pleine|completa|voll|puna|vol
ric_gse_ridotta|ridotta|reduced|réduite|reducida|reduziert|smanjena|verlaagd
note_sopra_la_soglia_10_min_ridotta_a_sotto_l|Se il consumo di casa resta sopra la soglia per 10 minuti, la wallbox scende alla corrente ridotta. Torna al massimo dopo 15 minuti sotto l'80% della soglia. Il sensore si sceglie in <b>Configura → Bilanciamento casa</b>.|If home consumption stays above the limit for 10 minutes, the wallbox drops to the reduced current. It goes back to maximum after 15 minutes below 80% of the limit. Choose the sensor in <b>Configure → Home balancing</b>.|Si la consommation de la maison reste au-dessus du seuil pendant 10 minutes, la wallbox passe au courant réduit. Elle revient au maximum après 15 minutes sous 80 % du seuil. Le capteur se choisit dans <b>Configurer → Équilibrage maison</b>.|Si el consumo de casa se mantiene por encima del umbral durante 10 minutos, el wallbox baja a la corriente reducida. Vuelve al máximo tras 15 minutos por debajo del 80 % del umbral. El sensor se elige en <b>Configurar → Balanceo del hogar</b>.|Liegt der Hausverbrauch 10 Minuten über der Schwelle, geht die Wallbox auf den reduzierten Strom. Nach 15 Minuten unter 80 % der Schwelle geht sie wieder auf das Maximum. Den Sensor wählst du unter <b>Konfigurieren → Hauslastausgleich</b>.|Ako potrošnja kuće ostane iznad praga 10 minuta, wallbox prelazi na smanjenu struju. Na maksimum se vraća nakon 15 minuta ispod 80 % praga. Senzor se bira u <b>Konfiguriraj → Balansiranje kuće</b>.|Blijft het huisverbruik 10 minuten boven de drempel, dan gaat de wallbox naar de verlaagde stroom. Na 15 minuten onder 80% van de drempel gaat hij terug naar maximum. De sensor kies je in <b>Configureren → Load balancing thuis</b>.
note_adatta_gli_ampere_per_tenere_il_prelievo|Regola gli ampere per non prelevare dalla rete. Con <b>Batteria solo senza sole</b>, di giorno l'auto usa solo il fotovoltaico e la batteria di casa entra quando si preleva dalla rete, la sera e la notte. I sensori si scelgono in <b>Configura → Fotovoltaico</b>.|Adjusts the amps so nothing is drawn from the grid. With <b>Battery only without sun</b>, by day the car uses solar only and the home battery steps in when power is drawn from the grid, in the evening and at night. Choose the sensors in <b>Configure → Solar</b>.|Règle les ampères pour ne rien tirer du réseau. Avec <b>Batterie seule sans soleil</b>, le jour la voiture n'utilise que le solaire et la batterie domestique intervient quand le réseau est sollicité, le soir et la nuit. Les capteurs se choisissent dans <b>Configurer → Photovoltaïque</b>.|Ajusta los amperios para no consumir de la red. Con <b>Batería solo sin sol</b>, de día el coche usa solo energía solar y la batería de casa entra cuando se consume de la red, por la tarde y de noche. Los sensores se eligen en <b>Configurar → Solar</b>.|Regelt die Ampere so, dass nichts aus dem Netz bezogen wird. Mit <b>Nur Batterie ohne Sonne</b> nutzt das Auto tagsüber nur Solarstrom, die Hausbatterie springt ein, wenn Netzstrom bezogen wird, abends und nachts. Die Sensoren wählst du unter <b>Konfigurieren → Solar</b>.|Prilagođava ampere da se ništa ne uzima iz mreže. Uz <b>Baterija samo bez sunca</b> auto danju koristi samo solar, a kućna baterija uskače kad se uzima iz mreže, navečer i noću. Senzori se biraju u <b>Konfiguriraj → Solar</b>.|Past het ampèrage aan zodat er niets van het net komt. Met <b>Batterij alleen zonder zon</b> gebruikt de auto overdag alleen zonnestroom en springt de thuisbatterij bij wanneer er van het net wordt afgenomen, 's avonds en 's nachts. De sensoren kies je in <b>Configureren → Zon</b>.
p11_apex|Per vedere il grafico installa <b>apexcharts-card</b> da HACS|Install <b>apexcharts-card</b> from HACS to see this chart|Installez <b>apexcharts-card</b> depuis HACS pour voir ce graphique|Instala <b>apexcharts-card</b> desde HACS para ver este gráfico|Für das Diagramm <b>apexcharts-card</b> über HACS installieren|Za grafikon instalirajte <b>apexcharts-card</b> iz HACS-a|Installeer <b>apexcharts-card</b> via HACS om de grafiek te zien
p11_scegli_sensore|Scegli il sensore di potenza in <b>Configura → Wallbox</b>|Choose the power sensor in <b>Configure → Wallbox</b>|Choisissez le capteur de puissance dans <b>Configurer → Wallbox</b>|Elige el sensor de potencia en <b>Configurar → Wallbox</b>|Wähle den Leistungssensor unter <b>Konfigurieren → Wallbox</b>|Odaberite senzor snage u <b>Konfiguriraj → Wallbox</b>|Kies de vermogenssensor in <b>Configureren → Wallbox</b>
p11_sensore|Il sensore si sceglie in <b>Configura → Wallbox</b>|The sensor is set in <b>Configure → Wallbox</b>|Le capteur se choisit dans <b>Configurer → Wallbox</b>|El sensor se elige en <b>Configurar → Wallbox</b>|Der Sensor wird unter <b>Konfigurieren → Wallbox</b> gewählt|Senzor se bira u <b>Konfiguriraj → Wallbox</b>|De sensor kies je in <b>Configureren → Wallbox</b>
graf_no|Grafico non disponibile|Chart not available|Graphique indisponible|Gráfico no disponible|Diagramm nicht verfügbar|Grafikon nije dostupan|Grafiek niet beschikbaar
toast_no_horn|Clacson non impostato: sceglilo in Configura → Comandi|No horn set: choose it in Configure → Commands|Klaxon non configuré : choisissez-le dans Configurer → Commandes|Claxon sin configurar: elígelo en Configurar → Comandos|Keine Hupe eingerichtet: unter Konfigurieren → Befehle wählen|Sirena nije postavljena: odaberite je u Konfiguriraj → Naredbe|Geen claxon ingesteld: kies die in Configureren → Opdrachten
toast_no_lights|Luci non impostate: sceglile in Configura → Comandi|No lights set: choose them in Configure → Commands|Feux non configurés : choisissez-les dans Configurer → Commandes|Luces sin configurar: elígelas en Configurar → Comandos|Keine Lichter eingerichtet: unter Konfigurieren → Befehle wählen|Svjetla nisu postavljena: odaberite ih u Konfiguriraj → Naredbe|Geen verlichting ingesteld: kies die in Configureren → Opdrachten
toast_no_stop|Stop carica non impostato: sceglilo in Configura → Wallbox|No charge stop set: choose it in Configure → Wallbox|Arrêt de charge non configuré : choisissez-le dans Configurer → Wallbox|Parada de carga sin configurar: elígela en Configurar → Wallbox|Kein Ladestopp eingerichtet: unter Konfigurieren → Wallbox wählen|Zaustavljanje punjenja nije postavljeno: odaberite ga u Konfiguriraj → Wallbox|Geen laadstop ingesteld: kies die in Configureren → Wallbox
toast_no_wb_stop|Stop wallbox non impostato: sceglilo in Configura → Wallbox|No wallbox stop set: choose it in Configure → Wallbox|Arrêt wallbox non configuré : choisissez-le dans Configurer → Wallbox|Parada del wallbox sin configurar: elígela en Configurar → Wallbox|Kein Wallbox-Stopp eingerichtet: unter Konfigurieren → Wallbox wählen|Zaustavljanje wallboxa nije postavljeno: odaberite ga u Konfiguriraj → Wallbox|Geen wallbox-stop ingesteld: kies die in Configureren → Wallbox
toast_no_wb_start|Avvio wallbox non impostato: sceglilo in Configura → Wallbox|No wallbox start set: choose it in Configure → Wallbox|Démarrage wallbox non configuré : choisissez-le dans Configurer → Wallbox|Inicio del wallbox sin configurar: elígelo en Configurar → Wallbox|Kein Wallbox-Start eingerichtet: unter Konfigurieren → Wallbox wählen|Pokretanje wallboxa nije postavljeno: odaberite ga u Konfiguriraj → Wallbox|Geen wallbox-start ingesteld: kies die in Configureren → Wallbox
toast_no_start|Avvio carica non impostato: sceglilo in Configura → Comandi|No charge start set: choose it in Configure → Commands|Démarrage de charge non configuré : choisissez-le dans Configurer → Commandes|Inicio de carga sin configurar: elígelo en Configurar → Comandos|Kein Ladestart eingerichtet: unter Konfigurieren → Befehle wählen|Pokretanje punjenja nije postavljeno: odaberite ga u Konfiguriraj → Naredbe|Geen laadstart ingesteld: kies die in Configureren → Opdrachten
toast_no_wb_current|Limite di corrente non impostato: sceglilo in Configura → Wallbox|No current limit set: choose it in Configure → Wallbox|Limite de courant non configurée : choisissez-la dans Configurer → Wallbox|Límite de corriente sin configurar: elígelo en Configurar → Wallbox|Keine Stromgrenze eingerichtet: unter Konfigurieren → Wallbox wählen|Ograničenje struje nije postavljeno: odaberite ga u Konfiguriraj → Wallbox|Geen stroomlimiet ingesteld: kies die in Configureren → Wallbox
warn_clima_no_ac|Nessun comando A/C impostato, il programma non parte. Sceglilo in Configura → Comandi.|No A/C command set, so the schedule will not run. Choose it in Configure → Commands.|Aucune commande A/C configurée, le programme ne démarre pas. Choisissez-la dans Configurer → Commandes.|Ningún mando de A/C configurado, el programa no se ejecuta. Elígelo en Configurar → Comandos.|Kein A/C-Befehl eingerichtet, das Programm läuft nicht. Unter Konfigurieren → Befehle wählen.|Naredba za klimu nije postavljena pa se program neće pokrenuti. Odaberite je u Konfiguriraj → Naredbe.|Geen airco-opdracht ingesteld, het programma start niet. Kies die in Configureren → Opdrachten.
t_carica_avviata|Carica avviata|Charging started|Charge démarrée|Carga iniciada|Laden gestartet|Punjenje pokrenuto|Laden gestart
t_carica_fermata|Carica fermata|Charging stopped|Charge arrêtée|Carga detenida|Laden gestoppt|Punjenje zaustavljeno|Laden gestopt
t_avvio_auto|Avvio richiesto all'auto|Start request sent to the car|Démarrage demandé à la voiture|Inicio solicitado al coche|Start beim Auto angefragt|Zatraženo pokretanje od auta|Start aangevraagd bij de auto
p1_no_auto|Nessuna automazione di Renault, wallbox o bilanciamento attiva|No active Renault, wallbox or balancing automations|Aucune automatisation active pour Renault, la wallbox ou l'équilibrage|Ninguna automatización activa de Renault, wallbox o balanceo|Keine aktive Automatisierung für Renault, Wallbox oder Ausgleich|Nema aktivnih automatizacija za Renault, wallbox ili balansiranje|Geen actieve automatisering voor Renault, wallbox of balancering
p1_no_pos|Nessun cambio di posizione registrato|No location change recorded|Aucun changement de position enregistré|Ningún cambio de ubicación registrado|Keine Standortänderung erfasst|Nema zabilježene promjene lokacije|Geen locatiewijziging geregistreerd
vg_temp_vuoto|Nessun viaggio di almeno 3 km con la temperatura esterna nel periodo scelto|No trip of 3 km or more with outdoor temperature in the chosen period|Aucun trajet d'au moins 3 km avec température extérieure sur la période choisie|Ningún viaje de al menos 3 km con temperatura exterior en el periodo elegido|Keine Fahrt ab 3 km mit Außentemperatur im gewählten Zeitraum|Nema vožnje od najmanje 3 km s vanjskom temperaturom u odabranom razdoblju|Geen rit van minstens 3 km met buitentemperatuur in de gekozen periode
vg_nessun_dato|Nessun dato|No data|Aucune donnée|Sin datos|Keine Daten|Nema podataka|Geen gegevens
vg_nessun_viaggio|Nessun viaggio|No trips|Aucun trajet|Ningún viaje|Keine Fahrten|Nema vožnji|Geen ritten
vg_nessun_storico|Nessun dato storico|No historical data|Aucune donnée historique|Sin datos históricos|Keine Verlaufsdaten|Nema povijesnih podataka|Geen historische gegevens
lbl_teo_tag|Auto termica, stima|Fuel car, estimate|Voiture thermique, estimation|Coche de combustión, estimación|Verbrenner, Schätzung|Auto na gorivo, procjena|Brandstofauto, schatting
lbl_spesa_tagliandi_ev|Spesa reale per tagliandi|Actual service cost|Coût réel des révisions|Coste real de revisiones|Tatsächliche Inspektionskosten|Stvarni trošak servisa|Werkelijke onderhoudskosten
lbl_spesa_reale_ev|Spesa reale|Actual cost|Dépense réelle|Gasto real|Tatsächliche Kosten|Stvarni trošak|Werkelijke kosten
costi_kwh1_nota|L'energia per 1% è la capacità di oggi divisa per 100|Energy per 1% is today's capacity divided by 100|L'énergie pour 1 % est la capacité actuelle divisée par 100|La energía por 1 % es la capacidad actual dividida entre 100|Die Energie je 1 % ist die heutige Kapazität geteilt durch 100|Energija po 1 % je današnji kapacitet podijeljen sa 100|De energie per 1% is de capaciteit van nu gedeeld door 100
costi_h_resa|Resa|Efficiency|Rendement|Rendimiento|Wirkungsgrad|Učinkovitost|Rendement
lbl_efficienza|Resa di ricarica|Charging efficiency|Rendement de charge|Rendimiento de carga|Ladewirkungsgrad|Učinkovitost punjenja|Laadrendement
lrn_source|Basata su|Based on|Basé sur|Basada en|Grundlage|Temelji se na|Gebaseerd op
lrn_src_learned|i tuoi viaggi|your trips|vos trajets|tus viajes|deine Fahrten|vaše vožnje|je ritten
lrn_samples|Partenze osservate|Departures observed|Départs observés|Salidas observadas|Beobachtete Abfahrten|Opaženi polasci|Waargenomen vertrekken
lrn_avviso_carica_ora|Avviso «carica adesso»|“Charge now” alert|Alerte « recharger maintenant »|Aviso «cargar ahora»|Hinweis „jetzt laden“|Obavijest „puni sada”|Melding ‘nu laden’
lbl_casa_wallbox|Rete di casa|Home grid|Réseau domestique|Red de casa|Hausnetz|Kućna mreža|Thuisnet
vg_rete_casa|Dalla rete di casa|From the home grid|Du réseau domestique|De la red de casa|Aus dem Hausnetz|Iz kućne mreže|Uit het thuisnet
lbl_energia_totale|Energia totale|Total energy|Énergie totale|Energía total|Gesamtenergie|Ukupna energija|Totale energie
lrn_src_away|riserva, di solito fuori casa|reserve, usually away|réserve, souvent ailleurs|reserva, casi siempre fuera|Reserve, meist auswärts|rezerva, uglavnom izvan kuće|reserve, meestal elders
p11_h_corrente|Corrente di carica|Charging current|Courant de charge|Corriente de carga|Ladestrom|Struja punjenja|Laadstroom
toast_no_ac|Nessun comando A/C impostato: sceglilo in Configura → Comandi|No A/C command set: choose it in Configure → Commands|Aucune commande A/C configurée : choisissez-la dans Configurer → Commandes|Mando de A/C sin configurar: elígelo en Configurar → Comandos|Kein A/C-Befehl eingerichtet: unter Konfigurieren → Befehle wählen|Naredba za klimu nije postavljena: odaberite je u Konfiguriraj → Naredbe|Geen airco-opdracht ingesteld: kies die in Configureren → Opdrachten
h3_sessioni_analizzate|Ricariche analizzate|Charges analysed|Recharges analysées|Recargas analizadas|Analysierte Ladungen|Analizirana punjenja|Geanalyseerde laadbeurten
h3_efficienza_per_zona|Consumo per zona|Consumption by zone|Consommation par zone|Consumo por zona|Verbrauch nach Zone|Potrošnja po zonama|Verbruik per zone
lrn_reserve|Riserva|Reserve|Réserve|Reserva|Reserve|Rezerva|Reserve
h3_zone_ricariche|Zone di ricarica|Charging zones|Zones de recharge|Zonas de recarga|Ladezonen|Zone punjenja|Laadzones
lrn_missing|Energia mancante|Energy missing|Énergie manquante|Energía que falta|Fehlende Energie|Nedostaje energije|Ontbrekende energie
h3_kwh_per_1|Energia per 1%|Energy per 1%|Énergie pour 1 %|Energía por 1%|Energie pro 1 %|Energija po 1 %|Energie per 1%
lbl_ampere_impostati|Corrente impostata|Set current|Courant réglé|Corriente ajustada|Eingestellter Strom|Postavljena struja|Ingestelde stroom
lbl_ampere_wallbox|Corrente wallbox|Wallbox current|Courant de la wallbox|Corriente de la wallbox|Wallbox-Strom|Struja wallboxa|Stroom wallbox
h3_distribuzione_ricariche|Distribuzione ricariche|Charge breakdown|Répartition des recharges|Distribución de recargas|Verteilung der Ladevorgänge|Raspodjela punjenja|Verdeling laadbeurten
sm_h|Carica intelligente|Smart charging|Recharge intelligente|Carga inteligente|Intelligentes Laden|Pametno punjenje|Slim laden
sm_m_spenta|Spenta|Off|Désactivée|Apagada|Aus|Isključeno|Uit
sm_m_prova|Prova|Trial|Essai|Prueba|Test|Proba|Proef
sm_m_attiva|Attiva|Active|Active|Activa|Aktiv|Aktivno|Actief
sm_modo|Modalità carica intelligente|Smart charging mode|Mode de recharge intelligente|Modo de carga inteligente|Modus für intelligentes Laden|Način pametnog punjenja|Modus voor slim laden
sm_n_spenta|Non calcola e non comanda niente.|It calculates and controls nothing.|Ne calcule et ne commande rien.|No calcula ni controla nada.|Berechnet und steuert nichts.|Ne računa i ne upravlja ničim.|Berekent en regelt niets.
sm_n_prova|Calcola il piano e lo confronta con le ricariche vere, senza comandare la wallbox. Intanto vale il programma a orario.|It works out the plan and compares it with real charges, without controlling the wallbox. The time schedule still applies.|Calcule le plan et le compare aux vraies recharges, sans commander la wallbox. Le programme horaire reste valable.|Calcula el plan y lo compara con las recargas reales, sin controlar la wallbox. Mientras tanto vale el programa horario.|Berechnet den Plan und vergleicht ihn mit echten Ladungen, ohne die Wallbox zu steuern. Solange gilt das Zeitprogramm.|Računa plan i uspoređuje ga sa stvarnim punjenjima, bez upravljanja wallboxom. Dotad vrijedi vremenski raspored.|Berekent het plan en vergelijkt het met echte laadbeurten, zonder de wallbox te regelen. Intussen geldt het tijdprogramma.
sm_n_attiva|Avvia e ferma la wallbox al posto del programma a orario. I limiti GSE hanno sempre la precedenza.|It starts and stops the wallbox instead of the time schedule. GSE limits always come first.|Démarre et arrête la wallbox à la place du programme horaire. Les limites GSE restent prioritaires.|Inicia y detiene la wallbox en lugar del programa horario. Los límites GSE siempre tienen prioridad.|Startet und stoppt die Wallbox anstelle des Zeitprogramms. GSE-Grenzen haben immer Vorrang.|Pokreće i zaustavlja wallbox umjesto vremenskog rasporeda. GSE ograničenja uvijek imaju prednost.|Start en stopt de wallbox in plaats van het tijdprogramma. GSE-limieten gaan altijd voor.
sm_no_cmd|Per attivarla servono i comandi di avvio e di stop: sceglili in Configura → Wallbox.|Activating it needs start and stop commands: choose them in Configure → Wallbox.|Pour l'activer, il faut les commandes de démarrage et d'arrêt : choisissez-les dans Configurer → Wallbox.|Para activarla hacen falta los comandos de inicio y parada: elígelos en Configurar → Wallbox.|Zum Aktivieren sind Start- und Stoppbefehl nötig: unter Konfigurieren → Wallbox wählen.|Za aktivaciju su potrebne naredbe za početak i zaustavljanje: odaberite ih u Konfiguriraj → Wallbox.|Om dit te activeren zijn start- en stopopdrachten nodig: kies ze in Configureren → Wallbox.
sm_f_spenta|Spenta: vale solo il programma a orario|Off: only the time schedule applies|Désactivée : seul le programme horaire s'applique|Apagada: solo vale el programa horario|Aus: nur das Zeitprogramm gilt|Isključeno: vrijedi samo vremenski raspored|Uit: alleen het tijdprogramma geldt
sm_f_impara|Sta imparando quando parti: intanto vale il programma a orario|Learning when you leave: the time schedule applies meanwhile|Apprend vos heures de départ : le programme horaire s'applique en attendant|Está aprendiendo cuándo sales: mientras tanto vale el programa horario|Lernt deine Abfahrtszeiten: solange gilt das Zeitprogramm|Uči kada krećete: dotad vrijedi vremenski raspored|Leert wanneer je vertrekt: intussen geldt het tijdprogramma
sm_f_soc|Batteria non leggibile: il piano arriva quando torna il dato|Battery not readable: the plan comes back with the data|Batterie illisible : le plan reviendra avec la donnée|Batería no legible: el plan llegará cuando vuelva el dato|Batteriestand nicht lesbar: der Plan kommt mit den Daten zurück|Baterija nije čitljiva: plan stiže kad se podatak vrati|Accu niet leesbaar: het plan komt terug met de gegevens
sm_f_basta|La batteria basta per la partenza di {quando}|The battery is enough for the departure: {quando}|La batterie suffit pour le départ : {quando}|La batería basta para la salida: {quando}|Der Akku reicht für die Abfahrt: {quando}|Baterija je dovoljna za polazak: {quando}|De accu is voldoende voor het vertrek: {quando}
sm_f_carica|Carica {ore}, fino al {soc}%|Charges {ore}, up to {soc}%|Recharge {ore}, jusqu'à {soc} %|Carga {ore}, hasta el {soc}%|Lädt {ore}, bis {soc} %|Puni {ore}, do {soc} %|Laadt {ore}, tot {soc}%
sm_f_prova|Caricherebbe {ore}, fino al {soc}%|Would charge {ore}, up to {soc}%|Rechargerait {ore}, jusqu'à {soc} %|Cargaría {ore}, hasta el {soc}%|Würde {ore} laden, bis {soc} %|Punilo bi {ore}, do {soc} %|Zou {ore} laden, tot {soc}%
sm_f_ora|Carica subito, fino al {soc}%|Charging now, up to {soc}%|Recharge immédiate, jusqu'à {soc} %|Carga ahora, hasta el {soc}%|Lädt sofort, bis {soc} %|Puni odmah, do {soc} %|Laadt nu, tot {soc}%
sm_f_salta|Nessuna ricarica fino a {quando}|No charging until {quando}|Pas de recharge jusqu'à {quando}|Sin carga hasta {quando}|Kein Laden bis {quando}|Bez punjenja do {quando}|Niet laden tot {quando}
sm_s_parti|Partenza prevista {quando}|Expected departure {quando}|Départ prévu {quando}|Salida prevista {quando}|Voraussichtliche Abfahrt {quando}|Očekivani polazak {quando}|Verwacht vertrek {quando}
sm_s_costo|circa {costo}|about {costo}|environ {costo}|unos {costo}|etwa {costo}|oko {costo}|ongeveer {costo}
sm_s_collega|Collega l'auto|Plug in the car|Branchez la voiture|Enchufa el coche|Auto anstecken|Priključite auto|Sluit de auto aan
sm_s_fuori|L'auto è fuori casa|The car is away from home|La voiture n'est pas à la maison|El coche está fuera de casa|Das Auto ist nicht zu Hause|Auto nije kod kuće|De auto is niet thuis
sm_s_pieno|Al 100% solo per questa volta|To 100% just this once|À 100 % pour cette fois seulement|Al 100% solo por esta vez|Nur dieses Mal auf 100 %|Do 100 % samo ovaj put|Alleen deze keer tot 100%
sm_s_corto|Potrebbe non bastare per il viaggio previsto|It may not be enough for the expected trip|Cela pourrait ne pas suffire pour le trajet prévu|Puede que no baste para el viaje previsto|Für die erwartete Fahrt reicht das vielleicht nicht|Možda neće biti dovoljno za očekivanu vožnju|Mogelijk niet genoeg voor de verwachte rit
sm_p_previsione|Prezzo dell'energia ora per ora|Energy price hour by hour|Prix de l'énergie heure par heure|Precio de la energía hora a hora|Strompreis pro Stunde|Cijena energije po satu|Energieprijs per uur
sm_p_fasce|Prezzo per fascia F1, F2 e F3|Price by F1, F2 and F3 band|Prix par tranche F1, F2 et F3|Precio por franja F1, F2 y F3|Preis nach Zeitzone F1, F2 und F3|Cijena po tarifi F1, F2 i F3|Prijs per tijdvak F1, F2 en F3
sm_p_fisso|Prezzo uguale a tutte le ore. Per scegliere le più economiche indica prezzi orari o fasce in Configura → Prezzi.|Same price at all hours. To pick the cheapest ones, set hourly prices or bands in Configure → Prices.|Même prix à toute heure. Pour choisir les moins chères, indiquez des prix horaires ou des tranches dans Configurer → Prix.|Mismo precio a todas horas. Para elegir las más baratas, indica precios horarios o franjas en Configurar → Precios.|Gleicher Preis zu jeder Stunde. Für die günstigsten Stunden stündliche Preise oder Zeitzonen unter Konfigurieren → Preise angeben.|Ista cijena u svako doba. Za najjeftinije sate navedite satne cijene ili tarife u Konfiguriraj → Cijene.|Dezelfde prijs op elk uur. Stel uurprijzen of tijdvakken in via Configureren → Prijzen om de goedkoopste uren te kiezen.
sm_l_scelte|Ore scelte|Chosen hours|Heures choisies|Horas elegidas|Gewählte Stunden|Odabrani sati|Gekozen uren
sm_l_altre|Altre ore|Other hours|Autres heures|Otras horas|Andere Stunden|Ostali sati|Andere uren
sm_l_stima|Prezzo stimato, non ancora pubblicato|Estimated price, not published yet|Prix estimé, pas encore publié|Precio estimado, aún sin publicar|Geschätzter Preis, noch nicht veröffentlicht|Procijenjena cijena, još nije objavljena|Geschatte prijs, nog niet gepubliceerd
sm_min|Carica minima|Minimum charge|Charge minimale|Carga mínima|Mindestladung|Minimalna napunjenost|Minimale lading
sm_min_nota|Si arriva almeno a questo valore, anche se il viaggio previsto ne chiede meno. Il massimo è l'obiettivo del programma.|Charging reaches at least this level, even if the expected trip needs less. The maximum is the schedule target.|La recharge atteint au moins ce niveau, même si le trajet prévu demande moins. Le maximum est l'objectif du programme.|Se llega al menos a este valor, aunque el viaje previsto pida menos. El máximo es el objetivo del programa.|Mindestens bis zu diesem Wert wird geladen, auch wenn die erwartete Fahrt weniger braucht. Das Maximum ist das Ziel des Programms.|Puni se barem do ove vrijednosti, čak i ako očekivana vožnja traži manje. Najviše je cilj rasporeda.|Er wordt minstens tot deze waarde geladen, ook als de verwachte rit minder nodig heeft. Het maximum is het doel van het programma.
sm_b_ora|Carica ora|Charge now|Charger maintenant|Cargar ahora|Jetzt laden|Puni sada|Nu laden
sm_b_salta|Salta stanotte|Skip tonight|Pas cette nuit|Saltar esta noche|Heute Nacht nicht|Preskoči noćas|Vannacht overslaan
sm_b_pieno|Porta al 100%|Charge to 100%|Charger à 100 %|Cargar al 100%|Auf 100 % laden|Napuni do 100 %|Laden tot 100%
sm_b_annulla|Annulla la scelta|Undo the choice|Annuler le choix|Deshacer la elección|Auswahl rückgängig machen|Poništi odabir|Keuze ongedaan maken
sm_t_ora|Carica richiesta|Charge requested|Recharge demandée|Carga solicitada|Laden angefordert|Punjenje zatraženo|Laden aangevraagd
sm_t_salta|Nessuna ricarica stanotte|No charging tonight|Pas de recharge cette nuit|Sin carga esta noche|Heute Nacht wird nicht geladen|Noćas bez punjenja|Vannacht niet laden
sm_t_pieno|Obiettivo 100% solo per questa volta|100% target just this once|Objectif 100 % pour cette fois seulement|Objetivo 100% solo por esta vez|Ziel 100 % nur dieses Mal|Cilj 100 % samo ovaj put|Doel 100%, alleen deze keer
sm_t_annulla|Scelta annullata|Choice undone|Choix annulé|Elección deshecha|Auswahl rückgängig gemacht|Odabir poništen|Keuze ongedaan gemaakt
sm_t_ferma|Ferma fino a domani a mezzogiorno|Stopped until noon tomorrow|Arrêtée jusqu'à demain midi|Detenida hasta mañana a mediodía|Gestoppt bis morgen Mittag|Zaustavljeno do sutra u podne|Gestopt tot morgenmiddag
sm_t_modo|Carica intelligente: {modo}|Smart charging: {modo}|Recharge intelligente : {modo}|Carga inteligente: {modo}|Intelligentes Laden: {modo}|Pametno punjenje: {modo}|Slim laden: {modo}
sm_c_h|Piano e ricariche vere|Plan and real charges|Plan et recharges réelles|Plan y recargas reales|Plan und echte Ladungen|Plan i stvarna punjenja|Plan en echte laadbeurten
sm_c_vuoto|Il confronto comincia dalla prossima volta che colleghi l'auto a casa.|The comparison starts the next time you plug in at home.|La comparaison commence au prochain branchement à la maison.|La comparación empieza la próxima vez que enchufes el coche en casa.|Der Vergleich beginnt, wenn du das Auto das nächste Mal zu Hause ansteckst.|Usporedba počinje kad sljedeći put priključite auto kod kuće.|De vergelijking begint de volgende keer dat je de auto thuis aansluit.
sm_c_media|Prezzo medio al kWh: piano {a}, ricariche vere {b}|Average price per kWh: plan {a}, real charges {b}|Prix moyen du kWh : plan {a}, recharges réelles {b}|Precio medio por kWh: plan {a}, recargas reales {b}|Durchschnittspreis pro kWh: Plan {a}, echte Ladungen {b}|Prosječna cijena po kWh: plan {a}, stvarna punjenja {b}|Gemiddelde prijs per kWh: plan {a}, echte laadbeurten {b}
sm_c_quando|Collegata|Plugged in|Branchée|Enchufado|Angesteckt|Priključen|Aangesloten
sm_c_piano|Piano|Plan|Plan|Plan|Plan|Plan|Plan
sm_c_vere|Ricariche vere|Real charges|Recharges réelles|Recargas reales|Echte Ladungen|Stvarna punjenja|Echte laadbeurten
sm_c_prezzo|Prezzo al kWh|Price per kWh|Prix du kWh|Precio por kWh|Preis pro kWh|Cijena po kWh|Prijs per kWh
sm_c_ora|Ora|Hour|Heure|Hora|Stunde|Sat|Uur
sm_c_min|Minuti di ricarica|Charging minutes|Minutes de recharge|Minutos de carga|Lademinuten|Minute punjenja|Laadminuten
sm_riserva|Di riserva: comanda la carica intelligente|Fallback: smart charging is in control|En réserve : la recharge intelligente commande|De reserva: manda la carga inteligente|Reserve: intelligentes Laden steuert|Pričuva: upravlja pametno punjenje|Reserve: slim laden regelt
lrn_only|Qui si trovano solo gli avvisi. Per caricare in base alle partenze usa la carica intelligente, in Automazioni.|This page only sends alerts. To charge around your departures, use smart charging in Automations.|Cette page n'envoie que des alertes. Pour recharger selon vos départs, utilisez la recharge intelligente dans Automatisations.|Aquí solo hay avisos. Para cargar según tus salidas usa la carga inteligente, en Automatizaciones.|Hier gibt es nur Hinweise. Zum Laden nach deinen Abfahrten das intelligente Laden unter Automatisierungen verwenden.|Ovdje su samo obavijesti. Za punjenje prema polascima koristite pametno punjenje u Automatizacijama.|Hier staan alleen meldingen. Gebruik slim laden in Automatiseringen om op basis van je vertrek te laden.
`;
for (const riga of NUOVI_TESTI.trim().split("\n")) {
  const [k, ...v] = riga.split("|");
  ["it", "en", "fr", "es", "de", "hr", "nl"].forEach((l, i) => { I18N[l][k] = v[i]; });
}

let _UI_IDX = null;
function _uiIndex() {
  if (_UI_IDX) return _UI_IDX;
  const R = {};
  const add = (key, e) => {
    const L = { it: e.it || key, en: e.en, fr: e.fr, es: e.es, de: e.de, hr: e.hr, nl: e.nl };
    for (const k in L) {
      const v = L[k];
      if (v) { R[v] = L; R[v.toLowerCase()] = L; }
    }
  };
  for (const k in UI) add(k, UI[k]);
  for (const k in UI2) add(k, UI2[k]);
  const P = PHRASES.map(([src, map]) => {
    const esc = src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pre = /^[\p{L}\p{N}]/u.test(src) ? "\\b" : "";
    const post = /[\p{L}\p{N}]$/u.test(src) ? "\\b" : "";
    return [new RegExp(pre + esc + post, "g"), map];
  });
  _UI_IDX = { R, P };
  return _UI_IDX;
}
let _LANG = "it";
/** Traduzione: chiave -> lingua corrente, fallback italiano, poi la stringa data. */
function _t(key, fallback) {
  const v = (I18N[_LANG] && I18N[_LANG][key]) || I18N.it[key];
  return v !== undefined ? v : (fallback !== undefined ? fallback : key);
}
/** una frase sola va senza punto; quando due finiscono nello stesso testo il punto torna */
function _frasi(...parti) {
  const p = parti.filter(Boolean).map(String);
  return p.length > 1 ? p.map((x) => x.replace(/\.\s*$/, "") + ".").join(" ") : p[0] || "";
}
function _ui(src) {
  const e = UI[src] || UI2[src];
  return (e && (e[_LANG] || e.it)) || src;
}
/** forme plurali per lingua: hr ha 1 / 2-4 / 5+ */
const _PL = {
  viaggi: { it: ["viaggio", "viaggi"], en: ["trip", "trips"], fr: ["trajet", "trajets"],
    es: ["viaje", "viajes"], de: ["Fahrt", "Fahrten"], hr: ["vožnja", "vožnje", "vožnji"],
    nl: ["rit", "ritten"] },
  giorni: { it: ["giorno", "giorni"], en: ["day", "days"], fr: ["jour", "jours"],
    es: ["día", "días"], de: ["Tag", "Tage"], hr: ["dan", "dana", "dana"],
    nl: ["dag", "dagen"] },
  // scadenza superata: frase intera, {n} = giorni di ritardo
  scaduta: { it: ["scaduta da {n} giorno", "scaduta da {n} giorni"], en: ["overdue by {n} day", "overdue by {n} days"],
    fr: ["en retard de {n} jour", "en retard de {n} jours"], es: ["vencida hace {n} día", "vencida hace {n} días"],
    de: ["seit {n} Tag überfällig", "seit {n} Tagen überfällig"],
    hr: ["isteklo prije {n} dan", "isteklo prije {n} dana", "isteklo prije {n} dana"],
    nl: ["{n} dag te laat", "{n} dagen te laat"] },
};
_PL.costi_tra = { it: ["tra {n} giorno", "tra {n} giorni"], en: ["in {n} day", "in {n} days"], fr: ["dans {n} jour", "dans {n} jours"],
  es: ["en {n} día", "en {n} días"], de: ["in {n} Tag", "in {n} Tagen"], hr: ["za {n} dan", "za {n} dana", "za {n} dana"], nl: ["over {n} dag", "over {n} dagen"] };
_PL.costi_interventi = { it: ["intervento", "interventi"], en: ["record", "records"], fr: ["intervention", "interventions"],
  es: ["intervención", "intervenciones"], de: ["Eintrag", "Einträge"], hr: ["zahvat", "zahvata", "zahvata"], nl: ["beurt", "beurten"] };
function _pl(n, key) {
  const f = _PL[key];
  if (!f) return String(n);
  const arr = f[_LANG] || f.it;
  const k = Math.abs(Number(n) || 0);
  if (_LANG === "hr") {
    const m = k % 100, d = k % 10;
    const i = (m === 1) ? 0 : ((d >= 2 && d <= 4 && (m < 12 || m > 14)) ? 1 : 2);
    return arr[i] || arr[arr.length - 1];
  }
  return arr[k === 1 ? 0 : 1];
}
/** giorno in cui una ricarica conta nei totali: quello di fine se passa la mezzanotte (è la regola
 *  dell'integrazione per Oggi/Settimana/Mese/Anno, coordinator._chg_date) */
function _giornoFine(r) {
  const d = String(r.data || ""), inizio = String(r.ora_inizio || ""), fine = String(r.ora_fine || "");
  const t = inizio && fine && fine < inizio ? Date.parse(d + "T12:00:00Z") : NaN;
  return isNaN(t) ? d : new Date(t + 86400000).toISOString().slice(0, 10);
}
/** testo non fidato (entità, zone, toponimi OSM, note) dentro innerHTML */
function _esc(v) {
  return String(v === null || v === undefined ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/** URL di immagine accettato: http(s), percorso assoluto o data:image; altrimenti "" */
function _safeUrl(u) {
  const s = String(u || "").trim();
  return /^(https?:\/\/|\/|data:image\/)/i.test(s) ? s : "";
}
/** comandi che il backend riserva agli amministratori */
const ADMIN_CMDS = ["reset_km", "reset_energia", "reset_costi", "csv", "export_data", "import_data", "notify_save"];
const _LOCALES = { it: "it-IT", en: "en-GB", fr: "fr-FR", es: "es-ES", de: "de-DE", hr: "hr-HR", nl: "nl-NL" };
function _loc() { return _LOCALES[_LANG] || "it-IT"; }
function _detectLang(hass) {
  const l = String((hass && hass.language) || "it").slice(0, 2).toLowerCase();
  return I18N[l] ? l : "it";
}

/** Traduit une chaîne IT (toasts, HTML dynamique) via UI/UI2/PHRASES. */
function _trText(raw) {
  if (raw == null || raw === "") return raw;
  if (_LANG === "it") return String(raw);
  try {
    const { R, P } = _uiIndex();
    const lang = _LANG;
    const tr = (text) => {
      if (!text) return text;
      const lead = (text.match(/^\s*/) || [""])[0];
      const trail = (text.match(/\s*$/) || [""])[0];
      const core = text.replace(/\s+/g, " ").trim();
      if (!core) return text;
      // dopo un numero sono unità, non parole ("137 mi" non è il mercoledì, "30 A" non è la preposizione);
      // "mi" e "km" restano tali anche da soli
      const unita = core.replace(/^[^\p{L}\p{N}]+/u, "").replace(/^[\d.,\s]+/u, "");
      if (/^(mi|km)$/.test(unita) || (unita === "A" && /\d/.test(core))) return text;
      let out = null, pre = "", suf = "";
      const ex = R[core] || R[core.toLowerCase()];
      if (ex) out = ex[lang] || ex.it || core;
      if (out === null) {
        let body = core.replace(/^[^\p{L}\p{N}]+/u, "").replace(/^[\d.,\s]+/u, "");
        pre = core.slice(0, core.length - body.length);
        let e = R[body] || R[body.toLowerCase()];
        if (!e) {
          const tail = body.replace(/[^\p{L}\p{N}]+$/u, "");
          if (tail) { e = R[tail] || R[tail.toLowerCase()]; if (e) suf = body.slice(tail.length); }
        }
        if (e) out = e[lang] || e.it || body;
      }
      if (out === null) return text;
      if (/[A-ZÀ-ÖØ-Þ]/.test(core) && core === core.toUpperCase()) out = out.toUpperCase();
      return lead + pre + out + suf + trail;
    };
    let v = tr(String(raw));
    for (const [re, map] of P) {
      const t = map[lang] || map.it;
      if (t) v = v.replace(re, t);
    }
    return v;
  } catch (e) {
    return String(raw);
  }
}

const REG_ALIAS = {
  "batteria_caricata_oggi": "pct_oggi_up",
  "batteria_kwh_disponibili": "battery_kwh",
  "batteria_minima_promemoria": "low_soc",
  "batteria_per_100km": "perc_per_100km",
  "batteria_persa_da_fermo_mese": "drain_mese",
  "batteria_persa_da_fermo_oggi": "drain_oggi",
  "batteria_scaricata_oggi": "pct_oggi_down",
  "avviso_pronto_per_partire": "notify_ready",
  "batteria_solo_senza_sole": "battery_night_only",
  "bilanciamento_casa": "home_balance",
  "bilanciamento_solare": "balance",
  "capacita_batteria": "capacity",
  "carica_orario_avvio": "charge_start_time",
  "carica_orario_stop": "charge_stop_time",
  "carica_programmata": "charge_sched",
  "co2_risparmiata": "co2",
  "consumo_per_zona": "consumo_zona",
  "costo_assicurazione": "assic_costo",
  "costo_colonnina": "price_public",
  "costo_energia_casa": "price_home",
  "costo_fotovoltaico": "price_solar",
  "costo_per_100_km": "cost_per_100km",
  "costo_per_km": "cost_per_km",
  "costo_ricarica_annuale": "cost_yearly",
  "costo_ricarica_corrente_stimato": "costo_corrente",
  "costo_ricarica_giornaliero": "cost_daily",
  "costo_ricarica_mensile": "cost_monthly",
  "costo_ricarica_settimanale": "cost_weekly",
  "costo_ricarica_totale": "cost_total",
  "efficienza_ricarica": "eff_ricarica",
  "energia_batteria_giornaliero": "batt_energy_daily",
  "energia_batteria_ultima_ricarica": "batteria_ultima",
  "energia_caricata_annuale": "wb_energy_yearly",
  "energia_caricata_casa_totale": "energia_casa_tot",
  "energia_caricata_fotovoltaico_totale": "fv_totale",
  "energia_caricata_giornaliera": "wb_energy_daily",
  "energia_caricata_mensile": "wb_energy_monthly",
  "energia_caricata_settimanale": "wb_energy_weekly",
  "energia_caricata_totale": "wb_energy_total",
  "filtro_anno_ricariche": "filtro_anno",
  "filtro_mese_ricariche": "filtro_mese",
  "filtro_periodo_ricariche": "filtro_periodo",
  "filtro_tipo_ricarica": "filtro_tipo",
  "km_annuali": "km_yearly",
  "km_giornalieri": "km_daily",
  "km_mensili": "km_monthly",
  "km_per_kwh": "eff_km_per_kwh",
  "kwh_per_100km": "eff_kwh_100km",
  "kwh_per_1_batteria": "kwh_per_1pct",
  "kwh_totali_consumati": "kwh_totali",
  "notifica_avvio_ricarica": "notify_start",
  "notifica_fine_ricarica": "notify_end",
  "obiettivo_ricarica": "target",
  "carica_intelligente": "smart_charge",
  "modalita_carica_intelligente": "smart_charge",
  "carica_minima_intelligente": "smart_min",
  "ora_completamento_ricarica": "ora_completamento",
  "orario_promemoria_scadenze": "notify_scadenze_time",
  "orario_riepilogo_giornaliero": "notify_summary_time",
  "perdite_ultima_ricarica": "perdite_ricarica",
  "prezzo_carburante": "fuel_price",
  "priorita_batteria_casa": "battery_priority",
  "promemoria_batteria_bassa": "low_soc",
  "promemoria_fine": "low_soc_end",
  "promemoria_inizio": "low_soc_start",
  "promemoria_scadenze": "notify_deadline",
  "prossima_scadenza": "scadenze",
  "ricaricato_fotovoltaico_mese": "fv_mese",
  "riepilogo_giornaliero": "notify_daily",
  "soh_ufficiale": "soh_official",
  "sperimentazione_gse": "gse",
  "statistiche_viaggi": "stat_viaggi",
  "tempo_ricarica_stimato": "tempo_ricarica",
  "tipo_ricarica_attuale": "tipo_ricarica",
  "viaggio_top_stop_del_mese": "viaggio_estremo",
  "wallbox_potenza": "wb_potenza",
  "wallbox_tempo_sessione": "wb_tempo_sessione",
};

/** i tipi sono salvati in italiano (il `value` delle option): a video vanno nella lingua scelta */
const TIPI_TXT = new Map([["Casa", "opt_casa"], ["Fotovoltaico", "opt_fotovoltaico"], ["Pubblica", "opt_pubblica"],
  ["Manuale", "opt_manuale"], ["Tagliando", "opt_tagliando"], ["Cambio gomme", "opt_cambio_gomme"],
  ["Riparazione", "opt_riparazione"], ["Altro", "opt_altro"]]);

// ------------------------------------------------------------------ icone: un solo disegno a tratto
const ICONE = {
  adesso: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10",
  ricarica: "M13 3 5 13.5h6L10 21l8-10.5h-6z",
  viaggi: "M7 21 10 3M17 21 14 3M12 7v2M12 12v2M12 17v2",
  auto: "M4 16v-4l2-5.5h12l2 5.5v4M3.5 12h17M4 16h16M6.5 16v2.5M17.5 16v2.5M7.5 14h.5M16 14h.5",
  imposta: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  spina: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  calendario: "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
  linee: "M4 4v16h16M8 15l3.5-4 3 2.5L19 8",
  barre: "M5 20v-7M12 20V5M19 20v-11",
  batteria: "M3 8h15v9H3zM18 11h3v3h-3M6.5 11v3M10 11v3",
  chiave: "M14.5 4.5a4.5 4.5 0 0 0-4.8 6.3L4 16.5 7.5 20l5.7-5.7a4.5 4.5 0 0 0 6.3-4.8l-3 3-3-.5-.5-3z",
  monete: "M12 4.5c3.9 0 7 1.1 7 2.5s-3.1 2.5-7 2.5S5 8.4 5 7s3.1-2.5 7-2.5zM5 7v10c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V7M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5",
  ripeti: "M17 3l3 3-3 3M4 12V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 12v3a3 3 0 0 1-3 3H4",
  ingranaggio: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1",
  sole: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  luna: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
  aggiorna: "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5",
  clacson: "M4 10v4h3l8 5V5l-8 5zM18 9.5a4 4 0 0 1 0 5",
  faro: "M13 5c-4 0-7 3-7 7s3 7 7 7zM17 8h4M17 12h4M17 16h4",
  clima: "M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4 12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5",
  luogo: "M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  mappa: "M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7zM9 4v13M15 7v13",
  scarica: "M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14",
  carica: "M12 16V5M7.5 9 12 4.5 16.5 9M5 20h14",
  cestino: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5",
  matita: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
  separa: "M6 4v4c0 4 6 4 6 8v4M18 4v4c0 4-6 4-6 8",
  piu: "M12 5v14M5 12h14",
  spunta: "M5 12.5 10 17.5 19 7",
  avviso: "M12 4 2.8 20h18.4zM12 10v4M12 17v.5",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.5v.5",
  chiudi: "M6 6l12 12M18 6 6 18",
  salva: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  avvia: "M8 5l11 7-11 7z",
  ferma: "M6 6h12v12H6z",
  sinistra: "M15 5l-7 7 7 7",
  destra: "M9 5l7 7-7 7",
  bandiera: "M5 21V4h13l-2.5 4 2.5 4H5",
  campana: "M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21.5h4",
  file: "M6 3h8l5 5v13H6zM14 3v5h5",
  orologio: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2",
  lucchetto: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
};
/** icona SVG decorativa (il nome del controllo lo dà il testo o aria-label): _ico("spina", 20) */
function _ico(nome, lato = 18) {
  return `<svg class="ico" viewBox="0 0 24 24" width="${lato}" height="${lato}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${ICONE[nome] || ICONE.info}"/></svg>`;
}

// ------------------------------------------------------------------ orari nel fuso di Home Assistant
const _DTF = {};
function _parti(ms, tz) {
  const k = tz || "";
  const f = _DTF[k] || (_DTF[k] = new Intl.DateTimeFormat("en-US", { timeZone: tz || undefined, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }));
  const o = {};
  for (const p of f.formatToParts(ms)) if (p.type !== "literal") o[p.type] = +p.value;
  return o;
}
/** minuti di scarto del fuso in quell'istante, in ms */
function _scarto(ms, tz) {
  const p = _parti(ms, tz);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000;
}
/** data "2026-10-14" e ora "07:40" scritte dal pannello HA (senza fuso) → epoch in ms */
function _epoch(data, ora, tz) {
  const m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(String(data || ""));
  if (!m) return NaN;
  const [h, mi] = /^\d\d?:\d\d/.test(ora || "") ? ora.split(":") : [m[4] || 0, m[5] || 0];
  const u = Date.UTC(+m[1], m[2] - 1, +m[3], +h, +mi);
  const t = u - _scarto(u, tz);
  return u - _scarto(t, tz);
}
const _due = (n) => String(n).padStart(2, "0");
/** il giorno di calendario n giorni dopo "AAAA-MM-GG": a blocchi di 24 ore il cambio dell'ora ne salta uno */
/** il numero e la sua unità non si spezzano a capo; una durata lunga va a capo solo fra le ore e i minuti */
function _unito(s) {
  return String(s).replace(/(\d)[ \xa0](?=(?:kWh|kW|km|mi|W|A|V|°C|bar|%|€|£|h|min|s)(?![\p{L}\p{N}]))/gu, "$1\xa0");
}
const _piuGiorni = (g, n) => new Date(Date.parse(g + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
/** formattatori in cache per lingua e opzioni: crearne uno costa più che usarlo */
const _dtf = (loc, o) => { const k = "f|" + loc + JSON.stringify(o); return _DTF[k] || (_DTF[k] = new Intl.DateTimeFormat(loc, o)); };
function _hhmm(ms, tz) { const p = _parti(ms, tz); return `${_due(p.hour)}:${_due(p.minute)}`; }
function _giornoDi(ms, tz) { const p = _parti(ms, tz); return `${p.year}-${_due(p.month)}-${_due(p.day)}`; }
/** ore intere fra t0 e t1: [{t, h, forte, mezzanotte}]; il passaggio all'ora legale segue l'orologio */
function _oreAsse(t0, t1, tz, passo = 3) {
  const p = _parti(t0, tz);
  let t = Math.floor(t0 / 60000) * 60000 + ((60 - p.minute) % 60) * 60000;
  if (t < t0) t += 3600000;
  const out = [];
  for (; t <= t1; t += 3600000) {
    const h = _parti(t, tz).hour;
    out.push({ t, h, forte: h % passo === 0, mezzanotte: h === 0 });
  }
  return out;
}
/** stima della larghezza di un testo da 12 px: basta per non sovrapporre le etichette */
const _largo = (s) => Math.ceil(String(s).length * 6.7) + 4;
/** etichette su corsie che non si toccano mai: prova le posizioni in ordine, altrimenti rinuncia */
function _corsie(W) {
  const occupate = {};
  // sinistra: quanto una scritta può sporgere a sinistra del disegno (nella colonna dei nomi);
  // margine e w: per le scritte corte che devono stare fra due tratti vicini
  const posto = (corsia, testo, posizioni, { sinistra = 0, margine = 4, w = _largo(testo) } = {}) => {
    const l = occupate[corsia] || (occupate[corsia] = []);
    for (const [x, ancora] of posizioni) {
      let x0 = ancora === "end" ? x - w : ancora === "middle" ? x - w / 2 : x;
      x0 = Math.max(-sinistra, Math.min(W - w, x0));
      if (w <= W && !l.some(([a, b]) => x0 < b + margine && x0 + w > a - margine)) { l.push([x0, x0 + w]); return x0; }
    }
    return null;
  };
  /** spazio già preso da un tratto del disegno */
  posto.occupa = (corsia, x0, x1) => (occupate[corsia] || (occupate[corsia] = [])).push([x0, x1]);
  /** per provare un gruppo di scritte insieme: segna() torna la funzione che lo disfa */
  posto.segna = () => {
    const prima = Object.entries(occupate).map(([k, v]) => [k, v.length]);
    return () => { for (const k in occupate) occupate[k].length = (prima.find(([c]) => c === k) || [k, 0])[1]; };
  };
  return posto;
}
/** asse orario comune (tracciato, finestra di ricarica, partenze): filetti e ore in SVG */
function _svgAsse(t0, t1, W, y0, y1, tz, loc, soloOre) {
  const x = (t) => ((t - t0) / (t1 - t0)) * W;
  const passo = W < 480 ? 6 : 3;
  const posto = _corsie(W);
  const ore = _oreAsse(t0, t1, tz, passo);
  let s = ore.map((o) => `<line class="${o.forte ? "asse-forte" : "asse-ora"}" x1="${x(o.t).toFixed(1)}" x2="${x(o.t).toFixed(1)}" y1="${y0}" y2="${y1}"/>`).join("");
  // prima la mezzanotte, col giorno: se due etichette si toccano resta lei
  for (const o of [...ore.filter((o) => o.mezzanotte), ...ore.filter((o) => o.forte && !o.mezzanotte)]) {
    const testo = o.mezzanotte && !soloOre
      ? new Intl.DateTimeFormat(loc, { timeZone: tz || undefined, weekday: "short", day: "numeric" }).format(o.t)
      : `${_due(o.h)}`;
    const px = posto("asse", testo, [[x(o.t), "middle"]]);
    if (px !== null) s += `<text class="tr-muto" x="${px.toFixed(1)}" y="${y1 + 14}">${_esc(testo)}</text>`;
  }
  return s;
}

// ------------------------------------------------------------------ grafici (nome, riassunto, dati in tabella)
function _grafDati(testate, righe) {
  return `<details class="apri" data-dati><summary>${_t("u_dati")}</summary><div class="scorri"><table><tr>${testate.map((t) => `<th scope="col">${_esc(t)}</th>`).join("")}</tr>${righe.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${_esc(c)}</td>` : `<th scope="row">${_esc(c)}</th>`)).join("")}</tr>`).join("")}</table></div></details>`;
}
/** barre verticali: dati [{et, v, testo?, breve?}]; breve = scritta sopra la barra, testo = tabella e voce */
function _grafBarre(dati, { titolo = "", unita = "", alt = 120, colonne = ["", ""], extra = null } = {}) {
  const max = Math.max(0, ...dati.map((d) => d.v || 0)) || 1;
  const testo = (d) => d.testo ?? String(d.v);
  const riassunto = `${titolo}: ${dati.map((d) => `${d.et} ${testo(d)} ${unita}`.trim()).join(", ")}`;
  return `<figure class="graf" style="--alt:${alt}px"><div class="barre" role="img" aria-label="${_esc(riassunto)}">${dati.map((d, i) => `<div class="colonna" style="--n:${i}"><b>${d.v ? _esc(d.breve ?? testo(d)) : ""}</b><i style="height:${Math.round(((d.v || 0) / max) * 80)}%"></i></div>`).join("")}</div><div class="etichette" aria-hidden="true">${dati.map((d) => `<span>${_esc(d.et)}</span>`).join("")}</div>${_grafDati(colonne, dati.map((d, i) => [d.et, `${testo(d)} ${unita}`.trim(), ...(extra ? [extra[i]] : [])]))}</figure>`;
}
/** linee: serie [{nome, colore, punti: [numero|null]}] sulle stesse ascisse \`etichette\` */
function _grafLinee(serie, etichette, { titolo = "", unita = "", alt = 120 } = {}) {
  const tutti = serie.flatMap((s) => s.punti).filter((v) => v !== null && !isNaN(v));
  const min = Math.min(0, ...tutti), max = Math.max(1e-9, ...tutti);
  const x = (i) => (etichette.length > 1 ? (i / (etichette.length - 1)) * 100 : 50);
  const y = (v) => 100 - ((v - min) / (max - min || 1)) * 100;
  const riassunto = `${titolo}: ${serie.map((s) => `${s.nome} ${s.punti.filter((v) => v !== null).join(", ")} ${unita}`).join("; ")}`;
  return `<figure class="graf" style="--alt:${alt}px"><svg class="linee" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="${_esc(riassunto)}">${serie.map((s) => `<polyline fill="none" stroke="${s.colore || "var(--txt)"}" stroke-width="2" vector-effect="non-scaling-stroke" points="${s.punti.map((v, i) => (v === null || isNaN(v) ? "" : `${x(i).toFixed(2)},${y(v).toFixed(2)}`)).join(" ")}"/>`).join("")}</svg><div class="etichette" aria-hidden="true">${etichette.map((e) => `<span>${_esc(e)}</span>`).join("")}</div>${_grafDati(["", ...serie.map((s) => s.nome)], etichette.map((e, i) => [e, ...serie.map((s) => (s.punti[i] === null ? "—" : `${s.punti[i]} ${unita}`))]))}</figure>`;
}
/** barra impilata al posto della ciambella: parti [{nome, v, colore, testo}]; la legenda è la tabella */
function _grafImpilata(parti, { titolo = "" } = {}) {
  const tot = parti.reduce((a, p) => a + (p.v || 0), 0);
  const pct = (p) => (tot > 0 ? Math.round(((p.v || 0) / tot) * 100) : 0);
  const riassunto = `${titolo}: ${parti.map((p) => `${p.nome} ${pct(p)}%`).join(", ")}`;
  return `<figure class="graf"><div class="impilata" role="img" aria-label="${_esc(riassunto)}">${parti.filter((p) => p.v > 0).map((p) => `<i style="width:${((p.v / tot) * 100).toFixed(2)}%;background:${p.colore}"></i>`).join("")}</div><div class="legenda">${parti.map((p) => `<div><i style="background:${p.colore}"></i><span>${_esc(p.nome)}</span><span>${_esc(p.testo || "")} · ${pct(p)}%</span></div>`).join("")}</div></figure>`;
}

class RenaultEvCenterPanel extends HTMLElement {
  /** Se la versione servita (config della card) differisce dalla mia, ricarica la pagina una volta. */
  _checkVersion(serverVer) {
    if (_recVerChecked) return;
    _recVerChecked = true;
    console.info(`Renault EV Center: JS ${REC_VER} · integrazione ${serverVer || "non dichiarata"}`);
    // 1) la config della card dichiara la versione dell'integrazione (fonte affidabile)
    if (serverVer) {
      if (serverVer !== REC_VER) this._reloadOnce(serverVer);
      return;
    }
    // 2) niente version in config (dashboard creata da versioni vecchie): lascia lavorare
    //    _startVersionWatch(), che legge l'attributo del sensore via websocket.
  }
  /**
   * Auto-refresh: la versione arriva via **websocket** nell'attributo `version` del sensore
   * <name>_prossima_scadenza. Affidabile: nessuna cache HTTP/Service Worker di mezzo.
   * Il fetch resta come ripiego per integrazioni vecchie (senza l'attributo).
   */
  _startVersionWatch() {
    if (this._verTimer) return;
    const check = () => {
      try {
        // entità risolta a ogni giro: non dipende da quando parte il watcher
        const st = this._cfg && this._hass && this._hass.states
          ? this._hass.states[this._sid("prossima_scadenza")] : null;
        const v = st && st.attributes ? st.attributes.version : null;
        if (v) {                       // websocket: dato sempre fresco
          if (v !== REC_VER) this._reloadOnce(v);
          return;
        }
      } catch (e) { /* ignore */ }
      // ripiego: rilegge il file servito
      fetch(`/renault_ev_center/www/renault-ev-center-panel.js?ts=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.text() : ""))
        .then((t) => {
          const m = t && t.match(/const REC_VER = "([^"]+)"/);
          if (m && m[1] !== REC_VER) this._reloadOnce(m[1]);
        })
        .catch(() => {});
    };
    this._verTimer = setInterval(check, 60000); // 1 minuto
    this._verT = setTimeout(check, 3000);
  }
  connectedCallback() {
    this._offline = false;
    if (!this._cfg) return;
    this._startVersionWatch();
    // stato arrivato mentre ero staccato: ridisegno
    if (this._built && this._hass && this._hass.states !== this._drawnStates) this._scheduleDraw();
  }
  disconnectedCallback() {
    this._offline = true;
    clearInterval(this._verTimer); this._verTimer = null;
    clearTimeout(this._verT);
    clearTimeout(this._drawT); this._drawT = null;
    clearTimeout(this._mapT);
    clearTimeout(this._toastT);
    // senza il suo timer il messaggio resterebbe fisso al rientro
    const toast = this.shadowRoot && this.shadowRoot.getElementById("toast");
    if (toast) toast.classList.remove("show");
    this._mapTs = 0;
  }
  _reloadOnce(ver) {
    try {
      const key = "rec_ver_" + ver;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch (e) { /* storage negato: meglio ricaricare una volta in più che restare vecchi */ }
    console.info(`Renault EV Center: aggiorno da ${REC_VER} a ${ver}`);
    // cache-bust: cambia l'URL, così il browser non ripesca la pagina dalla cache
    try {
      const u = new URL(location.href);
      u.searchParams.set("_recv", ver);
      location.replace(u.toString());
      return;
    } catch (e) { /* URL non manipolabile: fallback */ }
    location.reload();
  }
  setConfig(config) {
    if (!config) config = {};
    const name = config.name || "Megane";
    this._cfg = {
      name,
      car: config.car || this._slug(name),
      entryId: config.entry_id || "",
      image: config.image || "/renault_ev_center/images/custom.png",
      imageFallback: config.imageFallback || "",
      notify: config.notify || "",
      overrides: config.overrides || {},
      capacity: config.capacity || 60,
      wallbox: config.wallbox !== false,     // profilo base → false: niente pagina Wallbox
      profile: config.profile || "",
    model: config.model || "",
    };
    this._page = localStorage.getItem("rec_panel_page") || "p1";
    this._theme = localStorage.getItem("rec_panel_theme") || "ev";
    this._mode = localStorage.getItem("rec_panel_mode") || "dark";
    this._built = false;
    clearTimeout(this._drawT);
    this._drawT = null;
    this._lastDraw = 0;
    this._drawnStates = null;
    this._entryId = this._cfg.entryId;
    this._dirty = new Set();   // campi modificati e non ancora salvati
    this._regM = null;        // unique_id/translation_key -> entity_id (registro)
    this._regOwn = null;      // stessa mappa limitata alla famiglia di questa card
    this._regIds = null;      // tutte le entità dell'integrazione (escluse da _car)
    this._regSingle = true;   // una sola entry: la mappa globale non è ambigua
    this._regAsked = false;
    this._regPfx = null;
    this._pfxV = null;
    // SOLO ORA: queste usano this._cfg, quindi vanno dopo la sua assegnazione
    this._checkVersion(config.version);
    this._startVersionWatch();
  }

  _translateDom() {
    if (!this.shadowRoot) return;
    try {
      const w = document.createTreeWalker(this.shadowRoot, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const su = n.parentNode;
        // né il CSS né i testi già nella lingua giusta (iniziali dei giorni, mesi abbreviati)
        if (su && (su.nodeName === "STYLE" || (su.closest && su.closest("[data-notr]")))) continue;
        const v = _trText(n.nodeValue);
        if (v !== n.nodeValue) n.nodeValue = v;
      }
      this.shadowRoot.querySelectorAll("[title],[placeholder],[aria-label]").forEach((el) => {
        ["title", "placeholder", "aria-label"].forEach((a) => {
          const v = el.getAttribute(a);
          const t = _trText(v);
          if (t !== v) el.setAttribute(a, t);
        });
      });
    } catch (e) { /* noop */ }
  }

  set hass(hass) {
    this._hass = hass;
    this._loadReg();
    try {
      const _lang = localStorage.getItem("rec_lang") || _detectLang(hass);
      if (_lang !== _LANG) { _LANG = I18N[_lang] ? _lang : "it"; this._built = false; }
      if (!this._built) { this._build(); this._translateDom(); }
      else {
        // le card incorporate (mappa, grafici) ricevono sempre lo stato nuovo
        for (const c of [this._mapCard, this._wbChart, this._tempChart]) if (c) c.hass = hass;
        if (this._needsDraw()) this._scheduleDraw();
      }
    } catch (e) { this._showError(e); }
  }
  /** al massimo un ridisegno al secondo; il timer legge sempre l'ultimo stato */
  _scheduleDraw() {
    if (this._drawT || this._offline) return;
    const wait = Math.max(0, Math.min(1000, 1000 - (Date.now() - this._lastDraw)));
    this._drawT = setTimeout(() => {
      this._drawT = null;
      try {
        if (!PAGES()[this._page] || !this._pages().some(([id]) => id === this._page)) this._page = "p1";
        this._update();   // traduce anche il DOM
      } catch (e) { this._showError(e); }
    }, wait);
  }
  /** falso solo se è certo che è cambiato qualcosa che il pannello non legge */
  _needsDraw() {
    const a = this._drawnStates, b = this._hass.states;
    if (!a || this._drawnUser !== this._hass.user || Date.now() - this._lastDraw > 60000) return true;
    if (a === b) return false;
    if (!this._regIds) return true;   // senza registro non so cosa è mio
    const reg = this._hass.entities || {};
    const dev = this._carDevice();
    const mine = new Set(Object.values(this._cfg.overrides));
    const prog = this._sensorByPrefix("programmazione");
    const home = prog && prog.attributes && prog.attributes.home;
    if (home && home.sensor) mine.add(home.sensor);
    if (prog && prog.attributes && prog.attributes.plug_entity) mine.add(prog.attributes.plug_entity);
    const slugs = [this._slug(this._cfg.car), this._slug(this._cfg.name), (this._pfx() || "").split(".")[1]].filter(Boolean);
    const relevant = (id) => this._regIds.has(id) || mine.has(id)
      || /^(automation|zone|weather|device_tracker)\./.test(id)
      || /wallbox|megane|ricaric|km_giornalieri|_pressure$/.test(id)
      || slugs.some((s) => id.slice(id.indexOf(".") + 1).startsWith(s))
      || !!(reg[id] && (reg[id].platform === "renault" || (dev && reg[id].device_id === dev)));
    for (const id in b) if (a[id] !== b[id] && relevant(id)) return true;
    for (const id in a) if (!(id in b) && relevant(id)) return true;
    return false;
  }

  _showError(e) {
    try {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      console.error("Renault EV Center:", e);   // i dettagli restano in console
      this.shadowRoot.innerHTML = `<div style="padding:16px;background:#1a0f12;color:#f87171;font-size:13px">Renault EV Center: ${_esc(_t("err_panel"))}</div>`;
    } catch (e2) { /* noop */ }
  }

  // ------------------------------------------------------------- pagine visibili
  /** profilo base: niente pagina Wallbox */
  _navItems() {
    const noWb = this._cfg.wallbox === false;
    return NAV.filter(([id]) => !(noWb && id === "p11"));
  }
  _pages() {
    const noWb = this._cfg.wallbox === false;
    return Object.entries(PAGES()).filter(([id]) => !(noWb && id === "p11"));
  }
  getCardSize() { return 12; }

  // ------------------------------------------------------------- helpers
  _slug(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }
  _ov(k) { return this._cfg.overrides[k]; }
  /** primo stato definito tra candidati */
  _st(...cands) {
    for (const c of cands) {
      const id = typeof c === "string" ? c : null;
      if (!id) continue;
      const s = this._hass.states[id];
      if (s && s.state !== "unavailable" && s.state !== "unknown") return s;
    }
    return null;
  }
  /** prima ENTITÀ tra i candidati, ignorando lo stato: i `button.` sono sempre "unknown"
   *  (una "unavailable" viene scelta solo se non c'è altro: l'errore di HA si vedrà) */
  _cmdEnt(...cands) {
    const found = cands.map((id) => (typeof id === "string" ? this._hass.states[id] : null)).filter(Boolean);
    return found.find((s) => s.state !== "unavailable") || found[0] || null;
  }
  _num(...cands) {
    const s = this._st(...cands);
    if (!s) return null;
    const v = parseFloat(String(s.state).replace(",", "."));
    return isNaN(v) ? null : v;
  }
  /** kWh da un sensore di energia: alcune wallbox espongono i contatori in Wh. */
  _kwhE(...cands) {
    const s = this._st(...cands);
    if (!s) return null;
    const v = parseFloat(String(s.state).replace(",", "."));
    if (isNaN(v)) return null;
    const u = String((s.attributes && s.attributes.unit_of_measurement) || "").trim().toLowerCase();
    return u === "wh" ? v / 1000 : v;
  }
  /** potenza in kW: la pinza (Shelly EM) e molte wallbox la espongono in W, non in kW. */
  _kwS(s) {
    if (!s) return null;
    const v = parseFloat(String(s.state).replace(",", "."));
    if (isNaN(v)) return null;
    const u = String((s.attributes && s.attributes.unit_of_measurement) || "").trim().toLowerCase();
    if (u === "w") return v / 1000;
    if (u === "mw") return v * 1000;
    if (u === "kw") return v;
    return Math.abs(v) > 100 ? v / 1000 : v;  // senza unità: oltre 100 è quasi certamente W
  }
  _attrAny(state, keys) {
    if (!state || !state.attributes) return null;
    const norm = (k) => this._slug(k);
    const map = {};
    for (const [k, v] of Object.entries(state.attributes)) map[norm(k)] = v;
    for (const k of keys) { const v = map[norm(k)]; if (v !== undefined && v !== null) return v; }
    return null;
  }
  _list(...cands) {
    const s = this._st(...cands);
    const v = s ? this._attrAny(s, ["list", "items", "trips", "days", "viaggi", "ricariche", "data", "rows", "righe", "rotte"]) : null;
    return Array.isArray(v) ? v : [];
  }
  /** l'ultima ricarica registrata, qualunque sia il filtro di Ricariche: è la stessa di energia
   *  e costo (sensor.ultima_ricarica). Senza quegli attributi resta la prima riga dell'elenco */
  _ultimaRic() {
    const s = this._st(this._sid("ultima_ricarica"));
    const a = s && s.attributes;
    return a && a.data ? a : this._list(this._sid("lista_ricariche"))[0] || null;
  }
  /** tutte le ricariche esposte (le ultime 500, senza i filtri), dalla più recente */
  _tutteRicariche() {
    const s = this._st(this._sid("lista_ricariche"));
    const all = s && s.attributes && s.attributes.items_all;
    if (!Array.isArray(all)) return this._list(this._sid("lista_ricariche"));
    const k = (r) => `${r.data || ""} ${r.ora_inizio || ""}`;
    return [...all].sort((a, b) => k(b).localeCompare(k(a)));
  }
  _disp() {
    try {
      return {
        dist: localStorage.getItem("rec_dist_unit") || "km",
        cur: localStorage.getItem("rec_currency") || "EUR",
        fx: parseFloat(localStorage.getItem("rec_fx_gbp") || "0.86") || 0.86,
        dec: localStorage.getItem("rec_dec_sep") || "locale",
      };
    } catch (_) { return { dist: "km", cur: "EUR", fx: 0.86, dec: "locale" }; }
  }
  _locNum() {
    const d = this._disp().dec;
    if (d === "dot") return "en-US";
    if (d === "comma") return "it-IT";
    return _loc();
  }
  _fmt(v, dec = 1) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    // le migliaia si separano sempre, anche a quattro cifre (1.154,53 come 38.471): una regola sola
    return Number(v).toLocaleString(this._locNum(), { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" });
  }
  _i(v) { return v === null || v === undefined || isNaN(v) ? "—" : Math.round(Number(v)).toLocaleString(this._locNum(), { useGrouping: "always" }); }
  _distUnit() { return this._disp().dist === "mi" ? "mi" : "km"; }
  _moneyUnit() { return this._disp().cur === "GBP" ? "£" : "€"; }
  _distV(v) { if (v === null || v === undefined || isNaN(v)) return null; const n = Number(v); return this._disp().dist === "mi" ? n * 0.621371 : n; }
  _moneyV(v) { if (v === null || v === undefined || isNaN(v)) return null; const n = Number(v); return this._disp().cur === "GBP" ? n * this._disp().fx : n; }
  _fmtDist(v, dec = 1) { const n = this._distV(v); return n === null ? "—" : this._fmt(n, dec); }
  _fmtMoney(v, dec = 2) { const n = this._moneyV(v); return n === null ? "—" : this._fmt(n, dec); }
  _effUnit() { return this._disp().dist === "mi" ? "kWh/100mi" : "kWh/100km"; }
  _effV(v) { if (v === null || v === undefined || isNaN(v)) return null; const n = Number(v); return this._disp().dist === "mi" ? n / 0.621371 : n; }
  _fmtEff(v, dec = 1) { const n = this._effV(v); return n === null ? "—" : this._fmt(n, dec); }

  /** data nella lingua scelta, come in Panoramica ("14 ott 2026"); mai testo grezzo: finisce in innerHTML */
  _d(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return "—";
    const k = "data|" + _loc();
    const f = _DTF[k] || (_DTF[k] = new Intl.DateTimeFormat(_loc(), { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }));
    return f.format(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
  }
  /** giorno "AAAA-MM-GG" nel fuso di Home Assistant (toISOString darebbe quello UTC) */
  _dayKey(date = new Date()) {
    const timeZone = this._hass && this._hass.config && this._hass.config.time_zone;
    const fmt = (tz) => _dtf("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(date).reduce((o, p) => ({ ...o, [p.type]: p.value }), {});
    let p;
    try { p = fmt(timeZone || undefined); } catch (e) { p = fmt(undefined); }
    return `${p.year}-${p.month}-${p.day}`;
  }
  /** la chiave di n giorni fa, contata sul calendario (non a blocchi di 24 ore) */
  _daysAgo(n) {
    const [y, m, d] = this._dayKey().split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d - n)).toISOString().slice(0, 10);
  }
  _zn(z) {
    const s = String(z ?? "").trim();
    if (!s || s === "—" || s === "null" || s === "undefined") return "—";
    if (s === "home") return "Casa";
    if (s === "not_home") return "Fuori";
    return s.replace(/_/g, " ").replace(/^\w/, (m) => m.toUpperCase());
  }

  /** id entità integrazione: sensor.<slug>_<rest> */
  /** Prefisso REALE delle entità dell'integrazione (es. "sensor.renault_scenic").
   *  Se il nome scritto nella card non combacia (entry rinominata, slug diverso,
   *  card ritocata a mano) i sensori NON si trovano: lo scopriamo dal registro
   *  invece di indovinare. Se ci sono piu' famiglie (orfani di una entry
   *  cancellata) vince quella con le entità vive; a parità nessuna -> niente
   *  scelte a caso. */
  _pfx() {
    if (this._regPfx) return this._regPfx;      // dal registro: lingua-indipendente
    if (this._regSingle === false) {
      // piu' auto: mai scansione globale (sceglierebbe l'altra macchina)
      const st = this._hass ? this._hass.states : null;
      if (!st) return null;
      for (const p of [`sensor.${this._slug(this._cfg.name)}`, `sensor.${this._slug(this._cfg.car)}`]) {
        if (Object.keys(st).some((id) => id.startsWith(p + "_"))) return p;
      }
      return null;
    }
    if (this._pfxV && Date.now() - this._pfxT < 30000) return this._pfxV;
    const suff = "_tagliandi";           // ancoraggio: questo sensore esiste sempre
    const vivi = new Map();
    for (const id of Object.keys(this._hass.states)) {
      if (id.startsWith("sensor.") && id.endsWith(suff)) {
        const st = this._hass.states[id];
        const vivo = st && st.state !== "unavailable" && st.state !== "unknown" ? 1 : 0;
        vivi.set(id.slice(0, -suff.length), vivo);
      }
    }
    let best = null, bestN = 0, pari = false;
    for (const [p, n] of vivi) {
      if (n > bestN) { best = p; bestN = n; pari = false; }
      else if (n === bestN && p !== best) pari = true;
    }
    this._pfxV = bestN > 0 && !pari ? best : null;
    this._pfxT = Date.now();
    return this._pfxV;
  }

  /** Mappa degli id vera dal registro entità: serve perché HA crea gli entity_id
   *  dal nome TRADOTTO (sensor.<dispositivo>_last_charge su UI inglese), quindi
   *  costruirli a mano funziona solo in italiano. Una chiamata per caricamento. */
  _loadReg() {
    if (this._regAsked || !this._hass || !this._hass.callWS) return;
    this._regAsked = true;
    const nm = this._slug(this._cfg.name);
    const cm = this._slug(this._cfg.car);
    let eid = this._cfg.entryId || "";
    // Questa card risolve SOLO le entità della propria entry: con più auto la
    // mappa globale translation_key -> entity_id è ambigua (vince l'ultima).
    const own = (e) => {
      if (eid && e.config_entry_id) return e.config_entry_id === eid;
      const rest = String(e.entity_id).slice(String(e.entity_id).indexOf(".") + 1);
      return rest === nm || rest.startsWith(nm + "_") || rest === cm || rest.startsWith(cm + "_");
    };
    const live = (id) => {
      const s = this._hass.states[id];
      return !!s && s.state !== "unavailable" && s.state !== "unknown";
    };
    Promise.resolve(this._hass.callWS({ type: "config/entity_registry/list" })).then((list) => {
      // dashboard vecchie senza entry_id: lo dice il sensore col nome esatto della card
      if (!eid) {
        const tag = (list || []).filter((e) => e && e.platform === "renault_ev_center" && e.config_entry_id
          && String(e.entity_id).startsWith(`sensor.${nm}_`)
          && (e.translation_key === "tagliandi" || e.unique_id === `${e.config_entry_id}_tagliandi`
            || e.entity_id === `sensor.${nm}_tagliandi`));
        // altre lingue: id tradotto. Se "megane" combacia anche con "megane_e_tech" non si sceglie
        const a = tag.find((e) => e.entity_id === `sensor.${nm}_tagliandi`)
          || (new Set(tag.map((e) => e.config_entry_id)).size === 1 ? tag[0] : null);
        if (a) eid = this._entryId = a.config_entry_id;
      }
      const m = {};
      const mo = {};
      const ids = new Set();
      const fams = new Set();
      const put = (map, k, id) => {
        if (!(k in map) || (live(id) && !live(map[k]))) map[k] = id;
      };
      const key = (dom, k, id, isOwn) => {
        if (!k) return;
        const kk = `${dom}:${k}`;
        put(m, kk, id);
        if (isOwn) put(mo, kk, id);
      };
      let pfx = null;
      for (const e of (list || [])) {
        if (!e || e.platform !== "renault_ev_center" || !e.entity_id) continue;
        const id = String(e.entity_id);
        const dom = id.split(".")[0];
        const isOwn = own(e);
        ids.add(id);
        fams.add(e.config_entry_id || ("x:" + id.split(".")[1].split("_")[0]));
        if (e.translation_key) key(dom, e.translation_key, id, isOwn);
        if (e.unique_id) {
          const suf = String(e.unique_id).replace(/^[^_]+_/, "");
          key(dom, suf, id, isOwn);
          key(dom, suf.replace(/^(num|sel|sw)_/, ""), id, isOwn);
        }
        if (dom === "sensor" && isOwn) {
          if (pfx === null) pfx = id;
          else {
            let i = 0;
            while (i < pfx.length && i < id.length && pfx[i] === id[i]) i++;
            pfx = pfx.slice(0, i);
          }
        }
      }
      this._regM = m;
      this._regOwn = mo;
      this._regIds = ids;
      this._regSingle = fams.size <= 1;
      if (pfx) {
        const j = pfx.lastIndexOf("_");          // via la coda: resta "sensor.<prefisso>"
        pfx = j > 8 ? pfx.slice(0, j) : null;
      }
      this._regPfx = pfx;
      this._pfxV = null;
      this._built = false;                       // ricalcola i campi con gli id veri
      try { this._build(); this._translateDom(); } catch (e) { this._showError(e); }
    }).catch(() => { this._regM = null; this._regOwn = null; });
  }
  /** entity_id dal registro per dominio + chiave (translation_key o unique_id) */
  _regId(dom, key) {
    if (!key) return null;
    const k1 = `${dom}:${key}`;
    const k2 = REG_ALIAS[key] ? `${dom}:${REG_ALIAS[key]}` : "";
    // la mappa della card vince SEMPRE (con più auto è l'unica affidabile)
    const own = this._regOwn;
    if (own) {
      const r = own[k1] || (k2 && own[k2]);
      if (r) return r;
    }
    // globale solo se c'è una sola entry: con più auto sarebbe l'altra macchina
    if (this._regSingle === false) return null;
    const m = this._regM;
    if (!m) return null;
    return m[k1] || (k2 && m[k2]) || null;
  }

  /** id entita integrazione: <dom>.<slug(name)>_<rest>, o il prefisso REALE se non esiste */
  _eid(dom, rest) {
    const d = `${dom}.${this._slug(this._cfg.name)}_${rest}`;
    const st = this._hass ? this._hass.states : null;
    if (!st) return d;
    const cur = st[d];
    // entita col nome della card VIVA: è quella giusta (niente sorprese)
    if (cur && cur.state !== "unavailable" && cur.state !== "unknown") return d;
    // id "italiano" assente (UI in un'altra lingua): lo dice il registro
    const rid = this._regId(dom, rest);
    if (rid) return rid;
    // altrimenti vince la famiglia REALE di _pfx(). NB: `rest` qui può essere un
    // PREFISSO (es. "risparmio_totale_vs"), non un id completo: si restituisce il
    // prefisso senza pretendere che l'id esista già, altrimenti la ricerca per
    // prefisso (_sensorByPrefix) cade sul nome della card e i risparmi spariscono.
    const p = this._pfx();
    return p ? `${dom}.${p.split(".")[1]}_${rest}` : d;
  }
  _sid(rest) { return this._eid("sensor", rest); }
  _nid(rest) { return this._eid("number", rest); }
  _bid(rest) { return this._eid("binary_sensor", rest); }
  _swid(rest) { return this._eid("switch", rest); }
  _tid(rest) { return this._eid("time", rest); }
  _selid(rest) { return this._eid("select", rest); }
  _car(dom, rest) {
    const sfx = rest ? "_" + rest : "";
    const cands = [
      `${dom}.${this._slug(this._cfg.car)}${sfx}`,
      `${dom}.${this._slug(this._cfg.name)}${sfx}`,
    ];
    const st = this._hass ? this._hass.states : null;
    if (!st) return cands[0];
    // vince la prima VIVA: un'omonima morta (orfana di una entry cancellata) non
    // deve rubare il posto (era il caso del device_tracker senza lat/lon -> mappa
    // vuota ed errore "Expected value to be of type string")
    const vivo = (id) => { const s = st[id]; return !!s && s.state !== "unavailable" && s.state !== "unknown"; };
    for (const c of cands) if (vivo(c)) return c;
    // nome diverso da quello del device Renault: solo il device di QUESTA auto,
    // mai la prima entità della casa con la stessa coda
    const own = rest ? this._ofDevice(dom, rest).find(vivo) : null;
    return own || cands.find((c) => st[c]) || cands[0];
  }
  /** device_id di questa auto, dal registro HA; null se non è certo */
  _carDevice() {
    const reg = (this._hass && this._hass.entities) || {};
    const mapped = ["battery", "range", "odometer"]
      .map((k) => reg[this._ov(k)]).filter((e) => e && e.device_id);
    const dev = (list) => [...new Set(list.map((e) => e.device_id))];
    // contano le mappature sul device Renault: un odometro da OBD/MQTT non fa testo
    const ren = dev(mapped.filter((e) => e.platform === "renault"));
    if (ren.length) return ren.length === 1 ? ren[0] : null;
    // altrimenti vale se in casa c'è UNA sola auto Renault, o l'unico device mappato
    const all = this._renaultDevices();
    if (this._regSingle !== false && all.length === 1) return all[0];
    const other = dev(mapped);
    return other.length === 1 ? other[0] : null;
  }
  _renaultDevices() {
    const reg = (this._hass && this._hass.entities) || {};
    return [...new Set(Object.values(reg)
      .filter((e) => e && e.platform === "renault" && e.device_id).map((e) => e.device_id))];
  }
  /** entità del device dell'auto che finiscono con _<rest> (la più corta per prima) */
  _ofDevice(dom, rest) {
    const dev = this._carDevice();
    if (!dev) return [];
    const reg = this._hass.entities;
    return Object.keys(this._hass.states)
      .filter((id) => id.startsWith(dom + ".") && (!rest || id.endsWith("_" + rest))
        && reg[id] && reg[id].device_id === dev && !(this._regIds && this._regIds.has(id)))
      .sort((a, b) => a.length - b.length);
  }
  /** candidati per un COMANDO: solo entità col nome di questa auto o del suo device */
  _carCmd(dom, ...rests) {
    const out = [];
    for (const rest of rests.length ? rests : [""]) {
      const sfx = rest ? "_" + rest : "";
      out.push(`${dom}.${this._slug(this._cfg.car)}${sfx}`, `${dom}.${this._slug(this._cfg.name)}${sfx}`,
        ...this._ofDevice(dom, rest));
    }
    return out;
  }
  /** più auto in casa: gli id generici dei vecchi YAML non si sa di chi siano */
  _leg(id) {
    if (this._regSingle !== false && this._renaultDevices().length < 2) return id;
    const mine = [this._slug(this._cfg.car), this._slug(this._cfg.name)];
    return id.includes("megane") && mine.includes("megane") ? id : null;
  }
  _isAdmin() {
    const u = this._hass && this._hass.user;
    return !(u && u.is_admin === false);
  }

  /** chiamata servizio: toast di conferma solo a chiamata riuscita; risolve true/false */
  _call(domain, service, data, msg) {
    // comando immediato: l'esito si scrive anche accanto al pulsante premuto
    const esito = this._esito, fx = this._fx;
    this._esito = this._fx = null;
    const fallito = () => { if (esito) { esito.classList.add("errore"); esito.setAttribute("aria-live", "off"); this._testo(esito, this.shadowRoot.getElementById("toast").textContent); } };
    const payload = { ...(data || {}) };
    if (domain === "renault_ev_center" && this._entryId) payload.entry_id = this._entryId;
    // HA accetta il comando anche se il dispositivo è scollegato: non si annuncia un successo che non c'è
    const dest = typeof payload.entity_id === "string" && domain !== "renault_ev_center" ? this._hass.states[payload.entity_id] : null;
    if (dest && dest.state === "unavailable") { this._avvisa(_t("cmd_muto")); fallito(); return Promise.resolve(false); }
    let p;
    try { p = Promise.resolve(this._hass.callService(domain, service, payload)); }
    catch (e) { p = Promise.reject(e); }
    return p.then(() => {
      const testo = msg || `${domain}.${service} inviato`;
      this._toast(testo, false, !!esito);
      if (fx) this._scenaFx(fx);
      if (esito) { esito.classList.remove("errore"); esito.removeAttribute("aria-live"); this._testo(esito, `${_trText(testo)} · ${_hhmm(Date.now(), this._tz())}`); }
      return true;
    }).catch((err) => {
      this._toastErr(err);
      fallito();
      return false;
    });
  }
  /** avviso di cosa che non si può fare: stesso toast, segnato come errore e letto subito */
  _avvisa(text) {
    this._toast(text, true);
  }
  _toast(text, errore, muto) {
    const t = this.shadowRoot.getElementById("toast");
    if (!t) return;
    // ogni fatto si legge una volta: l'errore dalla regione "alert", l'esito scritto accanto
    // al pulsante dalla sua; il messaggio a scomparsa parla solo quando è l'unico
    t.setAttribute("aria-live", errore || muto ? "off" : "polite");
    t.textContent = _trText(text);
    t.classList.toggle("errore", !!errore);
    const al = this.shadowRoot.getElementById("allarme");
    if (al) al.textContent = errore ? t.textContent : "";
    t.classList.add("show");
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  /** errore vero di HA, senza passarlo dal traduttore */
  _toastErr(err) {
    const msg = (err && (err.message || (err.error && err.error.message)))
      || (typeof err === "string" ? err : "");
    // il messaggio vero di HA non passa dal traduttore
    this._toast("", true);
    const t = this.shadowRoot.getElementById("toast");
    if (t) t.textContent = msg || _t("toast_fail");
    const al = this.shadowRoot.getElementById("allarme");
    if (al && t) al.textContent = t.textContent;
  }

  // ------------------------------------------------------------- campi dati
  /** primo stato (opz. filtrato per dominio) la cui entity_id contiene tutte le parole */
  _findState(domain, ...words) {
    for (const id of Object.keys(this._hass.states)) {
      if (domain && !id.startsWith(domain + ".")) continue;
      // i sensori dell'integrazione non sono la wallbox ("_wallbox_tempo_sessione" contiene "temp")
      if ((this._regIds && this._regIds.has(id)) || /_wallbox_(tempo_sessione|potenza)$/.test(id)) continue;
      const low = id.toLowerCase();
      if (words.every((w) => low.includes(w))) return this._hass.states[id];
    }
    return null;
  }

  /** Zoe: è l'unica che riporta i 4 sensori di pressione (Renault ufficiale). */
  _isZoe() {
    const m = String((this._cfg && this._cfg.model) || "").toLowerCase();
    return m.startsWith("zoe")
      || String((this._cfg && this._cfg.image) || "").toLowerCase().includes("/zoe");
  }

  /** I 4 sensori di pressione del device Renault, se ci sono TUTTI. */
  _tyres() {
    const st = (this._hass && this._hass.states) || {};
    // solo i sensori di QUESTA auto: col suo nome o sul suo device
    const dev = this._carDevice();
    const reg = (this._hass && this._hass.entities) || {};
    const slugs = [this._slug(this._cfg.car), this._slug(this._cfg.name)];
    const ids = Object.keys(st).filter((id) => slugs.some((s) => id.startsWith(`sensor.${s}_`))
      || !!(dev && reg[id] && reg[id].device_id === dev));
    const out = {};
    for (const w of ["front_left", "front_right", "rear_left", "rear_right"]) {
      // la coda cambia con la versione dell'integrazione: _pressure o _tyre_pressure
      const sfx = ["_pressure", "_tyre_pressure", "_tire_pressure"].map((s) => "_" + w + s);
      const id = ids.find((e) => e.startsWith("sensor.") && sfx.some((s) => e.endsWith(s)));
      if (!id) return null;
      out[w] = st[id];
    }
    return out;
  }

  /** Pressione in bar: l'unità la sceglie HA (mbar di default). */
  _bar(s) {
    const f = { bar: 1, mbar: 0.001, hpa: 0.001, kpa: 0.01, psi: 0.0689476 }[
      String((s.attributes && s.attributes.unit_of_measurement) || "").trim().toLowerCase()];
    const v = parseFloat(s.state);
    return f && v > 0 ? v * f : null;
  }

  /** Blocco gomme: visibile solo con modello Zoe e tutti e 4 i sensori presenti. */
  _drawTyres(root) {
    const zoe = this._isZoe();
    const card = root.querySelector('[data-c="tyres"]');
    if (card) card.style.display = zoe ? "" : "none";
    const cfgCard = root.querySelector('[data-c="tyres-settings"]');
    if (cfgCard) cfgCard.style.display = zoe ? "" : "none";
    const box = root.querySelector('[data-c="tyre-rows"]');
    if (!box || !zoe) return;
    const t = this._tyres();
    const min = parseFloat((this._hass.states[this._nid("tyre_min_bar")] || {}).state);
    const soglia = isNaN(min) ? 2.2 : min;
    const rows = t ? [
      ["front_left", "lbl_gomma_fl", "Ant. sx"],
      ["front_right", "lbl_gomma_fr", "Ant. dx"],
      ["rear_left", "lbl_gomma_rl", "Post. sx"],
      ["rear_right", "lbl_gomma_rr", "Post. dx"],
    ].map(([k, lbl, fb]) => {
      const bar = this._bar(t[k]);
      const low = bar !== null && bar < soglia;
      const valore = bar === null ? "—" : `${this._fmt(bar, 1)} bar`;
      return `<div class="row"><span>${_t(lbl, fb)}</span><b>${low ? `<span class="p1-bassa">${valore}<small>${_ico("avviso", 16)}${_t("p1_bassa")}</small></span>` : valore}</b></div>`;
    }).join("") : `<div style="color:var(--muted);font-size:12px">${_t("lrn_nessun_dato", "—")}</div>`;
    if (box.dataset.html !== rows) { box.dataset.html = rows; box.innerHTML = rows; }
  }
  _field(k) {
    const n = this._slug(this._cfg.name);
    const c = this._cfg.car;
    const S = this;
    switch (k) {
      // Panoramica
      // Gli override hanno PRIORITÀ ma NON cortocircuiano: se l'entità mappata
      // è sparita/rinominata si cade sui fallback invece di mostrare "-".
      case "batt": return S._num(S._ov("battery"), S._car("sensor", "battery"), S._car("sensor", "battery_level"), S._sid("batteria"));
      case "range": return S._num(S._ov("range"), S._car("sensor", "range_electric"), S._car("sensor", "battery_autonomy"), S._sid("autonomia_della_batteria"));
      case "odo": return S._num(S._ov("odometer"), S._car("sensor", "odometer"), S._sid("chilometraggio"));
      case "loc": {
        const s = S._st(S._ov("location"), S._car("device_tracker", "location"), S._sid("posizione"));
        return s ? (s.attributes.friendly_name || s.state) : null;
      }
      case "charging": return S._st(S._ov("charging"), S._bid("in_carica"), S._sid("stato_di_carica"), S._sid("stato_ricarica_attuale"), S._car("sensor", "battery_state"), S._car("sensor", "charging_mode"), `binary_sensor.wallbox_${c}`);
      case "plug": return S._st(...S._plugIds());
      case "batt_kwh": return S._num(S._sid("batteria_kwh_disponibili"), S._car("sensor", "battery_remaining_capacity"), S._car("sensor", "battery_available_energy"));
      case "km_oggi": {
        // priorità all'ODOMETRO (delta km giornaliero): è il dato reale dell'auto.
        // I km dei viaggi possono essere meno (trip non ancora chiusi).
        const odo = S._num(S._sid("km_giornalieri"), this._leg("sensor.km_giornalieri"), this._leg("sensor.megane_km_giornalieri"));
        if (odo !== null && odo > 0) return odo;
        const rows = S._list(S._sid("percorrenza"));
        const r = rows.find((x) => S._slug(String(x.nome ?? "")) === "oggi");
        const v = r ? (parseFloat(r.km) || 0) : null;
        if (v !== null && v > 0) return v;
        return S._num(S._sid("km_oggi_trip"));
      }
      case "kwh_oggi_k": {
        // l'energia dei soli viaggi di oggi, la stessa di Statistiche; il consumo da fermo si legge a parte.
        // Senza quella riga resta il sensore giornaliero, che comprende la sosta (e l'etichetta lo dice)
        const r = S._rigaOggi();
        if (r) return parseFloat(r.usati) || 0;
        const m = S._num(S._sid("battery_energy_daily_discharge"), this._leg("sensor.megane_battery_energy_daily_discharge"), S._sid("energia_batteria_giornaliero"), S._sid("kwh_usati_giorno"), S._sid("kwh_oggi"));
        return m === null ? null : Math.abs(m);
      }
      case "km_per_kwh": {
        const k = S._num(S._sid("km_per_kwh"), this._leg("sensor.megane_km_per_kwh"));
        if (k !== null && k > 0) return k;
        const e = S._field("kwh_100");
        return (typeof e === "number" && e > 0) ? 100 / e : null;
      }
      case "kwh_100": {
        const e = S._num(S._sid("kwh_per_100km"), S._sid("kwh_per_100_km"), this._leg("sensor.megane_kwh_per_100_km"));
        if (e !== null && e > 0) return e;
        const b = S._num(this._leg("sensor.megane_batteria_per_100_km"));
        return (b === null || b <= 0) ? e : b * (parseFloat(S._cfg.capacity) || 60) / 100;
      }
      case "kwh_tot": return S._num(S._sid("kwh_totali_consumati"), this._leg("sensor.megane_kwh_totali"));
      case "stat_km_tot": { const s = S._st(S._sid("statistiche_viaggi")); return s ? S._distV(S._attrAny(s, ["km_totali"])) : null; }
      case "stat_n_trip": { const s = S._st(S._sid("statistiche_viaggi")); return s ? S._attrAny(s, ["totale_viaggi", "n_trip"]) : null; }
      case "stat_eff": { const s = S._st(S._sid("statistiche_viaggi")); return s ? S._effV(S._attrAny(s, ["efficienza_media", "kwh_per_100km"])) : null; }
      case "costo_km": return S._num(S._sid("costo_per_km"), this._leg("sensor.costo_per_km_megane"));
      case "costo_100": {
        const c100 = S._num(S._sid("costo_per_100_km"), this._leg("sensor.costo_per_100_km_megane"));
        if (c100 !== null && c100 > 0) return c100;
        const k = S._field("costo_km");
        return (typeof k === "number" && k > 0) ? k * 100 : c100;
      }
      case "risp_netto_tot": {
        const vs = [S._field("risp_tot"), S._field("risp_tagliandi"), S._field("risp_bollo")].filter((v) => typeof v === "number");
        return vs.length ? vs.reduce((a, v) => a + v, 0) : null;
      }
      case "ricarica_oggi_pct": {
        // la percentuale delle stesse ricariche dei kWh accanto: quelle finite oggi, dal registro
        const oggi = _giornoDi(Date.now(), S._tz()), viste = S._tutteRicariche().filter((r) => _giornoFine(r) === oggi);
        const su = viste.map((r) => parseFloat(r.soc_end) - parseFloat(r.soc_start)), wb = S._field("kwh_oggi_wb");
        const kwh = viste.reduce((a, r) => a + (parseFloat(r.kwh ?? r.energia) || 0), 0);
        if (viste.length) return su.every((d) => d > 0) && (wb === null || Math.abs(kwh - wb) < 0.15) ? su.reduce((a, d) => a + d, 0) : null;
        // senza registro resta il sensore, che conta anche la ricarica in corso: allora niente percentuale
        return S._chargeOn() ? null : S._num(S._sid("batteria_caricata_oggi"), S._sid("battery_perc_giorno_charge"), this._leg("sensor.megane_battery_perc_giorno_charge"));
      }
      case "risp_tot": {
        const rv = S._rispNum("totale");
        if (rv !== null) return rv;
        const t = S._spesaTeo(S._field("odo"));
        const c = S._num(S._sid("costo_ricarica_totale"));
        return (t === null || c === null) ? null : t - c;
      }
      case "trip_attivo": {
        const s = S._st(S._sid("trip_attivo"));
        if (!s) return null;
        if (s.state === "on") return "Auto in movimento";
        // "parcheggiata" è un'affermazione: serve almeno sapere dove è o quanti km ha
        return S._zoneName() || S._field("odo") !== null ? "Auto parcheggiata" : null;
      }
      // Ultima ricarica / ricariche
      case "media_ult": {
        const r = S._ultimaRic();
        const v = r ? (r.potenza_media_kw ?? r.media_kw ?? r.potenza_media ?? r.power ?? null) : null;
        const n = S._num(S._sid("potenza_media_ultima_ricarica"), S._sid("media_kW"), S._sid("potenza_media_kw"));
        const wp = S._field("wb_potenza");
        return v ?? n ?? (typeof wp === "number" && wp > 0 ? wp : null);
      }
      case "ultima": return S._st(S._sid("ultima_ricarica"));
      case "ultima_data": {
        const r = S._ultimaRic();
        if (r) return `${this._d(r.data ?? r.giorno)}${r.ora_inizio ? " · " + r.ora_inizio : ""}`;
        const s = S._st(S._sid("ultima_data_ricarica"), this._leg("sensor.ultima_data_ricarica_megane"), this._leg("sensor.ultima_ricarica"));
        return s ? S._txt(s) : null;
      }
      case "batt_ult_pct": {
        const r = S._ultimaRic();
        const a = r ? (r.soc_start ?? r.soc_inizio ?? r.inizio ?? r.start ?? null) : null;
        const b = r ? (r.soc_end ?? r.soc_fine ?? r.fine ?? r.end ?? null) : null;
        if (a !== null && b !== null) return `${Math.round(a)}% → ${Math.round(b)}%`;
        const start = S._num(S._sid("soc_inizio_carica"), this._leg("sensor.megane_soc_inizio_carica"));
        const delta = S._num(S._sid("ultima_ricarica_delta_batteria"), "sensor.ultima_ricarica_delta_batteria");
        return (start === null || delta === null) ? null : `${Math.round(start)}% → ${Math.round(Math.min(100, start + Math.abs(delta)))}%`;
      }
      case "kwh_oggi_wb": return S._num(this._leg("sensor.megane_battery_energy_daily_charge"), S._sid("battery_energy_daily_charge"), S._sid("energia_caricata_giornaliera"), S._sid("wb_energy_oggi"), S._sid("ricariche_oggi"));
      case "kwh_sett_wb": return S._num(S._sid("energia_caricata_settimanale"), S._sid("wb_energy_settimana"), S._sid("ricariche_settimana"), this._leg("sensor.megane_battery_energy_weekly_charge"));
      case "kwh_mese_wb": return S._num(S._sid("energia_caricata_mensile"), S._sid("wb_energy_mese"), S._sid("ricariche_mese"), this._leg("sensor.megane_battery_energy_monthly_charge"));
      case "kwh_anno_wb": return S._num(S._sid("energia_caricata_annuale"), S._sid("wb_energy_anno"), S._sid("ricariche_anno"), this._leg("sensor.megane_battery_energy_yearly_charge"));
      case "costo_oggi": return S._num(S._sid("costo_ricarica_giornaliero"), S._sid("costo_ricarica_oggi"), this._leg("sensor.costo_ricarica_oggi"));
      case "costo_sett": return S._num(S._sid("costo_ricarica_settimanale"), S._sid("costo_ricarica_settimana"), this._leg("sensor.costo_ricarica_settimana"));
      case "costo_mese": return S._num(S._sid("costo_ricarica_mensile"), S._sid("costo_ricarica_mese"), this._leg("sensor.costo_ricarica_mese"));
      case "costo_anno": return S._num(S._sid("costo_ricarica_annuale"), S._sid("costo_ricarica_anno"), this._leg("sensor.costo_ricarica_anno"));
      case "lista_ric": return S._list(S._sid("lista_ricariche"));
      case "wb_potenza": return S._kwS(S._st(S._sid("wallbox_potenza")));
      case "tipo_ric": return S._st(S._sid("tipo_ricarica_attuale"), this._leg("sensor.megane_charger_type"), this._leg("sensor.megane_charging_mode"));
      case "tempo_ric": return S._st(S._sid("tempo_ricarica_stimato"), S._car("sensor", "remaining_charge_time"));
      case "ora_compl": return S._st(S._sid("ora_completamento_ricarica"), this._leg("sensor.ora_completamento_ricarica"), S._car("sensor", "remaining_charge_time"));
      case "costo_corr": return S._num(S._sid("costo_ricarica_corrente_stimato"), this._leg("sensor.costo_ricarica_corrente_stimato"));
      // Statistiche
      case "stats": return S._st(S._sid("statistiche_viaggi"));
      case "percorrenza": return S._st(S._sid("percorrenza"));
      case "storico": return S._list(S._sid("storico_giornaliero"));
      case "energia_casa": return S._num(S._sid("energia_caricata_casa_totale"), this._leg("sensor.megane_battery_energy_total_charge"));
      case "fv_tot": return S._num(S._sid("energia_caricata_fotovoltaico_totale"), this._leg("sensor.energia_caricata_fotovoltaico_totale"));
      case "fv_mese": return S._num(S._sid("ricaricato_fotovoltaico_mese"), this._leg("sensor.energia_caricata_fotovoltaico_mensile"));
      // Salute
      case "cap_nom": {
        const n = S._field("n_capacity");
        const st = typeof n === "string" ? S._hass.states[n] : null;
        const v = st ? parseFloat(st.state) : NaN;
        return isNaN(v) ? (parseFloat(S._cfg.capacity) || 60) : v;
      }
      case "cap_stim": {
        const nom = S._field("cap_nom");
        const n = (typeof nom === "number") ? nom : null;
        // SOH UFFICIALE della concessionaria PRIMA, poi quello stimato dalle cariche
        const soh = S._num(S._nid("soh_ufficiale"), S._sid("soh_stimato"), this._leg("sensor.megane_soh_stimato"));
        return (n !== null && soh !== null && soh > 0) ? Math.round(n * soh / 100 * 10) / 10 : null;
      }
      case "soh_off": return S._num(S._nid("soh_ufficiale"), this._leg("sensor.megane_soh_ufficiale"));
      // 0 = mai stimata (serve una ricarica a casa di almeno il 15%): non è un valore
      case "soh_est": { const v = S._num(S._sid("soh_stimato"), this._leg("sensor.megane_soh_stimato")); return v > 0 ? v : null; }
      case "kwh_1pct": return S._num(S._sid("kwh_per_1_batteria"), S._sid("kwh_per_1pct"), this._leg("sensor.megane_kwh_per_1"));
      // 0 = mai misurata (senza wallbox, o nessuna ricarica a casa): non è un valore
      case "eff_ric": { const v = S._num(S._sid("efficienza_ricarica"), this._leg("sensor.megane_efficienza")); return v > 0 ? v : null; }
      case "perdite": return S._st(S._sid("perdite_ultima_ricarica"));
      case "batt_ult": { const v = S._num(S._sid("energia_batteria_ultima_ricarica"), S._sid("energia_teorica_sessione"), this._leg("sensor.megane_energia_teorica_sessione")); return v > 0 ? v : null; }
      // senza misura della wallbox resta l'energia scritta nel record dell'ultima ricarica
      case "energia_ult": { const v = S._field("batt_ult") ?? S._num(S._sid("ultima_ricarica")); return v > 0 ? v : null; }
      // costo della ULTIMA ricarica (record), non quello stimato della carica in corso:
      // a carica finita costo_stimato = needed_kwh * prezzo = 0 e il box mostrava 0 €
      case "costo_ult": {
        const s = S._st(S._sid("ultima_ricarica"));
        const v = s ? S._attrAny(s, ["costo"]) : null;
        const n = v === null || v === undefined ? NaN : parseFloat(v);
        // senza ricarica registrata non c'è un costo: quello stimato è della PROSSIMA
        return isNaN(n) ? null : n;
      }
      case "rete_ult": { const s = S._st(S._sid("energia_batteria_ultima_ricarica")); const a = s ? S._attrAny(s, ["dalla_rete_kwh"]) : null; const v = a === null ? S._num(S._sid("ultima_ricarica")) : parseFloat(a); return v > 0 ? v : null; }
      case "dispersa_ult": { const s = S._st(S._sid("energia_batteria_ultima_ricarica")); const v = s ? S._attrAny(s, ["dispersa_kwh"]) : null; return v === null || S._field("batt_ult") === null ? null : parseFloat(v); }
      // Manutenzione
      case "tagliandi": return S._st(S._sid("tagliandi"));
      case "assic": return S._st(S._sid("assicurazione"));
      case "scadenze": return S._st(S._sid("prossima_scadenza"));
      case "teo_tagliandi": { const t = S._teoTagliandi(); return t ? t.tot : null; }
      case "spesa_tagliandi": { const a = S._confronto(); return a && typeof a.tagliandi_reale === "number" ? a.tagliandi_reale : S._num(S._sid("tagliandi")); }
      case "risp_tagliandi": { const a = S._confronto(); if (a) return typeof a.tagliandi === "number" ? a.tagliandi : null; const v0 = S._rispNum("tagliandi"); if (v0 !== null) return v0; const km = S._num(S._sid("chilometraggio"), S._ov("odometer"), S._car("sensor", "odometer")); const iv = S._num(S._sid("tagliandi")) === null ? null : (S._attrAny(S._st(S._sid("tagliandi")), ["intervallo_km"]) || 15000); const sp = S._num(S._sid("tagliandi")); return (km === null || iv === null || sp === null || iv <= 0) ? null : Math.floor(km / iv) * 450 - sp; }
      // col confronto presente vale solo la sua voce: senza il sensore bollo (manutenzione spenta)
      // _rispNum ripiega sul totale e il carburante veniva contato due volte
      case "risp_bollo": { const a = S._confronto(); if (a) return typeof a.bollo === "number" ? a.bollo : null; const v = S._rispNum("bollo"); return v !== null ? v : (S._ov("bollo_termico") ? S._num(S._ov("bollo_termico")) : null); }
      case "assic_costo": return S._num(S._nid("assic_costo"), S._nid("costo_assicurazione"));
      // Risparmi carburante: entità risparmio_* dell'integrazione, altrimenti calcolo client
      case "risp_mese": { const v = S._rispNum("mese"); return v !== null ? v : S._rispKm(S._num(S._sid("km_mensili")), S._num(S._sid("costo_ricarica_mensile"), S._sid("costo_ricarica_mese"))); }
      case "risp_anno": { const v = S._rispNum("anno"); return v !== null ? v : S._rispKm(S._num(S._sid("km_annuali")), S._num(S._sid("costo_ricarica_annuale"), S._sid("costo_ricarica_anno"))); }
      case "spesa_teorica": {
        if (S._ov("spesa_teorica")) return S._num(S._ov("spesa_teorica"));
        const st = S._sensorByPrefix("risparmio_totale_vs");
        const tt = st ? S._attrAny(st, ["termica_totale"]) : null;
        if (tt !== null) return tt;
        return S._spesaTeo(S._field("odo"));
      }
      case "costo_ric_tot": { const v = S._num(S._sid("costo_ricarica_totale")); if (v) return v; const st = S._sensorByPrefix("risparmio_totale_vs"); const e = st ? S._attrAny(st, ["elettrico_totale"]) : null; if (e !== null && e !== undefined && e !== 0) return e; return v === 0 ? 0 : (S._ov("costo_ric_tot") ? S._num(S._ov("costo_ric_tot")) : null); }
      // Extra
      case "drain": {
        // stesso perimetro dei kWh accanto: i viaggi di oggi, altrimenti il calo della batteria (sosta compresa)
        const r = S._rigaOggi();
        if (r) return Math.round((parseFloat(r.pct) || 0) * 10) / 10;
        const v = S._num(S._sid("batteria_scaricata_oggi"), S._sid("battery_perc_giorno_discharge"), this._leg("sensor.megane_battery_perc_giorno_discharge"));
        if (v !== null && Math.abs(v) > 0) return Math.round(Math.abs(v) * 10) / 10;
        const kwh = S._field("kwh_oggi_k");
        const cap = S._num(S._nid("capacita_batteria")) || parseFloat(S._cfg.capacity) || 60;
        if (typeof kwh === "number" && kwh > 0 && cap > 0) return Math.round(kwh / cap * 1000) / 10;
        return null;
      }
      case "perc_100km": {
        const v = S._num(S._sid("batteria_per_100km"), this._leg("sensor.megane_batteria_per_100_km"));
        if (v !== null && v > 0) return v;
        // ripiego: % consumata oggi sui km di oggi (dati reali della batteria)
        const km = S._field("km_oggi");
        const d = S._field("drain");
        return (typeof km === "number" && km > 0.5 && typeof d === "number") ? d / km * 100 : v;
      }
      case "vampire": return S._num(S._sid("batteria_persa_da_fermo_oggi"));
      case "drain_mese_pct": return S._num(S._sid("batteria_persa_da_fermo_mese"));
      case "temp_est": {
        const v = S._num(S._sid("temperatura_esterna"), S._sid("temp_esterna"));
        if (v !== null) return v;
        // fallback: temperatura attuale del meteo HA (weather.*)
        for (const id in S._hass.states) {
          if (!id.startsWith("weather.")) continue;
          const t = S._hass.states[id] && S._hass.states[id].attributes && S._hass.states[id].attributes.temperature;
          if (t !== null && t !== undefined && !isNaN(t)) return t;
        }
        return null;
      }
      case "co2": return S._st(S._sid("co2_risparmiata"));
      case "zona": return S._list(S._sid("consumo_per_zona"));
      case "topstop": return S._st(S._sid("viaggio_top_stop_del_mese"), S._sid("viaggio_top_stop"));
      // Extra p1/p10
      case "name": return S._cfg.name;
      case "notify": {
        const _pg = S._sensorByPrefix("programmazione");
        const _n = _pg && _pg.attributes ? _pg.attributes.notify_service : undefined;
        // vale quello dell'integrazione, anche vuoto; il resto solo se non lo dichiara
        return (_n ?? S._cfg.notify) || _ui("da configurare");
      }
      case "preavviso": { const pg = S._sensorByPrefix("programmazione"); const n = pg && pg.attributes ? pg.attributes.notify_days : null; return typeof n === "number" ? n : null; }
      // Impostazioni (entità di configurazione)
      case "n_price_home": return S._nid("costo_energia_casa");
      case "n_price_public": return S._nid("costo_colonnina");
      case "n_price_solar": return S._nid("costo_fotovoltaico");
      case "n_capacity": return S._nid("capacita_batteria");
      case "n_target": return S._nid("obiettivo_ricarica");
      case "n_smart_min": return S._nid("carica_minima_intelligente");
      case "n_soh": return S._nid("soh_ufficiale");
      case "n_assic": return S._nid("costo_assicurazione");
      case "n_prio": return S._nid("priorita_batteria_casa");
      case "n_fuel_price": return S._nid("prezzo_carburante");
      case "n_low_soc": return S._nid("batteria_minima_promemoria");
      case "n_tyre_min": return S._nid("tyre_min_bar");
      case "sw_start": return S._swid("notifica_avvio_ricarica");
      case "sw_end": return S._swid("notifica_fine_ricarica");
      case "sw_low": return S._swid("promemoria_batteria_bassa");
      case "sw_tyre": return S._swid("tyre_alert");
      case "sw_sched": return S._swid("carica_programmata");
      case "sw_bal": return S._swid("bilanciamento_solare");
      case "sw_night": return S._swid("batteria_solo_senza_sole");
      case "sw_home": return S._swid("bilanciamento_casa");
      case "sw_gse": return S._swid("sperimentazione_gse");
      case "t_start": return S._tid("carica_orario_avvio");
      case "t_start_v": {
        // priorità alla PROGRAMMAZIONE salvata (quella dell'automazione), non all'entità time
        const _pg = S._sensorByPrefix("programmazione");
        const _sc = (_pg && _pg.attributes && _pg.attributes.schedule)
          ? _pg.attributes.schedule.ricarica : null;
        if (_sc && _sc.attivo && _sc.inizio) return String(_sc.inizio).slice(0, 5);
        const s = S._st(S._tid("carica_orario_avvio"));
        return s && typeof s.state === "string" ? s.state.slice(0, 5) : null;
      }
      case "t_stop": return S._tid("carica_orario_stop");
      case "t_low_start": return S._tid("promemoria_inizio");
      case "t_low_end": return S._tid("promemoria_fine");
      case "t_sum": return S._tid("orario_riepilogo_giornaliero");
      case "t_dead": return S._tid("orario_promemoria_scadenze");
      case "sel_tipo": return S._selid("filtro_tipo_ricarica");
      case "sel_periodo": return S._selid("filtro_periodo_ricariche");
      case "sel_mese": return S._selid("filtro_mese_ricariche");
      case "sel_anno": return S._selid("filtro_anno_ricariche");
      default: return null;
    }
  }
  _txt(v) {
    if (v === null || v === undefined) return "-";
    if (typeof v === "object") {
      const s = v.state;
      return s === undefined || s === null || s === "unavailable" || s === "unknown" ? "-" : this._txt(s);
    }
    const s = String(v);
    const n = Number(s);
    // decimali col separatore della lingua (o scelto in Impostazioni); interi senza separatore migliaia
    if (s !== "" && !isNaN(n) && Number.isFinite(n)) {
      return Number.isInteger(n) ? s : n.toLocaleString(this._locNum(), { maximumFractionDigits: 10, useGrouping: "always" });
    }
    return s;
  }
  _f(k) { return this._txt(this._field(k)); }
  /** primo entity_id live per un campo KPI cliccabile */
  _ent(k) {
    const S = this;
    const cands = {
      charging: [S._car("binary_sensor", "in_carica"), S._sid("in_carica")],
      get plug() { return S._plugIds(); },   // getter: scorre gli stati, solo quando serve
      loc: [S._car("device_tracker", "posizione"), S._sid("posizione")],
      ora_compl: [S._sid("ora_completamento_ricarica"), S._car("sensor", "remaining_charge_time")],
      batt: [S._ov("battery"), S._car("sensor", "batteria"), S._car("sensor", "battery_level"), S._sid("batteria")],
      range: [S._ov("range"), S._car("sensor", "range_electric"), S._sid("autonomia_della_batteria")],
      odo: [S._ov("odometer"), S._car("sensor", "odometer"), S._sid("chilometraggio")],
      batt_kwh: [S._sid("batteria_kwh_disponibili"), S._car("sensor", "battery_remaining_capacity"), S._car("sensor", "battery_available_energy")],
      km_oggi: [S._sid("km_giornalieri"), this._leg("sensor.km_giornalieri")],
      kwh_oggi_k: [S._sid("battery_energy_daily_discharge"), this._leg("sensor.megane_battery_energy_daily_discharge"), S._sid("energia_batteria_giornaliero"), S._sid("batteria_scaricata_oggi")],
      drain: [S._sid("battery_perc_giorno_discharge"), this._leg("sensor.megane_battery_perc_giorno_discharge"), S._sid("batteria_scaricata_oggi")],
      km_per_kwh: [S._sid("km_per_kwh"), this._leg("sensor.megane_km_per_kwh")],
      kwh_100: [S._sid("kwh_per_100km"), this._leg("sensor.megane_kwh_per_100_km")],
      perc_100km: [S._sid("batteria_per_100km"), this._leg("sensor.megane_batteria_per_100_km")],
      costo_km: [S._sid("costo_per_km"), this._leg("sensor.costo_per_km_megane")],
      costo_100: [S._sid("costo_per_100_km"), this._leg("sensor.costo_per_100_km_megane")],
      kwh_tot: [S._sid("kwh_totali_consumati"), this._leg("sensor.megane_kwh_totali")],
      wb_potenza: [S._sid("wallbox_potenza"), "sensor.wallbox_instant_power", S._car("sensor", "battery_charger_power")],
      temp_est: [S._sid("temperatura_esterna"), S._sid("temp_esterna")],
      media_ult: [S._sid("potenza_media_ultima_ricarica")],
      eff_ric: [S._sid("efficienza_ricarica"), this._leg("sensor.megane_efficienza")],
    };
    for (const id of (cands[k] || [])) {
      if (id && this._hass.states[id]) return id;
    }
    return null;
  }
  _moreInfo(entityId) {
    const ev = new Event("hass-more-info", { bubbles: true, composed: true });
    ev.detail = { entityId };
    this.dispatchEvent(ev);
  }
  _on(k) { const s = this._field(k); return s && s.state === "on"; }
  /** entità della spina: quella mappata in Configura, poi la "plug" sul device dell'auto
   *  (il suo id cambia con la lingua di HA), poi i nomi noti */
  _plugIds() {
    const pg = this._sensorByPrefix("programmazione");
    const reg = this._hass.entities || {};
    const dev = this._carDevice();
    const perClasse = dev ? Object.keys(this._hass.states).filter((id) => id.startsWith("binary_sensor.")
      && reg[id] && reg[id].device_id === dev && (this._hass.states[id].attributes || {}).device_class === "plug") : [];
    return [pg && pg.attributes && pg.attributes.plug_entity, ...perClasse,
      ...["plug_status", "plugged_in", "plug"].map((r) => this._car("binary_sensor", r)),
      this._sid("stato_della_spina"), `binary_sensor.wallbox_${this._slug(this._cfg.car)}`].filter(Boolean);
  }
  /** plug: binary_sensor on|off oppure sensor testuale (plugged/unplugged, collegata/scollegata) */
  _plugOn() {
    const s = this._field("plug");
    if (!s) return false;
    const v = this._slug(s.state);
    // "true", "1", "completed": anche l'integrazione li conta come collegata (const.py)
    // "plug_error", "plug_unknown" e "not_connected" contengono plug/connect ma non sono collegata
    return ["on", "true", "1", "completed"].includes(v) || (/(plug|connect|collegat|conness|inserit)/.test(v) && !/(unplug|disconn|scollegat|non_|not_|error|unknown)/.test(v));
  }
  /** carica: binary_sensor on|off oppure sensor testuale (charging/not_charging, in_carica/non_in_carica) */
  _chargeOn() {
    const s = this._field("charging");
    if (!s) return false;
    const v = this._slug(s.state);
    return s.state === "on" || (/(charg|carica)/.test(v) && !/(not|no_|non_|end|finit|terminat|stop)/.test(v));
  }
  _trackerIds() {
    return [
      this._ov("location"),
      `device_tracker.${this._slug(this._cfg.name)}_posizione`,
      this._car("device_tracker", "location"),
      this._car("device_tracker", ""),
    ];
  }
  /** zona dell'auto: tracker configurato o dell'integrazione (in_zones o state) */
  _zoneName() {
    for (const id of this._trackerIds()) {
      const s = id ? this._hass.states[id] : null;
      if (!s || s.state === "unavailable" || s.state === "unknown") continue;
      const z = Array.isArray(s.attributes.in_zones) ? s.attributes.in_zones[0] : null;
      // "not_home" senza zone vuol dire fuori, non "non si sa"
      return this._zn(z ? String(z).replace(/^zone\./, "") : s.state);
    }
    const z = this._st(this._sid("zona"), this._sid("zona_attuale"), this._leg("sensor.megane_zona_attuale"));
    return z ? this._txt(z) : null;
  }
  /** dove risulta l'auto: lo dice il tracker (o, se manca, il sensore di zona): "casa", "fuori"
   *  o "ignota" quando nessuno dei due lo sa. Da qui dipende cosa la Panoramica fa fare alla wallbox */
  _posizione() {
    const casa = this._hass.states["zone.home"];
    const nomi = ["home", "casa", String((casa && casa.attributes.friendly_name) || "").toLowerCase()].filter(Boolean);
    const diCasa = (v) => nomi.includes(String(v).toLowerCase());
    for (const id of this._trackerIds()) {
      const s = id ? this._hass.states[id] : null;
      if (!s || s.state === "unavailable" || s.state === "unknown") continue;
      return diCasa(s.state) || (Array.isArray(s.attributes.in_zones) && s.attributes.in_zones.includes("zone.home")) ? "casa" : "fuori";
    }
    const z = this._st(this._sid("zona"), this._sid("zona_attuale"), this._leg("sensor.megane_zona_attuale"));
    if (!z || z.state === "" || z.state === "—") return "ignota";
    return diCasa(z.state) ? "casa" : "fuori";
  }
  /** l'auto è a casa di sicuro (nel dubbio no) */
  _aCasa() { return this._posizione() === "casa"; }
  /** cosa dice la wallbox di casa: "carica", "ferma" (dà un dato e non sta erogando) o "muta"
   *  (né stato né potenza: sensori non configurati o non disponibili) */
  _wbDice() {
    if (this._cfg.wallbox === false) return "ferma";
    const st = this._st(this._ov("wallbox_state"), "sensor.wallbox_charger_state");
    const p = this._kwS(this._st(this._ov("wallbox_power"), "sensor.wallbox_instant_power"));
    // il sensore di potenza dell'integrazione vale 0 anche senza un sensore mappato: conta solo se eroga
    const nostro = this._kwS(this._st(this._sid("wallbox_potenza")));
    if ((st && /^(charging|in_carica|on)$/.test(this._slug(st.state))) || p > 0.1 || nostro > 0.1) return "carica";
    return st || p !== null ? "ferma" : "muta";
  }
  _diWallbox(id) { return id === this._ov("wb_charge_switch") || id === this._ov("wb_stop_switch") || /wallbox/i.test(id); }
  /** avvio della Panoramica: il comando dell'auto, altrimenti la wallbox di casa, mai quando l'auto
   *  risulta altrove. fuori: ci sarebbe solo la wallbox e l'auto non è a casa, quindi non si offre */
  _avvioP1() {
    const auto = this._cmdEnt(this._ov("start_charge")) || this._cmdEnt(...this._carCmd("button", "start_charge", "avviare_la_ricarica"));
    if (auto && !this._diWallbox(auto.entity_id)) return { ent: auto, fuori: false };
    const wb = auto || this._cmdEnt(this._ov("wb_charge_switch"));
    if (!wb || this._posizione() !== "fuori") return { ent: wb, fuori: false };
    return { ent: null, fuori: true };
  }
  /** stop della Panoramica, con l'auto in carica: la wallbox di casa se l'auto è a casa e la wallbox
   *  dichiara di caricare o non dice niente, oppure se la posizione è ignota e dichiara di caricare.
   *  Altrimenti il pulsante dell'auto (o niente) */
  _stopP1() {
    const wb = this._cmdEnt(this._ov("wb_stop_switch"));
    if (wb && wb.state !== "unavailable" && this._chargeOn()) {
      const dove = this._posizione(), dice = this._wbDice();
      if ((dove === "casa" && dice !== "ferma") || (dove === "ignota" && dice === "carica")) return wb;
    }
    return this._cmdEnt(...this._carCmd("button", "stop_charge"));
  }
  /** indirizzo corrente: dal geocode dei viaggi (via + città), come nella pagina Viaggi */
  _addrName() {
    // 1) attributi espliciti del tracker, se presenti
    for (const id of [
      this._ov("location"),
      `device_tracker.${this._slug(this._cfg.name)}_posizione`,
      this._car("device_tracker", "location"),
    ]) {
      const s = id ? this._hass.states[id] : null;
      if (!s) continue;
      const v = this._attrAny(s, ["address", "geocoded_location"]);
      if (v) return String(v);
    }
    // 2) ULTIMO viaggio (le liste sono ordinate newest-first → indice 0).
    //    Stessa fonte e stesse chiavi della tabella "Dettaglio viaggi recenti".
    const tripSources = [
      this._sid("ultimo_trip"),
      this._sid("viaggi_recenti"),
      this._sid("archivio_viaggi"),
    ];
    for (const id of tripSources) {
      const s = this._hass.states[id];
      if (!s) continue;
      const list = Array.isArray(s.attributes.trips) ? s.attributes.trips : [];
      const t = list.length ? list[0] : s.attributes;
      if (!t) continue;
      // arrivo preferito (dove sei ora); se manca, partenza
      const via = t.luogo_arrivo || t.luogo_partenza;
      const citta = t.citta_arrivo || t.citta_partenza;
      const paese = t.paese_arrivo || t.paese_partenza;
      const txt = [via, citta, paese].filter(Boolean).join(", ");
      if (txt) return txt;
    }
    // 3) sensore posizione dell'integrazione (device_tracker) con via/città
    const p = this._hass.states[this._sid("posizione")]
      || this._hass.states[this._car("device_tracker", "")];
    if (p) {
      const v = this._attrAny(p, ["via", "citta", "address", "indirizzo", "luogo"]);
      if (v) return String(v);
    }
    return "";
  }
  /** prezzo carburante €/l: FONTE UNICA = number dell'integrazione (poi override, poi localStorage) */
  _dieselPrice() {
    const n = this._num(this._nid("prezzo_carburante"));
    if (n !== null && n > 0.2) return n;
    const s = this._ov("diesel_price") ? this._hass.states[this._ov("diesel_price")] : null;
    const v = s ? parseFloat(s.state) : NaN;
    if (!isNaN(v) && v > 0.2) return v;
    const ls = parseFloat(localStorage.getItem("rec_diesel"));
    return (isNaN(ls) || ls <= 0.2) ? 1.72 : ls;
  }
  _spesaTeo(km) {
    if (km === null) return null;
    // ponytail: equivalenza fissa 6 l/100km diesel, configurabile via overrides.diesel_l100
    const l100 = parseFloat(this._cfg.overrides.diesel_l100) || 6;
    return km / 100 * l100 * this._dieselPrice();
  }
  /** risparmio = spesa teorica su quei km − costo ricarica periodo */
  _rispKm(km, costo) {
    if (km === null || km === undefined || costo === null || costo === undefined) return null;
    const v = this._spesaTeo(km) - costo;
    return Math.round((v + Number.EPSILON) * 100) / 100;
  }

  // ------------------------------------------------------------- costruzione DOM
  _build() {
    this._built = true;
    // la shadow DOM viene ricreata: le card create prima sono detached.
    this._wbChart = null;
    this._mapCard = null;
    this._mapPos = null;
    this._mapTs = 0;
    this._mapTry = 0;
    if (this._mapT) clearTimeout(this._mapT);
    // i campi vengono ricreati: niente "modifiche non salvate" da proteggere
    this._editCid = null;
    this._editWhen = null;
    this._dirty = new Set();
    this._schTouched = {};
    this._lowTouched = false;
    this._editCid = null;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const c = this._cfg;
    const voci = new Map(this._navItems().map((v) => [v[0], v]));
    const gruppi = GRUPPI.map(([g, ico, pagine]) => [g, ico, pagine.filter((p) => voci.has(p))]).filter(([, , pagine]) => pagine.length);
    const voce = (p) => { const [id, ico, label] = voci.get(p); return `<button type="button" data-p="${id}">${_ico(ico)}<span>${_t("nav_" + id, label)}</span></button>`; };
    const modi = `<div class="modes"><button type="button" data-mode="dark">${_ico("luna")}<span class="et">${_t("mode_dark", "Scuro")}</span></button><button type="button" data-mode="light">${_ico("sole")}<span class="et">${_t("mode_light", "Chiaro")}</span></button></div>`;
    const mini = `<div class="mini" data-c="mini" hidden><p><span class="sr">${_t("lbl_batteria", "Batteria")}</span><b data-mini="batt"></b><span class="km" data-mini="km"></span></p><div class="bar" aria-hidden="true"><i data-mini="bar"></i></div></div>`;
    const rombo = `<svg class="ph" viewBox="-70 -70 140 140" aria-hidden="true"><path d="M0,-62 L40,0 L0,62 L-40,0 Z" fill="none" stroke="currentColor" stroke-width="10" stroke-linejoin="miter"/><path d="M0,-28 L18,0 L0,28 L-18,0 Z" fill="#FFCB00"/></svg>`;
    this.shadowRoot.innerHTML = `
    <style>${REC_CSS}</style>
    <div class="app" lang="${_LANG}" data-theme="${_esc(this._theme)}" data-mode="${_esc(this._mode)}" data-moto="${this._motoSpento() ? "no" : "si"}">
      <nav class="side" id="nav" aria-label="${_t("nav_sezioni")}">
        <div class="logo">${rombo}<div><b>Renault EV Center</b><small>${_esc(c.name)} · v${REC_VER}</small></div></div>
        <span class="cursore" aria-hidden="true"></span>
        ${mini}
        ${gruppi.map(([g, , pagine]) => `<div class="grp"><p class="grp-t">${_t("grp_" + g)}</p>${pagine.map(voce).join("")}</div>`).join("")}
        ${modi}
      </nav>
      <div class="col">
        <header class="testa"><div class="logo">${rombo}<div><b>${_esc(c.name)}</b></div></div>${mini}${modi}</header>
        <nav class="schede" aria-label="${_t("nav_pagine")}">${gruppi.flatMap(([, , pagine]) => pagine).map(voce).join("")}</nav>
        <main class="main">${this._pages().map(([id, html]) => `<section id="${id}" class="page">${html.replace("<h1>", '<h1 tabindex="-1">')}</section>`).join("")}</main>
        <div class="toastbox"><div id="toast" role="status"></div></div>
        <nav class="barra" aria-label="${_t("nav_sezioni")}"><span class="cursore" aria-hidden="true"></span>${gruppi.map(([g, ico]) => `<button type="button" data-grp="${g}">${_ico(ico, 22)}<span>${_t("grp_" + g)}</span></button>`).join("")}</nav>
      </div>
      <div class="sr" role="alert" id="allarme"></div>
      <div class="sr" role="status" id="annuncio"></div>
      <dialog id="conferma" aria-labelledby="conf-t" aria-describedby="conf-d"><h2 id="conf-t"></h2><p id="conf-d"></p><div class="azioni-riga"><button type="button" class="btn" data-annulla>${_t("dlg_annulla")}</button><button type="button" class="btn" data-conferma></button></div></dialog>
    </div>`;
    const dialogo = this.shadowRoot.getElementById("conferma");
    const chiudi = (scelta) => { if (this._chiudiConferma) this._chiudiConferma(scelta); };
    this._chiudiConferma = null;
    dialogo.querySelector("[data-annulla]").addEventListener("click", () => chiudi(false));
    dialogo.querySelector("[data-conferma]").addEventListener("click", () => chiudi(true));
    // Esc: il browser manda "cancel"
    dialogo.addEventListener("cancel", (ev) => { if (ev.preventDefault) ev.preventDefault(); chiudi(false); });
    dialogo.addEventListener("close", () => chiudi(false));
    this.shadowRoot.querySelectorAll("[data-palette]").forEach((b) => {
      b.addEventListener("click", () => this._luci(() => this._theme_(b.dataset.palette), b.dataset.palette === this._theme ? null : b));
    });
    // comandi / bottoni
    this.shadowRoot.querySelectorAll("[data-cmd]").forEach((el) => {
      el.addEventListener("click", () => this._cmd(el.dataset.cmd, el));
    });
    // filtri data viaggi: ricalcola subito la tabella
    this.shadowRoot.querySelectorAll("[data-tfd]").forEach((inp) => {
      inp.addEventListener("change", () => this._update());
    });
    // ricerca libera (viaggi/ricariche): filtra le tabelle al volo
    this.shadowRoot.querySelectorAll("[data-tq]").forEach((inp) => {
      inp.value = this._tq || "";
      inp.addEventListener("input", () => { this._tq = inp.value; this._tableViaggi(this.shadowRoot); });
    });
    this.shadowRoot.querySelectorAll("[data-rs]").forEach((inp) => {
      inp.value = this._ricQ || "";
      inp.addEventListener("input", () => { this._ricQ = inp.value; this._tableRicariche(this.shadowRoot); });
    });
    // click sui sensori KPI → apre il more-info di HA
    if (!this._rootBound) {
    this._rootBound = true;
    // campi modificati dall'utente: il ridisegno non li sovrascrive fino al salvataggio
    const mark = (ev) => {
      const t = ev.target, d = t && t.dataset;
      if (!d) return;
      if (d.zone !== undefined || d.zprice !== undefined) this._dirty.add("zones");
      else if (d.nt) this._dirty.add("nt:" + d.nt);
      else if (d.mk) this._dirty.add("mk:" + d.mk + (d.mdate ? ":data" : ":km"));
      else if (t.id === "wb_amp") this._dirty.add("wbamp");
    };
    this.shadowRoot.addEventListener("input", mark);
    this.shadowRoot.addEventListener("change", mark);
    // sotto le barre fisse il browser crede visibile ciò che non lo è: dopo un Tab si scopre
    this.shadowRoot.addEventListener("pointerdown", () => { this._puntato = Date.now(); }, true);
    this.shadowRoot.addEventListener("focusin", (ev) => this._scopriFuoco(ev.target));
    this.shadowRoot.addEventListener("keydown", (ev) => {
      const t = ev.target;
      if (!t || (ev.key !== "Enter" && ev.key !== " ") || !t.getAttribute || t.getAttribute("role") !== "button") return;
      if (ev.preventDefault) ev.preventDefault();
      t.click();
    });
    this.shadowRoot.addEventListener("click", (ev) => {
      const su = (sel) => (ev.target && ev.target.closest ? ev.target.closest(sel) : null);
      const voce = su("button[data-p]");
      if (voce) { this._goto(voce.dataset.p, true); return; }
      const grp = su("button[data-grp]");
      if (grp) {
        const g = GRUPPI.find(([k]) => k === grp.dataset.grp);
        const prima = g[2].find((p) => this._pages().some(([id]) => id === p));
        this._goto((this._ultime || {})[g[0]] || prima, true);
        return;
      }
      const modo = su("button[data-mode]");
      if (modo) { this._luci(() => this._mode_(modo.dataset.mode), modo.dataset.mode === this._mode ? null : modo); return; }
      const del = su("[data-mdel]");
      if (del) {
        const id = parseInt(del.dataset.mdel, 10);
        if (this._isAdmin()) this._conferma({ titolo: _t("dlg_delm_t"), testo: `${this._tx("dlg_delm_d", { cosa: this._cosaIntervento(id) })} ${_t("dlg_definitivo")}`, si: _t("dlg_elimina") })
          .then((ok) => { if (ok) this._call("renault_ev_center", "delete_maintenance", { maintenance_id: id }, "Intervento eliminato"); });
        return;
      }
      const cdel = su("[data-cdel]");
      if (cdel) {
        const id = parseInt(cdel.dataset.cdel, 10);
        if (this._isAdmin()) this._conferma({ titolo: _t("dlg_delc_t"), testo: `${this._tx("dlg_delc_d", { cosa: this._cosaRicarica(id) })} ${_t("dlg_definitivo")}`, si: _t("dlg_elimina") })
          .then((ok) => { if (ok) this._call("renault_ev_center", "delete_charge", { charge_id: id }, _t("toast_charge_deleted", "Ricarica eliminata")); });
        return;
      }
      const cedit = ev.target && ev.target.closest ? ev.target.closest("[data-cedit]") : null;
      if (cedit) { this._editCharge(parseInt(cedit.dataset.cedit, 10)); return; }
      const csplit = ev.target && ev.target.closest ? ev.target.closest("[data-csplit]") : null;
      if (csplit) {
        const id = parseInt(csplit.dataset.csplit, 10);
        this._conferma({ titolo: _t("dlg_split_t"), testo: this._tx("dlg_split_d", { cosa: this._cosaRicarica(id) }), si: _t("dlg_split_si"), pericolo: false })
          .then((ok) => { if (ok) this._call("renault_ev_center", "split_charge", { charge_id: id }, _t("toast_charge_split", "Ricarica separata")); });
        return;
      }
      const rday = ev.target && ev.target.closest ? ev.target.closest("[data-rday]") : null;
      if (rday) {
        const k = rday.dataset.rday;
        this._ricDay = this._ricDay === k ? null : k;
        this._tableRicariche(this.shadowRoot); this._calRic(this.shadowRoot);
        return;
      }
      const rcal = ev.target && ev.target.closest ? ev.target.closest("[data-rcal]") : null;
      if (rcal) {
        const a = rcal.dataset.rcal;
        const [cy, cm] = (this._ricMon || "").split("-").map(Number);
        if (a === "prev" || a === "next") {
          const dt = new Date(cy, cm - 1 + (a === "prev" ? -1 : 1), 1);
          this._ricMon = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
        } else if (a === "today") {
          const t = new Date();
          this._ricMon = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}`;
          this._ricDay = null;
        } else if (a === "clear") {
          this._ricDay = null;
        }
        localStorage.setItem("rec_ric_mon", this._ricMon);
        this._tableRicariche(this.shadowRoot); this._calRic(this.shadowRoot);
        // il mese cambiato con le frecce si dice; i ridisegni periodici no
        if (a !== "clear") {
          const [anno, mese] = this._ricMon.split("-").map(Number), voce = this.shadowRoot.getElementById("annuncio");
          if (voce) voce.textContent = `${NOMI_MESI()[mese - 1]} ${anno}`;
        }
        return;
      }
      const target = ev.target && ev.target.closest ? ev.target.closest("[data-more], [data-f]") : null;
      if (!target) return;
      const key = target.dataset.more || target.dataset.f;
      const eid = this._ent(key);
      if (eid) this._moreInfo(eid);
    });
    }
    // input number: risolvi entità dal mapping PRIMA di attaccare i listener
    this.shadowRoot.querySelectorAll("input[data-n]").forEach((inp) => { if (!inp.dataset.ent) inp.dataset.ent = this._field(inp.dataset.n); });
    this.shadowRoot.querySelectorAll("input[data-ent]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const v = parseFloat(inp.value.replace(",", "."));
        if (isNaN(v)) return;
        const eid = inp.dataset.ent || this._field(inp.dataset.n);
        if (!eid || typeof eid !== "string") return;
        this._call("number", "set_value", { entity_id: eid, value: v }, this._ricSalvato(inp));
      });
    });
    // switch/number live-bind: popola data-ent al primo update
    this.shadowRoot.querySelectorAll("[data-sw]").forEach((el) => { el.dataset.ent = this._field(el.dataset.sw); });
    // toggle switch stile v13: input dentro label → change, non click
    this.shadowRoot.querySelectorAll("input[data-sw]").forEach((inp) => {
      inp.dataset.ent = this._field(inp.dataset.sw);
      inp.addEventListener("change", () => {
        const eid = inp.dataset.ent;
        if (!eid) return;
        this._call("homeassistant", inp.checked ? "turn_on" : "turn_off", { entity_id: eid }, this._ricSalvato(inp))
          .then((ok) => { if (!ok) inp.checked = !inp.checked; });
      });
    });
    this.shadowRoot.querySelectorAll("input[data-n]").forEach((inp) => { inp.dataset.ent = this._field(inp.dataset.n); });
    // select filtri storico (entità select.* Renault)
    this.shadowRoot.querySelectorAll("select[data-sel]").forEach((sel) => {
      sel.dataset.ent = this._field(sel.dataset.sel);
      sel.addEventListener("change", () => {
        if (!sel.dataset.ent || !sel.value) return;
        this._call("select", "select_option", { entity_id: sel.dataset.ent, option: sel.value });
      });
    });
    // time: orari carica programmata / promemoria
    this.shadowRoot.querySelectorAll("input[data-time]").forEach((inp) => {
      inp.dataset.ent = this._field(inp.dataset.time);
      inp.addEventListener("change", () => {
        const eid = inp.dataset.ent;
        if (!eid || !inp.value) return;
        const [hh, mm] = inp.value.split(":");
        this._call("time", "set_value", { entity_id: eid, time: `${hh}:${mm}:00` }, this._ricSalvato(inp));
      });
    });
    // filtri locali viaggi (anno/mese)
    this.shadowRoot.querySelectorAll("[data-tf], [data-tfm], [data-rf], [data-rfm], [data-myear], [data-trend]").forEach((sel) => {
      sel.addEventListener("change", () => this._update());
    });
    // chip giorni: schedulazione e avviso batteria bassa (segna "toccato" per non sovrascrivere)
    this.shadowRoot.querySelectorAll(".dchip").forEach((el) => {
      el.addEventListener("click", () => {
        el.classList.toggle("on");
        el.setAttribute("aria-pressed", String(el.classList.contains("on")));
        if (el.dataset.schday) {
          const t = el.dataset.schday.split("|")[0];
          this._schTouched = this._schTouched || {};
          this._schTouched[t] = true;
        }
        if (el.dataset.lowday) this._lowTouched = true;
      });
    });
    // campi schedulazione (data-sch / data-schon): segna "toccato" per non
    // sovrascrivere i valori digitati finche' l'utente non preme Salva
    this.shadowRoot.querySelectorAll("[data-sch], [data-schon]").forEach((el) => {
      const mark = () => {
        const t = el.dataset.sch || el.dataset.schon;
        this._schTouched = this._schTouched || {};
        this._schTouched[t] = true;
      };
      el.addEventListener("input", mark);
      el.addEventListener("change", mark);
    });
    // selettore lingua (p10): override in localStorage, vuoto = segui HA
    const langSel = this.shadowRoot.querySelector("select[data-lang]");
    if (langSel) {
      langSel.value = localStorage.getItem("rec_lang") || "";
      langSel.addEventListener("change", () => {
        if (langSel.value) localStorage.setItem("rec_lang", langSel.value);
        else localStorage.removeItem("rec_lang");
        _LANG = langSel.value || _detectLang(this._hass);
        this._built = false;
        this._build();
        this._translateDom();
        // la pagina è stata rifatta: il fuoco torna alla tendina della lingua
        const nuova = this.shadowRoot.querySelector("select[data-lang]");
        if (nuova && nuova.focus) nuova.focus({ preventScroll: true });
      });
    }
    // impostazioni visualizzazione (solo pannello, localStorage)
    const dmap = { dist: "rec_dist_unit", cur: "rec_currency", fx: "rec_fx_gbp", dec: "rec_dec_sep" };
    this.shadowRoot.querySelectorAll("[data-disp]").forEach((el) => {
      const k = el.dataset.disp, ls = dmap[k];
      if (!ls) return;
      const saved = localStorage.getItem(ls);
      if (saved !== null && saved !== "") el.value = saved;
      if (k === "fx" && (saved === null || saved === "")) el.value = "0.86";
      el.addEventListener("change", () => {
        localStorage.setItem(ls, el.value);
        this._update();
      });
    });
    const moto = this.shadowRoot.querySelector("input[data-moto-sw]");
    if (moto) {
      moto.checked = !this._motoSpento();
      moto.addEventListener("change", () => {
        localStorage.setItem("rec_moto", moto.checked ? "si" : "no");
        this.shadowRoot.querySelector(".app").dataset.moto = moto.checked ? "si" : "no";
      });
    }
    this._puntatore();
    this._ricBind();
    this._mode_(this._mode);
    this._theme_(this._theme);
    this._goto(this._page);
    this._nomi(this.shadowRoot);
    this._update();
    this._osserva();
  }
  /** il tracciato si ridisegna quando cambia la larghezza del suo posto */
  /** "Animazioni: spente" nelle impostazioni (si aggiunge alla preferenza del sistema) */
  _motoSpento() { return localStorage.getItem("rec_moto") === "no"; }
  _moto() {
    if (this._motoSpento() || typeof window === "undefined" || !window.matchMedia) return false;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** il segno del menu scorre sulla voce scelta; senza misure resta lo sfondo della voce */
  _segno() {
    const root = this.shadowRoot, nav = root.querySelector(".side"), b = nav && nav.querySelector("button.active");
    const c = nav && nav.querySelector(".cursore");
    if (c && b && b.offsetHeight && c.style.setProperty) {
      c.style.setProperty("--cy", `${b.offsetTop}px`);
      c.style.setProperty("--ch", `${b.offsetHeight}px`);
      nav.classList.add("scorre");
    }
    const barra = root.querySelector(".barra"), voci = [...root.querySelectorAll(".barra button")];
    const posto = voci.findIndex((v) => v.classList.contains("active"));
    if (barra && barra.style && barra.style.setProperty && posto >= 0) {
      barra.style.setProperty("--voci", voci.length);
      barra.style.setProperty("--posto", posto);
    }
  }

  /** entrata della pagina: i grafici si disegnano una volta, poi la classe se ne va e i dati si aggiornano fermi */
  _entra(p) {
    const el = this.shadowRoot.getElementById(p);
    if (!el || !this._moto()) return;
    clearTimeout(this._entraT);
    this.shadowRoot.querySelectorAll(".page.entra").forEach((x) => x.classList.remove("entra"));
    void el.offsetWidth;
    el.classList.add("entra");
    this._conta = p === "p1";
    this._contaBatt(this.shadowRoot);
    clearTimeout(this._contaT);
    this._contaT = setTimeout(() => {
      this._conta = false;
      const n = this.shadowRoot.querySelector(".conta");
      if (n) n.classList.remove("conta");
    }, 1080);
    this._entraT = setTimeout(() => el.classList.remove("entra"), 1500);
  }

  /** la percentuale sale da zero: il testo vero non cambia, il conto è solo disegnato (--rec-n) */
  _contaBatt(root) {
    if (!this._conta) return;
    const el = root.querySelector('.enorme [data-f="batt"]'), n = el && el.textContent;
    if (!/^\d+$/.test(n || "") || !el.style.setProperty || typeof CSS === "undefined" || !CSS.registerProperty) return;
    try { CSS.registerProperty({ name: "--rec-n", syntax: "<integer>", inherits: true, initialValue: "0" }); } catch (e) { /* già registrata */ }
    el.style.setProperty("--rec-n", n);
    el.classList.add("conta");
  }

  /** tema e modalità: la nuova luce si apre dal pulsante premuto; senza View Transition cambia e basta */
  _luci(cambia, el) {
    const doc = typeof document === "undefined" ? null : document;
    if (!doc || !doc.startViewTransition || !el || !el.getBoundingClientRect || !this._moto()) { cambia(); return; }
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const raggio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const stile = doc.createElement("style");
    stile.textContent = "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}";
    doc.head.appendChild(stile);
    const via = () => stile.remove();
    const vt = doc.startViewTransition(cambia);
    vt.ready.then(() => doc.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raggio}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(.16,1,.3,1)", pseudoElement: "::view-transition-new(root)" },
    )).catch(() => {});
    vt.finished.then(via, via);
  }

  /** il faro e l'auto seguono appena il mouse (mai il dito) */
  _puntatore() {
    const sc = this.shadowRoot.querySelector(".scena");
    if (!sc || !sc.style.setProperty) return;
    const metti = (x, y) => { sc.style.setProperty("--px", x.toFixed(2)); sc.style.setProperty("--py", y.toFixed(2)); };
    sc.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse" || this._puntaF || !this._moto()) return;
      this._puntaF = requestAnimationFrame(() => {
        this._puntaF = null;
        const r = sc.getBoundingClientRect();
        if (r.width) metti(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1);
      });
    });
    sc.addEventListener("pointerleave", () => metti(0, 0));
  }

  /** il comando accettato si vede sul palco (l'esito a parole resta accanto al pulsante) */
  _scenaFx(cmd) {
    const sc = this.shadowRoot.querySelector(".scena");
    if (!sc || !this._moto()) return;
    clearTimeout(this._fxT);
    delete sc.dataset.fx;
    void sc.offsetWidth;
    sc.dataset.fx = cmd;
    this._fxT = setTimeout(() => { delete sc.dataset.fx; }, 1900);
  }

  /** carica, obiettivo e movimento passano al palco come variabili */
  _scena(root) {
    const sc = root.querySelector('[data-c="scena"]');
    if (!sc || !sc.style.setProperty) return;
    const b = this._field("batt"), soc = this._num(this._nid("obiettivo_ricarica")), viaggio = this._st(this._sid("trip_attivo"));
    const inCarica = this._chargeOn() && b !== null, kw = this._kwCarica();
    sc.style.setProperty("--b", b === null ? 0 : Math.min(100, Math.max(0, b)));
    // LED, alone e riverbero hanno lo stesso colore: quello del tema, o quello della carica bassa
    if (b !== null && b < 45) sc.style.setProperty("--led", b < 20 ? "#ff9186" : "#ffb454");
    else sc.style.removeProperty("--led");
    sc.style.setProperty("--t", soc === null || soc <= b ? 100 : soc);
    // più potenza, onda più svelta: da 4 s a 2 kW fino a 1,1 s oltre i 50
    sc.style.setProperty("--vel", `${(kw ? Math.min(4, Math.max(1.1, 4.6 - Math.log2(kw + 1) * 0.62)) : 3).toFixed(1)}s`);
    sc.classList.toggle("in-carica", inCarica);
    sc.classList.toggle("in-viaggio", !!viaggio && viaggio.state === "on");
  }

  /** la carica nel menu, su ogni pagina */
  _mini(root) {
    const b = this._field("batt"), km = String(this._f("range"));
    root.querySelectorAll('[data-c="mini"]').forEach((el) => { el.hidden = b === null; });
    if (b === null) return;
    const metti = (k, v) => root.querySelectorAll(`[data-mini="${k}"]`).forEach((el) => this._testo(el, v));
    metti("batt", `${Math.round(b)}%`);
    metti("km", /^[-—]$/.test(km) ? "" : this._kmTesto(this._field("range")));
    root.querySelectorAll('[data-mini="bar"]').forEach((el) => {
      el.style.width = `${Math.min(100, Math.max(0, b))}%`;
      el.style.background = b < 20 ? "#ff9186" : "";
    });
  }

  /** una foto senza trasparenza (con il suo sfondo) si incornicia invece di appoggiarla sul pavimento */
  _quadro(box, foto) {
    let pieno = false;
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 8;
      const x = c.getContext("2d");
      x.drawImage(foto, 0, 0, 8, 8);
      const d = x.getImageData(0, 0, 8, 8).data;
      pieno = [0, 7, 56, 63].every((i) => d[i * 4 + 3] > 250);
    } catch (e) { /* immagine di un altro sito: non si può leggere, resta com'è */ }
    box.classList.toggle("quadro", pieno);
  }

  _osserva() {
    if (this._ro) this._ro.disconnect();
    if (this._io) this._io.disconnect();
    const sc = this.shadowRoot && this.shadowRoot.querySelector(".scena");
    // il palco fuori vista si ferma
    if (sc && typeof window !== "undefined" && window.IntersectionObserver) {
      this._io = new window.IntersectionObserver((v) => sc.classList.toggle("ferma-moto", !v[v.length - 1].isIntersecting));
      this._io.observe(sc);
    }
    const el = this.shadowRoot && this.shadowRoot.querySelector('[data-c="tracciato"]');
    if (!el || typeof window === "undefined" || !window.ResizeObserver) return;
    this._ro = new window.ResizeObserver(() => {
      const w = Math.round(el.clientWidth || 0);
      if (w && w !== this._trW) this._drawTracciato();
      this._segno();
    });
    this._ro.observe(el);
    const nav = this.shadowRoot.querySelector(".side");
    if (nav) this._ro.observe(nav);
  }
  /** quanto spazio c'è sopra il pannello (intestazione di HA): la barra laterale si ferma lì */
  _misura() {
    if (this._cima !== undefined || !this.style || !this.style.setProperty || !this.getBoundingClientRect) return;
    const r = this.getBoundingClientRect();
    if (!r.width) return;
    this._cima = Math.max(0, Math.min(120, Math.round(r.top + (window.scrollY || 0))));
    this.style.setProperty("--rec-top", `${this._cima}px`);
  }
  _scopriFuoco(el) {
    if (this._rimetto) return;   // fuoco rimesso dopo una riscrittura: chi legge resta dov'è
    if (Date.now() - (this._puntato || 0) < 700) return;   // col dito o col mouse non si sposta niente
    if (!el || !el.closest || !el.closest(".main") || !el.getBoundingClientRect || !el.scrollIntoView) return;
    const barra = (s) => { const n = this.shadowRoot.querySelector(s); const r = n && n.getBoundingClientRect && n.getBoundingClientRect(); return r && r.height ? r : null; };
    const r = el.getBoundingClientRect(), sopra = barra(".schede"), sotto = barra(".barra");
    if ((sopra && r.top < sopra.bottom) || (sotto && r.bottom > sotto.top)) el.scrollIntoView({ block: "nearest" });
  }
  /** la scheda attiva in vista: scorre solo la fila delle schede, mai la pagina */
  _scopriScheda() {
    const fila = this.shadowRoot.querySelector(".schede");
    const b = fila && fila.querySelector("button.active");
    if (!b || !fila.clientWidth) return;
    const da = b.offsetLeft, a = da + b.offsetWidth;
    if (da < fila.scrollLeft) fila.scrollLeft = Math.max(0, da - 8);
    else if (a > fila.scrollLeft + fila.clientWidth) fila.scrollLeft = a - fila.clientWidth + 8;
  }
  /** per rimettere il fuoco dopo un dialogo o una riscrittura: lo stesso controllo, quello che ne
   *  ha preso il posto nell'elenco, o il titolo della sezione */
  _ritorno(a) {
    if (!a || !a.focus) return () => {};
    const chiave = this._chiaveDi(a);
    const attr = [...(a.attributes || [])].find((x) => x.name.startsWith("data-"));
    const tipo = attr ? `[${attr.name}]` : null;
    const sez = a.closest && (a.closest("section") || a.closest(".page"));
    const posto = tipo && sez ? [...sez.querySelectorAll(tipo)].indexOf(a) : -1;
    return () => {
      let vivo = a;
      while (vivo && vivo !== this.shadowRoot) vivo = vivo.parentNode;
      let n = vivo ? a : chiave ? this.shadowRoot.querySelector(chiave) : null;
      if (!n && posto >= 0) { const resto = [...sez.querySelectorAll(tipo)]; n = resto[Math.min(posto, resto.length - 1)]; }
      if (!n && sez) { n = sez.querySelector("h2") || sez.querySelector("h1"); if (n) n.setAttribute("tabindex", "-1"); }
      if (n && n.focus) n.focus({ preventScroll: true });
    };
  }
  /** il modulo manuale si chiude: il fuoco torna al "Modifica" della riga, o al suo titolo */
  _fuoriDalModulo(det, cid) {
    const a = this.shadowRoot.activeElement;
    if (!det || !a || a.tagName === "SUMMARY" || !det.contains || !det.contains(a)) return;
    let n = cid === null || cid === undefined ? null : this.shadowRoot.querySelector(`[data-cedit="${cid}"]`);
    if (!n || n.offsetParent === null) n = det.querySelector("summary");   // sul telefono la riga chiusa nasconde i tasti
    if (n && n.focus) n.focus();
  }
  /** daUtente: solo allora si torna in cima e il fuoco va al titolo (mai per un aggiornamento) */
  _goto(p, daUtente) {
    const pagine = this._pages().map(([id]) => id);
    if (!pagine.includes(p)) p = "p1";
    this._page = p;
    if (this._editCid) this._resetChargeForm();
    localStorage.setItem("rec_panel_page", p);
    const root = this.shadowRoot;
    root.querySelectorAll(".side button[data-p], .schede button").forEach((b) => {
      const qui = b.dataset.p === p;
      b.classList.toggle("active", qui);
      b.setAttribute("aria-current", qui ? "page" : "false");
    });
    root.querySelectorAll(".page").forEach((s) => s.classList.toggle("active", s.id === p));
    const g = GRUPPI.find(([, , pp]) => pp.includes(p)) || GRUPPI[0];
    this._ultime = { ...(this._ultime || {}), [g[0]]: p };
    const sue = g[2].filter((id) => pagine.includes(id));
    const schede = root.querySelector(".schede");
    if (schede) {
      schede.style.display = sue.length > 1 ? "" : "none";
      schede.querySelectorAll("button").forEach((b) => { b.style.display = sue.includes(b.dataset.p) ? "" : "none"; });
    }
    root.querySelectorAll(".barra button").forEach((b) => {
      const qui = b.dataset.grp === g[0];
      b.classList.toggle("active", qui);
      b.setAttribute("aria-current", qui ? "true" : "false");
    });
    this._segno();
    this._entra(p);
    this._scopriScheda();
    // al primo disegno le larghezze non ci sono ancora
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => { this._scopriScheda(); this._segno(); });
    // la mappa è WebGL: la creo quando la pagina diventa visibile. NON la distruggo
    // uscendo (la 1.0.51.9 lo faceva): al rientro la mappa ripartiva da zero, con tile
    // e contesto da ricaricare, e sembrava lenta / "non caricava". Il riciclo dei
    // contesti WebGL inutilizzati lo fa il browser.
    const box = root.querySelector("#evmap");
    if (box && box.clientHeight && !this._mapCard) this._drawMap();
    if (p === "p1" && daUtente) this._drawTracciato();
    if (!daUtente) return;
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
    const r = this.getBoundingClientRect && this.getBoundingClientRect();
    if (r && r.top < 0 && this.scrollIntoView) this.scrollIntoView({ block: "start" });
    const h = root.querySelector(`#${p} h1`);
    if (h && h.focus) h.focus({ preventScroll: true });
  }
  _mode_(m) {
    this._mode = m === "light" ? "light" : "dark";
    localStorage.setItem("rec_panel_mode", this._mode);
    this.shadowRoot.querySelector(".app").dataset.mode = this._mode;
    this.shadowRoot.querySelectorAll(".modes button").forEach((b) => {
      const on = b.dataset.mode === this._mode;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }
  _theme_(t) {
    this._theme = t;
    localStorage.setItem("rec_panel_theme", t);
    this.shadowRoot.querySelector(".app").dataset.theme = t;
    this.shadowRoot.querySelectorAll("[data-palette]").forEach((b) => {
      b.classList.toggle("active", b.dataset.palette === t);
      b.setAttribute("aria-pressed", String(b.dataset.palette === t));
    });
  }
  _dur(v, unit) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    let sec = Number(v);
    const u = String(unit || "s").toLowerCase();
    if (u === "h" || u.includes("hour") || u.includes("ora")) sec = v * 3600;
    else if (u.includes("min")) sec = v * 60;
    const s = Math.max(0, Math.round(sec));
    return this._ricDurata(s / 60);
  }
  /** Wallbox: valori live + slider A + bilanciamento (entità da config, fallback Lektrico) */
  _drawWallbox(root) {
    if (!root.getElementById("p11")) return;
    const S = this;
    const set = (k, v) => root.querySelectorAll(`[data-wb="${k}"]`).forEach((el) => { this._testo(el, v); });
    // sperimentazione GSE: fascia e limite di potenza attuale
    const _pg = S._sensorByPrefix("programmazione");
    const _gse = (_pg && _pg.attributes) ? _pg.attributes.gse : null;
    if (_gse) {
      set("gse_fascia", _gse.fascia + (_gse.domenica ? ` · ${_t("ric_dom24")}` : ""));
      set("gse_now", _gse.attivo
        ? `${S._fmt(_gse.kw_adesso === undefined ? 0 : _gse.kw_adesso, 1)} kW (${_t(_gse.in_fascia ? "ric_gse_piena" : "ric_gse_ridotta")})`
        : _t("ric_non_attiva"));
    }
    const _gseCard = this.shadowRoot.querySelector("#gse-card");
    if (_gseCard) _gseCard.style.display = (_gse && _gse.abilitato !== false) ? "" : "none";

    const stateEnt = S._st(S._ov("wallbox_state"), "sensor.wallbox_charger_state");
    const lettura = S._wbLettura();
    set("state", stateEnt ? S._wbParola(stateEnt) : lettura.parola);

    const power = S._kwS(S._st(S._ov("wallbox_power"), S._sid("wallbox_potenza"), "sensor.wallbox_instant_power"));
    // muta: niente zeri finti, e scritto una volta sola
    set("power", power === null || lettura.muta ? "—" : S._fmt(power) + " kW");
    const curEnt = S._st(S._ov("wallbox_current")) || S._findState("sensor", "wallbox", "current")
      || S._findState("sensor", "wallbox", "amp");
    const cur = curEnt ? parseFloat(String(curEnt.state).replace(",", ".")) : null;
    set("current", (cur === null || isNaN(cur)) ? "—" : S._fmt(cur, 1) + " A");
    const voltEnt = S._st(S._ov("wallbox_voltage")) || S._findState("sensor", "wallbox", "volt")
      || S._findState("sensor", "wallbox", "tension");
    const volt = voltEnt ? parseFloat(String(voltEnt.state).replace(",", ".")) : null;
    set("voltage", (volt === null || isNaN(volt)) ? "—" : S._fmt(volt, 0) + " V");
    const tempEnt = S._st(S._ov("wallbox_temperature"))
      || S._findState("sensor", "wallbox", "temperature")
      || S._findState("sensor", "wallbox", "temp");
    const temp = tempEnt ? parseFloat(String(tempEnt.state).replace(",", ".")) : null;
    set("temp", (temp === null || isNaN(temp)) ? "—" : S._fmt(temp, 1) + " °C");
    const limEnt = S._st("sensor.wallbox_limit_reason") || S._findState("sensor", "wallbox", "limit");
    set("limit", limEnt && !["unknown", "unavailable"].includes(limEnt.state) ? limEnt.state : "—");

    const skwh = S._kwhE(S._ov("wallbox_session_energy"), "sensor.wallbox_session_energy");
    const stEnt = S._st(S._ov("wallbox_session_time"), S._sid("wallbox_tempo_sessione"), "sensor.wallbox_charging_time");
    const stime = S._num(S._ov("wallbox_session_time"), S._sid("wallbox_tempo_sessione"), "sensor.wallbox_charging_time");
    // la sessione conta SOLO se QUESTA auto è collegata/in carica: la stessa wallbox può caricare altre auto
    const autoColl = S._chargeOn() || S._plugOn();
    set("session_kwh", !autoColl ? "—" : (skwh === null ? "—" : S._fmt(skwh, 2) + " kWh"));
    set("session_time", !autoColl ? "—" : (stime === null ? "—" : S._dur(stime, stEnt ? stEnt.attributes.unit_of_measurement : "s")));
    const tot = S._kwhE(S._ov("wallbox_total_energy"), "sensor.wallbox_total_charged_energy");
    set("total_kwh", tot === null ? "—" : S._fmt(tot, 1) + " kWh");

    // slider ampere (number di config, fallback Lektrico)
    const sNum = S._hass.states[S._ov("wallbox_max_current")];
    const sl = root.getElementById("wb_amp");
    const live = root.getElementById("wb_amp_live");
    // senza un limite noto non c'è un valore da mostrare né da mandare
    const noto = !!sNum && !isNaN(parseFloat(sNum.state));
    if (sl) sl.disabled = !noto;
    root.querySelectorAll('#p11 [data-cmd="wb_set_current"]').forEach((b) => { b.disabled = !noto; });
    if (!noto) {
      this._dirty.delete("wbamp");
      if (sl) sl.value = (sNum && sNum.attributes && sNum.attributes.min) ?? sl.min ?? 6;
      if (live) this._testo(live, "—");
    }
    if (sl && sNum) {
      const a = sNum.attributes || {};
      if (a.min !== undefined) sl.min = a.min;
      if (a.max !== undefined) sl.max = a.max;
      if (a.step !== undefined) sl.step = a.step;
      const amps = parseFloat(sNum.state);
      if (!isNaN(amps)) {
        // non rubare il cursore né annullare un valore non ancora applicato
        if (sl.getRootNode().activeElement !== sl && !this._dirty.has("wbamp")) {
          sl.value = amps;
          // si scrive solo se cambia: il cursore lo tocca anche da sé (oninput)
          const testo = `${S._fmt(amps, 0)} A`;
          if (live && live.textContent !== testo) live.textContent = testo;
        }
      }
      this._testo(root.getElementById("wb_amp_val"), isNaN(amps) ? _t("ric_amp_nodato")
        : `${S._fmt(amps, 0)} A (min ${a.min ?? "?"} · max ${a.max ?? "?"} A)`);
    } else if (sl) {
      this._testo(root.getElementById("wb_amp_val"), _t("ric_amp_manca"));
    }

    // bilanciamento solare (switch integrazione + ultimo stato dal sensore potenza)
    const ps = S._st(S._sid("wallbox_potenza"));
    const bAttr = (k, u) => { const v = ps ? S._attrAny(ps, [k]) : null; return v === null || v === undefined ? "—" : v + u; };
    set("bal_surplus", bAttr("surplus_w", " W"));
    set("bal_grid", bAttr("rete_w", " W"));
    set("bal_amps", bAttr("ampere_impostati", " A"));
    set("bal_ts", bAttr("bilanciamento_ultimo_aggiustamento", ""));

    // bilanciamento casa (switch integrazione + config dal sensore Programmazione)
    const pgHome = (_pg && _pg.attributes && _pg.attributes.home) ? _pg.attributes.home : {};
    const homeEnt = pgHome.sensor ? S._hass.states[pgHome.sensor] : null;
    let hw = homeEnt ? parseFloat(String(homeEnt.state).replace(",", ".")) : null;
    if (hw !== null && !isNaN(hw) && /kw/i.test(String(homeEnt.attributes.unit_of_measurement || ""))) hw *= 1000;
    set("home_w", (hw === null || isNaN(hw)) ? "—" : S._fmt(hw, 0) + " W");
    set("home_hi", pgHome.meter_kw ? S._fmt(Number(pgHome.meter_kw) * 1000, 0) + " W" : "—");
    set("home_amps", sNum && !isNaN(parseFloat(sNum.state)) ? S._fmt(parseFloat(sNum.state), 0) + " A" : "—");
    const homeSw = S._hass.states[S._swid("bilanciamento_casa")];
    set("home_state", homeSw ? (homeSw.state === "on" ? "attivo" : "spento") : "—");
    this._ricWallbox(root, stateEnt, autoColl);
  }
  /** la parte alta di p11: livello verso l'obiettivo, stima leggibile, comandi spiegati */
  _ricWallbox(root, stateEnt, autoColl) {
    const q = (c) => root.querySelector(`[data-c="${c}"]`);
    const inCarica = this._chargeOn() || (!!stateEnt && stateEnt.state === "charging");
    const eroe = q("ric-wb");
    if (eroe) eroe.classList.toggle("in-carica", inCarica);

    const soc = this._field("batt"), ob = this._num(this._nid("obiettivo_ricarica"));
    const barra = q("ric-wb-bar"), tacca = q("ric-wb-tacca");
    if (barra) barra.style.width = `${typeof soc === "number" ? Math.max(0, Math.min(100, soc)) : 0}%`;
    if (tacca) { tacca.hidden = ob === null; tacca.style.left = `${Math.max(0, Math.min(100, ob || 0))}%`; }
    this._testo(q("ric-wb-ora"), typeof soc === "number" ? this._tx("ric_ora_batt", { soc: Math.round(soc) }) : _t("ric_batt_nodato"));
    this._testo(q("ric-wb-ob"), ob === null ? "" : this._tx("u_obiettivo", { soc: Math.round(ob) }));
    const fine = q("ric-wb-fine");
    if (fine) fine.hidden = !(inCarica && this._oraFine());

    // tempo: il sensore dà "01:15:00" (o un numero con la sua unità); zero vuol dire che non c'è stima
    const t = this._st(this._sid("tempo_ricarica_stimato")) || this._field("tempo_ric");
    const raw = t ? String(t.state) : "";
    const m = /^(\d+):(\d\d)(?::\d\d)?$/.exec(raw);
    const unita = String((t && t.attributes && t.attributes.unit_of_measurement) || "min").toLowerCase();
    const minuti = m ? +m[1] * 60 + +m[2] : parseFloat(raw) * (unita === "h" ? 60 : unita === "s" ? 1 / 60 : 1);
    this._testo(root.querySelector('[data-wb="tempo"]'), minuti > 0 ? this._ricDurata(minuti) : "—");
    const costo = this._field("costo_corr");
    // ad auto ferma il sensore dice quanto costa arrivare all'obiettivo da dove si è ora (il tempo non c'è)
    this._testo(q("ric-wb-l-costo"), inCarica ? _t("lbl_costo_stimato", "Costo stimato") : _t("ric_costo_obiettivo"));
    // senza la percentuale della batteria il costo sarebbe calcolato da zero
    this._testo(root.querySelector('[data-wb="costo"]'), typeof soc === "number" && typeof costo === "number" && costo > 0 ? this._soldi(costo) : "—");

    // perché un comando può non andare: wallbox muta o comando non configurato
    const muta = this._wbLettura().muta;
    // "la sessione non riguarda quest'auto" solo se una sessione c'è e si sa che il cavo non è qui
    const altra = q("ric-wb-altra");
    if (altra) {
      // l'energia di sessione resta anche a sessione chiusa: non basta per dire che ce n'è una
      const ses = this._st(this._sid("wallbox_tempo_sessione"));
      const sessione = this._wbDice() === "carica" || !!(ses && ses.attributes.attiva === true);
      altra.hidden = !!autoColl || muta || (sessione && !this._field("plug"));
      this._testo(altra, _t(sessione ? "ric_sessione_altra" : "p11_nessuna_ricarica"));
    }
    const manca = [this._cmdEnt(this._ov("wb_charge_switch")) ? "" : _t("toast_no_wb_start", "Avvio wallbox non impostato: sceglilo in Configura → Wallbox"),
      this._comandoStop() ? "" : _t("toast_no_wb_stop", "Stop wallbox non impostato: sceglilo in Configura → Wallbox")];
    // "Avvia" è l'azione principale solo se può riuscire; altrimenti si dice perché
    const attaccata = this._plugOn(), avvia = root.querySelector('#p11 [data-cmd="wb_start"]');
    if (avvia) avvia.classList.toggle("primario", attaccata && !muta && !inCarica && !!this._cmdEnt(this._ov("wb_charge_switch")));
    const cavo = muta || inCarica || attaccata ? "" : _t(this._field("plug") ? "ric_wb_staccata" : "ric_wb_spina_ignota");
    this._testo(q("ric-wb-guasto"), _frasi(muta ? _t("ric_wb_muta") : "", cavo, ...manca));

    const prog = this._sensorByPrefix("programmazione");
    const sc = (prog && prog.attributes.schedule && prog.attributes.schedule.ricarica) || null;
    this._testo(q("ric-wb-prog"), sc && sc.attivo && sc.inizio && sc.fine
      ? this._tx("ric_attivo_fascia", { da: String(sc.inizio).slice(0, 5), a: String(sc.fine).slice(0, 5), giorni: this._ricGiorni(sc.giorni || []) })
      : _t("ric_prog_spento"));

    const sporco = this._dirty.has("wbamp");
    const mod = root.querySelector('[data-ric-mod="corrente"]');
    if (mod) mod.classList.toggle("sporco", sporco);
    this._testo(q("ric-sporco-corrente"), sporco ? _t("ric_non_salvato") : "");
  }
  // ------------------------------------------------------------- ricarica: programmi e avvisi (p9)
  /** "lun-ven", "sab, dom", "tutti i giorni" da ["mon", …] */
  _ricGiorni(lista) {
    const si = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((k) => lista.includes(k));
    if (si.every(Boolean)) return _t("ric_tutti_giorni");
    if (!si.some(Boolean)) return _t("ric_nessun_giorno");
    // il 5 gennaio 2026 era un lunedì
    const nome = (i) => new Date(2026, 0, 5 + i).toLocaleDateString(_loc(), { weekday: "short" });
    const out = [];
    for (let i = 0; i < 7; i++) {
      if (!si[i]) continue;
      let j = i;
      while (j < 6 && si[j + 1]) j++;
      if (j - i >= 2) out.push(`${nome(i)}-${nome(j)}`); else for (let k = i; k <= j; k++) out.push(nome(k));
      i = j;
    }
    return out.join(", ");
  }
  /** la prima finestra non ancora finita nei giorni scelti: {inizio, fine} in ms, null senza giorni */
  _ricProssima(da, minuti, giorni, adesso = Date.now()) {
    const tz = this._tz(), K = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    for (let k = -1; k < 8; k++) {
      const g = _piuGiorni(_giornoDi(adesso, tz), k);
      if (!giorni.includes(K[new Date(g + "T12:00:00Z").getUTCDay()])) continue;
      const inizio = _epoch(g, da, tz), fine = inizio + minuti * 60000;
      if (fine > adesso) return { inizio, fine };
    }
    return null;
  }
  /** frasi e fascia delle 24 ore: leggono il modulo, così seguono quello che si sta scrivendo */
  _drawProgrammi(root) {
    const box = root.querySelector('[data-c="ric-fascia"]');
    if (!box) return;
    const q = (c) => root.querySelector(`[data-c="${c}"]`);
    const scrivi = (c, v) => this._testo(q(c), v);
    const campo = (t) => { const el = root.querySelector(t); return el ? String(el.value || "").slice(0, 5) : ""; };
    const acceso = (t) => !!(root.querySelector(t) || {}).checked;
    const scelti = (sel, chiave) => [...root.querySelectorAll(sel)].filter((e) => e.classList.contains("on")).map(chiave);
    const ora = /^\d\d:\d\d$/;
    const minuti = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
    const adesso = Date.now(), tz = this._tz();
    root.querySelectorAll("#p9 .dchip").forEach((e) => e.setAttribute("aria-pressed", String(e.classList.contains("on"))));

    // programma ricarica
    const da = campo('[data-sch="ricarica"][data-k="inizio"]'), a = campo('[data-sch="ricarica"][data-k="fine"]');
    const giorni = scelti('[data-schday^="ricarica|"]', (e) => e.dataset.schday.split("|")[1]);
    const attivo = acceso('input[data-schon="ricarica"]');
    const valido = ora.test(da) && ora.test(a);
    const durata = valido ? ((minuti(a) - minuti(da) + 1440) % 1440 || 1440) : 0;
    const frase = !valido ? _t("ric_mancano_orari")
      : this._tx(attivo ? "ric_attivo_fascia" : "ric_spento_fascia", { da, a, giorni: this._ricGiorni(giorni) });
    scrivi("ric-frase-ricarica", frase);
    const prossima = valido ? this._ricProssima(da, durata, giorni, adesso) : null;
    const soc = this._num(this._nid("obiettivo_ricarica"));
    const sotto = [
      attivo && prossima ? (prossima.inizio <= adesso ? this._tx("ric_in_corso", { quando: this._quando(prossima.fine, adesso) })
        : this._tx("ric_prossimo", { quando: this._quando(prossima.inizio, adesso) })) : "",
      soc !== null ? this._tx("u_obiettivo", { soc: Math.round(soc) }) : "",
      attivo && this._smartComanda() && Array.isArray(this._smart().piano) ? _t("sm_riserva") : "",
    ].filter(Boolean).join(" · ");
    scrivi("ric-sotto-ricarica", sotto);
    this._ricFascia(box, valido ? { da, a, durata, attivo: attivo && !!prossima, prossima, adesso, riassunto: `${frase}. ${sotto}` } : null);

    // programma clima
    const alle = campo('[data-sch="clima"][data-k="inizio"]');
    const gc = scelti('[data-schday^="clima|"]', (e) => e.dataset.schday.split("|")[1]);
    const sc = acceso('input[data-schon="clima"]');
    scrivi("ric-frase-clima", !ora.test(alle) ? _t("ric_mancano_orari")
      : this._tx(sc ? "ric_attivo_alle" : "ric_spento_alle", { ora: alle, giorni: this._ricGiorni(gc) }));
    const pc = sc && ora.test(alle) ? this._ricProssima(alle, 1, gc, adesso) : null;
    scrivi("ric-sotto-clima", pc ? this._tx("ric_prossimo", { quando: this._quando(pc.inizio, adesso) }) : "");

    // avviso batteria bassa
    const soglia = this._num(this._nid("batteria_minima_promemoria"));
    const d1 = campo('input[data-time="t_low_start"]'), d2 = campo('input[data-time="t_low_end"]');
    const gl = scelti("[data-lowday]", (e) => e.dataset.lowday);
    scrivi("ric-frase-bassa", soglia === null || !ora.test(d1) || !ora.test(d2) ? _t("ric_bassa_nodati")
      : this._tx(acceso('input[data-sw="sw_low"]') ? "ric_bassa_frase" : "ric_bassa_spenta",
        { soglia: Math.round(soglia), da: d1, a: d2, giorni: this._ricGiorni(gl) }));

    // moduli toccati e non ancora salvati
    for (const t of ["ricarica", "clima", "bassa"]) {
      const sporco = t === "bassa" ? !!this._lowTouched : !!(this._schTouched || {})[t];
      const mod = root.querySelector(`[data-ric-mod="${t}"]`);
      if (mod) mod.classList.toggle("sporco", sporco);
      scrivi(`ric-sporco-${t}`, sporco ? _t("ric_non_salvato") : "");
    }
  }
  /** la finestra di ricarica sull'asse di 24 ore, centrata sulla prossima notte utile */
  _ricFascia(box, f) {
    if (!f) { this._html(box, ""); return; }
    const tz = this._tz(), loc = _loc(), W = Math.round(box.clientWidth || 0) || 640, H = 3600000;
    const inizio = f.prossima ? f.prossima.inizio : _epoch(_giornoDi(f.adesso, tz), f.da, tz);
    const fine = inizio + f.durata * 60000;
    const t0 = Math.floor((inizio - (1440 - f.durata) * 30000) / H) * H, t1 = t0 + 24 * H;
    const x = (t) => Math.max(0, Math.min(W, ((t - t0) / (t1 - t0)) * W));
    const riga = (cls, t) => `<line class="${cls}" x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="18" y2="90"/>`;
    const posto = _corsie(W);
    const scritta = (cls, testo, pos) => {
      const px = posto("su", testo, pos);
      return px === null ? "" : `<text class="${cls}" x="${px.toFixed(1)}" y="12">${_esc(testo)}</text>`;
    };
    let s = _svgAsse(t0, t1, W, 18, 90, tz, loc);
    const x0 = x(inizio), x1 = x(fine);
    s += `<rect class="ric-banda${f.attivo ? "" : " spenta"}" x="${x0.toFixed(1)}" y="32" width="${Math.max(2, x1 - x0).toFixed(1)}" height="44" rx="4"/>`;
    s += scritta("tr-nome", f.da, [[x0, "start"], [x0, "end"]]) + scritta("tr-nome", f.a, [[x1, "end"], [x1, "start"]]);
    const dentro = this._ricDurata(f.durata);
    if (x1 - x0 > _largo(dentro) + 8) s += `<text class="ric-in${f.attivo ? "" : " spenta"}" x="${((x0 + x1) / 2).toFixed(1)}" y="59" text-anchor="middle">${_esc(dentro)}</text>`;
    // la partenza prevista dice se la ricarica finisce in tempo
    const uso = this._st(this._sid("uso_tipico"));
    const parte = uso ? this._ricMs(uso.attributes.partenza_prevista) : NaN;
    let partenza = "";
    if (parte > t0 && parte < t1) {
      partenza = this._tx("ric_parti", { ora: _hhmm(parte, tz) });
      s += riga("ric-parti", parte) + scritta("", partenza, [[x(parte), "start"], [x(parte), "end"]]);
    }
    if (f.adesso > t0 && f.adesso < t1) {
      s += riga("tr-ora", f.adesso) + scritta("tr-adesso", this._tx("tr_ora", { ora: _hhmm(f.adesso, tz) }), [[x(f.adesso), "middle"], [x(f.adesso), "start"], [x(f.adesso), "end"]]);
    }
    const nome = `${f.riassunto}${partenza ? ". " + partenza : ""}`;
    this._html(box, `<svg viewBox="0 0 ${W} 108" height="108" role="img" aria-label="${_esc(nome)}">${s}</svg>`);
  }
  /** "1 h 15 min", "45 min", "7 h" */
  _ricDurata(min) {
    const m = Math.max(0, Math.round(Number(min) || 0)), h = Math.floor(m / 60);
    return [h ? `${h} h` : "", m % 60 || !h ? `${m % 60} min` : ""].filter(Boolean).join(" ");
  }
  /** istante da "2026-10-15T07:45+02:00" o da data e ora scritte senza fuso */
  _ricMs(v) {
    const s = String(v || "");
    if (/T\d\d:\d\d.*(Z|[+-]\d\d:?\d\d)$/.test(s)) return Date.parse(s);
    return /^\d{4}-\d\d-\d\d/.test(s) ? _epoch(s.slice(0, 10), s.slice(11, 16), this._tz()) : NaN;
  }
  _ricAnnulla(tipo) {
    const root = this.shadowRoot;
    if (tipo === "corrente") this._dirty.delete("wbamp");
    else if (tipo === "bassa") this._lowTouched = false;
    else {
      if (this._schTouched) this._schTouched[tipo] = false;
      // senza una programmazione salvata restano i valori di partenza
      root.querySelectorAll(`[data-sch="${tipo}"]`).forEach((el) => { el.value = el.getAttribute("value") || ""; });
      const on = root.querySelector(`input[data-schon="${tipo}"]`);
      if (on) on.checked = false;
      root.querySelectorAll(`[data-schday^="${tipo}|"]`).forEach((el) => el.classList.remove("on"));
    }
    this._update();
    const salva = root.querySelector(`[data-ric-mod="${tipo}"] .ric-primo`);
    if (salva && salva.focus) salva.focus();   // il pulsante Annulla è appena sparito
  }
  /** "Soglia: salvato", col nome del campo che si è cambiato */
  _ricSalvato(el) {
    const campo = el.closest(".campo"), riga = el.closest(".row") || el.closest(".inp");
    const nodo = campo ? campo.childNodes[0] : riga && riga.querySelector("span");
    const et = el.getAttribute("aria-label") || (nodo ? nodo.textContent.trim() : "");
    return et ? this._tx("ric_salvato", { cosa: et }) : _t("ric_salvato_solo");
  }
  /** ascoltatori delle mie pagine: agganciati a ogni _build, sugli elementi nuovi */
  _ricBind() {
    const root = this.shadowRoot;
    const ridisegna = () => this._drawProgrammi(root);
    const misure = () => { this._drawSmart(root); this._drawProgrammi(root); this._drawPartenze(root); };
    root.querySelectorAll("#p9 [data-sch], #p9 [data-schon], #p9 [data-time], #p9 .dchip").forEach((el) =>
      ["input", "change", "click"].forEach((t) => el.addEventListener(t, ridisegna)));
    const cursore = root.getElementById("wb_amp");
    // "input" risale fino alla radice (che segna il campo toccato) dopo questo ascoltatore
    if (cursore) cursore.addEventListener("input", () => {
      const mod = root.querySelector('[data-ric-mod="corrente"]');
      if (mod) mod.classList.add("sporco");
      this._testo(root.querySelector('[data-c="ric-sporco-corrente"]'), _t("ric_non_salvato"));
    });
    // p4: dettagli di una ricarica, filtri locali, modulo manuale
    const tab = root.querySelector('[data-c="tab-ricariche"]');
    if (tab) tab.addEventListener("click", (ev) => {
      const b = ev.target && ev.target.closest ? ev.target.closest("[data-ric-det]") : null;
      if (!b) return;
      const id = b.dataset.ricDet, aperte = this._ricAperte || (this._ricAperte = new Set());
      if (aperte.has(id)) aperte.delete(id); else aperte.add(id);
      this._tableRicariche(root);
    });
    const togli = root.querySelector('[data-c="ric-togli"]');
    if (togli) togli.addEventListener("click", () => {
      this._ricDay = null;
      this._ricQ = "";
      const cerca = root.querySelector("[data-rs]");
      if (cerca) { cerca.value = ""; if (cerca.focus) cerca.focus(); }
      this._tableRicariche(root); this._calRic(root);
    });
    root.querySelectorAll("[data-mc]").forEach((el) => el.addEventListener("input", () => {
      this._ricToccato = true;
      if (el.dataset.mc === "kwh") this._erroreKwh("");
      this._ricManuale();
    }));
    root.querySelectorAll("[data-ric-annulla]").forEach((b) => b.addEventListener("click", () => this._ricAnnulla(b.dataset.ricAnnulla)));
    // i disegni prendono la larghezza del loro posto
    if (this._ricRo) this._ricRo.disconnect();
    if (typeof window === "undefined" || !window.ResizeObserver) return;
    const larghezze = new Map();
    this._ricRo = new window.ResizeObserver((voci) => {
      let cambiate = false;
      voci.forEach((v) => {
        const w = Math.round(v.contentRect.width);
        if (w && larghezze.get(v.target) !== w) { larghezze.set(v.target, w); cambiate = true; }
      });
      if (cambiate && this._hass) misure();
    });
    root.querySelectorAll('[data-c="sm-ore"], [data-c="ric-fascia"], [data-c="ric-settimana"]').forEach((el) => this._ricRo.observe(el));
  }

  // ------------------------------------------------------------- ricarica: ricariche (p4)
  /** quanto si è speso, filtro in vista, mesi; i valori vengono dai sensori */
  _drawSpese(root) {
    if (!root.querySelector('[data-c="ric-costo-oggi"]')) return;
    const q = (c) => root.querySelector(`[data-c="${c}"]`);
    ["oggi", "sett", "mese", "anno"].forEach((k) => {
      const v = this._field("costo_" + k);
      this._testo(q("ric-costo-" + k), typeof v === "number" ? this._soldi(v) : "—");
    });
    const cur = this._moneyUnit();
    this._testo(q("ric-l-prezzo"), this._tx("ric_prezzo_medio", { u: cur }));
    this._testo(q("ric-h-prezzo"), this._tx("ric_prezzo_medio", { u: cur }));

    const s = this._st(this._sid("storico_giornaliero"));
    const mesi = (s && s.attributes.mesi) || {};
    const anni = Object.keys(mesi).sort();
    const costo = [], prezzo = [];
    anni.forEach((y) => Object.keys(mesi[y]).sort().forEach((m) => {
      const d = mesi[y][m], c = parseFloat(d.costo) || 0, kwh = parseFloat(d.kwh) || 0;
      if (![d.km, d.kwh, d.costo].some((x) => parseFloat(x) > 0)) return;   // mese mai usato
      const et = new Date(+y, +m - 1, 1).toLocaleDateString(_loc(), { month: "short" }) + (anni.length > 1 ? " ’" + y.slice(2) : "");
      // sopra la barra il numero tondo, in tabella i centesimi
      costo.push({ et, v: this._moneyV(c), breve: this._fmtMoney(c, 0), testo: this._fmtMoney(c, 2) });
      // prezzo medio arrotondato per eccesso al centesimo (scelta dell'integrazione, CHANGELOG)
      if (kwh > 0) {
        const costo = this._moneyV(c), p = Math.ceil((costo / kwh) * 100 - 1e-9) / 100;
        prezzo.push({ et, v: p, testo: this._fmt(p, 2) });
      }
    }));
    const disegna = (el, dati, titolo, unita) => this._html(el, dati.some((d) => d.v > 0)
      ? _grafBarre(dati.slice(-12), { titolo, unita, colonne: [_t("ric_f_mese"), unita] })
      : `<p class="vuoto">${_t("ric_mesi_vuoto")}</p>`);
    disegna(q("ric-graf-costo"), costo, _t("h3_costo_ricarica_mese", "Spesa per mese"), cur);
    disegna(q("ric-graf-prezzo"), prezzo, this._tx("ric_prezzo_medio", { u: cur }), cur + "/kWh");
    this._ricAttivo(root);
    this._ricManuale();
  }
  /** periodo in vista e filtro attivo, detti a parole */
  _ricAttivo(root) {
    const el = root.querySelector('[data-c="ric-attivo"]');
    if (!el) return;
    const val = (k) => {
      const sel = root.querySelector(`select[data-sel="${k}"]`);
      const s = sel && this._hass && this._hass.states[sel.dataset.ent];
      return s && !["unknown", "unavailable"].includes(s.state) ? s.state : "";
    };
    const q = (this._ricQ || "").trim();
    const premuto = this._ricDay ? (this._ricDay === this._dayKey() ? "oggi" : "") : { Settimana: "sett", Mese: "mese", Anno: "anno" }[val("sel_periodo")];
    const chiave = { Oggi: "oggi", Settimana: "sett", Mese: "mese", Anno: "anno" };
    root.querySelectorAll('[data-cmd="ric_period"]').forEach((b) => b.setAttribute("aria-pressed", String(chiave[b.dataset.per] === premuto)));
    const parti = [];
    if (this._ricDay) parti.push(this._tx("ric_solo_giorno", { g: this._d(this._ricDay) }));
    else ["sel_periodo", "sel_mese", "sel_anno", "sel_tipo"].forEach((k) => {
      const v = val(k);
      if (v && !/^tutt/i.test(v) && !(q && k === "sel_tipo")) parti.push(k === "sel_tipo" ? this._tipoTxt(v) : _ui(v));
    });
    if (q) parti.push(`“${q}”`);
    this._testo(el, parti.length ? this._tx("ric_stai_vedendo", { cosa: parti.join(" · ") }) : _t("ric_tutte"));
    // sul telefono i filtri sono chiusi: il bottone dice quanti ne sono attivi
    const n = this._ricDay ? 1 : parti.length - (q ? 1 : 0);
    this._testo(root.querySelector('[data-cmd="ric_filtri"]'), _t("vg_filtri") + (n ? ` (${n})` : ""));
    const togli = root.querySelector('[data-c="ric-togli"]');
    if (togli) togli.hidden = !(this._ricDay || q);
  }
  /** modulo manuale: titolo, "non salvato" e Annulla */
  _ricManuale() {
    const root = this.shadowRoot;
    const campo = (k) => root.querySelector(`[data-mc="${k}"]`);
    const titolo = root.querySelector('[data-c="ric-man-titolo"]');
    if (!titolo) return;
    const scritto = ["data", "kwh", "costo", "km", "durata", "descrizione"].some((k) => (campo(k) || {}).value);
    const modifica = !!this._editCid;
    this._testo(titolo, modifica
      ? this._tx("ric_modifica_del", { g: this._d((this._editWhen || {}).data) })
      : _t("h3_aggiungi_ricarica_manuale", "Aggiungi ricarica manuale"));
    const annulla = root.querySelector('[data-cmd="cancel_edit_charge"]');
    if (annulla) {
      annulla.style.display = modifica || scritto ? "" : "none";
      this._testo(annulla, modifica ? _t("btn_cancel_edit", "Annulla modifica") : _t("dlg_annulla"));
    }
    const mod = root.querySelector('[data-ric-mod="manuale"]');
    if (mod) mod.classList.toggle("sporco", modifica || scritto);
    const det = root.querySelector(".ric-manuale");
    if (det) det.classList.toggle("modifica", modifica);
    this._testo(root.querySelector('[data-c="ric-sporco-manuale"]'), this._ricToccato && scritto ? _t("ric_non_salvato") : "");
    if (!scritto) this._ricToccato = false;
  }

  // ------------------------------------------------------------- ricarica: pronto per partire (p12)
  /** "domani 07:45" con l'ora, "ieri" o la data se l'ora non c'è */
  _ricQuando(v) {
    const s = String(v || "");
    if (/T\d\d:\d\d| \d\d:\d\d/.test(s)) return this._quando(this._ricMs(s.replace(" ", "T")));
    const g = s.slice(0, 10), tz = this._tz();
    if (g === _giornoDi(Date.now(), tz)) return _t("ric_oggi");
    return g === _piuGiorni(_giornoDi(Date.now(), tz), -1) ? _t("u_ieri") : this._d(g);
  }
  _drawPartenze(root) {
    const box = root.querySelector('[data-c="ric-settimana"]');
    if (!box) return;
    const st = this._st(this._sid("uso_tipico"));
    const a = st ? st.attributes : {};
    const q = (c) => root.querySelector(`[data-c="${c}"]`);
    const camp = Number(a.campioni || 0), kwh = Number(a.kwh_mancanti || 0), soc = this._field("batt");
    const serve = Number(a.target_soc || 0);
    const stato = !st ? "vuoto" : a.notifica_attiva !== true ? "disattivo" : camp < 3 ? "imparo" : kwh > 1 ? "carica" : "pronto";
    const hero = q("ric-pronto");
    if (hero) {
      hero.classList.toggle("da-caricare", stato === "carica");
      hero.classList.toggle("pronto", stato === "pronto");
    }
    this._html(q("ric-icona"), stato === "pronto" ? _ico("spunta", 28) : stato === "carica" ? _ico("avviso", 28) : _ico("orologio", 28));
    const tacca = q("ric-tacca");
    if (tacca) {
      tacca.hidden = !(serve > 0);
      tacca.style.left = `${Math.min(100, serve)}%`;
    }
    this._testo(q("ric-ora-batt"), typeof soc === "number" ? this._tx("ric_ora_batt", { soc: Math.round(soc) }) : _t("ric_batt_nodato"));
    const impara = q("ric-impara");
    if (impara) impara.hidden = !(st && camp < 3);

    // il programma di ricarica, in una riga
    const prog = this._sensorByPrefix("programmazione");
    const sc = (prog && prog.attributes.schedule && prog.attributes.schedule.ricarica) || null;
    const attivo = !!(sc && sc.attivo && sc.inizio && sc.fine);
    this._testo(q("ric-prog-breve"), attivo
      ? this._tx("ric_attivo_fascia", { da: String(sc.inizio).slice(0, 5), a: String(sc.fine).slice(0, 5), giorni: this._ricGiorni(sc.giorni || []) })
      : _t("ric_prog_spento"));
    const banda = q("ric-leg-banda"), leg = q("ric-leg");
    if (banda) banda.hidden = !attivo;

    let week = Array.isArray(a.settimana) ? a.settimana : [];
    if (!week.some((w) => Number(w.departure_hour) > 0)) week = [];
    if (leg) leg.hidden = !week.length;
    if (!week.length) { this._html(box, `<p class="vuoto">${_t("ric_settimana_vuota")}</p>`); return; }
    const W = Math.round(box.clientWidth || 0) || 640;
    const L = 44, A = W - L - 4, alto = W < 480 ? 40 : 36, K = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
    const x = (ore) => L + (Math.max(0, Math.min(24, ore)) / 24) * A;
    const tz = this._tz(), adesso = Date.now();
    const oggi = (new Date(_giornoDi(adesso, tz) + "T12:00:00Z").getUTCDay() + 6) % 7;
    const parte = this._ricMs(a.partenza_prevista);
    const prossimo = isFinite(parte) && parte > adesso ? (new Date(_giornoDi(parte, tz) + "T12:00:00Z").getUTCDay() + 6) % 7 : -1;
    const ore = (hhmm) => +String(hhmm).slice(0, 2) + +String(hhmm).slice(3, 5) / 60;
    const nome = (i) => new Date(2026, 0, 5 + i).toLocaleDateString(_loc(), { weekday: "short" });
    const alt = alto * 7 + 4;
    // asse di un giorno qualunque: un secondo dentro la mezzanotte, così non compaiono date
    const t0 = Date.UTC(2001, 0, 1) + 1000, t1 = Date.UTC(2001, 0, 2) - 1000;
    let fondo = "", righe = "", sopra = "";
    const detti = [];
    for (let i = 0; i < 7; i++) {
      const w = week.find((r) => Number(r.weekday || 0) === i);
      const y = 4 + i * alto, m = y + alto / 2;
      if (i === prossimo) fondo += `<rect class="ric-prossimo" x="0" y="${y}" width="${W}" height="${alto}" rx="4"/>`;
      righe += `<line class="tr-base" x1="${L}" x2="${L + A}" y1="${m}" y2="${m}"/>`;
      sopra += `<text class="${i === prossimo ? "tr-nome ric-su" : "tr-muto"}" x="4" y="${m + 4}">${_esc(nome(i))}</text>`;
      if (attivo) {
        // la fascia comincia nel giorno scelto e può finire il mattino dopo
        const da = ore(sc.inizio), al = ore(sc.fine), notte = al <= da, gg = sc.giorni || [];
        const tratti = [];
        if (gg.includes(K[i])) tratti.push([da, notte ? 24 : al]);
        if (notte && gg.includes(K[(i + 6) % 7]) && al > 0) tratti.push([0, al]);
        tratti.forEach(([u, v]) => { righe += `<rect class="ric-banda tenue" x="${x(u).toFixed(1)}" y="${m - 6}" width="${Math.max(1, x(v) - x(u)).toFixed(1)}" height="12" rx="2"/>`; });
      }
      if (i === oggi) {
        const p = _parti(adesso, tz), px = x(p.hour + p.minute / 60).toFixed(1);
        righe += `<line class="tr-ora" x1="${px}" x2="${px}" y1="${y + 4}" y2="${y + alto - 4}"/>`;
      }
      const h = w ? Number(w.departure_hour || 0) : 0;
      const km = w ? this._kmTesto(Number(w.km_p80 || w.km_median || 0)) : "";
      if (!h) {
        sopra += `<text class="tr-muto${i === prossimo ? " ric-su" : ""}" x="${L + 6}" y="${m - 6}">${_esc(_t("ric_nessuna"))}</text>`;
        continue;
      }
      const tot = Math.round(h * 60) % 1440;   // un solo arrotondamento: mai "07:60"
      const hh = `${_due(Math.floor(tot / 60))}:${_due(tot % 60)}`;
      const stima = String(w.source || (Number(w.samples || 0) >= 3 ? "learned" : "reserve")) !== "learned";
      const px = x(h);
      sopra += `<circle class="ric-punto${stima ? " stima" : ""}" cx="${px.toFixed(1)}" cy="${m}" r="6"/>`;
      const testo = `${hh} · ${km}`, destra = px + 12 + _largo(testo) <= W;
      sopra += `<text${i === prossimo ? ' class="ric-su"' : ""} x="${(destra ? px + 12 : px - 12).toFixed(1)}" y="${m + 4}" text-anchor="${destra ? "start" : "end"}"><tspan class="ric-ora">${hh}</tspan> · ${_esc(km)}</text>`;
      detti.push(`${nome(i)} ${testo}`);
    }
    let asse = _svgAsse(t0, t1, A, 4, alt, "UTC", _loc());
    asse += `<text class="tr-muto" x="0" y="${alt + 14}">00</text><text class="tr-muto" x="${A}" y="${alt + 14}" text-anchor="end">24</text>`;
    const riassunto = `${_t("lrn_week", "Settimana tipica")}: ${detti.join("; ")}`;
    this._html(box, `<svg viewBox="0 0 ${W} ${alt + 20}" height="${alt + 20}" role="img" aria-label="${_esc(riassunto)}">${fondo}<g transform="translate(${L},0)">${asse}</g>${righe}${sopra}</svg>`);
  }

  /** Elenco delle automazioni attive (Renault / Wallbox / Bilanciamento). */
  /** Timeline della posizione: cambi di zona registrati dal coordinator (stile cronologia HA). */
  _drawPosHistory(root) {
    const host = root.querySelector('[data-c="pos-history"]');
    if (!host) return;
    const hist = this._storiaPosizione();
    if (!hist.length) {
      this._html(host, `<p class="vuoto">${_t("p1_no_pos")}</p>`);
      return;
    }
    // le ultime 5 in vista, le altre in un dettaglio apribile
    const ordine = [...hist].reverse();
    const riga = (h) => {
      const ts = String(h.ts || "");
      return `<div class="p1-tappa"><time>${_esc(this._p1Data(ts.slice(0, 10), ts.slice(11, 16)))}</time><span>${_esc(h.loc || "—")}</span></div>`;
    };
    let html = ordine.slice(0, 5).map(riga).join("");
    if (ordine.length > 5) {
      html += `<details class="apri" data-tutte><summary>${this._tx("u_mostra_tutte", { n: ordine.length })}</summary>${ordine.slice(5).map(riga).join("")}</details>`;
    }
    this._html(host, html);
  }

  _drawAutos(root) {
    const host = root.querySelector('[data-c="autos-on"]');
    if (!host) return;
    const list = Object.values(this._hass.states)
      .filter((s) => s.entity_id.startsWith("automation.") && s.state === "on"
        && /renault|wallbox|bilanc/i.test(s.entity_id + " " + (s.attributes.friendly_name || "")))
      .sort((a, b) => String(a.attributes.friendly_name || a.entity_id)
        .localeCompare(String(b.attributes.friendly_name || b.entity_id), "it"));
    this._html(host, list.length
        ? list.map((s) => `<div class="row"><span>${_esc(s.attributes.friendly_name || s.entity_id)}</span></div>`).join("")
      : `<p class="vuoto">${_t("p1_no_auto")}</p>`);
  }
  /** Toggle on/off delle automazioni create (pagina Automazioni). */
  _drawNotifSwitches(root) {
    const host = root.querySelector('[data-c="notif-switches"]');
    if (!host) return;
    const S = this;
    // [switch, label, campo orario]: l'orario c'e' solo dove la notifica parte a
    // un'ora fissa (riepilogo, scadenze). Avvio/fine ricarica e batteria bassa
    // nascono da un evento: un orario non avrebbe senso.
    const rows = [
      ["riepilogo_giornaliero", _t("nt_sum", "Riepilogo giornaliero"), "t_sum"],
      ["promemoria_scadenze", _t("nt_deadline", "Promemoria scadenze"), "t_dead"],
      ["notifica_avvio_ricarica", _t("nt_start", "Notifica avvio ricarica"), null],
      ["notifica_fine_ricarica", _t("nt_end", "Notifica fine ricarica"), null],
      // promemoria batteria bassa: ha il suo gruppo (data-sw="sw_low") con soglia, orari e giorni
      ["avviso_pronto_per_partire", _t("nt_ready", "Avviso partenza"), null],
    ];
    const sig = rows.map(([k, , tf]) => `${S._swid(k)}|${tf ? S._field(tf) : ""}`).join("|");
    if (host.dataset.sig !== sig) {
      host.dataset.sig = sig;
      host.innerHTML = rows.map(([k, label, tf]) =>
        `<div class="row"><span>${label}</span><span class="ric-azione">` +
        (tf ? `<input type="time" data-time="${tf}" aria-label="${_esc(`${_t("lbl_orario", "Orario")}: ${label}`)}">` : "") +
        `<label class="switch"><input type="checkbox" role="switch" data-ntsw="${_esc(S._swid(k))}" aria-label="${_esc(label)}"><span></span></label></span></div>`).join("");
      host.querySelectorAll("[data-ntsw]").forEach((el) => el.addEventListener("change", () =>
        S._call("switch", el.checked ? "turn_on" : "turn_off", { entity_id: el.dataset.ntsw },
          el.checked ? "Notifica attivata" : "Notifica disattivata")
          .then((ok) => { if (!ok) el.checked = !el.checked; })));
      host.querySelectorAll("input[data-time]").forEach((inp) => inp.addEventListener("change", () => {
        const eid = S._field(inp.dataset.time);
        if (!eid || !inp.value) return;
        S._call("time", "set_value", { entity_id: eid, time: inp.value + ":00" },
          "" + _t("nt_time_saved", "Orario salvato"));
      }));
    }
    rows.forEach(([k, , tf]) => {
      const id = S._swid(k);
      const el = host.querySelector(`[data-ntsw="${id}"]`);
      const st = S._hass.states[id];
      if (el && st && el.getRootNode().activeElement !== el) el.checked = st.state === "on";
      if (tf) {
        const ti = host.querySelector(`input[data-time="${tf}"]`);
        const tid = S._field(tf);
        if (ti && tid) {
          ti.dataset.ent = tid;
          const tst = S._hass.states[tid];
          if (tst && ti.getRootNode().activeElement !== ti) ti.value = String(tst.state).slice(0, 5);
        }
      }
    });
  }
  _drawAutoToggles(root) {
    const host = root.querySelector('[data-c="autos-created"]');
    if (!host) return;
    const S = this;
    const list = Object.values(S._hass.states)
      .filter((s) => s.entity_id.startsWith("automation.")
        && s.state !== "unavailable" && s.state !== "unknown"
        && /renault_ev_center|renault|wallbox|bilanc/i.test(s.entity_id + " " + (s.attributes.friendly_name || "")))
      .sort((a, b) => String(a.attributes.friendly_name || a.entity_id)
        .localeCompare(String(b.attributes.friendly_name || b.entity_id), "it"));
    // ricostruisco la lista SOLO se è cambiata: così il refresh periodico non
    // ricrea i checkbox (niente flicker, niente stato "spento" transitorio)
    const sig = list.map((s) => s.entity_id).join("|");
    if (host.dataset.sig !== sig) {
      host.dataset.sig = sig;
      host.innerHTML = list.length
        ? list.map((s) => {
          const nome = _esc(s.attributes.friendly_name || s.entity_id);
          return `<div class="row"><span>${nome}</span><label class="switch"><input type="checkbox" role="switch" aria-label="${nome}" ${s.state === "on" ? "checked" : ""} data-auto="${_esc(s.entity_id)}"><span></span></label></div>`;
        }).join("")
        : `<p class="vuoto">${_t("p9_auto_vuoto")}</p>`;
      host.querySelectorAll("[data-auto]").forEach((el) => el.addEventListener("change", () =>
        S._call("renault_ev_center", "set_auto_state",
          { entity_id: el.dataset.auto, state: el.checked ? "on" : "off" },
          el.checked ? "Automazione attivata" : "Automazione disattivata")
          .then((ok) => { if (!ok) el.checked = !el.checked; })));
    }
    // stato sempre allineato a HA, senza toccare quello che l'utente sta cliccando
    list.forEach((s) => {
      const el = host.querySelector(`[data-auto="${s.entity_id}"]`);
      if (el && el.getRootNode().activeElement !== el) el.checked = s.state === "on";
    });
  }
  /** preme / accende / spegne secondo il dominio dell'entità */
  /** l'entità che ferma la carica: interruttore mappato della wallbox o pulsante dell'auto */
  _comandoStop() { return this._cmdEnt(this._ov("wb_stop_switch")) || this._cmdEnt(...this._carCmd("button", "stop_charge")); }
  _press(state, msg, verb = "turn_on") {
    const d = state.entity_id.split(".")[0];
    if (d === "button" || d === "input_button") return this._call(d, "press", { entity_id: state.entity_id }, msg);
    return this._call(d === "switch" ? "switch" : "homeassistant", verb, { entity_id: state.entity_id }, msg);
  }
  /** un doppio clic non manda due volte: il pulsante resta lì, col fuoco, spento finché la chiamata è in corso */
  _unaVolta(el, fai) {
    if (el && el.getAttribute("aria-disabled") === "true") return;
    if (el) el.setAttribute("aria-disabled", "true");
    const fine = () => { if (el) el.removeAttribute("aria-disabled"); };
    Promise.resolve(fai()).then(fine, fine);
  }
  // ------------------------------------------------------------- carica intelligente
  /** attributi del sensore con lo stato in "stato"; null con un'integrazione senza questa funzione */
  _smart() {
    const s = this._st(this._sid("carica_intelligente"));
    return s && s.attributes && s.attributes.modo ? { ...s.attributes, stato: s.state } : null;
  }
  /** avvio e stop passano dal piano: un comando diretto verrebbe disfatto al giro dopo */
  _smartComanda() {
    const s = this._smart();
    return !!s && s.modo === "attiva" && s.comandi && s.casa !== false;
  }
  _smartAzione(azione, msg) {
    return this._call("renault_ev_center", "smart_action", { azione }, msg || _t("sm_t_" + azione));
  }
  _smartModo(modo) {
    const s = this._smart(), eid = this._selid("modalita_carica_intelligente");
    if (modo === "attiva" && s && !s.comandi) { this._avvisa(_t("sm_no_cmd")); return Promise.resolve(false); }
    return this._call("select", "select_option", { entity_id: eid, option: modo }, this._tx("sm_t_modo", { modo: _t("sm_m_" + modo) }));
  }
  /** "02:00–04:00, 05:00–05:40"; il giorno solo quando non è quello atteso (oggi o stanotte) */
  _smartOre(piano, adesso = Date.now()) {
    const tz = this._tz();
    return (piano || []).map((b) => {
      const a = Date.parse(b.inizio), z = Date.parse(b.fine);
      const vicino = a - adesso < 20 * 3600000;
      return `${vicino ? _hhmm(a, tz) : this._quando(a, adesso)}–${_hhmm(z, tz)}`;
    }).join(", ");
  }
  _drawSmart(root) {
    const sez = root.querySelector('[data-c="smart"]');
    if (!sez) return;
    const s = this._smart();
    sez.hidden = !s;
    if (!s) return;
    const q = (c) => root.querySelector(`[data-c="${c}"]`);
    const scrivi = (c, v) => { this._testo(q(c), v); q(c).hidden = !v; };
    const adesso = Date.now(), piano = s.piano || [], ha = piano.length > 0;
    const parte = Date.parse(s.partenza), soc = s.stato === "subito" ? Math.round(s.pieno ? 100 : this._num(this._nid("obiettivo_ricarica")) || 80) : s.obiettivo;
    const chiave = { spenta: "sm_f_spenta", impara: "sm_f_impara", soc_ignoto: "sm_f_soc", saltata: "sm_f_salta", subito: "sm_f_ora" }[s.stato]
      || (!ha ? "sm_f_basta" : s.modo === "attiva" ? "sm_f_carica" : "sm_f_prova");
    scrivi("sm-frase", this._tx(chiave, { ore: this._smartOre(piano, adesso), soc, quando: this._quando(s.stato === "saltata" ? Date.parse(s.fino) : parte, adesso) }));
    const conPiano = ha && !["spenta", "saltata", "subito"].includes(s.stato);
    scrivi("sm-sotto", [
      conPiano ? this._tx("sm_s_parti", { quando: this._quando(parte, adesso) }) : "",
      conPiano ? `${this._fmt(s.kwh, 1)} kWh` : "",
      conPiano && typeof s.costo === "number" ? this._tx("sm_s_costo", { costo: this._soldi(s.costo) }) : "",
      s.pieno ? _t("sm_s_pieno") : "",
    ].filter(Boolean).join(" · "));
    scrivi("sm-avviso", [
      s.stato === "da_collegare" || (s.stato === "subito" && s.spina === false) ? _t("sm_s_collega") : "",
      s.stato === "fuori_casa" ? _t("sm_s_fuori") : "",
      conPiano && (s.corto || s.basta === false) ? _t("sm_s_corto") : "",
    ].filter(Boolean).join(" · "));
    root.querySelectorAll("[data-modo]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === s.modo)));
    scrivi("sm-nota", _t(s.comandi || s.modo === "attiva" ? "sm_n_" + s.modo : "sm_no_cmd"));
    const mostra = (cmd, si) => { const b = root.querySelector(`[data-cmd="${cmd}"]`); if (b) b.hidden = !si; };
    mostra("smart_ora", s.avvio && s.stato !== "subito");
    mostra("smart_salta", s.comandi && s.stato !== "saltata");
    mostra("smart_pieno", s.avvio && !s.pieno);
    mostra("smart_annulla", !!s.forzatura);
    this._smartGrafico(q("sm-ore"), s, adesso);
    this._smartConfronto(q("sm-confronto"), s.registro || []);
  }
  /** prezzo di ogni ora fino alla partenza; piene le ore in cui si carica */
  _smartGrafico(box, s, adesso) {
    const ore = (s.modo !== "spenta" && s.ore) || [], tz = this._tz(), H = 3600000;
    const noto = s.prezzo_noto !== false, fisso = s.fonte === "fisso";
    const prezzo = (p) => this._fmtMoney(p, 3);
    const leg = this.shadowRoot.querySelector('[data-c="sm-leg"]'), dati = this.shadowRoot.querySelector('[data-c="sm-dati"]');
    this._testo(this.shadowRoot.querySelector('[data-c="sm-fonte"]'), ore.length ? _t("sm_p_" + s.fonte) + (noto && !fisso ? ` (${this._moneyUnit()}/kWh)` : "") : "");
    leg.hidden = ore.length < 2;
    leg.querySelector("[data-stima]").hidden = !ore.some((o) => !o[2]);
    if (ore.length < 2) { this._html(box, ""); this._html(dati, ""); return; }
    const W = Math.round(box.clientWidth || 0) || 640, A = 24, Z = 112;
    const t0 = ore[0][0] * 1000, t1 = ore[ore.length - 1][0] * 1000 + H;
    const x = (t) => Math.max(0, Math.min(W, ((t - t0) / (t1 - t0)) * W));
    const valori = ore.map((o) => o[1]), max = Math.max(0, ...valori), min = Math.min(0, ...valori);
    const y = (v) => A + ((max - v) / (max - min || 1)) * (Z - A);
    const larga = x(t0 + H) - x(t0);
    let g = _svgAsse(t0, t1, W, A, Z, tz, _loc());
    for (const [t, p, sicuro, minuti] of ore) {
      const alto = fisso ? (Z - A) * 0.5 : Math.max(3, Math.abs(y(p) - y(0))), su = fisso ? Z - alto : Math.min(y(p), y(0));
      const passo = larga > 8 ? 2 : 1, a = x(t * 1000) + passo / 2, w = Math.max(1, larga - passo);
      g += `<rect class="sm-ora${sicuro ? "" : " stima"}" x="${a.toFixed(1)}" y="${su.toFixed(1)}" width="${w.toFixed(1)}" height="${alto.toFixed(1)}"/>`;
      // un'ora usata solo in parte è piena solo in parte
      if (minuti) g += `<rect class="sm-ora scelta" x="${a.toFixed(1)}" y="${(su + alto * (1 - Math.min(1, minuti / 60))).toFixed(1)}" width="${w.toFixed(1)}" height="${(alto * Math.min(1, minuti / 60)).toFixed(1)}"/>`;
    }
    const posto = _corsie(W);
    const scritta = (i) => {
      const cx = x(ore[i][0] * 1000 + H / 2), px = posto("su", prezzo(valori[i]), [[cx, "middle"], [cx, "start"], [cx, "end"]]);
      if (px !== null) g += `<text class="tr-nome" x="${px.toFixed(1)}" y="14">${_esc(prezzo(valori[i]))}</text>`;
    };
    if (noto && !fisso) { scritta(valori.indexOf(Math.min(...valori))); if (max > Math.min(...valori)) scritta(valori.indexOf(Math.max(...valori))); }
    const parte = Date.parse(s.partenza);
    if (parte > t0 && parte <= t1) g += `<line class="ric-parti" x1="${x(parte).toFixed(1)}" x2="${x(parte).toFixed(1)}" y1="${A - 4}" y2="${Z}"/>`;
    const nome = `${_t("sm_p_" + s.fonte)} ${_t("sm_l_scelte")}: ${this._smartOre(s.piano, adesso) || "—"}`;
    this._html(box, `<svg viewBox="0 0 ${W} 130" height="130" role="img" aria-label="${_esc(nome)}">${g}</svg>`);
    this._html(dati, _grafDati([_t("sm_c_ora"), ...(noto ? [`${this._moneyUnit()}/kWh`] : []), _t("sm_c_min")],
      ore.map((o) => [this._quando(o[0] * 1000, adesso), ...(noto ? [prezzo(o[1]) + (o[2] ? "" : " *")] : []), String(o[3])])));
  }
  _smartConfronto(box, righe) {
    if (!righe.length) { this._html(box, `<p class="nota">${_t("sm_c_vuoto")}</p>`); return; }
    const media = (c, k) => { const v = righe.filter((r) => r[c] > 0 && typeof r[k] === "number"); const e = v.reduce((n, r) => n + r[c], 0); return e ? v.reduce((n, r) => n + r[k], 0) / e : null; };
    const a = media("kwh", "costo"), b = media("kwh_veri", "costo_vero"), u = this._moneyUnit();
    const cella = (k, c) => (k > 0 ? [`${this._fmt(k, 1)} kWh`, typeof c === "number" ? this._soldi(c) : ""].filter(Boolean).join(" · ") : "—");
    const corpo = righe.map((r) => `<tr><th scope="row">${_esc(this._quando(Date.parse(r.da)))}</th><td>${_esc(cella(r.kwh, r.costo))}</td><td>${_esc(cella(r.kwh_veri, r.costo_vero))}</td></tr>`).join("");
    this._html(box, `${a !== null && b !== null ? `<p class="ric-sotto">${_esc(this._tx("sm_c_media", { a: `${this._fmtMoney(a, 3)} ${u}`, b: `${this._fmtMoney(b, 3)} ${u}` }))}</p>` : ""}
      <div class="scorri"><table><tr><th scope="col">${_t("sm_c_quando")}</th><th scope="col">${_t("sm_c_piano")}</th><th scope="col">${_t("sm_c_vere")}</th></tr>${corpo}</table></div>`);
  }
  _cmd(cmd, el) {
    if (ADMIN_CMDS.includes(cmd) && !this._isAdmin()) { this._avvisa(_t("admin_only")); return; }
    const D = "renault_ev_center";
    const vicino = el && el.closest && ["ac", "charge", "charge_stop", "wb_start", "wb_stop", "flash", "refresh_car", "smart_ora", "smart_salta", "smart_pieno", "smart_annulla", "smart_modo"].includes(cmd)
      ? el.closest(".comandi") || el.closest(".stato-testo") || el.closest(".sez") : null;
    this._esito = vicino ? vicino.querySelector("[data-esito]") : null;
    this._fx = el && el.closest && el.closest(".palco") && ["ac", "charge", "charge_stop", "flash", "horn", "refresh_car"].includes(cmd) ? cmd : null;
    switch (cmd) {
      case "ac": {
        // override esistente prima di tutto; poi solo comandi di QUESTA auto
        const cl = this._cmdEnt(
          this._ov("ac_button"),
          this._ov("climate"),
          ...this._carCmd("climate"),
          ...this._carCmd("button", "start_air_conditioner", "avviare_il_condizionatore_d_aria"),
        );
        if (!cl) this._avvisa(_t("toast_no_ac", "Nessun comando A/C impostato: sceglilo in Configura → Comandi"));
        else if (cl.entity_id.startsWith("climate.")) this._call("climate", "set_temperature", { entity_id: cl.entity_id, temperature: 21 }, "A/C: 21 °C");
        else this._press(cl, "A/C avviata");
        break;
      }
      case "smart_ora": case "smart_salta": case "smart_pieno": case "smart_annulla":
        this._unaVolta(el, () => this._smartAzione(cmd.slice(6)));
        break;
      case "smart_modo": this._unaVolta(el, () => this._smartModo(el.dataset.modo)); break;
      case "charge": {
        // comando dell'AUTO (app Renault); la wallbox di casa solo con l'auto a casa
        const { ent: b, fuori } = this._avvioP1();
        if (!b) { this._avvisa(fuori ? _t("p1_wb_fuori") : _t("toast_no_start", "Avvio carica non impostato: sceglilo in Configura → Comandi")); break; }
        if (this._smartComanda()) { this._unaVolta(el, () => this._smartAzione("ora")); break; }
        const dom = String(b.entity_id).split(".")[0];
        this._unaVolta(el, () => this._press(b, dom === "button" ? _t("t_avvio_auto") : _t("t_carica_avviata")));
        break;
      }
      case "close_trip":
        this._conferma({ titolo: _t("dlg_close_t"), testo: _t("dlg_close_d"), si: _t("dlg_close_si") })
          .then((ok) => { if (ok) this._call(D, "close_trip", {}, "Viaggio chiuso"); });
        break;
      case "openmap": this._moreInfo(this._ov("location") || this._car("device_tracker", "posizione")); break;
      case "csv": this._call(D, "export_trips_csv", {}, _t("toast_csv")); break;
      case "notify_save": this._saveNotifyTexts(); break;
      case "notify_test": this._call(D, "test_notification", { tipo: el.dataset.ntype }, "Notifica di prova inviata"); break;
      case "refresh_car": this._call(D, "refresh_car", {}, "Aggiornamento auto richiesto"); break;
      case "schsave_ricarica": this._unaVolta(el, () => this._saveSchedule("ricarica")); break;
      case "schsave_clima": this._unaVolta(el, () => this._saveSchedule("clima")); break;
      case "maint_tagliando": this._saveMaint("tagliando"); break;
      case "maint_gomme": this._saveMaint("gomme"); break;
      case "maint_add": this._addMaint(); break;
      case "costi_annulla_tagliando": this._costiAnnulla("mk:tagliando"); break;
      case "costi_annulla_gomme": this._costiAnnulla("mk:gomme"); break;
      case "costi_annulla_ass": this._costiAnnulla("f:ass"); break;
      case "costi_annulla_add": this._costiAnnulla("f:add"); break;
      case "costi_salva_ass": this._costiSalvaAss(); break;
      case "costi_annulla_zone": this._costiAnnulla("zones"); break;
      case "costi_annulla_testi": this._costiAnnulla("nt"); break;
      case "costi_piu_zona": this._costiPiuZona(); break;
      case "costi_vai_prezzi": case "costi_vai_batteria": case "costi_vai_aspetto": case "costi_vai_notifiche": case "costi_vai_dati": case "costi_vai_azzera":
        this._costiVai(cmd.slice("costi_vai_".length)); break;
      case "save_zones": this._saveZones(); break;
      case "export_data": this._exportData(); break;
      case "import_data": this._importData(); break;
      case "reset_km": case "reset_energia": case "reset_costi": {
        const scope = cmd.slice(6);
        const done = { km: "Km azzerati", energia: "Energia azzerata", costi: "Costi azzerati" }[scope];
        this._conferma({ titolo: _t(`dlg_reset_${scope}_t`), testo: `${_t(`dlg_reset_${scope}_d`)} ${_t("dlg_definitivo")}`, si: _t("dlg_azzera") })
          .then((ok) => { if (ok) this._call(D, "reset_counters", { scope }, done); });
        break;
      }
      // da quale data si parte (scadenza futura, altrimenti oggi) lo decide il servizio
      case "ass_plus6": case "ass_plus12": {
        const mesi = cmd === "ass_plus6" ? 6 : 12;
        this._conferma({ titolo: _t("dlg_rinnova_t"), testo: this._testoRinnovo(mesi), si: _t("dlg_rinnova_si"), pericolo: false })
          .then((ok) => { if (ok) this._call(D, "renew_insurance", { mesi }, mesi === 6 ? "Rinnovata +6 mesi" : "Rinnovata +1 anno"); });
        break;
      }
      case "switch": {
        const eid = el.dataset.ent;
        const s = this._hass.states[eid];
        if (!s) return;
        this._call("homeassistant", s.state === "on" ? "turn_off" : "turn_on", { entity_id: eid });
        break;
      }
      case "wb_start": {
        const b = this._cmdEnt(this._ov("wb_charge_switch"));
        if (!b) { this._avvisa(_t("toast_no_wb_start", "Avvio wallbox non impostato: sceglilo in Configura → Wallbox")); break; }
        this._unaVolta(el, () => (this._smartComanda() ? this._smartAzione("ora") : this._press(b, _t("t_carica_avviata"))));
        break;
      }
      case "wb_stop": {
        const b = this._comandoStop();
        if (!b) { this._avvisa(_t("toast_no_wb_stop", "Stop wallbox non impostato: sceglilo in Configura → Wallbox")); break; }
        if (this._smartComanda()) { this._smartAzione("salta", _t("sm_t_ferma")); break; }
        this._press(b, _t("t_carica_fermata"), "turn_off");
        break;
      }
      case "charge_stop": {
        const b = this._stopP1();
        if (!b) {
          this._avvisa(this._cmdEnt(this._ov("wb_stop_switch")) ? _t("p1_wb_ferma") : _t("toast_no_stop", "Stop carica non impostato: sceglilo in Configura → Wallbox"));
          break;
        }
        if (this._smartComanda()) { this._smartAzione("salta", _t("sm_t_ferma")); break; }
        this._press(b, _t("t_carica_fermata"), "turn_off");
        break;
      }
      case "wb_set_current": {
        const eid = this._ov("wallbox_max_current");
        if (!eid || !this._hass.states[eid]) { this._avvisa(_t("toast_no_wb_current")); break; }
        if (isNaN(parseFloat(this._hass.states[eid].state))) { this._avvisa(_t("ric_amp_nodato")); break; }
        const inp = this.shadowRoot.getElementById("wb_amp");
        const v = inp ? parseFloat(inp.value) : null;
        if (v) this._call(eid.split(".")[0], "set_value", { entity_id: eid, value: v }, `${_ui("Limite corrente")}: ${v} A`)
          .then((ok) => { if (ok) { this._dirty.delete("wbamp"); this._drawWallbox(this.shadowRoot); } });
        break;
      }
      case "horn": {
        const b = this._cmdEnt(this._ov("horn"), this._ov("horn_button"), ...this._carCmd("button", "sound_horn"));
        if (b) this._conferma({ titolo: _t("dlg_horn_t"), testo: _t("dlg_horn_d"), si: _t("dlg_horn_si"), pericolo: false })
          .then((ok) => { if (ok) this._press(b, "Clacson"); });
        else this._avvisa(_t("toast_no_horn", "Clacson non impostato: sceglilo in Configura → Comandi"));
        break;
      }
      case "flash": {
        const b = this._cmdEnt(this._ov("light"), this._ov("flash_button"), ...this._carCmd("button", "flash_lights"));
        if (!b) { this._avvisa(_t("toast_no_lights", "Luci non impostate: sceglile in Configura → Comandi")); break; }
        const d = String(b.entity_id).split(".")[0];
        if (d === "light" || d === "switch") this._call(d, "toggle", { entity_id: b.entity_id }, "Luci");
        else this._press(b, "Luci lampeggianti");
        break;
      }
      case "vg-rotte": case "vg-fonti": {
        const tab = this.shadowRoot.querySelector(cmd === "vg-rotte" ? "#p3 table.vg-rotte" : "#p3 table.vg-per");
        const aperto = !!tab && !tab.classList.contains(cmd === "vg-rotte" ? "tutte" : "fonti");
        if (tab) tab.classList.toggle(cmd === "vg-rotte" ? "tutte" : "fonti", aperto);
        if (el) el.setAttribute("aria-expanded", String(aperto));
        if (cmd === "vg-rotte") this._tableRotte(this.shadowRoot);
        else this._testo(el, _t(aperto ? "vg_per_fonti_no" : "vg_per_fonti"));
        break;
      }
      case "ric_filtri": {
        const box = this.shadowRoot.querySelector("#p4 .ric-filtri"), aperti = !!box && !box.classList.contains("aperti");
        if (box) box.classList.toggle("aperti", aperti);
        if (el) el.setAttribute("aria-expanded", String(aperti));
        break;
      }
      case "ric_period": {
        const per = (el && el.dataset && el.dataset.per) || "Mese";
        if (per === "Oggi") {
          this._ricDay = this._dayKey();
          this._ricMon = this._ricDay.slice(0, 7);
          this._tableRicariche(this.shadowRoot); this._calRic(this.shadowRoot);
          break;
        }
        this._ricDay = null;
        this._tableRicariche(this.shadowRoot); this._calRic(this.shadowRoot);
        const sel = this.shadowRoot.querySelector('select[data-sel="sel_periodo"]');
        if (!sel) break;
        sel.value = per;
        const eid = sel.dataset.ent || this._field("sel_periodo");
        if (eid) this._call("select", "select_option", { entity_id: eid, option: per }, `${_ui("Filtro")}: ${_ui(per)}`);
        break;
      }
      case "lowsave": {
        const giorni = [...this.shadowRoot.querySelectorAll("[data-lowday].on")].map((e) => e.dataset.lowday);
        this._call("renault_ev_center", "set_low_soc_days", { giorni }, "Giorni avviso salvati")
          .then((ok) => { if (ok) this._lowTouched = false; this._drawProgrammi(this.shadowRoot); });  // da ora li gestisce lo switch
        break;
      }
      case "add_charge_manual": {
        const g = (k) => this.shadowRoot.querySelector(`[data-mc="${k}"]`);
        const kwh = parseFloat((g("kwh") || {}).value);
        if (isNaN(kwh) || kwh <= 0) { this._avvisa(_t("toast_kwh", "Inserisci i kWh")); this._erroreKwh(_t("toast_kwh", "Inserisci i kWh")); break; }
        this._erroreKwh("");
        const costo = parseFloat((g("costo") || {}).value);
        const durata = parseInt((g("durata") || {}).value, 10);
        const data = (g("data") || {}).value || "";
        const tipo = (g("tipo") || {}).value || "Pubblica";
        const descrizione = ((g("descrizione") || {}).value || "").trim();
        const km = parseFloat((g("km") || {}).value);
        const fields = ["data", "kwh", "costo", "durata", "km", "descrizione"];
        const typed = fields.map((k) => (g(k) || {}).value || "");
        const editCid = this._editCid, editWhen = this._editWhen;
        let sent;
        if (this._editCid) {
          const payload = { charge_id: this._editCid, kwh, costo: isNaN(costo) ? 0 : costo, descrizione };
          // tendina vuota = tipo salvato che non è tra le voci: non lo si riscrive
          if ((g("tipo") || {}).value) payload.tipo = tipo;
          const orig = this._editWhen || { data: "", time: "12:00" };
          // manda la data (con l'ora originale) solo se è cambiata: altrimenti
          // l'update riscrive l'ora di inizio/fine a mezzogiorno
          if (data && data !== orig.data) payload.quando = `${data}T${orig.time}:00`;
          if (!isNaN(durata) && durata > 0) payload.durata_min = durata;
          if (!isNaN(km) && km > 0) payload.km = km;
          sent = this._call("renault_ev_center", "update_charge", payload, _t("toast_charge_updated", "Ricarica modificata"));
          this._editCid = null;
          this._editWhen = null;
          this._editUi(false);
        } else {
          const payload = { kwh, costo: isNaN(costo) ? 0 : costo, tipo };
          if (descrizione) payload.descrizione = descrizione;
          if (data) payload.quando = `${data}T12:00:00`;
          if (!isNaN(durata) && durata > 0) payload.durata_min = durata;
          if (!isNaN(km) && km > 0) payload.km = km;
          sent = this._call("renault_ev_center", "add_manual_charge", payload, _t("toast_charge_added", "Ricarica registrata"));
        }
        fields.forEach((k) => { const el = g(k); if (el) el.value = ""; });
        this._ricManuale();
        sent.then((ok) => {
          const det = this.shadowRoot.querySelector(".ric-manuale");
          if (ok && det) { this._fuoriDalModulo(det, editCid); det.open = false; }
        });
        sent.then((ok) => {
          if (ok || fields.some((k) => (g(k) || {}).value)) return;
          fields.forEach((k, i) => { const el = g(k); if (el) el.value = typed[i]; });
          this._editCid = editCid;
          this._editWhen = editWhen;
          if (editCid) this._editUi(true);
          else this._ricManuale();
        });
        break;
      }
      case "cancel_edit_charge": this._resetChargeForm(); break;
      case "vg-altri": this._vgQuanti += 30; this._tableViaggi(this.shadowRoot); break;
      case "vg-azzera": this._vgAzzera(); break;
      case "tfilter-reset": {
        const f = this.shadowRoot.querySelector('[data-tfd="from"]');
        const t = this.shadowRoot.querySelector('[data-tfd="to"]');
        if (f) f.value = "";
        if (t) t.value = "";
        this._update();
        break;
      }
    }
  }

// ------------------------------------------------------------- aggiornamento che non riscrive
  /** innerHTML solo se cambia, tenendo fuoco e <details> aperti; true se ha riscritto */
  _html(el, s) {
    if (!el || el._html === s) return false;
    const a = this.shadowRoot.activeElement;
    const dentro = a && el.contains && el.contains(a);
    const nomeDi = (d, i) => d.getAttribute("data-tk") || d.getAttribute("data-mk") || String(i);
    const prima = [...el.querySelectorAll("details")];
    const aperti = new Map(prima.map((d, i) => [nomeDi(d, i), !!d.open]));
    const titolo = dentro && a.tagName === "SUMMARY" ? prima.indexOf(a.parentNode) : -1;
    const nome = titolo < 0 ? null : nomeDi(prima[titolo], titolo);
    const torna = dentro && nome === null ? this._ritorno(a) : null;
    el._html = s;
    // solo nel testo: attributi e coordinate restano come sono
    el.innerHTML = s.replace(/>([^<]+)</g, (m, x) => `>${_unito(x)}<`);
    const dopo = [...el.querySelectorAll("details")];
    dopo.forEach((d, i) => { const k = nomeDi(d, i); if (aperti.has(k)) d.open = aperti.get(k); });
    // il fuoco torna dov'era: la pagina non deve muoversi, nemmeno per scoprire il controllo
    this._rimetto = true;
    if (torna) torna();
    else if (nome !== null) {
      const d = dopo.find((x, i) => nomeDi(x, i) === nome), n = d ? d.querySelector("summary") : null;
      if (n && n.focus) n.focus({ preventScroll: true });
    }
    this._rimetto = false;
    return true;
  }
  /** selettore che ritrova il controllo dopo una riscrittura */
  _chiaveDi(a) {
    if (a.id) return `[id="${a.id}"]`;
    const d = [...(a.attributes || [])].filter((x) => x.name.startsWith("data-"));
    if (d.length) return String(a.tagName).toLowerCase() + d.map((x) => `[${x.name}="${String(x.value).replace(/["\\]/g, "\\$&")}"]`).join("");
    return a.tagName === "SUMMARY" ? "summary" : null;
  }
  /** textContent solo se il testo di partenza cambia (la traduzione non lo fa riscrivere) */
  _testo(el, s) {
    if (!el) return;
    const v = _unito(s);
    if (el._t === v) return;
    el._t = v;
    el.textContent = v;
  }
  /** testo con segnaposto: _tx("st_a", { luogo }) */
  _tx(key, valori) {
    // le date croate finiscono col punto: a fine frase non va raddoppiato
    return _unito(_t(key).replace(/\{(\w+)\}/g, (m, k) => (valori[k] === undefined ? m : valori[k])).replace(/(\d\.)\.(?!\.)/g, "$1"));
  }

  // ------------------------------------------------------------- conferma unica
  _cosaRicarica(id) {
    const r = this._tutteRicariche().find((x) => Number(x.id) === id);
    if (!r) return `#${id}`;
    const costo = parseFloat(r.costo);
    return [this._d(r.data) + (r.ora_inizio ? ` ${r.ora_inizio}` : ""), `${this._fmt(parseFloat(r.kwh ?? r.energia ?? 0), 2)} kWh`,
      isNaN(costo) ? "" : this._soldi(costo)].filter(Boolean).join(" · ");
  }
  _cosaIntervento(id) {
    const s = this._st(this._sid("tagliandi"));
    const righe = (s && (s.attributes.items || s.attributes.lista)) || [];
    const r = righe.find((x) => Number(x.id) === id);
    if (!r) return `#${id}`;
    return [this._d(r.data), this._tipoTxt(r.tipo || ""), isNaN(parseFloat(r.costo)) ? "" : this._soldi(parseFloat(r.costo))].filter(Boolean).join(" · ");
  }
  /** scadenza attuale → nuova: stessa regola del servizio (dalla scadenza se futura, altrimenti da oggi) */
  _testoRinnovo(mesi) {
    const s = this._st(this._sid("assicurazione")) || this._st(this._sid("scadenza_assicurazione"));
    const attuale = s && /^\d{4}-\d\d-\d\d/.test(s.attributes.data || "") ? s.attributes.data.slice(0, 10) : "";
    const oggi = this._dayKey();
    const base = attuale > oggi ? attuale : oggi;
    const [y, m, g] = base.split("-").map(Number);
    const ultimo = new Date(Date.UTC(y, m - 1 + mesi + 1, 0)).getUTCDate();
    const nuova = new Date(Date.UTC(y, m - 1 + mesi, Math.min(g, ultimo))).toISOString().slice(0, 10);
    return this._tx("dlg_rinnova_d", { da: attuale ? this._d(attuale) : "—", a: this._d(nuova) });
  }
  /** l'unico dialogo di conferma del pannello; risolve true solo se si preme il pulsante d'azione */
  _conferma({ titolo, testo, si, pericolo = true }) {
    const d = this.shadowRoot.getElementById("conferma");
    if (!d) return Promise.resolve(false);
    if (this._chiudiConferma) this._chiudiConferma(false);
    const torna = this._ritorno(this.shadowRoot.activeElement);
    d.querySelector("h2").textContent = titolo;
    d.querySelector("p").textContent = testo;
    const ok = d.querySelector("[data-conferma]");
    ok.textContent = si;
    ok.className = pericolo ? "btn pericolo pieno" : "btn primario";
    return new Promise((risolvi) => {
      this._chiudiConferma = (scelta) => {
        this._chiudiConferma = null;
        if (d.close) d.close(); else d.removeAttribute("open");
        torna();
        risolvi(scelta);
      };
      if (d.showModal) d.showModal(); else d.setAttribute("open", "");
      const no = d.querySelector("[data-annulla]");
      if (no.focus) no.focus();
    });
  }

  // ------------------------------------------------------------- accessibilità di ciò che è già disegnato
  /** nome ai campi che hanno solo un testo accanto */
  _nomi(root) {
    root.querySelectorAll("input, select, textarea").forEach((el) => {
      if (el.getAttribute("aria-label") || el.closest(".campo")) return;
      const riga = el.closest(".inp") || el.closest(".row");
      const et = riga && riga.querySelector("span");
      const nome = (et && et.textContent.trim()) || el.getAttribute("placeholder") || el.getAttribute("title") || "";
      if (nome) el.setAttribute("aria-label", nome);
    });
  }
  /** intestazioni di colonna su ogni cella (elenco sul telefono) e valori cliccabili da tastiera */
  _rifinisci(root) {
    root.querySelectorAll(".main table").forEach((t) => {
      const th = [...t.querySelectorAll('th:not([scope="row"]):not([scope="rowgroup"])')];
      th.forEach((h) => { if (!h.getAttribute("scope")) h.setAttribute("scope", "col"); });
      const nomi = th.map((h) => h.textContent.trim());
      t.querySelectorAll("tr").forEach((tr) => [...tr.children].forEach((td, i) => {
        if (td.tagName === "TD" && nomi[i] && td.getAttribute("data-et") !== nomi[i]) td.setAttribute("data-et", nomi[i]);
      }));
    });
    root.querySelectorAll("[data-f]").forEach((el) => {
      if (el.tagName === "BUTTON" || el.closest("button") || !el.classList.contains("clk") || el.getAttribute("role")) return;
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
    });
    this._etichette(root);
  }
  /** un valore apribile si chiama con la sua etichetta e il dato, non col solo numero */
  _etichette(root) {
    const id = (el) => el.getAttribute("id") || (el.setAttribute("id", "rec-n" + (this._idN = (this._idN || 0) + 1)), el.getAttribute("id"));
    root.querySelectorAll('button.val, [data-f][role="button"]').forEach((b) => {
      if (b.getAttribute("aria-labelledby")) return;
      const riga = b.closest(".row") || b.closest(".num"), dd = b.closest("dd");
      const et = riga ? riga.querySelector(".l") || riga.children[0]
        : dd ? dd.parentNode.querySelector("dt")
          : b.closest(".p1-verdetto") ? b.closest("section").querySelector("h2")
            : b.parentNode.querySelector("small, .sr, [data-nome]");
      if (et && !et.contains(b)) b.setAttribute("aria-labelledby", `${id(et)} ${id(b)}`);
    });
  }

  // ------------------------------------------------------------- p1: avvisi e stato
  _tz() { return (this._hass && this._hass.config && this._hass.config.time_zone) || undefined; }
  /** "14:32", "ieri 19:51", "domani 07:45", altrimenti "mar 13 ott 07:45" (fuso di HA) */
  _quando(ms, adesso = Date.now()) {
    if (!isFinite(ms)) return "—";
    const tz = this._tz(), ora = _hhmm(ms, tz), g = _giornoDi(ms, tz), oggi = _giornoDi(adesso, tz);
    if (g === oggi) return ora;
    if (g === _piuGiorni(oggi, -1)) return `${_t("u_ieri")} ${ora}`;
    if (g === _piuGiorni(oggi, 1)) return `${_t("u_domani")} ${ora}`;
    return `${_dtf(_loc(), { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(ms)} ${ora}`;
  }
  _kmTesto(km) { return `${this._fmt(this._distV(km), km < 10 ? 1 : 0)} ${this._distUnit()}`; }
  _soldi(v) { return `${this._fmtMoney(v)} ${this._moneyUnit()}`; }
  _kwCarica() {
    // con l'auto fuori casa la potenza della wallbox non è la sua (anche "potenza_attuale" viene da lì)
    if (this._zoneName() && !this._aCasa()) return null;
    const w = this._field("wb_potenza");
    if (typeof w === "number" && w > 0.1) return w;
    const t = this._st(this._sid("tempo_ricarica_stimato"));
    const v = t ? parseFloat(t.attributes.potenza_attuale) : NaN;
    return v > 0.1 ? v : null;
  }
  _oraFine() {
    const s = this._st(this._sid("ora_completamento_ricarica"), this._leg("sensor.ora_completamento_ricarica"));
    return s && /^\d\d?:\d\d/.test(s.state) ? s.state.slice(0, 5) : null;
  }
  /** cambi di posizione registrati. Se dell'auto non si sa niente (né dove è, né km, né batteria) e
   *  l'elenco non nomina un solo luogo, quel "Fuori" non è un fatto: non si mostra */
  _storiaPosizione() {
    const s = this._st(this._sid("viaggi_recenti"));
    const h = s && s.attributes.pos_history;
    if (!Array.isArray(h)) return [];
    const niente = !this._zoneName() && this._field("odo") === null && this._field("batt") === null
      && h.every((p) => p.loc === "Fuori" || p.loc === "not_home");
    return niente ? [] : h;
  }
  /** la frase di stato in parole semplici */
  _frase() {
    const loc = this._zoneName();
    const dove = !loc || loc === "—" ? "" : loc === "Fuori" ? _t("st_fuori") : loc === "Casa" ? _t("st_a_casa") : this._tx("st_a", { luogo: loc });
    const viaggio = this._st(this._sid("trip_attivo"));
    if (viaggio && viaggio.state === "on") {
      const km = parseFloat(viaggio.attributes.km_percorsi);
      return km > 0 ? this._tx("st_viaggio_km", { km: this._kmTesto(km) }) : _t("st_viaggio");
    }
    if (this._chargeOn()) {
      let s = _t("st_carica");
      const kw = this._kwCarica(), ora = this._oraFine(), soc = this._num(this._nid("obiettivo_ricarica"));
      if (kw) s += this._tx("st_kw", { kw: this._fmt(kw, 1) });
      // in italiano "all'80%", "al 90%"
      if (ora && soc !== null) s += this._tx("st_obiettivo", { al: /^(1|8\d?|11)$/.test(String(Math.round(soc))) ? "all'" : "al ", soc: Math.round(soc), ora });
      else if (ora) s += this._tx("st_fine", { ora });
      const costo = this._field("costo_corr");
      // senza potenza né ora di fine, "circa 3,56 €" da solo non dice che cosa siano quei soldi
    if (costo > 0) s += this._tx(kw || ora ? "st_costo" : "st_costo_solo", { costo: this._soldi(costo) });
      // "80 %" (francese, croato) non si spezza a capo: spazio unificatore
      return s.replace(/(\d) %/g, "$1" + String.fromCharCode(160) + "%");
    }
    if (this._field("batt") === null && !dove) return _t("st_nodati");
    const primo = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    if (this._plugOn()) {
      // a casa e attaccata: si dice anche quando partirà la carica programmata
      const prossima = loc === "Casa" ? this._giornata().programma.find((f) => f.a > Date.now()) : null;
      return this._tx("st_collegata", { dove }).replace(/,\s*$/, "") + (prossima ? this._tx("p1_prog_alle", { ora: _hhmm(prossima.a, this._tz()) }) : "");
    }
    if (this._field("plug")) return this._tx("st_staccata", { dove }).replace(/,\s*$/, "");
    return dove ? primo(dove) : _t("state_non_in_carica", "Non in carica");
  }
  /** solo ciò che chiede qualcosa: [{tono, testo, p: pagina che lo risolve}] */
  _avvisi() {
    const scadenze = [], gomme = [], batteria = [], dati = [];
    const sc = this._st(this._sid("prossima_scadenza"));
    const righe = sc && Array.isArray(sc.attributes.scadenze) ? sc.attributes.scadenze : [];
    const preavviso = this._field("preavviso") ?? 30;
    for (const r of righe) {
      const nome = this._scNome(r, righe), km = parseFloat(r.km), g = parseInt(r.giorni ?? r.gg, 10);
      if (!isNaN(km)) {
        if (km <= 45) scadenze.push({ tono: km <= 0 ? "bad" : "warn", p: "p6", nome, testo: this._tx(km < 0 ? "av_km_oltre" : "av_km_tra", { nome, km: this._kmTesto(Math.abs(km)) }) });
      } else if (g <= preavviso) {
        const chiave = g === -1 ? "p1_av_ieri" : g < 0 ? "av_scaduta" : g === 0 ? "av_oggi" : g === 1 ? "p1_av_domani" : "av_tra";
        scadenze.push({ tono: g < 0 ? "bad" : "warn", p: "p6", nome, testo: this._tx(chiave, { nome, n: Math.abs(g) }) });
      }
    }
    if (this._isZoe()) {
      const t = this._tyres();
      const min = this._num(this._nid("tyre_min_bar")) ?? 2.2;
      const basse = t ? [["front_left", "lbl_gomma_fl"], ["front_right", "lbl_gomma_fr"], ["rear_left", "lbl_gomma_rl"], ["rear_right", "lbl_gomma_rr"]]
        .map(([k, l]) => [_t(l), this._bar(t[k])]).filter(([, b]) => b !== null && b < min) : [];
      if (basse.length) gomme.push({ tono: "bad", p: "p6", testo: this._tx("av_gomme", { elenco: basse.map(([n, b]) => `${n} ${this._fmt(b, 1)} bar`).join(", ") }) });
    }
    const batt = this._field("batt"), soglia = this._num(this._nid("batteria_minima_promemoria"));
    if (batt !== null && soglia !== null && batt < soglia && !this._chargeOn()) {
      batteria.push({ tono: "warn", p: this._cfg.wallbox === false ? "p4" : "p11", testo: this._tx("av_batt", { batt: Math.round(batt), soglia: Math.round(soglia) }) });
    }
    const pr = this._st(this._bid("problema_aggiornamento"));
    if (pr && pr.state === "on") dati.push({ tono: "bad", p: "p10", testo: _t("av_problema") });
    // per rischio: batteria e gomme, dati fermi, poi le scadenze (scadute prima delle imminenti);
    // più di due scadenze stanno in una riga sola, così non nascondono il resto
    const scadute = scadenze.filter((a) => a.tono === "bad"), arrivo = scadenze.filter((a) => a.tono !== "bad");
    const elenco = (chiave, voci) => (voci.length ? this._tx(chiave, { elenco: [...new Set(voci.map((v) => v.nome))].join(", ") }) : "");
    const righeSc = scadenze.length > 2
      ? [{ tono: scadute.length ? "bad" : "warn", p: "p6", testo: [elenco("av_sc_scadute", scadute), elenco("av_sc_arrivo", arrivo)].filter(Boolean).join(". ") }]
      : [...scadute, ...arrivo];
    return [...batteria, ...gomme, ...dati, ...righeSc];
  }
  _drawStato(root) {
    const frase = root.querySelector('[data-c="frase"]');
    if (!frase) return;
    const riga = (a) => `<div><button type="button" class="avviso ${a.tono}" data-p="${a.p}">${_ico("avviso", 20)}<span>${_esc(a.testo)}</span>${_ico("destra")}</button></div>`;
    const avvisi = this._avvisi();
    // al più cinque righe (batteria, gomme, dati, due scadenze): tutte in vista
    this._html(root.querySelector('[data-c="avvisi"]'), avvisi.length ? `<div class="lista">${avvisi.map(riga).join("")}</div>` : "");
    this._testo(frase, this._frase());
    const batt = this._field("batt"), soc = this._num(this._nid("obiettivo_ricarica"));
    // senza batteria né autonomia restano la frase che spiega e le poche cose note
    const stato = root.querySelector(".stato");
    if (stato) stato.classList.toggle("senza-dati", batt === null && /^[-—]$/.test(String(this._f("range"))));
    const tacca = root.querySelector('[data-c="tacca"]');
    if (tacca) {
      tacca.style.display = soc === null ? "none" : "";
      if (soc !== null) tacca.style.left = `${Math.min(100, Math.max(0, soc))}%`;
    }
    this._testo(root.querySelector('[data-c="obiettivo"]'), soc === null ? "" : `${Math.round(soc)}%`);
    const cella = root.querySelector('[data-c="p1-obiettivo"]');
    if (cella) cella.style.display = soc === null ? "none" : "";
    const grafico = root.querySelector('[data-c="batteria"]');
    const nome = [batt === null ? "" : this._tx("u_batteria_pct", { pct: Math.round(batt) }), soc === null ? "" : this._tx("u_obiettivo", { soc: Math.round(soc) })].filter(Boolean).join(". ") || _t("st_nodati");
    if (grafico && grafico.getAttribute("aria-label") !== nome) grafico.setAttribute("aria-label", nome);
    // un sensore senza valore ha comunque un'ora: non è l'ora di nessun dato
    const quando = Math.max(...["batt", "odo", "range"].map((k) => {
      const s = this._hass.states[this._ent(k)];
      return (s && !isNaN(parseFloat(s.state)) && Date.parse(s.last_updated)) || 0;
    }));
    // fermi da più di un giorno: si vede, senza diventare un avviso
    const vecchi = quando > 0 && Date.now() - quando > 86400000;
    this._testo(root.querySelector('[data-c="aggiornato"]'), quando > 0 ? this._tx(vecchi ? "p1_fermi" : "u_aggiornato", { quando: this._quando(quando) }) : "");
    const agg = root.querySelector('[data-c="p1-agg"]');
    if (agg) agg.classList.toggle("vecchio", vecchi);
    // "Ferma carica" solo se c'è con che cosa fermarla; altrimenti resta "Avvia carica", come prima.
    // La wallbox di casa non si offre da qui se l'auto risulta altrove (_avvioP1, _stopP1)
    const inCarica = this._chargeOn();
    const puoFermare = inCarica && !!this._stopP1();
    const avvia = root.querySelector('#p1 [data-cmd="charge"]'), ferma = root.querySelector('#p1 [data-cmd="charge_stop"]');
    if (avvia) {
      avvia.style.display = puoFermare || this._avvioP1().fuori ? "none" : "";
      // l'unico pieno d'accento: solo quando ha senso avviarla adesso (non in carica, spina attaccata o ignota)
      avvia.classList.toggle("primario", !inCarica && batt !== null && (this._plugOn() || !this._field("plug")));
    }
    // senza dati dall'auto l'azione da fare è chiederli
    const chiedi = root.querySelector('#p1 [data-cmd="refresh_car"]');
    if (chiedi) { chiedi.classList.toggle("primario", batt === null); chiedi.classList.toggle("testo", batt !== null); }
    if (ferma) ferma.style.display = puoFermare ? "" : "none";
    this._scena(root);
    this._mini(root);
    this._contaBatt(root);
    this._drawP1(root);
  }
  /** p1: valori in miglia e sterline se scelte in Impostazioni (data-conv) */
  _p1Conv(el) {
    const raw = parseFloat(this._field(el.dataset.f));
    if (isNaN(raw)) return "—";
    // "num": lo stesso valore di prima, con i decimali che ha e il separatore della lingua
    if (el.dataset.conv === "num") return this._fmt(raw, Math.min(2, (String(raw).split(".")[1] || "").length));
    // un costo a zero senza nessun consumo misurato non è un dato
    if (el.dataset.conv === "eur100" && raw === 0 && !(parseFloat(this._field("kwh_100")) > 0)) return "—";
    const k = this._distUnit() === "mi" ? 0.621371 : 1, c = el.dataset.conv;
    const dec = el.dataset.dec ? parseInt(el.dataset.dec, 10) : raw > 0 && raw * k < 10 ? 1 : 0;
    const v = c === "km" || c === "perkwh" ? raw * k : c === "eff" ? raw / k : c === "eur100" ? this._moneyV(raw) / k : this._moneyV(raw);
    const unita = c === "km" ? ` ${this._distUnit()}` : c === "eur" || c === "eur100" ? ` ${this._moneyUnit()}` : "";
    return this._fmt(v, dec) + unita;
  }
  /** la riga "Oggi" di percorrenza: energia e batteria dei soli viaggi, o null se non c'è */
  _rigaOggi() {
    return this._list(this._sid("percorrenza")).find((r) => r && r.usati != null && r.pct != null && this._slug(String(r.nome ?? "")) === "oggi") || null;
  }
  /** p1: di quali consumi parlano i numeri di oggi, e quanto si è perso da fermo */
  _p1Consumi(root) {
    // energia e carburante: che cosa conta ciascun numero
    const inBatteria = this._field("ricarica_oggi_pct"), voce = root.querySelector('[data-c="p1-rete-pct"]');
    this._testo(root.querySelector('[data-c="p1-l-rete"]'), _t(this._chargeOn() ? "p1_rete_prima" : "p1_rete_oggi"));
    if (voce) voce.hidden = !(inBatteria > 0);
    this._testo(root.querySelector('[data-c="p1-l-ult"]'), _t(this._field("batt_ult") === null ? "costi_h_rete" : "lbl_in_batteria", "In batteria"));
    const risp = this._sensorByPrefix("risparmio_totale_vs"), prima = risp && risp.attributes.elettrica;
    this._testo(root.querySelector('[data-c="p1-l-carb"]'), prima && prima.ricariche_pre > 0 ? _t("p1_carb_netto") : _t("lbl_carburante_evitato", "Carburante evitato"));
    const viaggi = this._rigaOggi(), dai = viaggi ? "viaggi" : "sosta";
    // il contachilometri conta anche il tratto in corso, i viaggi (qui accanto e in Statistiche) no: lo si dice
    const oltre = !!viaggi && this._field("km_oggi") - (parseFloat(viaggi.km) || 0) >= 1;
    this._testo(root.querySelector('[data-c="p1-l-km"]'), _t(oltre ? "u_km_oggi_odo" : "u_km_oggi"));
    this._testo(root.querySelector('[data-c="p1-l-consumata"]'), _t("u_consumata_" + dai));
    this._testo(root.querySelector('[data-c="p1-l-usati"]'), _t("u_kwh_" + dai));
    const el = root.querySelector('[data-c="p1-fermo"]');
    if (!el) return;
    const s = this._st(this._sid("batteria_persa_da_fermo_oggi"));
    const pct = parseFloat(s && s.state), kwh = parseFloat(s && s.attributes.equivalente_kwh);
    const si = dai === "viaggi" && pct > 0 && kwh > 0;
    this._testo(el, si ? this._tx("p1_fermo_oggi", { kwh: this._fmt(kwh, 2), pct: this._fmt(pct, 1) }) : "");
    el.hidden = !si;
  }
  /** p1: le righe che dipendono da profilo e stato, con date leggibili */
  _drawP1(root) {
    const mi = this._distUnit() === "mi";
    root.querySelectorAll("[data-p1u]").forEach((el) => {
      const s = _t(el.dataset.p1u);
      this._testo(el, mi ? s.replace(/^Km\b/, _t("p1_miglia")).replace(/\bkm\b/g, "mi") : s);
    });
    const senzaWb = this._cfg.wallbox === false;
    const mostra = (sel, si) => { const el = root.querySelector(sel); if (el) el.style.display = si ? "" : "none"; };
    this._p1Consumi(root);
    mostra('[data-c="p1-wb"]', !senzaWb);
    mostra('[data-c="p1-vai-wb"]', !senzaWb);
    // senza posizione parla la mappa ("Posizione non disponibile"): niente righe di soli trattini.
    // L'indirizzo dipende solo da sé: si vede anche quando la zona dice soltanto "Fuori"
    mostra('.p1-posizione .p1-verdetto', !!this._zoneName());
    mostra('.p1-posizione .p1-sotto', !!this._addrName());
    mostra('[data-c="p1-moto"]', this._field("trip_attivo") !== null);
    mostra('[data-c="p1-fine"]', this._chargeOn() && !!this._oraFine());
    // senza wallbox la resa non ha una fonte: la riga c'è solo se un valore arriva
    mostra('[data-c="p1-resa"]', !senzaWb || !isNaN(parseFloat(this._field("eff_ric"))));
    const r = this._ultimaRic();
    const quando = r && (r.data || r.giorno) ? this._p1Data(r.data ?? r.giorno, r.ora_inizio) : String(this._f("ultima_data"));
    this._testo(root.querySelector('[data-v="p1_ult_data"]'), quando === "-" ? "—" : quando);
    // da quanto a quanto, sulla stessa striscia LED del palco
    const da = parseFloat(r && r.soc_start), a = parseFloat(r && r.soc_end), salto = root.querySelector('[data-c="p1-salto"]');
    const vero = da >= 0 && a > da && a <= 100;
    if (salto) salto.hidden = !vero;
    if (vero) this._html(salto, `<div class="bar" style="--da:${da};--a:${a}"><span class="prima"></span><i></i></div>`);
    // di che cosa è fatto il risparmio: solo se le parti si sommano
    const parti = ["risp_tot", "risp_tagliandi", "risp_bollo"].map((k) => parseFloat(this._field(k)) || 0), pila = root.querySelector('[data-c="p1-parti"]');
    const somma = parti.every((v) => v >= 0) && parti.some((v) => v > 0);
    if (pila) pila.hidden = !somma;
    root.querySelectorAll(".p1-q").forEach((el) => { el.hidden = !somma; });
    if (somma) this._html(pila, parti.map((v, i) => (v > 0 ? `<i class="q${i + 1}" style="flex:${v}"></i>` : "")).join(""));
    const uso = this._st(this._sid("uso_tipico"));
    const prevista = String((uso && uso.attributes.partenza_prevista) || "");
    const ms = /(Z|[+-]\d\d:?\d\d)$/.test(prevista) ? Date.parse(prevista) : _epoch(prevista, null, this._tz());
    this._testo(root.querySelector('[data-c="p1-partenza"]'), isFinite(ms) ? `${_t("lrn_next", "Prossima partenza")}: ${this._p1Quando(ms)}` : _t("p1_senza_partenza"));
  }
  /** una sezione di soli trattini diventa una frase che dice quando comparirà */
  _p1Vuoti(root) {
    const soli = (sel) => { const v = [...root.querySelectorAll(sel)]; return v.length > 0 && v.every((el) => el.textContent === "—"); };
    for (const [righe, frase, valori] of [
      [['#p1 .p1-numeri'], "p1-oggi-vuoto", '#p1 .p1-numeri [data-f]'],
      [['#p1 .p1-eff', '#p1 [data-c="p1-eff-nota"]'], "p1-eff-vuoto", '#p1 .p1-eff [data-f]'],
      [['#p1 [data-c="p1-ult-righe"]'], "p1-ult-vuoto", '#p1 [data-c="p1-ult-righe"] [data-f], #p1 [data-c="p1-ult-righe"] [data-v]'],
      [['#p1 [data-c="tyre-rows"]', '#p1 [data-c="tyres"] .nota'], "p1-gomme-vuoto", '#p1 [data-c="tyre-rows"] b'],
    ]) {
      const vuoto = soli(valori) || (frase === "p1-gomme-vuoto" && !this._tyres());
      this._vgMostra(root.querySelector(`#p1 [data-c="${frase}"]`), vuoto);
      for (const sel of righe) this._vgMostra(root.querySelector(sel), !vuoto);
    }
  }
  /** come _quando, ma dice anche "oggi" (in un elenco l'ora da sola non basta) */
  _p1Quando(ms) {
    const s = this._quando(ms);
    return /^\d\d:\d\d$/.test(s) ? `${_t("u_oggi")} ${s}` : s;
  }
  /** data "2026-10-14" e ora opzionale in parole */
  _p1Data(data, ora) {
    const ms = _epoch(data, ora || "12:00", this._tz());
    if (!isFinite(ms)) return "—";
    if (ora) return this._p1Quando(ms);
    return _dtf(_loc(), { timeZone: this._tz(), day: "numeric", month: "short", year: "numeric" }).format(ms);
  }
  _drawKm7(root) {
    const box = root.querySelector('[data-c="km7"]');
    if (!box) return;
    const g = this._last7();
    const km = g.reduce((a, d) => a + d.km, 0), kwh = g.reduce((a, d) => a + d.kwh, 0);
    this._html(box, km > 0
      ? `<p class="muted piccolo">${this._kmTesto(km)}${kwh > 0 ? ` · ${this._fmt(kwh, 1)} kWh` : ""}</p>` + _grafBarre(
        g.map((d) => ({ et: d.label, v: this._distV(d.km), testo: this._fmt(this._distV(d.km), 0) })),
        { titolo: _t("u_km7"), alt: 190, unita: this._distUnit(), colonne: [_t("u_giorno"), this._distUnit(), this._effUnit()],
          extra: g.map((d) => this._fmtEff(d.eff > 0 ? d.eff : d.km > 0 && d.kwh > 0 ? (d.kwh / d.km) * 100 : null)) })
      : `<p class="vuoto">${_t("p1_km7_vuoto")}</p>`);
  }
  /** scadenze di p1: stato scritto ("tra 32 giorni", "scaduta ieri"), non solo colore */
  _p1Scadenze(righe) {
    const preavviso = this._field("preavviso") ?? 30;
    return righe.slice(0, 6).map((r) => {
      const g = parseInt(r.giorni ?? r.gg, 10), km = parseFloat(r.km);
      let testo = "—", tono = "";
      if (!isNaN(km)) {
        testo = this._tx(km < 0 ? "p1_km_oltre" : "p1_km_tra", { km: this._kmTesto(Math.abs(km)) });
        tono = km <= 0 ? "bad" : km <= 45 ? "warn" : "";
      } else if (!isNaN(g)) {
        testo = this._tx(g < -1 ? "p1_scaduta" : g === -1 ? "p1_scaduta_ieri" : g === 0 ? "due_today" : g === 1 ? "u_domani" : "p1_tra", { n: Math.abs(g) });
        tono = g < 0 ? "bad" : g <= preavviso ? "warn" : "";
      }
      const nome = this._scNome(r, righe);
      // un anno, o 30.000 km, è la barra intera
      const quota = !isNaN(km) ? km / 30000 : !isNaN(g) ? g / 365 : null;
      const conto = quota === null ? "" : `<i class="conto ${tono}" aria-hidden="true"><i style="--q:${Math.min(1, Math.max(0, quota)).toFixed(3)}"></i></i>`;
      return `<div class="row"><span>${_esc(nome)}</span>${conto}<b>${tono ? `<span class="p1-stato-${tono}">${_ico("avviso", 16)}${_esc(testo)}</span>` : _esc(testo)}</b></div>`;
    }).join("") || `<p class="vuoto">${_t("u_nessuna_scad")}</p>`;
  }

  // ------------------------------------------------------------- tracciato della giornata
  /** tutto ciò che si sa fra 8 ore fa e fra 20 ore (la sera si vede la partenza di domattina) */
  _giornata(adesso = Math.floor(Date.now() / 60000) * 60000) {
    const tz = this._tz(), H = 3600000, t0 = adesso - 8 * H, t1 = adesso + 20 * H;
    const stati = this._hass.states;
    const num = (v) => { const n = parseFloat(v); return isNaN(n) ? null : n; };
    const zone = Object.values(stati).filter((s) => s.entity_id.startsWith("zone."));
    const luogo = (zona, via) => {
      const z = String(zona || "").trim();
      if (!z || z === "—" || z === "not_home" || z === "Fuori") return via || (z ? "Fuori" : "");
      const piano = z.replace(/_/g, " ").toLowerCase();
      const s = zone.find((x) => x.entity_id === "zone." + z || String(x.attributes.friendly_name || "").toLowerCase() === piano);
      if (z === "home" || z === "Casa" || (s && s.entity_id === "zone.home")) return "Casa";
      return (s && s.attributes.friendly_name) || this._zn(z);
    };
    const qui = luogo(this._zoneName()) || null;

    const tutti = this._list(this._sid("viaggi_recenti")).map((r) => {
      const a = _epoch(r.data, r.ora_inizio, tz);
      let b = _epoch(r.data, r.ora_fine, tz);
      if (!r.ora_fine) b = a + (num(r.durata_min) || 0) * 60000;
      else if (b < a) b += 24 * H;
      return { a, b, da: luogo(r.zona_partenza, r.luogo_partenza), verso: luogo(r.zona_arrivo, r.luogo_arrivo),
        km: num(r.km), kwh: num(r.kwh_consumati), costo: num(r.costo_stimato), soc0: num(r.batteria_inizio), soc1: num(r.batteria_fine) };
    }).filter((v) => isFinite(v.a) && isFinite(v.b)).sort((x, y) => x.a - y.a);
    const viaggi = tutti.filter((v) => v.b > t0 && v.a < adesso);

    const ta = this._st(this._sid("trip_attivo"));
    let inCorso = null;
    if (ta && ta.state === "on") {
      const a = Date.parse(ta.attributes.ts_inizio);
      if (isFinite(a) && a < adesso) inCorso = { a: Math.max(a, t0), inizio: a, da: luogo(ta.attributes.partenza) || qui, km: num(ta.attributes.km_percorsi) };
    }

    // ricariche: fine vera (end_ts) e durata, così quelle a cavallo di mezzanotte stanno al posto giusto
    const cariche = this._tutteRicariche().map((r) => {
      const dur = num(r.durata_min);
      let a = _epoch(r.data, r.ora_inizio, tz), b = r.end_ts ? r.end_ts * 1000 : _epoch(r.data, r.ora_fine, tz);
      if (!r.end_ts && b < a) b += 24 * H;
      if (dur > 0 && isFinite(b)) a = b - dur * 60000;
      else if (dur > 0 && isFinite(a)) b = a + dur * 60000;
      const t = String(r.tipo || "");
      // senza zona né indirizzo è a casa solo se lo dice il tipo della ricarica
      return { a, b, luogo: luogo(r.zona, r.luogo) || (/casa|foto|solar/i.test(t) ? "Casa" : "§ignoto"), tipo: /pubbl/i.test(t) ? "pubblica" : /foto|solar/i.test(t) ? "sole" : "casa",
        kwh: num(r.kwh ?? r.energia), costo: num(r.costo), soc0: num(r.soc_start), soc1: num(r.soc_end) };
    }).filter((c) => isFinite(c.a) && isFinite(c.b) && c.b > t0 && c.a < adesso).sort((x, y) => x.a - y.a);

    // ricarica in corso: l'inizio viene dalla durata della sessione wallbox, o da quando è passata a "in carica"
    let corrente = null;
    if (this._chargeOn()) {
      const ses = this._st(this._sid("wallbox_tempo_sessione"));
      const sec = ses && ses.attributes.attiva !== false ? parseFloat(ses.state) : NaN;
      const ch = this._field("charging");
      const a = sec > 0 ? adesso - sec * 1000 : Date.parse(ch && ch.last_changed);
      const id = [this._ov("wallbox_session_energy"), this._sid("wallbox_energia_sessione"), "sensor.wallbox_session_energy"].find((x) => this._st(x));
      // zona ignota: non si inventa che sia casa
      if (isFinite(a) && a < adesso) corrente = { a: Math.max(a, t0), b: adesso, inizio: a, luogo: qui || "§ignoto",
        tipo: qui === "Casa" ? "casa" : qui ? "pubblica" : "ignota", kwh: id && sec > 0 ? this._kwhE(id) : null };
    }

    // il percorso dell'auto: soste (orizzontali) e spostamenti
    const storia = this._storiaPosizione()
      .map((p) => ({ t: _epoch(p.ts, null, tz), luogo: luogo(p.loc) })).filter((p) => isFinite(p.t)).sort((x, y) => x.t - y.t);
    const prima = tutti.filter((v) => v.b <= t0).pop();
    const primaStoria = storia.filter((p) => p.t <= t0).pop();
    let cur = prima ? prima.verso : viaggi.length ? viaggi[0].da : primaStoria ? primaStoria.luogo : inCorso ? inCorso.da : qui;
    // cambi di posizione senza un viaggio registrato vicino
    const vicino = (t) => viaggi.some((v) => t > v.a - H && t < v.b + H) || (inCorso && t > inCorso.a - H);
    const mosse = [...viaggi, ...storia.filter((p) => p.t > t0 && p.t <= adesso && !vicino(p.t)).map((p) => ({ a: p.t, b: p.t, verso: p.luogo, salto: true }))]
      .sort((x, y) => x.a - y.a);
    const tratti = [], salti = [];
    let t = t0;
    const sosta = (fino) => { if (cur && fino > t) tratti.push({ a: t, b: fino, luogo: cur }); };
    for (const m of mosse) {
      sosta(Math.max(t, m.a));
      const da = m.salto ? m.verso : m.da;
      if (cur && da && cur !== da) salti.push({ t: Math.max(t0, m.a), da: cur, verso: da });
      cur = m.verso;
      t = Math.max(t, m.b);
    }
    if (inCorso) {
      sosta(inCorso.a);
      if (cur && inCorso.da && cur !== inCorso.da) salti.push({ t: inCorso.a, da: cur, verso: inCorso.da });
    } else {
      if (!cur) cur = qui;
      sosta(adesso);
      if (qui && cur && qui !== cur) salti.push({ t: adesso, da: cur, verso: qui });
    }
    const orail = inCorso ? null : qui || cur;

    // futuro: fine carica stimata, finestre programmate, partenza tipica
    const pg = this._sensorByPrefix("programmazione");
    const at = (pg && pg.attributes) || {};
    let fine = null;
    const oraFine = corrente && this._oraFine();
    if (oraFine) {
      let f = _epoch(_giornoDi(adesso, tz), oraFine, tz);
      if (f <= adesso) f += 24 * H;
      fine = { t: f, soc: this._num(this._nid("obiettivo_ricarica")) };
    }
    const GG = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
    const giorni = [-1, 0, 1].map((o) => _piuGiorni(_giornoDi(adesso, tz), o));
    const fascia = (g, inizio, termine) => {
      const a = _epoch(g, inizio, tz);
      let b = _epoch(g, termine, tz);
      // a cavallo di mezzanotte: il giorno di calendario dopo (vale anche col cambio dell'ora)
      if (b <= a) b = _epoch(new Date(Date.parse(g + "T12:00:00Z") + 24 * H).toISOString().slice(0, 10), termine, tz);
      return { a, b };
    };
    const vale = (s, g) => !Array.isArray(s.giorni) || s.giorni.includes(GG[new Date(g + "T12:00:00Z").getUTCDay()]);
    const ric = at.schedule && at.schedule.ricarica, clima = at.schedule && at.schedule.clima;
    let programma = ric && ric.attivo && ric.inizio && ric.fine
      ? giorni.filter((g) => vale(ric, g)).map((g) => fascia(g, ric.inizio, ric.fine)).filter((f) => f.b > adesso && f.a < t1) : [];
    // con la carica intelligente attiva valgono le sue ore, non la finestra fissa
    const sm = this._smart();
    if (sm && sm.modo === "attiva" && Array.isArray(sm.piano)) {
      programma = sm.stato === "subito" ? [] : sm.piano.map((p) => ({ a: Date.parse(p.inizio), b: Date.parse(p.fine) })).filter((f) => f.b > adesso && f.a < t1);
    }
    if (sm && sm.forzatura === "salta") programma = programma.filter((f) => f.a >= Date.parse(sm.fino));
    const climi = clima && clima.attivo && clima.inizio
      ? giorni.filter((g) => vale(clima, g)).map((g) => _epoch(g, clima.inizio, tz)).filter((x) => x > adesso && x <= t1) : [];
    const uso = this._st(this._sid("uso_tipico"));
    const prevista = Date.parse(uso && uso.attributes.partenza_prevista);
    const partenza = prevista > adesso && prevista <= t1 ? prevista : null;
    const gse = [];
    if (at.gse && at.gse.attivo && at.gse.fascia) {
      const [inizio, termine] = String(at.gse.fascia).split(/\s*[–-]\s*/);
      for (const g of giorni) {
        const domenica = at.gse.domenica && new Date(g + "T12:00:00Z").getUTCDay() === 0;
        const f = domenica ? fascia(g, "00:00", "00:00") : fascia(g, inizio, termine);
        if (f.b > t0 && f.a < t1) gse.push({ a: Math.max(t0, f.a), b: Math.min(t1, f.b) });
      }
    }

    // righe: i luoghi toccati, Casa in basso, al più 4 (gli altri insieme)
    const peso = new Map();
    const tocca = (l, d = 0) => { if (l) peso.set(l, (peso.get(l) || 0) + d); };
    for (const x of tratti) tocca(x.luogo, x.b - x.a);
    for (const v of viaggi) { tocca(v.da); tocca(v.verso); }
    for (const s of salti) { tocca(s.da); tocca(s.verso); }
    for (const c of cariche) tocca(c.luogo);
    if (corrente) tocca(corrente.luogo);
    if (inCorso) tocca(inCorso.da);
    tocca(orail);
    if (programma.length) tocca("Casa");   // la carica programmata sta sulla riga di casa
    const casa = peso.has("Casa");
    let altri = [...peso.keys()].filter((l) => l !== "Casa");
    const posti = casa ? 3 : 4;
    const insieme = new Set();
    if (altri.length > posti) {
      const ordinati = [...altri].sort((a, b) => peso.get(b) - peso.get(a));
      ordinati.slice(posti - 1).forEach((l) => insieme.add(l));
      altri = [...altri.filter((l) => !insieme.has(l)), "§altri"];
    }
    const righe = [...(inCorso ? ["§viaggio"] : []), ...altri, ...(casa ? ["Casa"] : [])];
    const rigaDi = (l) => Math.max(0, righe.indexOf(insieme.has(l) ? "§altri" : l));
    const nessuno = !viaggi.length && !cariche.length && !corrente && !inCorso && !salti.length;
    return { tz, adesso, t0, t1, viaggi, cariche, corrente, inCorso, tratti, salti, qui: orail, righe, rigaDi, fine, programma, climi, partenza, gse, nessuno };
  }

  /** gli stessi fatti in parole: [{t, quando, testo, dettagli, futuro}] */
  _eventi(g) {
    const out = [];
    const q = (t) => this._quando(t, g.adesso);
    const intervallo = (a, b) => `${q(a)}–${_hhmm(b, g.tz)}`;
    const kwh = (v) => (v > 0 ? `${this._fmt(v, 1)} kWh` : "");
    const soc = (a, b) => (a !== null && b !== null && a !== undefined && b !== undefined ? `${Math.round(a)}% → ${Math.round(b)}%` : "");
    // i nomi delle zone escono tradotti come nel disegno; per casa ci sono frasi intere ("bei Zuhause" non si dice)
    const nome = (l) => (l === "Fuori" ? _t("st_fuori") : l === "§ignoto" ? _t("tr_ignoto") : _trText(l));
    const agg = (t, quando, testo, dettagli = [], futuro = false, tipo = "") => out.push({ t, quando, testo, dettagli: dettagli.filter(Boolean).join(" · "), futuro, tipo });
    for (const v of g.viaggi) agg(v.a, intervallo(v.a, v.b), this._tx("ev_viaggio", { da: nome(v.da), a: nome(v.verso) }),
      [v.km !== null ? this._kmTesto(v.km) : "", kwh(v.kwh), v.costo > 0 ? this._soldi(v.costo) : "", soc(v.soc0, v.soc1)], false, "viaggio");
    const ricarica = (c) => c.luogo === "Casa" ? _t("ev_ricarica_casa") + (c.tipo === "casa" ? "" : ` (${_t("tr_" + c.tipo)})`)
      : this._tx(c.luogo === "§ignoto" ? "ev_ricarica_ignoto" : c.luogo === "Fuori" ? "ev_ricarica_fuori" : "ev_ricarica", { luogo: nome(c.luogo), tipo: _t("tr_" + c.tipo) });
    for (const c of g.cariche) agg(c.a, intervallo(c.a, c.b), ricarica(c),
      [kwh(c.kwh), c.costo !== null ? this._soldi(c.costo) : "", soc(c.soc0, c.soc1)], false, c.tipo);
    for (const s of g.salti) agg(s.t, q(s.t), s.verso === "Casa" ? _t("ev_spostamento_casa") : this._tx(s.verso === "Fuori" ? "ev_spostamento_fuori" : "ev_spostamento", { a: nome(s.verso) }));
    if (g.corrente) agg(g.corrente.a, `${q(g.corrente.inizio)}–${_t("ev_ora")}`, g.corrente.luogo === "Casa" ? _t("ev_incarica_casa") : this._tx(g.corrente.luogo === "§ignoto" ? "ev_incarica_ignoto" : g.corrente.luogo === "Fuori" ? "ev_incarica_fuori" : "ev_incarica", { luogo: nome(g.corrente.luogo) }), [kwh(g.corrente.kwh)], false, g.corrente.tipo);
    if (g.inCorso) agg(g.inCorso.a, `${q(g.inCorso.inizio)}–${_t("ev_ora")}`, g.inCorso.da === "Casa" ? _t("ev_incorso_casa") : this._tx("ev_incorso", { da: nome(g.inCorso.da) || "—" }), [g.inCorso.km > 0 ? this._kmTesto(g.inCorso.km) : ""], false, "viaggio");
    if (g.fine) agg(g.fine.t, q(g.fine.t), g.fine.soc !== null ? this._tx("ev_prevista", { soc: Math.round(g.fine.soc) }) : _t("ev_prevista_s"), [], true);
    for (const f of g.programma) agg(f.a, intervallo(f.a, f.b), _t("tr_programma"), [], true);
    for (const c of g.climi) agg(c, q(c), _t("tr_clima"), [], true);
    if (g.partenza) agg(g.partenza, q(g.partenza), _t("tr_partenza"), [], true);
    for (const f of g.gse) agg(f.a, intervallo(f.a, f.b), _t("tr_gse"), [], f.a > g.adesso);
    return out.sort((a, b) => a.t - b.t);
  }

  /** il disegno: ore in ascissa, un luogo per riga, l'auto è una linea sola */
  _tracciatoSVG(g, larga, eventi) {
    // "stretto" è il telefono: da tablet (disegno oltre 420 px) la colonna dei nomi è più larga e ci sono le percentuali
    const stretto = larga < 420;
    // il nome va tradotto qui ("Casa"): la larghezza si misura su ciò che si leggerà
    const nomeRiga = (l) => (l === "§viaggio" ? _t("tr_viaggio") : l === "§altri" ? _t("tr_altri") : l === "§ignoto" ? _t("tr_ignoto") : l === "Fuori" ? _t("st_fuori").replace(/^./, (c) => c.toUpperCase()) : _trText(l));
    // i luoghi stanno in una colonna a sinistra, come le stazioni di un orario: i tratti cominciano dopo
    // il nome e non lo attraversano mai. Sul telefono la colonna è stretta e il nome va su due righe
    const aCapo = (nome) => {
      const parole = nome.split(/\s+/), max = stretto ? 11 : 20;
      const righe = stretto && parole.length > 1 ? [parole.slice(0, Math.ceil(parole.length / 2)).join(" "), parole.slice(Math.ceil(parole.length / 2)).join(" ")] : [nome];
      return righe.map((r) => (r.length > max ? r.slice(0, max - 1).trimEnd() + "…" : r));
    };
    const etichette = g.righe.map((l) => { const pieno = nomeRiga(l), righe = aCapo(pieno); return { pieno, righe, titolo: righe.join(" ") === pieno ? "" : pieno }; });
    const lungo = Math.max(0, ...etichette.flatMap((e) => e.righe.map((r) => r.length)));
    const G = Math.min(stretto ? 88 : 150, Math.max(stretto ? 44 : 64, Math.ceil(lungo * 6.9) + (stretto ? 10 : 16)));
    const W = larga - G;
    const n = Math.max(1, g.righe.length);
    // righe larghe: 76 px (72 sul telefono), di più quando ce n'è una sola
    const RIGA = stretto ? (n === 1 ? 84 : 72) : (n === 1 ? 96 : 76);
    const CIMA = 24, SU = 42;
    const x = (t) => Math.max(0, Math.min(W, ((t - g.t0) / (g.t1 - g.t0)) * W));
    const y = (i) => CIMA + i * RIGA + SU;
    const yDi = (l) => y(g.rigaDi(l));
    const fondo = CIMA + n * RIGA, alto = fondo + 22;
    const f = (v) => v.toFixed(1);
    const posto = _corsie(W);
    let sotto = "", sopra = "", testi = "";
    // corsie: "su" sopra la linea della riga, "giu" sotto, "mz" fra la riga e la successiva
    const testo = (corsia, s, yb, posizioni, classe = "", titolo = "", come = {}) => {
      const px = posto(corsia, s, posizioni, come);
      if (px === null) return false;
      testi += `<text class="${classe}" x="${f(px)}" y="${f(yb)}">${titolo ? `<title>${_esc(titolo)}</title>` : ""}${_esc(s)}</text>`;
      return true;
    };
    const linea = (cls, x1, y1, x2, y2) => `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
    const rett = (cls, x1, x2, yc, h = 14) => `<rect class="${cls}" x="${f(x1)}" y="${f(yc - h / 2)}" width="${f(Math.max(4, x2 - x1))}" height="${h}" rx="3"/>`;
    const cerchio = (cls, cx, cy, r) => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${r}"/>`;

    // la notte (22-6) appena più scura: orienta senza leggere le ore
    for (let o = -1; o <= 1; o++) {
      const oggi = _giornoDi(g.adesso, g.tz);
      const a = _epoch(_piuGiorni(oggi, o), "22:00", g.tz);
      const b = _epoch(_piuGiorni(oggi, o + 1), "06:00", g.tz);
      if (b > g.t0 && a < g.t1) sotto += `<rect class="tr-notte" x="${f(x(a))}" y="${CIMA}" width="${f(Math.max(0, x(b) - x(a)))}" height="${fondo - CIMA}"/>`;
    }
    for (const b of g.gse) {
      sotto += `<rect class="tr-gse" x="${f(x(b.a))}" y="${CIMA}" width="${f(Math.max(0, x(b.b) - x(b.a)))}" height="${fondo - CIMA}"/>`;
      testo("cima", "GSE", CIMA - 7, [[x(b.a) + 4, "start"]], "tr-muto");
    }
    sotto += _svgAsse(g.t0, g.t1, W, CIMA, fondo, g.tz, _loc());

    const xo = x(g.adesso);
    testo("cima", this._tx("tr_ora", { ora: _hhmm(g.adesso, g.tz) }), CIMA - 7, [[xo, "middle"]], "tr-adesso");
    for (let i = 0; i < n; i++) for (const c of ["su", "giu", "mz"]) posto.occupa(c + i, xo - 2, xo + 2);

    // nomi delle righe, sopra la riga a sinistra
    // i tratti obliqui occupano le corsie che attraversano, prima di ogni scritta
    const obliqua = (su, giu, a, b) => {
      const x0 = x(a), x1 = Math.max(x(b), x0 + 4);
      for (let i = su; i < giu; i++) { posto.occupa("giu" + i, x0, x1); posto.occupa("mz" + i, x0, x1); posto.occupa("su" + (i + 1), x0, x1); }
    };
    const ordina = (l1, l2) => [g.rigaDi(l1), g.rigaDi(l2)].sort((p, q) => p - q);
    for (const v of g.viaggi) {
      const [su, giu] = ordina(v.da, v.verso);
      obliqua(su, giu, v.a, v.b);
      if (su === giu) posto.occupa("su" + su, x(v.a), Math.max(x(v.b), x(v.a) + 4));
    }
    for (const s of g.salti) obliqua(...ordina(s.da, s.verso), s.t, s.t);
    if (g.inCorso) obliqua(0, g.rigaDi(g.inCorso.da), g.inCorso.a, g.inCorso.a);

    // il nome sta subito sopra la propria riga; sul telefono, su una colonna stretta, a cavallo della riga
    etichette.forEach((e, i) => {
      sotto += linea("tr-base", stretto ? 0 : -G, y(i), W, y(i));
      const primo = stretto ? y(i) + 4 - (e.righe.length - 1) * 7 : y(i) - 6;
      e.righe.forEach((r, k) => {
        testi += `<text class="tr-nome" x="${f(-G)}" y="${f(primo + k * 14)}">${e.titolo ? `<title>${_esc(e.titolo)}</title>` : ""}${_esc(r)}</text>`;
      });
    });

    // l'auto ferma: linea neutra sulla riga del luogo
    for (const s of g.tratti) sopra += linea("tr-sosta", x(s.a), yDi(s.luogo), x(s.b), yDi(s.luogo));

    // il futuro è tratteggiato: resta dov'è fino alla partenza tipica
    const riga = g.qui ? yDi(g.qui) : null;
    if (riga !== null) sopra += linea("tr-futuro", xo, riga, g.partenza ? x(g.partenza) : W, riga);

    // ricariche: fascia alta nel colore della fonte (con la trama per chi non distingue i colori)
    const tutte = [...g.cariche, ...(g.corrente ? [g.corrente] : [])];
    for (const c of tutte) {
      const a = x(c.a), b = Math.max(x(c.b), a + 4), yc = yDi(c.luogo);
      sopra += rett(`tr-fascia ${c.tipo}`, a, b, yc) + (c.tipo === "casa" ? "" : linea(`tr-trama ${c.tipo}`, a, yc, b, yc));
    }
    if (g.fine && g.corrente) sopra += rett(`tr-fascia ${g.corrente.tipo} prevista`, xo, x(g.fine.t), yDi(g.corrente.luogo));
    // finestre programmate: dove la carica avverrà
    const rCasa = g.righe.includes("Casa") ? "Casa" : g.righe[g.righe.length - 1];
    for (const p of g.programma) sopra += rett("tr-fascia casa programmata", x(Math.max(p.a, g.adesso)), x(p.b), yDi(rCasa));

    // viaggi: dalla partenza all'arrivo; andata e ritorno nello stesso posto è un gomito
    for (const v of g.viaggi) {
      const xa = x(v.a), xb = Math.max(x(v.b), xa + 4), ya = yDi(v.da), yb = yDi(v.verso);
      sopra += ya === yb
        ? `<polyline class="tr-viaggio" points="${f(xa)},${f(ya)} ${f((xa + xb) / 2)},${f(ya - 12)} ${f(xb)},${f(yb)}"/>`
        : linea("tr-viaggio", xa, ya, xb, yb);
      const r = stretto ? 2.5 : 3.5;
      sopra += cerchio("tr-capo", xa, ya, r) + cerchio("tr-capo", xb, yb, r);
    }
    for (const s of g.salti) sopra += linea("tr-salto", x(s.t), yDi(s.da), x(s.t), yDi(s.verso));
    if (g.inCorso) {
      const ya = yDi(g.inCorso.da), yv = y(0), xa = x(g.inCorso.a), xm = Math.min(xo, xa + 14);
      sopra += linea("tr-viaggio", xa, ya, xm, yv) + linea("tr-viaggio", xm, yv, xo, yv) + cerchio("tr-capo", xa, ya, 3.5);
    }

    const yQui = g.inCorso ? y(0) : riga ?? y(n - 1);
    if (g.partenza && riga !== null) sopra += cerchio("tr-nodo", x(g.partenza), riga, 5);
    sopra += linea("tr-ora", xo, CIMA, xo, fondo) + cerchio("tr-qui", xo, yQui, 6);

    // etichette, dalla più importante: chi non ci sta resta nell'elenco dei dettagli
    const sopraRiga = (l) => ({ c: "su" + g.rigaDi(l), y: yDi(l) - 13 });
    const sottoRiga = (l) => ({ c: "giu" + g.rigaDi(l), y: yDi(l) + 21 });
    const batt = this._field("batt");
    const qui = g.inCorso ? { c: "giu0", y: y(0) + 21 } : g.qui ? sottoRiga(g.qui) : null;
    if (batt !== null && qui) testo(qui.c, `${Math.round(batt)}%`, qui.y, [[xo + 9, "start"], [xo - 9, "end"]], "tr-adesso");
    for (const c of tutte) {
      if (!(c.kwh > 0)) continue;
      const p = sopraRiga(c.luogo), a = x(c.a), b = x(c.b), m = (a + b) / 2;
      const s = `+${this._fmt(c.kwh, 1)} kWh`;
      const pos = [[m, "middle"], [b, "end"], [a + 5, "start"], [b + 5, "start"]];
      // la carica in corso finisce sulla riga di "ora": la scritta può stare di qua o di là (solo lei)
      if (Math.abs(b - xo) < 3) pos.push([xo - 7, "end"], [xo + 7, "start"]);
      if (!testo(p.c, `${s} ${_t("tr_" + c.tipo)}`, p.y, pos, "tr-ev")) testo(p.c, s, p.y, pos, "tr-ev");
    }
    if (g.fine && g.corrente) {
      const p = sottoRiga(g.corrente.luogo), t = x(g.fine.t), ora = _hhmm(g.fine.t, g.tz);
      const quando = _giornoDi(g.fine.t, g.tz) === _giornoDi(g.adesso, g.tz) ? ora : `${_t("u_domani")} ${ora}`;
      const s = g.fine.soc !== null ? `${Math.round(g.fine.soc)}% · ${quando}` : quando;
      testo(p.c, s, p.y, [[t, "middle"], [t, "start"], [t, "end"], [xo + 44, "start"]], "tr-ev");
    }
    if (g.partenza && g.qui) {
      const p = sottoRiga(g.qui), t = x(g.partenza), ora = _hhmm(g.partenza, g.tz);
      const pos = [[t, "middle"], [t, "end"], [t, "start"]];
      const su = sopraRiga(g.qui);
      // se sotto la riga è tutto preso (telefono più stretto), l'ora va sopra
      if (!testo(p.c, this._tx("p1_parti", { ora }), p.y, pos, "tr-ev") && !testo(p.c, ora, p.y, pos, "tr-ev")) testo(su.c, ora, su.y, pos, "tr-ev", "", { margine: 1 });
    }
    for (const pr of g.programma) {
      const a = x(Math.max(pr.a, g.adesso)), b = x(pr.b), p = sopraRiga(rCasa);
      const ore = `${_hhmm(pr.a, g.tz)}–${_hhmm(pr.b, g.tz)}`;
      // le scritte del futuro cominciano dopo la riga di "ora"
      const pos = [[(a + b) / 2, "middle"], [b, "end"], [a + 4, "start"], [xo + 6, "start"]];
      const dopoOra = (s) => pos.filter(([px, ancora]) => (ancora === "start" ? px : ancora === "end" ? px - _largo(s) : px - _largo(s) / 2) >= xo + 3);
      const lunga = `${_t("tr_programma")} ${ore}`;
      if (!testo(p.c, lunga, p.y, dopoOra(lunga), "tr-muto")) testo(p.c, ore, p.y, dopoOra(ore), "tr-muto");
    }
    for (const c of g.climi) {
      const p = sottoRiga(rCasa);
      // il segno c'è solo insieme alla sua scritta: da solo non direbbe niente
      if (testo(p.c, `${_t("lbl_clima_breve")} ${_hhmm(c, g.tz)}`, p.y, [[x(c), "middle"], [x(c), "end"], [x(c), "start"]], "tr-muto")) sopra += linea("tr-clima", x(c), yDi(rCasa) - 7, x(c), yDi(rCasa) + 7);
    }
    // i km lungo il tratto
    const fraRighe = [];
    for (const v of g.viaggi) {
      if (!(v.km > 0)) continue;
      const [su, giu] = ordina(v.da, v.verso);
      const a = x(v.a), b = Math.max(x(v.b), a + 4), s = this._kmTesto(v.km);
      if (su === giu) testo("su" + su, s, y(su) - 17, [[(a + b) / 2, "middle"], [b + 3, "start"], [a - 3, "end"]], "tr-km");
      else {
        // accanto al tratto, all'altezza della scritta: non al centro del viaggio
        fraRighe.push({ su, a, b, s, yl: y(su) + RIGA / 2 + 3 });
      }
    }
    // tutti fra le due righe e dallo stesso lato del proprio tratto, così non si scambiano. Mai oltre
    // "ora" (i km di un viaggio fatto non stanno nel futuro); a sinistra si può usare la colonna dei nomi
    // la larghezza vera di "18 km" (senza il respiro della stima): fra andata e ritorno ci sono pochi pixel
    const km = (s) => ({ sinistra: G, margine: 1, w: _largo(s) - 4 });
    const dentro = (s, px, ancora) => (ancora === "end" ? px - km(s).w >= -G : px + km(s).w <= xo - 2);
    // accanto vuol dire appena fuori dall'ingombro del tratto (da a a b)
    const fianco = (t, ancora) => (ancora === "end" ? t.a - 2 : t.b + 2);
    const unLato = (ancora) => {
      const disfa = posto.segna(), prima = testi;
      const si = fraRighe.every((t) => {
        const px = fianco(t, ancora);
        return dentro(t.s, px, ancora) && testo("mz" + t.su, t.s, t.yl, [[px, ancora]], "tr-km", "", km(t.s));
      });
      if (!si) { disfa(); testi = prima; }
      return si;
    };
    if (!unLato("start") && !unLato("end")) {
      for (const t of fraRighe) {
        const posizioni = ["start", "end"].map((ancora) => [fianco(t, ancora), ancora]).filter(([px, ancora]) => dentro(t.s, px, ancora));
        // se accanto non ci sta, sopra la riga alta, in capo al suo tratto
        if (!testo("mz" + t.su, t.s, t.yl, posizioni, "tr-km", "", km(t.s))) {
          testo("su" + t.su, t.s, y(t.su) - 13, [[(t.a + t.b) / 2, "middle"], [t.b + 3, "end"]].filter(([px, an]) => (an === "end" ? px : px + _largo(t.s) / 2) <= xo - 2), "tr-km");
        }
      }
    }
    if (g.inCorso && g.inCorso.km > 0) testo("su0", this._kmTesto(g.inCorso.km), y(0) - 13, [[xo - 9, "end"], [xo + 9, "start"]], "tr-km");
    // batteria a inizio e fine viaggio (sul telefono non c'è posto: sta nei dettagli)
    for (const v of stretto ? [] : g.viaggi) {
      const a = x(v.a), b = Math.max(x(v.b), a + 4);
      if (v.soc0 !== null) { const p = sottoRiga(v.da); testo(p.c, `${Math.round(v.soc0)}%`, p.y, [[a - 3, "end"], [a - 14, "end"]], "tr-muto"); }
      if (v.soc1 !== null) { const p = sottoRiga(v.verso); testo(p.c, `${Math.round(v.soc1)}%`, p.y, [[b + 3, "start"], [b + 14, "start"]], "tr-muto"); }
    }

    const riassunto = `${_t("tr_sommario")}. ${g.nessuno ? _t("tr_vuoto") + ". " : ""}${eventi.map((e) => `${e.quando} ${e.testo}${e.dettagli ? ", " + e.dettagli : ""}`).join("; ")}`;
    return `<svg viewBox="0 0 ${larga} ${alto}" height="${alto}" role="img" aria-label="${_esc(riassunto)}"><g transform="translate(${G},0)">${sotto}${sopra}${testi}</g></svg>`;
  }
  /** legenda delle sole cose disegnate: colore e forma, sempre con il nome */
  _p1Legenda(g) {
    const cariche = [...g.cariche, ...(g.corrente ? [g.corrente] : [])];
    const voci = ["casa", "pubblica", "sole", "ignota"].filter((t) => cariche.some((c) => c.tipo === t)).map((t) => [t, _t("p1_leg_" + t)]);
    if (g.viaggi.length || g.inCorso) voci.push(["viaggio", _t("p1_leg_viaggio")]);
    if (g.programma.length) voci.push(["programmata", _t("tr_programma")]);
    if (g.qui || g.fine) voci.push(["futuro", _t("p1_leg_previsto")]);
    const segno = (t) => (t === "viaggio" ? '<line class="tr-viaggio" x1="2" y1="6" x2="16" y2="6"/>'
      : t === "futuro" ? '<line class="tr-futuro" x1="0" y1="6" x2="18" y2="6"/>'
        : t === "programmata" ? '<rect class="tr-fascia casa programmata" x="1" y="1" width="16" height="10" rx="2"/>'
          : `<rect class="tr-fascia ${t}" x="1" y="1" width="16" height="10" rx="2"/>${t === "casa" ? "" : `<line class="tr-trama ${t}" x1="1" y1="6" x2="17" y2="6"/>`}`);
    return voci.map(([t, nome]) => `<li><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">${segno(t)}</svg>${_esc(nome)}</li>`).join("");
  }
  _drawTracciato() {
    const root = this.shadowRoot;
    const box = root.querySelector('[data-c="tracciato"]');
    if (!box) return;
    if (box.clientWidth) this._trW = Math.round(box.clientWidth);
    const g = this._giornata();
    const eventi = this._eventi(g);
    this._html(box, this._tracciatoSVG(g, this._trW || 900, eventi));
    this._html(root.querySelector('[data-c="tr-legenda"]'), this._p1Legenda(g));
    this._testo(root.querySelector('[data-c="tr-vuoto"]'), g.nessuno ? _t("tr_vuoto") : "");
    this._html(root.querySelector('[data-c="eventi"]'), eventi.map((e) =>
      `<li class="${e.futuro ? "futuro" : ""}"><i class="${e.tipo}" aria-hidden="true"></i><time>${_esc(e.quando)}</time><span>${_esc(e.testo)}${e.dettagli ? `<br><span class="muted">${_esc(e.dettagli)}</span>` : ""}</span></li>`).join(""));
  }

  // ------------------------------------------------------------- aggiornamento valori
  _update() {
    const root = this.shadowRoot;
    // barra batteria
    const b = this._field("batt");
    const bar = root.querySelector('[data-b="battbar"]');
    if (bar) {
      bar.style.width = `${b === null ? 0 : Math.min(100, Math.max(0, b))}%`;
      // sul pavimento nero: i toni chiari, in ogni tema
      bar.style.background = b === null ? "" : b < 20 ? "#ff9186" : b < 45 ? "#ffb454" : "";
    }
    // l'auto non ha ancora detto niente: uno zero di oggi non è un dato (stessa regola della card)
    const muta = ["batt", "range", "odo"].every((k) => this._field(k) === null);
    const DI_OGGI = ["km_oggi", "drain", "kwh_oggi_k", "kwh_oggi_wb", "ricarica_oggi_pct", "costo_oggi", "costo_mese", "costo_km"];
    root.querySelectorAll("[data-f]").forEach((el) => {
      let v;
      if (el.dataset.dec) {
        const raw = this._field(el.dataset.f);
        const num = typeof raw === "number" ? raw : parseFloat(raw);
        v = (num === null || num === undefined || isNaN(num)) ? "—"
          : el.dataset.soldi ? `${this._fmtMoney(num, parseInt(el.dataset.dec, 10))} ${this._moneyUnit()}`   // data-soldi: valuta scelta, unità compresa
          : this._fmt(num, parseInt(el.dataset.dec, 10));
      } else v = String(this._f(el.dataset.f));
      if (v === "-") v = "—";
      if (el.dataset.conv) v = this._p1Conv(el);
      if (muta && DI_OGGI.includes(el.dataset.f) && !(parseFloat(this._field(el.dataset.f)) > 0) && el.closest("#p1")) v = "—";
      // data-u: l'unità si scrive solo accanto a un valore vero ("—", non "- kW")
      if (el.dataset.u && v !== "—") v += el.dataset.u;
      // data-giorni: parola intera e al plurale giusto, non "gg"
      if (el.dataset.giorni && v !== "—") v += " " + _pl(v, "giorni");
      // data-proprio: il testo lo scrive il disegno della pagina (qui solo il "tocca per i dettagli")
      if (el.dataset.proprio === undefined) {
        const prima = el._t;
        this._testo(el, v);
        // un valore che cambia sotto gli occhi si accende un attimo
        if (prima && prima !== "—" && prima !== el._t && !this._conta && el.animate && el.offsetWidth && this._moto()) el.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 600, easing: "ease-out" });
      }
      el.classList.toggle("clk", !!this._ent(el.dataset.f));
    });
    // "Termica teorica (N × X €)": numero e prezzo veri, non un 450 fisso
    const teo = this._teoTagliandi();
    root.querySelectorAll('[data-c="lbl-teo-tag"]').forEach((el) => {
      this._testo(el, _t("lbl_teo_tag") + (teo && teo.n > 0 ? ` (${teo.n} × ${this._fmtMoney(teo.tot / teo.n, 0)} ${this._moneyUnit()})` : ""));
    });
    // senza i soli tagliandi (confronto o manutenzione spenti) il numero è la spesa di tutti gli interventi
    const soloTag = typeof this._confronto()?.tagliandi_reale === "number";
    root.querySelectorAll('[data-c="lbl-spesa-tag"]').forEach((el) => {
      this._testo(el, soloTag ? _t("lbl_spesa_tagliandi_ev") : _t("lbl_spesa_reale_ev", "Spesa reale"));
    });
    // la "%" della batteria ha il suo stile: senza valore resta solo la lineetta
    const pct = root.querySelector('[data-c="batt-pct"]');
    if (pct) {
      this._testo(pct, b === null ? "" : "%");
    }
    // le notifiche le decide l'integrazione: qui si mostrano e si dice dove cambiarle
    const nota = root.querySelector('[data-c="ntf-note"]');
    if (nota) {
      const pg = this._sensorByPrefix("programmazione");
      const at = (pg && pg.attributes) || {};
      // le versioni precedenti salvavano nel browser: il dato resta lì, ma non vale
      const vecchi = [["rec_notify", at.notify_service], ["rec_preavviso", at.notify_days]]
        .filter(([k, v]) => v !== undefined && localStorage.getItem(k) && localStorage.getItem(k) !== String(v))
        .map(([k]) => localStorage.getItem(k));
      this._testo(nota, _frasi(_t("ntf_dove"), vecchi.length ? _t("ntf_browser").replace("{v}", vecchi.join(" · ")) : ""));
    }
    const mapSvg = root.querySelector("#evmap");
    if (mapSvg && (!this._mapTs || Date.now() - this._mapTs > 300000)) {
      this._mapTs = Date.now();
      this._drawMap();
    }
    root.querySelectorAll("[data-sw]").forEach((el) => {
      if (el.tagName === "INPUT") { const s = this._hass.states[el.dataset.ent]; if (el.getRootNode().activeElement !== el) el.checked = !!s && s.state === "on"; }
    });
    // avviso batteria bassa: giorni correnti dall'attributo dello switch
    // (non sovrascrivere se l'utente li sta scegliendo: aspettiamo il salvataggio)
    if (!this._lowTouched) {
      const _lowSw = this._hass.states[this._field("sw_low")];
      const _lowDays = (_lowSw && Array.isArray(_lowSw.attributes.giorni)) ? _lowSw.attributes.giorni : [];
      root.querySelectorAll("[data-lowday]").forEach((el) => {
        el.classList.toggle("on", _lowDays.includes(el.dataset.lowday));
      });
    }
    // schedulazioni: ripopola i campi dai valori salvati (store → sensore Programmazione)
    const _prog = this._sensorByPrefix("programmazione");
    this._drawZoneRows(_prog);
    root.querySelectorAll('[data-costi="versione"]').forEach((el) => this._testo(el, `${this._cfg.name} · Renault EV Center v${REC_VER}`));
    this._costiSporchi();
    this._fillNotifyTexts(_prog);
    const _sch = _prog && _prog.attributes ? _prog.attributes.schedule : null;
    if (_sch) {
      for (const tipo of ["ricarica", "clima", "promemoria"]) {
        const v = _sch[tipo];
        // l'utente ha modificato i campi: non ri-sovrascrivere finche' non salva
        const touched = !!(this._schTouched || {})[tipo];
        // SEMPRE imposto lo switch: se lo scheduler non esiste resta spento (non il checked del markup)
        const onEl = root.querySelector(`input[data-schon="${tipo}"]`);
        if (onEl && !touched && onEl.getRootNode().activeElement !== onEl) onEl.checked = !!(v && v.attivo);
        if (!v) continue;
        for (const k of ["inizio", "fine", "soc", "modo", "temperatura"]) {
          const el = root.querySelector(`[data-sch="${tipo}"][data-k="${k}"]`);
          if (el && !touched && el.getRootNode().activeElement !== el && v[k] !== undefined && v[k] !== null && v[k] !== "") {
            el.value = v[k];
          }
        }
        if (!touched) {
          const gg = Array.isArray(v.giorni) ? v.giorni : [];
          root.querySelectorAll(`[data-schday^="${tipo}|"]`).forEach((chip) => {
            chip.classList.toggle("on", gg.includes(chip.dataset.schday.split("|")[1]));
          });
        }
      }
    }
    // foto auto: /config/www/renault-ev-center/auto.png se presente, altrimenti modello
    const img = root.querySelector('[data-c="carimg"]');
    if (img) {
      // la foto utente ha già il mtime nel config, ma resta fermo finché non si ricarica
      // l'integrazione: un parametro PER CARICAMENTO PAGINA (non per render) evita la
      // cache del browser senza far sfarfallare l'immagine a ogni aggiornamento hass
      const bust = (u) => u.startsWith("data:") ? u : u + (u.indexOf("?") < 0 ? "?v=" : "&v=") + REC_VER
        + (u.indexOf("auto.png") >= 0 ? "&t=" + _REC_PAGE_TS : "");
      const src = _safeUrl(this._cfg.image);
      const fb = _safeUrl(this._cfg.imageFallback);
      const ph = `<div class="senza">${_ico("auto")}</div>`;
      const html = src ? `<img src="${_esc(bust(src))}" alt="${_esc(this._cfg.name)}">` : ph;
      // ricostruito solo se il markup cambia: un innerHTML uguale ricaricava l'immagine
      const sig = html + "|" + fb;
      if (img.dataset.html !== sig) {
        img.dataset.html = sig;
        img.innerHTML = html;
        const el = img.querySelector("img");
        let usedFb = false;
        if (el) el.addEventListener("load", () => this._quadro(img, el));
        if (el) el.addEventListener("error", () => {
          if (fb && !usedFb) { usedFb = true; el.src = bust(fb); }
          else img.innerHTML = ph;
        });
      }
    }
    // comandi: valori
    const setV = (attr, val) => root.querySelectorAll(`[data-v="${attr}"]`).forEach((el) => { this._testo(el, val); });
    // senza il sensore della spina non si afferma "scollegata"
    setV("cmd_plug", !this._field("plug") ? "—" : this._plugOn() ? _t("state_collegata", "Collegata") : _t("state_scollegata", "Scollegata"));
    setV("cmd_zona", this._zoneName() || "—");
    setV("cmd_addr", this._addrName() || "—");
    setV("cmd_ora", String(this._f("ora_compl")).replace(/^-+:-+$/, "—"));
    setV("cmd_wb", this._wb_state_txt());
    // chip switch: ON/OFF
    root.querySelectorAll("[data-sw]").forEach((el) => {
      const s = el.dataset.ent ? this._hass.states[el.dataset.ent] : null;
      if (!s) { this._testo(el, "—"); el.className = "chip"; return; }
      const on = s.state === "on";
      this._testo(el, on ? "ON" : "OFF");
      el.className = `chip ${on ? "ok" : ""}`;
    });
    // input number: valore corrente
    root.querySelectorAll("input[data-n]").forEach((inp) => {
      if (inp.getRootNode().activeElement === inp) return;
      const s = this._hass.states[inp.dataset.ent];
      // "400.0" del backend si scrive 400: i decimali restano solo se servono
      if (s) inp.value = s.state !== "" && isFinite(Number(s.state)) ? String(Number(s.state)) : s.state;
    });
    root.querySelectorAll("input[data-time]").forEach((inp) => {
      if (inp.getRootNode().activeElement === inp) return;
      const s = this._hass.states[inp.dataset.ent];
      if (s && typeof s.state === "string") {
        const [hh, mm] = s.state.split(":");
        inp.value = hh ? `${hh}:${mm ?? "00"}` : "";
      }
    });
    // select filtri: opzioni + valore corrente
    root.querySelectorAll("select[data-sel]").forEach((sel) => {
      const s = this._hass.states[sel.dataset.ent];
      const opts = (s && Array.isArray(s.attributes.options)) ? s.attributes.options : [];
      const sig = opts.join("|");
      if (sel.dataset.sig !== sig) {
        sel.dataset.sig = sig;
        sel.innerHTML = opts.map((o) => `<option value="${_esc(o)}">${_esc(o)}</option>`).join("") || `<option>—</option>`;
      }
      if (s && s.state !== "unavailable") sel.value = s.state;
    });
    // righe lista da attributo (consumo_per_zona ecc.)
    this._drawTyres(root);
    this._p1Vuoti(root);
    root.querySelectorAll("[data-attr-list]").forEach((tb) => {
      const rows = this._list(this._sid(tb.dataset.attrList));
      this._html(tb, rows.slice(0, 8).map((r) =>
        `<tr><th scope="row">${_esc(r.zona ?? r.nome ?? r.rotta ?? r.tipo ?? "—")}</th><td>${_esc(r.viaggi ?? r.n ?? "—")}</td>
        <td>${this._fmtDist(parseFloat(r.km ?? 0), 1)} ${this._distUnit()}</td>
        <td><span class="badge">${this._fmtEff(parseFloat(r.kwh_100km ?? r.efficienza ?? r.eff ?? 0), 1)} ${this._effUnit()}</span></td></tr>`).join("")
        || `<tr><td colspan="4" style="color:var(--muted)">Nessun dato</td></tr>`);
    });
    this._tableRotte(root);
    this._drawWallbox(root);
      this._drawAutos(root);
      this._drawPosHistory(root);
    this._drawAutoToggles(root);
    this._drawNotifSwitches(root);
    this._drawSmart(root);
    this._drawProgrammi(root);
    this._drawPartenze(root);
    this._drawSpese(root);
    // statistiche ricariche (ciambelle + tile) e grafico potenza wallbox
    this._drawChargesStats(root);
    if (root.querySelector("#wbchart")) {
      this._drawWbChart(root);
      if (this._wbChart) this._wbChart.hass = this._hass;
    }
    if (root.querySelector("#tempchart")) {
      this._drawTempChart(root);
      this._drawTrendMese(root);
      this._drawEffZona(root);
      this._drawOrari(root);
      if (this._tempChart) this._tempChart.hass = this._hass;
    }
    this._drawSavings(root);
    this._drawLearn(root);
    // scadenze (attributo scadenze di prossima_scadenza): righe della Panoramica
    const _sc = this._st(this._sid("prossima_scadenza"));
    const _scRows = (_sc && Array.isArray(_sc.attributes.scadenze) ? _sc.attributes.scadenze : []);
    const scP1 = root.querySelector('[data-c="tab-scadenze-p1"]');
    if (scP1) this._html(scP1, this._p1Scadenze(_scRows));
    // manutenzione: ripopola i campi scadenza e mostra il prossimo cambio gomme
    const _scSt = this._st(this._sid("prossima_scadenza"));
    if (_scSt && _scSt.attributes) {
      const _sa = _scSt.attributes;
      const _gomme = (_sa.scadenze || []).filter((r) => r.key === "gomme" || /gomme/i.test(String(r.nome || "")));
      root.querySelectorAll('[data-gomme="prossimo"]').forEach((el) => {
        this._testo(el, _gomme.length ? _gomme.map((r) => this._costiVoce(r).stato2).join("\n") : _ui("Nessun dato"));
      });
      for (const [tipo, attr] of [["tagliando", "tagliando_km"], ["gomme", "gomme_km"]]) {
        const v = _sa[attr];
        if (v === null || v === undefined) continue;
        const el = root.querySelector(`input[data-mk="${tipo}"]:not([data-mdate])`);
        if (el && !this._dirty.has(`mk:${tipo}:km`) && el.getRootNode().activeElement !== el) el.value = v;
      }
      for (const [tipo, attr] of [["tagliando", "tagliando_data"], ["gomme", "gomme_data"]]) {
        const v = _sa[attr];
        if (!v) continue;
        const el = root.querySelector(`input[data-mk="${tipo}"][data-mdate]`);
        if (el && !this._dirty.has(`mk:${tipo}:data`) && el.getRootNode().activeElement !== el) el.value = v;
      }
    }
    root.querySelectorAll("[data-gg]").forEach((el) => {
      const s = this._field(el.dataset.gg);
      // senza data il sensore vale 0 giorni: non è "scade oggi"
      const senzaData = !!s && !!s.attributes && s.attributes.data === "";
      this._testo(el, this._costiQuando(s && !senzaData ? s.state : null));
    });
    // celle percorrenza: [data-per="oggi|usati"] → riga attributo `righe`
    // NB: selettore SOLO per le celle nel formato "periodo|chiave": le tile di Ricariche
    // usano data-per="Settimana|Mese|Anno" per il filtro e NON vanno toccate (venivano svuotate).
    root.querySelectorAll('[data-per*="|"]').forEach((el) => {
      const [per, key] = el.dataset.per.split("|");
      const rows = this._list(this._sid("percorrenza"));
      const r = rows.find((x) => this._slug(String(x.nome ?? "")) === per);
      // la rete di casa è ciò che del caricato non viene da sole, batteria di casa o colonnine
      const v = !r ? NaN : key === "casa" ? Math.max(0, Math.round((parseFloat(r.caricati) - ["fv", "batteria", "pubblica"].reduce((a, c) => a + (parseFloat(r[c]) || 0), 0)) * 100) / 100) : parseFloat(r[key]);
      this._testo(el, isNaN(v) ? "—" : (key === "km" ? this._i(this._distV(v)) + " " + this._distUnit() : this._fmt(v, 2) + " kWh"));
    });
    // tabella storico tagliandi (dal più recente)
    const tbTag = root.querySelector('[data-c="tab-tagliandi"]');
    if (tbTag) {
      this._costiManutenzione(root);
      const rows = [...this._list(this._sid("tagliandi"))].reverse();
      this._html(tbTag, rows.slice(0, 12).map((r) =>
        `<tr><th scope="row">${_esc(this._d(r.data))}</th><td>${parseFloat(r.km) > 0 ? this._kmTesto(parseFloat(r.km)) : "—"}</td><td>${_esc(this._tipoTxt(r.tipo ?? "—"))}</td><td class="dx"><b>${_esc(this._soldi(parseFloat(r.costo ?? r.euro ?? 0)))}</b></td><td class="td-azioni">${this._isAdmin() ? `<button type="button" class="btn icona" data-mdel="${_esc(r.id)}" title="Elimina" aria-label="${_esc(`${_ui("Elimina")} ${this._tipoTxt(r.tipo ?? "")} ${this._d(r.data)}`.replace(/\s+/g, " ").trim())}">${_ico("cestino")}</button>` : ""}</td></tr>`).join("")
        || `<tr><td colspan="5"><p class="vuoto">${_esc(_t("costi_int_vuoto"))}</p></td></tr>`);
    }
    // righe top/stop da attributi oggetto: [data-topstop="migliore|kwh_per_100km"]
    root.querySelectorAll("[data-topstop]").forEach((el) => {
      const [key, sub] = el.dataset.topstop.split("|");
      const s = this._st(this._sid("viaggio_top_stop_del_mese"));
      const o = s ? s.attributes[key] : null;
      const v = o ? o[sub] : null;
      this._testo(el, v === undefined || v === null ? "—" : this._fmtEff(parseFloat(v), 1));
    });
    this._misura();
    this._drawStato(root);
    this._drawTracciato();
    this._drawKm7(root);
    // tabelle dati dinamici
    this._tableViaggi(root);
    this._tableRicariche(root);
    this._calRic(root);
    this._tableSalute(root);
    this._tableMesi(root);
    this._treeViaggi(root);
    this._tileStats(root);
    this._drawSeasons(root);
    this._rowsAttr(root);
    this._drawPermissions(root);
    this._translateDom();
    // memoria di cosa è stato disegnato, per evitare ridisegni inutili
    this._lastDraw = Date.now();
    this._drawnStates = this._hass.states;
    this._drawnUser = this._hass.user;
    this._rifinisci(root);
  }
  /** comandi riservati agli admin e avviso A/C non mappato */
  _drawPermissions(root) {
    const admin = this._isAdmin();
    root.querySelectorAll("[data-admin-note]").forEach((el) => { el.style.display = admin ? "none" : ""; });
    ADMIN_CMDS.forEach((c) => root.querySelectorAll(`[data-cmd="${c}"]`)
      .forEach((el) => { el.style.display = admin ? "" : "none"; }));
    root.querySelectorAll('[data-costi="solo-admin"]').forEach((el) => { el.style.display = admin ? "" : "none"; });
    root.querySelectorAll("[data-nt]").forEach((el) => { el.disabled = !admin; });
    root.querySelectorAll("[data-auto]").forEach((el) => { el.disabled = !admin; });
    const warn = root.querySelector('[data-c="clima-warn"]');
    if (!warn) return;
    // decide il backend; gli override valgono solo se il sensore non lo dice
    const prog = this._sensorByPrefix("programmazione");
    const mappato = prog && prog.attributes ? prog.attributes.clima_mappato : undefined;
    const ok = typeof mappato === "boolean" ? mappato : !!(this._ov("ac_button") || this._ov("climate"));
    warn.style.display = ok ? "none" : "";
  }
  _addMaint() {
    const root = this.shadowRoot;
    const g = (k) => root.querySelector(`[data-ma="${k}"]`);
    const data = g("data") && g("data").value ? g("data").value : "";
    const km = g("km") && g("km").value ? parseFloat(g("km").value) : undefined;
    const costo = g("costo") && g("costo").value ? parseFloat(g("costo").value) : 0;
    const tipo = (g("tipo") && g("tipo").value) || "Tagliando";
    // modulo vuoto: niente intervento da 0 € registrato per sbaglio
    if (!data && !(km >= 0) && !(g("costo") && g("costo").value)) { this._avvisa(_t("toast_maint_empty")); return; }
    if (km < 0 || costo < 0) { this._avvisa(_t("costi_neg")); return; }
    if (this._costiInvio) return;   // due tocchi non fanno due interventi
    this._costiInvio = true;
    const payload = { data, tipo, costo, note: "" };
    if (km !== undefined && !isNaN(km)) payload.km = km;
    const cosa = [this._tipoTxt(tipo), data ? this._d(data) : _t("due_today"), km > 0 ? this._kmTesto(km) : "", this._soldi(costo)].filter(Boolean).join(" · ");
    this._esito = root.querySelector('[data-esito="costi-add"]');
    this._call("renault_ev_center", "add_maintenance", payload, this._tx("costi_reg", { cosa }))
      .then((ok) => { this._costiInvio = false; if (ok) this._costiAnnulla("f:add"); });
  }
  _saveMaint(tipo) {
    const root = this.shadowRoot;
    const kmEl = root.querySelector(`input[data-mk="${tipo}"]:not([data-mdate])`);
    const dEl = root.querySelector(`input[data-mk="${tipo}"][data-mdate]`);
    const km = kmEl && kmEl.value ? parseFloat(kmEl.value) : undefined;
    const data = dEl && dEl.value ? dEl.value : "";
    const payload = { tipo, data };
    if (km !== undefined && !isNaN(km)) payload.km = km;
    const salva = () => this._call("renault_ev_center", "set_maintenance", payload, _t(tipo === "gomme" ? "costi_salvata_gom" : "costi_salvata_tag"))
      .then((ok) => { if (ok) { this._dirty.delete("mk:" + tipo + ":km"); this._dirty.delete("mk:" + tipo + ":data"); this._costiSporchi(); } });
    // il servizio riscrive km e data insieme: un campo vuoto cancella il valore salvato, quindi si chiede
    const sc = this._st(this._sid("prossima_scadenza"));
    const sa = (sc && sc.attributes) || {};
    const perde = [payload.km === undefined && sa[`${tipo}_km`] ? this._kmTesto(parseFloat(sa[`${tipo}_km`])) : "",
      !data && sa[`${tipo}_data`] ? this._d(sa[`${tipo}_data`]) : ""].filter(Boolean);
    if (!perde.length) { salva(); return; }
    this._conferma({ titolo: _t("costi_dlg_canc_t"), testo: this._tx("costi_dlg_canc_d", { cosa: perde.join(" · ") }), si: _t("costi_dlg_canc_si") })
      .then((ok) => { if (ok) salva(); });
  }

  // ------------------------------------------------------------- p6: scadenze e moduli
  /** giorni alla scadenza a parole: "tra 32 giorni", "oggi", "scaduta da 3 giorni" */
  _costiQuando(v) {
    const n = v === null || v === undefined || v === "" ? NaN : Math.trunc(Number(v));
    if (isNaN(n)) return "—";
    if (n < 0) return _pl(-n, "scaduta").replace("{n}", -n);
    return n === 0 ? _t("due_today") : _pl(n, "costi_tra").replace("{n}", this._i(n));
  }
  /** una riga di `scadenze` pronta da scrivere: stato a parole e urgenza (stesse soglie degli avvisi) */
  /** il nome viene dalla chiave: il server scrive quello nella sua lingua, non in quella del pannello */
  _scBase(r) {
    const crudo = String(r.tipo ?? r.nome ?? "—");
    // del tagliando annuale dalla consegna il server distingue solo il nome ("… (consegna)", "… (delivery)")
    if (["assicurazione", "bollo", "revisione", "tagliando", "gomme"].includes(r.key)) {
      return _t("sc_n_" + (r.key === "tagliando" && isNaN(parseFloat(r.km)) && /\([^()]+\)\s*$/.test(crudo) ? "consegna" : r.key));
    }
    const [, base = "", coda] = crudo.match(/^(.*?)(?: (\(consegna\)))?$/) || [];
    return coda ? `${_trText(base)} ${_trText(coda)}` : _trText(base);
  }
  /** nome di una scadenza; se ce ne sono due uguali (a data e a km) il nome dice quale è */
  _scNome(r, righe, nome = this._scBase(r)) {
    const di = (x) => String(x.tipo ?? x.nome ?? "—");
    if (!righe || righe.filter((x) => di(x) === di(r)).length < 2) return nome;
    return `${nome} (${_t(isNaN(parseFloat(r.km)) ? "sc_per_data" : "sc_per_km")})`;
  }
  _costiVoce(r, righe) {
    const km = parseFloat(r.km), g = parseInt(r.giorni ?? r.gg, 10), aKm = !isNaN(km);
    const scaduta = aKm ? km <= 0 : g < 0;
    const vicina = !scaduta && (aKm ? km <= 45 : g <= (this._field("preavviso") ?? 30));
    const quando = !aKm ? this._costiQuando(isNaN(g) ? null : g)
      : km < 0 ? _t("due_over_km").replace("{v}", this._kmTesto(-km))
        : km === 0 ? _t("due_today") : this._tx("costi_mancano", { km: this._kmTesto(km) });
    const soglia = aKm ? parseFloat(r.data) : NaN;
    const dettaglio = !aKm ? this._d(r.data) : isNaN(soglia) ? "" : this._tx("costi_a_km", { km: this._kmTesto(soglia) });
    return { nome: this._scNome(r, righe), aKm, g: isNaN(g) ? null : g, tono: scaduta ? "bad" : vicina ? "warn" : "",
      quando, dettaglio, stato2: [dettaglio, quando].filter(Boolean).join(" · ") };
  }
  /** le scadenze in ordine d'urgenza, ciascuna su una linea dei prossimi 12 mesi */
  _costiScadenze(root) {
    const box = root.querySelector('[data-c="costi-scadenze"]');
    if (!box) return;
    const sc = this._st(this._sid("prossima_scadenza"));
    const elenco = sc && sc.attributes && Array.isArray(sc.attributes.scadenze) ? sc.attributes.scadenze : [];
    const voci = elenco.map((r) => this._costiVoce(r, elenco));
    const ass = this._st(this._sid("assicurazione"));
    if (ass && ass.attributes && ass.attributes.data === "") voci.push({ nome: _t("h3_assicurazione", "Assicurazione"), g: null, tono: "", quando: _t("costi_sc_senza_data"), dettaglio: "" });
    // senza nemmeno una data o dei km non c'è niente da mettere in linea
    if (!voci.some((v) => v.g !== null || v.tono)) { this._html(box, `<p class="vuoto">${_esc(_t("costi_sc_vuoto"))}</p>`); return; }
    const peso = (v) => (v.tono === "bad" ? 0 : 1);
    voci.sort((a, b) => peso(a) - peso(b) || (a.g ?? 1e9) - (b.g ?? 1e9));
    const bad = voci.filter((v) => v.tono === "bad").length, warn = voci.filter((v) => v.tono === "warn").length;
    const titolo = bad ? this._tx("costi_sc_scadute", { n: bad }) : warn ? this._tx("costi_sc_arrivo", { n: warn }) : _t("costi_sc_ok");
    const prima = voci.find((v) => v.tono || v.g !== null);
    const sotto = prima ? this._tx(bad || warn ? "costi_sc_prima" : "costi_sc_prossima", { nome: prima.nome, quando: prima.quando }) : "";
    const t0 = Date.parse(_giornoDi(Date.now(), this._tz()) + "T00:00:00Z"), d0 = new Date(t0);
    const fm = new Intl.DateTimeFormat(_loc(), { month: "short", timeZone: "UTC" });
    const mesi = [];
    for (let i = 1; i <= 12; i++) {
      const t = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + i, 1), x = (t - t0) / 86400000 / 365 * 100;
      if (x <= 100) mesi.push({ x: x.toFixed(2), et: fm.format(t), alterno: i % 2 === 0, fitto: i % 3 !== 1 });
    }
    const filetti = mesi.map((m) => `<span class="costi-filo" style="left:${m.x}%"></span>`).join("");
    const riga = (v) => {
      const x = v.g === null ? null : Math.max(0, Math.min(1, v.g / 365)) * 100, oltre = v.g !== null && v.g > 365;
      return `<li class="costi-sc ${v.tono}"><div class="costi-sc-nome"><b>${_esc(v.nome)}</b><span>${_esc(v.dettaglio)}</span></div>
        <div class="costi-traccia" aria-hidden="true">${filetti}${x === null ? "" : `<i class="costi-punto${v.aKm ? " stima" : ""}" style="left:${x.toFixed(2)}%"></i>`}</div>
        <div class="costi-sc-stato"><b>${_esc(v.quando)}</b>${oltre ? `<span>${_esc(_t("costi_sc_oltre"))}</span>` : ""}</div></li>`;
    };
    this._html(box, `<p class="costi-titolo ${bad ? "bad" : warn ? "warn" : ""}">${_esc(titolo)}</p>
      ${sotto ? `<p class="costi-frase">${_esc(sotto)}</p>` : ""}
      <div class="costi-sc costi-asse" aria-hidden="true"><div></div><div class="costi-traccia"><span class="costi-oggi">${_esc(_t("u_oggi", "oggi"))}</span>${mesi.map((m) => `<span class="costi-etm${m.alterno ? " alterno" : ""}${m.fitto ? " fitto" : ""}${m.x < 5 ? " primo" : ""}" style="left:${m.x}%">${_esc(m.et)}</span>`).join("")}</div><div></div></div>
      <ul class="costi-scad">${voci.map(riga).join("")}</ul>
      ${voci.some((v) => v.aKm && v.g > 0) ? `<p class="nota">${_esc(_t("costi_sc_nota_km"))}</p>` : ""}`);
  }
  _costiManutenzione(root) {
    this._costiScadenze(root);
    const set = (k, testo) => root.querySelectorAll(`[data-costi="${k}"]`).forEach((el) => { this._testo(el, testo); });
    const st = this._st(this._sid("tagliandi")), at = (st && st.attributes) || {};
    const sc = this._st(this._sid("prossima_scadenza")), sa = (sc && sc.attributes) || {};
    const km = (v) => (parseFloat(v) > 0 ? this._kmTesto(parseFloat(v)) : "—");
    // vale la scadenza salvata (è quella delle scadenze e dei promemoria); la stima dell'integrazione
    // (ultimo tagliando + intervallo) si mostra spiegata
    const salvata = parseFloat(sa.tagliando_km), stima = parseFloat(at.prossimo_km);
    const ultimo = parseFloat(at.ultimo_km), passo = parseFloat(at.intervallo_km);
    set("tag-prossimo", km(salvata > 0 ? salvata : stima));
    let nota = "";
    if (stima > 0 && passo > 0 && salvata !== stima) {
      const v = { int: this._kmTesto(passo), ult: this._kmTesto(ultimo || 0), km: this._kmTesto(stima) };
      nota = ultimo > 0 ? this._tx(salvata > 0 ? "costi_tag_salvata" : "costi_tag_stimata", v) : salvata > 0 ? "" : this._tx("costi_tag_passo", v);
    }
    set("tag-nota", nota);
    set("gomme-ultimo", km(sa.gomme_km));
    const tot = st ? parseFloat(st.state) : NaN, n = parseInt(at.n, 10);
    set("tag-speso", isNaN(tot) ? "—" : this._soldi(tot) + (isNaN(n) ? "" : ` · ${n} ${_pl(n, "costi_interventi")}`));
    // il campo della data assicurazione segue il valore salvato finché non lo si tocca
    const ass = this._st(this._sid("assicurazione"));
    const data = ass && ass.attributes && /^\d{4}-\d\d-\d\d$/.test(ass.attributes.data) ? ass.attributes.data : "";
    root.querySelectorAll('[data-costi="ass-data"]').forEach((el) => { el.hidden = !data; });
    root.querySelectorAll('[data-costi="ass-senza"]').forEach((el) => { el.hidden = !!data; });
    root.querySelectorAll('[data-costi-f="ass"]').forEach((el) => { if (!this._dirty.has("f:ass") && el.getRootNode().activeElement !== el) el.value = data; });
    this._costiSporchi();
  }
  _costiSalvaAss() {
    const el = this.shadowRoot.querySelector('[data-costi-f="ass"]');
    if (!el || !this._dirty.has("f:ass")) { this._avvisa(_t("costi_nulla")); return; }
    const data = el.value;
    const salva = () => this._call("renault_ev_center", "set_scadenza", { nome: "assicurazione", data }, _t("costi_salvata_ass"))
      .then((ok) => { if (ok) { this._dirty.delete("f:ass"); this._costiSporchi(); } });
    if (data) { salva(); return; }
    this._conferma({ titolo: _t("costi_dlg_canc_t"), testo: _t("costi_dlg_canc_ass"), si: _t("costi_dlg_canc_si") })
      .then((ok) => { if (ok) salva(); });
  }
  /** "modifiche non salvate", Annulla e Salva in evidenza solo sui moduli toccati (p6 e p10) */
  _costiSporchi() {
    if (!this._costiAscolta) {
      this._costiAscolta = true;
      const segna = (ev) => {
        const d = ev.target && ev.target.dataset;
        if (!d) return;
        if (d.costiF) this._dirty.add("f:" + d.costiF);
        if (d.ma) this._dirty.add("f:add");
        this._costiSporchi();
      };
      this.shadowRoot.addEventListener("input", segna);
      this.shadowRoot.addEventListener("change", segna);
    }
    this.shadowRoot.querySelectorAll("[data-costi-modulo]").forEach((box) => {
      const k = box.dataset.costiModulo;
      const sporco = [...this._dirty].some((x) => x === k || x.startsWith(k + ":"));
      box.querySelectorAll("[data-costi-sporco]").forEach((el) => { el.hidden = !sporco; });
      box.querySelectorAll(".costi-salva").forEach((el) => { el.classList.toggle("primario", sporco); });
    });
  }
  /** Annulla: butta le modifiche del modulo e torna ai valori salvati, senza chiamare nulla */
  _costiAnnulla(k) {
    const root = this.shadowRoot;
    [...this._dirty].forEach((x) => { if (x === k || x.startsWith(k + ":")) this._dirty.delete(x); });
    const vuota = (sel) => root.querySelectorAll(sel).forEach((el) => { el.value = ""; });
    if (k.startsWith("mk:")) vuota(`input[data-mk="${k.slice(3)}"]`);
    if (k === "f:add") ["data", "km", "costo"].forEach((c) => vuota(`[data-ma="${c}"]`));
    if (k === "f:ass") vuota('[data-costi-f="ass"]');
    if (k === "nt") vuota("[data-nt]");
    if (k === "zones") root.querySelectorAll('[data-c="zone-rows"]').forEach((el) => { el._html = null; el.innerHTML = ""; });
    const premuto = this.shadowRoot.activeElement;
    this._update();
    // il pulsante "Annulla" sta per sparire: il fuoco va al primo campo del modulo
    if (!premuto || !premuto.dataset || !/^costi_annulla/.test(premuto.dataset.cmd || "")) return;
    const campo = k.startsWith("mk:") ? `input[data-mk="${k.slice(3)}"]` : { "f:add": '[data-ma="data"]', "f:ass": '[data-costi-f="ass"]', nt: "[data-nt]", zones: '[data-c="zone-rows"] select, [data-c="zone-rows"] input' }[k];
    const primo = campo && root.querySelector(campo);
    if (primo && primo.focus) primo.focus();
  }
  _saveSchedule(tipo) {
    const root = this.shadowRoot;
    const g = (k) => root.querySelector(`[data-sch="${tipo}"][data-k="${k}"]`);
    const on = root.querySelector(`input[data-schon="${tipo}"]`);
    const giorni = [...root.querySelectorAll(`[data-schday^="${tipo}|"].on`)]
      .map((e) => e.dataset.schday.split("|")[1]);
    const d = {
      tipo,
      attivo: on ? on.checked : true,
      inizio: (g("inizio") && g("inizio").value) || "23:30",
      fine: (g("fine") && g("fine").value) || "07:00",
      soc: parseInt((this._hass.states[this._field("n_target")] || {}).state, 10) || 80,
      modo: (g("modo") && g("modo").value) || "cool",
      temperatura: (g("temperatura") && parseInt(g("temperatura").value, 10)) || 21,
      giorni,
    };
    return this._call("renault_ev_center", "set_schedule", d, _t("ric_salvata_" + tipo))
      // da qui in poi i valori li gestisce il sensore Programmazione
      .then((ok) => { if (ok && this._schTouched) this._schTouched[tipo] = false; this._drawProgrammi(root); });
  }
  /** 8 righe zona/prezzo: zone HA (tranne home) + tariffa propria */
  _drawZoneRows(prog) {
    const host = this.shadowRoot.querySelector('[data-c="zone-rows"]');
    if (!host || !this._hass) return;
    if (this._dirty.has("zones") || host.contains(host.getRootNode().activeElement)) return; // mentre si modifica
    const saved = (prog && prog.attributes && prog.attributes.zone_prices) || {};
    const names = {};
    for (const s of Object.values(this._hass.states)) {
      if (s.entity_id.startsWith("zone.") && s.entity_id !== "zone.home") {
        names[s.entity_id.slice(5)] = s.attributes.friendly_name || s.entity_id.slice(5);
      }
    }
    // zone salvate che non esistono più: restano selezionabili, così non si perdono
    for (const z of Object.keys(saved)) if (!(z in names)) names[z] = z;
    const keys = Object.keys(names).sort((a, b) => names[a].localeCompare(names[b]));
    const pairs = Object.entries(saved);
    const rows = [];
    const visibili = Math.min(8, pairs.length + 1);
    for (let i = 0; i < 8; i++) {
      const [z, p] = pairs[i] || ["", ""];
      const opts = [`<option value="">${_esc(_t("costi_zona_nessuna"))}</option>`]
        .concat(keys.map((k) => `<option value="${_esc(k)}"${k === z ? " selected" : ""}>${_esc(names[k])}</option>`))
        .join("");
      rows.push(`<div class="costi-zona"${i < visibili ? "" : " hidden"}>
        <label class="campo">${_esc(_t("costi_zona"))}<select data-zone="${i}">${opts}</select></label>
        <label class="campo">${_esc(_t("costi_zona_prezzo"))}<input data-zprice="${i}" type="number" inputmode="decimal" min="0" step="0.001" value="${_esc(p)}"></label></div>`);
    }
    const modulo = host.closest && host.closest('[data-costi-modulo="zones"]');
    if (modulo) modulo.querySelectorAll(".azioni-riga").forEach((el) => { el.hidden = !keys.length; });
    this._html(host, keys.length ? rows.join("") : `<p class="vuoto">${_esc(_t("costi_zone_vuoto"))}</p>`);
  }

  _costiPiuZona() {
    const riga = [...this.shadowRoot.querySelectorAll(".costi-zona")].find((el) => el.hidden);
    if (!riga) return;
    riga.hidden = false;
    const sel = riga.querySelector("select");
    if (sel && sel.focus) sel.focus();
  }

  /** p10: l'indice porta al gruppo e ci sposta il focus */
  _costiVai(id) {
    const sez = this.shadowRoot.querySelector(`[data-costi-sez="${id}"]`);
    const titolo = sez && sez.querySelector("h2");
    if (!titolo) return;
    const fermo = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sez.scrollIntoView) sez.scrollIntoView({ block: "start", behavior: fermo ? "auto" : "smooth" });
    titolo.setAttribute("tabindex", "-1");
    if (titolo.focus) titolo.focus({ preventScroll: true });
  }

  _saveZones() {
    const host = this.shadowRoot.querySelector('[data-c="zone-rows"]');
    if (!host) return;
    const zones = [];
    host.querySelectorAll("[data-zone]").forEach((sel) => {
      if (!sel.value) return;
      const inp = host.querySelector(`[data-zprice="${sel.dataset.zone}"]`);
      zones.push({ zone: sel.value, price: parseFloat((inp && inp.value) || "0") || 0 });
    });
    this._call("renault_ev_center", "set_charge_zones", { zones }, _t("toast_zone_salvate", "Zone salvate"))
      .then((ok) => { if (ok) { this._dirty.delete("zones"); this._costiSporchi(); } });
  }

  /** testi notifiche: ripopola i campi dalla configurazione salvata */
  _fillNotifyTexts(prog) {
    const saved = (prog && prog.attributes && prog.attributes.notify_texts) || {};
    this.shadowRoot.querySelectorAll("[data-nt]").forEach((el) => {
      // non sovrascrivere mentre si scrive o con modifiche non salvate
      if (this._dirty.has("nt:" + el.dataset.nt) || el.getRootNode().activeElement === el) return;
      el.value = saved[el.dataset.nt] || "";
    });
  }

  _saveNotifyTexts() {
    const out = {};
    this.shadowRoot.querySelectorAll("[data-nt]").forEach((el) => {
      const v = String(el.value || "").trim();
      if (v) out[el.dataset.nt] = v;
    });
    this._call("renault_ev_center", "set_notify_texts", { texts: out },
      _t("toast_notify_saved", "Testi salvati"))
      .then((ok) => { if (ok) { [...this._dirty].forEach((k) => { if (k.startsWith("nt:")) this._dirty.delete(k); }); this._costiSporchi(); } });
  }

  /** risposta servizio (returnResponse) → payload, qualunque sia la forma */
  _resp(res) {
    if (!res) return null;
    const r = res.service_response || res.response || res;
    return r.json || r;
  }

  async _exportData() {
    try {
      const res = await this._hass.callService(
        "renault_ev_center", "export_data", this._entryId ? { entry_id: this._entryId } : {},
        undefined, false, true);
      const payload = this._resp(res);
      if (!payload) throw new Error(_t("toast_fail"));
      const blob = new Blob([JSON.stringify(payload, null, 1)],
        { type: "application/json" });
      const a = document.createElement("a");
      const d = new Date();
      const p = (n) => String(n).padStart(2, "0");
      a.href = URL.createObjectURL(blob);
      a.download = `renault_ev_center_data_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      this._toast(_t("toast_export_ok", "Backup scaricato"));
    } catch (err) {
      this._toastErr(err);
    }
  }

  _importData() {
    if (!this._isAdmin()) return;
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = ".json,application/json";
    inp.onchange = async () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      let raw = null;
      try {
        raw = JSON.parse(await file.text());
      } catch (err) {
        this._avvisa(_t("toast_import_err", "File non valido"));
        return;
      }
      const ok = await this._conferma({ titolo: _t("dlg_import_t"), testo: `${this._tx("dlg_import_d", { file: file.name })} ${_t("dlg_definitivo")}`, si: _t("dlg_import_si") });
      if (!ok) return;
      await this._call("renault_ev_center", "import_data", { data: raw },
        _t("toast_import_ok", "Dati importati"));
    };
    inp.click();
  }

  async _drawMap() {
    const box = this.shadowRoot && this.shadowRoot.querySelector("#evmap");
    if (!box) return;
    const loc = this._ov("location") || this._car("device_tracker", "posizione") || "device_tracker.megane_posizione";
    const st = this._hass.states[loc];
    const la = st && st.attributes ? st.attributes.latitude : null;
    const lo = st && st.attributes ? st.attributes.longitude : null;
    const pos = (la === undefined || la === null || lo === undefined || lo === null) ? "" : `${la},${lo}`;
    // la card mappa è WebGL: nessun contesto se la pagina è nascosta. Se il box non ha
    // ancora altezza (primo layout) riprovo poche volte, NON all'infinito come prima.
    if (!box.clientHeight) {
      if ((this._mapTry = (this._mapTry || 0) + 1) <= 4) {
        clearTimeout(this._mapT);
        this._mapT = setTimeout(() => this._drawMap(), 500);
      }
      return;
    }
    this._mapTry = 0;
    // GPS assente: la card di HA riceverebbe un'entità senza lat/lon e va in errore
    // ("Expected value to be of type string, but found null instead")
    if (!pos) {
      if (!this._mapCard) this._html(box, `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:var(--muted);font-size:12px">${_ui("Posizione non disponibile")}</div>`);
      return;
    }
    if (this._mapCard) {
      if (!box.contains(this._mapCard)) {
        // _build() ha ricreato la DOM: la vecchia card non è più collegata
        this._mapCard = null;
        this._mapPos = null;
      } else {
        this._mapCard.hass = this._hass;
        // ricentrare = ricreare la card = contesto WebGL nuovo, e il browser scarta i
        // vecchi ("WebGL context was lost" + subscription perse): solo se la posizione
        // è cambiata, e mai più spesso di 5 minuti.
        if (this._mapPos === pos) return;
        if (this._mapPosT && Date.now() - this._mapPosT < 300000) return;
      }
    }
    if (typeof window.loadCardHelpers !== "function") return;
    try {
      const helpers = await window.loadCardHelpers();
      const card = helpers.createCardElement({
        type: "map",
        entities: [{ entity: loc }],
        hours_to_show: 48,
        theme_mode: this._mode === "light" ? "light" : "dark",
        auto_fit: false,
        default_zoom: 15,
        focus_entity: loc,
      });
      card.hass = this._hass;
      card.style.display = "block";
      card.style.height = "100%";
      box.innerHTML = ""; box._html = undefined;
      box.appendChild(card);
      this._mapCard = card;
      this._mapPos = pos;
      this._mapPosT = Date.now();
      // il box prende l'altezza solo dopo il layout: ricalcolo e riallineo al centro
      [150, 600, 1500].forEach((ms) => setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
        if (this._mapCard) this._mapCard.hass = this._hass;
      }, ms));
    } catch (e) {
      this._html(box, `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:var(--muted);font-size:12px">${_ui("Mappa non disponibile")}</div>`);
    }
  }
  /** ripartizione: barra impilata con legenda (sessioni, kWh, percentuale) */
  _donut(parts, titolo) {
    return _grafImpilata(parts.map((p) => ({ nome: _ui(p.label), v: p.value || 0, colore: p.color,
      testo: `${this._i(p.n || 0)} ${_t("u_sess")} · ${this._fmt(p.value || 0, 2)} kWh` })), { titolo });
  }
  /** statistiche ricariche: AC/DC e Casa/Pubblica (attributo `stats` della lista ricariche) */
  _drawChargesStats(root) {
    const s = this._st(this._sid("lista_ricariche"));
    const st = s && s.attributes ? s.attributes.stats : null;
    const set = (k, v) => root.querySelectorAll(`[data-cs="${k}"]`).forEach((el) => { this._testo(el, v); });
    const d1 = root.querySelector('[data-c="donut-acdc"]');
    const d2 = root.querySelector('[data-c="donut-casa"]');
    if (!st || !st.n) {
      ["n", "kwh", "durata", "picco", "costo", "prezzo"].forEach((k) => set(k, "—"));
      if (d1) this._html(d1, `<p class="vuoto">${_ui("Nessuna ricarica registrata")}</p>`);
      if (d2) this._html(d2, `<p class="vuoto">${_ui("Nessuna ricarica registrata")}</p>`);
      return;
    }
    set("n", this._i(st.n));
    set("kwh", `${this._fmt(st.kwh, 2)} kWh`);
    set("durata", st.durata_media_min > 0 ? this._ricDurata(st.durata_media_min) : "—");
    set("picco", `${this._fmt(st.picco_kw, 1)} kW`);
    set("costo", this._soldi(st.costo));
    set("prezzo", this._moneyV(st.prezzo_medio) === null ? "—" : `${this._fmtMoney(st.prezzo_medio, 3)} ${this._moneyUnit()}`);
    if (d1) this._html(d1, this._donut([
      { label: "AC (lenta)", n: (st.ac || {}).n, value: (st.ac || {}).kwh, color: "var(--txt)" },
      { label: _t("ric_dc"), n: (st.dc || {}).n, value: (st.dc || {}).kwh, color: "var(--muted)" },
    ], _t("ric_h_acdc")));
    if (d2) this._html(d2, this._donut([
      { label: "Casa", n: (st.casa || {}).n, value: (st.casa || {}).kwh, color: "var(--d-casa)" },
      { label: "Pubblica", n: (st.pubblica || {}).n, value: (st.pubblica || {}).kwh, color: "var(--d-pubblica)" },
    ], _t("ric_h_casa")));
  }
  /** grafico potenza wallbox 48 h (apex), sensore da Configura → Wallbox */
  /** il grafico è una card esterna senza alternativa: le stesse cose a parole */
  _wbRiassunto(root) {
    const el = root.querySelector('[data-c="wb-riassunto"]');
    if (!el) return;
    const p = this._kwS(this._st(this._ov("wallbox_power"))), tz = this._tz(), da = Date.now() - 48 * 3600000;
    // solo le ricariche passate dalla wallbox di casa, come il grafico che questo testo sostituisce:
    // non quelle pubbliche, né quelle aggiunte a mano (hanno i km e nessuna potenza misurata)
    const viste = this._tutteRicariche().filter((r) => !/pubbl|manual/i.test(String(r.tipo || ""))
      && !("km" in r && r.potenza_max_kw === undefined)
      && (r.end_ts ? r.end_ts * 1000 : _epoch(_giornoFine(r), r.ora_fine || r.ora_inizio, tz)) > da);
    const kwh = viste.reduce((a, r) => a + (parseFloat(r.kwh ?? r.energia) || 0), 0);
    this._testo(el, `${p === null ? _t("p11_graf_ora_no") : this._tx("p11_graf_ora", { p: `${this._fmt(p, 1)} kW` })} ${viste.length ? this._tx("p11_graf_48", { n: viste.length, kwh: this._fmt(kwh, 1) }) : _t("p11_graf_48_no")}`);
  }

  async _drawWbChart(root) {
    const box = root.querySelector("#wbchart");
    if (!box) return;
    this._wbRiassunto(root);
    const ent = this._ov("wallbox_power");
    const nota = root.querySelector('[data-c="wb-sensore"]');
    if (nota) nota.hidden = !ent;   // senza sensore lo dice già il riquadro del grafico
    if (!ent) {
      this._html(box, `<p class="vuoto">${_t("p11_scegli_sensore")}</p>`);
      return;
    }
    const hasApex = typeof customElements !== "undefined" && !!customElements.get("apexcharts-card");
    if (!hasApex) {
      this._html(box, `<p class="vuoto">${_t("p11_apex")}</p>`);
      return;
    }
    if (this._wbChart && box.contains(this._wbChart)) { this._wbChart.hass = this._hass; return; }
    if (typeof window.loadCardHelpers !== "function") return;
    // il sensore può essere in W o in kW: se è kW moltiplico per 1000 (altrimenti resta invisibile)
    const _stWb = this._hass.states[ent];
    const _unit = ((_stWb && _stWb.attributes && _stWb.attributes.unit_of_measurement) || "").toLowerCase();
    const _isKw = _unit === "kw" || _unit === "kilowatt";
    try {
      const helpers = await window.loadCardHelpers();
      const series = {
        entity: ent,
        name: "Wallbox",
        type: "area",
        color: "#4d8dff",
        stroke_width: 1,
        curve: "smooth",
        fill_raw: "last",
        float_precision: 0,
        group_by: { func: "avg", duration: "2min" },
        show: { legend_value: false },
      };
      if (_isKw) series.transform = "return x * 1000;";
      const card = helpers.createCardElement({
        type: "custom:apexcharts-card",
        graph_span: "48h",
        update_interval: "5min",
        // niente max fisso: così non taglia wallbox diverse
        apex_config: { chart: { height: 150 } },
        yaxis: [{ min: 0, decimals: 0 }],
        series: [series],
        header: { show: true, show_states: true },
      });
      card.hass = this._hass;
      card.style.display = "block";
      box.innerHTML = ""; box._html = undefined;
      box.appendChild(card);
      this._wbChart = card;
    } catch (e) {
      this._html(box, `<p class="vuoto">${_t("graf_no")}</p>`);
    }
  }
  /** grafico a dispersione consumi vs temperatura esterna (apex), con periodo selezionabile */
  async _drawTempChart(root) {
    const box = root.querySelector("#tempchart");
    if (!box) return;
    this._vgOra(root);
    if (!box._vgBound) {
      box._vgBound = true;
      box.addEventListener("click", (ev) => this._vgLeggi(box, ev));
      box.addEventListener("pointermove", (ev) => { if (ev.pointerType === "mouse") this._vgLeggi(box, ev); });
    }
    const sel = root.querySelector('[data-trend="trend"]');
    const mode = sel ? sel.value : "all";
    if (this._vgModo !== mode) { this._vgModo = mode; this._vgScelto = null; }
    const s = this._st(this._sid("viaggi_recenti"));
    const pts = (s && Array.isArray(s.attributes.consumi_temp)) ? s.attributes.consumi_temp : [];
    // periodi: Settimana = ultimi 7 gg · Mese = mese di calendario · Stagione = stagione astronomica ufficiale
    const now = new Date();
    const p2 = (n) => String(n).padStart(2, "0");
    const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    let lim = "0000-01-01";
    if (mode === "week") { const d = new Date(now); d.setDate(d.getDate() - 6); lim = iso(d); }
    else if (mode === "month") lim = `${now.getFullYear()}-${p2(now.getMonth() + 1)}-01`;
    else if (mode === "season") {
      // primavera 21/03 · estate 21/06 · autunno 23/09 · inverno 21/12 (emisfero nord)
      const md = (now.getMonth() + 1) * 100 + now.getDate(), y = now.getFullYear();
      if (md >= 1221) lim = `${y}-12-21`;
      else if (md < 321) lim = `${y - 1}-12-21`;
      else if (md < 621) lim = `${y}-03-21`;
      else if (md < 923) lim = `${y}-06-21`;
      else lim = `${y}-09-23`;
    }
    const vis = pts.filter((p) => (p.d || "0000-01-01") >= lim && isFinite(parseFloat(p.t)) && parseFloat(p.e) > 0)
      .map((p) => ({ d: p.d, t: parseFloat(p.t), e: this._effV(parseFloat(p.e)) }));
    const boxB = root.querySelector("#tempbars");
    if (boxB) this._drawTempBars(boxB, vis);
    const lettura = root.querySelector('[data-vg="lettura"]');
    const dati = root.querySelector('[data-vg="temp-dati"]');
    if (!vis.length) {
      this._vgPunti = [];
      this._html(box, `<p class="vuoto">${_t("vg_temp_vuoto")}</p>`);
      this._testo(lettura, "");
      this._html(dati, "");
      return;
    }
    // assi su numeri tondi; tutto in percentuale, così i testi restano della loro misura a ogni larghezza
    const assi = (vals, n) => {
      const a = Math.min(...vals), b = Math.max(...vals);
      const g = (b - a) / n || 1, p = 10 ** Math.floor(Math.log10(g));
      const passo = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= g);
      const lo = Math.floor(a / passo) * passo;
      const hi = Math.max(Math.ceil(b / passo) * passo, lo + passo);
      const tacche = [];
      for (let v = lo; v <= hi + passo / 1000; v += passo) tacche.push(Math.round(v * 100) / 100);
      return [lo, hi, tacche];
    };
    const [x0, x1, tx] = assi(vis.map((p) => p.t), 6);
    const [y0, y1, ty] = assi(vis.map((p) => p.e), 4);
    const X = (v) => Math.round((v - x0) / (x1 - x0) * 1000) / 10;
    const Y = (v) => Math.round((v - y0) / (y1 - y0) * 1000) / 10;
    const n = vis.length;
    let linee = ty.map((v) => `<line class="vg-filo" x1="0" x2="100" y1="${100 - Y(v)}" y2="${100 - Y(v)}"/>`).join("");
    const sx = vis.reduce((a, p) => a + p.t, 0), sy = vis.reduce((a, p) => a + p.e, 0);
    const den = n * vis.reduce((a, p) => a + p.t * p.t, 0) - sx * sx;
    if (n >= 2 && Math.abs(den) > 1e-9) {
      const m = (n * vis.reduce((a, p) => a + p.t * p.e, 0) - sx * sy) / den, q = (sy - m * sx) / n;
      const a = Math.min(...vis.map((p) => p.t)), b = Math.max(...vis.map((p) => p.t));
      linee += `<line class="vg-tendenza" x1="${X(a)}" y1="${100 - Y(m * a + q)}" x2="${X(b)}" y2="${100 - Y(m * b + q)}"/>`;
    }
    const fasce = this._vgFasce(vis).map((f) => ({ ...f, a: Math.max(x0, f.a), b: Math.min(x1, f.b) })).filter((f) => f.b > f.a);
    linee += fasce.map((f) => `<line class="vg-media" x1="${X(f.a) + .4}" x2="${X(f.b) - .4}" y1="${100 - Y(f.v)}" y2="${100 - Y(f.v)}"/>`).join("");
    this._vgPunti = vis.map((p) => ({ ...p, x: X(p.t), y: Y(p.e) }));
    const sommario = this._tx("vg_scatter_sommario", { n, fasce: fasce.map((f) => `${f.l} ${this._fmt(f.v, 1)}`).join(", "), u: this._effUnit() });
    this._html(box, `<div class="vg-scatter"><div class="vg-y" aria-hidden="true">${ty.map((v) => `<span style="bottom:${Y(v)}%">${this._fmt(v, v % 1 ? 1 : 0)}</span>`).join("")}</div>
      <div class="vg-area" role="img" aria-label="${_esc(sommario)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${linee}</svg>${this._vgPunti.map((p) => `<i style="left:${p.x}%;bottom:${p.y}%"></i>`).join("")}</div>
      <div class="vg-x" aria-hidden="true">${tx.map((v) => `<span style="left:${X(v)}%">${this._fmt(v, 0)}°</span>`).join("")}</div></div>
      <p class="vg-unita">${_t("vg_assi").replace("{u}", this._effUnit())}</p>
      <p class="vg-leg"><span><i class="vg-segno punto"></i>${_t("vg_un_viaggio")}</span><span><i class="vg-segno media"></i>${_t("vg_media_fascia")}</span><span><i class="vg-segno tendenza"></i>${_t("vg_tendenza")}</span></p>`);
    // chi ha scelto un punto continua a leggerlo anche quando arrivano dati nuovi
    const c = this._vgScelto;
    const scelto = c ? this._vgPunti.findIndex((p) => p.d === c.d && p.t === c.t && p.e === c.e) : -1;
    if (scelto >= 0) box.querySelectorAll(".vg-area i").forEach((el, k) => el.classList.toggle("scelto", k === scelto));
    this._testo(lettura, scelto >= 0 ? this._vgPunto(this._vgPunti[scelto]) : _t("vg_tocca"));
    this._html(dati, `<details class="apri" data-tk="vg-temp"><summary>${_t("vg_in_tabella")}</summary><div class="scorri"><table class="vg-mini"><thead><tr><th>${_t("vg_giorno")}</th><th class="dx">°C</th><th class="dx">${this._effUnit()}</th></tr></thead>
      <tbody>${vis.slice().sort((a, b) => String(b.d).localeCompare(String(a.d))).slice(0, 100).map((p) => `<tr><th scope="row">${_esc(this._vgData(p.d, true))}</th><td class="dx">${this._fmt(p.t, 1)}</td><td class="dx">${this._fmt(p.e, 1)}</td></tr>`).join("")}</tbody></table></div>
      ${vis.length > 100 ? `<p class="nota">${this._tx("vg_ultimi_n", { n: 100, tot: vis.length })}</p>` : ""}</details>`);
  }
  /** fasce di temperatura con la media (pesata sul numero di viaggi) */
  _vgFasce(vis) {
    return [[-99, 10, "<10\xa0°C"], [10, 18, "10–18\xa0°C"], [18, 26, "18–26\xa0°C"], [26, 99, "≥26\xa0°C"]].map(([a, b, l]) => {
      const v = vis.filter((p) => p.t >= a && p.t < b);
      return { a, b, l, n: v.length, v: v.length ? v.reduce((x, p) => x + p.e, 0) / v.length : 0 };
    }).filter((f) => f.n);
  }
  /** il punto più vicino al tocco, scritto sotto il grafico */
  _vgLeggi(box, ev) {
    const area = box.querySelector(".vg-area");
    if (!area || !this._vgPunti || !this._vgPunti.length || !area.getBoundingClientRect) return;
    const r = area.getBoundingClientRect();
    const mx = ev.clientX - r.left, my = r.bottom - ev.clientY;
    const dist = (p) => Math.hypot(p.x / 100 * r.width - mx, p.y / 100 * r.height - my);
    let i = 0;
    this._vgPunti.forEach((p, k) => { if (dist(p) < dist(this._vgPunti[i])) i = k; });
    area.querySelectorAll("i").forEach((el, k) => el.classList.toggle("scelto", k === i));
    const p = this._vgPunti[i];
    this._vgScelto = { d: p.d, t: p.t, e: p.e };
    this._testo(this.shadowRoot.querySelector('[data-vg="lettura"]'), this._vgPunto(p));
  }
  _vgPunto(p) { return `${this._vgData(p.d, true)} · ${this._fmt(p.t, 1)} °C · ${this._fmt(p.e, 1)} ${this._effUnit()}`; }
  /** consumo attuale e viaggi migliore/peggiore, con unità scelta e contesto */
  _vgOra(root) {
    const q = (k) => root.querySelector(`[data-vg="${k}"]`);
    const ora = parseFloat(this._field("kwh_100"));
    this._testo(q("consumo"), ora > 0 ? `${this._fmtEff(ora, 1)} ${this._effUnit()}` : "—");
    const s = this._st(this._sid("viaggio_top_stop_del_mese"));
    for (const k of ["migliore", "peggiore"]) {
      const o = (s && s.attributes[k]) || {};
      const vero = parseFloat(o.kwh_per_100km) > 0;
      this._testo(q("u-" + k), vero ? this._effUnit() : "");
      this._testo(q("meta-" + k), vero && o.data ? [`${this._vgData(o.data, true)}${o.ora_inizio ? " " + o.ora_inizio : ""}`, parseFloat(o.km) > 0 ? this._kmTesto(parseFloat(o.km)) : ""].filter(Boolean).join(" · ") : "");
    }
  }

  /** Barre per fasce di temperatura: media kWh/100km in ogni fascia. */
  _drawTempBars(box, vis) {
    if (!box) return;
    const rows = this._vgFasce(vis || []).map((f) => ({ l: f.l, v: f.v, n: f.n }));
    this._svgBars(box, rows, this._effUnit(), _t("vg_h_fasce_s"));
  }
  /** barre orizzontali in tabella: ogni valore si legge, a ogni larghezza e senza puntatore */
  _svgBars(box, rows, unita, titolo) {
    if (!box) return;
    if (!rows || !rows.length) { this._html(box, `<p class="vuoto">${_t("vg_nessun_dato")}</p>`); return; }
    const max = Math.max(...rows.map((r) => Math.abs(r.v))) || 1;
    this._html(box, `<div class="scorri"><table class="vg-barre"><caption class="sr">${_esc(titolo || "")}</caption><tbody>${rows.map((r) =>
      `<tr><th scope="row">${_esc(r.l)}${r.n !== undefined ? `<small class="vg-s">${r.n} ${_pl(r.n, "viaggi")}</small>` : ""}</th><td class="vg-b" aria-hidden="true"><i style="width:${Math.round(Math.abs(r.v) / max * 100)}%${r.color ? `;background:${r.color}` : ""}"></i></td><td class="dx">${this._fmt(r.v, r.dec !== undefined ? r.dec : 1)} ${unita}</td></tr>`).join("")}</tbody></table></div>`);
  }

  _drawTrendMese(root) {
    const box = root.querySelector('[data-c="trend_mese"]');
    if (!box) return;
    const s = this._st(this._sid("storico_giornaliero"));
    const days = (s && Array.isArray(s.attributes.days)) ? s.attributes.days : [];
    if (!days.length) { this._html(box, `<p class="vuoto">${_t("vg_nessun_storico")}</p>`); return; }
    const byM = {};
    days.forEach((d) => {
      const m = String(d.data || "").slice(0, 7);
      if (!m) return;
      const e = parseFloat(d.kwh_per_100km);
      if (isNaN(e) || e <= 0) return;
      (byM[m] = byM[m] || []).push(e);
    });
    const rows = Object.keys(byM).sort().slice(-12).map((m) => {
      const arr = byM[m];
      return { l: this._vgMeseBreve(m.slice(0, 4), m.slice(5)), v: this._effV(arr.reduce((a, b) => a + b, 0) / arr.length) };
    });
    this._svgBars(box, rows, this._effUnit(), _t("h3_trend_mensile_kwh_100km"));
  }
  // "set 26" si leggeva come il 26 settembre: l'anno è intero, nel formato della lingua
  _vgMeseBreve(y, m) {
    const t = Date.UTC(+y, parseInt(m, 10) - 1, 1);
    return /^\d{4}$/.test(y) && !isNaN(t) ? _dtf(_loc(), { month: "short", year: "numeric", timeZone: "UTC" }).format(t) : `${m} ${y}`;
  }

  _drawEffZona(root) {
    const box = root.querySelector('[data-c="eff_zona"]');
    if (!box) return;
    const s = this._st(this._sid("viaggi_recenti"));
    const trips = (s && Array.isArray(s.attributes.trips)) ? s.attributes.trips : [];
    if (!trips.length) { this._html(box, `<p class="vuoto">${_t("vg_nessun_viaggio")}</p>`); return; }
    const byZ = {};
    trips.forEach((t) => {
      const z = t.zona_arrivo ? this._vgZona(t.zona_arrivo) : _ui("Sconosciuto");
      const e = parseFloat(t.kwh_per_100km);
      const km = parseFloat(t.km) || 0;
      if (isNaN(e) || e <= 0 || km < 1) return;
      (byZ[z] = byZ[z] || { tot: 0, km: 0, n: 0 });
      byZ[z].tot += e * km;   // somma pesata: e × km
      byZ[z].km += km;
      byZ[z].n += 1;
    });
    // media pesata per km: sum(e×km) / sum(km) = kWh/100km medio reale
    const rows = Object.keys(byZ)
      .map((z) => ({ l: z, v: byZ[z].km > 0 ? this._effV(byZ[z].tot / byZ[z].km) : 0, n: byZ[z].n }))
      .filter((r) => r.v > 0)
      .sort((a, b) => a.v - b.v);
    this._svgBars(box, rows, this._effUnit(), _t("h3_efficienza_per_zona", "Consumo per zona"));
  }

  /** a che ora parti: una colonna per ora, sull'asse delle 24 ore comune al pannello */
  _drawOrari(root) {
    const box = root.querySelector('[data-c="orari"]');
    if (!box) return;
    if (!box._vgRo && typeof window !== "undefined" && window.ResizeObserver) {
      box._vgRo = new window.ResizeObserver(() => {
        const w = Math.round(box.clientWidth || 0);
        if (w && w !== this._vgW) this._drawOrari(this.shadowRoot);
      });
      box._vgRo.observe(box);
    }
    const ore = new Array(24).fill(0);
    this._vgViaggi().righe.forEach((t) => {
      const h = parseInt(String(t.ora_inizio || "").split(":")[0], 10);
      if (h >= 0 && h < 24) ore[h]++;
    });
    const max = Math.max(...ore);
    if (!max) { this._html(box, `<p class="vuoto">${_t("vg_nessun_viaggio")}</p>`); return; }
    const W = Math.round(box.clientWidth || 560), H = 96, alto = 18;
    this._vgW = W;
    const tz = this._tz(), t0 = _epoch(this._dayKey(), "00:00", tz);
    const hh = (h) => `${String(h).padStart(2, "0")}:00`;
    const prime = ore.map((n, h) => [n, h]).filter((x) => x[0]).sort((a, b) => b[0] - a[0]);
    const sommario = this._tx("vg_orari_sommario", { testo: prime.slice(0, 3).map(([n, h]) => `${hh(h)} (${n})`).join(", ") });
    const barre = ore.map((n, h) => (n ? `<rect class="vg-ora-b" x="${(W * h / 24 + 1).toFixed(1)}" y="${(alto + H - n / max * H).toFixed(1)}" width="${Math.max(1, W / 24 - 2).toFixed(1)}" height="${(n / max * H).toFixed(1)}"/>` : "")).join("");
    const cima = prime[0][1];
    const xc = Math.max(12, Math.min(W - 12, W * (cima + .5) / 24));
    this._html(box, `<div class="tracciato"><svg width="${W}" height="${alto + H + 20}" viewBox="0 0 ${W} ${alto + H + 20}" role="img" aria-label="${_esc(sommario)}">${_svgAsse(t0, t0 + 86400000, W, alto, alto + H, tz, _loc(), true)}${barre}<text class="tr-nome" x="${xc.toFixed(1)}" y="12" text-anchor="middle">${max}</text></svg></div>
      <details class="apri" data-tk="vg-orari"><summary>${_t("vg_in_tabella")}</summary><div class="scorri"><table class="vg-mini"><thead><tr><th>${_t("vg_ora_partenza")}</th><th class="dx">${_t("vg_t_viaggi")}</th></tr></thead>
      <tbody>${ore.map((n, h) => (n ? `<tr><th scope="row">${hh(h)}</th><td class="dx">${n}</td></tr>` : "")).join("")}</tbody></table></div></details>`);
  }

/** trova un sensore dell'integrazione per prefisso (il nome carburante è configurabile) */
  _sensorByPrefix(prefix) {
    // le chiavi storiche finiscono con "_vs <carburante>": il registro usa il nome vero
    const rid = this._regId("sensor", String(prefix).replace(/_vs$/, ""));
    if (rid && this._hass.states[rid]) return this._hass.states[rid];
    const base = this._eid("sensor", prefix);
    let trovato = null;
    for (const id of Object.keys(this._hass.states)) {
      if (id !== base && !id.startsWith(base)) continue;
      const s = this._hass.states[id];
      // tra omonimi (orfani di una entry cancellata, "_2") vince quello vivo
      if (s && s.state !== "unavailable" && s.state !== "unknown") return s;
      if (!trovato) trovato = s;
    }
    return trovato;
  }
  /** attributi del confronto termica/elettrica (gli stessi di Risparmi); null se spento */
  _confronto() {
    const s = this._sensorByPrefix("risparmio_totale_vs");
    return s && s.attributes && s.attributes.termica ? s.attributes : null;
  }
  /** tagliandi dell'auto termica: quelli del confronto; senza, la stima di 450 € a intervallo */
  _teoTagliandi() {
    const a = this._confronto();
    if (a) return typeof a.tagliandi_teoria === "number" ? { tot: a.tagliandi_teoria, n: a.tagliandi_n } : null;
    const km = this._num(this._sid("chilometraggio"), this._ov("odometer"), this._car("sensor", "odometer"));
    if (km === null) return null;
    const st = this._st(this._sid("tagliandi"));
    const n = Math.floor(km / ((st && this._attrAny(st, ["intervallo_km"])) || 15000));
    return { tot: n * 450, n };
  }
  /** valore di un sensore risparmio vs carburante. Il nome del carburante è
   *  configurabile ("Risparmio Totale vs Benzina"), quindi si cerca per prefisso:
   *  puntando a "_diesel" fisso, chi non usa il diesel vedeva solo "-".
   *  Se lo stato non è numerico (sensore unavailable) si usa l'attributo omonimo. */
  _rispNum(periodo) {
    const num = (x) => { const v = parseFloat(String(x).replace(",", ".")); return isNaN(v) ? null : v; };
    for (const s of [this._sensorByPrefix(`risparmio_${periodo}_vs`), this._sensorByPrefix("risparmio_totale_vs")]) {
      if (!s) continue;
      const v = num(s.state) ?? num(this._attrAny(s, [periodo]));
      if (v !== null) return v;
    }
    return null;
  }
  /** vista Risparmi: confronto termica vs elettrica + barre */
  _drawLearn(root) {
    const s = this._st(this._sid("uso_tipico"));
    const a = s && s.attributes ? s.attributes : {};
    const sh = this._st(this._sid("shadow_accordo"));
    const sa = sh && sh.attributes ? sh.attributes : {};
    const set = (k, v) => root.querySelectorAll(`[data-l="${k}"]`).forEach((el) => { this._testo(el, v); });
    const pct = (k, v) => root.querySelectorAll(`[data-l="${k}"]`).forEach((el) => { el.style.width = Math.max(0, Math.min(100, Number(v) || 0)) + "%"; });
    const src = String(a.fonte || "reserve");
    const camp = Number(a.campioni || 0);
    const attivo = a.notifica_attiva === true;
    const kwh = Number(a.kwh_mancanti || 0);
    let stKey = "pronto";
    if (!attivo) stKey = "disattivo";
    else if (camp < 3) stKey = "in_apprendimento";
    else if (kwh > 1) stKey = "da_caricare";
    set("status", s ? _t("lrn_st_" + stKey, stKey) : _t("ric_nessuna_partenza"));
    set("samples", s ? (camp < 3 ? camp + "/3" : String(camp)) : "—");
    pct("learnbar", camp / 3 * 100);
    const ris = Number(this._cfg.reserve_km ?? 50);
    set("reserve", `${_t("lrn_reserve")}: ${this._disp().dist === "mi" ? this._fmtDist(ris, 0) : String(ris)} ${this._distUnit()}`);
    const week = Array.isArray(a.settimana) ? a.settimana : [];
    const GIORNI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
    const tb = root.querySelector('[data-l="week"]');
    if (tb) this._html(tb, week.map((w) => {
      const wd = Number(w.weekday || 0);
      const h = Number(w.departure_hour || 0);
      const tot = Math.round(h * 60) % 1440;   // un solo arrotondamento: mai "07:60"
      const hh = String(Math.floor(tot / 60)).padStart(2, "0") + ":" + String(tot % 60).padStart(2, "0");
      const sTxt = String(w.source || (Number(w.samples || 0) >= 3 ? "learned" : "reserve"));
      return `<tr><th scope="row">${_esc(GIORNI[wd] || wd)}</th><td>${this._fmtDist(w.km_p80 || w.km_median || 0, 0)} ${this._distUnit()}</td><td>${h ? hh : "—"}</td><td>${Number(w.samples || 0)}</td><td><span class="badge">${_esc(_t("lrn_src_" + sTxt, sTxt))}</span></td></tr>`;
    }).join("") || `<tr><td colspan="5" style="color:var(--muted)">${_t("lrn_nessun_dato", "Nessun dato")}</td></tr>`);
    set("next", a.partenza_prevista ? this._quando(this._ricMs(a.partenza_prevista)) : "—");
    // su che cosa è calcolata la carica necessaria (non la partenza): senza partenza prevista non si dice
    const fonte = root.querySelector('[data-c="ric-fonte"]');
    if (fonte) {
      const si = !!a.partenza_prevista, km = parseFloat(s && s.state);
      let frase = `${_t("lrn_source", "Basata su")}: ${_t("lrn_src_" + src, src)}`;
      if (src === "reserve" && km > 0) {
        // il calcolo guarda il giorno della partenza: "i tuoi viaggi sono più corti" solo se quel giorno lo conosciamo davvero
        const giorno = si ? (new Date(_giornoDi(this._ricMs(a.partenza_prevista), this._tz()) + "T12:00:00Z").getUTCDay() + 6) % 7 : -1;
        const w = week.find((x) => Number(x.weekday) === giorno);
        const corti = camp >= 3 && w && Number(w.km_p80) > 0 && Number(w.km_p80) <= km;
        frase = this._tx(corti ? "p12_riserva_corti" : "p12_riserva", { km: this._kmTesto(km) });
      }
      this._testo(fonte, si ? frase : "");
      fonte.hidden = !si;
    }
    // senza la percentuale della batteria i kWh mancanti sarebbero contati da zero
    set("missing", s && typeof this._field("batt") === "number" ? this._fmt(kwh, 1) + " kWh" : "—");
    set("target", s ? this._fmt(a.target_soc || 0, 0) + "%" : "—");
    // la barra è la carica di adesso; la tacca (in _drawPartenze) quella che serve
    pct("socbar", this._field("batt") || 0);
    set("last_evening", a.ultimo_avviso ? this._ricQuando(a.ultimo_avviso) : _t("ric_mai"));
    set("last_now", a.ultimo_carica_ora ? this._ricQuando(a.ultimo_carica_ora) : _t("ric_mai"));
    const plug = a.spina;
    set("plug", _t("lrn_plug_" + (plug === true ? "true" : plug === false ? "false" : "null"), String(plug)));
    const acc = Number(sh && sh.state !== "unavailable" && sh.state !== "unknown" ? parseFloat(String(sh.state).replace(",", ".")) : 0);
    set("shadow", Number(sa.giorni || 0) ? this._tx("ric_shadow", { pct: this._fmt(acc, 0), giorni: `${Number(sa.giorni || 0)} ${_pl(Number(sa.giorni || 0), "giorni")}`, quarti: Number(sa.quarti || 0) }) : "—");
    pct("shadowbar", acc);
    set("tile", _t("lrn_st_" + stKey, stKey));
    const casella = root.querySelector(".p1-pronto");
    if (casella) {
      casella.classList.toggle("si", !!s && stKey === "pronto");
      casella.classList.toggle("no", !!s && stKey === "da_caricare");
      const serve = Number(a.target_soc || 0), riga = casella.querySelector('[data-c="p1-serve"]');
      if (riga) riga.hidden = !(s && serve > 0 && ["pronto", "da_caricare"].includes(stKey) && typeof this._field("batt") === "number");
      const segno = casella.querySelector('[data-c="p1-serve-tacca"]');
      if (segno) segno.style.left = `${Math.min(100, serve)}%`;
      this._html(casella.querySelector('[data-c="p1-segno"]'), _ico(s && stKey === "pronto" ? "spunta" : stKey === "da_caricare" ? "ricarica" : "orologio", 34));
    }
    set("tile2", a.partenza_prevista ? _t("lrn_next", "Prossima partenza") + ": " + String(a.partenza_prevista).slice(5, 16).replace("T", " ") : "");
  }

  _drawSavings(root) {
    const s = this._sensorByPrefix("risparmio_totale_vs");
    const c = s && s.attributes ? s.attributes : null;
    const a = c && c.termica && c.elettrica ? c : null;
    this._costiRisparmi(root, a);
    const set = (k, testo) => root.querySelectorAll(`[data-sv="${k}"]`).forEach((el) => { this._testo(el, testo); });
    const num = (v) => v === null || v === undefined || isNaN(v) ? null : Number(v);
    const money = (k, v) => set(k, num(v) === null ? "—" : this._soldi(num(v)));
    if (!a) {
      ["t_carb", "e_ric", "d_carb", "e_pre", "d_pre", "pre_kwh", "t_tag", "e_tag", "d_tag",
        "t_bollo", "e_bollo", "d_bollo", "t_tot", "e_tot", "d_tot", "tot_carb", "fv_eur", "km", "prezzo", "i_diff"].forEach((k) => set(k, "—"));
      set("nota_pre", ""); set("warn_sempre", "");
      return;
    }
    const t = a.termica, e = a.elettrica, di = a.da_installazione;
    money("t_carb", t.carburante); money("e_ric", e.ricariche);
    money("e_pre", e.ricariche_pre);
    // l'auto termica non ha questa voce: la differenza è tutta a carico dell'elettrica, e la colonna torna col totale
    money("d_pre", num(e.ricariche_pre) === null ? null : 0 - e.ricariche_pre);
    set("pre_kwh", this._fmt(a.pre_kwh || 0, 1));
    money("d_carb", (t.carburante || 0) - (e.ricariche || 0));
    money("t_tag", t.tagliandi); money("e_tag", e.tagliandi);
    money("d_tag", (t.tagliandi || 0) - (e.tagliandi || 0));
    money("t_bollo", t.bollo); money("e_bollo", e.bollo);
    money("d_bollo", (t.bollo || 0) - (e.bollo || 0));
    // la riga TOTALE somma tutte le voci; il "Totale" per periodo resta sul solo carburante
    money("t_tot", t.totale); money("e_tot", e.totale); money("d_tot", a.differenza); money("tot_carb", a.totale);
    money("fv_eur", a.fv_eur);
    // le ricariche dichiarate pesano solo sul Totale: senza dirlo, "Anno" maggiore del Totale pare un errore
    set("nota_pre", a.pre_eur > 0 ? _t("note_tot_pre").replace("{v}", this._soldi(a.pre_eur)) : "");
    // confronto "da installazione" (solo dati reali)
    money("i_diff", di ? di.differenza : null);
    const km = num(a.install_odometer === 0 && di ? di.km : a.km_totali);
    const distanza = km === null ? "—" : this._kmTesto(km);
    set("km", distanza);
    root.querySelectorAll('[data-costi="inst"]').forEach((el) => {
      this._testo(el, di ? this._tx("costi_inst_nota", { km: this._kmTesto(Number(di.km) || 0), data: this._d(a.install_date),
        t: this._soldi(Number(di.termica) || 0), e: this._soldi(Number(di.elettrica) || 0) }) : "");
    });
    root.querySelectorAll('[data-costi="dist"]').forEach((el) => { this._testo(el, this._tx("costi_dist_nota", { km: distanza })); });
    // avviso: senza i valori dichiarati il confronto "da sempre" è gonfiato
    const senzaDichiarati = !a.pre_eur || a.pre_eur <= 0;
    const autoGiaPercorsa = !!(a.install_odometer && a.install_odometer > 0);
    set("warn_sempre", senzaDichiarati && autoGiaPercorsa
      ? _ui("Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.")
      : "");
    set("prezzo", num(a.prezzo_termico) === null ? "—" : `${this._soldi(num(a.prezzo_termico))}/l`);
  }

  /** p7: il risparmio in un numero e due barre impilate sulla stessa scala; a = null se il confronto è spento */
  _costiRisparmi(root, a) {
    const mostra = (k, si) => root.querySelectorAll(`[data-costi="${k}"]`).forEach((el) => { el.hidden = !si; });
    mostra("con", !!a);
    const co2 = this._field("co2");
    mostra("co2", !!co2 && !isNaN(parseFloat(co2.state)));
    const attr = (co2 && co2.attributes) || {};
    for (const [k, val] of [["tot", co2 && co2.state], ["quest_anno", attr.quest_anno], ["emesso_termica", attr.emesso_termica], ["emesso_rete", attr.emesso_rete]]) {
      const v = parseFloat(val);
      root.querySelectorAll(`[data-costi="co2-${k}"]`).forEach((el) => { this._testo(el, isNaN(v) ? "—" : `${this._fmt(v, 1)} kg`); });
    }
    const fv = Math.max(Number(a && a.fv_kwh) || 0, this._field("fv_tot") || 0);
    mostra("fv", fv > 0 || this._cfg.wallbox !== false);
    mostra("fv-si", fv > 0);
    mostra("fv-no", !(fv > 0));
    const box = root.querySelector('[data-c="bar-risp"]');
    if (!box) return;
    if (!a) { this._html(box, `<p class="vuoto">${_esc(_t("costi_confronto_off"))}</p>`); return; }
    const t = a.termica, e = a.elettrica, di = a.da_installazione;
    const n = (v) => Number(v) || 0;
    const diff = n(a.differenza);
    const km = n(a.install_odometer === 0 && di ? di.km : a.km_totali);
    const voci = [["costi_v_carb", n(t.carburante) + n(e.ricariche) + n(e.ricariche_pre)],
      ["costi_v_tag", n(t.tagliandi) + n(e.tagliandi)], ["costi_v_bollo", n(t.bollo) + n(e.bollo)]]
      .filter(([, v]) => v).map(([k]) => _t(k));
    const max = Math.max(n(t.totale), n(e.totale)) || 1;
    // la barra più corta si completa col tratto mancante: è la differenza
    const barra = (nome, totale, parti) => {
      const salto = max - n(totale);
      return `<div class="costi-riga-barra"><span>${_esc(nome)}</span><b>${_esc(this._soldi(n(totale)))}</b></div>
        <div class="costi-barra" aria-hidden="true">${parti.filter(([, v]) => n(v) > 0).map(([cls, v]) => `<i class="costi-s ${cls}" style="flex:${n(v)} 1 0%"></i>`).join("")}${salto > 0
          ? `<span class="costi-salto${diff < 0 ? " su" : ""}" style="flex:${salto} 1 0%">${salto / max > 0.3 ? _esc(this._tx(diff < 0 ? "costi_di_piu" : "costi_di_meno", { v: this._soldi(salto) })) : ""}</span>` : ""}</div>`;
    };
    this._html(box, `<p class="enorme costi-num">${_esc(this._soldi(Math.abs(diff)))}</p>
      <p class="costi-frase">${_esc(_t(diff < 0 ? "costi_in_piu" : "costi_risparmiati"))}</p>
      ${voci.length ? `<p class="nota">${_esc(this._tx(km >= 1 ? "costi_perimetro" : "costi_perimetro_zero", { km: this._kmTesto(km), voci: new Intl.ListFormat(_loc(), { type: "conjunction" }).format(voci) }))}</p>` : ""}
      ${barra(_t("costi_termica"), t.totale, [["costi-en", t.carburante], ["costi-tag", t.tagliandi], ["costi-bol", t.bollo]])}
      ${barra(_t("costi_elettrica"), e.totale, [["costi-en", e.ricariche], ["costi-pre", e.ricariche_pre], ["costi-tag", e.tagliandi], ["costi-bol", e.bollo]])}`);
  }
  /** la parola per lo stato dichiarato dalla wallbox */
  _wbParola(st) {
    const parole = { available: _t("st_available", "Pronta"), charging: _t("st_charging", "In carica"), preparing: _t("st_preparing", "Preparazione"),
      suspended: _t("st_suspended", "Pausa"), finishing: _t("st_finishing", "Completamento"), faulted: _t("st_faulted", "Errore"), idle: _t("st_idle", "Inattiva"),
      connected: _t("st_connected", "Connesso"), disconnected: _t("st_disconnected", "Disconnesso"), completed: _t("st_completed", "Completa"),
      error: _t("st_error", "Errore"), need_auth: _t("st_need_auth", "Connesso, attesa"), paused: _t("st_paused", "Pausa"), locked: _t("st_locked", "Bloccata") };
    return parole[st.state] || st.state;
  }
  /** la wallbox adesso, letta allo stesso modo in Panoramica e nella sua pagina: {muta, testo} */
  _wbLettura() {
    // testo: la riga della Panoramica; parola: il titolo di stato della pagina Wallbox, dove i kW hanno il loro posto
    const dato = (testo, parola = testo) => ({ muta: false, testo, parola });
    const st = this._st(this._ov("wallbox_state"), "sensor.wallbox_charger_state");
    // lo 0 del sensore dell'integrazione c'è anche senza una wallbox che risponde: conta solo se eroga
    const p = this._kwS(this._st(this._ov("wallbox_power"), "sensor.wallbox_instant_power"));
    const nostro = this._kwS(this._st(this._sid("wallbox_potenza")));
    // la potenza di carica dell'auto vale solo se di una wallbox non arriva nessun numero: fuori casa non è lei
    const fuori = this._posizione() === "fuori";
    const auto = p === null && nostro === null && !fuori ? this._kwS(this._st(this._car("sensor", "battery_charger_power"))) : null;
    const kw = p > 0 ? p : nostro > 0 ? nostro : auto > 0 ? auto : 0;
    if (kw) return dato(`${this._fmt(kw, 1)} kW`, _t("st_charging", "In carica"));
    if (st) return dato(this._wbParola(st));
    const muta = { muta: true, testo: _t("p1_wb_muta"), parola: "—" };
    // il sensore di stato c'è ma non ha un valore: la wallbox non sta rispondendo, anche se la potenza dice 0
    if ([this._ov("wallbox_state"), "sensor.wallbox_charger_state"].some((id) => id && this._hass.states[id])) return muta;
    const nostroB = this._st(this._sid("wallbox")), inCarica = this._car("binary_sensor", "charging");
    // l'auto in carica altrove non dice niente della wallbox di casa
    const b = this._st(this._sid("wallbox"), `binary_sensor.wallbox_${this._cfg.car}`, this._car("binary_sensor", "wallbox"), fuori ? null : inCarica);
    const v = b ? this._slug(b.state) : "";
    // "off" vuol dire che non eroga, non che il cavo è staccato
    if (v === "on" || v === "charging" || v === "in_carica") return dato(_t("wb_attiva", "Wallbox attiva"));
    if (p !== null || auto !== null || (b && b !== nostroB) || (fuori && this._st(inCarica))) return dato(_t("st_idle", "Inattiva"));
    return muta;
  }
  _wb_state_txt() {
    // profilo senza wallbox: il ripiego sull'auto in carica diceva "Wallbox attiva"
    return this._cfg.wallbox === false ? "—" : this._wbLettura().testo;
  }
  _last7() {
    const cands = [this._sid("storico_giornaliero"), this._sid("trip_history"), this._leg("sensor.megane_trip_history")];
    let arr = this._list(...cands);
    if (!arr.length) {
      for (const id of cands) {
        const s = this._hass.states[id];
        const vals = s && s.attributes ? Object.values(s.attributes).filter((v) => v && typeof v === "object") : [];
        if (vals.length) { arr = vals; break; }
      }
    }
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const key = this._daysAgo(i);
      const row = arr.find((r) => String(r.data || r.giorno || r.date || r.name || "").startsWith(key));
      const km = row ? parseFloat(row.km ?? row.km_percorsi ?? row.chilometri ?? 0) || 0 : 0;
      const kwh = row ? parseFloat(row.kwh ?? row.kwh_consumati ?? 0) || 0 : 0;
      const eff = row ? parseFloat(row.kwh_per_100km ?? row.efficienza ?? row.eff ?? 0) || 0 : 0;
      const pct = row ? parseFloat(row.pct ?? row.batteria_pct ?? 0) || 0 : 0;
      out.push({ label: new Date(key + "T12:00:00Z").toLocaleDateString(_loc(), { weekday: "short", timeZone: "UTC" }), km, kwh, eff, pct });
    }
    return out;
  }
  _rowsOf(state, keys) {
    const list = this._list(state ? state.entity_id : "");
    return list;
  }
  // ------------------------------------------------------------- p3: statistiche
  /** ultimi 30 giorni: distanza ed energia usata, una colonna al giorno */
  _vg30(root) {
    const box = root.querySelector('[data-vg="g30"]');
    if (!box) return;
    const st = this._st(this._sid("storico_giornaliero"));
    const per = {};
    (st && Array.isArray(st.attributes.days) ? st.attributes.days : []).forEach((d) => {
      if (/^\d{4}-\d{2}-\d{2}/.test(String(d.data))) per[String(d.data).slice(0, 10)] = d;
    });
    const primo = Object.keys(per).sort()[0];
    const base = Date.parse(this._dayKey() + "T12:00:00Z");
    const giorni = [];
    for (let i = 29; i >= 0; i--) {
      const k = new Date(base - i * 86400000).toISOString().slice(0, 10);
      if (!primo || k < primo) continue;
      giorni.push({ k, km: parseFloat(per[k]?.km) || 0, kwh: parseFloat(per[k]?.kwh) || 0 });
    }
    if (!giorni.length) { this._html(box, `<p class="vuoto">${_t("vg_30_vuoto")}</p>`); return; }
    const tot = (k) => giorni.reduce((a, g) => a + g[k], 0);
    const giornoBreve = (k) => _dtf(_loc(), { timeZone: "UTC", day: "numeric", month: "short" }).format(Date.parse(k + "T12:00:00Z"));
    const colonne = (k, nome, testo, classe) => {
      const max = Math.max(...giorni.map((g) => g[k]));
      const im = giorni.findIndex((g) => g[k] === max);
      const sommario = this._tx("vg_graf_sommario", { nome, tot: testo(tot(k)), max: testo(max), giorno: giornoBreve(giorni[im].k) });
      return `<h3>${nome}</h3><div class="vg-col ${classe}" role="img" aria-label="${_esc(sommario)}">${giorni.map((g, i) =>
        `<span>${i === im && max > 0 ? `<b class="${i > giorni.length - 5 ? "dx" : i < 4 ? "sx" : ""}">${_esc(testo(max))}</b>` : ""}<i style="height:${max > 0 ? Math.round(g[k] / max * 1000) / 10 : 0}%"></i></span>`).join("")}</div>`;
    };
    // le date sotto le colonne: ogni lunedì, e "oggi" a destra
    const asse = giorni.map((g, i) => {
      const lunedi = new Date(g.k + "T12:00:00Z").getUTCDay() === 1;
      if (i === giorni.length - 1) return `<span class="fine">${_t("vg_oggi")}</span>`;
      return `<span>${lunedi && i < giorni.length - 4 ? _esc(giornoBreve(g.k)) : ""}</span>`;
    }).join("");
    const km = tot("km"), kwh = tot("kwh");
    const kmT = (v) => this._kmTesto(v), kwhT = (v) => `${this._fmt(v, 1)} kWh`;
    this._html(box, `<p class="vg-grande"><b>${_esc(kmT(km))}</b> <span>${_esc([this._tx("vg_usati_kwh", { kwh: this._fmt(kwh, 1) }), km > 0 ? `${this._fmtEff(kwh / km * 100, 1)} ${this._effUnit()}` : ""].filter(Boolean).join(" · "))}</span></p>
      ${colonne("km", _t("vg_km_giorno"), kmT, "")}${colonne("kwh", _t("vg_kwh_giorno"), kwhT, "basso")}
      <div class="vg-asse" aria-hidden="true">${asse}</div>
      <details class="apri" data-tk="vg30"><summary>${_t("vg_in_tabella")}</summary>
        <div class="scorri"><table class="vg-mini"><thead><tr><th>${_t("vg_giorno")}</th><th class="dx">${_t("vg_distanza")}</th><th class="dx">${_t("vg_energia")}</th></tr></thead>
        <tbody>${giorni.slice().reverse().map((g) => `<tr><th scope="row">${_esc(this._vgData(g.k, true))}</th><td class="dx">${_esc(kmT(g.km))}</td><td class="dx">${_esc(kwhT(g.kwh))}</td></tr>`).join("")}</tbody></table></div></details>`);
  }
  /** fonti di ricarica: barra in proporzione e, nella tabella per periodo, solo le colonne con dati */
  _vgFonti(root) {
    const righe = this._list(this._sid("percorrenza"));
    let altre = false;
    for (const col of ["fv", "batteria", "pubblica", "casa"]) {
      // la rete di casa da sola ripeterebbe "caricata": serve quando c'è almeno un'altra fonte
      const usata = col === "casa" ? altre : righe.some((r) => ["oggi", "ieri", "settimana", "mese", "anno"].includes(this._slug(String(r.nome ?? ""))) && parseFloat(r[col]) > 0);
      altre = altre || usata;
      root.querySelectorAll(`[data-vg="per"] [data-vg-col="${col}"]`).forEach((el) => this._vgMostra(el, usata));
    }
    const nuovo = !righe.some((r) => ["km", "usati", "caricati"].some((c) => parseFloat(r[c]) > 0)) && !(this._num(this._sid("energia_caricata_totale")) > 0);
    this._vgMostra(root.querySelector('[data-vg="per-nuovo"]'), nuovo);
    const bar = root.querySelector('[data-vg="fonti"]');
    if (!bar) return;
    const st = this._st(this._sid("statistiche_viaggi"));
    const num = (v) => { const x = parseFloat(v); return isFinite(x) && x > 0 ? x : 0; };
    const casa = num(this._field("energia_casa")), fv = num(this._field("fv_tot")), pub = num(st && st.attributes.caricata_pubblica);
    // la batteria di casa non ha un suo totale: è ciò che manca al totale caricato
    const resto = num(this._num(this._sid("energia_caricata_totale"))) - casa - fv - pub;
    const bat = casa && resto > 0.5 ? resto : 0;
    const parti = [["casa", casa, _t("lbl_casa_wallbox", "Rete di casa")], ["batteria", bat, _t("vg_fonte_bat")], ["sole", fv, _t("lbl_fotovoltaico", "Fotovoltaico")],
      ["pubblica", pub, _t("lbl_colonnine", "Colonnine")]];
    const tot = parti.reduce((a, p) => a + p[1], 0);
    this._vgMostra(root.querySelector('[data-vg="r-fv"]'), fv > 0);
    this._vgMostra(root.querySelector('[data-vg="r-bat"]'), bat > 0);
    this._testo(root.querySelector('[data-vg="bat"]'), `${this._fmt(bat, 2)} kWh`);
    this._vgMostra(bar, tot > 0);
    if (!tot) return;
    bar.setAttribute("aria-label", this._tx("vg_fonti_sommario", { testo: parti.filter((p) => p[1]).map((p) => `${p[2]} ${Math.round(p[1] / tot * 100)}%`).join(", ") }));
    this._html(bar, parti.filter((p) => p[1]).map(([c, v]) => `<i class="vg-q ${c}" style="width:${Math.round(v / tot * 1000) / 10}%"></i>`).join(""));
  }
  _tableRotte(root) {
    const tb = root.querySelector('[data-c="tab-rotte"]');
    if (!tb) return;
    const trips = this._list(this._sid("archivio_viaggi"), this._sid("viaggi_recenti"));
    const selY = root.querySelector('[data-rf="year"]');
    const selM = root.querySelector('[data-rfm="month"]');
    const years = [...new Set(trips.map((r) => String(r.data || "").slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))].sort().reverse();
    if (selY && (selY.dataset.sig || "") !== years.join("|")) {
      selY.dataset.sig = years.join("|");
      const cur = selY.value;
      selY.innerHTML = `<option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option>` + years.map((y) => `<option value="${y}">${y}</option>`).join("");
      selY.value = cur;
    }
    if (selM && !selM.dataset.done) {
      selM.dataset.done = "1";
      this._html(selM, `<option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option>` + NOMI_MESI().map((n, i) => `<option value="${String(i + 1).padStart(2, "0")}">${n}</option>`).join(""));
    }
    const q = (k) => root.querySelector(`[data-vg="${k}"]`);
    for (const k of ["rotte-campi", "rotte-tab"]) this._vgMostra(q(k), trips.length > 0);
    this._vgMostra(q("rotte-vuoto"), !trips.length);
    const fy = selY ? selY.value : "";
    const fm = selM ? selM.value : "";
    const groups = {};
    trips.forEach((r) => {
      const d = String(r.data || "");
      if (fy && d.slice(0, 4) !== fy) return;
      if (fm && d.slice(5, 7) !== fm) return;
      const key = `${this._vgZona(r.zona_partenza ?? r.ricarica_precedente)} → ${this._vgZona(r.zona_arrivo)}`;
      const g = groups[key] = groups[key] || { n: 0, km: 0, kwh: 0, costo: 0 };
      g.n += 1;
      g.km += parseFloat(r.km || 0) || 0;
      g.kwh += Math.abs(parseFloat(r.kwh_consumati ?? r.kwh ?? 0)) || 0;
      g.costo += parseFloat(r.costo_stimato ?? r.costo ?? 0) || 0;
    });
    const rows = Object.entries(groups).sort((a, b) => b[1].km - a[1].km);
    const max = rows.length ? rows[0][1].km : 0;
    // sul telefono le prime cinque; le altre a richiesta
    const altre = q("rotte-tutte");
    if (altre) {
      this._vgMostra(altre, rows.length > 5);
      this._testo(altre, altre.getAttribute("aria-expanded") === "true" ? _t("vg_rotte_meno") : this._tx("vg_rotte_tutte", { n: rows.length }));
    }
    this._html(tb, rows.map(([k, g], i) => {
      const eff = g.km > 0 ? g.kwh / g.km * 100 : 0;
      return `<tr${i >= 5 ? ' class="vg-oltre"' : ""}><th scope="row">${_esc(k)}<span class="vg-asta" aria-hidden="true"><i style="width:${max > 0 ? Math.round(g.km / max * 100) : 0}%"></i></span></th><td class="dx">${g.n}<span class="vg-um"> ${_pl(g.n, "viaggi")}</span></td><td class="dx">${this._kmTesto(g.km)}</td><td class="dx">${this._fmt(g.kwh, 1)} kWh</td>
        <td class="dx">${this._fmtEff(eff, 1)} ${this._effUnit()}</td><td class="dx">${this._fmtMoney(g.costo, 2)} ${this._moneyUnit()}</td></tr>`;
    }).join("") || `<tr><td colspan="6" class="vuoto">${_ui("Nessun dato per il filtro")}</td></tr>`);
    this._rifinisci(root);
  }

  _tableMesi(root) {
    this._vg30(root);
    this._vgFonti(root);
    const box = root.querySelector('[data-c="tab-mesi"]');
    if (!box) return;
    const st = this._st(this._sid("storico_giornaliero"));
    const mesi = st && st.attributes ? st.attributes.mesi : null;
    const num = (v) => { const x = parseFloat(v); return isFinite(x) ? x : 0; };
    const conDati = (r) => !!r && (num(r.km) > 0 || num(r.kwh) > 0 || num(r.costo) > 0);
    const pieno = !!mesi && Object.values(mesi).some((mm) => Object.values(mm || {}).some(conDati));
    this._vgMostra(root.querySelector('[data-vg="mesi-campi"]'), pieno);
    if (!pieno) {
      this._html(box, `<p class="vuoto">${_t("vg_mesi_nessuno")}</p>`);
      return;
    }
    const oggi = this._dayKey();
    // selettore anno
    const selY = root.querySelector('[data-myear="year"]');
    const anni = Object.keys(mesi).filter((y) => /^\d{4}$/.test(y)).sort().reverse();
    if (selY && (selY.dataset.sig || "") !== anni.join("|")) {
      selY.dataset.sig = anni.join("|");
      const cur = selY.value;
      selY.innerHTML = `<option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option>` +
        anni.map((y) => `<option value="${y}">${y}</option>`).join("");
      selY.value = anni.includes(cur) ? cur : "";
    }
    const fY = selY ? selY.value : "";
    const visti = anni.filter((y) => !fY || y === fY);
    const tutte = visti.flatMap((y) => Object.values(mesi[y] || {}));
    const max = (k) => Math.max(1, ...tutte.map((r) => num(r[k])));
    const maxKm = max("km"), maxKwh = max("kwh");
    // la rete di casa è quello che resta dopo le altre fonti
    const fonti = (r) => {
      const fv = num(r.fv), bat = num(r.batteria), pub = num(r.pubblica);
      return [["casa", Math.max(0, num(r.kwh) - fv - bat - pub), _t("vg_rete")], ["batteria", bat, _t("vg_fonte_bat")], ["sole", fv, _t("vg_fonte_fv")], ["pubblica", pub, _t("vg_fonte_pub")]].filter((f) => f[1] > 0.005);
    };
    const usate = new Map(tutte.flatMap(fonti).map(([c, , n]) => [c, n]));
    this._html(root.querySelector('[data-vg="leg"]'), ["casa", "batteria", "sole", "pubblica"].filter((c) => usate.has(c))
      .map((c) => `<span><i class="vg-q ${c}" aria-hidden="true"></i>${usate.get(c)}</span>`).join(""));
    // stato aperto/chiuso ricordato: senza questo il re-render riapre tutto da solo
    const opened = (this._mesiOpen = this._mesiOpen || {});
    const op = (k) => (opened[k] === false ? "" : "open");
    this._html(box, visti.map((y) => {
      const mm = mesi[y] || {};
      const somma = (k) => Object.values(mm).reduce((a, r) => a + num(r[k]), 0);
      const vuoti = [];
      const rows = NOMI_MESI().map((nome, i) => {
        const m = String(i + 1).padStart(2, "0");
        const r = mm[m];
        if (`${y}-${m}` > oggi.slice(0, 7)) return "";   // i mesi futuri non si elencano
        if (!conDati(r)) { vuoti.push(nome); return ""; }
        const km = num(r.km), kwh = num(r.kwh), f = fonti(r);
        return `<tr><th scope="row">${nome}</th>
          <td><span class="vg-v">${this._kmTesto(km)}</span><span class="vg-asta" aria-hidden="true"><i style="width:${Math.round(km / maxKm * 100)}%"></i></span></td>
          <td><span class="vg-v">${this._fmt(kwh, 1)} kWh</span><span class="vg-pila" aria-hidden="true" style="width:${Math.round(kwh / maxKwh * 100)}%">${f.map(([c, v]) => `<i class="vg-q ${c}" style="flex:${Math.round(v * 100)}"></i>`).join("")}</span>
            <span class="vg-s">${f.map(([, v, n]) => `${n} ${this._fmt(v, 1)}`).join(" · ")}${f.length ? " kWh" : ""}</span></td>
          <td class="dx">${this._fmtMoney(num(r.costo), 2)} ${this._moneyUnit()}</td></tr>`;
      }).reverse().join("");
      return `<details class="anno" data-mk="${y}" ${op(y)}><summary data-vg-k="m-${y}"><span class="vg-nome">${y}</span>
          <span class="vg-tot">${this._kmTesto(somma("km"))} · ${this._fmt(somma("kwh"), 1)} kWh · ${this._fmtMoney(somma("costo"), 2)} ${this._moneyUnit()}
          <span class="vg-s">${_t("vg_fonte_fv")} ${this._fmt(somma("fv"), 1)} kWh · ${_t("vg_fonte_bat")} ${this._fmt(somma("batteria"), 1)} kWh · ${_t("vg_fonte_pub")} ${this._fmt(somma("pubblica"), 1)} kWh</span></span></summary>
        <table class="vg-mesi"><thead><tr><th>${_t("vg_mese")}</th><th>${_t("vg_distanza")}</th><th>${_t("vg_caricata")}</th><th class="dx">${_t("vg_spesa")}</th></tr></thead><tbody>${rows}</tbody></table>
        ${vuoti.length ? `<p class="nota">${this._tx("vg_mesi_vuoti", { mesi: vuoti.join(", ") })}</p>` : ""}</details>`;
    }).join("") + (this._tutteRicariche().some((r) => _giornoFine(r).slice(0, 7) !== String(r.data || "").slice(0, 7))
      ? `<p class="nota">${_t("ric_mesi_nota")}</p>` : "") || `<p class="vuoto">${_ui("Nessun dato per l'anno scelto")}</p>`);
    box.querySelectorAll("details[data-mk]").forEach((d) => {
      d.ontoggle = () => { this._mesiOpen[d.dataset.mk] = d.open; };
    });
    this._rifinisci(root);
  }

  // ------------------------------------------------------------- p2: viaggi
  /** archivio completo (fino a 600), poi i recenti, poi i giorni del core Renault */
  _vgViaggi() {
    for (const nome of ["archivio_viaggi", "viaggi_recenti"]) {
      const s = this._st(this._sid(nome));
      const righe = s ? this._list(s.entity_id) : [];
      if (righe.length) return { righe, tot: Number(s.attributes.total) || righe.length };
    }
    const th = this._st(this._sid("trip_history"), this._leg("sensor.megane_trip_history"));
    const days = th && Array.isArray(th.attributes.days) ? th.attributes.days : [];
    return { righe: days.map((d) => ({ data: d.date, km: d.km, batteria_delta: d.battery_pct, kwh: d.kwh, kwh_per_100km: d.kwh_100 })), tot: days.length };
  }
  _vgMostra(el, si) {
    if (!el) return;
    const nascosto = el.getAttribute("hidden") !== null;
    if (si && nascosto) el.removeAttribute("hidden");
    else if (!si && !nascosto) el.setAttribute("hidden", "");
  }
  _vgDurata(min) {
    const m = Math.round(min);
    return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
  }
  /** "Oggi", "Ieri", "lunedì 12 ottobre" (con l'anno se non è quello in corso) */
  _vgData(iso, breve) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return "—";
    // "oggi" si calcola una volta al minuto, non per ogni riga dell'archivio
    const minuto = Math.floor(Date.now() / 60000);
    if (!this._oggi || this._oggi.minuto !== minuto || this._oggi.tz !== this._tz()) this._oggi = { minuto, tz: this._tz(), oggi: this._dayKey() };
    const oggi = this._oggi.oggi;
    if (!breve && m[0] === oggi) return _t("vg_oggi");
    if (!breve && m[0] === _piuGiorni(oggi, -1)) return _t("vg_ieri");
    const s = _dtf(_loc(), { timeZone: "UTC", weekday: breve ? "short" : "long", day: "numeric",
      month: breve ? "short" : "long", ...(m[1] === oggi.slice(0, 4) ? {} : { year: "numeric" }) })
      .format(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  _vgZona(z) { const n = this._zn(z); return n === "Casa" || n === "Fuori" ? _ui(n) : n; }
  /** nome della tappa: la zona, se è una zona vera; altrimenti via e paese */
  _vgLuogo(zona, via, paese) {
    const z = this._zn(zona), dove = [via, paese].filter(Boolean).join(", ");
    if (dove && (z === "—" || z === "Fuori")) return { nome: dove, sotto: "", via: dove };
    return { nome: this._vgZona(zona), sotto: dove, via: dove };
  }
  _vgSomma(righe, a, b) {
    const v = righe.map((r) => parseFloat(r[a] ?? r[b])).filter((x) => isFinite(x));
    return v.length ? v.reduce((s, x) => s + x, 0) : null;
  }
  _vgRiga(r) {
    const num = (v) => { const x = parseFloat(v); return isFinite(x) ? x : null; };
    const km = num(r.km ?? r.chilometri), kwh = num(r.kwh_consumati ?? r.kwh), eff = num(r.kwh_per_100km ?? r.efficienza ?? r.eff);
    const costo = num(r.costo_stimato ?? r.costo), delta = num(r.batteria_delta ?? r.delta_soc), dur = num(r.durata_min);
    const b0 = num(r.batteria_inizio), b1 = num(r.batteria_fine);
    const usata = delta === null ? "" : `${delta > 0 ? "−" : delta < 0 ? "+" : ""}${this._fmt(Math.abs(delta), 0)}%`;
    const soc = b0 !== null && b1 !== null ? `${Math.round(b0)}% → ${Math.round(b1)}%` : "";
    const energia = kwh === null ? "—" : `${this._fmt(kwh, 2)} kWh`;
    const consumo = eff === null || eff <= 0 ? "—" : `${this._fmtEff(eff, 1)} ${this._effUnit()}`;
    const durata = dur === null || dur <= 0 ? "" : this._vgDurata(dur);
    const a = this._vgLuogo(r.zona_partenza ?? r.ricarica_precedente, r.luogo_partenza, r.paese_partenza);
    const z = this._vgLuogo(r.zona_arrivo, r.luogo_arrivo, r.paese_arrivo);
    const tappa = (quale, ora, l) => `<li><time>${ora ? (r.stima_orario ? "≈ " : "") + _esc(ora) : ""}</time><i class="vg-punto" aria-hidden="true"></i><span class="vg-luogo"><span class="sr">${quale}: </span><b>${_esc(l.nome)}</b>${l.sotto ? ` <small>${_esc(l.sotto)}</small>` : ""}</span></li>`;
    const percorso = a.nome === "—" && z.nome === "—" ? `<span class="vg-s">${_t("vg_senza_percorso")}</span>`
      : `<ol class="vg-tratta">${tappa(_t("vg_partenza"), r.ora_inizio, a)}${tappa(_t("vg_arrivo"), r.ora_fine, z)}</ol>`;
    // sul telefono le colonne nascoste si aprono riga per riga
    const voci = [[_t("vg_batteria"), [soc, usata].filter(Boolean).join(" · ") || "—"], [_t("vg_energia"), energia], [_t("vg_consumo"), consumo],
      [_t("vg_durata"), durata || "—"], [_t("vg_partenza"), a.via, 1], [_t("vg_arrivo"), z.via, 1]].filter((v) => v[1]);
    const nome = this._tx("vg_dettagli", { ora: r.ora_inizio || this._d(r.data) });
    return `<tr class="vg-viaggio"><th scope="row" class="vg-percorso">${percorso}<details class="vg-det" data-tk="v-${_esc(r.id ?? `${r.data} ${r.ora_inizio}`)}"><summary aria-label="${_esc(nome)}"></summary>
      <dl class="vg-dl">${voci.map(([k, v, largo]) => `<div${largo ? ' class="largo"' : ""}><dt>${k}</dt><dd>${_esc(v)}</dd></div>`).join("")}</dl></details></th>
      <td class="dx vg-km"><span class="vg-n">${km === null ? "—" : `${this._fmtDist(km, 1)} ${this._distUnit()}`}</span><span class="vg-s">${durata}</span></td>
      <td class="vg-batt">${soc || usata || "—"}<span class="vg-s">${soc ? usata : ""}</span></td>
      <td class="vg-en">${energia}<span class="vg-s">${consumo === "—" ? "" : consumo}</span></td>
      <td class="dx vg-spesa">${costo === null ? "—" : this._soldi(costo)}</td></tr>`;
  }
  _vgCorso(root) {
    const box = root.querySelector('[data-vg="corso"]');
    if (!box) return;
    const s = this._st(this._sid("trip_attivo"));
    this._vgMostra(box, !!s && s.state === "on");
    if (!s || s.state !== "on") return;
    const a = s.attributes;
    const t0 = Date.parse(a.ts_inizio), km = parseFloat(a.km_percorsi), min = parseFloat(a.durata_min), batt = parseFloat(a.batteria_delta);
    const extra = [isFinite(min) ? this._vgDurata(min) : "", batt > 0 ? this._tx("vg_batt_usata", { p: this._fmt(batt, 0) }) : ""].filter(Boolean).join(" · ");
    this._html(box.querySelector('[data-vg="corso-dati"]'), `<ol class="vg-tratta">
      <li><time>${isFinite(t0) ? _esc(this._quando(t0)) : ""}</time><i class="vg-punto" aria-hidden="true"></i><span class="vg-luogo"><span class="sr">${_t("vg_partenza")}: </span><b>${_esc(this._vgZona(a.partenza))}</b></span></li>
      <li><time>${_t("vg_adesso")}</time><i class="vg-punto adesso" aria-hidden="true"></i><span class="vg-luogo"><b>${_t("vg_in_viaggio")}</b></span></li></ol>
      <p class="vg-corso-km"><b>${isFinite(km) ? _esc(this._kmTesto(km)) : "—"}</b> ${_esc(extra)}</p>`);
  }
  _tableViaggi(root) {
    this._vgCorso(root);
    const tb = root.querySelector('[data-c="tab-viaggi"]');
    if (!tb) return;
    const { righe, tot } = this._vgViaggi();
    const tutte = righe.slice().sort((a, b) => String(b.data || "").localeCompare(String(a.data || "")) || String(b.ora_inizio || "").localeCompare(String(a.ora_inizio || "")));
    const selY = root.querySelector('[data-tf="year"]');
    const selM = root.querySelector('[data-tfm="month"]');
    const anno = this._dayKey().slice(0, 4);
    const years = [...new Set(tutte.map((r) => String(r.data || "").slice(0, 4)).filter((y) => /^\d{4}$/.test(y)))].sort().reverse();
    if (selY && years.length && (selY.dataset.sig || "") !== years.join("|")) {
      selY.dataset.sig = years.join("|");
      const cur = selY.value;
      selY.innerHTML = `<option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option>` + years.map((y) => `<option value="${y}">${y}</option>`).join("");
      selY.value = cur || (years.includes(anno) ? anno : "");
    }
    if (selM && !selM.dataset.done) {
      selM.dataset.done = "1";
      this._html(selM, `<option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option>` + NOMI_MESI().map((n, i) => `<option value="${String(i + 1).padStart(2, "0")}">${n}</option>`).join(""));
      selM.value = "";
    }
    const tq = (this._tq || "").trim().toLowerCase();
    const fy = selY ? selY.value : "";
    const fm = selM ? selM.value : "";
    const from = (root.querySelector('[data-tfd="from"]') || {}).value || "";
    const to = (root.querySelector('[data-tfd="to"]') || {}).value || "";
    const vis = tutte.filter((r) => {
      const dd = String(r.data || "");
      if (fy && dd.slice(0, 4) !== fy) return false;
      if (fm && dd.slice(5, 7) !== fm) return false;
      if (from && dd < from) return false;
      if (to && dd > to) return false;
      return !tq || `${dd} ${dd.split("-").reverse().join("-")} ${this._d(dd)} ${r.zona_partenza || ""} ${r.zona_arrivo || ""} ${r.luogo_partenza || ""} ${r.luogo_arrivo || ""} ${r.paese_partenza || ""} ${r.paese_arrivo || ""} ${r.note || ""}`.toLowerCase().includes(tq);
    });
    // pagine di 30 viaggi, sempre a giorni interi
    const sig = [tq, fy, fm, from, to].join("|");
    if (sig !== this._vgSig) { this._vgSig = sig; this._vgQuanti = 30; }
    const giorni = [];
    let n = 0;
    for (const r of vis) {
      const d = String(r.data || "");
      let g = giorni[giorni.length - 1];
      if (!g || g.d !== d) {
        if (n >= this._vgQuanti) break;
        giorni.push(g = { d, r: [] });
      }
      g.r.push(r);
      n++;
    }
    const totali = (rs) => {
      const km = this._vgSomma(rs, "km", "chilometri"), costo = this._vgSomma(rs, "costo_stimato", "costo");
      return [km === null ? "" : this._kmTesto(km), costo === null ? "" : this._soldi(costo)].filter(Boolean).join(" · ");
    };
    this._html(tb, giorni.map((g) => `<tr class="vg-giorno"><th colspan="5" scope="rowgroup"><span>${_esc(this._vgData(g.d))}</span> <span>${_esc(totali(g.r))}</span></th></tr>`
      + g.r.map((r) => this._vgRiga(r)).join("")).join(""));
    const q = (k) => root.querySelector(`[data-vg="${k}"]`);
    this._testo(q("u-km"), this._distUnit());
    this._testo(q("u-eff"), this._effUnit());
    // il filtro attivo si legge sempre, anche con "Filtri" chiuso
    const periodo = [fm ? NOMI_MESI()[parseInt(fm, 10) - 1] : "", fy].filter(Boolean).join(" ");
    const date = from && from === to ? this._vgData(from) : [from ? this._tx("vg_dal_p", { d: this._d(from) }) : "", to ? this._tx("vg_al_p", { d: this._d(to) }) : ""].filter(Boolean).join(" ");
    this._testo(q("stato"), tutte.length ? [[periodo, date].filter(Boolean).join(", ") || _t("vg_tutto"), tq ? `«${this._tq.trim()}»` : "",
      `${this._i(vis.length)} ${_pl(vis.length, "viaggi")}`, totali(vis)].filter(Boolean).join(" · ") : "");
    const stato = q("stato");
    if (stato) stato.classList.toggle("sr", !tq && !fm && !from && !to && vis.length === tutte.length);
    const attivi = [fm, from, to].filter(Boolean).length;
    this._testo(q("filtri-t"), _t("vg_filtri") + (attivi ? ` (${attivi})` : ""));
    for (const k of ["somma", "barra", "arch"]) this._vgMostra(q(k), tutte.length > 0);
    // il CSV porta anche le ricariche: serve pure a chi non ha ancora viaggi
    this._vgMostra(q("csv-sez"), tutte.length > 0 || this._list(this._sid("lista_ricariche")).length > 0);
    this._vgMostra(q("tabella"), vis.length > 0);
    this._vgMostra(q("vuoto"), !vis.length);
    if (!vis.length) this._testo(q("vuoto"), _t(tutte.length ? "vg_nessuno_filtro" : "vg_nessuno"));
    this._vgMostra(q("azzera"), !vis.length && tutte.length > 0);
    this._vgMostra(q("altri"), n < vis.length);
    if (n < vis.length) this._testo(q("altri"), this._tx("vg_altri", { n: vis.length - n }));
    const note = _frasi(giorni.some((g) => g.r.some((r) => r.stima_orario)) ? _t("vg_stima") : "",
      tot > tutte.length ? this._tx("vg_taglio", { n: tutte.length, tot }) : "");
    this._vgMostra(q("note"), !!note);
    if (note) this._testo(q("note"), note);
    this._rifinisci(root);
  }
  _vgAzzera() {
    const root = this.shadowRoot;
    for (const sel of ['[data-tf="year"]', '[data-tfm="month"]', '[data-tfd="from"]', '[data-tfd="to"]', "[data-tq]"]) {
      const el = root.querySelector(sel);
      if (el) el.value = "";
    }
    const y = root.querySelector('[data-tf="year"]');
    if (y) y.dataset.sig = "";
    this._tq = "";
    this._tableViaggi(root);
    const cerca = root.querySelector("[data-tq]");
    if (cerca) cerca.focus();
  }
  /** dall'archivio: un giorno si apre nell'elenco qui sopra */
  _vgSoloGiorno(giorno) {
    const root = this.shadowRoot;
    const metti = (sel, v) => { const el = root.querySelector(sel); if (el) el.value = v; };
    metti('[data-tf="year"]', ""); metti('[data-tfm="month"]', ""); metti("[data-tq]", "");
    metti('[data-tfd="from"]', giorno); metti('[data-tfd="to"]', giorno);
    this._tq = "";
    this._tableViaggi(root);
    const st = root.querySelector('[data-vg="stato"]');
    if (st) { st.focus({ preventScroll: true }); st.scrollIntoView({ block: "center" }); }
  }

  /** carica una ricarica nel form "Aggiungi ricarica manuale" e passa in modalità modifica */
  _editCharge(id) {
    const r = [...this._list(this._sid("lista_ricariche")), ...this._tutteRicariche()].find((x) => String(x.id) === String(id));
    if (!r) return;
    const g = (k) => this.shadowRoot.querySelector(`[data-mc="${k}"]`);
    const set = (k, v) => { const el = g(k); if (el) el.value = v == null ? "" : v; };
    set("data", r.data || "");
    set("kwh", r.kwh ?? r.energia ?? "");
    set("costo", r.costo ?? "");
    set("km", r.km ?? "");
    set("durata", r.durata_min ?? "");
    set("tipo", r.tipo || "Manuale");
    set("descrizione", r.note || "");
    this._editCid = id;
    this._editWhen = { data: r.data || "", time: r.ora_inizio || "12:00" };
    this._editUi(true);
    const det = this.shadowRoot.querySelector(".ric-manuale");
    if (det) {
      det.open = true;
      if (det.scrollIntoView) det.scrollIntoView({ block: "start" });
      const kwh = g("kwh");
      if (kwh && kwh.focus) kwh.focus({ preventScroll: true });
    }
  }
  _tipoTxt(t) { return TIPI_TXT.has(t) ? _t(TIPI_TXT.get(t), t) : t; }
  /** modulo ricariche: in modifica il bottone salva e compare "Annulla" */
  _editUi(on) {
    const btn = this.shadowRoot.querySelector('[data-cmd="add_charge_manual"]');
    const annulla = this.shadowRoot.querySelector('[data-cmd="cancel_edit_charge"]');
    if (btn) btn.textContent = on ? _t("btn_save_charge", "Salva modifiche") : _t("btn_add_charge", "Registra ricarica");
    if (annulla) annulla.style.display = on ? "" : "none";
    this._ricManuale();
  }
  /** esce dalla modifica: modulo vuoto, così il prossimo "Registra" non crea un doppione */
  /** l'errore resta scritto accanto al campo finché non lo si corregge */
  _erroreKwh(testo) {
    const inp = this.shadowRoot.querySelector('[data-mc="kwh"]'), err = this.shadowRoot.getElementById("err-kwh");
    if (!inp || !err) return;
    this._testo(err, testo);
    err.hidden = !testo;
    if (testo) {
      inp.setAttribute("aria-invalid", "true");
      inp.setAttribute("aria-describedby", "err-kwh");
      if (inp.focus) inp.focus();
    } else {
      inp.removeAttribute("aria-invalid");
      inp.removeAttribute("aria-describedby");
    }
  }
  _resetChargeForm() {
    this._erroreKwh("");
    this._fuoriDalModulo(this.shadowRoot.querySelector(".ric-manuale"), this._editCid);
    this._editCid = null;
    this._editWhen = null;
    for (const k of ["data", "kwh", "costo", "km", "durata", "descrizione"]) {
      const el = this.shadowRoot.querySelector(`[data-mc="${k}"]`);
      if (el) el.value = "";
    }
    const tipo = this.shadowRoot.querySelector('[data-mc="tipo"]');
    if (tipo) tipo.value = "Pubblica";
    this._editUi(false);
    const det = this.shadowRoot.querySelector(".ric-manuale");
    if (det) det.open = false;
  }
  /** calendario mese delle ricariche: kWh per giorno, click filtra la tabella */
  _calRic(root) {
    const box = root.querySelector('[data-c="cal-ric"]');
    if (!box) return;
    const st = this._st(this._sid("lista_ricariche"));
    const all = st && st.attributes && Array.isArray(st.attributes.items_all) ? st.attributes.items_all : null;
    const rows = all && all.length ? all : this._list(this._sid("lista_ricariche"));
    const byDay = {};
    rows.forEach((r) => {
      const d = _giornoFine(r);
      if (d) byDay[d] = (byDay[d] || 0) + (parseFloat(r.kwh ?? r.energia ?? 0) || 0);
    });
    if (this._ricMon === undefined) this._ricMon = localStorage.getItem("rec_ric_mon") || "";
    if (this._ricDay === undefined) this._ricDay = null;
    const now = new Date();
    if (!this._ricMon) this._ricMon = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const [y, m] = this._ricMon.split("-").map(Number);
    const startDow = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const days = new Date(y, m, 0).getDate();
    const today = this._dayKey();
    let cells = "";
    for (let i = 0; i < startDow; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const kwh = byDay[key];
      const sel = key === this._ricDay;
      const classi = [kwh ? "piena" : "", key === today ? "oggi" : "", sel ? "scelto" : ""].filter(Boolean).join(" ");
      const nome = `${this._d(key)}${kwh ? `, ${this._fmt(kwh, 1)} kWh` : ""}`;
      cells += `<button type="button" data-rday="${key}"${classi ? ` class="${classi}"` : ""} aria-pressed="${sel}"${key === today ? ' aria-current="date"' : ""} aria-label="${_esc(nome)}"${kwh ? ` title="${this._fmt(kwh, 1)} kWh"` : ""}>${d}${kwh ? `<small>${this._fmt(kwh, 0)}</small>` : ""}</button>`;
    }
    const mesi = NOMI_MESI();
    // il 5 gennaio 2026 era un lunedì
    const giorni = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(2026, 0, 5 + i).toLocaleDateString(_loc(), { weekday: "narrow" }));
    // su schermo stretto parte chiuso: prima viene l'elenco
    const stretto = this.clientWidth > 0 && this.clientWidth < 920;
    this._html(box, `<details class="apri" data-cal${stretto ? "" : " open"}><summary>${_t("cal_titolo")}</summary><div class="cal">
      <div class="cal-testa">
        <button type="button" class="btn icona" data-rcal="prev" aria-label="${_t("cal_prec")}">${_ico("sinistra")}</button>
        <b>${mesi[(m - 1) % 12]} ${y}</b>
        <button type="button" class="btn icona" data-rcal="next" aria-label="${_t("cal_succ")}">${_ico("destra")}</button>
      </div>
      <div class="cal-griglia">${giorni.map((g) => `<span aria-hidden="true" data-notr>${g}</span>`).join("")}${cells}</div>
      ${cells.includes("<small>") ? `<p class="nota cal-leg">${_t("cal_legenda")}</p>` : ""}
      <div class="cal-piede">
        <button type="button" class="btn testo" data-rcal="today">${_t("cal_today", "Oggi")}</button>
        ${this._ricDay ? `<button type="button" class="btn testo" data-rcal="clear">${_t("u_azzera_date")}</button>` : ""}
      </div></div></details>`);
  }
  /** ricariche iniziate prima del periodo scelto e finite dentro: solo col filtro del riquadro
   *  (periodo, senza mese, anno o tipo precisi) */
  _ricACavallo(root) {
    const val = (k) => {
      const sel = root.querySelector(`select[data-sel="${k}"]`);
      const s = sel && this._hass && this._hass.states[sel.dataset.ent];
      return s ? s.state : "";
    };
    if (["sel_mese", "sel_anno", "sel_tipo"].some((k) => val(k) && !/^tutt/i.test(val(k)) && !["unknown", "unavailable"].includes(val(k)))) return [];
    const oggi = this._dayKey(), lun = new Date(oggi + "T12:00:00Z");
    lun.setUTCDate(lun.getUTCDate() - ((lun.getUTCDay() + 6) % 7));
    const inizio = { Settimana: lun.toISOString().slice(0, 10), Mese: oggi.slice(0, 8) + "01", Anno: oggi.slice(0, 5) + "01-01" }[val("sel_periodo")];
    if (!inizio) return [];
    return this._tutteRicariche().filter((r) => String(r.data || "") < inizio && _giornoFine(r) >= inizio);
  }
  _tableRicariche(root) {
    const q = (this._ricQ || "").trim().toLowerCase();
    // ricerca e giorno scelto guardano tutto l'archivio, come il calendario: gli attributi
    // `items` sono solo le prime 30 righe del filtro
    const cerca = !!(q || this._ricDay);
    let rows = cerca ? this._tutteRicariche() : this._list(this._sid("lista_ricariche"));
    if (q) {
      rows = rows.filter((r) => `${r.tipo || ""} ${this._tipoTxt(r.tipo || "")} ${r.note || ""} ${r.luogo || ""} ${r.paese || ""} ${r.data || ""} ${this._d(r.data)}`.toLowerCase().includes(q));
    }
    if (this._ricDay) rows = rows.filter((r) => _giornoFine(r) === this._ricDay);
    // l'elenco filtrato per periodo parte dal giorno d'inizio; il riquadro conta anche la ricarica
    // iniziata la sera prima e finita dentro il periodo: la si aggiunge, con i suoi totali
    const aCavallo = cerca ? [] : this._ricACavallo(root);
    if (aCavallo.length) rows = [...rows, ...aCavallo];
    const tb = root.querySelector('[data-c="tab-ricariche"]');
    if (!tb) return;
    const vis = rows.slice(0, cerca ? 60 : 30);
    const aperte = this._ricAperte || (this._ricAperte = new Set());
    // se una riga ha "Separa", le altre ne tengono il posto: "Dettagli" resta in colonna
    const unite = vis.some((r) => r._merged && r.id != null);
    const cells = vis.map((r, i) => {
      const dm = parseFloat(r.durata_min ?? r.durata ?? 0);
      const dur = dm > 0 ? this._ricDurata(dm) : "—";
      const dsoc = (r.soc_end !== undefined && r.soc_start !== undefined) ? `${Math.round(r.soc_start)}% → ${Math.round(r.soc_end)}% (+${Math.round(r.soc_end - r.soc_start)}%)` : "—";
      const id = r.id != null ? String(r.id) : `r${i}`, aperta = aperte.has(id);
      // il tasto "Separa" c'è solo su queste righe: la riga lo spiega a parole
      const dove = [r.zona && r.zona !== r.tipo && !["Fuori", "—"].includes(r.zona) ? r.zona : "", r.note || "", r._merged ? _t("ric_unita") : ""].filter(Boolean).join(" · ");
      const luogo = r.luogo ? `${r.luogo}${r.paese ? " · " + r.paese : ""}` : "";
      const voce = (nome, valore) => `<div><dt>${nome}</dt><dd>${valore}</dd></div>`;
      // il nome dei tasti a icona dice anche di quale ricarica sono
      const di = `${this._d(r.data)} ${r.ora_inizio || ""}`.trim();
      const tasto = (nome) => `title="${nome}" aria-label="${_esc(`${nome} ${di}`)}"`;
      const del = r.id != null && this._isAdmin() ? `<button type="button" class="btn icona" data-cdel="${_esc(r.id)}" ${tasto(_t("ttl_del_charge", "Elimina"))}>${_ico("cestino")}</button>` : "";
      const azioni = r.id != null ? `<span class="ric-az-b">${r._merged ? `<button type="button" class="btn icona" data-csplit="${_esc(r.id)}" ${tasto(_t("ttl_split_charge", "Separa"))}>${_ico("separa")}</button>` : unite ? '<span class="btn icona ric-segnaposto" aria-hidden="true"></span>' : ""}<button type="button" class="btn icona" data-cedit="${_esc(r.id)}" ${tasto(_t("ttl_edit_charge", "Modifica"))}>${_ico("matita")}</button>${del}</span>` : "";
      const fine = _giornoFine(r);
      return `<tr class="ric-r${aperta ? " aperta" : ""}"><th scope="row" class="ric-quando">${this._d(r.data)}${r.ora_inizio ? " · " + _esc(r.ora_inizio) : ""}${fine !== String(r.data || "") ? `<br><span class="ric-dove">${_esc(this._tx("ric_finita", { g: this._d(fine) }))}</span>` : ""}</th>
        <td class="ric-tipo">${_esc(this._tipoTxt(r.tipo ?? "—"))}${dove ? `<br><span class="ric-dove">${_esc(dove)}</span>` : ""}</td>
        <td class="ric-kwh dx">${this._fmt(parseFloat(r.kwh ?? r.energia ?? 0), 2)} kWh</td>
        <td class="ric-costo dx"><b>${this._fmtMoney(parseFloat(r.costo ?? 0), 2)} ${this._moneyUnit()}</b></td>
        <td class="ric-az"><button type="button" class="btn testo ric-det-b" data-ric-det="${_esc(id)}" aria-expanded="${aperta}" aria-label="${_esc(`${_t("ric_dettagli")} ${this._d(r.data)} ${r.ora_inizio || ""}`.trim())}"><span class="et">${_t("ric_dettagli")}</span>${_ico("destra")}</button>${azioni}</td></tr>
        <tr class="ric-det"${aperta ? "" : " hidden"}><td colspan="5"><dl>${voce(_t("ric_d_durata"), dur)}${voce(_t("ric_d_batt"), dsoc)}${voce(_t("ric_d_potenza"), `${this._fmt(parseFloat(r.potenza_media_kw ?? r.kw_medio ?? 0), 2)} kW`)}${voce(_t("ric_d_prezzo"), `${this._fmtMoney(parseFloat(r.kwh > 0 ? r.costo / r.kwh : NaN), 3)} ${this._moneyUnit()}/kWh`)}${luogo ? voce(_t("ric_d_dove"), _esc(luogo)) : ""}</dl></td></tr>`;
    });
    if (vis.length) {
      // il totale non è mai delle sole righe in vista: con ricerca o giorno somma tutte quelle
      // trovate, altrimenti è quello di tutto il periodo filtrato
      const st = !cerca ? this._st(this._sid("lista_ricariche")) : null;
      const somma = (righe, di) => righe.reduce((a, r) => a + (parseFloat(di(r) ?? 0) || 0), 0);
      const kwhDi = (r) => r.kwh ?? r.energia, costoDi = (r) => r.costo;
      const att = (k, altri, v) => { const x = st ? parseFloat(this._attrAny(st, [k])) : NaN; return isNaN(x) ? v : x + altri; };
      const totN = att("total", aCavallo.length, rows.length);
      const totKwh = att("totale_kwh", somma(aCavallo, kwhDi), somma(rows, kwhDi));
      const totCost = att("totale_costo", somma(aCavallo, costoDi), somma(rows, costoDi));
      cells.push(`<tr class="totrow"><th scope="row" colspan="2">${_ui("Totale")} (${totN})</th><td class="dx"><b>${this._fmt(totKwh, 2)} kWh</b></td><td class="dx"><b>${this._fmtMoney(totCost, 2)} ${this._moneyUnit()}</b></td><td></td></tr>`);
    }
    this._ricNessuna(root);
    const vuoto = cerca ? _t("ric_nessun_risultato") : _t("ric_vuoto");
    this._html(tb, cells.join("") || `<tr class="ric-vuota"><td colspan="5"><p class="vuoto">${_ui("Nessuna ricarica registrata")}. ${vuoto}</p></td></tr>`);
    this._ricAttivo(root);
    this._rifinisci(root);
  }
  /** nessuna ricarica in assoluto (non "nessuna col filtro"): una frase e l'azione, niente zeri né filtri */
  _ricNessuna(root) {
    const st = this._st(this._sid("lista_ricariche")), a = (st && st.attributes) || {};
    const mai = Array.isArray(a.items_all) ? !a.items_all.length : Array.isArray(a.items) && !a.items.length && !(a.total > 0) && !(this._ricQ || "").trim() && !this._ricDay;
    const vedi = (sel, si) => root.querySelectorAll(sel).forEach((el) => this._vgMostra(el, si));
    vedi('#p4 [data-c="ric-nessuna"]', mai);
    for (const sel of ["#p4 .ric-eroe", "#p4 .ric-filtri", "#p4 .ric-filtri-b", "#p4 .ric-attivo", "#p4 .ric-lista",
      '#p4 [data-c="ric-distrib"]', '#p4 [data-c="ric-mensili"]']) vedi(sel, !mai);
  }
  _tableSalute(root) {
    const tb = root.querySelector('[data-c="tab-salute"]');
    if (!tb) return;
    this._costiSalute(root);
    // dalle ricariche analizzate (fino a 100, con perdite misurate); senza, dallo storico ricariche
    const st = this._st(this._sid("soh_stimato"));
    const ses = st && st.attributes && Array.isArray(st.attributes.sessions) ? st.attributes.sessions : [];
    const righe = ses.length
      ? [...ses].reverse().map((r) => {
        const rete = parseFloat(r.kwh), persi = parseFloat(r.perdite_kwh);
        return { data: r.data, delta: parseFloat(r.delta_pct), rete, batt: rete - persi, eff: parseFloat(r.eff) };
      })
      : this._list(this._sid("lista_ricariche")).map((r) => {
        const rete = parseFloat(r.rete_kwh ?? r.kwh ?? 0);
        const batt = parseFloat(r.batteria_kwh ?? 0) || (rete > 0 ? NaN : 0);
        const eff = r.efficienza !== undefined ? parseFloat(r.efficienza) : (rete > 0 && !isNaN(batt) ? batt / rete * 100 : NaN);
        return { data: r.data, delta: r.soc_end !== undefined && r.soc_start !== undefined ? r.soc_end - r.soc_start : NaN, rete, batt, eff };
      });
    const kwh = (v) => (isNaN(v) ? "?" : `${this._fmt(v, 2)} kWh`);
    const tr = (r) => `<tr><th scope="row">${_esc(this._d(r.data))}</th><td class="dx">${isNaN(r.delta) ? "—" : "+" + Math.round(r.delta) + "%"}</td><td class="dx">${kwh(r.rete)}</td><td class="dx">${kwh(r.batt)}</td><td class="dx"><b>${isNaN(r.eff) ? "?" : this._fmt(r.eff, 1) + "%"}</b></td></tr>`;
    const prime = righe.slice(0, 8), altre = righe.slice(8);
    this._html(tb, prime.map(tr).join("") || `<tr><td colspan="5" class="costi-muto">${_esc(_t("costi_ses_vuoto"))}</td></tr>`);
    const piu = root.querySelector('[data-c="costi-sessioni-altre"]');
    const testa = tb.parentElement.querySelector("tr");
    const ignoti = righe.some((r) => isNaN(r.batt) || isNaN(r.eff));
    if (piu) this._html(piu, (ignoti ? `<p class="nota">${_esc(_t("costi_ses_ignoto"))}</p>` : "") + (altre.length
      ? `<details class="apri" data-tk="salute"><summary>${_esc(this._tx("costi_ses_altre", { n: altre.length }))}</summary><div class="scorri"><table><tr>${testa ? testa.innerHTML : ""}</tr>${altre.map(tr).join("")}</table></div></details>`
      : ""));
    this._rifinisci(root);
  }
  /** p5: stato di salute a parole e capacità persa; autonomia; consumo da fermo */
  _costiSalute(root) {
    const off = this._field("soh_off"), est = this._field("soh_est");
    // il number parte da 100: finché resta lì e c'è una stima più bassa, vale la stima
    const stimata = !(off > 0 && off < 100) && est > 0 && est < 100;
    const soh = stimata ? est : off > 0 ? off : null;
    const nom = this._field("cap_nom");
    const pct = (v) => `${this._fmt(v, 1)}%`;
    const box = root.querySelector('[data-c="costi-soh"]');
    if (box) {
      if (soh === null) this._html(box, `<p class="vuoto">${_esc(_t("costi_soh_vuoto"))}</p>`);
      else {
        // 100 senza stima è il valore di partenza del number, non una misura: niente giudizio
        const misurato = soh < 100 || est > 0;
        const grado = !misurato ? "nessuna" : soh >= 95 ? "nuova" : soh >= 90 ? "buona" : soh >= 80 ? "usura" : soh >= 70 ? "marcata" : "controllo";
        const tono = !misurato ? "" : soh >= 80 ? "good" : soh >= 70 ? "warn" : "bad";
        const pos = (v) => (Math.max(0, Math.min(1, (v - 60) / 40)) * 100).toFixed(1);
        const altra = !misurato ? _t("costi_partenza")
          : stimata ? _t("costi_uff_non_impostato")
          : est > 0 ? this._tx("costi_dice_stima", { v: pct(est) }) : _t(this._cfg.wallbox === false ? "costi_stima_senza_wb" : "costi_stima_manca");
        const oggi = nom * soh / 100, persi = nom - oggi;
        const km = this._num(this._sid("chilometraggio"), this._ov("odometer"), this._car("sensor", "odometer"));
        const persa = this._tx(km > 0 ? "costi_persi_km" : "costi_persi", { kwh: `${this._fmt(persi, 1)} kWh`, pct: pct(100 - soh), km: km > 0 ? this._kmTesto(km) : "" });
        this._html(box, !misurato ? `<p class="costi-titolo">${_esc(_t("costi_g_nessuna"))}</p>
          <p class="nota">${_esc(altra)}</p>` : `<div class="costi-soh">
          <div>
            <p class="enorme costi-num">${_esc(this._fmt(soh, 1))}<small>%</small></p>
            <p class="nota costi-cosa">${_esc(_t(stimata ? "costi_soh_frase_stima" : "costi_soh_frase_uff"))}</p>
            <p class="costi-titolo ${tono}">${_esc(_t("costi_g_" + grado))}</p>
            <p class="nota">${_esc(altra)}</p>
          </div>
          <div>
            <div class="costi-riga-barra"><span>${_esc(_t("costi_cap_oggi"))}</span><b>${_esc(this._tx("costi_di", { a: `${this._fmt(oggi, 1)} kWh`, b: `${this._fmt(nom, 1)} kWh` }))}</b></div>
            <div class="costi-barra" aria-hidden="true"><i class="costi-s costi-en" style="flex:${oggi} 1 0%"></i>${persi > 0.05 ? `<span class="costi-persa" style="flex:${persi} 1 0%"></span>` : ""}</div>
            <p class="nota">${_esc(persi > 0.05 ? persa : _t("costi_nessuna_perdita"))}</p>
            <div class="costi-scala" aria-hidden="true">
              <div class="costi-linea">${[70, 80, 90].map((v) => `<span class="costi-filo" style="left:${pos(v)}%"></span>`).join("")}
                ${off > 0 && !stimata ? `<i class="costi-punto" style="left:${pos(off)}%"></i>` : ""}${est > 0 ? `<i class="costi-punto stima" style="left:${pos(est)}%"></i>` : ""}</div>
              <div class="costi-tacche">${[60, 70, 80, 90, 100].map((v) => `<span style="left:${pos(v)}%">${v}%</span>`).join("")}</div>
              <div class="costi-chiave">${off > 0 && !stimata ? `<span><i class="costi-punto"></i>${_esc(_t("costi_uff"))} ${_esc(pct(off))}</span>` : ""}${est > 0 ? `<span><i class="costi-punto stima"></i>${_esc(_t("costi_stima"))} ${_esc(pct(est))}</span>` : ""}</div>
            </div>
          </div></div>`);
      }
    }
    const senzaWb = this._cfg.wallbox === false;
    root.querySelectorAll('[data-costi="con-wb"]').forEach((el) => { el.hidden = senzaWb; });
    root.querySelectorAll('[data-costi="senza-wb"]').forEach((el) => { el.hidden = !senzaWb; });
    const energia = root.querySelector('[data-c="costi-energia"]');
    if (energia) {
      const batt = this._field("batt_ult"), persa = this._field("dispersa_ult");
      this._html(energia, batt > 0 && persa >= 0 ? `<div class="costi-barra costi-bassa" aria-hidden="true"><i class="costi-s costi-en" style="flex:${batt} 1 0%"></i><i class="costi-s costi-disp" style="flex:${persa} 1 0%"></i></div>`
        : batt > 0 ? "" : `<p class="vuoto">${_esc(_t("costi_energia_vuoto"))}</p>`);
    }
    this._costiAutonomia(root);
    this._costiFermo(root);
  }
  _costiAutonomia(root) {
    const box = root.querySelector('[data-c="costi-range"]');
    if (!box) return;
    const st = this._st(this._sid("statistiche_viaggi"));
    // dichiarato = WLTP del costruttore (senza, l'autonomia che dice l'auto); reale = capacità ÷ media di tutti i viaggi
    const wl = st ? parseFloat(this._attrAny(st, ["wltp_km", "wltp"])) : NaN;
    const dich = wl > 0 ? wl : this._num(this._ov("range"), this._car("sensor", "range_electric"), this._sid("autonomia_della_batteria"));
    const media = st ? parseFloat(this._attrAny(st, ["efficienza_media", "kwh_per_100km"])) : NaN;
    const kwh100 = media > 0 ? media : this._num(this._sid("kwh_per_100km"));
    const cap = this._num(this._nid("capacita_batteria")) || parseFloat(this._cfg.capacity) || 60;
    const reale = kwh100 > 0 ? (cap / kwh100) * 100 : null;
    if (!(dich > 0) && reale === null) { this._html(box, `<p class="vuoto">${_esc(_t("costi_autonomia_vuoto"))}</p>`); return; }
    const max = Math.max(dich > 0 ? dich : 0, reale || 0);
    const barra = (nome, v, classe, sotto) => `<div class="costi-riga-barra"><span>${_esc(nome)}</span><b>${_esc(this._kmTesto(v))}</b></div>
      <div class="costi-barra costi-bassa" aria-hidden="true"><i class="costi-s ${classe}" style="width:${(v / max * 100).toFixed(1)}%"></i></div><p class="nota">${_esc(sotto)}</p>`;
    this._html(box, (reale === null ? "" : barra(_t("costi_reale"), reale, "costi-km", `${this._fmtEff(kwh100, 1)} ${this._effUnit()} · ${this._fmt(cap, 0)} kWh`))
      + (dich > 0 ? barra(_t(wl > 0 ? "costi_wltp" : "costi_auto_dice"), dich, "costi-disp", _t(wl > 0 ? "costi_wltp_nota" : "costi_auto_nota")) : ""));
  }
  _costiFermo(root) {
    const box = root.querySelector('[data-c="costi-fermo"]');
    if (!box) return;
    const oggi = this._st(this._sid("batteria_persa_da_fermo_oggi")), mese = this._st(this._sid("batteria_persa_da_fermo_mese"));
    const a = (oggi && oggi.attributes) || {}, m = (mese && mese.attributes) || {};
    const valore = (p, k) => {
      const v = parseFloat(p), e = parseFloat(k);
      return isNaN(v) ? "—" : `${this._fmt(v, 1)}%${isNaN(e) ? "" : ` · ${this._fmt(e, 2)} kWh`}`;
    };
    // oggi e mese hanno un'entità loro: si aprono come ogni altro valore (data-more)
    const righe = [["costi_oggi", valore(oggi && oggi.state, a.equivalente_kwh), "vampire"], ["costi_ieri", valore(a.ieri_pct, a.ieri_kwh)],
      ["costi_sette", valore(a.settimana_pct, a.settimana_kwh)], ["costi_mese", valore(mese && mese.state, m.equivalente_kwh), "drain_mese_pct"]];
    const storico = this._st(this._sid("storico_giornaliero"));
    const dal = this._daysAgo(6);
    const giorni = (storico && storico.attributes && Array.isArray(storico.attributes.days) ? storico.attributes.days : [])
      .filter((d) => String(d.data || "").slice(0, 10) >= dal)
      .map((d) => { const v = parseFloat(d.drain) || 0; return { et: this._d(d.data).replace(/\s*\d{4}\.?$/, ""), v, testo: this._fmt(v, 1) }; });
    const misurato = [oggi && oggi.state, a.ieri_pct, a.settimana_pct, mese && mese.state].some((v) => parseFloat(v) > 0) || giorni.some((d) => d.v > 0);
    if (!misurato) { this._html(box, `<p class="vuoto">${_esc(_t("costi_fermo_vuoto"))}</p>`); return; }
    this._html(box, righe.map(([k, v, apre]) => `<div class="row"><span>${_esc(_t(k))}</span><b>${apre && v !== "—" && this._ent(apre) ? `<button type="button" class="val" data-more="${apre}">${_esc(v)}</button>` : _esc(v)}</b></div>`).join("")
      + (giorni.length ? _grafBarre(giorni, { titolo: _t("costi_fermo_graf"), unita: "%", alt: 96, colonne: [_t("costi_l_data"), "%"] }) : "")
      + `<p class="nota">${_esc(_t("costi_fermo_nota"))}</p>`);
  }
  _treeViaggi(root) {
    const box = root.querySelector('[data-c="tree"]');
    if (!box) return;
    if (!box._vgBound) {
      box._vgBound = true;
      box.addEventListener("click", (ev) => { const b = ev.target.closest("[data-vg-giorno]"); if (b) this._vgSoloGiorno(b.dataset.vgGiorno); });
    }
    const arch = this._st(this._sid("archivio_viaggi"), this._sid("storico_giornaliero"));
    let rows = this._list(arch ? arch.entity_id : "");
    if (!rows.length) {
      const th = this._st(this._sid("trip_history"), this._leg("sensor.megane_trip_history"));
      const days = th && Array.isArray(th.attributes.days) ? th.attributes.days : [];
      rows = days.map((d) => ({ data: d.date, km: d.km, kwh_per_100km: d.kwh_100, costo_stimato: null }));
    }
    // con 3 anni di archivio rifare l'albero a ogni aggiornamento costa: solo se cambia ciò che mostra
    const fonte = arch || this._st(this._sid("trip_history"), this._leg("sensor.megane_trip_history"));
    const firma = [_loc(), this._distUnit(), this._soldi(1000), this._effUnit(), this._fmt(1000.5, 1), this._dayKey().slice(0, 4)].join("|");
    if (fonte && box._vgFonte === fonte && box._vgFirma === firma) return;
    box._vgFonte = fonte;
    box._vgFirma = firma;
    // aggrega per giorno
    const byDay = {};
    rows.forEach((r) => {
      const d = String(r.data || "");
      if (!/^\d{4}-\d{2}-\d{2}/.test(d)) return;
      const g = byDay[d] = byDay[d] || { data: d, km: 0, peso_eff: 0, n_eff: 0, costo: null };
      g.km += parseFloat(r.km || 0) || 0;
      const c = parseFloat(r.costo_stimato ?? r.costo);
      if (isFinite(c)) g.costo = (g.costo || 0) + c;
      const e = parseFloat(r.kwh_per_100km ?? r.efficienza ?? 0);
      if (!isNaN(e) && e > 0) { g.peso_eff += e; g.n_eff += 1; }
    });
    const days = Object.values(byDay).sort((a, b) => b.data.localeCompare(a.data));
    if (!days.length) { this._html(box, `<p class="vuoto">${_t("vg_nessuno")}</p>`); return; }
    const tree = {};
    days.forEach((r) => {
      const y = r.data.slice(0, 4), m = r.data.slice(5, 7);
      ((tree[y] = tree[y] || {})[m] = tree[y][m] || []).push(r);
    });
    const somma = (rs, k) => rs.reduce((a, r) => a + (r[k] || 0), 0);
    const spesa = (rs) => (rs.some((r) => r.costo !== null) ? this._soldi(somma(rs, "costo")) : "");
    const testo = (rs) => [`${rs.length} ${_pl(rs.length, "giorni")}`, this._kmTesto(somma(rs, "km")), spesa(rs)].filter(Boolean).join(" · ");
    const max = Math.max(1, ...Object.values(tree).flatMap((mesi) => Object.values(mesi).map((rs) => somma(rs, "km"))));
    this._html(box, Object.keys(tree).sort().reverse().map((y, i) => `<details class="anno" data-tk="${y}"${i ? "" : " open"}>
        <summary data-vg-k="${y}"><span class="vg-nome">${y}</span><span class="tr">${testo(Object.values(tree[y]).flat())}</span></summary>
        ${Object.keys(tree[y]).sort().reverse().map((m) => {
          const rs = tree[y][m];
          return `<details class="mese" data-tk="${y}-${m}"><summary data-vg-k="${y}-${m}"><span class="vg-nome">${_esc(NOMI_MESI()[parseInt(m, 10) - 1] || m)}</span><span class="vg-asta" aria-hidden="true"><i style="width:${Math.round(somma(rs, "km") / max * 100)}%"></i></span><span class="tr">${testo(rs)}</span></summary>
            <ul class="vg-giorni">${rs.map((r) => {
              const eff = r.n_eff ? `${this._fmtEff(r.peso_eff / r.n_eff, 1)} ${this._effUnit()}` : "";
              return `<li><button type="button" class="vg-g" data-vg-giorno="${_esc(r.data.slice(0, 10))}"><span>${_esc(this._vgData(r.data, true))}</span><span>${[`${this._fmtDist(r.km, 1)} ${this._distUnit()}`, eff, r.costo === null ? "" : this._soldi(r.costo)].filter(Boolean).join(" · ")}</span></button></li>`;
            }).join("")}</ul></details>`;
        }).join("")}
      </details>`).join(""));
  }

  _tileStats(root) {
    const s = this._st(this._sid("statistiche_viaggi"));
    if (!s) return;
    const g = (keys) => {
      let v = this._attrAny(s, keys);
      if (v === null) {
        for (const p of ["ultimi_90_giorni", "ultimi_30_giorni", "ultimi_7_giorni"]) {
          const o = s.attributes[p];
          if (o) { const x = this._attrAny({ attributes: o }, keys); if (x !== null) { v = x; break; } }
        }
      }
      const n = parseFloat(v);
      return isFinite(n) ? n : null;
    };
    const set = (id, v) => { const el = root.querySelector(`[data-t="${id}"]`); if (el) this._testo(el, v); };
    const con = (v, testo) => (v === null || v === undefined || isNaN(v) ? "—" : testo(v));
    set("tot_viaggi", con(g(["totale_viaggi", "n_trip", "viaggi"]), (v) => this._i(v)));
    set("tot_km", con(g(["km_totali", "km"]), (v) => `${this._i(this._distV(v))} ${this._distUnit()}`));
    set("eff_media", con(g(["kwh_per_100km", "efficienza_media", "kwh_100km"]) || null, (v) => `${this._fmtEff(v, 1)} ${this._effUnit()}`));
    // le ore totali, se ci sono: durata_totale_min sta solo nelle finestre degli ultimi giorni
    const min = g(["durata_totale_min", "tempo_guida"]);
    const ore = parseFloat(s.attributes.ore_guida_totali);
    set("tempo", con(isFinite(ore) ? ore : min === null ? null : min / 60, (v) => `${this._i(v)} h`));
    set("energia", con(g(["kwh_totali", "energia_usata", "kwh_totali_viaggi"]), (v) => `${this._i(v)} kWh`));
    const lr = this._st(this._sid("lista_ricariche"));
    // tutte le ricariche, come "Energia caricata" accanto: `total` segue i filtri di Ricariche
    const tutte = lr && this._attrAny(lr, ["stats"]);
    set("n_ricariche", this._i(lr ? parseFloat(tutte && tutte.n !== undefined ? tutte.n : this._attrAny(lr, ["total"])) : null));
    set("energia_caricata", con(this._num(this._sid("energia_caricata_totale")), (v) => `${this._i(v)} kWh`));
  }

  _drawSeasons(root) {
    // per stagione: media kWh/100km (barra), km, giorni, viaggi, costo e temperatura;
    // il confronto in fondo è fra l'ultimo anno con dati e il precedente
    const box = root.querySelector('[data-c="stagioni"]');
    if (!box) return;
    const hist = this._list(this._sid("storico_giornaliero"));
    const seasonOf = (m) => (m === 12 || m <= 2 ? "Inverno" : m <= 5 ? "Primavera" : m <= 8 ? "Estate" : "Autunno");
    const ord = ["Inverno", "Primavera", "Estate", "Autunno"];
    const acc = {}, perAnno = {};
    ord.forEach((s) => { acc[s] = { km: 0, kwh: 0, gg: 0, nv: 0, costo: 0 }; perAnno[s] = {}; });
    hist.forEach((d) => {
      const ds = String(d.data || "");
      const m = parseInt(ds.slice(5, 7), 10), y = parseInt(ds.slice(0, 4), 10);
      if (!m || !y) return;
      const s = seasonOf(m);
      // dic-gen-feb è un inverno solo: gennaio e febbraio appartengono all'inverno dell'anno prima
      const sy = (s === "Inverno" && m <= 2) ? y - 1 : y;
      const km = parseFloat(d.km || 0) || 0;
      const kwh = parseFloat(d.kwh || 0) || 0;
      const a = acc[s];
      a.km += km;
      a.kwh += kwh;
      a.gg += 1;
      a.nv += parseInt(d.n_trip, 10) || 0;
      a.costo += parseFloat(d.costo) || 0;
      const b = (perAnno[s][sy] = perAnno[s][sy] || { km: 0, kwh: 0 });
      b.km += km;
      b.kwh += kwh;
    });
    // temperatura media per stagione: ultimi viaggi con temperatura registrata
    const vs = this._st(this._sid("viaggi_recenti"));
    const ct = (vs && Array.isArray(vs.attributes.consumi_temp)) ? vs.attributes.consumi_temp : [];
    const tSum = { Inverno: 0, Primavera: 0, Estate: 0, Autunno: 0 };
    const tN = { Inverno: 0, Primavera: 0, Estate: 0, Autunno: 0 };
    ct.forEach((p) => {
      const m = parseInt(String(p.d || "").slice(5, 7), 10);
      const tv = parseFloat(p.t);
      if (!m || isNaN(tv)) return;
      tSum[seasonOf(m)] += tv;
      tN[seasonOf(m)] += 1;
    });
    const niente = Object.values(acc).every((a) => !(a.km > 0));
    this._vgMostra(root.querySelector('[data-vg="stag-nota"]'), !niente);
    if (niente) { this._html(box, `<p class="vuoto">${_t("vg_stag_vuoto")}</p>`); return; }
    const eff = (s) => (acc[s].km > 0 ? acc[s].kwh / acc[s].km * 100 : NaN);
    const max = Math.max(...ord.map((s) => eff(s)).filter((v) => !isNaN(v))) || 1;
    // confronto anno su anno: ultimo anno con dati vs il precedente (inverno con anno allungato)
    const delta = (s) => {
      const anni = Object.keys(perAnno[s]).filter((y) => perAnno[s][y].km > 0).sort();
      if (anni.length < 2) return null;
      const y1 = anni[anni.length - 1], y2 = anni[anni.length - 2];
      const e1 = perAnno[s][y1].kwh / perAnno[s][y1].km * 100;
      const e2 = perAnno[s][y2].kwh / perAnno[s][y2].km * 100;
      if (!(e1 > 0) || !(e2 > 0)) return null;
      return { pct: (e1 - e2) / e2 * 100, anno: y2 };
    };
    const valori = ord.map(eff).filter((v) => !isNaN(v));
    const best = valori.length ? Math.min(...valori) : NaN;
    const worst = valori.length ? Math.max(...valori) : NaN;
    this._html(box, `<div class="scorri"><table class="vg-barre"><caption class="sr">${_esc(_t("vg_h_stagioni"))}</caption><tbody>${ord.map((s) => {
      const a = acc[s], e = eff(s);
      const tv = tN[s] ? tSum[s] / tN[s] : NaN;
      const dv = delta(s);
      const colore = valori.length > 1 && e === best && e !== worst ? "var(--good)"
        : valori.length > 1 && e === worst && e !== best ? "var(--bad)" : "";
      const riga1 = [this._kmTesto(a.km)];
      const riga2 = [];
      if (a.nv > 0) riga2.push(`${this._kmTesto(a.km / a.nv)} ${_t("vg_a_viaggio")}`);
      if (!isNaN(tv)) riga2.push(`${this._fmt(tv, 1)} \u00b0C`);
      if (a.km > 0 && a.costo > 0) riga2.push(`${this._fmtMoney(a.costo / this._distV(a.km) * 100, 1)} ${this._moneyUnit()}/100${this._distUnit()}`);
      const dCls = dv ? (dv.pct < 0 ? "delta-ok" : dv.pct > 0 ? "delta-ko" : "") : "";
      const dTxt = dv ? `<br><small class="vg-s ${dCls}">${dv.pct > 0 ? "+" : ""}${this._fmt(dv.pct, 0)}% vs ${dv.anno}</small>` : "";
      return `<tr><th scope="row">${_ui(s)}${a.gg ? `<small class="vg-s">${a.gg} ${_pl(a.gg, "giorni")}${a.nv ? ` \u00b7 ${a.nv} ${_pl(a.nv, "viaggi")}` : ""}</small>` : ""}</th>`
        + `<td class="vg-b" aria-hidden="true"><i style="width:${isNaN(e) ? 0 : Math.round(e / max * 100)}%${colore ? `;background:${colore}` : ""}"></i></td>`
        + `<td class="dx">${isNaN(e) ? "\u2014" : `${this._fmtEff(e, 1)} ${this._effUnit()}`}<br><small class="vg-s">${riga1.join(" \u00b7 ")}</small>`
        + `${riga2.length ? `<br><small class="vg-s">${riga2.join(" \u00b7 ")}</small>` : ""}${dTxt}</td></tr>`;
    }).join("")}</tbody></table></div>`);
  }
  _rowsAttr(root) {
    // righe generiche: [data-attr="entityKey|attrKeys"] → testo
    root.querySelectorAll("[data-attr]").forEach((el) => {
      const [src, ...keys] = el.dataset.attr.split("|");
      let f = this._field(src);
      let s = typeof f === "string" ? this._st(f) : (f && f.entity_id ? f : null);
      if (!s) s = this._st(this._sid(src));
      let v = s ? this._attrAny(s, keys.length ? keys : [src]) : null;
      // data-nostate: senza l'attributo mostra "—" invece dello STATO del sensore
      // (lo stato è in giorni: mostrarlo come "km" dava 35096 km fasulli)
      if (v === null) v = el.dataset.nostate ? "—" : (s ? s.state : "—");
      if (typeof v === "object") v = v.rotta ? `${v.rotta} · ${this._fmt(parseFloat(v.eff ?? 0), 1)} kWh/100km` : (v.value ?? v.testo ?? JSON.stringify(v));
      if (v === "") v = "—";
      if (el.dataset.u && !isNaN(parseFloat(v))) v = this._fmt(parseFloat(v), el.dataset.dec ? Number(el.dataset.dec) : 2) + el.dataset.u;
      if (el.dataset.d) v = this._d(v);   // data-d: data ISO scritta come nel resto del pannello
      this._testo(el, String(v));
    });
  }

  static getStubConfig() {
      return { name: "Megane", car: "megane", image: "/renault_ev_center/images/custom.png" };
  }
}

const NOMI_MESI = () => _t("mesi", "Gennaio|Febbraio|Marzo|Aprile|Maggio|Giugno|Luglio|Agosto|Settembre|Ottobre|Novembre|Dicembre").split("|");
const NAV = [["p1", "adesso", "Panoramica"], ["p2", "viaggi", "Viaggi"], ["p3", "barre", "Statistiche"], ["p4", "spina", "Ricariche"],
  ["p11", "ricarica", "Wallbox"], ["p5", "batteria", "Salute batteria"], ["p6", "chiave", "Manutenzione"], ["p7", "monete", "Risparmi"],
  ["p8", "linee", "Extra"], ["p9", "ripeti", "Automazioni"], ["p12", "calendario", "Pronto per partire"], ["p10", "ingranaggio", "Impostazioni"]];
// menu a gruppi: [chiave di grp_*, icona, pagine nell'ordine]
const GRUPPI = [["adesso", "adesso", ["p1"]], ["ricarica", "ricarica", ["p11", "p4", "p12"]], ["viaggi", "viaggi", ["p2", "p3", "p8"]],
  ["auto", "auto", ["p5", "p6", "p7"]], ["imposta", "imposta", ["p9", "p10"]]];
const THEMES = [
  ["ev", "#ffd23f", "EV Center"], ["blu", "#4d8dff", "Blu Megane"], ["giallo", "#F5CB39", "Giallo R5"],
  ["verde", "#57b98a", "Verde R4"], ["aviation", "#c9d4e2", "Grigio Aviation"],
];

// NB: nome prefissato per NON ombreggiare window.CSS (romperebbe CSS.escape di altre card)
const REC_CSS = `
.app{--bg:#0d0e12;--s1:#16181e;--s2:#22252e;--line:#2c303b;--line-control:#7e8596;--txt:#f5f6f8;--muted:#abb1bf;--accent:#ffd23f;--accent-txt:#ffd23f;--accent-soft:#3a3216;--on-accent:#16130a;--good:#5fdc9a;--warn:#ffb454;--bad:#ff9186;--on-bad:#2a0805;--on-good:#06210f;--focus:#ffd23f;--d-casa:#35d0b5;--d-pubblica:#8ea5ff;--d-sole:#ff8f4a;--d-viaggio:#ffd23f;--w1:#474c5d;--w2:#20232d;--w3:#13151b;--w-txt:#f7f8fa;--w-muted:#c2c8d4;--led:#ffd23f;color-scheme:dark}
.app[data-mode="light"]{--bg:#f2f3f5;--s1:#ffffff;--s2:#eaecf0;--line:#dcdfe5;--line-control:#727885;--txt:#15171c;--muted:#4f5562;--accent:#ffd23f;--accent-txt:#6b5300;--accent-soft:#fff0b8;--on-accent:#16130a;--good:#126a3a;--warn:#8a4f00;--bad:#b3241b;--on-bad:#ffffff;--on-good:#ffffff;--focus:#6b5300;--d-casa:#0c7a69;--d-pubblica:#3557d6;--d-sole:#b04a00;--d-viaggio:#262932;--w1:#ffe88f;--w2:#ffd23f;--w3:#fcc81f;--w-txt:#16130a;--w-muted:#4a3c05;--led:#ffd23f;color-scheme:light}
.app[data-theme="blu"]{--bg:#0a0f1b;--s1:#121a2b;--s2:#1c2740;--line:#28344f;--line-control:#7687aa;--txt:#f1f5ff;--muted:#a6b3ce;--accent:#6a9fff;--accent-txt:#8fb7ff;--accent-soft:#1a2d57;--on-accent:#041129;--good:#5fdc9a;--warn:#ffb454;--bad:#ff9186;--on-bad:#2a0805;--on-good:#06210f;--focus:#8fb7ff;--d-casa:#35d0b5;--d-pubblica:#bcaeff;--d-sole:#ff9a55;--d-viaggio:#7fb0ff;--w1:#3463c4;--w2:#152c62;--w3:#0c1734;--w-txt:#f4f7ff;--w-muted:#c3d2f2;--led:#7fb0ff;color-scheme:dark}
.app[data-theme="blu"][data-mode="light"]{--bg:#eff2f8;--s1:#ffffff;--s2:#e6ebf5;--line:#d5ddeb;--line-control:#6d7790;--txt:#111827;--muted:#485267;--accent:#1f5fd0;--accent-txt:#1a52b8;--accent-soft:#dbe7fd;--on-accent:#ffffff;--good:#126a3a;--warn:#8a4f00;--bad:#b3241b;--on-bad:#ffffff;--on-good:#ffffff;--focus:#1a52b8;--d-casa:#0c7a69;--d-pubblica:#7340c8;--d-sole:#b04a00;--d-viaggio:#1f5fd0;--w1:#4a86f5;--w2:#1f5fd6;--w3:#1a51bd;--w-txt:#ffffff;--w-muted:#e6eeff;--led:#8fb9ff;color-scheme:light}
.app[data-theme="giallo"]{--bg:#12110c;--s1:#1c1a13;--s2:#29261b;--line:#363224;--line-control:#8a826c;--txt:#f8f5ea;--muted:#b8b19d;--accent:#ffe34d;--accent-txt:#ffe34d;--accent-soft:#3d3716;--on-accent:#171505;--good:#5fdc9a;--warn:#ffb454;--bad:#ff9186;--on-bad:#2a0805;--on-good:#06210f;--focus:#ffe34d;--d-casa:#35d0b5;--d-pubblica:#9db0ff;--d-sole:#ff8f4a;--d-viaggio:#ffe34d;--w1:#6d611f;--w2:#2d2810;--w3:#171509;--w-txt:#fbf8ec;--w-muted:#d3cbb0;--led:#ffe34d;color-scheme:dark}
.app[data-theme="giallo"][data-mode="light"]{--bg:#f5f4ee;--s1:#ffffff;--s2:#eeece2;--line:#e0ddd0;--line-control:#767260;--txt:#18170f;--muted:#555141;--accent:#ffe34d;--accent-txt:#655600;--accent-soft:#fff6bf;--on-accent:#171505;--good:#126a3a;--warn:#8a4f00;--bad:#b3241b;--on-bad:#ffffff;--on-good:#ffffff;--focus:#655600;--d-casa:#0c7a69;--d-pubblica:#3557d6;--d-sole:#b04a00;--d-viaggio:#2a281c;--w1:#fff4a3;--w2:#ffe34d;--w3:#f8d62f;--w-txt:#171505;--w-muted:#4a4204;--led:#ffe34d;color-scheme:light}
.app[data-theme="verde"]{--bg:#0a110d;--s1:#121c17;--s2:#1c2a23;--line:#283a32;--line-control:#768c80;--txt:#eff6f2;--muted:#a4b7ac;--accent:#63d6a0;--accent-txt:#78deae;--accent-soft:#153a2a;--on-accent:#04150c;--good:#5fdc9a;--warn:#ffb454;--bad:#ff9186;--on-bad:#2a0805;--on-good:#06210f;--focus:#78deae;--d-casa:#4cc6e6;--d-pubblica:#a8b4ff;--d-sole:#ff9a55;--d-viaggio:#78deae;--w1:#2a7355;--w2:#13382a;--w3:#0b1d15;--w-txt:#f1faf5;--w-muted:#bcd8ca;--led:#6fe3ac;color-scheme:dark}
.app[data-theme="verde"][data-mode="light"]{--bg:#eef3f0;--s1:#ffffff;--s2:#e4ece8;--line:#d2ddd7;--line-control:#68756d;--txt:#0f1a14;--muted:#45524a;--accent:#146a49;--accent-txt:#125f42;--accent-soft:#d3f0e1;--on-accent:#ffffff;--good:#126a3a;--warn:#8a4f00;--bad:#b3241b;--on-bad:#ffffff;--on-good:#ffffff;--focus:#125f42;--d-casa:#0b6b86;--d-pubblica:#4a4fc4;--d-sole:#b04a00;--d-viaggio:#146a49;--w1:#2f9a6d;--w2:#17734c;--w3:#115c3c;--w-txt:#ffffff;--w-muted:#dcf3e8;--led:#7ceab6;color-scheme:light}
.app[data-theme="aviation"]{--bg:#0f1114;--s1:#181b20;--s2:#242930;--line:#313740;--line-control:#7f8795;--txt:#f2f4f7;--muted:#abb2bd;--accent:#d3deec;--accent-txt:#d3deec;--accent-soft:#2c343f;--on-accent:#10161f;--good:#5fdc9a;--warn:#ffb454;--bad:#ff9186;--on-bad:#2a0805;--on-good:#06210f;--focus:#d3deec;--d-casa:#35d0b5;--d-pubblica:#8ea5ff;--d-sole:#ff9a55;--d-viaggio:#d3deec;--w1:#667287;--w2:#2d333e;--w3:#171a20;--w-txt:#f6f8fb;--w-muted:#c8cfda;--led:#dfe9f6;color-scheme:dark}
.app[data-theme="aviation"][data-mode="light"]{--bg:#eef0f3;--s1:#ffffff;--s2:#e5e8ed;--line:#d5d9e0;--line-control:#6b717c;--txt:#14171c;--muted:#494f5a;--accent:#35435a;--accent-txt:#303d52;--accent-soft:#dde4ee;--on-accent:#ffffff;--good:#126a3a;--warn:#8a4f00;--bad:#b3241b;--on-bad:#ffffff;--on-good:#ffffff;--focus:#303d52;--d-casa:#0c7a69;--d-pubblica:#3557d6;--d-sole:#b04a00;--d-viaggio:#35435a;--w1:#f3f7fc;--w2:#cfdae8;--w3:#bccadb;--w-txt:#12161c;--w-muted:#3b4554;--led:#dfe9f6;color-scheme:light}
:host{display:block;container:rec / inline-size;--rec-top:0px}
/* --curva: arrivi; --scatto: comandi. Un solo carattere, largo (125%) per numeri e titoli */
.app{--curva:cubic-bezier(.16,1,.3,1);--scatto:cubic-bezier(.34,1.35,.5,1);--suolo:#0a0b0e;--spento:rgba(255,255,255,.13);--f:"EV Center Sans",var(--ha-font-family-body,Roboto),"Segoe UI",system-ui,sans-serif;display:grid;grid-template-columns:minmax(0,1fr);min-height:calc(100vh - var(--rec-top));background:var(--bg);color:var(--txt);font:400 15px/1.5 var(--f);text-align:left;-webkit-font-smoothing:antialiased;accent-color:var(--accent);caret-color:var(--accent-txt);scrollbar-color:var(--line-control) transparent}
.app [hidden]{display:none!important}
.app *{box-sizing:border-box;scrollbar-width:thin}
.app ::selection{background:var(--accent);color:var(--on-accent)}
.app :focus-visible{outline:2px solid var(--focus);outline-offset:3px}
.app a{color:inherit;text-underline-offset:3px}
.app button,.app summary,.app a{-webkit-tap-highlight-color:transparent}
.ico{flex:0 0 auto;display:inline-block;vertical-align:-.2em}
.sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.muted{color:var(--muted)}
.piccolo{font-size:13px}
.nowrap{white-space:nowrap}
table,.row>b,time,.legenda{font-variant-numeric:tabular-nums}
p{margin:0}
h1,h2,h3{margin:0;font-weight:650;line-height:1.2;text-wrap:balance}
h1{overflow-wrap:anywhere;margin-bottom:20px;font-size:30px;font-weight:700;font-stretch:125%;letter-spacing:-.025em;line-height:1.1}
h1:focus{outline:none}
h1:focus-visible{outline:2px solid var(--focus)}
h2{font-size:17px;font-stretch:112%;letter-spacing:-.005em;margin-bottom:16px;display:flex;align-items:center;gap:8px}
h3{font-size:14px;color:var(--muted);margin:20px 0 8px}

/* struttura: barra laterale da 720 px di contenitore, altrimenti schede in alto e barra in basso */
.col{display:flex;flex-direction:column;min-width:0}
.main{flex:1;min-width:0;width:100%;padding:16px 12px 32px}
.page{display:none;max-width:1320px;margin:0 auto}
.page.active{display:block}
.side{display:none}
.logo{display:flex;align-items:center;gap:12px;min-width:0}
.logo .ph{width:28px;height:28px;flex:0 0 auto;color:currentColor}
.logo b{display:block;font-size:15px;font-weight:650;font-stretch:112%;line-height:1.2;overflow-wrap:anywhere}
.logo small{display:block;font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.testa{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:12px 16px 4px}
.modes{position:relative;display:flex;gap:0;flex:0 0 auto;padding:4px;border-radius:999px;background:var(--s2)}
.modes button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;min-height:36px;padding:0 12px;border:0;border-radius:999px;background:transparent;color:var(--muted);font-size:13px;font-weight:550;font-family:inherit;cursor:pointer;transition:background-color .3s var(--curva),color .3s var(--curva)}
.modes button .ico{transition:transform .5s var(--scatto)}
.modes button.on{background:var(--s1);color:var(--txt);box-shadow:0 1px 3px rgba(0,0,0,.25)}
.modes button:hover .ico{transform:rotate(25deg)}
.testa .modes .et{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.schede{position:sticky;top:var(--rec-top);z-index:5;display:flex;gap:4px;padding:4px 12px;background:var(--bg);overflow-x:auto}
.schede[hidden],.schede button[hidden]{display:none}
.schede button{flex:1 0 auto;min-height:44px;padding:0 14px;border:0;border-radius:999px;background:transparent;color:var(--muted);font-size:14px;font-weight:550;font-family:inherit;cursor:pointer;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:8px;transition:background-color .3s var(--curva),color .3s var(--curva)}
.schede button.active{color:var(--txt);font-weight:650;background:var(--s2)}
.schede button.active .ico{color:var(--accent-txt)}
/* telefono: la barra dei gruppi galleggia e il segno scorre sotto la voce scelta */
.barra{position:sticky;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:6;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:0;margin:0 8px 8px;padding:6px;border-radius:26px;background:var(--s2);box-shadow:0 12px 32px -8px rgba(0,0,0,.45)}
.barra .cursore{position:absolute;top:6px;bottom:6px;left:6px;width:calc((100% - 12px)/var(--voci,5));border-radius:20px;background:var(--s1);transform:translateX(calc(var(--posto,0)*100%));transition:transform .5s var(--curva)}
.barra button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:54px;padding:4px 2px;border:0;border-radius:20px;background:transparent;color:var(--muted);font-size:12px;font-weight:550;line-height:1.15;font-family:inherit;text-align:center;cursor:pointer;min-width:0;overflow-wrap:anywhere;transition:color .3s var(--curva)}
.barra button .ico{transition:transform .4s var(--scatto)}
.barra button.active{color:var(--txt);font-weight:650}
.barra button.active .ico{color:var(--accent-txt);transform:translateY(-1px) scale(1.08)}
@container rec (min-width:720px){
  .app{grid-template-columns:236px minmax(0,1fr)}
  .side{display:flex;flex-direction:column;gap:2px;position:sticky;top:var(--rec-top);align-self:start;height:calc(100vh - var(--rec-top));overflow-y:auto;padding:24px 12px 16px 16px}
  .side .logo{padding:0 8px 16px}
  .side .grp{display:flex;flex-direction:column;gap:2px}
  .side .grp-t{font-size:12px;font-weight:550;color:var(--muted);padding:14px 12px 4px}
  .side .grp button{position:relative;display:flex;align-items:center;gap:12px;min-height:40px;padding:4px 12px;border:0;border-radius:14px;background:transparent;color:var(--muted);font-size:14.5px;font-weight:500;font-family:inherit;text-align:left;cursor:pointer;transition:color .25s var(--curva),background-color .25s var(--curva)}
  .side .grp button .ico{transition:transform .4s var(--scatto),color .25s var(--curva)}
  .side .grp button:hover{color:var(--txt);background:color-mix(in srgb,var(--s2) 60%,transparent)}
  .side .grp button:hover .ico{transform:translateX(2px)}
  .side .grp button.active{background:var(--s2);color:var(--txt);font-weight:650}
  .side .grp button.active .ico{color:var(--accent-txt)}
  /* il segno scorre da una voce all'altra (posizione da _segno) */
  .side.scorre .grp button.active{background:transparent}
  .side>.cursore{position:absolute;top:0;left:16px;right:12px;height:var(--ch,40px);border-radius:14px;background:var(--s2);transform:translateY(var(--cy,0));transition:transform .5s var(--curva),height .5s var(--curva)}
  .side .modes{margin-top:auto}
  .side .modes button{flex:1}
  .testa,.schede,.barra{display:none}
  .main{padding:28px 28px 56px 16px}
  h1{font-size:36px;margin-bottom:24px}
}
.side>.cursore{pointer-events:none}
@container rec (max-width:719px){.side>.cursore{display:none}}
@media (pointer:coarse){.side .grp button,.modes button{min-height:44px}}
/* la carica sempre in vista, su ogni pagina */
.mini{display:flex;flex-direction:column;gap:8px;margin:0 0 4px;padding:12px;border-radius:18px;background:var(--s1)}
.mini p{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:13px;color:var(--muted)}
.mini b{color:var(--txt);font-size:20px;font-weight:700;font-stretch:125%;letter-spacing:-.02em;line-height:1}
.mini .bar{height:12px;margin:0}
.testa .mini{flex-direction:row;align-items:center;gap:8px;margin:0 0 0 auto;padding:6px 12px;border-radius:999px}
.testa .mini p{gap:6px}
.testa .mini b{font-size:15px}
.testa .mini .bar,.testa .mini .km{display:none}

/* sezione: una superficie, mai dentro un'altra */
.sez{min-width:0;margin-top:16px;padding:20px 16px;border-radius:22px;background:var(--s1)}
@container rec (min-width:720px){.sez{padding:24px;border-radius:26px}}
.grid{display:grid;grid-template-columns:minmax(0,1fr);gap:0 16px;align-items:stretch}
.grid>*{min-width:0}
@container rec (min-width:920px){.grid.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid.g4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container rec (min-width:1100px){.grid.g3{grid-template-columns:repeat(3,minmax(0,1fr))}}

/* riga dato */
.row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 16px;min-height:40px;padding:8px 0;border-bottom:1px solid var(--line)}
.row:last-child{border-bottom:0}
.row>span:first-child{color:var(--muted)}
.row>b{margin-left:auto;font-weight:600;text-align:right;min-width:0;overflow-wrap:anywhere}
.row.totale>span:first-child,.row.totale>b{color:var(--txt);font-weight:650}

/* numero */
.big,.tile .v,.num .v,.p1-verdetto,.costi-num,.vg-grande b,.ric-wb-kw b,.enorme,.vg-somma b{font-family:"EV Center Cifre",var(--f);font-stretch:125%;font-weight:700;letter-spacing:-.025em}
.big{font-size:32px;line-height:1.1}
.big small{font-size:14px;font-weight:550;color:var(--muted)}
.tiles,.numeri{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:20px 24px;margin:0 0 8px}
.tile{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left}
button.tile{cursor:pointer;padding:4px 0 8px;border-bottom:1px solid var(--line-control);border-radius:0}
button.tile:hover{background:var(--s2)}
.tile .v,.num .v{font-size:20px;line-height:1.2;overflow-wrap:anywhere}
.tile .l,.num .l{font-size:13px;line-height:1.35;color:var(--muted);overflow-wrap:anywhere}
.num{display:flex;flex-direction:column;gap:4px;min-width:0}
.num .v{font-size:28px}
.numeri.sei{grid-template-columns:repeat(2,minmax(0,1fr))}
.numeri.tre{grid-template-columns:repeat(auto-fill,minmax(116px,1fr))}
@container rec (min-width:560px){.numeri.sei{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container rec (min-width:1200px){.numeri.sei{grid-template-columns:repeat(6,minmax(0,1fr))}}

/* pulsante: tono pieno senza bordo; .primario (accento), .pericolo, .icona, .testo, .grande */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:8px 18px;border:1px solid transparent;border-radius:14px;background:var(--s2);color:var(--txt);font-size:14.5px;font-weight:600;line-height:1.2;font-family:inherit;text-align:center;cursor:pointer;transition:background-color .2s var(--curva),transform .35s var(--scatto),box-shadow .3s var(--curva)}
.btn .ico{transition:transform .35s var(--scatto)}
.btn:hover{background:color-mix(in srgb,var(--txt) 16%,var(--s2))}
.btn:hover .ico{transform:scale(1.12)}
.btn:active{transform:scale(.96)}
.btn:disabled,.btn[aria-disabled="true"]{opacity:.55;cursor:default;transform:none}
.btn.primario{background:var(--accent);border-color:transparent;color:var(--on-accent);font-weight:650}
.btn.primario:hover{background:color-mix(in srgb,var(--accent) 86%,var(--txt));box-shadow:0 10px 24px -12px var(--accent)}
.btn.pericolo{background:color-mix(in srgb,var(--bad) 13%,var(--s1));color:var(--bad)}
.btn.pericolo:hover{background:color-mix(in srgb,var(--bad) 22%,var(--s1))}
.btn.pericolo.pieno,.btn.ferma{background:var(--bad);color:var(--on-bad)}
.btn.avvia{background:var(--good);color:var(--on-good)}
.btn.grande{flex:1;min-height:52px;padding:8px 22px;border-radius:18px;font-size:16px;font-weight:650}
.btn.icona{width:40px;padding:0;border-radius:12px}
@container rec (max-width:479px){.btn.grande{padding:8px 12px;font-size:15px}}
.btn.testo{background:none;color:var(--txt);padding:8px 4px;text-decoration:underline;text-decoration-color:var(--line-control);text-underline-offset:4px}
.btn.testo:hover{text-decoration-color:currentColor}
.azioni-riga{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.esito{min-height:20px;font-size:13px;color:var(--muted)}
.stato .esito:empty{min-height:0}
.esito.errore{color:var(--bad)}
#toast:not(.errore)::before,.esito:not(:empty):not(.errore)::before{content:"";display:inline-block;width:5px;height:10px;margin:0 10px 1px 2px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.stato.senza-dati .carica-num,.stato.senza-dati .batteria [data-c="batteria"],.stato.senza-dati .tacca{display:none}
.gomme{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:32px;max-width:520px}
.val{display:inline;padding:0;margin:0;border:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-align:inherit;cursor:pointer;border-radius:6px}
.val:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.clk{cursor:pointer}
.clk:hover{text-decoration:underline;text-underline-offset:4px}
@container rec (max-width:719px){.btn{min-height:44px}.btn.icona{width:44px}button.val{min-height:44px;min-width:44px}}
@media (pointer:coarse){.btn{min-height:44px}.btn.icona{width:44px}button.val{min-height:44px;min-width:44px}}

/* campo */
.app input,.app select,.app textarea{min-width:0;max-width:100%;min-height:42px;padding:8px 12px;border:1px solid var(--line-control);border-radius:12px;background:var(--s2);color:var(--txt);font-size:14.5px;font-weight:500;font-family:inherit;font-variant-numeric:tabular-nums;transition:border-color .2s var(--curva),box-shadow .2s var(--curva)}
.app input:hover:not(:disabled),.app select:hover:not(:disabled),.app textarea:hover:not(:disabled){border-color:var(--txt)}
.app textarea{width:100%;resize:vertical}
.app input:disabled,.app select:disabled,.app textarea:disabled{border-style:dashed;background:transparent;color:var(--muted);cursor:default}
.app input[type=range]{flex:1;width:100%;min-width:120px;padding:0;border:0;background:transparent}
.app input[type=checkbox],.app input[type=radio]{min-height:0;width:20px;height:20px;padding:0}
@container rec (max-width:719px){.app input,.app select{min-height:44px}}
.inp{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:48px;padding:4px 0}
.inp>span:first-child{flex:1 1 90px;color:var(--muted)}
.inp input{width:10em}
.inp select{flex:1 1 11em}
.inp select[data-lang]{flex-basis:15em}
.inp>b{font-weight:600}
.u{min-width:3ch;font-size:13px;color:var(--muted)}
.campi{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px}
.campo{display:flex;flex-direction:column;gap:6px;min-width:0;font-size:13px;color:var(--muted)}
.campo.largo{flex:1 1 200px}

/* interruttore: il pallino si allunga mentre lo premi */
.switch{position:relative;display:inline-block;flex:0 0 auto;width:48px;height:28px}
.side:not(.scorre)>.cursore{display:none}
.app .switch input{position:absolute;top:-8px;left:-2px;width:52px;height:44px;margin:0;opacity:0;z-index:1;cursor:pointer}
.switch input+span{position:absolute;inset:0;border:1px solid var(--line-control);border-radius:999px;background:var(--s2);transition:background-color .25s var(--curva),border-color .25s var(--curva)}
.switch input+span::after{content:"";position:absolute;top:4px;left:4px;width:18px;height:18px;border-radius:999px;background:var(--muted);transition:transform .4s var(--scatto),width .25s var(--curva),background-color .25s var(--curva)}
.switch input:active+span::after{width:23px}
.switch input:checked+span{background:var(--accent);border-color:var(--accent-txt)}
.switch input:checked+span::after{transform:translateX(20px);background:var(--on-accent)}
.switch input:checked:active+span::after{transform:translateX(15px)}
.switch input:focus-visible+span{outline:2px solid var(--focus);outline-offset:3px}
.switch input:disabled+span{opacity:.55}

/* chip */
.chip{display:inline-flex;align-items:center;gap:4px;min-height:24px;padding:4px 10px;border:0;border-radius:999px;background:var(--s2);color:var(--txt);font-size:13px;font-weight:600;font-family:inherit}
.chip.ok{color:var(--good)}
.chip.warn{color:var(--warn)}
.chip.bad{color:var(--bad)}
button.chip{min-width:40px;min-height:36px;justify-content:center;border:1px solid var(--line-control);background:transparent;cursor:pointer;transition:background-color .2s var(--curva),color .2s var(--curva),transform .35s var(--scatto)}
button.chip:active{transform:scale(.94)}
button.chip.on{border-color:var(--accent-txt);background:var(--accent);color:var(--on-accent)}
.giorni{display:flex;flex-wrap:wrap;gap:4px}
@container rec (max-width:719px){button.chip{min-width:44px;min-height:44px}}

/* avviso, vuoto, nota */
.avvisi{margin-bottom:16px}
.avvisi:empty{display:none}
.avvisi .lista{display:grid;gap:8px}
.avviso{display:flex;align-items:center;gap:12px;width:100%;min-height:52px;padding:10px 16px;border:0;border-radius:18px;background:color-mix(in srgb,var(--warn) 13%,var(--s1));color:var(--txt);font-size:14.5px;font-weight:550;font-family:inherit;text-align:left}
.avviso.bad{background:color-mix(in srgb,var(--bad) 14%,var(--s1))}
.avviso>.ico{color:var(--warn)}
.avviso.bad>.ico{color:var(--bad)}
.avviso>.ico:last-child{color:var(--muted);transition:transform .35s var(--scatto)}
.avviso>span{flex:1;min-width:0}
button.avviso{cursor:pointer}
button.avviso:hover>.ico:last-child{transform:translateX(4px)}
.vuoto{max-width:68ch;padding:8px 0;color:var(--muted);font-size:14px;font-weight:400}
.note,.nota{max-width:68ch;margin-top:8px;color:var(--muted);font-size:13px;line-height:1.55}
.nota b,.note b{color:var(--txt);font-weight:600}

/* dettaglio apribile */
details.apri>summary,.app details>summary{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 0;color:var(--txt);font-weight:600;cursor:pointer;list-style:none;border-radius:8px}
.app details.apri>summary:hover{text-decoration:underline;text-underline-offset:4px}
.app details>summary::-webkit-details-marker{display:none}
.app details>summary::before{content:"";flex:0 0 auto;width:7px;height:7px;margin:0 2px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .35s var(--scatto)}
.app details[open]>summary::before{transform:rotate(45deg)}
@container rec (max-width:719px){.app details>summary{min-height:44px}}

/* striscia LED: 40 segmenti da 2,5%. È sempre su fondo nero, come il pavimento del palco */
.bar{position:relative;height:16px;margin-top:8px;padding:3px;overflow:hidden;border-radius:7px;background:var(--suolo)}
.bar::before{content:"";position:absolute;inset:3px;border-radius:3px;background:var(--spento)}
.bar i{position:relative;display:block;height:100%;border-radius:3px 0 0 3px;background:var(--led);transition:width .9s var(--curva)}
/* gli spazi fra i segmenti stanno sopra alla luce: così combaciano sempre */
.bar::after{content:"";position:absolute;inset:3px;background:linear-gradient(90deg,transparent calc(100% - 2px),var(--suolo) 0) 0 0/2.5% 100%}

/* tabella: diventa elenco sotto 720 px (l'etichetta di cella la mette _rifinisci) */
.scorri{max-width:100%;overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px}
th{padding:8px;border-bottom:1px solid var(--line-control);color:var(--muted);font-size:13px;font-weight:550;text-align:left;vertical-align:bottom}
td{padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top;text-align:left;white-space:nowrap}
td:has(br),td:has(.nota),td[colspan]{white-space:normal}
/* la prima cella di ogni riga è la sua intestazione (th scope=row) e si legge come le altre */
th[scope="row"]{padding:10px 8px;border-bottom:1px solid var(--line);color:var(--txt);font-size:inherit;font-weight:500;text-align:left;vertical-align:top;white-space:nowrap}
th[scope="row"]:has(br),th[scope="row"]:has(.nota),th[scope="row"][colspan]{white-space:normal}
.app details.anno>summary,.app details.mese>summary{color:var(--txt)}
th.dx,td.dx{text-align:right}
tr.totrow td,tr.totrow th{font-weight:650}
.td-azioni{white-space:nowrap;text-align:right}
@container rec (max-width:719px){
  .main table,.main tbody{display:block}
  .main tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 16px;padding:12px 0;border-bottom:1px solid var(--line)}
  .main tr:has(th:not([scope="row"])){display:none}
  .main td,.main td.dx,.main th[scope="row"]{display:block;min-width:0;padding:0;border:0;text-align:left;overflow-wrap:anywhere;white-space:normal}
  .main td:first-child,.main th[scope="row"]:first-child{grid-column:1/-1;font-weight:650}
  .main td[data-et]:not(:first-child)::before{content:attr(data-et);display:block;color:var(--muted);font-size:13px;font-weight:400}
  .main td:empty{display:none}
}

/* grafici: l'ultima barra (oggi, questo mese) è piena, le altre più quiete */
.graf{margin:0}
.graf .barre{display:flex;align-items:flex-end;gap:6px;height:var(--alt,120px);padding-top:20px}
.graf .colonna{position:relative;flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;height:100%}
.graf .colonna i{display:block;width:100%;max-width:56px;min-height:2px;border-radius:8px 8px 3px 3px;background:var(--line-control);transition:height .6s var(--curva)}
.graf .colonna:last-child i{background:var(--d-viaggio)}
.graf .colonna b{margin-bottom:4px;font-size:13px;font-weight:600;line-height:1.4;white-space:nowrap}
.graf .etichette{display:flex;gap:6px;padding-top:8px}
.graf .etichette span{flex:1;min-width:0;overflow:hidden;color:var(--muted);font-size:13px;text-align:center;white-space:nowrap}
.graf svg.linee{display:block;width:100%;height:var(--alt,120px);overflow:visible}
.impilata{display:flex;height:20px;gap:3px;overflow:hidden;border-radius:8px;background:var(--s2)}
.impilata i{display:block;height:100%;border-radius:3px}
.legenda{display:flex;flex-direction:column;gap:6px;margin-top:12px;font-size:14px}
.legenda div{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}
.legenda i{flex:0 0 auto;width:12px;height:12px;border-radius:4px}
.legenda span:nth-of-type(1){flex:1 0 auto;color:var(--muted)}

/* asse delle 24 ore e tracciato della giornata */
.tracciato{position:relative;width:100%;min-width:0}
.tracciato svg{display:block;width:100%;overflow:visible;font:500 12px var(--f);font-variant-numeric:tabular-nums}
.tracciato text{fill:var(--txt);paint-order:stroke;stroke:var(--tr-sfondo,var(--s1));stroke-width:3px;stroke-linejoin:round}
.tracciato text.tr-muto{fill:var(--muted)}
.tracciato text.tr-adesso{fill:var(--accent-txt);font-weight:700}
.tracciato text.tr-nome{font-weight:650}
.asse-ora{stroke:var(--line);stroke-width:1;shape-rendering:crispEdges}
.asse-forte{stroke:var(--line-control);stroke-width:1;shape-rendering:crispEdges}
.tr-base{stroke:var(--line);stroke-width:1}
.tr-auto{fill:none;stroke:var(--txt);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
.tr-salto{fill:none;stroke:var(--muted);stroke-width:1.5;stroke-dasharray:2 3}
.tr-futuro{fill:none;stroke:var(--muted);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:1 7}
.tr-ora{stroke:var(--accent-txt);stroke-width:2}
.tr-nodo{fill:var(--tr-sfondo,var(--s1));stroke:var(--txt);stroke-width:2.5}
.tr-carica{stroke-width:8;fill:none}
.tr-carica.casa{stroke:var(--d-casa)}
.tr-carica.pubblica{stroke:var(--d-pubblica);stroke-dasharray:7 2}
.tr-carica.sole{stroke:var(--d-sole);stroke-dasharray:2 2}
.tr-carica.prevista{stroke-dasharray:3 3;opacity:.75}
.tr-gse{fill:var(--s2)}
.tr-programma{stroke:var(--d-viaggio);stroke-width:2;fill:none}
.tr-frase{margin-top:8px}
/* tracciato della giornata: notte, soste, viaggi, ricariche a fascia, futuro */
.tr-notte{fill:var(--bg);opacity:.75}
.tr-sosta{fill:none;stroke:var(--line-control);stroke-width:5;stroke-linecap:round}
.tr-viaggio{fill:none;stroke:var(--d-viaggio);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.tr-fascia.casa{fill:var(--d-casa);stroke:var(--d-casa)}
.tr-fascia.pubblica{fill:var(--d-pubblica);stroke:var(--d-pubblica)}
.tr-fascia.sole{fill:var(--d-sole);stroke:var(--d-sole)}
.tr-fascia.ignota{fill:var(--muted);stroke:var(--muted)}
.tr-fascia.prevista{fill-opacity:.28;stroke-width:1.5;stroke-dasharray:4 3}
.tr-fascia.programmata{fill:none;stroke-width:1.5;stroke-dasharray:4 3}
.tr-trama{fill:none;stroke:var(--tr-sfondo,var(--s1));stroke-width:14;opacity:.6}
.tr-trama.pubblica{stroke-dasharray:2 4}
.tr-trama.sole{stroke-dasharray:1 2}
.tr-capo{fill:var(--tr-sfondo,var(--s1));stroke:var(--d-viaggio);stroke-width:2.5}
.tr-qui{fill:var(--accent);stroke:var(--txt);stroke-width:2.5}
.tracciato text.tr-km{fill:var(--accent-txt);font-weight:650}
.tracciato text.tr-ev{font-weight:650}
.eventi{list-style:none;margin:4px 0 0;padding:0}
.eventi li{display:grid;grid-template-columns:12px minmax(0,9.5em) minmax(0,1fr);gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--line)}
.eventi li>i{width:12px;height:12px;margin-top:5px;border-radius:4px;background:var(--muted)}
.eventi li>i.viaggio{background:var(--d-viaggio)}
.eventi li>i.casa{background:var(--d-casa)}
.eventi li>i.pubblica{background:var(--d-pubblica)}
.eventi li>i.sole{background:var(--d-sole)}
.eventi li:last-child{border-bottom:0}
.eventi time{color:var(--muted)}
/* in poco spazio l'ora sta sopra il fatto */
@container rec (max-width:479px){.eventi li{grid-template-columns:12px minmax(0,1fr);gap:0 8px}.eventi li>:not(i){grid-column:2;min-width:0;overflow-wrap:anywhere}}
.eventi li.futuro{color:var(--muted)}

/* sul tocco i valori restano da 44 px senza accavallarsi fra le righe */
@container rec (max-width:719px){.row{min-height:44px}.row button.val{margin-block:-8px}}
.mapbox{height:240px;overflow:hidden;border-radius:18px;background:var(--s2)}

/* ricariche: calendario sopra l'elenco sotto 920 px */
.due-col{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}
@container rec (min-width:920px){.due-col{grid-template-columns:minmax(240px,290px) minmax(0,1fr);gap:28px}}
.cal{max-width:340px;font-size:13px}
.cal-testa{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.cal-griglia{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;text-align:center}
.cal-griglia>span{color:var(--muted);font-size:12px}
.cal-griglia button{min-height:40px;padding:2px 0;border:1px solid transparent;border-radius:11px;background:transparent;color:var(--txt);font-size:13px;font-weight:450;font-family:inherit;cursor:pointer;transition:background-color .2s var(--curva)}
.cal-griglia button:hover{background:var(--s2)}
.cal-griglia button.piena{background:var(--s2);font-weight:650}
.cal-griglia button.oggi{border-color:var(--accent-txt)}
.cal-griglia button.scelto{background:var(--accent);border-color:var(--accent-txt);color:var(--on-accent)}
.cal-griglia button small{display:block;font-size:12px;line-height:1;color:inherit}
.cal-piede{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}

/* dialogo di conferma e avvisi a scomparsa */
input::placeholder,textarea::placeholder{color:var(--muted);opacity:1}
dialog{width:calc(100% - 32px);max-width:460px;padding:28px;border:0;border-radius:28px;background:var(--s1);color:var(--txt);text-align:left;box-shadow:0 32px 80px -16px rgba(0,0,0,.6);transition:opacity .35s var(--curva),transform .45s var(--curva)}
dialog::backdrop{background:rgba(6,7,10,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
@starting-style{dialog[open]{opacity:0;transform:translateY(24px) scale(.96)}}
dialog h2{margin-bottom:8px;font-size:20px}
dialog .azioni-riga{justify-content:flex-end;margin-top:24px}
.toastbox{position:sticky;bottom:92px;z-index:20;height:0}
#toast{position:absolute;bottom:0;left:50%;width:max-content;max-width:min(520px,calc(100% - 24px));transform:translate(-50%,16px) scale(.96);padding:14px 22px;border-radius:20px;background:var(--txt);color:var(--bg);font-weight:600;text-align:center;opacity:0;pointer-events:none;box-shadow:0 16px 40px -12px rgba(0,0,0,.5);transition:opacity .3s var(--curva),transform .5s var(--scatto)}
#toast.show{opacity:1;transform:translate(-50%,0)}
#toast.errore{background:var(--bad);color:var(--on-bad)}
#toast:empty{display:none}
@container rec (min-width:720px){.toastbox{bottom:24px}}

.palette{display:flex;flex-wrap:wrap;gap:8px}
.palette .btn.active{border-color:var(--accent);background:var(--accent-soft)}
.sw{flex:0 0 auto;width:14px;height:14px;border-radius:999px}
.ver{font-size:12px;opacity:.75}
@media (forced-colors:active){
  .bar i,.impilata i,.legenda i,.graf .colonna i,.batteria .tacca{background:CanvasText;forced-color-adjust:none}
  .bar{border:1px solid CanvasText}
  .switch input+span::after{background:CanvasText}
  .switch input:checked+span{background:Highlight}
  .tracciato text{fill:CanvasText;stroke:Canvas}
  .tr-auto,.tr-salto,.tr-futuro,.tr-carica,.tr-programma,.tr-nodo{stroke:CanvasText}
  .tr-ora{stroke:Highlight}
  .tr-gse{fill:none;stroke:GrayText}
  .tr-sosta,.tr-viaggio{stroke:CanvasText}
  .tr-notte{fill:none}
  .tr-fascia{fill:CanvasText;stroke:CanvasText;forced-color-adjust:none}
  .tr-fascia.prevista,.tr-fascia.programmata{fill:none}
  .tr-qui{fill:Highlight;stroke:CanvasText}
  .tr-capo{fill:Canvas;stroke:CanvasText}
}

/* == p1 == */
/* IL PALCO: l'auto su un pavimento LED che è la batteria. In scuro le luci sono basse, in chiaro il fondale è pieno.
   --b carica, --t obiettivo, --vel secondi di un giro d'onda (dalla potenza), --px --py puntatore (-1..1) */
.palco{overflow:hidden;border-radius:26px;background:var(--s1)}
.scena{--b:0;--t:0;--vel:2.6s;--px:0;--py:0;container:scena / inline-size;position:relative;isolation:isolate;display:flex;flex-direction:column;gap:18px;overflow:hidden;min-height:500px;padding:20px 18px 286px;color:var(--w-txt);background:linear-gradient(180deg,var(--w2),var(--w3) 78%)}
/* il faro sul fondale segue il puntatore */
.scena::before{content:"";position:absolute;z-index:-3;inset:-20%;background:radial-gradient(38% 52% at 62% 50%,var(--w1),transparent);transform:translate(calc(var(--px)*3%),calc(var(--py)*3%));transition:transform .6s var(--curva)}
/* il riverbero dei LED accesi sul fondale */
.scena::after{content:"";position:absolute;z-index:-2;right:0;bottom:104px;left:0;height:120px;background:linear-gradient(90deg,var(--led) calc(var(--b)*1% - 8%),transparent calc(var(--b)*1% + 6%));opacity:.2;-webkit-mask:linear-gradient(0deg,#000,transparent);mask:linear-gradient(0deg,#000,transparent)}
.app[data-mode="light"] .scena::after{display:none}
.scena>.frase{position:relative;z-index:2;font-size:19px;font-weight:600;font-stretch:112%;line-height:1.25;letter-spacing:-.01em;text-wrap:balance}
.scena>.carica-num{position:relative;z-index:-1;display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;transform:translateX(calc(var(--px)*6px));transition:transform .6s var(--curva)}
.enorme{position:relative;display:flex;flex-wrap:wrap;align-items:flex-start;font-size:112px;line-height:.8;letter-spacing:-.05em;white-space:nowrap}
.enorme .val,.enorme .val>span{display:block;line-height:inherit}
.enorme .val:hover{text-decoration:none}
.enorme [data-c="batt-pct"]{margin:.02em 0 0 .08em;font-size:.36em;line-height:1;letter-spacing:0;color:var(--w-muted)}
.autonomia{font-size:22px;font-weight:700;font-stretch:125%;letter-spacing:-.02em;line-height:1.2}
.autonomia small{margin-left:6px;color:var(--w-muted);font-size:14px;font-weight:500;font-stretch:100%;letter-spacing:0}
.scena :focus-visible{outline-color:var(--w-txt)}
/* l'auto poggia sul pavimento */
.scena>.stato-foto{position:absolute;right:2%;bottom:52px;left:6%;height:236px;display:flex;align-items:flex-end;justify-content:center;transform:translate(calc(var(--px)*-9px),calc(var(--py)*-3px));transition:transform .5s var(--curva);pointer-events:none}
.scena>.stato-foto::before{content:"";position:absolute;right:4%;bottom:-10px;left:4%;height:34px;background:radial-gradient(closest-side,rgba(0,0,0,.7),transparent)}
.stato-foto img{position:relative;display:block;width:100%;height:100%;object-fit:contain;object-position:50% 100%}
/* una foto con lo sfondo (non scontornata) resta una foto: incorniciata, sopra il pavimento */
.stato-foto.quadro::before{display:none}
.stato-foto.quadro img{width:auto;max-width:86%;height:88%;margin-bottom:24px;border-radius:20px;object-fit:cover}
.stato-foto .senza{color:var(--w-muted);padding-bottom:48px}
.stato-foto .senza .ico{width:120px;height:120px}
/* pavimento */
.scena>.batteria{position:absolute;z-index:-1;right:0;bottom:0;left:0;height:104px;perspective:460px;perspective-origin:50% -34px;background:linear-gradient(180deg,#1b1d24,var(--suolo) 55%)}
.scena>.batteria .piano{position:absolute;right:2.5%;bottom:14px;left:2.5%;height:196px;transform:rotateX(66deg);transform-origin:50% 100%}
.piano>[data-c="batteria"]{height:100%}
.scena .bar{height:100%;margin:0;padding:0;border-radius:6px;background:none;overflow:visible}
.scena .bar::before{inset:0;border-radius:6px;background:rgba(255,255,255,.1)}
.scena .bar i{overflow:hidden;border-radius:6px 0 0 6px;box-shadow:0 0 44px -6px var(--led)}
.scena .bar::after{inset:0;background:linear-gradient(90deg,transparent calc(100% - 4px),var(--suolo) 0) 0 0/2.5% 100%,linear-gradient(0deg,transparent calc(100% - 7px),var(--suolo) 0) 0 0/100% 25%}
/* la carica che arriva: le file si accendono una dopo l'altra fra quanto c'è e l'obiettivo */
.scena .onda{position:absolute;top:0;bottom:0;left:calc(var(--b)*1%);width:calc(max(3,var(--t) - var(--b))*1%);overflow:hidden;opacity:0}
.scena .onda::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--led) 70%,#fff 96%,transparent);transform:translateX(-101%)}
.scena .bar i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%);opacity:0;transform:translateX(-60%)}
.scena.in-carica .onda{opacity:.85}
.scena.in-carica .onda::before{animation:onda var(--vel) var(--curva) infinite}
.scena.in-carica .bar i::after{opacity:1;animation:corri var(--vel) linear infinite}
/* in viaggio le file scorrono sotto l'auto */
.scena.in-viaggio .bar::after{animation:strada 1.1s linear infinite}
@keyframes onda{0%{transform:translateX(-101%)}70%,100%{transform:translateX(101%)}}
@keyframes corri{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
@keyframes strada{from{background-position:0 0,0 0}to{background-position:0 0,0 -49px}}
.batteria .tacca{position:absolute;top:-5%;bottom:-5%;width:6px;margin-left:-3px;border-radius:3px;background:#fff;box-shadow:0 0 0 3px var(--suolo)}
/* i comandi si vedono anche sul palco: fari, onde del clacson, aria, luce dati */
.fx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.fx>*{position:absolute;opacity:0}
.fx .lampo{inset:0;background:radial-gradient(46% 60% at 58% 62%,rgba(255,255,255,.85),transparent)}
.fx .cerchio{left:58%;top:62%;width:220px;height:220px;margin:-110px 0 0 -110px;border:3px solid var(--w-txt);border-radius:999px}
.fx .aria{top:-10%;bottom:-10%;left:-45%;width:45%;background:linear-gradient(100deg,transparent,rgba(150,220,255,.55),rgba(255,255,255,.6),transparent)}
.fx .raggio{left:0;right:0;top:-20%;height:20%;background:linear-gradient(180deg,transparent,var(--w-txt));opacity:0}
.scena[data-fx="flash"] .lampo{animation:lampo 1.3s ease-in-out}
.scena[data-fx="horn"] .cerchio{animation:cerchio 1.2s var(--curva)}
.scena[data-fx="horn"] .cerchio+.cerchio{animation-delay:.18s}
.scena[data-fx="horn"] .stato-foto img{animation:scossa .5s linear}
.scena[data-fx="ac"] .aria{animation:aria 1.6s var(--curva)}
.scena[data-fx="refresh_car"] .raggio{animation:raggio 1.3s ease-in-out}
.scena[data-fx="charge"] .bar i,.scena[data-fx="charge_stop"] .bar i{animation:impulso 1.2s var(--curva)}
@keyframes lampo{0%,45%,100%{opacity:0}18%,66%{opacity:1}}
@keyframes cerchio{0%{opacity:.8;transform:scale(.4)}100%{opacity:0;transform:scale(2.4)}}
@keyframes scossa{0%,100%{transform:none}20%,60%{transform:translateX(-3px)}40%,80%{transform:translateX(3px)}}
@keyframes aria{0%{opacity:0;transform:none}25%{opacity:1}100%{opacity:0;transform:translateX(360%)}}
@keyframes raggio{0%{opacity:0;transform:none}15%,80%{opacity:.35}100%{opacity:0;transform:translateY(600%)}}
@keyframes impulso{0%{filter:none}30%{filter:brightness(1.8)}100%{filter:none}}
/* plancia: comandi e fatti sotto il palco */
.plancia{display:grid;gap:20px;padding:18px 16px 16px}
.stato-azioni{display:flex;flex-direction:column;gap:12px;min-width:0}
.p1-principali{display:flex;flex-wrap:wrap;gap:8px}
.p1-principali .btn{flex:1 1 max-content;min-width:0}
.stato-azioni .coppia{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(9em,100%),1fr));gap:8px}
.stato-azioni .btn{min-height:44px}
.stato-azioni .btn.grande{min-height:52px}
.stato-azioni .trova>p{margin-bottom:4px;color:var(--muted);font-size:13px}
/* vuoto non occupa posto, ma resta nell'albero: una regione che compare già piena non si annuncia */
.stato-azioni .esito:empty{position:absolute;width:1px;height:1px;min-height:0;overflow:hidden;clip-path:inset(50%)}
.p1-fatti{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(112px,100%),1fr));gap:16px;margin:0}
.p1-fatti>div{min-width:0}
.p1-fatti dt{color:var(--muted);font-size:13px;overflow-wrap:anywhere}
.p1-fatti dd{margin:0;font-size:17px;font-weight:650;font-stretch:112%;overflow-wrap:anywhere}
.aggiornato{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;color:var(--muted);font-size:13px}
.aggiornato.vecchio>span{color:var(--warn)}
.aggiornato>span:empty{display:none}
.aggiornato .btn.testo{font-size:13px;min-height:32px}
.aggiornato .btn.testo:active .ico{transform:rotate(360deg)}
@container rec (max-width:719px){.autonomia button.val{margin-block:-8px 0}.aggiornato .btn.testo{min-height:44px}}
@media (pointer:coarse){.autonomia button.val{margin-block:-8px 0}.aggiornato .btn.testo{min-height:44px}}
@container rec (min-width:720px){
  .scena{min-height:440px;padding:30px 32px 148px;gap:24px}
  .scena>.frase{max-width:min(25em,56%);font-size:22px}
  .scena>.carica-num{margin-top:auto;gap:16px}
  .enorme{font-size:clamp(128px,18cqi,210px)}
  .autonomia{font-size:26px}
  .autonomia small{display:block;margin:2px 0 0;font-size:15px}
  .scena>.stato-foto{right:1.5%;bottom:40px;left:auto;width:60%;height:300px}
  .scena>.batteria{height:128px;perspective-origin:50% -48px}
  .scena>.batteria .piano{bottom:20px;height:250px}
  .scena::after{bottom:128px}
  .plancia{padding:22px 28px 20px}
}
@container rec (min-width:1000px){
  .scena{min-height:480px}
  .scena>.frase{font-size:26px}
  .scena>.stato-foto{height:370px;width:63%}
  .autonomia small{display:inline;margin:0 0 0 6px}
  .stato-azioni{flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:24px}
  .p1-principali .btn{flex:0 0 auto;min-width:11.5em}
  .stato-azioni .trova{display:flex;align-items:center;gap:12px;margin-left:auto}
  .stato-azioni .trova>p{margin:0}
  .stato-azioni .coppia{display:flex}
  .stato-azioni .esito{flex-basis:100%}
}
@media (forced-colors:active){.scena{border:1px solid CanvasText}.scena .bar{border:1px solid CanvasText}.scena .bar::after,.scena .bar::before,.scena::after{display:none}}

/* il mosaico: ogni dato nella forma che gli somiglia */
.mosaico{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;margin-top:12px}
.mosaico .sez{margin:0}
.p1-lato{display:grid;gap:inherit;min-width:0;align-content:stretch}
@container rec (min-width:640px){.mosaico{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}.mosaico>.intera{grid-column:1/-1}}
/* due colonne: mappa e gomme prendono la riga intera, il riquadro dopo riempie il posto libero */
@container rec (min-width:640px) and (max-width:1079px){.mosaico{grid-auto-flow:dense}.mosaico>.p1-posizione,.mosaico>.p1-lato{grid-column:1/-1}.mosaico>.p1-lato{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}}
@container rec (min-width:1080px){.mosaico{grid-template-columns:repeat(12,minmax(0,1fr))}.mosaico>.terzo{grid-column:span 4}.mosaico>.p1-automazioni{grid-column:span 3}.mosaico>.p1-km{grid-column:span 5}.mosaico>.p1-posizione{grid-column:span 7}.mosaico>.p1-lato{grid-column:span 5}}
.mosaico .sez{display:flex;flex-direction:column}
.mosaico .sez>.p1-vai,.mosaico .sez>.p1-vie{margin-top:auto;padding-top:12px}

/* la giornata: la superficie del tracciato */
.p1-giornata{--tr-sfondo:var(--s1)}
.p1-testa{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 16px;margin-bottom:12px}
.p1-testa h2{margin:0}
.p1-legenda{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0;padding:0;list-style:none;color:var(--muted);font-size:13px}
.p1-legenda li{display:flex;align-items:center;gap:8px}
.p1-legenda svg{flex:0 0 auto}
.p1-giornata .vuoto:empty{display:none}
/* la griglia resta sotto ai dati: filetti più quieti */
.p1-giornata .asse-ora{stroke:color-mix(in srgb,var(--line) 45%,var(--s1))}
.p1-giornata .asse-forte{stroke:var(--line)}
.tr-clima{stroke:var(--muted);stroke-width:2}
.p1-giornata details.apri{margin-top:4px}

/* oggi e mese */
.numeri.p1-numeri{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 16px;align-items:start}
/* bottone o testo, il numero sta alla stessa altezza */
#p1 .num>.v{display:flex;align-items:center;min-height:28px}
/* al tocco il bersaglio si allarga senza spostare né coprire le scritte */
#p1 .num>button.v{position:relative;min-height:28px}
#p1 .p1-fatti button.val{position:relative;min-height:0}
#p1 .num>button.v::after{content:"";position:absolute;inset:-8px 0}
#p1 .p1-fatti button.val::after{content:"";position:absolute;inset:-12px 0}
.p1-numeri .num .v{font-size:23px}
.p1-numeri .p1-mese .v{color:var(--accent-txt)}
@container rec (min-width:640px){.numeri.p1-numeri{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container rec (min-width:1080px){.numeri.p1-numeri{grid-template-columns:repeat(6,minmax(0,1fr))}}
/* efficienza: un numero guida, gli altri a coppie */
.numeri.p1-eff{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.p1-eff .num .v{font-size:19px}
.p1-eff .num:first-child{grid-column:1/-1}
.p1-eff .num:first-child{gap:8px}
.p1-eff .num:first-child .v{font-size:46px;line-height:1;min-height:46px}
.p1-eff .num:first-child .v span{display:block;line-height:1}

/* pronto per partire: la risposta è il colore del riquadro */
.p1-pronto{transition:background-color .5s var(--curva)}
.p1-pronto .segno{display:grid;place-items:center;width:64px;height:64px;margin-bottom:20px;border-radius:22px;background:var(--s2);color:var(--muted)}
.p1-pronto .segno .ico{width:34px;height:34px;stroke-width:2.2}
.p1-pronto .p1-verdetto{font-size:26px;line-height:1.12}
.p1-pronto.si{background:color-mix(in srgb,var(--good) 17%,var(--s1))}
.p1-pronto.si .segno{background:var(--good);color:var(--on-good)}
.p1-pronto.no{background:color-mix(in srgb,var(--warn) 16%,var(--s1))}
.p1-pronto.no .segno{background:var(--warn);color:#201200}
.app[data-mode="light"] .p1-pronto.no .segno{color:#fff}
.p1-pronto .p1-sotto{color:var(--txt);font-size:14px}

.p1-serve{margin-top:auto;padding-top:24px;font-size:14px}
.p1-serve p{display:flex;justify-content:space-between;gap:12px;margin-top:10px}
.p1-serve .ric-livello .bar{height:20px;border-radius:8px}
.p1-serve .ric-tacca{height:30px}
.p1-pronto>.p1-serve+.p1-vai{margin-top:0}

/* ultima ricarica: da quanto a quanto */
.p1-salto{margin:0 0 12px}
.p1-salto .bar{height:22px;margin:0}
.p1-salto .bar i{margin-left:calc(var(--da)*1%);width:calc((var(--a) - var(--da))*1%);border-radius:0;background:var(--d-casa)}
.app[data-mode="light"] .p1-salto .bar i{background:#35d0b5}
.p1-salto .bar .prima{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)*var(--da)/100);background:rgba(255,255,255,.34)}

/* risparmio: di che cosa è fatto */
.p1-parti{display:flex;gap:3px;height:22px;margin:8px 0 8px;overflow:hidden;border-radius:8px}
.p1-parti i{min-width:4px;border-radius:3px}
.p1-parti .q1,.p1-q.q1{background:var(--d-viaggio)}
.p1-parti .q2,.p1-q.q2{background:var(--d-casa)}
.p1-parti .q3,.p1-q.q3{background:var(--d-pubblica)}
.p1-q{display:inline-block;width:12px;height:12px;margin-right:8px;border-radius:4px;vertical-align:-1px}
.p1-risp .p1-verdetto{font-size:36px;line-height:1.1}

/* la colonna della posizione arriva in fondo come quella accanto: cresce la mappa */
#p1 .vuoto{overflow-wrap:anywhere}
.p1-posizione>*{flex:none}
#p1 .p1-posizione>.mapbox{flex:1 0 260px;height:auto;display:flex;flex-direction:column}
.p1-posizione>.mapbox>*{flex:1;min-height:0}
.p1-verdetto{margin:0 0 4px;font-size:24px;line-height:1.2;overflow-wrap:anywhere}
.p1-verdetto b{font-weight:inherit}
.p1-verdetto .val{min-height:0}
.p1-auto .row>span:first-child{display:flex;align-items:center;gap:12px;color:var(--txt);font-weight:500}
.p1-auto .row>span:first-child::before{content:"";flex:0 0 auto;width:10px;height:10px;border-radius:999px;background:var(--good)}
.p1-sotto{color:var(--muted);font-size:14px;line-height:1.55;overflow-wrap:anywhere}
.p1-vai{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;min-height:36px;margin-top:8px;padding:4px 0;border:0;border-radius:8px;background:none;color:var(--txt);font-size:14.5px;font-weight:650;line-height:1.2;font-family:inherit;text-decoration:underline;text-decoration-color:var(--line-control);text-underline-offset:4px;cursor:pointer}
.p1-vai .ico{transition:transform .35s var(--scatto)}
.p1-vai:hover{text-decoration-color:currentColor}
.p1-vai:hover .ico{transform:translateX(4px)}
.p1-vie{display:flex;flex-wrap:wrap;column-gap:24px}
@container rec (max-width:719px){.p1-vai{min-height:44px;margin-top:4px}}
@media (pointer:coarse){.p1-vai{min-height:44px}}
.p1-posizione .mapbox{margin:16px 0 12px}
.p1-tappa{display:grid;grid-template-columns:minmax(7.5em,auto) minmax(0,1fr);gap:12px;padding:6px 0;border-bottom:1px solid var(--line);font-size:14px}
.p1-tappa:last-child{border-bottom:0}
.p1-tappa time{color:var(--muted)}
.p1-tappa span{text-align:right;overflow-wrap:anywhere}

/* gomme: i valori stanno dove sono le ruote */
#p1 .p1-gomme{position:relative;max-width:none;grid-template-columns:minmax(0,1fr) 112px minmax(0,1fr);gap:36px 16px;align-items:center;padding:12px 0}
#p1 .p1-gomme::before{content:"";grid-column:2;grid-row:1/span 2;align-self:stretch;min-height:190px;background:var(--line-control);-webkit-mask:var(--pianta) center/contain no-repeat;mask:var(--pianta) center/contain no-repeat}
#p1 .p1-gomme .row{border:0;min-height:0;padding:0;font-size:14px}
#p1 .p1-gomme .row>b{font-size:21px;font-weight:700;font-stretch:125%;letter-spacing:-.02em}
#p1 .p1-gomme .row{flex-direction:column;justify-content:flex-start;align-items:flex-start;gap:4px}
#p1 .p1-gomme .row>b{margin-left:0;text-align:left}
#p1 .p1-gomme .row:nth-child(odd){grid-column:1;align-items:flex-end}
#p1 .p1-gomme .row:nth-child(odd)>b{text-align:right}
#p1 .p1-gomme .row:nth-child(even){grid-column:3}
.p1-gomme{--pianta:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 112 200' fill='none' stroke='%23000' stroke-width='3' stroke-linejoin='round'%3E%3Cpath d='M56 6c20 0 32 6 35 22l3 40v78c0 24-3 34-10 40-6 5-16 8-28 8s-22-3-28-8c-7-6-10-16-10-40V68l3-40C24 12 36 6 56 6z'/%3E%3Cpath d='M28 74c8-9 18-12 28-12s20 3 28 12l-6 20c-7-3-14-4-22-4s-15 1-22 4zM33 168c7 5 14 7 23 7s16-2 23-7l-4-15c-6 2-12 3-19 3s-13-1-19-3zM34 94v59M78 94v59'/%3E%3Cpath fill='%23000' d='M8 36h8v32H8zM96 36h8v32h-8zM8 132h8v32H8zM96 132h8v32h-8z'/%3E%3C/svg%3E")}
.p1-bassa{display:inline-flex;flex-direction:column;align-items:inherit;gap:2px;color:var(--bad)}
#p1 .p1-gomme .row:nth-child(odd) .p1-bassa{align-items:flex-end}
.p1-bassa small{display:inline-flex;align-items:center;gap:4px;font-size:13px;font-weight:600;font-stretch:100%;letter-spacing:0}
@media (forced-colors:active){#p1 .p1-gomme::before{background:CanvasText;forced-color-adjust:none}}

/* scadenze: più è vicina, più la barra è corta */
.p1-sc .row{position:relative;padding:8px 0 16px}
.p1-sc .conto{position:absolute;right:0;bottom:6px;left:0;height:4px;border-radius:999px;background:var(--s2);overflow:hidden}
.p1-sc .conto i{display:block;height:100%;width:calc(var(--q)*100%);min-width:6px;border-radius:999px;background:var(--line-control)}
.p1-sc .conto.warn i{background:var(--warn)}
.p1-sc .conto.bad i{background:var(--bad)}
.p1-sc .row{border-bottom:0}
.p1-stato-bad,.p1-stato-warn{display:inline-flex;align-items:center;gap:8px}
.p1-stato-bad{color:var(--bad)}
.p1-stato-warn{color:var(--warn)}
.p1-km .graf{margin-top:auto}
.p1-km .graf .etichette{gap:0}
.p1-km .graf .etichette span{font-size:12px;overflow:visible}
.p1-km>[data-c="km7"]{flex:1;display:flex;flex-direction:column}
/* == ricarica == */
#p4 .app a,#p4 details.apri>summary,#p9 details.apri>summary,#p11 details.apri>summary,#p12 details.apri>summary{color:var(--txt)}
#p4 .btn.testo,#p9 .btn.testo,#p11 .btn.testo,#p12 .btn.testo{color:var(--txt)}
.ric-eroe{min-width:0;padding:32px;border-radius:26px;background:var(--s1)}
.ric-frase{max-width:30ch;font-size:26px;font-weight:650;font-stretch:112%;letter-spacing:-.015em;line-height:1.2;text-wrap:balance}
.ric-sotto{margin-top:4px;color:var(--muted);font-size:13px}
.ric-tr{margin:16px 0 0}
.ric-tr:empty{display:none}
.ric-tr text{stroke:var(--s1)}
.ric-smart,.ric-p9>*{min-width:0}
.ric-banda{fill:var(--d-casa)}
.ric-smart{margin-bottom:24px}
.ric-smart[hidden]{display:none}
.sm-avviso{margin-top:8px;color:var(--warn);font-size:13px;font-weight:550}
.sm-ora{fill:var(--s2);stroke:var(--line-control);stroke-width:1}
.sm-ora.stima{stroke-dasharray:3 3}
.sm-ora.scelta{fill:var(--d-casa);stroke:none}
.ric-leg i.scelta,.ric-leg i.altra{width:12px;height:12px;border-radius:2px;background:var(--d-casa)}
.ric-leg i.altra{background:var(--s2);border:1px solid var(--line-control)}
.ric-leg i.attesa{border-style:dashed}
.ric-leg [hidden],.ric-leg[hidden]{display:none}
.sm-azioni{margin-top:16px}
.sm-scelte{margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
.sm-scelte .campo{margin-top:16px}
.sm-scelte input[type=number]{width:6em}
.sm-modi{display:flex;flex-wrap:wrap;gap:8px}
.sm-modi button{min-width:7em;min-height:40px;padding:0 16px;border:1px solid var(--line-control);border-radius:999px;background:transparent;color:var(--muted);font:500 13px/1.2 inherit;font-family:inherit;cursor:pointer}
.sm-modi button[aria-pressed="true"]{border-color:var(--txt);color:var(--txt);box-shadow:inset 0 0 0 1px var(--txt)}
.ric-smart>details{margin-top:16px}
@media (pointer:coarse){.sm-modi button{min-height:44px}}
@container rec (max-width:719px){.sm-modi button{flex:1 1 0;min-width:0;min-height:44px}}
@media (forced-colors:active){.sm-ora{fill:Canvas;stroke:CanvasText}.sm-ora.scelta{fill:Highlight}.sm-modi button[aria-pressed="true"]{outline:2px solid Highlight}}
.ric-banda.spenta{fill:var(--s2);stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 4}
.ric-tr text.ric-in{fill:var(--s1);stroke:none;font-weight:600}
.ric-tr text.ric-in.spenta{fill:var(--muted)}
.ric-leg{display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:8px;color:var(--muted);font-size:13px}
.ric-leg span{display:inline-flex;align-items:center;gap:8px}
.ric-leg i{flex:0 0 auto;width:10px;height:10px;border-radius:999px;background:var(--d-viaggio)}
.ric-leg i.stima{background:none;border:2px solid var(--d-viaggio)}
.ric-leg i.banda{width:18px;height:8px;border-radius:2px;background:var(--d-casa)}
.ric-leg i.ora{width:2px;height:14px;border-radius:0;background:var(--accent-txt)}
.ric-parti{stroke:var(--txt);stroke-width:2;shape-rendering:crispEdges}
.ric-campi{display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px 20px;margin-top:16px}
.ric-campi .campo input[type=time]{width:8.5em}
.ric-campi .campo input[type=number]{width:6em}
.ric-u{display:flex;align-items:center;gap:8px}
.ric-spunta{display:flex;align-items:center;gap:8px;min-height:36px;font-weight:550;cursor:pointer}
.ric-giorni{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;max-width:360px;margin-top:12px}
#p9 .ric-giorni button.chip{min-width:0;min-height:36px;font-size:13px}
#p9 .ric-giorni button.chip.on{background:var(--accent-soft);border-color:var(--accent-txt);color:var(--txt);font-weight:600}
.ric-salva{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:16px}
.ric-mod:not(.sporco) [data-ric-annulla]{display:none}
.ric-mod.sporco .ric-primo{background:var(--accent);border-color:var(--accent-txt);color:var(--on-accent);font-weight:600}
.ric-sporco{color:var(--warn);font-size:13px;font-weight:550}
.ric-sporco:empty{display:none}
.ric-p9{display:grid;grid-template-columns:minmax(0,1fr);gap:0 16px;align-items:stretch}
.ric-p9>*{min-width:0}
@container rec (min-width:920px){.ric-p9{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:"clima notifiche" "auto notifiche";grid-template-rows:auto 1fr}.ric-a-clima{grid-area:clima}.ric-a-notifiche{grid-area:notifiche}.ric-a-auto{grid-area:auto}}
.ric-azione{display:flex;align-items:center;gap:8px;margin-left:auto}
.ric-azione input[type=time]{width:8.5em}
.ric-bassa{border-top:1px solid var(--line)}
.ric-bassa>.row{border-bottom:0}
.ric-come{display:block}
@container rec (max-width:719px){.ric-eroe{padding:20px 16px;border-radius:22px}#p9 .ric-giorni button.chip{min-height:44px}.ric-spunta{min-height:44px}.ric-campi .campo{flex:1 1 8.5em}.ric-campi .ric-spunta{flex:1 1 100%}}
@media (pointer:coarse){.ric-spunta{min-height:44px}#p9 .ric-giorni button.chip{min-height:44px}}
@media (forced-colors:active){.ric-banda{fill:CanvasText}.ric-banda.spenta{fill:none;stroke:CanvasText}.ric-parti{stroke:CanvasText}.ric-tr text.ric-in{fill:Canvas}}
.ric-pronto{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
@container rec (min-width:920px){.ric-pronto{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);grid-template-areas:"verdetto serve" "programma serve";column-gap:48px}.ric-verdetto-box{grid-area:verdetto}.ric-serve{grid-area:serve}.ric-programma{grid-area:programma;align-self:end}}
.ric-verdetto{display:flex;align-items:center;gap:20px;font-size:38px;font-weight:700;font-stretch:125%;letter-spacing:-.03em;line-height:1.05;text-wrap:balance}
.ric-verdetto [data-c="ric-icona"]{display:grid;place-items:center;flex:0 0 auto;width:72px;height:72px;border-radius:24px;background:var(--s2)}
.ric-verdetto .ico{width:38px;height:38px;stroke-width:2.2}
.ric-pronto.pronto{background:color-mix(in srgb,var(--good) 13%,var(--s1))}
.ric-pronto.da-caricare{background:color-mix(in srgb,var(--warn) 13%,var(--s1))}
.ric-pronto.pronto .ric-verdetto [data-c="ric-icona"]{background:var(--good)}
.ric-pronto.da-caricare .ric-verdetto [data-c="ric-icona"]{background:var(--warn)}
@container rec (max-width:719px){.ric-verdetto{font-size:28px;gap:14px}.ric-verdetto [data-c="ric-icona"]{width:56px;height:56px;border-radius:18px}}
.ric-verdetto>span:last-child{min-width:0;overflow-wrap:anywhere}
.ric-verdetto .ico{color:var(--muted)}
.ric-pronto.pronto .ric-verdetto .ico{color:var(--on-good)}
.ric-pronto.da-caricare .ric-verdetto .ico{color:#201200}
.app[data-mode="light"] .ric-pronto.da-caricare .ric-verdetto .ico{color:#fff}
.ric-pronto.da-caricare .ric-livello .bar i{background:#ffb454}
.ric-partenza{display:flex;flex-direction:column;margin-top:20px}
.ric-partenza span{color:var(--muted);font-size:13px}
.ric-partenza b{font-size:30px;font-weight:700;font-stretch:125%;letter-spacing:-.025em;line-height:1.2}
.ric-livello{position:relative;margin-top:8px}
.ric-livello .bar{height:26px;margin-top:0;border-radius:9px}
.ric-tacca{position:absolute;top:-5px;width:4px;height:36px;margin-left:-2px;border-radius:2px;background:var(--txt);box-shadow:0 0 0 3px var(--s1)}
.ric-programma{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
.ric-programma p{color:var(--muted)}
.ric-sett{margin-top:4px}
/* alone largo quanto uno spazio: le linee delle ore non attraversano le scritte */
.ric-sett text{stroke:var(--s1);stroke-width:8px}
.ric-sett text.ric-su{stroke:var(--s2)}
@media (forced-colors:active){.ric-sett text,.ric-sett text.ric-su{stroke:Canvas}}
.ric-prossimo{fill:var(--s2)}
.ric-banda.tenue{opacity:.45}
.ric-punto{fill:var(--d-viaggio);stroke:var(--s1);stroke-width:2}
.ric-punto.stima{fill:var(--s1);stroke:var(--d-viaggio);stroke-width:2.5}
.ric-sett text .ric-ora{font-weight:600}
.ric-due{display:grid;grid-template-columns:minmax(0,1fr);gap:0 16px;align-items:stretch}
.ric-due>*{min-width:0}
@container rec (min-width:920px){.ric-due{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ric-due .bar{margin:8px 0}
@media (forced-colors:active){.ric-punto{fill:CanvasText;stroke:Canvas}.ric-punto.stima{fill:Canvas;stroke:CanvasText}.ric-tacca{background:CanvasText;forced-color-adjust:none}.ric-prossimo{fill:none;stroke:Highlight}}
.ric-wb{display:grid;grid-template-columns:minmax(0,1fr);gap:24px}
@container rec (min-width:920px){.ric-wb{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:40px;align-items:start}}
.ric-wb>*,.ric-wb-lato>*{min-width:0}
.ric-wb-lato{display:flex;flex-direction:column;gap:20px}
.ric-wb-sess .num .v{font-size:26px}
/* la durata (es. 1 h 25 min) sta su una riga: se due colonne non bastano, una */
.ric-wb-sess .numeri.tre{grid-template-columns:repeat(auto-fill,minmax(min(100%,10em),1fr))}
.ric-wb-testa{display:flex;flex-wrap:wrap-reverse;align-items:center;justify-content:space-between;gap:16px}
.ric-wb-testa>div{flex:1 1 0;min-width:min(100%,11em)}
.ric-wb-testa img{flex:0 0 auto;width:150px;height:188px;object-fit:contain}
.ric-wb-parola{font-size:20px;font-weight:600}
.ric-wb-kw{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin-top:4px}
.ric-wb-kw b{overflow-wrap:anywhere;font-size:clamp(40px,11.5cqi,60px);letter-spacing:-.045em;line-height:1}
.ric-wb-kw span{color:var(--muted);font-size:13px}
.ric-wb .ric-livello{margin-top:24px}
.ric-wb .ric-livello .bar{height:44px;border-radius:14px;padding:5px}
.ric-wb .ric-livello .bar::before,.ric-wb .ric-livello .bar::after{inset:5px}
.ric-wb .ric-tacca{height:54px}
/* in carica la luce corre lungo la striscia */
.ric-wb .ric-livello .bar i{overflow:hidden}
.ric-wb .ric-livello .bar i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 40%,rgba(255,255,255,.8) 50%,transparent 60%);opacity:0;transform:translateX(-60%)}
.ric-wb.in-carica .ric-livello .bar i::after{opacity:1;animation:corri 2.4s linear infinite}
.ric-estremi{display:flex;flex-wrap:wrap;gap:4px 20px;margin-top:8px;color:var(--muted);font-size:13px}
.ric-estremi b{color:var(--txt);font-size:14px}
.ric-wb-azioni{margin-top:16px}
#p11 .btn.grande{min-width:8em}
#p11 .btn.avvia,#p11 .btn.ferma{background:var(--s2);color:var(--txt)}
#p11 .btn.avvia:hover,#p11 .btn.ferma:hover{background:color-mix(in srgb,var(--txt) 16%,var(--s2))}
#p11 .btn.avvia.primario{background:var(--accent);color:var(--on-accent)}
.ric-wb .esito:empty{min-height:0}
.ric-wb-guasto{margin-top:4px;color:var(--warn);font-size:13px}
.ric-wb-guasto:empty{display:none}
.ric-wb .ric-programma{margin-top:12px;gap:4px 12px;font-size:13px}
#p11 .ric-corrente .inp{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px}
#p11 .ric-corrente .inp b{font-size:34px;font-weight:700;font-stretch:125%;letter-spacing:-.025em;line-height:1}
#p11 .ric-corrente .inp input[type=range]{grid-column:1/-1;width:100%;min-height:44px}
.ric-auto-testa{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ric-auto-testa h2{margin:0}
.ric-auto-testa+*{margin-top:8px}
.ric-stato-riga{margin:8px 0 4px;color:var(--muted)}
.ric-stato-riga b{color:var(--txt);font-weight:600;white-space:nowrap}
.ric-stato-riga b[data-wb="gse_fascia"]{white-space:normal}
@container rec (max-width:719px){.ric-wb-testa img{width:76px;height:96px}}
.ric-periodi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
@container rec (min-width:920px){.ric-periodi{grid-template-columns:repeat(4,minmax(0,1fr))}}
.ric-periodi button.tile{padding:8px 12px 12px;border:1px solid var(--line-control);border-radius:8px}
.ric-periodi button.tile[aria-pressed="true"]{border-color:var(--accent-txt);background:var(--accent-soft);box-shadow:inset 0 -3px 0 var(--accent-txt)}
.ric-periodi .v{font-size:30px;line-height:1.15}
.ric-periodi .nota{margin:0}
.ric-periodi [data-f]{pointer-events:none}
.ric-manuale{margin:0 0 16px}
.app details.ric-manuale>summary{display:inline-flex;min-height:42px;padding:0 18px;border:1px solid transparent;border-radius:14px;background:var(--s2);color:var(--txt);transition:background-color .2s var(--curva)}
.app details.ric-manuale>summary:hover{background:color-mix(in srgb,var(--txt) 16%,var(--s2));text-decoration:none}
.app details.ric-manuale>summary::before{display:none}
.app details.ric-manuale[open]>summary{border-color:var(--txt)}
.ric-form{margin-top:12px}
.ric-manuale.modifica>summary .ico{display:none}
.ric-campi-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,10em),1fr));gap:12px 16px}
.ric-campi-form .campo[data-ric="largo"]{grid-column:1/-1}
.ric-campi-form input,.ric-campi-form select,.ric-filtri input,.ric-filtri select{width:100%}
.ric-filtri{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,1.6fr);gap:12px}
.ric-attivo{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;min-height:36px;margin:8px 0;color:var(--muted);font-size:13px}
.ric-lista{margin-top:4px}
@container rec (min-width:920px){.due-col.ric-lista{display:flex;flex-wrap:wrap;align-items:flex-start;gap:24px}.ric-lista>:first-child{flex:0 1 17.3em;min-width:0}.ric-lista>:last-child{flex:1 1 20em;min-width:0}}
#p4 .ric-tab .dx{text-align:right}
.ric-tab td,.ric-tab th[scope="row"]{vertical-align:middle}
.ric-tab .ric-quando{font-variant-numeric:tabular-nums;white-space:nowrap}
.ric-tab td.ric-tipo{white-space:normal}
.ric-dove{color:var(--muted);font-size:13px;font-weight:400}
.ric-az{text-align:right}
.ric-az .ric-det-b{margin-right:4px;font-size:13px}
.ric-det-b .ico{transition:transform .16s var(--curva)}
.ric-det-b[aria-expanded="true"] .ico{transform:rotate(90deg)}
.ric-az-b{display:inline-flex;gap:4px;vertical-align:middle}
.ric-tab tr.ric-r.aperta td,.ric-tab tr.ric-r.aperta th{border-bottom-color:transparent}
.ric-tab tr.ric-det td{padding:0 8px 12px;white-space:normal}
.ric-det dl{display:flex;flex-wrap:wrap;gap:8px 28px;margin:0}
.ric-det dt{color:var(--muted);font-size:13px}
.ric-det dd{margin:0;font-weight:550}
.ric-tab tr.totrow td,.ric-tab tr.totrow th{border-top:1px solid var(--line-control);border-bottom:0}
.ric-riepilogo{margin-top:20px}
.ric-riepilogo .num .v{font-size:20px}
@container rec (max-width:1099px){.ric-filtri{grid-template-columns:repeat(2,minmax(0,1fr))}.ric-filtri .ric-cerca{grid-column:1/-1}}
@container rec (max-width:719px){
.app details.ric-manuale>summary{display:flex;justify-content:center;min-height:44px}
}

.ric-tabbox{container:rictab / inline-size}
/* spazio giusto per la tabella intera: Dettagli resta come sola freccia (il nome è nell'aria-label) */
@container rictab (min-width:560px) and (max-width:679px){#p4 .ric-tab .ric-det-b{width:36px;margin:0;padding:0}#p4 .ric-tab .ric-det-b .et{display:none}#p4 .ric-tab .ric-az .btn.icona{width:36px}#p4 .ric-tab .ric-az .btn{vertical-align:middle}#p4 .ric-tab .ric-az-b{gap:4px}}
@container rictab (max-width:559px){
#p4 .ric-tab,#p4 .ric-tab tbody{display:block}
#p4 .ric-tab tr:has(th:not([scope="row"])){display:none}
#p4 .ric-tab tr.ric-r{display:grid;grid-template-columns:minmax(0,1fr) auto 44px;gap:4px 8px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
#p4 .ric-tab td,#p4 .ric-tab th[scope="row"]{display:block;padding:0;border:0}
#p4 .ric-tab td::before{display:none}
#p4 .ric-tab th.ric-quando{grid-column:1;grid-row:1;font-weight:600}
#p4 .ric-tab td.ric-costo{grid-column:2;grid-row:1;font-size:16px}
#p4 .ric-tab td.ric-tipo{grid-column:1;grid-row:2;color:var(--muted);font-weight:400}
#p4 .ric-tab td.ric-kwh{grid-column:2;grid-row:2;color:var(--muted)}
#p4 .ric-tab td.ric-az{display:contents}
#p4 .ric-tab .ric-det-b{grid-column:3;grid-row:1/span 2;width:44px;margin:0;padding:0}
#p4 .ric-tab .ric-det-b .et{display:none}
#p4 .ric-tab .ric-az-b{grid-column:1/-1;grid-row:3;justify-content:flex-end;gap:8px;margin-top:8px}
#p4 .ric-tab tr.ric-r:not(.aperta) .ric-az-b{display:none}
#p4 .ric-tab tr.ric-det:not([hidden]){display:block;padding:0 0 12px}
#p4 .ric-tab tr.totrow{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 16px;padding:12px 0;border-top:1px solid var(--line-control)}
#p4 .ric-tab tr.totrow td:last-child{display:none}
#p4 .ric-tab tr.totrow td,#p4 .ric-tab tr.totrow th{grid-column:auto}
#p4 .ric-tab tr.ric-vuota{display:block;padding:12px 0}
#p4 .ric-tab tr.ric-det td{display:block}
}
@container rec (max-width:719px){#p4 .cal-griglia button{min-height:44px}}
@media (pointer:coarse){.app details.ric-manuale>summary{min-height:44px}#p4 .cal-griglia button{min-height:44px}}

/* == viaggi == */
.vg-somma{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 36px;margin:0 0 20px;color:var(--muted);font-size:15px}
.vg-somma b{color:var(--txt);font-size:34px;font-weight:700;font-stretch:125%;letter-spacing:-.03em;line-height:1.1}
.vg-corso{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px;margin:0 0 16px;padding:24px;border-radius:26px;background:var(--accent-soft)}
.vg-corso-testo{flex:1 1 260px;min-width:0}
.vg-corso h2{margin-bottom:8px}
.vg-corso-km{margin:12px 0 0;color:var(--muted);font-size:13px}
.vg-corso-km b{margin-right:8px;color:var(--txt);font-size:28px;font-weight:600}
.vg-tratta{list-style:none;margin:0;padding:0;line-height:24px}
.vg-tratta li{display:grid;grid-template-columns:3.6em 16px minmax(0,1fr);column-gap:8px}
.vg-tratta time{color:var(--muted);font-size:13px;white-space:nowrap}
.vg-punto{position:relative}
.vg-punto::before{content:"";position:absolute;left:3px;top:7px;box-sizing:border-box;width:10px;height:10px;border:2px solid var(--d-viaggio);border-radius:999px}
.vg-tratta li+li .vg-punto::before{background:var(--d-viaggio)}
.vg-tratta li:first-child .vg-punto::after{content:"";position:absolute;left:7px;top:17px;width:2px;height:calc(100% - 10px);background:var(--d-viaggio)}
.vg-tratta li+li .vg-punto.adesso::before{border-color:var(--accent-txt);background:var(--accent)}
.vg-luogo{min-width:0;overflow-wrap:anywhere}
.vg-luogo b{font-weight:550}
.vg-luogo small{margin-left:8px;color:var(--muted);font-size:13px}
.vg-barra{display:flex;flex-wrap:wrap;align-items:flex-start;gap:4px 20px}
.app .vg-barra .vg-cerca{flex:0 1 340px}
@container rec (max-width:719px){.app .vg-barra .vg-cerca{flex:1 1 100%;min-height:44px}}
.app .vg-filtri>summary{color:var(--txt)}
.vg-filtri[open]{flex-basis:100%}
.vg-filtri .campi{padding:4px 0 8px}
.app .vg-filtri .btn.testo{color:var(--txt)}
.vg-stato{margin:12px 0 4px;color:var(--muted);font-size:13px}
.main table.vg-tab{font-size:14px}
.main table.vg-tab td,.main table.vg-tab th[scope="row"]{padding:12px 12px 12px 0;vertical-align:top}
.main table.vg-tab th.vg-percorso{width:100%;white-space:normal}
.main table.vg-tab td:last-child,.main table.vg-tab th:last-child{padding-right:0}
.main table.vg-tab th{padding:8px 12px 8px 0}
.vg-n{display:block;font-size:17px;font-weight:650;font-stretch:112%}
.vg-s{display:block;color:var(--muted);font-size:13px}
.main table.vg-tab tr.vg-giorno th{padding:20px 0 8px;color:var(--txt);font-size:14px;font-weight:600}
.vg-giorno th span+span{float:right;color:var(--muted);font-weight:400;font-size:13px}
.vg-det{display:none}
.vg-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px 12px;margin:8px 0 4px;font-size:13px}
.vg-dl dt{color:var(--muted);font-size:13px}
.vg-dl dd{margin:0}
.vg-dl .largo{grid-column:1/-1}
@container rec (max-width:999px){
  .main table.vg-tab,.main table.vg-tab tbody{display:block}
  .main table.vg-tab thead{display:none}
  .main table.vg-tab tr.vg-giorno{display:block;padding:0;border:0}
  .main table.vg-tab tr.vg-giorno th{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 12px;padding:16px 0 4px}
  .main table.vg-tab tr.vg-viaggio{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto 36px;grid-template-rows:auto 1fr;grid-template-areas:"tratta km apri" "tratta spesa apri";column-gap:8px;padding:8px 0;border-bottom:1px solid var(--line)}
  .main table.vg-tab tr.vg-viaggio td,.main table.vg-tab tr.vg-viaggio th{display:block;min-width:0;padding:0;border:0}
  .main table.vg-tab td[data-et]::before{content:none}
  .main table.vg-tab th.vg-percorso{grid-area:tratta;width:auto;font-weight:400}
  .main table.vg-tab td.vg-km{grid-area:km;text-align:right}
  .main table.vg-tab td.vg-spesa{grid-area:spesa;text-align:right;font-size:13px}
  .main table.vg-tab tr.vg-viaggio td.vg-batt,.main table.vg-tab tr.vg-viaggio td.vg-en,.main table.vg-tab td.vg-km .vg-s{display:none}
  .vg-luogo small{display:none}
  .vg-det{display:block}
  .app .vg-det>summary{position:absolute;top:4px;right:-4px;justify-content:center;width:40px;min-height:48px;color:var(--muted)}
}
.vg-arch summary{gap:8px 12px}
.vg-arch .vg-nome{flex:0 0 6.5em}
.vg-arch .tr{margin-left:auto;color:var(--muted);font-size:13px;font-weight:400;text-align:right}
.vg-asta{flex:1 1 40px;height:8px;border-radius:999px;background:var(--s2);overflow:hidden}
.vg-asta i{display:block;height:100%;background:var(--d-viaggio)}
.vg-arch details.mese{padding-left:16px}
.vg-giorni{list-style:none;margin:0 0 8px;padding:0 0 0 16px}
.vg-giorni li{border-bottom:1px solid var(--line)}
.vg-g{display:flex;justify-content:space-between;gap:12px;width:100%;min-height:36px;padding:8px 4px;border:0;background:none;color:var(--txt);font-size:14px;font-weight:400;font-family:inherit;text-align:left;cursor:pointer}
.vg-g:hover{background:var(--s2)}
.vg-g span+span{color:var(--muted);text-align:right}
@container rec (max-width:719px){
  .vg-g{min-height:44px}
  .vg-asta{display:none}
}
@media (forced-colors:active){
  .vg-punto::before{border-color:CanvasText}
  .vg-tratta li+li .vg-punto::before,.vg-tratta li:first-child .vg-punto::after,.vg-asta i{background:CanvasText;forced-color-adjust:none}
}

/* p3 */
.vg-q{display:inline-block;width:10px;height:10px;margin-right:8px;border-radius:2px;background:var(--d-viaggio)}
.vg-q.casa{background:var(--d-casa)}
.vg-q.sole{background:var(--d-sole)}
.vg-q.batteria{background:repeating-linear-gradient(135deg,var(--d-sole) 0 2px,transparent 2px 4px);box-shadow:inset 0 0 0 1px var(--d-sole)}
.vg-q.pubblica{background:var(--d-pubblica)}
.impilata>i.vg-q{margin:0;height:100%;border-radius:0}
.main table.vg-per td,.main table.vg-per tbody th{vertical-align:baseline}
.main table.vg-per th,.main table.vg-per td{padding-inline:5px;white-space:normal;overflow-wrap:normal}
.main table.vg-per td{white-space:nowrap}
.main table.vg-per th[scope="row"]{font-weight:600}
.main table.vg-per td[data-vg-col="km"]{font-size:15px;font-weight:650}
.main table.vg-per thead th{vertical-align:bottom}
.vg-grande{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 16px;margin:0;color:var(--muted);font-size:14px}
.vg-grande b{color:var(--txt);font-size:clamp(34px,9cqi,48px);line-height:1.05;overflow-wrap:anywhere}
.vg-col{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;height:200px}
.vg-col.basso{height:88px}
.vg-col span{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-width:0;height:100%;padding-top:20px}
.vg-col i{display:block;flex:0 0 auto;border-radius:7px 7px 3px 3px;background:var(--d-viaggio)}
.vg-col b{position:absolute;top:0;left:50%;transform:translateX(-50%);font-size:13px;font-weight:550;line-height:16px;white-space:nowrap}
.vg-col b.dx{left:auto;right:0;transform:none}
.vg-col b.sx{left:0;transform:none}
.vg-asse{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;margin-top:4px;color:var(--muted);font-size:13px}
.vg-asse span{min-width:0;white-space:nowrap}
.vg-asse .fine{justify-self:end}
.app .vg-andamento details>summary,.app section details.apri>summary{color:var(--txt)}
.main table.vg-mini{max-width:420px}
.main table.vg-mini td,.main table.vg-mini th[scope="row"]{padding:8px}
.vg-totali{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,11em),1fr));gap:16px;margin:0}
.vg-totali dt{color:var(--muted);font-size:13px}
.vg-totali dd{overflow-wrap:anywhere;margin:0;font-size:20px;font-weight:700;font-stretch:112%;letter-spacing:-.015em}
.vg-totali div{display:flex;flex-direction:column;gap:4px;min-width:0}
.main table.vg-rotte td,.main table.vg-rotte th[scope="row"]{vertical-align:middle}
.main table.vg-rotte th[scope="row"]:first-child{width:40%;white-space:normal}
.vg-rotte .vg-asta{display:block;margin-top:8px;height:4px;background:none}
.vg-um{display:none}
.vg-leg{display:flex;flex-wrap:wrap;gap:4px 16px;margin:12px 0 4px;color:var(--muted);font-size:13px}
.vg-leg span{display:inline-flex;align-items:center}
.vg-leg .vg-q{margin-right:8px}
.app details.anno>summary .vg-tot{margin-left:auto;text-align:right;font-weight:550;font-size:13px}
.vg-tot .vg-s{font-weight:400}
.main table.vg-mesi td,.main table.vg-mesi th[scope="row"]{vertical-align:top;white-space:normal}
.vg-mesi th:nth-child(2){width:30%}
.vg-mesi th:nth-child(3){width:42%}
.vg-mesi .vg-v{display:block;font-weight:550}
.vg-mesi .vg-asta{display:block;height:12px;margin-top:6px;border-radius:4px;background:none}
.vg-mesi .vg-asta i{border-radius:4px}
.vg-pila{display:flex;gap:2px;height:12px;margin:6px 0;overflow:hidden;border-radius:4px}
.vg-pila i.vg-q{width:auto;height:100%;margin:0;border-radius:0}
@container rec (max-width:999px){
  .main table.vg-per,.main table.vg-per tbody,.main table.vg-rotte,.main table.vg-rotte tbody,.main table.vg-mesi,.main table.vg-mesi tbody{display:block}
  .main table.vg-per thead,.main table.vg-rotte thead,.main table.vg-mesi thead{display:none}
  .main table.vg-per tr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,max(5.2em,calc((100% - 26px)/3))),1fr));gap:8px 12px;padding:12px 0;border-bottom:1px solid var(--line)}
  .main table.vg-per td,.main table.vg-rotte td,.main table.vg-mesi td,.main table.vg-per tbody th,.main table.vg-rotte tbody th,.main table.vg-mesi tbody th{display:block;min-width:0;padding:0;border:0;text-align:left;white-space:normal}
  .main table.vg-per td[data-et]:not(:first-child)::before{content:attr(data-et);display:block;color:var(--muted);font-size:13px;font-weight:400}
  .main table.vg-per th[scope="row"]{grid-column:1/-2;align-self:center;font-size:14px}
  .main table.vg-per td[data-vg-col="km"]{grid-column:-2/-1;text-align:right}
  .main table.vg-per td[data-vg-col="km"][data-et]::before{content:none}
  .main table.vg-rotte tr{display:flex;flex-wrap:wrap;gap:4px 16px;padding:12px 0}
  .main table.vg-rotte th[scope="row"]:first-child{flex:1 1 100%;width:auto;font-weight:600}
  .main table.vg-rotte td:not(:first-child){color:var(--muted);font-size:13px}
  .main table.vg-rotte td[data-et]::before{content:none}
  .vg-rotte .vg-um{display:inline}
  .main table.vg-mesi tr{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"mese spesa" "km km" "en en";gap:4px 12px;padding:12px 0;border-bottom:1px solid var(--line)}
  .main table.vg-mesi td::before{content:none!important}
  .vg-mesi tbody th:nth-child(1){grid-area:mese;font-weight:600}
  .vg-mesi td:nth-child(2){grid-area:km}
  .vg-mesi td:nth-child(3){grid-area:en}
  .vg-mesi td:nth-child(4){grid-area:spesa}
  .app details.anno>summary{flex-wrap:wrap}
  .app details.anno>summary .vg-tot{flex:1 1 100%;margin:0;text-align:left}
}
@container rec (min-width:600px) and (max-width:999px){
  .main table.vg-per tr{grid-template-columns:repeat(auto-fill,minmax(min(100%,max(5.2em,calc((100% - 50px)/5))),1fr))}
      .main table.vg-mesi tr{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"mese spesa" "km en"}
  .main table.vg-mesi td:nth-child(4){justify-self:end}
}
.main table.vg-mini,.main table.vg-mini thead{display:table}
.main table.vg-mini{width:100%}
.main table.vg-mini thead{display:table-header-group}
.main table.vg-mini tbody{display:table-row-group}
.main table.vg-mini tr,.main table.vg-mini tr:has(th){display:table-row;padding:0;border:0}
.main table.vg-mini td,.main table.vg-mini td.dx,.main table.vg-mini tbody th{display:table-cell;padding:8px 8px 8px 0;border-bottom:1px solid var(--line);white-space:nowrap}
.main table.vg-mini td.dx{text-align:right}
.main table.vg-mini td::before{content:none!important}
.main table.vg-mini tbody th{font-weight:400}
@media (forced-colors:active){
  .vg-q,.vg-col i,.vg-asta i{background:CanvasText;forced-color-adjust:none}
}

/* p8 */
.vg-adesso{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:0 32px}
.campo.vg-periodo{align-items:flex-start;margin-bottom:12px}
.vg-scatter{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:8px;padding-top:8px}
.vg-y{position:relative;width:2.6em;height:300px;color:var(--muted);font-size:13px}
.vg-y span{position:absolute;right:0;transform:translateY(50%);line-height:1}
.vg-area{position:relative;height:var(--vg-alt,300px);border-left:1px solid var(--line-control);border-bottom:1px solid var(--line-control);cursor:crosshair;touch-action:manipulation}
.vg-area svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.vg-area line{vector-effect:non-scaling-stroke}
.vg-filo{stroke:var(--line);stroke-width:1}
.vg-media{stroke:var(--txt);stroke-width:4}
.vg-tendenza{stroke:var(--txt);stroke-width:1.5;stroke-dasharray:6 4}
.vg-area i{position:absolute;width:9px;height:9px;margin:0 0 -4.5px -4.5px;border-radius:999px;background:var(--d-viaggio);opacity:.72}
.vg-area i.scelto{z-index:1;width:15px;height:15px;margin:0 0 -7.5px -7.5px;opacity:1;outline:2px solid var(--focus)}
.vg-x{position:relative;grid-column:2;height:1.5em;margin-top:.6em;color:var(--muted);font-size:13px}
.vg-x span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}
.vg-x span:last-child{transform:translateX(-100%)}
.vg-unita{margin:4px 0 0;color:var(--muted);font-size:13px}
.vg-segno{display:inline-block;width:14px;margin-right:8px;vertical-align:middle}
.vg-segno.punto{width:7px;height:7px;border-radius:999px;background:var(--d-viaggio)}
.vg-segno.media{height:4px;background:var(--txt)}
.vg-segno.tendenza{border-top:2px dashed var(--txt)}
.vg-lettura{min-height:20px;margin:8px 0 0;font-size:13px}
.main table.vg-barre{display:table;width:100%;font-size:14px}
.main table.vg-barre tbody{display:table-row-group}
.main table.vg-barre tr,.main table.vg-barre tr:has(th){display:table-row;padding:0;border:0}
.main table.vg-barre tbody th{padding:8px 12px 8px 0;border-bottom:1px solid var(--line);color:var(--txt);font-size:14px;font-weight:400;text-align:left;vertical-align:middle}
.main table.vg-barre td,.main table.vg-barre td.dx{display:table-cell;padding:8px 0;border-bottom:1px solid var(--line);vertical-align:middle;white-space:normal}
.main table.vg-barre td.dx{padding-left:12px;text-align:right}
.main table.vg-barre td.vg-b{width:42%}
.main table.vg-barre td::before{content:none!important}
.vg-b i{display:block;height:14px;border-radius:5px;background:var(--d-viaggio)}
.vg-barre th .vg-s{white-space:nowrap}
.vg-barre .delta-ok{color:var(--good)}.vg-barre .delta-ko{color:var(--bad)}
.row .vg-s{margin-top:4px}
@container rec (min-width:1000px){
  .grid.g2.vg-temp{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}
  .vg-lato>.sez:first-child{margin-top:16px}
  /* nella colonna stretta: fascia e valore su una riga, la barra sotto */
  .main .vg-temp table.vg-barre,.main .vg-temp table.vg-barre tbody{display:block}
  .main .vg-temp table.vg-barre tr,.main .vg-temp table.vg-barre tr:has(th){display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 12px;padding:12px 0;border-bottom:1px solid var(--line)}
  .main .vg-temp table.vg-barre tbody th,.main .vg-temp table.vg-barre td,.main .vg-temp table.vg-barre td.dx{display:block;padding:0;border:0}
  .main .vg-temp table.vg-barre td.vg-b{order:3;flex:1 1 100%;width:auto}
  .main .vg-temp table.vg-barre th .vg-s{display:inline;margin-left:8px}
}
@container rec (max-width:719px){
  .vg-y,.vg-area{height:240px}
  .main table.vg-barre td.vg-b{width:28%}
}
@media (forced-colors:active){
  .vg-area i,.vg-b i,.vg-segno.punto,.vg-segno.media,.vg-ora-b{background:CanvasText;fill:CanvasText;forced-color-adjust:none}
  .vg-media,.vg-tendenza{stroke:CanvasText}
}
.vg-ora-b{fill:var(--d-viaggio)}
/* == costi == */
.costi-eroe{container:costi / inline-size;padding:32px;border-radius:26px;background:var(--s1)}
.costi-num.enorme{display:block;margin:0;font-size:clamp(46px,9cqi,92px);letter-spacing:-.045em;line-height:1;overflow-wrap:anywhere;white-space:normal}
.costi-frase{margin:12px 0 0;font-size:18px;font-weight:550;line-height:1.35}
.costi-eroe .costi-frase+.nota{margin-top:4px}
.costi-riga-barra{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 16px;margin-top:20px}
.costi-riga-barra b{margin-left:auto;font-size:16px;font-weight:600}
.costi-barra{display:flex;gap:3px;min-height:44px;margin-top:8px}
.costi-s{display:block;min-width:3px;border-radius:6px}
.costi-salto{display:flex;align-items:center;justify-content:center;min-width:0;padding:0 4px;border:2px dashed var(--good);border-radius:10px;color:var(--good);font-size:15px;font-weight:600;text-align:center}
.costi-salto.su{border-color:var(--bad);color:var(--bad)}
.costi-en{background:var(--d-viaggio)}
.costi-km{background:var(--d-viaggio)}
.costi-pre{background:repeating-linear-gradient(135deg,var(--muted) 0 3px,transparent 3px 6px);box-shadow:inset 0 0 0 1px var(--muted)}
.costi-tag{background:var(--d-casa)}
.costi-bol{background:var(--d-pubblica)}
#p5 details>summary,#p6 details>summary,#p7 details>summary,#p10 details>summary,#p6 .btn.testo,#p10 .btn.testo{color:var(--txt)}
.costi-affid .nota{margin:8px 0 16px}
.costi-q{display:inline-block;width:12px;height:12px;margin-right:8px;border-radius:4px}
.costi-muto{color:var(--muted);font-size:13px;font-weight:400}
.costi-tab{margin-top:24px}
.costi-tab tr.costi-tot td,.costi-tab tr.costi-tot th{border-bottom:0;font-weight:600}
.costi-buono{color:var(--good)}
.costi-avviso{margin:8px 0 0;color:var(--warn);font-size:13px}
.costi-avviso:empty,.nota:empty{display:none}
@container rec (max-width:719px){
.costi-eroe{padding:20px 16px;border-radius:22px}
}
/* sotto i 560px della superficie le quattro colonne non stanno: una voce per blocco */
@container costi (max-width:40em){
.costi-eroe .costi-tab,.costi-eroe .costi-tab tbody{display:block}
.costi-eroe .costi-tab tr{display:grid;grid-template-columns:repeat(auto-fit,minmax(5.5em,1fr));gap:4px 12px;padding:12px 0;border-bottom:1px solid var(--line)}
.costi-eroe .costi-tab tr:has(th:not([scope="row"])){display:none}
.costi-eroe .costi-tab td,.costi-eroe .costi-tab th[scope="row"]{display:block;min-width:0;padding:0;border:0;text-align:left;white-space:normal;overflow-wrap:anywhere}
.costi-eroe .costi-tab th[scope="row"]:first-child{grid-column:1/-1;font-weight:600}
.costi-eroe .costi-tab td[data-et]:not(:first-child)::before{content:attr(data-et);display:block;color:var(--muted);font-size:13px;font-weight:400}
.costi-eroe .costi-tab tr.costi-tot{border-bottom:0}
}
@media (forced-colors:active){
.costi-s,.costi-q{background:CanvasText;forced-color-adjust:none}
.costi-pre{background:repeating-linear-gradient(135deg,CanvasText 0 3px,Canvas 3px 6px)}
}
.costi-titolo{margin:0;font-size:36px;font-weight:700;font-stretch:125%;letter-spacing:-.03em;line-height:1.1}
.costi-titolo.bad{color:var(--bad)}
.costi-titolo.warn{color:var(--warn)}
.costi-scad{margin:0;padding:0;list-style:none}
.costi-sc{display:grid;grid-template-columns:minmax(150px,220px) minmax(0,1fr) minmax(130px,170px);align-items:center;gap:4px 20px}
.costi-scad .costi-sc{min-height:56px;padding:8px 0;border-top:1px solid var(--line)}
.costi-sc-nome,.costi-sc-stato{display:flex;flex-direction:column;min-width:0;overflow-wrap:anywhere}
.costi-sc-nome b,.costi-sc-stato b{font-weight:600}
.costi-sc-nome span,.costi-sc-stato span{color:var(--muted);font-size:13px}
.costi-sc-stato{align-items:flex-end;text-align:right}
.costi-sc.bad .costi-sc-stato b{color:var(--bad)}
.costi-sc.warn .costi-sc-stato b{color:var(--warn)}
.costi-traccia{position:relative;height:16px;margin:0 7px}
.costi-scad .costi-traccia::before{content:"";position:absolute;top:7px;right:0;left:0;height:2px;background:var(--line-control);opacity:.5}
.costi-filo{position:absolute;top:2px;bottom:2px;width:1px;background:var(--line)}
.costi-punto{position:absolute;top:-1px;width:18px;height:18px;margin-left:-9px;border-radius:999px;background:var(--accent);box-shadow:inset 0 0 0 2px var(--accent-txt)}
.costi-punto.stima{background:var(--s1);border:3px solid var(--txt);box-shadow:none}
.costi-sc.bad .costi-punto{background:var(--bad);border-color:var(--bad)}
.costi-sc.warn .costi-punto{background:var(--warn);border-color:var(--warn)}
.costi-sc.bad .costi-punto.stima,.costi-sc.warn .costi-punto.stima{background:var(--s1)}
.costi-asse{margin-top:20px;color:var(--muted);font-size:13px}
.costi-asse .costi-traccia{height:18px}
.costi-oggi{position:absolute;left:0;transform:translateX(-25%)}
.costi-etm{position:absolute;transform:translateX(-50%);white-space:nowrap}
.p1-coppie{display:grid;grid-template-columns:minmax(0,1fr);gap:0 16px;align-items:stretch}
.p1-coppie>*{min-width:0}
@container rec (min-width:920px){.p1-coppie{grid-template-columns:repeat(2,minmax(0,1fr))}.p1-coppie.larga{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}}
.costi-moduli{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));column-gap:16px;align-items:stretch}
.costi-moduli .campo,.costi-campi .campo{margin-top:12px}
.costi-moduli .campo input,.costi-campi input,.costi-campi select{width:100%}
.costi-campi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,10em),1fr));column-gap:16px}
.costi-stacco{margin-top:20px}
.costi-sporco{margin:8px 0 0;color:var(--warn);font-size:13px}
#p6 [data-gomme]{white-space:pre-line}
@container rec (max-width:719px){
#p6 .costi-interventi tr{grid-template-columns:repeat(3,minmax(0,1fr))}
#p6 .costi-interventi th[scope="row"]{grid-column:1/3;align-self:center}
#p6 .costi-interventi td.td-azioni{grid-column:3;grid-row:1;text-align:right}
#p6 .costi-interventi td.td-azioni::before{content:none}
}
@container costi (max-width:46em){
.costi-sc{grid-template-columns:minmax(0,1fr) auto}
.costi-scad .costi-sc .costi-traccia{grid-column:1/-1;grid-row:2}
.costi-asse>div:first-child,.costi-asse>div:last-child{display:none}
.costi-asse .costi-traccia{grid-column:1/-1}
.costi-etm.alterno{display:none}
}
@media (forced-colors:active){
.costi-punto,.costi-filo,.costi-scad .costi-traccia::before{background:CanvasText;forced-color-adjust:none}
}
.costi-soh{display:grid;grid-template-columns:minmax(0,1fr);gap:28px}
@container costi (min-width:46em){.costi-soh{grid-template-columns:minmax(220px,1fr) minmax(0,1.6fr);gap:48px}}
.costi-soh p{margin:0}
.costi-soh .costi-riga-barra{margin-top:0}
.costi-soh .nota{margin-top:8px}
.costi-soh .enorme small{margin-left:4px;color:var(--muted);font-size:.42em;letter-spacing:0}
.costi-soh .costi-titolo{margin-top:4px}
.costi-titolo.good{color:var(--good)}
.costi-persa{min-width:6px;border:1px solid var(--muted);border-radius:2px;background:repeating-linear-gradient(135deg,var(--muted) 0 2px,transparent 2px 6px)}
.costi-bassa{min-height:12px}
.costi-disp{background:var(--line-control)}
.costi-scala{margin-top:28px}
.costi-linea{position:relative;height:16px;margin:0 16px}
.costi-linea::before{content:"";position:absolute;top:7px;right:0;left:0;height:2px;background:var(--line-control);opacity:.5}
.costi-tacche{position:relative;height:18px;margin:4px 16px 0;color:var(--muted);font-size:13px}
.costi-tacche span{position:absolute;transform:translateX(-50%)}
.costi-chiave{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:8px;color:var(--muted);font-size:13px}
.costi-chiave .costi-punto{position:static;display:inline-block;width:10px;height:10px;margin:0 8px 0 0}
.costi-chiave .costi-punto.stima{border-width:2px}
.costi-corto{max-width:10em}
@media (forced-colors:active){
.costi-persa{border-color:CanvasText;background:repeating-linear-gradient(135deg,CanvasText 0 2px,Canvas 2px 6px);forced-color-adjust:none}
.costi-linea::before{background:CanvasText;forced-color-adjust:none}
}
.costi-imp{display:grid;grid-template-columns:minmax(0,1fr);gap:28px}
.costi-indice{display:flex;flex-wrap:wrap;gap:8px}
.costi-gruppi{min-width:0;max-width:860px}
.costi-gruppi>.sez:first-child{margin-top:0}
.costi-gruppi h3{margin-top:24px}
[data-costi-sez]{scroll-margin-top:calc(var(--rec-top) + 60px)}
@container rec (min-width:1000px){
.costi-imp{grid-template-columns:190px minmax(0,1fr);gap:24px}
.costi-indice{position:sticky;top:calc(var(--rec-top) + 16px);flex-direction:column;align-self:start;gap:4px}
.costi-indice .btn{justify-content:flex-start;border-color:transparent;text-align:left}
.costi-indice .btn:hover{border-color:var(--line-control)}
}
.costi-coppie{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:4px 32px}
.costi-gruppi .inp{justify-content:space-between;border-bottom:1px solid var(--line)}
.costi-gruppi .inp>span:first-child{flex:1 1 6em;min-width:0}
.costi-gruppi .inp input:not([type="checkbox"]){width:6.5em;text-align:right}
.costi-gruppi .inp .u{min-width:3.6em}
.costi-gruppi .inp select{flex:0 1 15em}
.costi-gruppi .costi-coppie .inp select{flex:0 1 13em}
.costi-gruppi .inp select[data-lang]{flex:0 1 19em}
.costi-zona{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px}
.costi-zona[hidden]{display:none}
.costi-gruppi .campo{margin-top:12px}
.costi-gruppi [data-costi-modulo="nt"] input,.costi-gruppi [data-costi-modulo="nt"] textarea{width:100%}
.costi-temi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,112px),1fr));gap:12px}
.costi-tema{display:flex;flex-direction:column;gap:10px;min-width:0;padding:8px 8px 12px;border:1px solid var(--line-control);border-radius:20px;transition:transform .35s var(--scatto),border-color .2s var(--curva);background:transparent;color:var(--txt);font-size:13px;font-weight:550;font-family:inherit;text-align:left;cursor:pointer}
.costi-tema:hover{border-color:var(--txt)}
.costi-tema:active{transform:scale(.97)}
.costi-tema[aria-pressed="true"]{border-color:var(--txt);box-shadow:inset 0 0 0 1px var(--txt)}
/* anteprima: il palco del tema in piccolo, fondale e pavimento LED */
.costi-ant{position:relative;display:block;height:84px;overflow:hidden;border-radius:13px;background:radial-gradient(60% 80% at 64% 40%,var(--a-1),transparent),linear-gradient(180deg,var(--a-2),var(--a-3));forced-color-adjust:none}
.costi-ant i{position:absolute;right:0;bottom:0;left:0;height:28px;background:var(--suolo)}
.costi-ant b{position:absolute;bottom:9px;left:10px;width:62%;height:10px;border-radius:3px;background:linear-gradient(90deg,transparent calc(100% - 2px),var(--suolo) 0) 0 0/9px 100%,var(--a-led)}
.costi-ant em{position:absolute;top:14px;left:12px;width:34%;height:16px;border-radius:5px;background:var(--a-txt)}
.app[data-mode="dark"] [data-ant="ev"]{--a-1:#474c5d;--a-2:#20232d;--a-3:#13151b;--a-txt:#f7f8fa;--a-led:#ffd23f}
.app[data-mode="light"] [data-ant="ev"]{--a-1:#ffe88f;--a-2:#ffd23f;--a-3:#fcc81f;--a-txt:#16130a;--a-led:#ffd23f}
.app[data-mode="dark"] [data-ant="blu"]{--a-1:#3463c4;--a-2:#152c62;--a-3:#0c1734;--a-txt:#f4f7ff;--a-led:#7fb0ff}
.app[data-mode="light"] [data-ant="blu"]{--a-1:#4a86f5;--a-2:#1f5fd6;--a-3:#1a51bd;--a-txt:#ffffff;--a-led:#8fb9ff}
.app[data-mode="dark"] [data-ant="giallo"]{--a-1:#6d611f;--a-2:#2d2810;--a-3:#171509;--a-txt:#fbf8ec;--a-led:#ffe34d}
.app[data-mode="light"] [data-ant="giallo"]{--a-1:#fff4a3;--a-2:#ffe34d;--a-3:#f8d62f;--a-txt:#171505;--a-led:#ffe34d}
.app[data-mode="dark"] [data-ant="verde"]{--a-1:#2a7355;--a-2:#13382a;--a-3:#0b1d15;--a-txt:#f1faf5;--a-led:#6fe3ac}
.app[data-mode="light"] [data-ant="verde"]{--a-1:#2f9a6d;--a-2:#17734c;--a-3:#115c3c;--a-txt:#ffffff;--a-led:#7ceab6}
.app[data-mode="dark"] [data-ant="aviation"]{--a-1:#667287;--a-2:#2d333e;--a-3:#171a20;--a-txt:#f6f8fb;--a-led:#dfe9f6}
.app[data-mode="light"] [data-ant="aviation"]{--a-1:#f3f7fc;--a-2:#cfdae8;--a-3:#bccadb;--a-txt:#12161c;--a-led:#dfe9f6}
.modes.costi-modi{display:inline-flex;margin-bottom:12px}
.modes.costi-modi button{min-width:7em}
.costi-azione{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px 24px;padding:16px 0;border-bottom:1px solid var(--line)}
.costi-azione p{margin:4px 0 0;color:var(--muted);font-size:13px;max-width:60ch}
.costi-bottoni{display:flex;flex-direction:column;gap:8px}
@container rec (max-width:719px){
.costi-azione{grid-template-columns:minmax(0,1fr)}
.costi-azione>.btn{justify-self:start}
.costi-bottoni{flex-direction:row;flex-wrap:wrap}
}
.costi-azzera{margin-top:48px}
.modes.costi-modi{flex-wrap:wrap}
#p5 td.costi-muto{font-weight:400}
/* a testo ingrandito le due colonne e le etichette si fanno spazio invece di sovrapporsi */
#p6 .p1-coppie.larga{display:flex;flex-wrap:wrap}
#p6 .p1-coppie.larga>:first-child{flex:3 1 34em}
#p6 .p1-coppie.larga>:last-child{flex:2 1 20em}
#p5 [data-c="costi-fermo"]{container:costi-fermo / inline-size}
@container costi-fermo (max-width:22em){#p5 .graf .etichette span{overflow:visible}#p5 .graf .etichette span:nth-child(even){visibility:hidden}#p5 .graf .etichette span:last-child{display:flex;justify-content:flex-end}}

/* == aspetto: rilievi sul disegno ========================================= */
/* acceso in tono neutro pieno (l'accento resta all'azione principale); lo dice anche la forma: pallino spostato e spunta */
.switch input:checked+span{background:var(--txt);border-color:var(--txt)}
.switch input:checked+span::after{background:var(--bg)}
.switch input:checked+span::before{content:"";position:absolute;left:31px;top:7px;width:4px;height:9px;border:solid var(--txt);border-width:0 2px 2px 0;transform:rotate(45deg);z-index:1}
.app input[type="checkbox"],.app input[type="radio"]{accent-color:var(--txt)}
button.chip{position:relative}
button.chip.on,#p9 .ric-giorni button.chip.on{border-color:var(--txt);background:var(--txt);color:var(--bg)}
button.chip.on::after{content:"";position:absolute;top:50%;left:12px;width:4px;height:8px;margin-top:-6px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
button.chip.on{padding-left:25px}
.giorni button.chip,#p9 .ric-giorni button.chip{min-width:52px;padding-inline:6px}
.giorni button.chip.on,#p9 .ric-giorni button.chip.on{padding-left:20px}
.giorni button.chip.on::after,#p9 .ric-giorni button.chip.on::after{left:8px}
.ric-giorni{grid-template-columns:repeat(auto-fill,minmax(52px,1fr));max-width:480px}
/* sette giorni in una riga di telefono: il segno sta sotto il nome */
@container rec (max-width:559px){.giorni button.chip,#p9 .ric-giorni button.chip{min-width:0}.giorni button.chip.on,.giorni button.chip,#p9 .ric-giorni button.chip.on,#p9 .ric-giorni button.chip{padding:4px 0}.ric-giorni{grid-template-columns:repeat(auto-fill,minmax(max(44px,2.9em),1fr))}.giorni button.chip.on::after,#p9 .ric-giorni button.chip.on::after{top:auto;bottom:4px;left:50%;margin:0 0 0 -3px;width:3px;height:6px}}
@media (forced-colors:active){
  .switch input:checked+span{background:Highlight;border-color:Highlight}
  .switch input:checked+span::after{background:HighlightText}
  .switch input:checked+span::before{border-color:Highlight}
}
/* numeri e unità: la colonna del valore non va a capo */
.main table.vg-barre td.dx{white-space:nowrap}
.main table.vg-barre td.vg-b{width:30%}
@container rec (min-width:1000px) and (max-width:1199px){.p1-stato{grid-template-areas:"frase frase" "num foto" "batt foto" "agg foto" "azioni azioni"}.p1-stato>.frase{max-width:none}.p1-fatti{display:grid}}
/* calendario: il giorno è il dato, i kWh stanno sotto in tono minore */
.cal-griglia button small{font-weight:400;color:var(--muted)}
.cal-griglia button.scelto small{color:inherit}
.cal-leg{margin:4px 0 0}
/* quanto hai speso: il periodo scelto è pieno, gli altri si accendono al passaggio */
.ric-periodi{gap:8px}
.ric-periodi button.tile{gap:6px;padding:18px 20px;border:0;border-radius:20px;background:var(--s2);transition:background-color .3s var(--curva),transform .4s var(--scatto)}
.ric-periodi button.tile:hover{background:color-mix(in srgb,var(--txt) 12%,var(--s2))}
.ric-periodi button.tile:active{transform:scale(.97)}
.ric-periodi button.tile[aria-pressed="true"]{background:var(--accent);color:var(--on-accent);box-shadow:none}
.ric-periodi button.tile[aria-pressed="true"] :is(.l,.nota){color:inherit}
.ric-az-b .ric-segnaposto{visibility:hidden}
@container rictab (max-width:559px){#p4 .ric-tab .ric-segnaposto{display:none}}
/* asse delle scadenze: "oggi" sopra, i mesi sotto: nessun mese sparisce */
.costi-asse .costi-traccia{height:2.7em}
.costi-oggi{top:0}
.costi-etm{top:1.35em}
.costi-etm.primo{transform:none}
/* linea corta (o testo grande): un mese sì e uno no, poi uno ogni tre; il primo resta sempre */
.costi-asse .costi-traccia{container:asse / inline-size}
@container asse (max-width:34em){.costi-etm.alterno{display:none}}
@container asse (max-width:16em){.costi-etm.alterno,.costi-etm.fitto{display:none}.costi-etm:not(.fitto){display:inline}}
/* telefono: filtri, tratte e fonti a richiesta */
.ric-filtri-b{display:none}
.vg-altre{display:none}
@container rec (max-width:559px){
.ric-filtri-b{display:inline-flex;min-height:44px;margin:0 0 8px}
.ric-filtri:not(.aperti){display:none}
}
@container rec (max-width:719px){
.vg-altre{display:inline-flex;margin-top:8px;min-height:44px}
.main table.vg-rotte:not(.tutte) tr.vg-oltre{display:none}
.main table.vg-per:not(.fonti) td[data-vg-col="fv"],.main table.vg-per:not(.fonti) td[data-vg-col="batteria"],.main table.vg-per:not(.fonti) td[data-vg-col="pubblica"]{display:none}
}
/* == accesso (in fondo: valgono sopra le regole delle pagine) == */
/* col dito, campi, tendine e apribili sono alti almeno 44 px a ogni larghezza */
@media (pointer:coarse){.app input:not([type="checkbox"]):not([type="range"]),.app select,.app details>summary,.p1-verdetto button.val{min-height:44px}}
/* sotto le barre fisse il fuoco da tastiera non deve sparire (vedi anche _scopriFuoco) */
@container rec (max-width:719px){.main :is(button,a[href],input,select,textarea,summary,[tabindex]){scroll-margin-top:calc(var(--rec-top) + 64px);scroll-margin-bottom:calc(76px + env(safe-area-inset-bottom,0px))}}
.campo-err{display:block;color:var(--bad);font-size:13px;font-weight:400}
.campo-err[hidden]{display:none}
.app [aria-invalid="true"]{border-color:var(--bad)}
/* schermo basso (zoom 400%): schede e barra scorrono con la pagina */
@media (max-height:480px){.app .schede,.app .barra{position:static}}
/* colori forzati: la scelta è un bordo, il contorno resta al solo fuoco */
@media (forced-colors:active){
  .side button.active,.barra button.active,.schede button.active,button.chip.on,.btn.primario,.modes button.on,.palette .btn.active,.costi-tema[aria-pressed="true"],.ric-periodi button.tile[aria-pressed="true"],.ric-mod.sporco .ric-primo,#p11 .ric-wb:not(.in-carica) .btn.avvia,#p11 .ric-wb.in-carica .btn.ferma{border:2px solid Highlight!important}
  .cal-griglia button.oggi{border:2px solid CanvasText!important;text-decoration:underline}
  .cal-griglia button.scelto{border:3px solid Highlight!important}
  .ric-leg i{forced-color-adjust:none;background:CanvasText}
  .ric-leg i.stima{background:Canvas;border-color:CanvasText}
  :focus-visible{outline:3px solid CanvasText!important;outline-offset:2px!important}
}
.vg-tratta b,.ric-auto-testa h2{min-width:0;overflow-wrap:anywhere}
.main .nota{overflow-wrap:anywhere}
/* schermo stretto e testo molto ingrandito: gli em della soglia seguono la grandezza del testo scelta dall'utente */
@container rec (max-width:17em){
h1{font-size:1.6em}
.barra{display:flex;overflow-x:auto}.barra button{flex:1 0 auto;min-width:72px;padding-inline:10px;overflow-wrap:normal}.barra .cursore{display:none}.barra button.active{background:var(--s1)}
.main table.vg-tab tr.vg-viaggio{grid-template-columns:auto minmax(0,1fr) 36px;grid-template-rows:auto;grid-template-areas:"tratta tratta tratta" "km spesa apri";align-items:center}
.main table.vg-barre td.vg-b{display:none}
.vg-x span:nth-child(even),.vg-asse span:nth-last-child(-n+11):not(:last-child){visibility:hidden}
.main table.vg-barre tr,.main table.vg-barre tr:has(th){display:flex;flex-wrap:wrap;justify-content:space-between;border-bottom:1px solid var(--line)}.main table.vg-barre :is(th,td.dx){border:0;padding-left:0}
.main .ric-periodi,.main .p1-fatti,.main .costi-zona{grid-template-columns:minmax(0,1fr)}
}
/* == ritocchi: ritmo fra i blocchi, colonne di altezza diversa == */
.p1-coppie.larga,.grid.vg-temp,.ric-p9,#p7 .grid.g2{align-items:start}
.ric-livello{margin:14px 0 12px}
.nota+.row,.nota+.inp,.graf+.nota,.vuoto+.row{margin-top:12px}
.costi-eroe *+.costi-titolo{margin-top:20px}
.costi-eroe>h2+.costi-titolo{margin-top:0}
.campi+table,.vg-barra+table{margin-top:8px}
@container rec (min-width:920px){.vg-temp{--vg-alt:440px}.vg-temp .vg-y{height:440px}}
/* == movimento ==================================================================
   Un solo momento da palcoscenico (il palco che si accende); altrove i grafici si disegnano una volta,
   quando si entra nella pagina (.entra, tolta da _entra). Mai durante gli aggiornamenti dei dati. */
@keyframes sorgi{from{opacity:0;transform:translateY(18px)}}
@keyframes cresci{from{transform:scaleY(0)}}
@keyframes allarga{from{transform:scaleX(0)}}
@keyframes svela{from{clip-path:inset(-20px 100% -20px -20px)}to{clip-path:inset(-20px)}}
@keyframes entra-auto{from{opacity:0;transform:translateX(90px)}}
@keyframes accendi{from{width:0}}
@keyframes luci{from{opacity:0}}
@keyframes conta{from{--rec-n:0}}
.entra>:not(h1),.entra>.mosaico>*{animation:sorgi .7s var(--curva) backwards}
.entra>.mosaico{animation:none}
.entra>:nth-child(3),.entra>.mosaico>:nth-child(1){animation-delay:.06s}
.entra>:nth-child(4),.entra>.mosaico>:nth-child(2){animation-delay:.11s}
.entra>:nth-child(5),.entra>.mosaico>:nth-child(3){animation-delay:.16s}
.entra>.mosaico>:nth-child(4){animation-delay:.2s}
.entra>.mosaico>:nth-child(5){animation-delay:.24s}
.entra>.mosaico>:nth-child(n+6){animation-delay:.28s}
.entra .graf .colonna i,.entra .vg-col i{transform-origin:50% 100%;animation:cresci .8s var(--curva) backwards}
.entra .impilata,.entra .costi-barra,.entra .vg-asta i,.entra .vg-b i,.entra .vg-pila,.entra .p1-parti,.entra .conto i{transform-origin:0 50%;animation:allarga .9s var(--curva) .1s backwards}
.entra .bar:not(.scena .bar) i{animation:accendi 1s var(--curva) .1s backwards}
.entra .graf .colonna i,.entra .vg-col i{animation-delay:calc(var(--n,0)*28ms + 120ms)}
.entra .tracciato svg,.entra .linee,.entra .vg-area svg{animation:svela 1.1s var(--curva) .15s backwards}
.entra .scena::before{animation:luci 1.2s ease-out backwards}
.entra .scena .stato-foto img{animation:entra-auto 1s var(--curva) .1s backwards}
.entra .scena .bar i{animation:accendi 1.1s var(--curva) .1s backwards}
.entra .scena .tacca{animation:luci .5s ease-out .8s backwards}
/* il numero sale: il testo vero resta quello, sopra si vede il contatore */
.enorme .conta{position:relative;color:transparent}
.enorme .conta::after{content:counter(rec-n);counter-reset:rec-n var(--rec-n);position:absolute;inset:0 auto auto 0;color:var(--w-txt);animation:conta .95s var(--curva) .1s backwards}
/* fuori vista o con la scheda nascosta niente gira a vuoto */
.ferma-moto *,.ferma-moto *::before,.ferma-moto *::after{animation-play-state:paused!important}
/* "Animazioni: spente" nelle impostazioni e la preferenza del sistema dicono la stessa cosa */
.app[data-moto="no"] *,.app[data-moto="no"] *::before,.app[data-moto="no"] *::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
@media (prefers-reduced-motion:reduce){.app *,.app *::before,.app *::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;

/** collegamento a una pagina del pannello, nel colore del testo */
function _p1Vai(p, testo) { return `<button type="button" class="p1-vai" data-p="${p}">${_esc(testo)}${_ico("destra", 16)}</button>`; }

const PAGES = () => ({
  p1: `<h1>${_t("nav_p1", "Panoramica")}</h1>
  <div class="avvisi" data-c="avvisi"></div>
  <div class="stato p1-stato palco">
    <div class="scena" data-c="scena">
      <p class="frase" data-c="frase">—</p>
      <div class="carica-num">
        <p class="enorme"><span class="sr">${_t("lbl_batteria", "Batteria")}</span><button type="button" class="val" data-more="batt"><span data-f="batt">—</span></button><span data-c="batt-pct">%</span></p>
        <p class="autonomia"><button type="button" class="val" data-more="range"><span data-f="range" data-conv="km">—</span></button><small>${_t("u_autonomia")}</small></p>
      </div>
      <div class="batteria"><div class="piano">
        <div role="img" data-c="batteria"><div class="bar"><i data-b="battbar" style="width:0%"></i><span class="onda"></span></div></div>
        <b class="tacca" data-c="tacca" aria-hidden="true"></b>
      </div></div>
      <div class="stato-foto" data-c="carimg"></div>
      <div class="fx" aria-hidden="true"><i class="lampo"></i><i class="cerchio"></i><i class="cerchio"></i><i class="aria"></i><i class="raggio"></i></div>
    </div>
    <div class="plancia">
      <div class="stato-azioni comandi">
        <div class="p1-principali">
          <button type="button" class="btn grande" data-cmd="charge">${_ico("ricarica", 20)}${_t("u_avvia_carica")}</button>
          <button type="button" class="btn grande" data-cmd="charge_stop">${_ico("ferma", 20)}${_t("u_ferma_carica")}</button>
          <button type="button" class="btn grande" data-cmd="ac">${_ico("clima", 20)}${_t("u_avvia_clima")}</button>
        </div>
        <div class="trova"><p>${_t("u_trova")}</p>
          <div class="coppia">
            <button type="button" class="btn" data-cmd="flash">${_ico("faro")}${_t("u_lampeggia")}</button>
            <button type="button" class="btn" data-cmd="horn">${_ico("clacson")}${_t("u_clacson")}</button>
          </div>
        </div>
        <p class="esito" role="status" data-esito="auto"></p>
      </div>
      <dl class="p1-fatti">
        <div><dt>${_t("p1_a_bordo")}</dt><dd><button type="button" class="val" data-more="batt_kwh"><span data-f="batt_kwh" data-conv="num" data-u=" kWh">—</span></button></dd></div>
        <div data-c="p1-obiettivo"><dt>${_t("p1_obiettivo")}</dt><dd data-c="obiettivo"></dd></div>
        <div><dt>${_t("u_spina")}</dt><dd><button type="button" class="val" data-more="plug"><span data-v="cmd_plug">—</span></button></dd></div>
        <div><dt>${_t("u_odometro")}</dt><dd><button type="button" class="val" data-more="odo"><span data-f="odo" data-dec="0" data-conv="km">—</span></button></dd></div>
        <div data-c="p1-wb"><dt>${_t("u_wallbox_ora")}</dt><dd><button type="button" class="val" data-more="charging"><span data-v="cmd_wb">—</span></button></dd></div>
        <div data-c="p1-fine"><dt>${_t("u_fine_ric")}</dt><dd><button type="button" class="val" data-more="ora_compl"><span data-v="cmd_ora">—</span></button></dd></div>
      </dl>
      <div class="stato-testo p1-agg">
        <p class="aggiornato" data-c="p1-agg"><span data-c="aggiornato"></span><button type="button" class="btn testo" data-cmd="refresh_car">${_ico("aggiorna")}${_t("u_aggiorna")}</button></p>
        <p class="esito" role="status" data-esito="refresh_car"></p>
      </div>
    </div>
  </div>

  <div class="mosaico">
  <section class="sez intera p1-giornata">
    <div class="p1-testa"><h2>${_t("tr_titolo")}</h2><ul class="p1-legenda" data-c="tr-legenda"></ul></div>
    <div class="tracciato" data-c="tracciato"></div>
    <p class="vuoto" data-c="tr-vuoto"></p>
    <details class="apri"><summary>${_t("tr_dettagli")}</summary><ol class="eventi" data-c="eventi"></ol></details>
  </section>

  <section class="sez intera p1-oggi">
    <h2>${_t("u_oggi_mese")}</h2>
    <p class="vuoto" data-c="p1-oggi-vuoto" hidden>${_t("p1_oggi_vuoto")}</p>
    <div class="numeri sei p1-numeri">
      <div class="num"><button type="button" class="val v" data-more="km_oggi"><span data-f="km_oggi" data-conv="km">—</span></button><span class="l" data-c="p1-l-km">${_t("u_km_oggi")}</span></div>
      <div class="num"><button type="button" class="val v" data-more="drain"><span data-f="drain" data-dec="1" data-u="%">—</span></button><span class="l" data-c="p1-l-consumata"></span></div>
      <div class="num"><button type="button" class="val v" data-more="kwh_oggi_k"><span data-f="kwh_oggi_k" data-dec="2" data-u=" kWh">—</span></button><span class="l" data-c="p1-l-usati"></span></div>
      <div class="num"><span class="v" data-f="kwh_oggi_wb" data-dec="2" data-u=" kWh">—</span><span class="l"><span data-c="p1-l-rete"></span><span data-c="p1-rete-pct" hidden>, ${_t("p1_batteria")} +<span data-f="ricarica_oggi_pct" data-dec="0" data-u="%">—</span></span></span></div>
      <div class="num"><button type="button" class="val v" data-more="costo_oggi"><span data-f="costo_oggi" data-dec="2" data-conv="eur">—</span></button><span class="l">${_t("u_spesa_oggi")}</span></div>
      <div class="num p1-mese"><button type="button" class="val v" data-more="costo_mese"><span data-f="costo_mese" data-dec="2" data-conv="eur">—</span></button><span class="l">${_t("u_spesa_mese")}</span></div>
    </div>
    <p class="nota" data-c="p1-fermo" hidden></p>
  </section>

  <section class="sez p1-pronto terzo">
    <h2>${_t("nav_p12", "Pronto per partire")}</h2>
    <span class="segno" data-c="p1-segno" aria-hidden="true"></span>
    <p class="p1-verdetto"><span class="sr">${_t("lrn_status", "Stato")}: </span><b data-l="tile">—</b></p>
    <p class="p1-sotto" data-c="p1-partenza"></p>
      <div class="p1-serve" data-c="p1-serve" hidden><div class="ric-livello" aria-hidden="true"><div class="bar"><i data-l="socbar" style="width:0%"></i></div><span class="ric-tacca" data-c="p1-serve-tacca"></span></div><p>${_t("ric_serve")} <b data-l="target">—</b></p></div>
    ${_p1Vai("p12", _t("u_pronto_apri"))}
  </section>

  <section class="sez terzo">
    <h2>${_t("h3_efficienza", "Efficienza")}</h2>
    <div class="numeri tre p1-eff">
      <div class="num"><button type="button" class="val v" data-more="kwh_100"><span data-f="kwh_100" data-dec="2" data-conv="eff">—</span></button><span class="l" data-p1u="u_eff_kwh100">${_t("u_eff_kwh100")}</span></div>
      <div class="num"><button type="button" class="val v" data-more="km_per_kwh"><span data-f="km_per_kwh" data-dec="2" data-conv="perkwh">—</span></button><span class="l" data-p1u="u_eff_kmkwh">${_t("u_eff_kmkwh")}</span></div>
      <div class="num"><button type="button" class="val v" data-more="perc_100km"><span data-f="perc_100km" data-dec="1" data-u="%" data-conv="eff">—</span></button><span class="l" data-p1u="u_eff_perc">${_t("u_eff_perc")}</span></div>
      <div class="num"><button type="button" class="val v" data-more="costo_100"><span data-f="costo_100" data-dec="2" data-conv="eur100">—</span></button><span class="l" data-p1u="u_eff_costo100">${_t("u_eff_costo100")}</span></div>
      <div class="num"><button type="button" class="val v" data-more="costo_km"><span data-f="costo_km" data-dec="3" data-conv="eur100">—</span></button><span class="l" data-p1u="u_eff_costokm">${_t("u_eff_costokm")}</span></div>
    </div>
    <p class="nota" data-c="p1-eff-nota">${_t("p1_eff_nota")}</p>
    <p class="vuoto" data-c="p1-eff-vuoto" hidden>${_t("p1_eff_vuoto")}</p>
  </section>

  <section class="sez terzo">
    <h2>${_t("h3_ultima_ricarica", "Ultima ricarica")}</h2>
    <p class="vuoto" data-c="p1-ult-vuoto" hidden>${_t("p1_ult_vuoto")}</p>
    <div data-c="p1-ult-righe">
    <div class="p1-salto" data-c="p1-salto" aria-hidden="true"></div>
    <div class="row"><span>${_t("p1_quando")}</span><b data-v="p1_ult_data">—</b></div>
    <div class="row"><span data-c="p1-l-ult"></span><b><span data-f="energia_ult" data-conv="num" data-u=" kWh">—</span></b></div>
    <div class="row"><span>${_t("lbl_batteria", "Batteria")}</span><b data-f="batt_ult_pct">—</b></div>
    <div class="row"><span>${_t("p1_potenza")}</span><b><span data-f="media_ult" data-conv="num" data-u=" kW">—</span></b></div>
    <div class="row"><span>${_t("p1_costo")}</span><b><span data-f="costo_ult" data-dec="2" data-conv="eur">—</span></b></div>
    <div class="row" data-c="p1-resa"><span>${_t("p1_resa")}</span><b><span data-f="eff_ric" data-conv="num" data-u="%">—</span></b></div>
    </div>
    <div class="p1-vie">${_p1Vai("p4", _t("nav_p4", "Ricariche"))}<span data-c="p1-vai-wb">${_p1Vai("p11", "Wallbox")}</span></div>
  </section>

  <section class="sez p1-posizione">
    <h2>${_t("u_posizione")}</h2>
    <p class="p1-verdetto"><button type="button" class="val" data-more="loc"><b data-v="cmd_zona">—</b></button></p>
    <p class="p1-sotto"><span class="sr">${_t("u_indirizzo")}: </span><span data-v="cmd_addr">—</span></p>
    <p class="p1-sotto" data-c="p1-moto"><span class="sr">${_t("lbl_viaggio_in_corso", "Viaggio in corso")}: </span><span data-f="trip_attivo">—</span></p>
    <div class="mapbox" id="evmap"></div>
    <div class="p1-storia" data-c="pos-history"><p class="vuoto">${_t("p1_no_pos")}</p></div>
  </section>

  <div class="p1-lato">
    <section class="sez" data-c="tyres" style="display:none">
      <h2>${_t("h3_pressione_gomme", "Pressione gomme")}</h2>
      <div class="gomme p1-gomme" data-c="tyre-rows"></div>
      <p class="nota">${_t("p1_gomme_nota")}</p>
      <p class="vuoto" data-c="p1-gomme-vuoto" hidden>${_t("p1_gomme_vuoto")}</p>
    </section>
    <section class="sez">
      <h2>${_t("h3_scadenze_e_manutenzione", "Scadenze e manutenzione")}</h2>
      <div class="p1-sc" data-c="tab-scadenze-p1"></div>
      ${_p1Vai("p6", _t("nav_p6", "Manutenzione"))}
    </section>
  </div>

  <section class="sez terzo p1-automazioni">
    <h2>${_t("h3_automazioni_attive", "Automazioni attive")}</h2>
    <div class="p1-auto" data-c="autos-on"></div>
    ${_p1Vai("p9", _t("nav_p9", "Automazioni"))}
  </section>

  <section class="sez terzo p1-risp">
    <h2>${_t("u_risparmio_netto")}</h2>
    <p class="p1-verdetto"><span class="sr">${_t("u_netto")}: </span><b><span data-f="risp_netto_tot" data-dec="2" data-conv="eur">—</span></b></p>
    <div class="p1-parti" data-c="p1-parti" aria-hidden="true" hidden></div>
    <div class="row"><span><i class="p1-q q1"></i><span data-c="p1-l-carb"></span></span><b><span data-f="risp_tot" data-dec="2" data-conv="eur">—</span></b></div>
    <div class="row"><span><i class="p1-q q2"></i>${_t("lbl_tagliandi", "+ Tagliandi")}</span><b><span data-f="risp_tagliandi" data-dec="2" data-conv="eur">—</span></b></div>
    <div class="row"><span><i class="p1-q q3"></i>${_t("lbl_bollo", "+ Bollo")}</span><b><span data-f="risp_bollo" data-dec="2" data-conv="eur">—</span></b></div>
    ${_p1Vai("p7", _t("nav_p7", "Risparmi"))}
  </section>

  <section class="sez p1-km terzo">
    <h2 data-p1u="u_km7">${_t("u_km7")}</h2>
    <div data-c="km7"></div>
  </section>
  </div>`,

  p2: `<h1>Viaggi</h1>
  <section class="vg-corso" data-vg="corso" hidden>
    <div class="vg-corso-testo"><h2>${_t("vg_corso")}</h2><div data-vg="corso-dati"></div></div>
    <button type="button" class="btn" data-cmd="close_trip">${_ico("bandiera")}${_t("dlg_close_si")}</button>
  </section>
  <p class="vg-somma" data-vg="somma"><span><b data-f="stat_km_tot" data-dec="0">—</b> <span data-vg="u-km">km</span></span>
    <span>${_t("vg_l_in")} <b data-f="stat_n_trip" data-dec="0">—</b> ${_t("vg_l_viaggi")}</span>
    <span>${_t("vg_l_media")} <b data-f="stat_eff" data-dec="1">—</b> <span data-vg="u-eff">kWh/100km</span></span></p>
  <section class="sez">
    <h2>${_t("vg_h_elenco")}</h2>
    <div class="vg-barra" data-vg="barra">
      <input type="search" class="vg-cerca" data-tq aria-label="${_t("vg_cerca_l")}" placeholder="${_t("vg_cerca")}">
      <details class="apri vg-filtri"><summary><span data-vg="filtri-t">${_t("vg_filtri")}</span></summary>
        <div class="campi">
          <label class="campo">${_t("vg_anno")}<select data-tf="year"><option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option></select></label>
          <label class="campo">${_t("vg_mese")}<select data-tfm="month"><option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option></select></label>
          <label class="campo">${_t("vg_dal")}<input type="date" data-tfd="from"></label>
          <label class="campo">${_t("vg_al")}<input type="date" data-tfd="to"></label>
          <button type="button" class="btn testo" data-cmd="tfilter-reset">${_t("u_azzera_date")}</button>
        </div>
      </details>
    </div>
    <p class="vg-stato" role="status" tabindex="-1" data-vg="stato"></p>
    <table class="vg-tab" data-vg="tabella"><caption class="sr">${_t("vg_h_elenco")}</caption>
      <thead><tr><th>${_t("vg_th_percorso")}</th><th class="dx">${_t("vg_distanza")}</th><th>${_t("vg_batteria")}</th><th>${_t("vg_energia")}</th><th class="dx">${_t("vg_spesa")}</th></tr></thead>
      <tbody data-c="tab-viaggi"></tbody></table>
    <p class="vuoto" data-vg="vuoto" hidden></p>
    <div class="azioni-riga"><button type="button" class="btn" data-cmd="vg-altri" data-vg="altri" hidden></button><button type="button" class="btn" data-cmd="vg-azzera" data-vg="azzera" hidden>${_t("vg_azzera")}</button></div>
    <p class="nota" data-vg="note" hidden></p>
  </section>
  <section class="sez vg-arch" data-vg="arch"><h2>${_t("h3_archivio", "Archivio")}</h2><div data-c="tree">—</div></section>
  <section class="sez" data-vg="csv-sez"><h2>${_t("costi_csv_t")}</h2>
    <p class="nota">${_t("costi_csv_d")}</p>
    <div class="azioni-riga"><button type="button" class="btn" data-cmd="csv">${_ico("file")}${_t("btn_csv", "Salva CSV su Home Assistant")}</button></div>
    <p class="nota" data-admin-note style="display:none">${_t("admin_only")}</p>
  </section>`,

  p3: `<h1>Statistiche</h1>
  <p class="vuoto" data-vg="per-nuovo" hidden>${_t("vg_stat_nuovo")}</p>
  <section class="sez senza-filo"><h2>${_t("vg_h_30")}</h2><div data-vg="g30"></div></section>
  <section class="sez">
    <h2>${_t("vg_per_periodo")}</h2>
    <div class="scorri"><table class="vg-per" data-vg="per"><caption class="sr">${_t("vg_per_periodo")}</caption>
      <thead><tr><th>${_t("vg_periodo")}</th><th class="dx" data-vg-col="km">${_t("vg_distanza")}</th><th class="dx">${_t("vg_usata")}</th><th class="dx">${_t("vg_caricata")}</th><th class="dx" data-vg-col="casa">${_t("vg_rete_casa")}</th><th class="dx" data-vg-col="fv">${_t("vg_sole")}</th><th class="dx" data-vg-col="batteria">${_t("vg_batt_casa")}</th><th class="dx" data-vg-col="pubblica">${_t("vg_colonnine")}</th></tr></thead>
      <tbody>${["Oggi", "Ieri", "Settimana", "Mese", "Anno"].map((p) => `<tr><th scope="row">${p}</th>${["km", "usati", "caricati", "casa", "fv", "batteria", "pubblica"].map((c) => `<td class="dx" data-per="${p.toLowerCase()}|${c}" data-vg-col="${c}">—</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <button type="button" class="btn vg-altre" data-cmd="vg-fonti" aria-expanded="false">${_t("vg_per_fonti")}</button>
  </section>
  <div class="grid g2">
    <section class="sez"><h2>${_t("vg_h_totali")}</h2>
      <dl class="vg-totali">${[["tot_viaggi", "vg_t_viaggi"], ["tot_km", "vg_distanza"], ["eff_media", "vg_t_consumo"], ["tempo", "vg_t_tempo"], ["energia", "vg_usata"], ["n_ricariche", "vg_t_ricariche"], ["energia_caricata", "vg_caricata"]].map(([id, k]) => `<div><dt>${_t(k)}</dt><dd data-t="${id}">—</dd></div>`).join("")}</dl>
    </section>
    <section class="sez"><h2>${_t("vg_h_fonti")}</h2>
      <div class="impilata" role="img" data-vg="fonti"></div>
      <div class="row"><span><i class="vg-q casa" aria-hidden="true"></i>${_t("lbl_casa_wallbox", "Rete di casa")}</span><b><span data-f="energia_casa" data-dec="2" data-u=" kWh">—</span></b></div>
      <div class="row" data-vg="r-bat" hidden><span><i class="vg-q batteria" aria-hidden="true"></i>${_t("vg_fonte_bat")}</span><b data-vg="bat">—</b></div>
      <div class="row" data-vg="r-fv"><span><i class="vg-q sole" aria-hidden="true"></i>${_t("lbl_fotovoltaico", "Fotovoltaico")}</span><b><span data-f="fv_tot" data-dec="2" data-u=" kWh">—</span></b></div>
      <div class="row"><span><i class="vg-q pubblica" aria-hidden="true"></i>${_t("lbl_colonnine", "Colonnine")}</span><b data-attr="statistiche_viaggi|caricata_pubblica" data-u=" kWh">—</b></div>
    </section>
  </div>
  <section class="sez"><h2>${_t("vg_h_rotte")}</h2>
    <div class="campi" data-vg="rotte-campi"><label class="campo">${_t("vg_anno")}<select data-rf="year"><option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option></select></label>
      <label class="campo">${_t("vg_mese")}<select data-rfm="month"><option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option></select></label></div>
    <p class="vuoto" data-vg="rotte-vuoto" hidden>${_t("vg_nessuno")}</p>
    <table class="vg-rotte" data-vg="rotte-tab"><caption class="sr">${_t("vg_h_rotte")}</caption>
      <thead><tr><th>${_t("vg_th_percorso")}</th><th class="dx">${_t("vg_t_viaggi")}</th><th class="dx">${_t("vg_distanza")}</th><th class="dx">${_t("vg_energia")}</th><th class="dx">${_t("vg_consumo")}</th><th class="dx">${_t("vg_spesa")}</th></tr></thead>
      <tbody data-c="tab-rotte"></tbody></table>
    <button type="button" class="btn vg-altre" data-cmd="vg-rotte" data-vg="rotte-tutte" aria-expanded="false" hidden></button>
  </section>
  <section class="sez"><h2>${_t("vg_h_mesi")}</h2>
    <div class="campi" data-vg="mesi-campi"><label class="campo">${_t("vg_anno")}<select data-myear="year"><option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option></select></label></div>
    <p class="vg-leg" data-vg="leg"></p>
    <div data-c="tab-mesi"></div>
  </section>`,

  p4: `<h1>Ricariche</h1>
  <section class="ric-eroe">
    <h2>${_t("ric_spesa")}</h2>
    <div class="ric-periodi" role="group" aria-label="${_t("ric_f_periodo")}">
      <button type="button" class="tile" data-cmd="ric_period" data-per="Oggi" aria-pressed="false"><span class="l">Oggi</span><span class="v" data-c="ric-costo-oggi">—</span><span class="nota"><span data-f="kwh_oggi_wb" data-dec="2">—</span> kWh</span></button>
      <button type="button" class="tile" data-cmd="ric_period" data-per="Settimana" aria-pressed="false" title="${_t("ttl_filtra_settimana", "Filtra: settimana")}"><span class="l">Settimana</span><span class="v" data-c="ric-costo-sett">—</span><span class="nota"><span data-f="kwh_sett_wb" data-dec="2">—</span> kWh</span></button>
      <button type="button" class="tile" data-cmd="ric_period" data-per="Mese" aria-pressed="false" title="${_t("ttl_filtra_mese", "Filtra: mese")}"><span class="l">Mese</span><span class="v" data-c="ric-costo-mese">—</span><span class="nota"><span data-f="kwh_mese_wb" data-dec="2">—</span> kWh</span></button>
      <button type="button" class="tile" data-cmd="ric_period" data-per="Anno" aria-pressed="false" title="${_t("ttl_filtra_anno", "Filtra: anno")}"><span class="l">Anno</span><span class="v" data-c="ric-costo-anno">—</span><span class="nota"><span data-f="kwh_anno_wb" data-dec="2">—</span> kWh</span></button>
    </div>
    <p class="ric-sotto">${_t("ric_periodi_nota")}</p>
  </section>
  <section class="sez ric-storico">
    <h2>${_t("h3_storico_ricariche", "Storico ricariche")}</h2>
    <p class="vuoto" data-c="ric-nessuna" hidden>${_ui("Nessuna ricarica registrata")}. ${_t("ric_vuoto")}</p>
    <details class="apri ric-manuale" data-tk="ric-manuale"><summary>${_ico("piu")}<span data-c="ric-man-titolo">${_t("h3_aggiungi_ricarica_manuale", "Aggiungi ricarica manuale")}</span></summary>
      <div class="ric-form ric-mod" data-ric-mod="manuale">
        <div class="ric-campi-form">
          <label class="campo">Data
            <input type="date" data-mc="data"></label>
          <label class="campo">kWh
            <input type="number" data-mc="kwh" aria-label="kWh" step="0.01" min="0" inputmode="decimal"><span class="campo-err" id="err-kwh" hidden></span></label>
          <label class="campo">Costo €
            <input type="number" data-mc="costo" step="0.01" min="0" inputmode="decimal"></label>
          <label class="campo" title="${_t("ric_ttl_km")}">km
            <input type="number" data-mc="km" step="1" min="0" inputmode="numeric"></label>
          <label class="campo">Durata min
            <input type="number" data-mc="durata" step="1" min="0" inputmode="numeric"></label>
          <label class="campo">Tipo
            <select data-mc="tipo"><option value="Casa">${_t("opt_casa", "Casa")}</option><option value="Fotovoltaico">${_t("opt_fotovoltaico", "Fotovoltaico")}</option><option value="Pubblica" selected>${_t("opt_pubblica", "Pubblica")}</option><option value="Manuale">${_t("opt_manuale", "Manuale")}</option></select></label>
          <label class="campo" data-ric="largo">Descrizione
            <input data-mc="descrizione" placeholder="${_t("ph_es_colonnina_dc_autostrada", "es. colonnina DC")}"></label>
        </div>
        <div class="ric-salva">
          <button type="button" class="btn ric-primo" data-cmd="add_charge_manual">${_t("btn_add_charge", "Registra ricarica")}</button>
          <button type="button" class="btn" data-cmd="cancel_edit_charge" style="display:none">${_t("btn_cancel_edit", "Annulla modifica")}</button>
          <span class="ric-sporco" role="status" data-c="ric-sporco-manuale"></span>
        </div>
        <div class="nota">Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.</div>
      </div>
    </details>
    <button type="button" class="btn ric-filtri-b" data-cmd="ric_filtri" aria-expanded="false">${_t("vg_filtri")}</button>
    <div class="ric-filtri">
      <label class="campo">${_t("ric_f_tipo")}<select data-sel="sel_tipo"></select></label>
      <label class="campo">${_t("ric_f_periodo")}<select data-sel="sel_periodo"></select></label>
      <label class="campo">${_t("ric_f_mese")}<select data-sel="sel_mese"></select></label>
      <label class="campo">${_t("ric_f_anno")}<select data-sel="sel_anno"></select></label>
      <label class="campo ric-cerca">${_t("ric_f_cerca")}<input type="search" data-rs placeholder="${_t("ph_cerca", "Cerca")}"></label>
    </div>
    <p class="ric-attivo"><span data-c="ric-attivo" role="status"></span><button type="button" class="btn testo" data-c="ric-togli" hidden>${_t("ric_togli")}</button></p>
    <div class="due-col ric-lista">
      <div data-c="cal-ric"></div>
      <div>
        <div class="scorri ric-tabbox"><table class="ric-tab"><tr><th>Data</th><th>Tipo</th><th class="dx">${_t("costi_h_rete")}</th><th class="dx">Costo</th><th><span class="sr">${_t("ric_azioni")}</span></th></tr>
        <tbody data-c="tab-ricariche"></tbody></table></div>
        <p class="nota" data-admin-note style="display:none">${_t("ric_solo_admin")}</p>
      </div>
    </div>
  </section>
  <section class="sez" data-c="ric-distrib">
    <h2>${_t("h3_distribuzione_ricariche", "Distribuzione ricariche")}</h2>
    <div class="ric-due">
      <div><h3>${_t("ric_h_acdc")}</h3>
        <div data-c="donut-acdc"></div></div>
      <div><h3>${_t("ric_h_casa")}</h3>
        <div data-c="donut-casa"></div></div>
    </div>
    <div class="numeri sei ric-riepilogo">
      <div class="num"><span class="v" data-cs="n">—</span><span class="l">${_t("vg_t_ricariche")}</span></div>
      <div class="num"><span class="v" data-cs="kwh">—</span><span class="l">${_t("lbl_energia_totale")}</span></div>
      <div class="num"><span class="v" data-cs="durata">—</span><span class="l">Durata media</span></div>
      <div class="num"><span class="v" data-cs="picco">—</span><span class="l">${_t("ric_l_picco")}</span></div>
      <div class="num"><span class="v" data-cs="costo">—</span><span class="l">${_t("ric_costo_totale")}</span></div>
      <div class="num"><span class="v" data-cs="prezzo">—</span><span class="l" data-c="ric-l-prezzo"></span></div>
    </div>
  </section>
  <div class="ric-due" data-c="ric-mensili">
    <section class="sez"><h2>${_t("h3_costo_ricarica_mese", "Spesa per mese")}</h2><div data-c="ric-graf-costo" data-notr></div>
      <p class="nota">${_t("ric_graf_nota")}</p></section>
    <section class="sez"><h2 data-c="ric-h-prezzo"></h2><div data-c="ric-graf-prezzo" data-notr></div>
      <p class="nota">${_t("vg_prezzo_d")}</p></section>
  </div>`,
  p5: `<h1>Salute batteria</h1>
  <section class="costi-eroe">
    <div data-c="costi-soh"></div>
  </section>

  <div class="p1-coppie">
    <section class="sez">
      <h2>${_t("costi_valori")}</h2>
      <label class="campo">${_t("costi_soh_uff_campo")}<input type="number" inputmode="decimal" min="50" max="100" step="0.1" data-n="n_soh" class="costi-corto"></label>
      <p class="nota">${_frasi(_t("costi_soh_uff_nota"), _t("costi_salva_subito"))}</p>
      <div class="row"><span>${_t("costi_soh_stimato")}</span><b><span data-f="soh_est" data-u="%">—</span></b></div>
      <div class="row"><span>${_t("costi_cap_nom")}</span><b><span data-f="cap_nom" data-u=" kWh">—</span></b></div>
      <div class="row"><span>${_t("h3_kwh_per_1", "Energia per 1%")}</span><b><span data-f="kwh_1pct" data-u=" kWh">—</span></b></div>
      <p class="nota">${_t("costi_kwh1_nota")}</p>
    </section>
    <section class="sez">
      <h2>${_t("costi_autonomia")}</h2>
      <div data-c="costi-range"></div>
      <p class="nota">${_t("vg_autonomia_d")}</p>
    </section>
  </div>

  <div class="p1-coppie">
    <section class="sez">
      <h2>${_t("costi_fermo")}</h2>
      <div data-c="costi-fermo"></div>
    </section>
    <section class="sez">
      <h2>${_t("h3_dove_finisce_l_energia", "Dove finisce l'energia")}</h2>
      <p class="vuoto" data-costi="senza-wb">${_t("costi_senza_wb")}</p>
      <div data-costi="con-wb">
        <p class="nota">${_t("costi_ultima")}</p>
        <div data-c="costi-energia"></div>
        <div class="row"><span>${_t("lbl_dalla_rete_ac", "Erogata (AC)")}</span><b><span data-f="rete_ult" data-u=" kWh">—</span></b></div>
        <div class="row"><span><i class="costi-q costi-en" aria-hidden="true"></i>${_t("lbl_in_batteria", "In batteria")}</span><b><span data-f="batt_ult" data-u=" kWh">—</span></b></div>
        <div class="row"><span><i class="costi-q costi-disp" aria-hidden="true"></i>${_t("lbl_dispersa", "Dispersa")}</span><b><span data-f="dispersa_ult" data-u=" kWh">—</span></b></div>
        <div class="row"><span>${_t("lbl_efficienza", "Resa di ricarica")}</span><b><span data-f="eff_ric" data-u="%">—</span></b></div>
      </div>
    </section>
  </div>

  <section class="sez" data-costi="con-wb">
    <h2>${_t("h3_sessioni_analizzate", "Ricariche analizzate")}</h2>
    <p class="nota">${_t("costi_ses_nota")}</p>
    <div class="scorri"><table><tr><th>Data</th><th class="dx">${_t("costi_h_delta")}</th><th class="dx">${_t("costi_h_rete")}</th><th class="dx">${_t("costi_h_batt")}</th><th class="dx">${_t("costi_h_resa")}</th></tr>
    <tbody data-c="tab-salute"></tbody></table></div>
    <div data-c="costi-sessioni-altre"></div>
  </section>`,
  p6: `<h1>Manutenzione</h1>
  <section class="costi-eroe">
    <h2>${_t("h3_scadenze", "Scadenze")}</h2>
    <div data-c="costi-scadenze"></div>
  </section>

  <div class="costi-moduli">
    <section class="sez">
      <h2>${_t("h3_tagliando", "Tagliando")}</h2>
      <div class="row"><span>${_t("costi_prossimo_tag")}</span><b data-costi="tag-prossimo">—</b></div>
      <p class="nota" data-costi="tag-nota"></p>
      <div data-costi-modulo="mk:tagliando">
        <label class="campo">${_t("lbl_scadenza_a_km", "Scadenza a km")}<input type="number" inputmode="numeric" min="0" data-mk="tagliando"></label>
        <label class="campo">${_t("lbl_scadenza_a_data", "Scadenza a data")}<input type="date" data-mk="tagliando" data-mdate="1"></label>
        <div class="azioni-riga"><button type="button" class="btn costi-salva" data-cmd="maint_tagliando">Salva scadenza tagliando</button><button type="button" class="btn testo" data-cmd="costi_annulla_tagliando" data-costi-sporco hidden>${_t("dlg_annulla")}</button></div>
        <p class="costi-sporco" role="status" data-costi-sporco hidden>${_t("costi_non_salvate")}</p>
      </div>
    </section>
    <section class="sez">
      <h2>${_t("h3_cambio_gomme", "Cambio gomme")}</h2>
      <div class="row"><span>${_t("lbl_ultimo_cambio_a", "Ultimo cambio a")}</span><b data-costi="gomme-ultimo">—</b></div>
      <div class="row"><span>${_t("lbl_prossimo_cambio", "Prossimo cambio")}</span><b><span data-gomme="prossimo">—</span></b></div>
      <div data-costi-modulo="mk:gomme">
        <label class="campo">${_t("lbl_ultimo_cambio_km", "Ultimo cambio (km)")}<input type="number" inputmode="numeric" min="0" data-mk="gomme" placeholder="${_t("ph_es_60000", "es. 60000")}"></label>
        <label class="campo">${_t("costi_data_facolt")}<input type="date" data-mk="gomme" data-mdate="1"></label>
        <div class="azioni-riga"><button type="button" class="btn costi-salva" data-cmd="maint_gomme">Salva</button><button type="button" class="btn testo" data-cmd="costi_annulla_gomme" data-costi-sporco hidden>${_t("dlg_annulla")}</button></div>
        <p class="costi-sporco" role="status" data-costi-sporco hidden>${_t("costi_non_salvate")}</p>
      </div>
      <p class="nota">${_t("costi_gomme_nota")}</p>
    </section>
    <section class="sez">
      <h2>${_t("h3_assicurazione", "Assicurazione")}</h2>
      <div class="row"><span>${_t("lbl_scadenza", "Scadenza")}</span><b><span data-costi="ass-data"><span data-attr="assicurazione|data" data-d="1">—</span> · <span data-gg="assic">—</span></span><span data-costi="ass-senza" hidden>${_t("costi_sc_senza_data")}</span></b></div>
      <div data-costi-modulo="f:ass">
        <label class="campo">${_t("costi_data_ass")}<input type="date" data-costi-f="ass"></label>
        <div class="azioni-riga"><button type="button" class="btn costi-salva" data-cmd="costi_salva_ass">${_t("costi_salva_data")}</button><button type="button" class="btn testo" data-cmd="costi_annulla_ass" data-costi-sporco hidden>${_t("dlg_annulla")}</button></div>
        <p class="costi-sporco" role="status" data-costi-sporco hidden>${_t("costi_non_salvate")}</p>
      </div>
      <div class="azioni-riga">
        <button type="button" class="btn" data-cmd="ass_plus6">Rinnova +6 mesi</button>
        <button type="button" class="btn" data-cmd="ass_plus12">Rinnova +1 anno</button></div>
      <label class="campo costi-stacco">${_t("costi_costo_annuo")}<input type="number" inputmode="decimal" min="0" data-n="n_assic"></label>
      <p class="nota">${_t("costi_salva_subito")}</p>
    </section>
  </div>

  <div class="p1-coppie larga">
    <section class="sez">
      <h2>${_t("h3_interventi_registrati", "Interventi registrati")}</h2>
      <div class="nota" data-admin-note style="display:none">${_t("p6_solo_admin")}</div>
      <div class="scorri"><table class="costi-interventi"><tr><th>Data</th><th>${_t("costi_distanza")}</th><th>Tipo</th><th class="dx">${_t("costi_costo")}</th><th><span class="sr">${_t("costi_azioni")}</span></th></tr>
      <tbody data-c="tab-tagliandi"></tbody></table></div>
      <div class="row totale"><span>${_t("lbl_speso_finora", "Speso finora")}</span><b data-costi="tag-speso">—</b></div>
    </section>
    <div>
      <section class="sez" data-costi-modulo="f:add">
        <h2>${_t("h3_registra_intervento", "Registra intervento")}</h2>
        <div class="costi-campi">
          <label class="campo">${_t("costi_l_tipo")}<select data-ma="tipo"><option value="Tagliando">${_t("opt_tagliando", "Tagliando")}</option><option value="Cambio gomme">${_t("opt_cambio_gomme", "Cambio gomme")}</option><option value="Riparazione">${_t("opt_riparazione", "Riparazione")}</option><option value="Altro">${_t("opt_altro", "Altro")}</option></select></label>
          <label class="campo">${_t("costi_l_data")}<input type="date" data-ma="data"></label>
          <label class="campo">${_t("costi_l_km")}<input type="number" inputmode="numeric" min="0" data-ma="km"></label>
          <label class="campo">${_t("costi_l_costo")}<input type="number" inputmode="decimal" min="0" step="0.01" data-ma="costo"></label>
        </div>
        <p class="nota">${_t("costi_data_vuota")}</p>
        <div class="azioni-riga"><button type="button" class="btn costi-salva" data-cmd="maint_add">Aggiungi intervento</button><button type="button" class="btn testo" data-cmd="costi_annulla_add" data-costi-sporco hidden>${_t("dlg_annulla")}</button></div>
        <p class="costi-sporco" role="status" data-costi-sporco hidden>${_t("costi_non_salvate")}</p>
        <p class="esito" role="status" data-esito="costi-add"></p>
      </section>
      <section class="sez netto">
        <h2>${_t("h3_risparmio_manutenzione", "Risparmio manutenzione")}</h2>
        <div class="row"><span data-c="lbl-teo-tag">${_t("lbl_teo_tag", "Auto termica, stima")}</span><b><span data-f="teo_tagliandi" data-dec="2" data-soldi="1">—</span></b></div>
        <div class="row"><span data-c="lbl-spesa-tag">${_t("lbl_spesa_tagliandi_ev", "Spesa reale per tagliandi")}</span><b><span data-f="spesa_tagliandi" data-dec="2" data-soldi="1">—</span></b></div>
        <div class="row"><span>${_t("lbl_risparmio_tagliandi", "Risparmio tagliandi")}</span><b class="costi-buono"><span data-f="risp_tagliandi" data-dec="2" data-soldi="1">—</span></b></div>
        <div class="row"><span>${_t("lbl_risparmio_bollo", "Risparmio bollo")}</span><b><span data-f="risp_bollo" data-dec="2" data-soldi="1">—</span></b></div>
        <div class="azioni-riga"><button type="button" class="btn testo" data-p="p7">${_t("costi_vai_p7")}</button></div>
      </section>
    </div>
  </div>`,
  p7: `<h1>Risparmi</h1>
  <section class="costi-eroe">
    <div data-c="bar-risp"></div>
    <div class="scorri" data-costi="con"><table class="costi-tab">
      <tr><th>Voce</th><th class="dx">Auto termica</th><th class="dx">Auto elettrica</th><th class="dx">Differenza</th></tr>
      <tr><th scope="row"><i class="costi-q costi-en" aria-hidden="true"></i>Carburante</th><td class="dx"><span data-sv="t_carb">—</span></td><td class="dx"><span data-sv="e_ric">—</span></td><td class="dx"><b data-sv="d_carb">—</b></td></tr>
      <tr><th scope="row"><i class="costi-q costi-pre" aria-hidden="true"></i>Ricariche prima<span class="costi-muto"> (dichiarate, <span data-sv="pre_kwh">—</span> kWh)</span></th><td class="dx">—</td><td class="dx"><span data-sv="e_pre">—</span></td><td class="dx"><b data-sv="d_pre">—</b></td></tr>
      <tr><th scope="row"><i class="costi-q costi-tag" aria-hidden="true"></i>Tagliandi</th><td class="dx"><span data-sv="t_tag">—</span></td><td class="dx"><span data-sv="e_tag">—</span></td><td class="dx"><b data-sv="d_tag">—</b></td></tr>
      <tr><th scope="row"><i class="costi-q costi-bol" aria-hidden="true"></i>Bollo</th><td class="dx"><span data-sv="t_bollo">—</span></td><td class="dx"><span data-sv="e_bollo">—</span></td><td class="dx"><b data-sv="d_bollo">—</b></td></tr>
      <tr class="costi-tot"><th scope="row">Totale</th><td class="dx"><b data-sv="t_tot">—</b></td><td class="dx"><b data-sv="e_tot">—</b></td><td class="dx"><b data-sv="d_tot">—</b></td></tr>
    </table></div>
  </section>

  <div class="grid g2">
    <section class="sez" data-costi="con">
      <h2>${_t("h3_risparmio_per_periodo", "Risparmio per periodo")}</h2>
      <div class="row"><span>${_t("lbl_mese", "Mese")}</span><b><span data-f="risp_mese" data-dec="2" data-soldi="1">—</span></b></div>
      <div class="row"><span>${_t("lbl_anno", "Anno")}</span><b><span data-f="risp_anno" data-dec="2" data-soldi="1">—</span></b></div>
      <div class="row totale"><span>${_t("lbl_tot_carb", "Totale (solo carburante)")}</span><b><span data-sv="tot_carb">—</span></b></div>
      <p class="nota">${_t("costi_periodo_nota")}</p>
      <p class="nota" data-sv="nota_pre"></p>
      <div class="row"><span>${_t("costi_percorsi")}</span><b><span data-sv="km">—</span></b></div>
      <div class="row"><span>${_t("costi_prezzo_medio")}</span><b><span data-sv="prezzo">—</span></b></div>
    </section>
    <div>
      <section class="sez" data-costi="co2">
        <h2>${_t("h3_co2_evitata", "CO2 evitata")}</h2>
        <div class="big" data-costi="co2-tot">—</div>
        <div class="row"><span>${_t("costi_co2_anno")}</span><b data-costi="co2-quest_anno">—</b></div>
        <div class="row"><span>${_t("costi_co2_term")}</span><b data-costi="co2-emesso_termica">—</b></div>
        <div class="row"><span>${_t("costi_co2_rete")}</span><b data-costi="co2-emesso_rete">—</b></div>
        <p class="nota">${_t("vg_co2_d")}</p>
      </section>
      <section class="sez" data-costi="fv">
        <h2>${_t("h3_fotovoltaico", "Fotovoltaico")}</h2>
        <p class="vuoto" data-costi="fv-no">${_t("costi_fv_vuoto")}</p>
        <div data-costi="fv-si">
          <div class="row" data-costi="con"><span>${_t("lbl_risparmiato_col_fv", "Risparmiato col fotovoltaico")}</span><b class="costi-buono"><span data-sv="fv_eur">—</span></b></div>
          <div class="row"><span>${_t("lbl_energia_dal_fv", "Energia dal fotovoltaico")}</span><b><span data-f="fv_tot" data-u=" kWh">—</span></b></div>
          <div class="row"><span>${_t("lbl_ricaricato_fv_questo_mese", "Dal fotovoltaico questo mese")}</span><b><span data-f="fv_mese" data-u=" kWh">—</span></b></div>
          <p class="nota">${_t("p7_formula_fv")}</p>
        </div>
      </section>
    </div>
  </div>

  <section class="sez costi-affid" data-costi="con">
    <h2>${_t("h3_affidabilità_del_confronto", "Affidabilità del confronto")}</h2>
    <div class="row"><span><b>Da installazione</b>, ${_t("costi_solo_reali")}</span><b class="costi-buono"><span data-sv="i_diff">—</span></b></div>
    <p class="nota" data-costi="inst"></p>
    <div class="row"><span><b>${_t("lbl_tot_carb", "Totale (solo carburante)")}</b>, ${_t("costi_con_dichiarati")}</span><b><span data-sv="tot_carb">—</span></b></div>
    <p class="nota" data-costi="dist"></p>
    <p class="costi-avviso" data-sv="warn_sempre"></p>
    <details class="apri"><summary>${_t("h3_come_si_calcola", "Come si calcola")}</summary>
      <p class="nota">
        <b>Termica</b>${_t("p7_calc_termica")}<br>
        <b>Elettrica</b>${_t("p7_calc_elettrica")}<br>
        <b>Risparmio</b>: termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.</p>
      <div class="note">${_t("note_confronto", "Il confronto <b>da installazione</b> è il più attendibile: entrambi i lati nascono da dati reali\n      (km percorsi con l'integrazione attiva contro ricariche registrate). Quello <b>totale</b> dipende dai\n      kWh/€ che hai inserito in Configura → Prezzi. Entrambi usano i km <b>dall'attivazione</b>, non\n      l'odometro intero: i chilometri già percorsi da altri (auto usata) non entrano nel confronto.")}</div>
    </details>
  </section>`,


  p8: `<h1>${_t("nav_p8", "Analisi consumi")}</h1>
  <div class="grid g2 vg-temp">
    <section class="sez senza-filo"><h2>${_t("h3_consumi_vs_temperatura", "Consumo di ogni viaggio")}</h2>
      <label class="campo vg-periodo">${_t("vg_periodo")}<select data-trend="trend"><option value="week">${_t("opt_settimana", "Settimana")}</option><option value="month">${_t("opt_mese", "Mese")}</option><option value="season">${_t("opt_stagione", "Stagione")}</option><option value="all" selected>${_t("opt_tutto", "Tutto")}</option></select></label>
      <div id="tempchart" style="min-height:160px"></div>
      <p class="vg-lettura" role="status" data-vg="lettura"></p>
      <div data-vg="temp-dati"></div></section>
    <div class="vg-lato">
    <section class="sez"><h2>${_t("h3_consumi_per_fascia", "Consumi per fascia")}</h2>
      <div id="tempbars"></div>
      <p class="nota">${_t("vg_fascia_d")}</p></section>
    <section class="sez"><h2>${_t("vg_h_stagioni")}</h2>
      <div data-c="stagioni"></div>
      <p class="nota" data-vg="stag-nota">${_t("vg_stagioni_d")}</p></section>
  <div class="vg-adesso sez">
    <div class="row"><span>${_t("lbl_temperatura_esterna", "Temperatura esterna")}</span><b><span data-f="temp_est" data-dec="1" data-u=" °C">—</span></b></div>
    <div class="row"><span>${_t("lbl_consumo_attuale", "Consumo attuale")}</span><b><button type="button" class="val" data-more="kwh_100"><span data-vg="consumo">—</span></button></b></div>
  </div>
    </div>
  </div>
  <div class="grid g2">
    <div>
    <section class="sez"><h2>${_t("h3_trend_mensile_kwh_100km", "Trend mensile kWh/100km")}</h2><div data-c="trend_mese"></div></section>
    <section class="sez"><h2>${_t("h3_top_e_stop_mese", "Migliore e peggiore del mese")}</h2>
      <div class="row"><span>${_t("lbl_migliore", "Migliore")}<small class="vg-s" data-vg="meta-migliore"></small></span><b><span data-topstop="migliore|kwh_per_100km">—</span> <span data-vg="u-migliore"></span></b></div>
      <div class="row"><span>${_t("lbl_peggiore", "Peggiore")}<small class="vg-s" data-vg="meta-peggiore"></small></span><b><span data-topstop="peggiore|kwh_per_100km">—</span> <span data-vg="u-peggiore"></span></b></div></section>
    <section class="sez"><h2>${_t("h3_orario_di_partenza", "Orario di partenza")}</h2><div data-c="orari"></div></section>
    </div>
    <section class="sez"><h2>${_t("h3_efficienza_per_zona", "Consumo per zona")}</h2><div data-c="eff_zona"></div>
      <p class="nota">${_t("vg_zona_d")}</p></section>
  </div>
`,

  p9: `<h1>Automazioni</h1>
  <section class="ric-eroe ric-smart comandi" data-c="smart" data-notr hidden>
    <h2>${_t("sm_h")}</h2>
    <p class="ric-frase" data-c="sm-frase">—</p>
    <p class="ric-sotto" data-c="sm-sotto"></p>
    <p class="sm-avviso" data-c="sm-avviso" hidden></p>
    <p class="nota" data-c="sm-fonte"></p>
    <div class="tracciato ric-tr sm-ore" data-c="sm-ore"></div>
    <p class="ric-leg" data-c="sm-leg" hidden><span><i class="scelta"></i>${_t("sm_l_scelte")}</span><span><i class="altra"></i>${_t("sm_l_altre")}</span><span data-stima hidden><i class="altra attesa"></i>${_t("sm_l_stima")}</span></p>
    <div data-c="sm-dati"></div>
    <div class="azioni-riga sm-azioni">
      <button type="button" class="btn" data-cmd="smart_ora">${_t("sm_b_ora")}</button>
      <button type="button" class="btn" data-cmd="smart_salta">${_t("sm_b_salta")}</button>
      <button type="button" class="btn" data-cmd="smart_pieno">${_t("sm_b_pieno")}</button>
      <button type="button" class="btn testo" data-cmd="smart_annulla" hidden>${_t("sm_b_annulla")}</button>
    </div>
    <p class="esito" role="status" data-esito="smart"></p>
    <div class="sm-scelte">
      <div class="sm-modi" role="group" aria-label="${_t("sm_modo")}">${["spenta", "prova", "attiva"].map((m) => `<button type="button" data-cmd="smart_modo" data-modo="${m}" aria-pressed="false">${_t("sm_m_" + m)}</button>`).join("")}</div>
      <p class="nota" data-c="sm-nota"></p>
      <label class="campo">${_t("sm_min")}<span class="ric-u"><input type="number" data-n="n_smart_min" min="20" max="100" step="5"><span class="u">%</span></span></label>
      <p class="nota">${_t("sm_min_nota")}</p>
    </div>
    <details class="apri"><summary>${_t("sm_c_h")}</summary><div data-c="sm-confronto"></div></details>
  </section>
  <section class="ric-eroe ric-mod" data-ric-mod="ricarica">
    <h2>${_t("h3_programma_ricarica", "Programma ricarica")}</h2>
    <p class="ric-frase" data-c="ric-frase-ricarica">—</p>
    <p class="ric-sotto" data-c="ric-sotto-ricarica"></p>
    <div class="tracciato ric-tr" data-c="ric-fascia"></div>
    <div class="ric-campi">
      <label class="ric-spunta"><input type="checkbox" data-schon="ricarica"><span>${_t("ric_prog_attivo")}</span></label>
      <label class="campo">${_t("lbl_inizio", "Inizio")}<input type="time" data-sch="ricarica" data-k="inizio" value="23:30"></label>
      <label class="campo">${_t("lbl_fine", "Fine")}<input type="time" data-sch="ricarica" data-k="fine" value="07:00"></label>
      <label class="campo">${_t("ric_obiettivo_subito")}<span class="ric-u"><input type="number" data-n="n_target" min="50" max="100"><span class="u">%</span></span></label>
    </div>
    <div class="ric-giorni" role="group" aria-label="${_t("lbl_giorni", "Giorni")}"><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|mon">Lun</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|tue">Mar</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|wed">Mer</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|thu">Gio</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|fri">Ven</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|sat">Sab</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="ricarica|sun">Dom</button></div>
    <div class="ric-salva">
      <button type="button" class="btn ric-primo" data-cmd="schsave_ricarica">Salva programma ricarica</button>
      <button type="button" class="btn" data-ric-annulla="ricarica">${_t("dlg_annulla")}</button>
      <span class="ric-sporco" role="status" data-c="ric-sporco-ricarica"></span>
    </div>
    <div class="nota">${_t("p9_sched_nota")}</div>
  </section>
  <div class="ric-p9">
    <section class="sez ric-mod ric-a-clima" data-ric-mod="clima">
      <h2>${_t("h3_programma_clima", "Programma clima")}</h2>
      <p class="ric-frase" data-c="ric-frase-clima">—</p>
      <p class="ric-sotto" data-c="ric-sotto-clima"></p>
      <div class="ric-campi">
        <label class="ric-spunta"><input type="checkbox" data-schon="clima"><span>${_t("ric_prog_attivo")}</span></label>
        <label class="campo">${_t("lbl_orario", "Orario")}<input type="time" data-sch="clima" data-k="inizio" value="07:00"></label>
      </div>
      <div class="ric-giorni" role="group" aria-label="${_t("lbl_giorni", "Giorni")}"><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|mon">Lun</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|tue">Mar</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|wed">Mer</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|thu">Gio</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|fri">Ven</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|sat">Sab</button><button type="button" class="chip dchip" aria-pressed="false" data-schday="clima|sun">Dom</button></div>
      <div class="ric-salva">
      <button type="button" class="btn ric-primo" data-cmd="schsave_clima">Salva programma clima</button>
      <button type="button" class="btn" data-ric-annulla="clima">${_t("dlg_annulla")}</button>
      <span class="ric-sporco" role="status" data-c="ric-sporco-clima"></span>
    </div>
      <div class="nota" data-c="clima-warn" style="display:none;color:var(--warn)">${_t("warn_clima_no_ac")}</div>
      <div class="nota">${_t("p9_clima_nota")}</div>
    </section>
    <section class="sez ric-a-notifiche">
      <h2>${_t("h3_notifiche", "Notifiche")}</h2>
      <div class="row"><span>${_t("ric_telefono")}</span><b data-f="notify">—</b></div>
      <div data-c="notif-switches"></div>
      <div class="ric-mod ric-bassa" data-ric-mod="bassa">
        <div class="row"><span>${_t("ric_bassa")}</span><label class="switch"><input type="checkbox" role="switch" data-sw="sw_low"><span></span></label></div>
        <p class="ric-sotto" data-c="ric-frase-bassa"></p>
        <details class="apri"><summary>${_t("ric_bassa_det")}</summary>
          <div class="ric-campi">
            <label class="campo">${_t("lbl_soglia", "Soglia")}<span class="ric-u"><input type="number" data-n="n_low_soc" min="5" max="80" step="1"><span class="u">%</span></span></label>
            <label class="campo">${_t("lbl_dalle", "Dalle")}<input type="time" data-time="t_low_start"></label>
            <label class="campo">${_t("lbl_alle", "Alle")}<input type="time" data-time="t_low_end"></label>
          </div>
          <div class="ric-giorni" role="group" aria-label="${_t("lbl_giorni", "Giorni")}"><button type="button" class="chip dchip" aria-pressed="false" data-lowday="mon">Lun</button><button type="button" class="chip dchip" aria-pressed="false" data-lowday="tue">Mar</button><button type="button" class="chip dchip" aria-pressed="false" data-lowday="wed">Mer</button><button type="button" class="chip dchip" aria-pressed="false" data-lowday="thu">Gio</button><button type="button" class="chip dchip" aria-pressed="false" data-lowday="fri">Ven</button><button type="button" class="chip dchip" aria-pressed="false" data-lowday="sat">Sab</button><button type="button" class="chip dchip" aria-pressed="false" data-lowday="sun">Dom</button></div>
          <div class="ric-salva">
      <button type="button" class="btn ric-primo" data-cmd="lowsave">Salva giorni</button>
      <button type="button" class="btn" data-ric-annulla="bassa">${_t("dlg_annulla")}</button>
      <span class="ric-sporco" role="status" data-c="ric-sporco-bassa"></span>
    </div>
          <div class="nota">${_t("ric_bassa_nota")}</div>
        </details>
      </div>
    </section>
    <section class="sez ric-a-auto">
      <h2>${_t("ric_autos")}</h2>
      <div class="nota" data-admin-note style="display:none">${_t("admin_only")}</div>
      <div data-c="autos-created"></div>
      <div class="nota">${_t("p9_auto_nota")}</div>
    </section>
  </div>
  <details class="apri sez ric-come"><summary>${_t("h3_come_si_cambiano_i_parametri", "Come si cambiano i parametri")}</summary>
    <div class="nota">${_t("p9_parametri")}</div></details>`,

  p10: `<h1>Impostazioni</h1>
  <div class="costi-imp">
  <nav class="costi-indice" aria-label="${_t("costi_indice")}">
    ${[["prezzi", "costi_s_prezzi"], ["batteria", "h3_batteria", "Batteria"], ["aspetto", "costi_s_aspetto"], ["notifiche", "h3_notifiche", "Notifiche"], ["dati", "costi_s_dati"], ["azzera", "costi_s_azzera"]]
    .map(([id, k, testo]) => `<button type="button" class="btn" data-cmd="costi_vai_${id}"${id === "dati" || id === "azzera" ? ' data-costi="solo-admin"' : ""}>${_t(k, testo)}</button>`).join("")}
  </nav>
  <div class="costi-gruppi">

  <section class="sez senza-filo" data-costi-sez="prezzi">
    <h2>${_t("costi_s_prezzi")}</h2>
    <h3>${_t("h3_prezzi_energia", "Prezzi energia")}</h3>
    <div class="costi-coppie">
      <label class="inp"><span>${_t("lbl_costo_casa", "Prezzo casa")}</span><input type="number" data-n="n_price_home" inputmode="decimal" step="0.001"><span class="u">€/kWh</span></label>
      <label class="inp"><span>${_t("lbl_costo_colonnina", "Prezzo colonnine")}</span><input type="number" data-n="n_price_public" inputmode="decimal" step="0.001"><span class="u">€/kWh</span></label>
      <label class="inp"><span>${_t("lbl_costo_fotovoltaico", "Prezzo fotovoltaico")}</span><input type="number" data-n="n_price_solar" inputmode="decimal" step="0.001"><span class="u">€/kWh</span></label>
      <label class="inp"><span>${_t("p10_prezzo_ora")}</span><input type="number" data-n="n_fuel_price" inputmode="decimal" step="0.001"><span class="u">€/l</span></label>
    </div>
    <h3>${_t("h3_assicurazione", "Assicurazione")}</h3>
    <div class="costi-coppie">
      <label class="inp"><span>${_t("lbl_costo_assicurazione", "Costo assicurazione")}</span><input type="number" data-n="n_assic" inputmode="decimal" step="any"><span class="u">€/anno</span></label>
    </div>
    <p class="nota">${_t("costi_campi_subito")}</p>
    <h3>${_t("h3_zone_ricariche", "Zone di ricarica")}</h3>
    <p class="nota">${_t("note_zone", "Le ricariche in queste zone contano come pubbliche, con il prezzo che imposti. La zona Casa resta quella di bilanciamento wallbox e fotovoltaico.")}</p>
    <div data-costi-modulo="zones">
      <div data-c="zone-rows"></div>
      <div class="azioni-riga"><button type="button" class="btn costi-salva" data-cmd="save_zones">${_t("btn_salva_zone", "Salva zone")}</button><button type="button" class="btn" data-cmd="costi_piu_zona">${_t("costi_piu_zona")}</button><button type="button" class="btn testo" data-cmd="costi_annulla_zone" data-costi-sporco hidden>${_t("dlg_annulla")}</button></div>
      <p class="costi-sporco" role="status" data-costi-sporco hidden>${_t("costi_non_salvate")}</p>
    </div>
  </section>

  <section class="sez" data-costi-sez="batteria">
    <h2>${_t("h3_batteria", "Batteria")}</h2>
    <div class="costi-coppie">
      <label class="inp"><span>${_t("lbl_obiettivo_ricarica", "Obiettivo ricarica")}</span><input type="number" data-n="n_target" inputmode="decimal" step="1"><span class="u">%</span></label>
      <label class="inp"><span>${_t("lbl_capacità", "Capacità")}</span><input type="number" data-n="n_capacity" inputmode="decimal" step="any"><span class="u">kWh</span></label>
      <label class="inp"><span>${_t("lbl_soh_ufficiale", "SOH ufficiale")}</span><input type="number" data-n="n_soh" inputmode="decimal" step="0.1"><span class="u">%</span></label>
    </div>
    <p class="nota">${_t("costi_campi_subito")}</p>
  </section>

  <section class="sez" data-costi-sez="aspetto">
    <h2>${_t("costi_s_aspetto")}</h2>
    <h3>${_t("h3_palette_colori_renault", "Colori del pannello")}</h3>
    <div class="costi-temi">${THEMES.map(([id, , label]) => `<button type="button" class="costi-tema" data-palette="${id}"><span class="costi-ant" data-ant="${id}" aria-hidden="true"><i></i><b></b><em></em></span><span>${_t("theme_" + id, label)}</span></button>`).join("")}</div>
    <h3>${_t("costi_modo")}</h3>
    <div class="modes costi-modi"><button type="button" data-mode="dark">${_ico("luna")}<span>${_t("mode_dark", "Scuro")}</span></button><button type="button" data-mode="light">${_ico("sole")}<span>${_t("mode_light", "Chiaro")}</span></button></div>
    <div class="inp"><span>${_t("costi_moto")}</span><label class="switch"><input type="checkbox" role="switch" data-moto-sw aria-label="${_t("costi_moto")}"><span></span></label></div>
    <p class="nota">${_t("costi_moto_nota")}</p>
    <label class="inp"><span>${_t("lbl_lingua_pannello", "Lingua pannello")}</span>
      <select data-lang>
        <option value="">${_t("costi_lingua_auto")}</option>
        <option value="it">Italiano</option>
        <option value="en">English</option>
        <option value="fr">Français</option>
        <option value="es">Español</option>
        <option value="de">Deutsch</option>
        <option value="hr">Hrvatski</option>
        <option value="nl">Nederlands</option>
      </select></label>
    <p class="nota">${_t("costi_lingua_nota")}</p>
    <h3>${_t("costi_unita")}</h3>
    <div class="costi-coppie">
      <label class="inp"><span>${_t("costi_u_dist")}</span>
        <select data-disp="dist"><option value="km">km</option><option value="mi">mi</option></select></label>
      <label class="inp"><span>${_t("costi_u_valuta")}</span>
        <select data-disp="cur"><option value="EUR">€ EUR</option><option value="GBP">£ GBP</option></select></label>
      <label class="inp"><span>${_t("costi_u_cambio")}</span>
        <input data-disp="fx" type="number" step="0.0001" min="0.1" max="5"><span class="u">£/€</span></label>
      <label class="inp"><span>${_t("costi_u_dec")}</span>
        <select data-disp="dec">
          <option value="locale">${_t("costi_dec_lingua")}</option>
          <option value="comma">${_t("costi_dec_virgola")}</option>
          <option value="dot">${_t("costi_dec_punto")}</option>
        </select></label>
    </div>
    <p class="nota">${_t("costi_solo_vista")}</p>
  </section>

  <section class="sez" data-costi-sez="notifiche">
    <h2>${_t("h3_notifiche", "Notifiche")}</h2>
    <div class="row"><span>${_t("costi_telefono")}</span><b data-f="notify">—</b></div>
    <div class="row"><span>${_t("lbl_preavviso_scadenze", "Preavviso scadenze")}</span><b data-f="preavviso" data-giorni="1">—</b></div>
    <p class="nota" data-c="ntf-note"></p>
    <h3>${_t("costi_testi")}</h3>
    <p class="nota" data-admin-note style="display:none">${_t("p10_solo_admin_testi")}</p>
    <div data-costi-modulo="nt">
      <label class="campo">${_t("lbl_nt_start", "Titolo avvio")}<input data-nt="cs_title"></label>
      <label class="campo">${_t("lbl_nt_end_title", "Titolo fine")}<input data-nt="cc_title"></label>
      <label class="campo">${_t("lbl_nt_end_body", "Messaggio fine ricarica")}<textarea data-nt="cc_body" rows="5" placeholder="${_t("ph_nt_body", "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}")}"></textarea></label>
      <p class="nota">${_t("note_nt_vars", "Variabili: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Vuoto = testo predefinito.")}</p>
      <div class="azioni-riga"><button type="button" class="btn costi-salva" data-cmd="notify_save">${_t("btn_notify_save", "Salva testi")}</button><button type="button" class="btn testo" data-cmd="costi_annulla_testi" data-costi-sporco hidden>${_t("dlg_annulla")}</button></div>
      <p class="costi-sporco" role="status" data-costi-sporco hidden>${_t("costi_non_salvate")}</p>
    </div>
    <h3>${_t("lbl_prova_notifiche", "Invia una notifica di prova (dati di esempio)")}</h3>
    <div class="azioni-riga">
      ${[["cs", "Avvio ricarica"], ["cc", "Fine ricarica"], ["lb", "Batteria bassa"], ["sum", "Riepilogo giornaliero"], ["dead", "Scadenze"], ["bal", "Bilanciamento casa"], ["sol", "Bilanciamento solare"], ["gse_stop", _t("ntf_gse_stop")], ["gse_go", _t("ntf_gse_go")], ["auto_start", "Avvio programmato"]].map(([k, l]) => `<button type="button" class="btn" data-cmd="notify_test" data-ntype="${k}">${l}</button>`).join("")}
    </div>
    <div data-c="tyres-settings" style="display:none">
      <h3>${_t("h3_pressione_gomme", "Pressione gomme")}</h3>
      <div class="inp"><span>${_t("lbl_avviso_pressione", "Avviso pressione")}</span><label class="switch"><input type="checkbox" role="switch" data-sw="sw_tyre" aria-label="${_t("lbl_avviso_pressione", "Avviso pressione")}"><span></span></label></div>
      <label class="inp"><span>${_t("lbl_pressione_minima", "Pressione minima")}</span><input type="number" data-n="n_tyre_min" min="1" max="4" step="0.1"><span class="u">bar</span></label>
      <p class="nota">${_t("note_pressione_gomme", "Una notifica al giorno quando una gomma scende sotto la soglia")}</p>
    </div>
    <h3>${_t("h3_automazioni", "Automazioni")}</h3>
    <p class="nota">${_t("note_crea", "Le notifiche (avvio, fine ricarica, batteria bassa) sono inviate direttamente dall'integrazione: non servono automazioni. Se hai ancora le vecchie automazioni «Renault EV Center», eliminale da Impostazioni → Automazioni per evitare notifiche doppie. Esempi pronti in examples/.")}</p>
  </section>

  <section class="sez" data-costi-sez="dati" data-costi="solo-admin">
    <h2>${_t("costi_s_dati")}</h2>
    <div class="costi-azione" data-costi="solo-admin"><div><b>${_t("costi_backup_t")}</b><p>${_t("note_backup", "Un solo file JSON con viaggi, ricariche, storico e contatori. Importandolo su un'altra installazione i dati vengono sostituiti.")}</p></div>
      <div class="costi-bottoni"><button type="button" class="btn" data-cmd="export_data">${_t("btn_export_data", "Esporta tutti i dati")}</button>
      <button type="button" class="btn" data-cmd="import_data">${_t("btn_import_data", "Importa da file")}</button></div></div>
  </section>

  <section class="sez costi-azzera" data-costi-sez="azzera" data-costi="solo-admin">
    <h2>${_t("costi_s_azzera")}</h2>
    ${["km", "energia", "costi"].map((k) => `<div class="costi-azione" data-costi="solo-admin"><div><b>${_t("costi_reset_" + k)}</b><p>${_t("dlg_reset_" + k + "_d")}</p></div>
      <button type="button" class="btn pericolo" data-cmd="reset_${k}">${_t("costi_btn_reset_" + k)}</button></div>`).join("")}
  </section>
  <p class="nota" data-costi="versione"></p>

  </div>
  </div>`,

  p11: `<h1>Wallbox</h1>
  <div class="ric-eroe ric-wb" data-c="ric-wb">
    <section class="ric-wb-stato comandi">
      <div class="ric-wb-testa">
        <div>
          <h2>${_t("h3_stato_wallbox", "Stato wallbox")}</h2>
          <p class="ric-wb-parola" data-wb="state">—</p>
          <p class="ric-wb-kw"><b data-wb="power">—</b><span>${_t("lbl_potenza_ora", "Potenza adesso")}</span></p>
        </div>
        <img src="/renault_ev_center/images/wallbox.png" alt="Wallbox">
      </div>
      <div class="ric-livello"><div class="bar"><i data-c="ric-wb-bar" style="width:0%"></i></div><span class="ric-tacca" data-c="ric-wb-tacca" hidden></span></div>
      <p class="ric-estremi"><span data-c="ric-wb-ora"></span><span data-c="ric-wb-ob"></span><span data-c="ric-wb-fine" hidden><span data-nome>${_t("ric_fine_alle")}</span> <b data-f="ora_compl">—</b></span></p>
      <div class="azioni-riga ric-wb-azioni">
        <button type="button" class="btn grande avvia" data-cmd="wb_start">${_ico("avvia", 20)}${_t("u_avvia_carica")}</button>
        <button type="button" class="btn grande ferma" data-cmd="wb_stop">${_ico("ferma", 20)}${_t("u_ferma_carica")}</button></div>
      <p class="esito" role="status" data-esito="wb"></p>
      <p class="ric-wb-guasto" data-c="ric-wb-guasto"></p>
      <p class="ric-programma"><span data-c="ric-wb-prog"></span><button type="button" class="btn testo" data-p="p9">${_t("h3_programma_ricarica", "Programma ricarica")}${_ico("destra")}</button></p>
    </section>
    <div class="ric-wb-lato">
      <section class="ric-wb-sess">
        <h2>${_t("h3_sessione_corrente", "Sessione corrente")}</h2>
        <div class="numeri tre">
          <div class="num"><span class="v" data-wb="session_kwh">—</span><span class="l">${_t("ric_energia_sessione")}</span></div>
          <div class="num"><span class="v" data-wb="session_time">—</span><span class="l">${_t("lbl_tempo_di_ricarica", "Tempo di ricarica")}</span></div>
        </div>
        <p class="nota" data-c="ric-wb-altra" hidden>${_t("ric_sessione_altra")}</p>
        <div class="row"><span>${_t("p11_contatore")}</span><b data-wb="total_kwh">—</b></div>
      </section>
      <section class="ric-wb-stima">
        <h2>${_t("h3_stima_ricarica", "Stima ricarica")}</h2>
        <div class="row"><span>${_t("lbl_tempo_stimato", "Tempo stimato")}</span><b data-f="tempo_ric" data-wb="tempo" data-proprio>—</b></div>
        <div class="row"><span data-c="ric-wb-l-costo">${_t("lbl_costo_stimato", "Costo stimato")}</span><b data-f="costo_corr" data-dec="2" data-wb="costo" data-proprio>—</b></div>
        <div class="inp"><span>${_t("lbl_obiettivo_ricarica", "Obiettivo ricarica")}</span><input type="number" data-n="n_target" min="50" max="100"><span class="u">%</span></div>
        <div class="note">${_t("ric_nota_stima")}</div>
      </section>
    </div>
  </div>
  <div class="ric-due">
    <section class="sez ric-corrente ric-mod" data-ric-mod="corrente">
      <h2>${_t("p11_h_corrente")}</h2>
      <div class="inp"><span>${_t("lbl_limite", "Limite")}</span><b id="wb_amp_live">—</b><input id="wb_amp" type="range" min="6" max="32" step="1" oninput="this.closest('.inp').querySelector('#wb_amp_live').textContent=this.value+' A'"></div>
      <div class="ric-sotto" id="wb_amp_val">—</div>
      <div class="ric-salva">
        <button type="button" class="btn ric-primo" data-cmd="wb_set_current">Applica corrente</button>
        <button type="button" class="btn" data-ric-annulla="corrente">${_t("dlg_annulla")}</button>
        <span class="ric-sporco" role="status" data-c="ric-sporco-corrente"></span>
      </div>
    </section>
    <section class="sez">
      <h2>${_t("ric_elettrici")}</h2>
      <div class="row"><span>${_t("lbl_corrente", "Corrente")}</span><b data-wb="current">—</b></div>
      <div class="row"><span>${_t("lbl_tensione", "Tensione")}</span><b data-wb="voltage">—</b></div>
      <div class="row"><span>${_t("lbl_temperatura", "Temperatura")}</span><b data-wb="temp">—</b></div>
      <div class="row"><span>${_t("lbl_motivo_limite", "Motivo limite")}</span><b data-wb="limit">—</b></div>
    </section>
  </div>
  <section class="sez">
    <h2>${_t("h3_potenza_wallbox_48_h", "Potenza wallbox (48 h)")}</h2>
    <div id="wbchart" class="ric-wbchart" role="group" aria-label="${_t("p11_graf_nome")}"></div>
    <p class="nota" data-c="wb-riassunto"></p>
    <div class="nota" data-c="wb-sensore">${_t("p11_sensore")}</div>
  </section>
  <div class="grid g3 ric-automatismi">
    <section class="sez"><div class="ric-auto-testa"><h2>${_t("h3_bilanciamento_casa", "Bilanciamento casa")}</h2><label class="switch"><input type="checkbox" role="switch" data-sw="sw_home" aria-label="${_t("h3_bilanciamento_casa", "Bilanciamento casa")}"><span></span></label></div>
      <p class="ric-stato-riga">${_t("lbl_consumo_casa", "Consumo casa")} <b data-wb="home_w">—</b> · ${_t("lbl_soglia_contatore", "Soglia contatore")} <b data-wb="home_hi">—</b></p>
      <details class="apri"><summary>${_t("ric_come_funziona")}</summary>
        <div class="row"><span>${_t("lbl_ampere_wallbox", "Corrente wallbox")}</span><b data-wb="home_amps">—</b></div>
        <div class="note">${_t("note_sopra_la_soglia_10_min_ridotta_a_sotto_l")}</div></details></section>
    <section class="sez" id="gse-card"><div class="ric-auto-testa"><h2>${_t("h3_sperimentazione_gse", "Sperimentazione GSE")}</h2><label class="switch"><input type="checkbox" role="switch" data-sw="sw_gse" aria-label="${_t("h3_sperimentazione_gse", "Sperimentazione GSE")}"><span></span></label></div>
      <p class="ric-stato-riga">${_t("lbl_limite_adesso", "Limite adesso")} <b data-wb="gse_now">—</b> · ${_t("lbl_fascia_piena", "Fascia piena")} <b data-wb="gse_fascia">—</b></p>
      <details class="apri"><summary>${_t("ric_come_funziona")}</summary>
        <p class="nota">${_t("ric_gse_sigla")}</p>
        <div class="note">${_t("note_fuori_fascia_la_wallbox_è_limitata_alla_", "Fuori fascia la wallbox è limitata alla potenza ridotta. Orari in <b>Configura → Sperimentazione GSE</b>.")}</div></details></section>
    <section class="sez"><div class="ric-auto-testa"><h2>${_t("h3_bilanciamento_fotovoltaico", "Bilanciamento fotovoltaico")}</h2><label class="switch"><input type="checkbox" role="switch" data-sw="sw_bal" aria-label="${_t("h3_bilanciamento_fotovoltaico", "Bilanciamento fotovoltaico")}"><span></span></label></div>
      <div class="row"><span>${_t("lbl_batteria_solo_senza_sole", "Batteria solo senza sole")}</span><label class="switch"><input type="checkbox" role="switch" data-sw="sw_night"><span></span></label></div>
      <p class="ric-stato-riga">${_t("lbl_ampere_impostati", "Corrente impostata")} <b data-wb="bal_amps">—</b></p>
      <details class="apri"><summary>${_t("ric_come_funziona")}</summary>
        <div class="row"><span>${_t("lbl_surplus_rete", "Surplus rete")}</span><b data-wb="bal_surplus">—</b></div>
        <div class="row"><span>${_t("lbl_prelievo_rete", "Prelievo rete")}</span><b data-wb="bal_grid">—</b></div>
        <div class="note">${_t("note_adatta_gli_ampere_per_tenere_il_prelievo")}</div></details></section>
  </div>`,
  p12: `<h1>${_t("h3_apprendimento", "Pronto per partire")}</h1>
  <section class="ric-eroe ric-pronto" data-c="ric-pronto">
    <div class="ric-verdetto-box">
      <h2 class="sr">${_t("lrn_status", "Stato")}</h2>
      <p class="ric-verdetto"><span data-c="ric-icona"></span><span data-l="status">—</span></p>
      <p class="ric-partenza"><span>${_t("lrn_next", "Prossima partenza")}</span><b data-l="next">—</b></p>
    </div>
    <div class="ric-serve">
      <div class="row"><span>${_t("ric_serve")}</span><b data-l="target">—</b></div>
      <p class="ric-sotto" data-c="ric-fonte" hidden></p>
      <div class="ric-livello"><div class="bar"><i data-l="socbar" style="width:0%"></i></div><span class="ric-tacca" data-c="ric-tacca" hidden></span></div>
      <p class="ric-sotto" data-c="ric-ora-batt"></p>
      <div class="row"><span>${_t("lrn_missing", "Energia mancante")}</span><b data-l="missing">—</b></div>
      <p class="nota">${_t("ric_serve_nota")}</p>
    </div>
    <div class="ric-programma">
      <p data-c="ric-prog-breve"></p>
      <button type="button" class="btn" data-p="p9">${_t("h3_programma_ricarica", "Programma ricarica")}${_ico("destra")}</button>
    </div>
  </section>
  <section class="sez">
    <h2>${_t("lrn_week", "Settimana tipica")}</h2>
    <div class="tracciato ric-sett" data-c="ric-settimana"></div>
    <p class="ric-leg" data-c="ric-leg"><span><i></i>${_t("ric_leg_appresa")}</span><span><i class="stima"></i>${_t("ric_leg_stima")}</span><span><i class="ora"></i>${_t("ric_leg_ora")}</span><span data-c="ric-leg-banda"><i class="banda"></i>${_t("ric_leg_banda")}</span></p>
    <details class="apri" data-dati><summary>${_t("u_dati")}</summary>
      <div class="scorri"><table><tr><th>${_t("ric_giorno")}</th><th>km</th><th>${_t("ric_partenza")}</th><th>${_t("lrn_samples", "Partenze osservate")}</th><th>${_t("lrn_source", "Basata su")}</th></tr>
      <tbody data-l="week"></tbody></table></div></details>
  </section>
  <div class="ric-due">
    <section class="sez"><h2>${_t("lrn_notify", "Notifiche")}</h2>
      <div class="row"><span>${_t("lrn_avviso_serale", "Avviso serale")}</span><b data-l="last_evening">—</b></div>
      <div class="row"><span>${_t("lrn_avviso_carica_ora", "Avviso «carica adesso»")}</span><b data-l="last_now">—</b></div>
      <div class="row"><span>${_t("lrn_plug", "Spina")}</span><b data-l="plug">—</b></div>
    </section>
    <section class="sez"><h2>${_t("ric_imparato")}</h2>
      <div class="row"><span>${_t("ric_partenze_viste")}</span><b data-l="samples">—</b></div>
      <div class="bar" data-c="ric-impara" hidden><i data-l="learnbar" style="width:0%"></i></div>
      <div class="row"><span>${_t("ric_verifica")}</span><b data-l="shadow">—</b></div>
      <div class="bar"><i data-l="shadowbar" style="width:0%"></i></div>
      <p class="nota" data-l="reserve">—</p>
      <p class="nota">${_t("lrn_only", "Solo avvisi: nessun controllo wallbox")}</p>
    </section>
  </div>`,

});

if (!customElements.get("renault-ev-center-panel")) {
  customElements.define("renault-ev-center-panel", RenaultEvCenterPanel);
}


