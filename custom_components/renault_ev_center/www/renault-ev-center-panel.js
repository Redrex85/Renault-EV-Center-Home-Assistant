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
 *   notify: notify.michele
 *   overrides: {battery: "sensor.megane_battery", ...}
 */

/** Versione compilata: usata per l'auto-refresh quando l'integrazione viene aggiornata. */
const REC_VER = "1.2.6-beta5";
let _recVerChecked = false;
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
    lrn_st_pronto: "✅ Pronto per domani",
    lrn_st_da_caricare: "⚠️ Carica consigliata",
    lrn_st_in_apprendimento: "🎓 In apprendimento",
    lrn_st_disattivo: "⚪ Avviso disattivo",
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
    h3_km_percorsi_7_giorni: "\u{1F4C8} Distance driven (7 days)",
    h3_cronologia_posizione: "\u{1F4CD} Location history",
    h3_automazioni_attive: "\u{1F916} Active automations",
    h3_scadenze_e_manutenzione: "\u{1F527} Deadlines & maintenance",
    h3_archivio: "Archive",
    h3_dettaglio_viaggi_recenti: "Recent trips detail",
    h3_energia_caricata_differenziata: "Charged energy by source",
    h3_percorrenza: "Mileage",
    h3_rotte_consumo_per_zona: "Routes (consumption by area)",
    h3_storico_mensile_tutti_gli_anni: "Monthly history (all years)",
    h3_aggiungi_ricarica_manuale: "\u2795 Add manual charge",
    ttl_km_ricarica: "km driven with this charge: used for the savings comparison",
    h3_distribuzione_ricariche: "\u{1F4CA} Verdeling laadbeurten",
    h3_storico_ricariche: "Charge history",
    h3_soh_ufficiale: "Official SOH \u270F\uFE0F",
    h3_soh_stimato: "Estimated SOH",
    h3_kwh_per_1: "kWh per 1%",
    h3_dove_finisce_l_energia: "Where energy goes",
    h3_sessioni_analizzate: "Sessions analysed",
    h3_tagliando: "\u{1F527} Service",
    h3_cambio_gomme: "\u{1F6DE} Tyre change",
    h3_assicurazione: "\u{1F6E1}\uFE0F Insurance",
    h3_registra_intervento: "\u2795 Log maintenance",
    h3_interventi_registrati: "\u{1F4CB} Logged services",
    h3_risparmio_manutenzione: "\u{1F3C6} Maintenance savings",
    h3_termica_vs_elettrica: "\u2696\uFE0F Petrol vs electric",
    h3_confronto_costi: "\u{1F4CA} Cost comparison",
    h3_risparmio_per_periodo: "\u{1F4C5} Savings by period",
    h3_fotovoltaico: "\u2600\uFE0F Solar",
    h3_come_si_calcola: "\u2139\uFE0F How it is calculated",
    h3_affidabilità_del_confronto: "\u{1F3AF} Comparison reliability",
    h3_vampire_drain: "\u{1F50B} Vampire drain",
    h3_co2_evitata: "\u{1F30D} CO2 avoided",
    h3_scadenze: "\u{1F4C5} Deadlines",
    h3_meteo_vs_consumi: "\u{1F326}\uFE0F Weather vs consumption",
    h3_top_e_stop_mese: "\u{1F3C6} Top & Stop \u00B7 month",
    h3_consumi_vs_temperatura: "\u{1F321}\uFE0F Consumption vs temperature",
    h3_consumi_per_fascia: "\u{1F4CA} Consumption by time band",
    h3_trend_mensile_kwh_100km: "\u{1F4C8} Monthly trend kWh/100km",
    h3_efficienza_per_zona: "\u{1F4CD} Efficiency by area",
    h3_vampire_drain_7_gg: "\u{1F50B} Vampire drain (7 days)",
    h3_costo_ricarica_mese: "\u{1F4B6} Charging cost \u00B7 month",
    h3_prezzo_medio_kwh: "\u26A1 Average price \u20AC/kWh",
    h3_risparmio_vs_termica: "\u{1F4B0} Savings vs petrol",
    h3_orario_di_partenza: "\u{1F550} Departure time",
    h3_note: "\u2139\uFE0F Notes",
    h3_notifiche: "Notifications",
    h3_programma_ricarica: "\u23F0 Charge schedule",
    h3_programma_clima: "\u2744\uFE0F Climate schedule",
    h3_avviso_batteria_bassa: "\u{1F514} Low battery alert",
    h3_come_si_cambiano_i_parametri: "How to change settings",
    h3_prezzi_energia: "Energy prices",
    h3_batteria: "Battery",
    h3_reset_e_export: "Reset & export",
    h3_palette_colori_renault: "\u{1F3A8} Palet (Renault kleuren)",
    h3_automazioni: "\u{1F916} Automations",
    h3_stato_wallbox: "\u{1F50C} Wallbox status",
    h3_sessione_corrente: "\u23F1\uFE0F Current session",
    h3_stima_ricarica: "\u23F1\uFE0F Charge estimate",
    h3_potenza_wallbox_48_h: "\u26A1 Wallbox power (48 h)",
    h3_bilanciamento_casa: "\u{1F3E0} Home load balancing",
    h3_sperimentazione_gse: "\u26A1 GSE trial",
    h3_bilanciamento_fotovoltaico: "\u2600\uFE0F Solar balancing",
    h3_lingua: "\u{1F310} Language",
    h3_aspetto_lingua: "🎨 Aspetto e lingua",
        nav_p12: "Ready to leave",
    h3_apprendimento: "Ready to leave",
    lrn_st_pronto: "✅ Ready for tomorrow",
    lrn_st_da_caricare: "⚠️ Charge recommended",
    lrn_st_in_apprendimento: "🎓 Learning",
    lrn_st_disattivo: "⚪ Alert disabled",
    lrn_nessun_dato: "No data",
    h3_unita_visualizzazione: "📐 Unità e visualizzazione",
    lbl_dist_unit: "Unità distanza",
    lbl_currency: "Valuta",
    lbl_fx_gbp: "Tasso EUR→GBP",
    lbl_dec_sep: "Separatore decimali",
    opt_dec_locale: "Locale (lingua)",
    opt_dec_comma: "Virgola (1.234,56)",
    opt_dec_dot: "Punto (1,234.56)",
    note_display_only: "Solo visualizzazione pannello: sensori e storico restano in km/€.",

    lbl_viaggio_in_corso: "Trip in progress",
    lbl_wallbox_ora: "⚡ Wallbox now",
    lbl_carburante_evitato: "Fuel avoided",
    lbl_tagliandi: "+ Services",
    lbl_bollo: "+ Road tax",
    lbl_consumata_oggi: "🔴 Consumed today",
    lbl_kwh_usati_oggi: "🔋 kWh used today",
    lbl_km_oggi: "🚗 Km today",
    lbl_ricaricati_oggi: "⚡ Charged today",
    lbl_ricariche_oggi: "💰 Charges today",
    lbl_ricariche_mensili: "💰 Monthly charges",
    lbl_data: "Date",
    lbl_energia: "Energy",
    lbl_batteria: "Battery",
    lbl_media: "Average",
    lbl_costo_eff: "Cost · Eff.",
    lbl_casa_wallbox: "🏠 Home (wallbox)",
    lbl_fotovoltaico: "☀️ Solar",
    lbl_colonnine: "⚡ Public chargers",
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
    lbl_servizio_notify: "📨 Notify service",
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
    ph_es_colonnina_dc_autostrada: "e.g. Highway DC charger",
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
    btn_notify_save: "💾 Save texts",
   nt_sum: "📊 Daily summary",
   nt_start: "⚡ Charging started notification",
   nt_end: "🔋 Charging finished notification",
   nt_low: "⚠️ Low battery reminder",
   nt_deadline: "📅 Deadline reminder",
   nt_time_saved: "Time saved",
    nt_ready: "🚗 Car ready",
    lbl_prova_notifiche: "▶ Send a test notification (sample data)",
    note_nt_vars: "Variables: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Empty = default text.",
    toast_notify_saved: "💾 Texts saved",
    h3_backup: "💾 Data backup",
    btn_export_data: "⬇️ Export all data",
    btn_import_data: "⬆️ Import from file",
    note_backup: "One JSON file with trips, charges, history and counters. Importing it on another installation replaces the data.",
    toast_export_ok: "✅ Backup downloaded",
    toast_import_ok: "✅ Data imported",
    toast_import_err: "⚠️ Invalid file or failed operation",
    confirm_import: "Replace all data with the file content? This cannot be undone.",
    h3_zone_ricariche: "🗺️ Charge zones",
    btn_salva_zone: "💾 Save zones",
    note_zone: "Charges in these zones count as public, with the price you set. Home stays the zone for wallbox balancing and solar.",
    toast_zone_salvate: "💾 Zones saved",
    mode_dark: "Dark",
    mode_light: "Light",
    theme_ev: "EV Center",
    theme_blu: "Blue Megane",
    theme_giallo: "R5 Yellow",
    theme_verde: "R4 Green",
    theme_aviation: "Aviation Grey",
    chip_in_carica: "🔌 Charging",
    chip_non_in_carica: "🔓 Not charging",
    state_in_carica: "Charging",
    state_non_in_carica: "Not charging",
    chip_collegata: "🔗 Plugged in",
    chip_scollegata: "🔗 Unplugged",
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
    toast_no_ac: "⚠️ No car A/C command found",
    toast_no_start: "⚠️ No charge-start found (map 'Charge start button' in Settings)",
    toast_no_wb_start: "⚠️ Wallbox start command not found (configure the wallbox)",
    toast_no_wb_stop: "⚠️ Wallbox stop not mapped (Settings → Wallbox → Charge stop)",
    toast_no_horn: "⚠️ Horn not mapped (Settings → Commands)",
    toast_no_lights: "⚠️ Lights not mapped (Settings → Commands)",
    toast_kwh: "⚠️ Enter the kWh",
    confirm_del_charge: "Delete this charge?",
    btn_save_charge: "💾 Save changes",
    btn_add_charge: "💾 Log charge",
    ttl_edit_charge: "Edit",
    ttl_del_charge: "Delete",
    ttl_split_charge: "Split",
    toast_charge_split: "✂️ Charge split",
    ph_cerca: "🔍 Search…",
    cal_today: "Today",
    toast_charge_added: "➕ Charge logged",
    toast_charge_updated: "✏️ Charge updated",
    toast_charge_deleted: "🗑 Charge deleted",
    toast_no_stop: "⚠️ Charge stop not mapped (Settings → Wallbox)",
  },
  fr: {
    nav_p1: "Aperçu", nav_p2: "Trajets", nav_p3: "Statistiques", nav_p4: "Recharges",
    nav_p11: "Wallbox", nav_p5: "Santé batterie", nav_p6: "Entretien", nav_p7: "Économies",
    nav_p8: "Extra", nav_p9: "Automatisations", nav_p10: "Réglages",
    h3_comandi_renault: "Commandes Renault",
    h3_efficienza: "Efficacité",
    h3_oggi_a_colpo_d_occhio: "Aujourd'hui en un coup d'œil",
    h3_ultima_ricarica: "Dernière recharge",
    h3_km_percorsi_7_giorni: "\u{1F4C8} Km parcourus (7 jours)",
    h3_cronologia_posizione: "\u{1F4CD} Historique de position",
    h3_automazioni_attive: "\u{1F916} Automatisations actives",
    h3_scadenze_e_manutenzione: "\u{1F527} Échéances et entretien",
    h3_archivio: "Archives",
    h3_dettaglio_viaggi_recenti: "Détail des trajets récents",
    h3_energia_caricata_differenziata: "Énergie rechargée par source",
    h3_percorrenza: "Kilométrage",
    h3_rotte_consumo_per_zona: "Itinéraires (consommation par zone)",
    h3_storico_mensile_tutti_gli_anni: "Historique mensuel (toutes années)",
    h3_aggiungi_ricarica_manuale: "\u2795 Ajouter une recharge manuelle",
    ttl_km_ricarica: "km parcourus avec cette recharge : servent à la comparaison des économies",
    h3_distribuzione_ricariche: "\u{1F4CA} Répartition des recharges",
    h3_storico_ricariche: "Historique des recharges",
    h3_soh_ufficiale: "SOH officiel \u270F\uFE0F",
    h3_soh_stimato: "SOH estimé",
    h3_kwh_per_1: "kWh par 1 %",
    h3_dove_finisce_l_energia: "Où va l'énergie",
    h3_sessioni_analizzate: "Sessions analysées",
    h3_tagliando: "\u{1F527} Révision",
    h3_cambio_gomme: "\u{1F6DE} Changement de pneus",
    h3_assicurazione: "\u{1F6E1}\uFE0F Assurance",
    h3_registra_intervento: "\u2795 Enregistrer une intervention",
    h3_interventi_registrati: "\u{1F4CB} Interventions enregistrées",
    h3_risparmio_manutenzione: "\u{1F3C6} Économies d'entretien",
    h3_termica_vs_elettrica: "\u2696\uFE0F Thermique vs électrique",
    h3_confronto_costi: "\u{1F4CA} Comparaison des coûts",
    h3_risparmio_per_periodo: "\u{1F4C5} Économies par période",
    h3_fotovoltaico: "\u2600\uFE0F Photovoltaïque",
    h3_come_si_calcola: "\u2139\uFE0F Comment c'est calculé",
    h3_affidabilità_del_confronto: "\u{1F3AF} Fiabilité de la comparaison",
    h3_vampire_drain: "\u{1F50B} Décharge à l'arrêt",
    h3_co2_evitata: "\u{1F30D} CO2 évitée",
    h3_scadenze: "\u{1F4C5} Échéances",
    h3_meteo_vs_consumi: "\u{1F326}\uFE0F Météo vs consommation",
    h3_top_e_stop_mese: "\u{1F3C6} Top & Stop \u00B7 mois",
    h3_consumi_vs_temperatura: "\u{1F321}\uFE0F Consommation vs température",
    h3_consumi_per_fascia: "\u{1F4CA} Consommation par plage",
    h3_trend_mensile_kwh_100km: "\u{1F4C8} Tendance mensuelle kWh/100km",
    h3_efficienza_per_zona: "\u{1F4CD} Efficacité par zone",
    h3_vampire_drain_7_gg: "\u{1F50B} Décharge à l'arrêt (7 j)",
    h3_costo_ricarica_mese: "\u{1F4B6} Coût de recharge \u00B7 mois",
    h3_prezzo_medio_kwh: "\u26A1 Prix moyen \u20AC/kWh",
    h3_risparmio_vs_termica: "\u{1F4B0} Économies vs thermique",
    h3_orario_di_partenza: "\u{1F550} Heure de départ",
    h3_note: "\u2139\uFE0F Notes",
    h3_notifiche: "Notifications",
    h3_programma_ricarica: "\u23F0 Programme de recharge",
    h3_programma_clima: "\u2744\uFE0F Programme climatisation",
    h3_avviso_batteria_bassa: "\u{1F514} Alerte batterie faible",
    h3_come_si_cambiano_i_parametri: "Comment modifier les paramètres",
    h3_prezzi_energia: "Prix de l'énergie",
    h3_batteria: "Batterie",
    h3_reset_e_export: "Réinitialiser & exporter",
    h3_palette_colori_renault: "\u{1F3A8} Palette (couleurs Renault)",
    h3_automazioni: "\u{1F916} Automatisations",
    h3_stato_wallbox: "\u{1F50C} État de la wallbox",
    h3_sessione_corrente: "\u23F1\uFE0F Session en cours",
    h3_stima_ricarica: "\u23F1\uFE0F Estimation de recharge",
    h3_potenza_wallbox_48_h: "\u26A1 Puissance wallbox (48 h)",
    h3_bilanciamento_casa: "\u{1F3E0} Équilibrage maison",
    h3_sperimentazione_gse: "\u26A1 Expérimentation GSE",
    h3_bilanciamento_fotovoltaico: "\u2600\uFE0F Équilibrage solaire",
    h3_lingua: "\u{1F310} Langue",
    h3_aspetto_lingua: "🎨 Apparence et langue",
        nav_p12: "Prêt au départ",
    h3_apprendimento: "Prêt au départ",
    lrn_st_pronto: "✅ Prêt pour demain",
    lrn_st_da_caricare: "⚠️ Charge recommandée",
    lrn_st_in_apprendimento: "🎓 Apprentissage",
    lrn_st_disattivo: "⚪ Alerte désactivée",
    lrn_nessun_dato: "Aucune donnée",
    h3_unita_visualizzazione: "📐 Unités et affichage",
    lbl_dist_unit: "Unité de distance",
    lbl_currency: "Devise",
    lbl_fx_gbp: "Taux EUR→GBP",
    lbl_dec_sep: "S?parateur d?cimal",
    opt_dec_locale: "Locale (langue)",
    opt_dec_comma: "Virgule (1.234,56)",
    opt_dec_dot: "Point (1,234.56)",
    note_display_only: "Affichage panneau uniquement : capteurs et historique restent en km/€.",

    lbl_viaggio_in_corso: "Trajet en cours",
    lbl_wallbox_ora: "⚡ Wallbox maintenant",
    lbl_carburante_evitato: "Carburant évité",
    lbl_tagliandi: "+ Révisions",
    lbl_bollo: "+ Taxe auto",
    lbl_consumata_oggi: "🔴 Consommé aujourd'hui",
    lbl_kwh_usati_oggi: "🔋 kWh utilisés aujourd'hui",
    lbl_km_oggi: "🚗 Km aujourd'hui",
    lbl_ricaricati_oggi: "⚡ Rechargés aujourd'hui",
    lbl_ricariche_oggi: "💰 Recharges aujourd'hui",
    lbl_ricariche_mensili: "💰 Recharges mensuelles",
    lbl_data: "Date",
    lbl_energia: "Énergie",
    lbl_batteria: "Batterie",
    lbl_media: "Moyenne",
    lbl_costo_eff: "Coût · Eff.",
    lbl_casa_wallbox: "🏠 Maison (wallbox)",
    lbl_fotovoltaico: "☀️ Photovoltaïque",
    lbl_colonnine: "⚡ Bornes publiques",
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
    lbl_servizio_notify: "📨 Service notify",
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
    ph_es_colonnina_dc_autostrada: "ex. Borne DC autoroute",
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
    btn_notify_save: "💾 Enregistrer les textes",
   nt_sum: "📊 Résumé quotidien",
   nt_start: "⚡ Notification début de charge",
   nt_end: "🔋 Notification fin de charge",
   nt_low: "⚠️ Rappel batterie faible",
   nt_deadline: "📅 Rappel des échéances",
   nt_time_saved: "Heure enregistrée",
    nt_ready: "🚗 Voiture prête",
    lbl_prova_notifiche: "▶ Envoyer une notification de test (données d'exemple)",
    note_nt_vars: "Variables : {zona} {kwh} {durata} {soc0} {soc1} {costo}. Vide = texte par défaut.",
    toast_notify_saved: "💾 Textes enregistrés",
    h3_backup: "💾 Sauvegarde",
    btn_export_data: "⬇️ Exporter toutes les données",
    btn_import_data: "⬆️ Importer depuis un fichier",
    note_backup: "Un seul fichier JSON avec trajets, recharges, historique et compteurs. L'import sur une autre installation remplace les données.",
    toast_export_ok: "✅ Sauvegarde téléchargée",
    toast_import_ok: "✅ Données importées",
    toast_import_err: "⚠️ Fichier invalide ou opération échouée",
    confirm_import: "Remplacer toutes les données par celles du fichier ? Action irréversible.",
    h3_zone_ricariche: "🗺️ Zones de recharge",
    btn_salva_zone: "💾 Enregistrer les zones",
    note_zone: "Les recharges dans ces zones comptent comme publiques, avec le prix indiqué. Home reste la zone de l'équilibrage wallbox et du solaire.",
    toast_zone_salvate: "💾 Zones enregistrées",
    mode_dark: "Sombre",
    mode_light: "Clair",
    theme_ev: "EV Center",
    theme_blu: "Bleu Mégane",
    theme_giallo: "Jaune R5",
    theme_verde: "Vert R4",
    theme_aviation: "Gris Aviation",
    chip_in_carica: "🔌 En charge",
    chip_non_in_carica: "🔓 Pas en charge",
    state_in_carica: "En charge",
    state_non_in_carica: "Pas en charge",
    chip_collegata: "🔗 Branchée",
    chip_scollegata: "🔗 Débranchée",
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
    toast_no_ac: "⚠️ Aucune commande A/C de la voiture trouvée",
    toast_no_start: "⚠️ Aucun démarrage de recharge trouvé (mappe « Bouton démarrer recharge » dans Réglages)",
    toast_no_wb_start: "⚠️ Commande de démarrage wallbox introuvable (configurez la wallbox)",
    toast_no_wb_stop: "⚠️ Arrêt wallbox non mappé (Réglages → Wallbox → Arrêt recharge)",
    toast_no_horn: "⚠️ Klaxon non mappé (Réglages → Commandes)",
    toast_no_lights: "⚠️ Feux non mappés (Réglages → Commandes)",
    toast_kwh: "⚠️ Saisissez les kWh",
    confirm_del_charge: "Supprimer cette recharge ?",
    btn_save_charge: "💾 Enregistrer",
    btn_add_charge: "💾 Enregistrer la recharge",
    ttl_edit_charge: "Modifier",
    ttl_del_charge: "Supprimer",
    ttl_split_charge: "Séparer",
    toast_charge_split: "✂️ Recharge séparée",
    ph_cerca: "🔍 Rechercher…",
    cal_today: "Aujourd'hui",
    toast_charge_added: "➕ Recharge enregistrée",
    toast_charge_updated: "✏️ Recharge modifiée",
    toast_charge_deleted: "🗑 Recharge supprimée",
    toast_no_stop: "⚠️ Arrêt recharge non mappé (Réglages → Wallbox)",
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
    h3_km_percorsi_7_giorni: "📈 Distancia recorrida (7 días)",
    h3_cronologia_posizione: "📍 Historial de ubicación",
    h3_automazioni_attive: "🤖 Automatizaciones activas",
    h3_scadenze_e_manutenzione: "🔧 Vencimientos y mantenimiento",
    h3_archivio: "Archivo",
    h3_dettaglio_viaggi_recenti: "Detalle de viajes recientes",
    h3_energia_caricata_differenziata: "Energía cargada por origen",
    h3_percorrenza: "Kilometraje",
    h3_rotte_consumo_per_zona: "Rutas (consumo por zona)",
    h3_storico_mensile_tutti_gli_anni: "Historial mensual (todos los años)",
    h3_aggiungi_ricarica_manuale: "➕ Añadir recarga manual",
    ttl_km_ricarica: "km recorridos con esta recarga: se usan en la comparación de ahorro",
    h3_distribuzione_ricariche: "📊 Distribución de recargas",
    h3_storico_ricariche: "Historial de recargas",
    h3_soh_ufficiale: "SOH oficial ✏️",
    h3_soh_stimato: "SOH estimado",
    h3_kwh_per_1: "kWh por 1%",
    h3_dove_finisce_l_energia: "Dónde va la energía",
    h3_sessioni_analizzate: "Sesiones analizadas",
    h3_tagliando: "🔧 Revisión",
    h3_cambio_gomme: "🛞 Cambio de neumáticos",
    h3_assicurazione: "🛡️ Seguro",
    h3_registra_intervento: "➕ Registrar mantenimiento",
    h3_interventi_registrati: "📋 Mantenimientos registrados",
    h3_risparmio_manutenzione: "🏆 Ahorro en mantenimiento",
    h3_termica_vs_elettrica: "⚖️ Térmico vs eléctrico",
    h3_confronto_costi: "📊 Comparación de costes",
    h3_risparmio_per_periodo: "📅 Ahorro por periodo",
    h3_fotovoltaico: "☀️ Solar",
    h3_come_si_calcola: "ℹ️ Cómo se calcula",
    h3_affidabilità_del_confronto: "🎯 Fiabilidad de la comparación",
    h3_vampire_drain: "🔋 Descarga parásita",
    h3_co2_evitata: "🌍 CO2 evitada",
    h3_scadenze: "📅 Vencimientos",
    h3_meteo_vs_consumi: "🌦️ Clima vs consumo",
    h3_top_e_stop_mese: "🏆 Top & Stop · mes",
    h3_consumi_vs_temperatura: "🌡️ Consumo vs temperatura",
    h3_consumi_per_fascia: "📊 Consumo por franja",
    h3_trend_mensile_kwh_100km: "📈 Tendencia mensual kWh/100km",
    h3_efficienza_per_zona: "📍 Eficiencia por zona",
    h3_vampire_drain_7_gg: "🔋 Descarga parásita (7 días)",
    h3_costo_ricarica_mese: "💶 Coste de recarga · mes",
    h3_prezzo_medio_kwh: "⚡ Precio medio €/kWh",
    h3_risparmio_vs_termica: "💰 Ahorro vs gasolina",
    h3_orario_di_partenza: "🕐 Hora de salida",
    h3_note: "ℹ️ Notas",
    h3_notifiche: "Notificaciones",
    h3_programma_ricarica: "⏰ Programa de recarga",
    h3_programma_clima: "❄️ Programa de clima",
    h3_avviso_batteria_bassa: "🔔 Aviso batería baja",
    h3_come_si_cambiano_i_parametri: "Cómo cambiar los parámetros",
    h3_prezzi_energia: "Precios de energía",
    h3_batteria: "Batería",
    h3_reset_e_export: "Reinicio y exportación",
    h3_palette_colori_renault: "🎨 Paleta (colores Renault)",
    h3_automazioni: "🤖 Automatizaciones",
    h3_stato_wallbox: "🔌 Estado wallbox",
    h3_sessione_corrente: "⏱️ Sesión actual",
    h3_stima_ricarica: "⏱️ Estimación de recarga",
    h3_potenza_wallbox_48_h: "⚡ Potencia wallbox (48 h)",
    h3_bilanciamento_casa: "🏠 Balanceo del hogar",
    h3_sperimentazione_gse: "⚡ Prueba GSE",
    h3_bilanciamento_fotovoltaico: "☀️ Balanceo solar",
    h3_lingua: "🌐 Idioma",
    h3_aspetto_lingua: "🎨 Aspecto e idioma",
        nav_p12: "Listo para salir",
    h3_apprendimento: "Listo para salir",
    lrn_st_pronto: "✅ Listo para mañana",
    lrn_st_da_caricare: "⚠️ Carga recomendada",
    lrn_st_in_apprendimento: "🎓 Aprendiendo",
    lrn_st_disattivo: "⚪ Aviso desactivado",
    lrn_nessun_dato: "Sin datos",
    h3_unita_visualizzazione: "📐 Unidades y visualización",
    lbl_dist_unit: "Unidad de distancia",
    lbl_currency: "Moneda",
    lbl_fx_gbp: "Tasa EUR→GBP",
    lbl_dec_sep: "Separador decimal",
    opt_dec_locale: "Local (idioma)",
    opt_dec_comma: "Coma (1.234,56)",
    opt_dec_dot: "Punto (1,234.56)",
    note_display_only: "Solo visualización del panel: sensores e historial siguen en km/€.",

    lbl_viaggio_in_corso: "Viaje en curso",
    lbl_wallbox_ora: "⚡ Wallbox ahora",
    lbl_carburante_evitato: "Combustible evitado",
    lbl_tagliandi: "+ Revisiones",
    lbl_bollo: "+ Impuesto",
    lbl_consumata_oggi: "🔴 Consumido hoy",
    lbl_kwh_usati_oggi: "🔋 kWh usados hoy",
    lbl_km_oggi: "🚗 Km hoy",
    lbl_ricaricati_oggi: "⚡ Cargado hoy",
    lbl_ricariche_oggi: "💰 Recargas hoy",
    lbl_ricariche_mensili: "💰 Recargas mensuales",
    lbl_data: "Fecha",
    lbl_energia: "Energía",
    lbl_batteria: "Batería",
    lbl_media: "Media",
    lbl_costo_eff: "Coste · Efic.",
    lbl_casa_wallbox: "🏠 Casa (wallbox)",
    lbl_fotovoltaico: "☀️ Solar",
    lbl_colonnine: "⚡ Puntos de carga",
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
    lbl_servizio_notify: "📨 Servicio de notificación",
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
    ph_es_colonnina_dc_autostrada: "ej. Cargador DC autopista",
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
    btn_notify_save: "💾 Guardar textos",
   nt_sum: "📊 Resumen diario",
   nt_start: "⚡ Notificación inicio de carga",
   nt_end: "🔋 Notificación fin de carga",
   nt_low: "⚠️ Recordatorio batería baja",
   nt_deadline: "📅 Recordatorio de vencimientos",
   nt_time_saved: "Hora guardada",
    nt_ready: "🚗 Coche listo",
    lbl_prova_notifiche: "▶ Enviar una notificación de prueba (datos de ejemplo)",
    note_nt_vars: "Variables: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Vacío = texto por defecto.",
    toast_notify_saved: "💾 Textos guardados",
    h3_backup: "💾 Copia de datos",
    btn_export_data: "⬇️ Exportar todos los datos",
    btn_import_data: "⬆️ Importar desde archivo",
    note_backup: "Un solo archivo JSON con viajes, recargas, historial y contadores. Al importarlo en otra instalación se sustituyen los datos.",
    toast_export_ok: "✅ Copia descargada",
    toast_import_ok: "✅ Datos importados",
    toast_import_err: "⚠️ Archivo no válido u operación fallida",
    confirm_import: "¿Sustituir todos los datos con los del archivo? Operación irreversible.",
    h3_zone_ricariche: "🗺️ Zonas de recarga",
    btn_salva_zone: "💾 Guardar zonas",
    note_zone: "Las recargas en estas zonas cuentan como públicas, con el precio indicado. Home sigue siendo la zona del balanceo wallbox y del solar.",
    toast_zone_salvate: "💾 Zonas guardadas",
    mode_dark: "Oscuro",
    mode_light: "Claro",
    theme_ev: "EV Center",
    theme_blu: "Azul Mégane",
    theme_giallo: "Amarillo R5",
    theme_verde: "Verde R4",
    theme_aviation: "Gris Aviation",
    chip_in_carica: "🔌 Cargando",
    chip_non_in_carica: "🔓 Sin cargar",
    state_in_carica: "Cargando",
    state_non_in_carica: "Sin cargar",
    chip_collegata: "🔗 Enchufada",
    chip_scollegata: "🔗 Desenchufada",
    state_collegata: "Enchufada",
    state_scollegata: "Desenchufada",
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
    toast_no_ac: "⚠️ No se encontró comando A/C del coche",
    toast_no_start: "⚠️ No se encontró inicio de recarga (mapea 'Botón iniciar recarga' en Ajustes)",
    toast_no_wb_start: "⚠️ Comando de inicio de wallbox no encontrado (configura la wallbox)",
    toast_no_wb_stop: "⚠️ Parada de wallbox no mapeada (Ajustes → Wallbox → Parar recarga)",
    toast_no_horn: "⚠️ Claxon no mapeado (Ajustes → Comandos)",
    toast_no_lights: "⚠️ Luces no mapeadas (Ajustes → Comandos)",
    toast_kwh: "⚠️ Introduce los kWh",
    confirm_del_charge: "¿Eliminar esta recarga?",
    btn_save_charge: "💾 Guardar cambios",
    btn_add_charge: "💾 Registrar recarga",
    ttl_edit_charge: "Editar",
    ttl_del_charge: "Eliminar",
    ttl_split_charge: "Separar",
    toast_charge_split: "✂️ Recarga separada",
    ph_cerca: "🔍 Buscar…",
    cal_today: "Hoy",
    toast_charge_added: "➕ Recarga registrada",
    toast_charge_updated: "✏️ Recarga modificada",
    toast_charge_deleted: "🗑 Recarga eliminada",
    toast_no_stop: "⚠️ Parada de recarga no mapeada (Ajustes → Wallbox)",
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
    h3_km_percorsi_7_giorni: "📈 Gefahrene Strecke (7 Tage)",
    h3_cronologia_posizione: "📍 Standortverlauf",
    h3_automazioni_attive: "🤖 Aktive Automatisierungen",
    h3_scadenze_e_manutenzione: "🔧 Fristen & Wartung",
    h3_archivio: "Archiv",
    h3_dettaglio_viaggi_recenti: "Details letzte Fahrten",
    h3_energia_caricata_differenziata: "Geladene Energie nach Quelle",
    h3_percorrenza: "Kilometerstand",
    h3_rotte_consumo_per_zona: "Routen (Verbrauch nach Zone)",
    h3_storico_mensile_tutti_gli_anni: "Monatsverlauf (alle Jahre)",
    h3_aggiungi_ricarica_manuale: "➕ Manuelle Ladung hinzufügen",
    ttl_km_ricarica: "km mit dieser Ladung: werden für den Ersparnisvergleich genutzt",
    h3_distribuzione_ricariche: "📊 Verteilung der Ladevorgänge",
    h3_storico_ricariche: "Ladeverlauf",
    h3_soh_ufficiale: "Offizieller SOH ✏️",
    h3_soh_stimato: "Geschätzter SOH",
    h3_kwh_per_1: "kWh pro 1 %",
    h3_dove_finisce_l_energia: "Wohin die Energie geht",
    h3_sessioni_analizzate: "Analysierte Sitzungen",
    h3_tagliando: "🔧 Inspektion",
    h3_cambio_gomme: "🛞 Reifenwechsel",
    h3_assicurazione: "🛡️ Versicherung",
    h3_registra_intervento: "➕ Wartung erfassen",
    h3_interventi_registrati: "📋 Erfasste Wartungen",
    h3_risparmio_manutenzione: "🏆 Wartungsersparnis",
    h3_termica_vs_elettrica: "⚖️ Verbrenner vs. Elektro",
    h3_confronto_costi: "📊 Kostenvergleich",
    h3_risparmio_per_periodo: "📅 Ersparnis nach Zeitraum",
    h3_fotovoltaico: "☀️ Solar",
    h3_come_si_calcola: "ℹ️ Berechnung",
    h3_affidabilità_del_confronto: "🎯 Zuverlässigkeit des Vergleichs",
    h3_vampire_drain: "🔋 Ruhestromverlust",
    h3_co2_evitata: "🌍 Vermiedenes CO2",
    h3_scadenze: "📅 Fristen",
    h3_meteo_vs_consumi: "🌦️ Wetter vs. Verbrauch",
    h3_top_e_stop_mese: "🏆 Top & Stop · Monat",
    h3_consumi_vs_temperatura: "🌡️ Verbrauch vs. Temperatur",
    h3_consumi_per_fascia: "📊 Verbrauch nach Zeitfenster",
    h3_trend_mensile_kwh_100km: "📈 Monatstrend kWh/100km",
    h3_efficienza_per_zona: "📍 Effizienz nach Zone",
    h3_vampire_drain_7_gg: "🔋 Ruhestromverlust (7 Tage)",
    h3_costo_ricarica_mese: "💶 Ladekosten · Monat",
    h3_prezzo_medio_kwh: "⚡ Durchschnittspreis €/kWh",
    h3_risparmio_vs_termica: "💰 Ersparnis vs. Benzin",
    h3_orario_di_partenza: "🕐 Abfahrtszeit",
    h3_note: "ℹ️ Notizen",
    h3_notifiche: "Benachrichtigungen",
    h3_programma_ricarica: "⏰ Ladeplan",
    h3_programma_clima: "❄️ Klimaplan",
    h3_avviso_batteria_bassa: "🔔 Warnung bei niedriger Batterie",
    h3_come_si_cambiano_i_parametri: "Parameter ändern",
    h3_prezzi_energia: "Energiepreise",
    h3_batteria: "Batterie",
    h3_reset_e_export: "Zurücksetzen & Export",
    h3_palette_colori_renault: "🎨 Palette (Renault-Farben)",
    h3_automazioni: "🤖 Automatisierungen",
    h3_stato_wallbox: "🔌 Wallbox-Status",
    h3_sessione_corrente: "⏱️ Aktuelle Sitzung",
    h3_stima_ricarica: "⏱️ Ladeschätzung",
    h3_potenza_wallbox_48_h: "⚡ Wallbox-Leistung (48 h)",
    h3_bilanciamento_casa: "🏠 Hauslastausgleich",
    h3_sperimentazione_gse: "⚡ GSE-Test",
    h3_bilanciamento_fotovoltaico: "☀️ Solarausgleich",
    h3_lingua: "🌐 Sprache",
    h3_aspetto_lingua: "🎨 Darstellung & Sprache",
        nav_p12: "Bereit zur Abfahrt",
    h3_apprendimento: "Bereit zur Abfahrt",
    lrn_st_pronto: "✅ Bereit für morgen",
    lrn_st_da_caricare: "⚠️ Laden empfohlen",
    lrn_st_in_apprendimento: "🎓 Lernt",
    lrn_st_disattivo: "⚪ Warnung aus",
    lrn_nessun_dato: "Keine Daten",
    h3_unita_visualizzazione: "📐 Einheiten & Anzeige",
    lbl_dist_unit: "Entfernungseinheit",
    lbl_currency: "Währung",
    lbl_fx_gbp: "EUR→GBP-Kurs",
    lbl_dec_sep: "Dezimaltrennzeichen",
    opt_dec_locale: "Locale (Sprache)",
    opt_dec_comma: "Komma (1.234,56)",
    opt_dec_dot: "Punkt (1,234.56)",
    note_display_only: "Nur Panel-Anzeige: Sensoren und Verlauf bleiben in km/€.",

    lbl_viaggio_in_corso: "Fahrt läuft",
    lbl_wallbox_ora: "⚡ Wallbox jetzt",
    lbl_carburante_evitato: "Vermiedener Kraftstoff",
    lbl_tagliandi: "+ Inspektionen",
    lbl_bollo: "+ Kfz-Steuer",
    lbl_consumata_oggi: "🔴 Heute verbraucht",
    lbl_kwh_usati_oggi: "🔋 Heute verbrauchte kWh",
    lbl_km_oggi: "🚗 Km heute",
    lbl_ricaricati_oggi: "⚡ Heute geladen",
    lbl_ricariche_oggi: "💰 Ladungen heute",
    lbl_ricariche_mensili: "💰 Monatliche Ladungen",
    lbl_data: "Datum",
    lbl_energia: "Energie",
    lbl_batteria: "Batterie",
    lbl_media: "Durchschnitt",
    lbl_costo_eff: "Kosten · Eff.",
    lbl_casa_wallbox: "🏠 Zuhause (Wallbox)",
    lbl_fotovoltaico: "☀️ Solar",
    lbl_colonnine: "⚡ Öffentliche Ladesäulen",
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
    lbl_servizio_notify: "📨 Benachrichtigungsdienst",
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
    ph_es_colonnina_dc_autostrada: "z. B. DC-Schnelllader Autobahn",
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
    btn_notify_save: "💾 Texte speichern",
   nt_sum: "📊 Tageszusammenfassung",
   nt_start: "⚡ Benachrichtigung Ladebeginn",
   nt_end: "🔋 Benachrichtigung Ladeende",
   nt_low: "⚠️ Erinnerung niedrige Batterie",
   nt_deadline: "📅 Fristenerinnerung",
   nt_time_saved: "Uhrzeit gespeichert",
    nt_ready: "🚗 Auto bereit",
    lbl_prova_notifiche: "▶ Testbenachrichtigung senden (Beispieldaten)",
    note_nt_vars: "Variablen: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Leer = Standardtext.",
    toast_notify_saved: "💾 Texte gespeichert",
    h3_backup: "💾 Daten-Backup",
    btn_export_data: "⬇️ Alle Daten exportieren",
    btn_import_data: "⬆️ Aus Datei importieren",
    note_backup: "Eine einzige JSON-Datei mit Fahrten, Ladungen, Verlauf und Zählern. Beim Import auf einer anderen Installation werden die Daten ersetzt.",
    toast_export_ok: "✅ Backup heruntergeladen",
    toast_import_ok: "✅ Daten importiert",
    toast_import_err: "⚠️ Ungültige Datei oder Vorgang fehlgeschlagen",
    confirm_import: "Alle Daten durch die der Datei ersetzen? Nicht rückgängig zu machen.",
    h3_zone_ricariche: "🗺️ Ladezonen",
    btn_salva_zone: "💾 Zonen speichern",
    note_zone: "Ladungen in diesen Zonen zählen als öffentlich, mit dem angegebenen Preis. Home bleibt die Zone für Wallbox-Balancierung und Solar.",
    toast_zone_salvate: "💾 Zonen gespeichert",
    mode_dark: "Dunkel",
    mode_light: "Hell",
    theme_ev: "EV Center",
    theme_blu: "Blaues Mégane",
    theme_giallo: "R5 Gelb",
    theme_verde: "R4 Grün",
    theme_aviation: "Aviation Grau",
    chip_in_carica: "🔌 Lädt",
    chip_non_in_carica: "🔓 Lädt nicht",
    state_in_carica: "Lädt",
    state_non_in_carica: "Lädt nicht",
    chip_collegata: "🔗 Angesteckt",
    chip_scollegata: "🔗 Abgesteckt",
    state_collegata: "Angesteckt",
    state_scollegata: "Abgesteckt",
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
    toast_no_ac: "⚠️ Kein A/C-Befehl des Autos gefunden",
    toast_no_start: "⚠️ Kein Ladestart gefunden ('Ladestart-Button' in Einstellungen zuordnen)",
    toast_no_wb_start: "⚠️ Wallbox-Startbefehl nicht gefunden (Wallbox konfigurieren)",
    toast_no_wb_stop: "⚠️ Wallbox-Stopp nicht zugeordnet (Einstellungen → Wallbox → Ladestopp)",
    toast_no_horn: "⚠️ Hupe nicht zugeordnet (Einstellungen → Befehle)",
    toast_no_lights: "⚠️ Lichter nicht zugeordnet (Einstellungen → Befehle)",
    toast_kwh: "⚠️ kWh eingeben",
    confirm_del_charge: "Diese Ladung löschen?",
    btn_save_charge: "💾 Änderungen speichern",
    btn_add_charge: "💾 Ladung erfassen",
    ttl_edit_charge: "Bearbeiten",
    ttl_del_charge: "Löschen",
    ttl_split_charge: "Trennen",
    toast_charge_split: "✂️ Ladung getrennt",
    ph_cerca: "🔍 Suchen…",
    cal_today: "Heute",
    toast_charge_added: "➕ Ladung erfasst",
    toast_charge_updated: "✏️ Ladung geändert",
    toast_charge_deleted: "🗑 Ladung gelöscht",
    toast_no_stop: "⚠️ Ladestopp nicht zugeordnet (Einstellungen → Wallbox)",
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
  "CAPACITÀ STIM. (kWh)": {
    "en": "EST. CAPACITY (kWh)",
    "fr": "CAPACITÉ EST. (kWh)",
    "es": "CAPACIDAD EST. (kWh)",
    "de": "GESCH. KAPAZITÄT (kWh)"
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
  "NOMINALE (kWh)": {
    "en": "NOMINAL (kWh)",
    "fr": "NOMINAL (kWh)",
    "es": "NOMINAL (kWh)",
    "de": "NOMINAL (kWh)"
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
  "Premi ▸": {
    "en": "Press ▸",
    "fr": "Appuyez ▸",
    "es": "Pulsa ▸",
    "de": "Drücken ▸"
  },
  "Premе il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).": {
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
  "— solo dati reali ✅": {
    "en": "— real data only ✅",
    "fr": "— données réelles uniquement ✅",
    "es": "— solo datos reales ✅",
    "de": "— nur echte Daten ✅"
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
  "⏹️ FERMA": {
    "en": "⏹️ STOP",
    "fr": "⏹️ ARRÊTER",
    "es": "⏹️ PARAR",
    "de": "⏹️ STOPP"
  },
  "▶️ AVVIA": {
    "en": "▶️ START",
    "fr": "▶️ DÉMARRER",
    "es": "▶️ INICIAR",
    "de": "▶️ START"
  },
  "★ NETTO": {
    "en": "★ NET",
    "fr": "★ NET",
    "es": "★ NETO",
    "de": "★ NETTO"
  },
  "⛽ Carburante": {
    "en": "⛽ Fuel",
    "fr": "⛽ Carburant",
    "es": "⛽ Combustible",
    "de": "⛽ Kraftstoff"
  },
  "✖ azzera date": {
    "en": "✖ clear dates",
    "fr": "✖ effacer les dates",
    "es": "✖ borrar fechas",
    "de": "✖ Daten löschen"
  },
  "✨ Crea automazioni consigliate": {
    "en": "✨ Create recommended automations",
    "fr": "✨ Créer les automatisations recommandées",
    "es": "✨ Crear automatizaciones recomendadas",
    "de": "✨ Empfohlene Automatisierungen erstellen"
  },
  "➕ Aggiungi intervento": {
    "en": "➕ Add service",
    "fr": "➕ Ajouter une intervention",
    "es": "➕ Añadir intervención",
    "de": "➕ Wartung hinzufügen"
  },
  "🎚️ Corrente di carica (A)": {
    "en": "🎚️ Charging current (A)",
    "fr": "🎚️ Courant de charge (A)",
    "es": "🎚️ Corriente de carga (A)",
    "de": "🎚️ Ladestrom (A)"
  },
  "🏁 Chiudi viaggio ora": {
    "en": "🏁 Close trip now",
    "fr": "🏁 Fermer le trajet",
    "es": "🏁 Cerrar viaje ahora",
    "de": "🏁 Fahrt jetzt schließen"
  },
  "💚 Differenza": {
    "en": "💚 Difference",
    "fr": "💚 Différence",
    "es": "💚 Diferencia",
    "de": "💚 Differenz"
  },
  "💰 Risparmio netto": {
    "en": "💰 Net saving",
    "fr": "💰 Économie nette",
    "es": "💰 Ahorro neto",
    "de": "💰 Nettoersparnis"
  },
  "💾 Applica corrente": {
    "en": "💾 Apply current",
    "fr": "💾 Appliquer le courant",
    "es": "💾 Aplicar corriente",
    "de": "💾 Strom übernehmen"
  },
  "💾 Registra ricarica": {
    "en": "💾 Log charge",
    "fr": "💾 Enregistrer la recharge",
    "es": "💾 Registrar recarga",
    "de": "💾 Ladung erfassen"
  },
  "💾 Salva": {
    "en": "💾 Save",
    "fr": "💾 Enregistrer",
    "es": "💾 Guardar",
    "de": "💾 Speichern"
  },
  "💾 Salva giorni": {
    "en": "💾 Save days",
    "fr": "💾 Enregistrer les jours",
    "es": "💾 Guardar días",
    "de": "💾 Tage speichern"
  },
  "💾 Salva programma clima": {
    "en": "💾 Save climate schedule",
    "fr": "💾 Enregistrer le programme climat",
    "es": "💾 Guardar programa clima",
    "de": "💾 Klimaplan speichern"
  },
  "💾 Salva programma ricarica": {
    "en": "💾 Save charge schedule",
    "fr": "💾 Enregistrer le programme de recharge",
    "es": "💾 Guardar programa de recarga",
    "de": "💾 Ladeplan speichern"
  },
  "💾 Salva scadenza tagliando": {
    "en": "💾 Save service deadline",
    "fr": "💾 Enregistrer l'échéance d'entretien",
    "es": "💾 Guardar vencimiento de mantenimiento",
    "de": "💾 Wartungsfrist speichern"
  },
  "📄 Bollo": {
    "en": "📄 Road tax",
    "fr": "📄 Taxe",
    "es": "📄 Impuesto",
    "de": "📄 Kfz-Steuer"
  },
  "📥 Esporta viaggi CSV": {
    "en": "📥 Export trips CSV",
    "fr": "📥 Exporter les trajets CSV",
    "es": "📥 Exportar viajes CSV",
    "de": "📥 Fahrten als CSV exportieren"
  },
  "🔄 Aggiorna posizione auto": {
    "en": "🔄 Update car position",
    "fr": "🔄 Actualiser la position",
    "es": "🔄 Actualizar posición",
    "de": "🔄 Position aktualisieren"
  },
  "🔄 Reset contatori Costi": {
    "en": "🔄 Reset cost counters",
    "fr": "🔄 Réinitialiser les coûts",
    "es": "🔄 Reiniciar contadores de costes",
    "de": "🔄 Kosten zurücksetzen"
  },
  "🔄 Reset contatori Energia": {
    "en": "🔄 Reset energy counters",
    "fr": "🔄 Réinitialiser l'énergie",
    "es": "🔄 Reiniciar contadores de energía",
    "de": "🔄 Energie zurücksetzen"
  },
  "🔄 Reset contatori Km": {
    "en": "🔄 Reset km counters",
    "fr": "🔄 Réinitialiser les km",
    "es": "🔄 Reiniciar contadores de km",
    "de": "🔄 Km zurücksetzen"
  },
  "🔧 Tagliandi": {
    "en": "🔧 Services",
    "fr": "🔧 Entretiens",
    "es": "🔧 Revisiones",
    "de": "🔧 Wartungen"
  },
  "🔴 Auto termica": {
    "en": "🔴 Petrol car",
    "fr": "🔴 Voiture thermique",
    "es": "🔴 Coche térmico",
    "de": "🔴 Verbrenner"
  },
  "🕘 Ricariche prima": {
    "en": "🕘 Prior charges",
    "fr": "🕘 Recharges antérieures",
    "es": "🕘 Recargas anteriores",
    "de": "🕘 Frühere Ladungen"
  },
  "🟢 Auto elettrica": {
    "en": "🟢 Electric car",
    "fr": "🟢 Voiture électrique",
    "es": "🟢 Coche eléctrico",
    "de": "🟢 Elektroauto"
  },
  "🤖 Automazioni create — attiva/disattiva": {
    "en": "🤖 Created automations — on/off",
    "fr": "🤖 Automatisations créées — activer/désactiver",
    "es": "🤖 Automatizaciones creadas — activar/desactivar",
    "de": "🤖 Erstellte Automatisierungen — ein/aus"
  },
  "🧭 Range reale vs dichiarato": {
    "en": "🧭 Real vs declared range",
    "fr": "🧭 Autonomie réelle vs déclarée",
    "es": "🧭 Autonomía real vs declarada",
    "de": "🧭 Reichweite real vs angegeben"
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
  "🔔 Notifiche — attiva/disattiva": {
    "en": "🔔 Notifications — on/off",
    "fr": "🔔 Notifications — activer/désactiver",
    "es": "🔔 Notificaciones — activar/desactivar",
    "de": "🔔 Benachrichtigungen — ein/aus"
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
  "⚠️ Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.": {
    "en": "⚠️ kWh/€ charged before are missing: this value is inflated (earlier charges are not counted). Fill in Settings → Prices.",
    "fr": "⚠️ Les kWh/€ chargés avant manquent : cette valeur est gonflée (les recharges précédentes ne sont pas comptées). Renseigne Réglages → Prix.",
    "es": "⚠️ Faltan los kWh/€ cargados antes: este valor está inflado (las cargas anteriores no se cuentan). Rellena Ajustes → Precios.",
    "de": "⚠️ Es fehlen die vorher geladenen kWh/€: dieser Wert ist überhöht (frühere Ladungen zählen nicht mit). Trage Einstellungen → Preise ein."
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
I18N.hr = {"nav_p12":"Spreman za polazak","h3_apprendimento":"Spreman za polazak","lrn_status":"Status","lrn_samples":"Uzorci","lrn_week":"Tipičan tjedan","lrn_next":"Sljedeći polazak","lrn_source":"Izvor","lrn_missing":"Nedostaje kWh","lrn_target":"Ciljni SoC","lrn_notify":"Obavijesti","lrn_shadow":"Sjenski način","lrn_only":"Samo obavijesti: bez upravljanja punjačem","lrn_reserve":"Rezervni km","lrn_src_learned":"naučeno","lrn_src_reserve":"rezerva","lrn_src_away":"izvan kuće","lrn_src_plus":"rezerva + putovanje","lrn_st_pronto":"✅ Spreman za sutra","lrn_st_in_apprendimento":"🎓 Uči","lrn_st_da_caricare":"⚠️ Preporučeno punjenje","lrn_st_disattivo":"⚪ Obavijest isključena","lrn_plug_true":"priključen","lrn_plug_false":"nije priključen","lrn_plug_null":"nepoznato","lrn_avviso_serale":"Večernja obavijest","lrn_avviso_carica_ora":"Puni sada","lrn_nessun_dato":"Nema podataka","h3_aspetto_lingua":"🎨 Izgled i jezik","h3_unita_visualizzazione":"📐 Jedinice i prikaz","lbl_dist_unit":"Jedinica udaljenosti","lbl_currency":"Valuta","lbl_fx_gbp":"Tečaj EUR→GBP","lbl_dec_sep":"Decimalni separator","opt_dec_locale":"Lokalno (jezik)","opt_dec_comma":"Zarez (1.234,56)","opt_dec_dot":"To?ka (1,234.56)","note_display_only":"Samo prikaz panela: senzori i povijest ostaju u km/€.","nav_p1":"Pregled","nav_p2":"Vožnje","nav_p3":"Statistika","nav_p4":"Punjenja","nav_p11":"Wallbox","nav_p5":"Zdravlje baterije","nav_p6":"Održavanje","nav_p7":"Uštede","nav_p8":"Dodatno","nav_p9":"Automatizacije","nav_p10":"Postavke","h3_comandi_renault":"Renault naredbe","h3_efficienza":"Učinkovitost","h3_oggi_a_colpo_d_occhio":"Danas ukratko","h3_ultima_ricarica":"Zadnje punjenje","h3_km_percorsi_7_giorni":"📈 Prijeđeni km (7 dana)","h3_cronologia_posizione":"📍 Povijest lokacija","h3_automazioni_attive":"🤖 Aktivne automatizacije","h3_scadenze_e_manutenzione":"🔧 Rokovi i održavanje","h3_archivio":"Arhiva","h3_dettaglio_viaggi_recenti":"Detalji nedavnih vožnji","h3_energia_caricata_differenziata":"Napunjena energija po izvoru","h3_percorrenza":"Kilometraža","h3_rotte_consumo_per_zona":"Rute (potrošnja po području)","h3_storico_mensile_tutti_gli_anni":"Mjesečna povijest (sve godine)","h3_aggiungi_ricarica_manuale":"➕ Dodaj ručno punjenje","h3_distribuzione_ricariche":"📊 Raspodjela punjenja","h3_storico_ricariche":"Povijest punjenja","h3_soh_ufficiale":"Službeni SOH ✏️","h3_soh_stimato":"Procijenjeni SOH","h3_kwh_per_1":"kWh po 1 %","h3_dove_finisce_l_energia":"Kamo odlazi energija","h3_sessioni_analizzate":"Analizirana punjenja","h3_tagliando":"🔧 Servis","h3_cambio_gomme":"🛞 Zamjena guma","h3_assicurazione":"🛡️ Osiguranje","h3_registra_intervento":"➕ Upiši održavanje","h3_interventi_registrati":"📋 Upisani servisi","h3_risparmio_manutenzione":"🏆 Ušteda na održavanju","h3_termica_vs_elettrica":"⚖️ Fosilno vs električno","h3_confronto_costi":"📊 Usporedba troškova","h3_risparmio_per_periodo":"📅 Ušteda po razdoblju","h3_fotovoltaico":"☀️ Solar","h3_come_si_calcola":"ℹ️ Kako se računa","h3_affidabilità_del_confronto":"🎯 Pouzdanost usporedbe","h3_vampire_drain":"🔋 Gubitak u mirovanju","h3_co2_evitata":"🌍 Izbjegnuti CO2","h3_scadenze":"📅 Rokovi","h3_meteo_vs_consumi":"🌦️ Vrijeme vs potrošnja","h3_top_e_stop_mese":"🏆 Najbolje i najgore · mjesec","h3_consumi_vs_temperatura":"🌡️ Potrošnja vs temperatura","h3_consumi_per_fascia":"📊 Potrošnja po dobu dana","h3_trend_mensile_kwh_100km":"📈 Mjesečni trend kWh/100 km","h3_efficienza_per_zona":"📍 Učinkovitost po području","h3_vampire_drain_7_gg":"🔋 Gubitak u mirovanju (7 dana)","h3_costo_ricarica_mese":"💶 Trošak punjenja · mjesec","h3_prezzo_medio_kwh":"⚡ Prosječna cijena €/kWh","h3_risparmio_vs_termica":"💰 Ušteda vs fosilno","h3_orario_di_partenza":"🕐 Vrijeme polaska","h3_note":"ℹ️ Napomene","h3_notifiche":"Obavijesti","h3_programma_ricarica":"⏰ Raspored punjenja","h3_programma_clima":"❄️ Raspored klime","h3_avviso_batteria_bassa":"🔔 Upozorenje: prazna baterija","h3_come_si_cambiano_i_parametri":"Kako mijenjati postavke","h3_prezzi_energia":"Cijene energije","h3_batteria":"Baterija","h3_reset_e_export":"Reset i izvoz","h3_palette_colori_renault":"🎨 Paleta (Renault boje)","h3_automazioni":"🤖 Automatizacije","h3_stato_wallbox":"🔌 Stanje wallboxa","h3_sessione_corrente":"⏱️ Trenutno punjenje","h3_stima_ricarica":"⏱️ Procjena punjenja","h3_potenza_wallbox_48_h":"⚡ Snaga wallboxa (48 h)","h3_bilanciamento_casa":"🏠 Balansiranje kućne potrošnje","h3_sperimentazione_gse":"⚡ GSE pokus","h3_bilanciamento_fotovoltaico":"☀️ Solarno balansiranje","h3_lingua":"🌐 Jezik","lbl_viaggio_in_corso":"Vožnja u tijeku","lbl_wallbox_ora":"⚡ Wallbox sada","lbl_carburante_evitato":"Ušteđeno gorivo","lbl_tagliandi":"+ Servisi","lbl_bollo":"+ Cestarina","lbl_consumata_oggi":"🔴 Potrošeno danas","lbl_kwh_usati_oggi":"🔋 kWh potrošeno danas","lbl_km_oggi":"🚗 Km danas","lbl_ricaricati_oggi":"⚡ Napunjeno danas","lbl_ricariche_oggi":"💰 Punjenja danas","lbl_ricariche_mensili":"💰 Punjenja ovaj mjesec","lbl_data":"Datum","lbl_energia":"Energija","lbl_batteria":"Baterija","lbl_media":"Prosjek","lbl_costo_eff":"Trošak · Učink.","lbl_casa_wallbox":"🏠 Kuća (wallbox)","lbl_fotovoltaico":"☀️ Solar","lbl_colonnine":"⚡ Javne punionice","lbl_dalla_rete_ac":"Iz mreže (AC)","lbl_in_batteria":"U bateriju","lbl_dispersa":"Izgubljeno","lbl_efficienza":"Učinkovitost","lbl_prossimo_km":"Sljedeći (km)","lbl_speso_finora":"Potrošeno do sada","lbl_scadenza_a_km":"Rok po km","lbl_scadenza_a_data":"Rok po datumu","lbl_ultimo_cambio_a":"Zadnja zamjena na","lbl_prossimo_cambio":"Sljedeća zamjena","lbl_ultimo_cambio_km":"Zadnja zamjena (km)","lbl_scadenza_a_data_opz":"Rok po datumu (opc.)","lbl_scadenza":"Rok","lbl_costo_annuo":"Godišnji trošak","lbl_termica_teorica_450_×_tagliandi":"Teorijski fosilni (450 € × servisi)","lbl_spesa_reale_ev":"Stvarni trošak EV-a","lbl_risparmio_tagliandi":"Ušteda na servisima","lbl_risparmio_bollo":"Ušteda na cestarini","lbl_mese":"Mjesec","lbl_anno":"Godina","lbl_km_miei_dall_attivazione":"Moji km (od aktivacije)","lbl_prezzo_carburante":"Cijena goriva","lbl_risparmiato_col_fv":"Ušteđeno solarom","lbl_energia_dal_fv":"Energija iz solara","lbl_ricaricato_fv_questo_mese":"Napunjeno solarom ovaj mjesec","lbl_energia_fv_totale":"Ukupno solarne energije","lbl_temperatura_esterna":"Vanjska temperatura","lbl_consumo_attuale":"Trenutna potrošnja","lbl_migliore":"Najbolje","lbl_peggiore":"Najgore","lbl_energia_casa_totale":"Energija kod kuće (ukupno)","lbl_servizio_notify":"📨 Servis obavijesti","lbl_attivo":"Aktivno","lbl_inizio":"Početak","lbl_fine":"Kraj","lbl_soc_obiettivo":"Ciljni SoC %","lbl_giorni":"Dani","lbl_orario":"Vrijeme","lbl_soglia":"Prag","lbl_dalle":"Od","lbl_alle":"Do","lbl_costo_casa":"Cijena kod kuće","lbl_costo_colonnina":"Cijena javne punionice","lbl_costo_fotovoltaico":"Cijena solara","lbl_obiettivo_ricarica":"Cilj punjenja","lbl_capacità":"Kapacitet","lbl_soh_ufficiale":"Službeni SOH","lbl_costo_assicurazione":"Cijena osiguranja","lbl_servizio_notify_2":"Servis obavijesti","lbl_preavviso_scadenze":"Podsjetnik na rokove","lbl_lingua_pannello":"Jezik panela","lbl_potenza_ora":"Snaga sada","lbl_corrente":"Struja","lbl_tensione":"Napon","lbl_temperatura":"Temperatura","lbl_motivo_limite":"Razlog ograničenja","lbl_tempo_di_ricarica":"Vrijeme punjenja","lbl_potenza_wallbox":"Snaga wallboxa","lbl_energia_totale":"Ukupna energija","lbl_limite":"Ograničenje","lbl_tempo_stimato":"Procijenjeno trajanje","lbl_orario_stimato":"Procijenjeno vrijeme","lbl_costo_stimato":"Procijenjeni trošak","lbl_consumo_casa":"Potrošnja kuće","lbl_soglia_contatore":"Prag brojila","lbl_ampere_wallbox":"Ampera wallboxa","lbl_attiva":"Aktivno","lbl_limite_adesso":"Ograničenje sada","lbl_fascia_piena":"Puni pojas","lbl_batteria_solo_senza_sole":"Baterija samo bez sunca","lbl_surplus_rete":"Višak u mrežu","lbl_prelievo_rete":"Uzimanje iz mreže","lbl_ampere_impostati":"Postavljeni amperi","opt_tutti_gli_anni":"Sve godine","opt_tutti_i_mesi":"Svi mjeseci","opt_casa":"Kuća","opt_fotovoltaico":"Solar","opt_pubblica":"Javno","opt_manuale":"Ručno","opt_tagliando":"Servis","opt_cambio_gomme":"Zamjena guma","opt_riparazione":"Popravak","opt_altro":"Ostalo","opt_settimana":"Tjedan","opt_mese":"Mjesec","opt_stagione":"Sezona","opt_tutto":"Sve","opt_automatica_home_assistant":"Automatski (Home Assistant)","note_stima_verso_il_obiettivo_configurato_con":"Procjena do postavljenog ciljnog %. Kad se auto ne puni, prikazuje zadnje stanje.","note_sopra_la_soglia_10_min_ridotta_a_sotto_l":"Iznad praga 10 min → smanjeni A; ispod 80 % 15 min → maks. A. Senzor/brojilo u <b>Postavke → Balansiranje kuće</b>.","note_fuori_fascia_la_wallbox_è_limitata_alla_":"Izvan pojasa wallbox je ograničen na smanjenu snagu. Vremena u <b>Postavke → GSE pokus</b>.","note_adatta_gli_ampere_per_tenere_il_prelievo":"Prilagođava ampere da uzimanje iz mreže bude ~0. Uz <b>Baterija samo bez sunca</b> auto se danju puni <b>čistim solarom</b>; kućna baterija uskače tek kad se uzima iz mreže (večer/noć). Senzori u <b>Postavke → Solar</b>.","ph_es_colonnina_dc_autostrada":"npr. DC punionica na autocesti","ph_es_60000":"npr. 60000","ttl_filtra_settimana":"Filtar: tjedan","ttl_filtra_mese":"Filtar: mjesec","ttl_filtra_anno":"Filtar: godina","note_confronto":"Usporedba <b>od instalacije</b> je najpouzdanija: obje strane dolaze iz stvarnih podataka (km odvoženi uz aktivnu integraciju vs upisana punjenja). <b>Ukupna</b> ovisi o kWh/€ upisanima u Postavke → Cijene. Obje koriste km <b>od aktivacije</b>, ne cijelu kilometražu: km koje su odvozili drugi (rabljeni auto) ne ulaze u usporedbu.","note_crea":"Obavijesti (početak, kraj punjenja, prazna baterija) šalje sama integracija: automatizacije nisu potrebne. Ako još imaš stare \"Renault EV Center\" automatizacije, obriši ih u Postavke → Automatizacije da ne dobivaš dvostruke obavijesti. Gotovi primjeri su u examples/.","mesi":"siječanj|veljača|ožujak|travanj|svibanj|lipanj|srpanj|kolovoz|rujan|listopad|studeni|prosinac","lbl_nt_start":"Naslov početka","lbl_nt_end_title":"Naslov završetka","lbl_nt_end_body":"Poruka završetka","ph_nt_body":"📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}","btn_notify_save":"💾 Spremi tekstove","nt_sum":"📊 Dnevni sažetak","nt_start":"⚡ Obavijest o početku punjenja","nt_end":"🔋 Obavijest o kraju punjenja","nt_low":"⚠️ Podsjetnik: prazna baterija","nt_deadline":"📅 Podsjetnik na rokove","nt_time_saved":"Vrijeme spremljeno","lbl_prova_notifiche":"▶ Pošalji probnu obavijest (primjer podataka)","note_nt_vars":"Varijable: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Prazno = zadani tekst.","toast_notify_saved":"💾 Tekstovi spremljeni","h3_backup":"💾 Sigurnosna kopija podataka","btn_export_data":"⬇️ Izvezi sve podatke","btn_import_data":"⬆️ Uvezi iz datoteke","note_backup":"Jedna JSON datoteka s vožnjama, punjenjima, poviješću i brojačima. Uvoz na drugoj instalaciji zamjenjuje podatke.","toast_export_ok":"✅ Kopija preuzeta","toast_import_ok":"✅ Podaci uvezeni","toast_import_err":"⚠️ Neispravna datoteka ili neuspjela radnja","confirm_import":"Zamijeniti sve podatke sadržajem datoteke? Ovo se ne može poništiti.","h3_zone_ricariche":"🗺️ Zone punjenja","btn_salva_zone":"💾 Spremi zone","note_zone":"Punjenja u ovim zonama računaju se kao javna, po cijeni koju postaviš. Kuća (home) ostaje zona za balansiranje wallboxa i solar.","toast_zone_salvate":"💾 Zone spremljene","mode_dark":"Tamno","mode_light":"Svijetlo","theme_ev":"EV Center","theme_blu":"Plavi Megane","theme_giallo":"R5 žuta","theme_verde":"R4 zelena","theme_aviation":"Aviation siva","chip_in_carica":"🔌 Puni se","chip_non_in_carica":"🔓 Ne puni se","state_in_carica":"Puni se","state_non_in_carica":"Ne puni se","chip_collegata":"🔗 Priključen","chip_scollegata":"🔗 Isključen","state_collegata":"Priključen","state_scollegata":"Isključen","wb_attiva":"Wallbox aktivan","st_available":"Spreman","st_charging":"Puni","st_preparing":"Priprema","st_suspended":"Pauzirano","st_finishing":"Završava","st_faulted":"Greška","st_idle":"Miruje","st_connected":"Priključen","st_disconnected":"Isključen","st_completed":"Završeno","st_error":"Greška","st_need_auth":"Priključen, čeka","st_paused":"Pauzirano","st_locked":"Zaključan","toast_no_ac":"⚠️ Nije pronađena naredba za klimu u autu","toast_no_start":"⚠️ Nije pronađen početak punjenja (poveži 'Charge start button' u postavkama)","toast_no_wb_start":"⚠️ Nije pronađena naredba za pokretanje wallboxa (postavi wallbox)","toast_no_wb_stop":"⚠️ Zaustavljanje wallboxa nije povezano (Postavke → Wallbox → Charge stop)","toast_no_horn":"⚠️ Sirena nije povezana (Postavke → Naredbe)","toast_no_lights":"⚠️ Svjetla nisu povezana (Postavke → Naredbe)","toast_kwh":"⚠️ Upiši kWh","confirm_del_charge":"Obrisati ovo punjenje?","btn_save_charge":"💾 Spremi promjene","btn_add_charge":"💾 Upiši punjenje","ttl_edit_charge":"Uredi","ttl_del_charge":"Obriši","ttl_split_charge":"Podijeli","toast_charge_split":"✂️ Punjenje podijeljeno","ph_cerca":"🔍 Traži…","cal_today":"Danas","toast_charge_added":"➕ Punjenje upisano","toast_charge_updated":"✏️ Punjenje ažurirano","toast_charge_deleted":"🗑 Punjenje obrisano","toast_no_stop":"⚠️ Zaustavljanje punjenja nije povezano (Postavke → Wallbox)"};
(function () {
  const ui = {"\"Automatica\" segue la lingua di HA.":"\"Automatski\" prati jezik HA.","% batt./100km":"% bat./100 km","% batteria persa da fermo ogni giorno.":"% baterije izgubljeno u mirovanju dnevno.","% consumata oggi":"% potrošeno danas","% oggi":"% danas","(dichiarate,":"(deklarirano,","(revisione/bollo/assicurazione).":"(tehnički/cestarina/osiguranje).",", sotto la soglia, nella fascia oraria e nei giorni scelti.":", ispod praga, u odabranom vremenu i danima.",". La linea tratteggiata è la tendenza. Passa il mouse sui punti per i dettagli.":". Isprekidana linija je trend. Prijeđi mišem preko točaka za detalje.",": km × consumo × prezzo carburante + tagliandi + bollo.":": km × potrošnja × cijena goriva + servisi + cestarina.",": l'integrazione aggiunge l'":": integracija dodaje ",": ricariche registrate + quelle dichiarate + tagliandi reali + bollo EV.":": upisana punjenja + deklarirana + stvarni servisi + cestarina za EV.",": servizio notify, % minima e fascia oraria del promemoria, modalità programmazione (orario o %), orari e % di avvio/stop, pulsante di avvio carica e number target per lo stop. Gli interruttori si trovano anche tra i dispositivi (\"Renault EV Center\" → switch).":": servis obavijesti, min. % podsjetnika i vremenski prozor, način rasporeda (vrijeme ili %), vremena i % početka/kraja, gumb za početak punjenja i ciljni broj za zaustavljanje. Prekidači su i pod uređajima (\"Renault EV Center\" → prekidač).",": termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.":": fosilno − električno. Razdoblja (mjesec/godina) koriste podatke tog razdoblja.","= capacità × SOH ÷ 100":"= kapacitet × SOH ÷ 100","A che ora parti di più: histogram per ora.":"Kad najčešće krećeš: histogram po satu.","Anno:":"Godina:","Arrivo · via · paese":"Dolazak · ulica · država","Automazioni":"Automatizacije","Avg efficienza":"Prosj. učinkovitost","Avvia A/C":"Upali klimu","Avvia carica":"Pokreni punjenje","Batteria":"Baterija","Batteria FV":"Baterija FN","CAPACITÀ STIM. (kWh)":"PROCIJ. KAPACITET (kWh)","CO2 evitata vs termica (termica − rete).":"Izbjegnuti CO2 vs benzin (benzin − mreža).","Carica":"Punjenje","Caricati":"Napunjeno","Casa vs Pubblica":"Kuća vs javno","Clacson":"Sirena","Configura → Wallbox → Potenza istantanea":"Postavke → Wallbox → Trenutna snaga","Consumata":"Potrošeno","Consumo medio kWh/100km":"Prosječna potrošnja kWh/100 km","Costo":"Trošak","Costo totale €":"Ukupni trošak €","Costo €":"Trošak €","Da installazione":"Od instalacije","Data":"Datum","Descrizione":"Opis","Distanza km":"Udaljenost km","Distanza viaggi (km)":"Udaljenost vožnje (km)","Dom":"Ned","Durata":"Trajanje","Durata min":"Trajanje min","Durata media":"Prosječno trajanje","Eff.":"Učink.","Elettrica":"Električni","Energia caricata kWh":"Napunjena energija kWh","Energia totale kWh":"Ukupna energija kWh","Energia usata kWh":"Potrošena energija kWh","Extra":"Dodatno","Fine ricarica":"Kraj punjenja","Freddo = blu, caldo = rosso":"Hladno = plavo, toplo = crveno","Gio":"Čet","Il risparmio è la differenza fra quello che avresti speso con l'auto termica e quello che hai speso davvero.":"Ušteda je razlika između onoga što bi potrošio s fosilnim autom i onoga što si stvarno potrošio.","Impostazioni":"Postavke","Impostazioni → Integrazioni → Renault EV Center → Configura":"Postavke → Integracije → Renault EV Center → Configure","Indirizzo":"Adresa","Inserisci i":"Upiši","Km":"Km","Km / Giorni":"Km / dani","La schedulazione crea/aggiorna un'":"Raspored stvara/ažurira","Lampeggia":"Žmigavci","Lun":"Pon","Manutenzione":"Održavanje","Mar":"Uto","Media kWh/100km in ogni fascia di temperatura. Passa il mouse sulle barre per i dettagli.":"Prosječni kWh/100 km u svakom temperaturnom pojasu. Prijeđi mišem preko stupaca za detalje.","Media mensile del consumo: vedi se migliora o peggiora.":"Mjesečna prosječna potrošnja: vidi poboljšava li se ili pogoršava.","Media per stagione":"Prosjek po sezoni","Mer":"Sri","NOMINALE (kWh)":"NAZIVNI (kWh)","Nessun cambio di posizione registrato.":"Nema zabilježene promjene lokacije.","Nessuna scadenza":"Nema roka","Non in carica":"Ne puni se","Ora":"Vrijeme","Panoramica":"Pregled","Partenza · via · paese":"Polazak · ulica · država","Periodo":"Razdoblje","Potenza picco kW":"Vršna snaga kW","Premi ▸":"Pritisni ▸","Premе il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).":"Pritišće gumb za klimu u odabrano vrijeme (način/temperatura se ne mogu poslati Renault gumbima).","Presa":"Utikač","Prezzo medio di ogni kWh ricaricato.":"Prosječna cijena svakog napunjenog kWh.","Prezzo medio €/kWh":"Prosječna cijena €/kWh","Prossima scadenza":"Sljedeći rok","Quanto avresti speso a termica vs quanto hai speso con l'EV.":"Koliko bi potrošio na gorivo vs koliko si potrošio na EV.","Quanto spendi ogni mese in ricariche.":"Koliko svaki mjesec trošiš na punjenje.","Rete":"Mreža","Ricariche":"Punjenja","Rinnova +1 anno":"Obnovi +1 godina","Rinnova +6 mesi":"Obnovi +6 mjeseci","Risparmi":"Uštede","Risparmio":"Ušteda","Risparmio = kWh dal FV × (costo rete casa − costo FV).":"Ušteda = kWh iz solara × (cijena mreže kod kuće − cijena solara).","Rotta":"Ruta","Sab":"Sub","Salute batteria":"Zdravlje baterije","Scadenze: da":"Rokovi: od","Sensore preso da":"Senzor iz","Sessioni":"Punjenja","Settimana:":"Tjedan:","Sono le automazioni create in Home Assistant (Impostazioni → Automazioni). Accendile/spegni da qui, senza YAML.":"Ovo su automatizacije stvorene u Home Assistantu (Postavke → Automatizacije). Pali ih i gasi ovdje, bez YAML-a.","Spesa":"Trošak","Statistiche":"Statistika","Temi HA in /themes: renault-blu, giallo, verde, aviation":"HA teme u /themes: renault-blu, giallo, verde, aviation","Tempo di guida":"Vrijeme vožnje","Termica":"Benzin","Tipo":"Vrsta","Totale":"Ukupno","Totale viaggi":"Ukupno vožnji","Tutto in":"Sve uključeno","Un punto per viaggio (≥3 km): kWh/100km vs temperatura.":"Jedna točka po vožnji (≥3 km): kWh/100 km vs temperatura.","Una notifica al giorno quando l'auto è":"Jedna obavijest dnevno kad je auto","Usati":"Iskorišteno","Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.":"Korisno za DC punionice. Ako ostaviš cijenu praznu, ostaje 0 €.","Vampire drain: % persa a fermo (batteria spenta).":"Gubitak u mirovanju: % izgubljen dok auto stoji (ugašen).","Ven":"Pet","Viaggi":"Vožnje","Viaggi totali":"Ukupno vožnji","Voce":"Stavka","WLTP casa madre a 100% vs reale (capacità ÷ media di tutti i viaggi).":"Tvornički WLTP na 100 % vs stvarni (kapacitet ÷ prosjek svih vožnji).","Zona ricarica":"Zona punjenja","a":"do","a casa":"kod kuće","automazione":"automatizacija","configurato e ti dice a quanti km cambiarle.":" i javlja ti na koliko km ih mijenjati.","costo/100km":"trošak/100 km","costo/km":"trošak/km","da":"od","dalle ricariche a casa":"od punjenja kod kuće","evitata = termica − rete":"izbjegnuto = benzin − mreža","gg":"d","in Home Assistant (orario + giorni) che preme il tasto di avvio.":"u Home Assistantu (vrijeme + dani) koja pritišće gumb za početak.","intervallo gomme":"postavljeni interval guma","interventi)":"servisa)","kWh a bordo":"kWh u bateriji","kWh oggi":"kWh danas","kWh oggi · ieri":"kWh danas · jučer","kWh) · Mese:":"kWh) · Mjesec:","kWh/100km medi per zona d'arrivo: dove consumi di più.":"Prosječni kWh/100 km po području dolaska: gdje najviše trošiš.","km dal":"km od","km dall'attivazione (odometro − km iniziali)":"km od aktivacije (kilometraža − početni km)","km dell'ultimo cambio":"km zadnje zamjene","modificabile, si salva nel number":"može se mijenjati, sprema se u broj","· termica":"· benzin","— include i valori dichiarati":"— uključuje deklarirane vrijednosti","— solo dati reali ✅":"— samo stvarni podaci ✅","€ vs elettrica":"€ vs električni","€/anno":"€/godina","⏹️ FERMA":"⏹️ STOP","▶️ AVVIA":"▶️ START","★ NETTO":"★ NETO","⛽ Carburante":"⛽ Gorivo","✖ azzera date":"✖ obriši datume","✨ Crea automazioni consigliate":"✨ Stvori preporučene automatizacije","➕ Aggiungi intervento":"➕ Dodaj servis","🎚️ Corrente di carica (A)":"🎚️ Struja punjenja (A)","🏁 Chiudi viaggio ora":"🏁 Zatvori vožnju sada","💚 Differenza":"💚 Razlika","💰 Risparmio netto":"💰 Neto ušteda","💾 Applica corrente":"💾 Primijeni struju","💾 Registra ricarica":"💾 Upiši punjenje","💾 Salva":"💾 Spremi","💾 Salva giorni":"💾 Spremi dane","💾 Salva programma clima":"💾 Spremi raspored klime","💾 Salva programma ricarica":"💾 Spremi raspored punjenja","💾 Salva scadenza tagliando":"💾 Spremi rok servisa","📄 Bollo":"📄 Cestarina","📥 Esporta viaggi CSV":"📥 Izvezi vožnje u CSV","🔄 Aggiorna posizione auto":"🔄 Osvježi lokaciju auta","🔄 Reset contatori Costi":"🔄 Resetiraj brojače troškova","🔄 Reset contatori Energia":"🔄 Resetiraj brojače energije","🔄 Reset contatori Km":"🔄 Resetiraj brojače km","🔧 Tagliandi":"🔧 Servisi","🔴 Auto termica":"🔴 Fosilni auto","🕘 Ricariche prima":"🕘 Ranija punjenja","🟢 Auto elettrica":"🟢 Električni auto","🤖 Automazioni create — attiva/disattiva":"🤖 Stvorene automatizacije — uklj./isklj.","🧭 Range reale vs dichiarato":"🧭 Stvarni vs deklarirani domet","Sconosciuto":"Nepoznato","attivo":"aktivno","spento":"isključeno","Netto":"Neto","Reale · media viaggi":"Stvarni · prosjek vožnji","Dichiarato · WLTP":"Deklarirani · WLTP","casa madre al 100%":"tvornički na 100 %","Nessun number corrente wallbox in configurazione":"Nije postavljen broj za struju wallboxa","Nessun viaggio per il filtro scelto":"Nema vožnji za odabrani filtar","n. viaggi":"br. vožnji","ora di partenza":"vrijeme polaska","zona d'arrivo":"područje dolaska","giorno":"dan","mese":"mjesec","Km Percorsi":"Prijeđeni km","Media Consumi":"Prosj. potrošnja","Primavera":"Proljeće","Estate":"Ljeto","Autunno":"Jesen","Inverno":"Zima","Cambio gomme":"Zamjena guma","Assicurazione":"Osiguranje","Tagliando":"Servis","Bollo":"Cestarina","Revisione":"Tehnički","Gomme":"Gume","Scadenza":"Rok","giorni":"dana","Km mancanti":"km preostalo","Nessun dato":"Nema podataka","Nessun intervento":"Nema servisa","Ricarica":"Punjenje","Avvia":"Početak","Ferma":"Stop"};
  const ui2 = {"Oggi":"Danas","Ieri":"Jučer","Settimana":"Tjedan","Mese":"Mjesec","Anno":"Godina","Fuori":"Vani","Casa":"Kuća","Pubblica":"Javno","attesa":"čeka","viaggi":"vožnji","AC (lenta)":"AC (sporo)","DC (fast)":"DC (brzo)","i filtri":"filtere","in archivio":"u arhivi","Tagliando annuale":"Godišnji servis","(consegna)":"(isporuka)","Nessun dato stagionale":"Nema sezonskih podataka","Nessun viaggio nel periodo scelto (servono viaggi ≥3 km con la temperatura esterna).":"Nema vožnje u odabranom razdoblju (potrebne vožnje ≥3 km s vanjskom temperaturom).","Tutte":"Sve","Tutto":"Sve","Tutti":"Sve","Auto in movimento":"Auto u vožnji","Auto parcheggiata":"Auto parkiran","Inattiva":"Neaktivno","Km oggi":"Km danas","Fotovoltaico":"Solar","Gennaio":"Siječanj","Febbraio":"Veljača","Marzo":"Ožujak","Aprile":"Travanj","Maggio":"Svibanj","Giugno":"Lipanj","Luglio":"Srpanj","Agosto":"Kolovoz","Settembre":"Rujan","Ottobre":"Listopad","Novembre":"Studeni","Dicembre":"Prosinac","Ricarica a Casa":"Punjenje kod kuće","Ricarica Pubblica":"Javno punjenje","Non disponibile":"Nije dostupno","In carica (potenza non nota)":"Puni se (snaga nepoznata)","Nessun viaggio.":"Nema vožnji.","Nessuna ricarica registrata":"Nema zabilježenih punjenja","Nessuna sessione":"Nema sesija","Nessun dato storico.":"Nema povijesnih podataka.","Nessun dato risparmio.":"Nema podataka o uštedi.","Nessun dato per le fasce.":"Nema podataka po tarifama.","Nessun dato per il filtro":"Nema podataka za odabrani filtar","Nessun dato per l'anno scelto":"Nema podataka za odabranu godinu","Nessun intervento registrato":"Nema zabilježenih servisa","Dati insufficienti.":"Nedovoljno podataka.","Grafico non disponibile.":"Grafikon nije dostupan.","Mappa non disponibile":"Karta nije dostupna","Posizione non disponibile":"Lokacija nije dostupna","Nessuna automazione attiva (Renault/Wallbox/Bilanciamento).":"Nema aktivnih automatizacija (Renault/Wallbox/Balansiranje).","Nessuna automazione Renault trovata. Usa \"Crea automazioni consigliate\" in Impostazioni.":"Nije pronađena Renault automatizacija. Koristi \"Stvori preporučene automatizacije\" u Postavkama.","Elimina":"Izbriši","Modifica":"Uredi","Fascia di temperatura":"Raspon temperature","kWh/100km (media)":"kWh/100 km (prosjek)","Ricariche FV":"Punjenja iz solara","Ricariche Pubbliche":"Javna punjenja","SOH stimato %":"Procijenjeni SOH %","Potenza istantanea wallbox":"Trenutna snaga wallboxa","Mappa il sensore":"Poveži senzor","in Configura → Wallbox.":"u Postavkama → Wallbox.","Serve la card «apexcharts-card»":"Potrebna je kartica «apexcharts-card»","Per vedere questo grafico installa da":"Za prikaz ovog grafikona instaliraj iz","poi riavvia Home Assistant e ricarica la pagina.":"zatim ponovno pokreni Home Assistant i osvježi stranicu.","Attiva il confronto con l'auto termica in":"Omogući usporedbu s benzinskim autom u","Configura → Risparmi":"Postavke → Uštede","Nessuno storico mensile ancora":"Još nema mjesečne povijesti","Ricaricati":"Napunjeno","SOH ufficiale %":"Službeni SOH %","Temperatura esterna (°C)":"Vanjska temperatura (°C)","A/C avviata":"Klima pokrenuta","Avvia carica (auto)":"Pokreni punjenje (auto)","Viaggio chiuso":"Vožnja završena","CSV esportato":"CSV izvezen","Aggiornamento auto richiesto":"Zatraženo osvježavanje auta","Km azzerati":"Kilometri vraćeni na nulu","Energia azzerata":"Energija vraćena na nulu","Costi azzerati":"Troškovi vraćeni na nulu","Rinnovata +6 mesi":"Produljeno za 6 mjeseci","Rinnovata +1 anno":"Produljeno za 1 godinu","Ricarica avviata":"Punjenje pokrenuto","Ricarica fermata":"Punjenje zaustavljeno","Luci":"Svjetla","Luci lampeggianti":"Bljeskanje svjetlima","Giorni avviso salvati":"Dani upozorenja spremljeni","Stop carica":"Zaustavi punjenje","Intervento registrato":"Servis zabilježen","🔔 Notifiche — attiva/disattiva":"🔔 Obavijesti — uključi/isključi","Notifica attivata":"Obavijest uključena","Notifica disattivata":"Obavijest isključena","Automazione attivata":"Automatizacija uključena","Automazione disattivata":"Automatizacija isključena","Avvio ricarica":"Početak punjenja","Batteria bassa":"Niska razina baterije","Riepilogo giornaliero":"Dnevni sažetak","Scadenze":"Rokovi","Bilanciamento casa":"Balansiranje opterećenja kuće","Bilanciamento solare":"Balansiranje prema solaru","GSE stop":"GSE zaustavljanje","GSE ripresa":"GSE nastavak","Avvio programmato":"Planirani početak","da configurare":"treba postaviti","TOTALE":"UKUPNO","sess":"sesija","gg":"dana","giorni":"dana","FV":"Sol","Bat":"Bat","Pub":"Jav","⚠️ Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.":"⚠️ Nedostaju kWh/€ napunjeni prije integracije: ova vrijednost je prenapuhana (ranija punjenja nisu uračunata). Ispuni Postavke → Cijene.","Nessun dato.":"Nema podataka.","inviato":"poslano","Filtro":"Filtar","Limite corrente":"Ograničenje struje","Intervento eliminato":"Servis obrisan","Ricarica eliminata":"Punjenje obrisano","Ricarica separata":"Punjenje podijeljeno","Ricarica modificata":"Punjenje ažurirano","Ricarica registrata":"Punjenje upisano","Notifica di prova inviata":"Probna obavijest poslana","Testi salvati":"Tekstovi spremljeni","Zone salvate":"Zone spremljene","A/C: 21 °C":"Klima: 21 °C","Configura → Bilanciamento casa":"Postavke → Balansiranje kuće","Configura → Fotovoltaico":"Postavke → Solar","Configura → Sperimentazione GSE":"Postavke → GSE pokus","Configura → Prezzi":"Postavke → Cijene","Configura → Comandi":"Postavke → Naredbe","Configura → Wallbox":"Postavke → Wallbox","Batteria solo senza sole":"Baterija samo bez sunca","Archivio viaggi vuoto":"Arhiva vožnji prazna","Per vedere questo grafico installa da":"Za prikaz ovog grafikona instaliraj iz","poi riavvia Home Assistant e ricarica la pagina.":"zatim ponovno pokreni Home Assistant i osvježi stranicu."};
  const ph = {"km mancanti":"km preostalo","in archivio":"u arhivi","i filtri":"filtere","Tagliando annuale":"Godišnji servis","attesa":"čeka","viaggi":"vožnji","giorni":"dana","charge history":"povijest punjenja","(ridotta)":"(smanjeno)","(piena)":"(puno)","Fuori":"Vani"};
  for (const k in ui) if (UI[k]) UI[k].hr = ui[k];
  for (const k in ui2) if (UI2[k]) UI2[k].hr = ui2[k];
  PHRASES.forEach(([s, m]) => { if (ph[s]) m.hr = ph[s]; });
})();
// --- Nederlands (nl) ---
// Base inglese finche' la traduzione non e' completa: si compilano SOLO questi
// quattro oggetti, lasciando le chiavi identiche. Vedi docs/TRANSLATING.md.
const NL_I18N = {nav_p1: "Overzicht",nav_p2: "Ritten",nav_p3: "Statistieken",nav_p4: "Laadbeurten",nav_p5: "Batterijconditie",nav_p6: "Onderhoud",nav_p7: "Besparingen",nav_p8: "Extra",nav_p9: "Automatiseringen",nav_p10: "Instellingen",nav_p11: "Laadpaal",nav_p12: "Klaar voor vertrek",h3_comandi_renault: "Renault commando's",h3_efficienza: "Efficiëntie",h3_oggi_a_colpo_d_occhio: "Vandaag in een notendop",h3_ultima_ricarica: "Laatste lading",h3_km_percorsi_7_giorni: "\u{1F4C8} Gereden afstand (7 dagen)",h3_cronologia_posizione: "\u{1F4CD} Locatie historiek",h3_automazioni_attive: "\u{1F916} Actieve automatiseringen",h3_scadenze_e_manutenzione: "\u{1F527} Deadlines & onderhoud",h3_archivio: "Archief",h3_dettaglio_viaggi_recenti: "Detail recente ritten",h3_energia_caricata_differenziata: "Geladen energie volgens bron",h3_percorrenza: "Kilometerstand",h3_rotte_consumo_per_zona: "Routes (consumptie per zone)",h3_storico_mensile_tutti_gli_anni: "Maandelijkse historiek (alle jaren)",h3_aggiungi_ricarica_manuale: "\u2795 Voeg manuele laadbeurt toe",ttl_km_ricarica: "km afgelegd met deze laadbeurt: gebruikt voor besparingsoverzicht",h3_distribuzione_ricariche: "\u{1F4CA} Verdeling laadbeurten",h3_storico_ricariche: "Laad historiek",h3_soh_ufficiale: "Officiële SOH \u270F\uFE0F",h3_soh_stimato: "Geraamde SOH",h3_kwh_per_1: "kWh per 1%",h3_dove_finisce_l_energia: "Waar de energie naar toe gaat",h3_sessioni_analizzate: "Sessie analyse",h3_tagliando: "\u{1F527} Onderhoudsbeurt",h3_cambio_gomme: "\u{1F6DE} Bandenwissel",h3_assicurazione: "\u{1F6E1}\uFE0F Verzekering",h3_registra_intervento: "\u2795 Onderhouds logboek",h3_interventi_registrati: "\u{1F4CB} Geregistreerd onderhoud",h3_risparmio_manutenzione: "\u{1F3C6} Onderhoudsbesparingen",h3_termica_vs_elettrica: "\u2696\uFE0F Brandstof vs elektrisch",h3_confronto_costi: "\u{1F4CA} Kostenvergelijking",h3_risparmio_per_periodo: "\u{1F4C5} Besparingen per periode",h3_fotovoltaico: "\u2600\uFE0F Zonne-energie",h3_come_si_calcola: "\u2139\uFE0F Hoe alles berekend wordt",h3_affidabilità_del_confronto: "\u{1F3AF} Vergelijkingsbetrouwbaarheid",h3_vampire_drain: "\u{1F50B} Sluipverbruik",h3_co2_evitata: "\u{1F30D} Vermeden CO2",h3_scadenze: "\u{1F4C5} Deadlines",h3_meteo_vs_consumi: "\u{1F326}\uFE0F Weer vs consumptie",h3_top_e_stop_mese: "\u{1F3C6} Top & Stop \u00B7 maand",h3_consumi_vs_temperatura: "\u{1F321}\uFE0F Consumptie vs temperatuur",h3_consumi_per_fascia: "\u{1F4CA} Consumptie per tijdsblok",h3_trend_mensile_kwh_100km: "\u{1F4C8} Maandelijkse trend kWh/100km",h3_efficienza_per_zona: "\u{1F4CD} Efficiëntie per zone",h3_vampire_drain_7_gg: "\u{1F50B} Sluipverbruik (7 dagen)",h3_costo_ricarica_mese: "\u{1F4B6} Laadkosten \u00B7 maand",h3_prezzo_medio_kwh: "\u26A1 Gemiddelde prijs \u20AC/kWh",h3_risparmio_vs_termica: "\u{1F4B0} Besparingen tov brandstof",h3_orario_di_partenza: "\u{1F550} Vertrektijd",h3_note: "\u2139\uFE0F Nota's",h3_notifiche: "Notificaties",h3_programma_ricarica: "\u23F0 Laadschema",h3_programma_clima: "\u2744\uFE0F Klimaatschema",h3_avviso_batteria_bassa: "\u{1F514} Waarschuwing batterij laag",h3_come_si_cambiano_i_parametri: "Hoe instellingen wijzigen",h3_prezzi_energia: "Energieprijzen",h3_batteria: "Batterij",h3_reset_e_export: "Reset & export",h3_palette_colori_renault: "\u{1F3A8} Palet (Renault kleuren)",h3_automazioni: "\u{1F916} Automatiseringen",h3_stato_wallbox: "\u{1F50C} Laadpaal status",h3_sessione_corrente: "\u23F1\uFE0F Huidige sessie",h3_stima_ricarica: "\u23F1\uFE0F Geraamde lading",h3_potenza_wallbox_48_h: "\u26A1 Laadpaal vermogen (48 h)",h3_bilanciamento_casa: "\u{1F3E0} Load balancing thuis",h3_sperimentazione_gse: "\u26A1 GSE proef",h3_bilanciamento_fotovoltaico: "\u2600\uFE0F Load balancing zonne-energie",h3_lingua: "\u{1F310} Taal",h3_aspetto_lingua: "🎨 Uiterlijk en taal",h3_apprendimento: "Klaar voor vertrek",lrn_st_pronto: "✅ Klaar voor vertrek",lrn_st_da_caricare: "⚠️ Laden aanbevolen",lrn_st_in_apprendimento: "🎓 Aan het leren",lrn_st_disattivo: "⚪ Waarschuwing uitgeschakeld",lrn_nessun_dato: "Geen gegevens",h3_unita_visualizzazione: "📐Eenheid en weergave",lbl_dist_unit: "Afstands-eenheid",lbl_currency: "Valuta",lbl_fx_gbp: "Wisselkoers EUR→GBP",lbl_dec_sep: "Decimaal scheidingsteken",opt_dec_locale: "Lokale (taal)",opt_dec_comma: "Komma (1.234,56)",opt_dec_dot: "Punt (1,234.56)",note_display_only: "Alleen paneelweergave: sensoren en geschiedenis blijven in km/€.",lbl_viaggio_in_corso: "Rit in uitvoering",lbl_wallbox_ora: "⚡ Laadpaal nu",lbl_carburante_evitato: "Vermeden brandstof",lbl_tagliandi: "+ Onderhoudsbeurten",lbl_bollo: "+ Verkeersbelasting",lbl_consumata_oggi: "🔴 Verbruikt vandaag",lbl_kwh_usati_oggi: "🔋 kWh Verbruikt vandaag",lbl_km_oggi: "🚗 Km vandaag",lbl_ricaricati_oggi: "⚡ Geladen vandaag",lbl_ricariche_oggi: "💰 Laadbeurten vandaag",lbl_ricariche_mensili: "💰 Maandelijkse laadbeurten",lbl_data: "Datum",lbl_energia: "Energie",lbl_batteria: "Batterij",lbl_media: "Gemiddelde",lbl_costo_eff: "Kost · Eff.",lbl_casa_wallbox: "🏠 Thuis (wallbox)",lbl_fotovoltaico: "☀️ Zonne-energie",lbl_colonnine: "⚡ Publieke laadpaal",lbl_dalla_rete_ac: "Van het net (AC)",lbl_in_batteria: "Naar de batterij",lbl_dispersa: "Verlies",lbl_efficienza: "Efficiëntie",lbl_prossimo_km: "Volgende (km)",lbl_speso_finora: "Tot nu toe uitgegeven",lbl_scadenza_a_km: "Kost per km",lbl_scadenza_a_data: "Vervaldatum duur",lbl_ultimo_cambio_a: "Laatste wijziging om",lbl_prossimo_cambio: "Volgende wijziging",lbl_ultimo_cambio_km: "Laatste wijziging (km)",lbl_scadenza_a_data_opz: "Vervaldatum datum (opt.)",lbl_scadenza: "Vervaldatum",lbl_costo_annuo: "Jaarlijkser kostprijs","lbl_termica_teorica_450_×_tagliandi": "Theoretical ICE (450 € × services)",lbl_spesa_reale_ev: "Huidige kostprijs EV",lbl_risparmio_tagliandi: "Besparingen op onderhoud",lbl_risparmio_bollo: "Besparingen op verkeersbelasting",lbl_mese: "Maand",lbl_anno: "Jaar",lbl_km_miei_dall_attivazione: "Mijn km (sinds activering)",lbl_prezzo_carburante: "Brandstofprijs",lbl_risparmiato_col_fv: "Besparingen met zonne-energie",lbl_energia_dal_fv: "Zonne-energie",lbl_ricaricato_fv_questo_mese: "Laadbeurten op zonne-energie deze maand",lbl_energia_fv_totale: "Totaal zonne-energie",lbl_temperatura_esterna: "Buitentemperatuur",lbl_consumo_attuale: "Huidig verbruik",lbl_migliore: "Beste",lbl_peggiore: "Slechtste",lbl_energia_casa_totale: "Thuis energie (totaal)",lbl_servizio_notify: "📨 Meldingsdienst",lbl_attivo: "Actief",lbl_inizio: "Start",lbl_fine: "Einde",lbl_soc_obiettivo: "Doel SoC %",lbl_giorni: "Dagen",lbl_orario: "Tijd",lbl_soglia: "Drempelwaarde",lbl_dalle: "Van",lbl_alle: "Tot",lbl_costo_casa: "Kosten Thuis",lbl_costo_colonnina: "Kosten Publieke laadpaal",lbl_costo_fotovoltaico: "Kosten zonne-energie",lbl_obiettivo_ricarica: "Laaddoel",lbl_capacità: "Capaciteit",lbl_soh_ufficiale: "Officiële SOH",lbl_costo_assicurazione: "Kosten Verzekering",lbl_servizio_notify_2: "Meldingsdienst",lbl_preavviso_scadenze: "Herinnering Deadline",lbl_lingua_pannello: "Taal voor het Paneel",lbl_potenza_ora: "Vermogen nu",lbl_corrente: "Stroom",lbl_tensione: "Voltage",lbl_temperatura: "Temperatuur",lbl_motivo_limite: "Limietreden",lbl_tempo_di_ricarica: "Laadtijd",lbl_potenza_wallbox: "Vermogen laadpaal",lbl_energia_totale: "Totale energie",lbl_limite: "Limiet",lbl_tempo_stimato: "Geschatte duur",lbl_orario_stimato: "Geschatte tijd",lbl_costo_stimato: "Geschatte kosten",lbl_consumo_casa: "Eigen verbruik",lbl_soglia_contatore: "Drempelwaarde meter",lbl_ampere_wallbox: "Amperage Laadpaal",lbl_attiva: "Actief",lbl_limite_adesso: "Huidige limiet",lbl_fascia_piena: "Volledige bandbreedte",lbl_batteria_solo_senza_sole: "Enkel batterij zonder zon",lbl_surplus_rete: "Net overschot",lbl_prelievo_rete: "Net afname",lbl_ampere_impostati: "Stel Amp. in",opt_tutti_gli_anni: "Alle jaren",opt_tutti_i_mesi: "Alle maanden",opt_casa: "Thuis",opt_fotovoltaico: "Solar",opt_pubblica: "Publiek",opt_manuale: "Manueel",opt_tagliando: "Onderhoud",opt_cambio_gomme: "Bandenwissel",opt_riparazione: "Herstelling",opt_altro: "Ander",opt_settimana: "Week",opt_mese: "Maand",opt_stagione: "Seizoen",opt_tutto: "Alle",opt_automatica_home_assistant: "Automatisch (Home Assistant)",note_stima_verso_il_obiettivo_configurato_con: "Schatting tot het ingestelde doel-%. Wanneer de auto niet laadt, toont dit de laatste status.",note_sopra_la_soglia_10_min_ridotta_a_sotto_l: "Boven de drempel gedurende 10 min → Verlaagde A; onder 80% gedurende 15 min → Max A. Sensor/meter in <b>Instellingen → Load balancing thuis.</b>.",note_fuori_fascia_la_wallbox_è_limitata_alla_: "Buiten het tijdvak is de wallbox beperkt tot het verlaagde vermogen. Tijden in <b>Instellingen → GSE-proef.</b>.",note_adatta_gli_ampere_per_tenere_il_prelievo: "Past het ampèrage aan om netafname op ~0 te houden. Met <b>Batterij alleen zonder zon</b> laadt de auto overdag op puur zonne-energie; de batterij springt pas bij als er stroom van het net wordt afgenomen (avond/nacht). <b>Sensoren in Instellingen → Zon</b>.",ph_es_colonnina_dc_autostrada: "bijv. DC-snellader snelweg",ph_es_60000: "bijv. 60000",ttl_filtra_settimana: "Filter: week",ttl_filtra_mese: "Filter: maand",ttl_filtra_anno: "Filter: jaar",note_confronto: "De vergelijking <b>sinds installatie</b> is het meest betrouwbaar: beide kanten komen uit echte gegevens\n      (gereden km met actieve integratie vs. geregistreerde laadsessies). De <b>totale</b> vergelijking hangt af van de\n      kWh/€ die je hebt ingevoerd bij Instellingen → Prijzen. Beide gebruiken de km <b>sinds activatie</b>, niet de\n      volledige kilometerstand: kilometers die al door anderen zijn gereden (tweedehandsauto) tellen niet mee in de vergelijking.",note_crea: "Meldingen (start, opladen voltooid, lage batterij) worden door de integratie zelf verzonden: er zijn geen automatiseringen nodig. Als je de oude \"Renault EV Center\"-automatiseringen nog hebt, verwijder deze dan in Instellingen → Automatiseringen om dubbele meldingen te voorkomen. Kant-en-klare voorbeelden in examples/.",mesi: "Januari|Februari|Maart|April|Mei|Juni|Juli|Augustus|September|Oktober|November|December",lbl_nt_start: "Starttitel",lbl_nt_end_title: "Eindtitel",lbl_nt_end_body: "Eindbericht",ph_nt_body: "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}",btn_notify_save: "💾 Teksten opslaan",nt_sum: "📊 Dagelijks overzicht",nt_start: "⚡ Melding opladen gestart",nt_end: "🔋 Melding opladen voltooid",nt_low: "⚠️ Herinnering lage batterij",nt_deadline: "📅 Herinnering deadline",nt_time_saved: "Tijd opgeslagen",nt_ready: "🚗 Auto klaar",lbl_prova_notifiche: "▶ Testmelding verzenden (voorbeeldgegevens)",note_nt_vars: "Variabelen: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Leeg = standaardtekst.",toast_notify_saved: "💾 Teksten opgeslagen",h3_backup: "💾 Gegevensback-up",btn_export_data: "⬇️ Alle gegevens exporteren",btn_import_data: "⬆️ Importeren uit bestand",note_backup: "Eén JSON-bestand met ritten, laadsessies, geschiedenis en tellers. Importeren op een andere installatie vervangt de gegevens.",toast_export_ok: "✅ Back-up gedownload",toast_import_ok: "✅ Gegevens geïmporteerd",toast_import_err: "⚠️ Ongeldig bestand of bewerking mislukt",confirm_import: "Alle gegevens vervangen door de inhoud van het bestand? Dit kan niet ongedaan worden gemaakt.",h3_zone_ricariche: "🗺️ Laadzones",btn_salva_zone: "💾 Zones opslaan",note_zone: "Laadsessies in deze zones tellen als openbaar, tegen de door jou ingestelde prijs. Thuis blijft de zone voor wallbox-balancering en zonne-energie.",toast_zone_salvate: "💾 Zones opgeslagen",mode_dark: "Donker",mode_light: "Licht",theme_ev: "EV Center",theme_blu: "Megane Blauw",theme_giallo: "R5 Geel",theme_verde: "R4 Groen",theme_aviation: "Aviation Grijs",chip_in_carica: "🔌 Aan het laden",chip_non_in_carica: "🔓 Niet aan het laden",state_in_carica: "Aan het laden",state_non_in_carica: "Niet aan het laden",chip_collegata: "🔗 Aangesloten",chip_scollegata: "🔗 Losgekoppeld",state_collegata: "Aangesloten",state_scollegata: "Losgekoppeld",wb_attiva: "Wallbox actief",st_available: "Klaar",st_charging: "Aan het laden",st_preparing: "Voorbereiden",st_suspended: "Gepauzeerd",st_finishing: "Afronden",st_faulted: "Fout",st_idle: "Inactief",st_connected: "Verbonden",st_disconnected: "Verbinding verbroken",st_completed: "Voltooid",st_error: "Fout",st_need_auth: "Verbonden, wachtend",st_paused: "Gepauzeerd",st_locked: "Vergrendeld",toast_no_ac: "⚠️ Geen opdracht voor auto-airco gevonden",toast_no_start: "⚠️ Geen laadstart gevonden (koppel 'Startknop opladen' in Instellingen)",toast_no_wb_start: "⚠️ Startopdracht wallbox niet gevonden (configureer de wallbox)",toast_no_wb_stop: "⚠️ Stopopdracht wallbox niet gekoppeld (Instellingen → Wallbox → Opladen stoppen)",toast_no_horn: "⚠️ Claxon niet gekoppeld (Instellingen → Opdrachten)",toast_no_lights: "⚠️ Verlichting niet gekoppeld (Instellingen → Opdrachten)",toast_kwh: "⚠️ Voer het aantal kWh in",confirm_del_charge: "Deze laadsessie verwijderen?",btn_save_charge: "💾 Wijzigingen opslaan",btn_add_charge: "💾 Laadsessie registreren",ttl_edit_charge: "Bewerken",ttl_del_charge: "Verwijderen",ttl_split_charge: "Splitsen",toast_charge_split: "✂️ Laadsessie gesplitst",ph_cerca: "🔍 Zoeken…",cal_today: "Vandaag",toast_charge_added: "➕ Laadsessie geregistreerd",toast_charge_updated: "✏️ Laadsessie bijgewerkt",toast_charge_deleted: "🗑 Laadsessie verwijderd",toast_no_stop: "⚠️ Opladen stoppen niet gekoppeld (Instellingen → Wallbox)",lrn_status: "Status",lrn_samples: "Metingen",lrn_week: "Typische week",lrn_next: "Volgend vertrek",lrn_source: "Bron",lrn_missing: "kWh tekort",lrn_target: "Doel-SoC",lrn_notify: "Meldingen",lrn_shadow: "Schaduwmodus",lrn_only: "Alleen meldingen: geen sturing van de laadpaal",lrn_reserve: "Reserve-km",lrn_src_learned: "geleerd",lrn_src_reserve: "reserve",lrn_src_away: "buitenshuis",lrn_src_plus: "reserve + reis",lrn_plug_true: "aangesloten",lrn_plug_false: "niet aangesloten",lrn_plug_null: "onbekend",lrn_avviso_serale: "Avondmelding",lrn_avviso_carica_ora: "Nu laden"};      // chiave I18N -> olandese (es. nav_p1: "Overzicht")
const NL_UI = {"\"Automatica\" segue la lingua di HA.": "\"Automatisch\" volgt de taal van HA.","% batt./100km": "% batt./100km","% batteria persa da fermo ogni giorno.": "% batterijverlies bij parkeren per dag.","% consumata oggi": "% vandaag verbruikt","% oggi": "% vandaag","(dichiarate,": "(opgegeven,","(revisione/bollo/assicurazione).": "(keuring/wegenbelasting/verzekering).",", sotto la soglia, nella fascia oraria e nei giorni scelti.": ", onder de drempelwaarde, binnen het gekozen tijdvenster en de gekozen dagen.",". La linea tratteggiata è la tendenza. Passa il mouse sui punti per i dettagli.": ". De stippellijn is de trend. Beweeg de muis over de punten voor details.",": km × consumo × prezzo carburante + tagliandi + bollo.": ": km × verbruik × brandstofprijs + onderhoudsbeurten + wegenbelasting.",": l'integrazione aggiunge l'": ": de integratie voegt de",": ricariche registrate + quelle dichiarate + tagliandi reali + bollo EV.": ": geregistreerde laadbeurten + opgegeven laadbeurten + werkelijke onderhoudsbeurten + EV-wegenbelasting.",": servizio notify, % minima e fascia oraria del promemoria, modalità programmazione (orario o %), orari e % di avvio/stop, pulsante di avvio carica e number target per lo stop. Gli interruttori si trovano anche tra i dispositivi (\"Renault EV Center\" → switch).": ": notify-service, min. % en tijdvenster voor herinnering, planningsmodus (tijd of %), start-/stoptijden en %, startknop voor laden en doelwaarde voor stoppen. De schakelaars zijn ook te vinden onder de apparaten (\"Renault EV Center\" → switch).",": termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.": ": brandstof − elektrisch. Periodes (maand/jaar) gebruiken de gegevens van die periode.","= capacità × SOH ÷ 100": "= capaciteit × SOH ÷ 100","A che ora parti di più: histogram per ora.": "Wanneer je het vaakst vertrekt: histogram per uur.","Anno:": "Jaar:","Arrivo · via · paese": "Aankomst · straat · land","Automazioni": "Automatiseringen","Avg efficienza": "Gem. efficiëntie","Avvia A/C": "Start airco","Avvia carica": "Start laden","Batteria": "Batterij","Batteria FV": "Zonnebatterij","CAPACITÀ STIM. (kWh)": "GESCHATTE CAPACITEIT (kWh)","CO2 evitata vs termica (termica − rete).": "Bespaarde CO2 vs brandstof (brandstof − net).","Carica": "Laden","Caricati": "Geladen","Casa vs Pubblica": "Thuis vs Openbaar","Clacson": "Claxon","Configura → Wallbox → Potenza istantanea": "Instellingen → Wallbox → Huidig vermogen","Consumata": "Verbruikt","Consumo medio kWh/100km": "Gemiddeld verbruik kWh/100km","Costo": "Kosten","Costo totale €": "Totale kosten €","Costo €": "Kosten €","Da installazione": "Sinds installatie","Data": "Datum","Descrizione": "Beschrijving","Distanza km": "Afstand km","Distanza viaggi (km)": "Ritafstand (km)","Dom": "Zo","Durata": "Duur","Durata min": "Duur min","Durata media": "Gemiddelde duur","Eff.": "Eff.","Elettrica": "Elektrisch","Energia caricata kWh": "Geladen energie kWh","Energia totale kWh": "Totale energie kWh","Energia usata kWh": "Verbruikte energie kWh","Extra": "Extra","Fine ricarica": "Einde laden","Freddo = blu, caldo = rosso": "Koud = blauw, warm = rood","Gio": "Do","Il risparmio è la differenza fra quello che avresti speso con l'auto termica e quello che hai speso davvero.": "De besparing is het verschil tussen wat je met een brandstofauto had uitgegeven en wat je daadwerkelijk hebt uitgegeven.","Impostazioni": "Instellingen","Impostazioni → Integrazioni → Renault EV Center → Configura": "Instellingen → Integraties → Renault EV Center → Configureren","Indirizzo": "Adres","Inserisci i": "Voer de","Km": "Km","Km / Giorni": "Km / Dagen","La schedulazione crea/aggiorna un'": "De planning maakt/werkt een","Lampeggia": "Knipperen","Lun": "Ma","Manutenzione": "Onderhoud","Mar": "Di","Media kWh/100km in ogni fascia di temperatura. Passa il mouse sulle barre per i dettagli.": "Gemiddelde kWh/100km per temperatuurbereik. Beweeg de muis over de balken voor details.","Media mensile del consumo: vedi se migliora o peggiora.": "Maandelijks gemiddeld verbruik: zie of het verbetert of verslechtert.","Media per stagione": "Gemiddelde per seizoen","Mer": "Wo","NOMINALE (kWh)": "NOMINAAL (kWh)","Nessun cambio di posizione registrato.": "Geen locatiewijziging geregistreerd.","Nessuna scadenza": "Geen vervaldatum","Non in carica": "Niet aan het laden","Ora": "Tijd","Panoramica": "Overzicht","Partenza · via · paese": "Vertrek · straat · land","Periodo": "Periode","Potenza picco kW": "Piekvermogen kW","Premi ▸": "Druk op ▸","Premе il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).": "Drukt op de knop Start airco op het gekozen tijdstip (modus/temperatuur kunnen niet worden verzonden via Renault-knoppen).","Presa": "Stekker","Prezzo medio di ogni kWh ricaricato.": "Gemiddelde prijs van elke geladen kWh.","Prezzo medio €/kWh": "Gemiddelde prijs €/kWh","Prossima scadenza": "Volgende vervaldatum","Quanto avresti speso a termica vs quanto hai speso con l'EV.": "Wat je aan brandstof had uitgegeven vs wat je met de EV hebt uitgegeven.","Quanto spendi ogni mese in ricariche.": "Hoeveel je elke maand uitgeeft aan opladen.","Rete": "Net","Ricariche": "Laadbeurten","Rinnova +1 anno": "Verleng +1 jaar","Rinnova +6 mesi": "Verleng +6 maanden","Risparmi": "Besparingen","Risparmio": "Besparing","Risparmio = kWh dal FV × (costo rete casa − costo FV).": "Besparing = kWh van zonnepanelen × (netkosten thuis − zonnepaneelkosten).","Rotta": "Route","Sab": "Za","Salute batteria": "Batterijconditie","Scadenze: da": "Vervaldata: vanaf","Sensore preso da": "Sensor van","Sessioni": "Sessies","Settimana:": "Week:","Sono le automazioni create in Home Assistant (Impostazioni → Automazioni). Accendile/spegni da qui, senza YAML.": "Dit zijn de automatiseringen die in Home Assistant zijn aangemaakt (Instellingen → Automatiseringen). Zet ze hier aan/uit, zonder YAML.","Spesa": "Uitgaven","Statistiche": "Statistieken","Temi HA in /themes: renault-blu, giallo, verde, aviation": "HA-thema's in /themes: renault-blu, giallo, verde, aviation","Tempo di guida": "Rijtijd","Termica": "Brandstof","Tipo": "Type","Totale": "Totaal","Totale viaggi": "Totaal aantal ritten","Tutto in": "Alles in","Un punto per viaggio (≥3 km): kWh/100km vs temperatura.": "Eén punt per rit (≥3 km): kWh/100km vs temperatuur.","Una notifica al giorno quando l'auto è": "Eén melding per dag wanneer de auto","Usati": "Verbruikt","Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.": "Handig voor snelladers (DC). Als je de kosten leeg laat, blijft dit 0 €.","Vampire drain: % persa a fermo (batteria spenta).": "Sluipverbruik: % verloren tijdens stilstand (auto uit).","Ven": "Vr","Viaggi": "Ritten","Viaggi totali": "Totaal aantal ritten","Voce": "Onderdeel","WLTP casa madre a 100% vs reale (capacità ÷ media di tutti i viaggi).": "Fabrieksopgave WLTP bij 100% vs werkelijk (capaciteit ÷ gemiddelde van alle ritten).","Zona ricarica": "Laadlocatie","a": "tot","a casa": "thuis","automazione": "automatisering","configurato e ti dice a quanti km cambiarle.": "geconfigureerd en geeft aan bij hoeveel km je ze moet vervangen.","costo/100km": "kosten/100km","costo/km": "kosten/km","da": "van","dalle ricariche a casa": "van thuislaadbeurten","evitata = termica − rete": "bespaard = brandstof − net","gg": "d","in Home Assistant (orario + giorni) che preme il tasto di avvio.": "in Home Assistant (tijd + dagen) bij die op de startknop drukt.","intervallo gomme": "bandeninterval","interventi)": "onderhoudsbeurten)","kWh a bordo": "kWh aan boord","kWh oggi": "kWh vandaag","kWh oggi · ieri": "kWh vandaag · gisteren","kWh) · Mese:": "kWh) · Maand:","kWh/100km medi per zona d'arrivo: dove consumi di più.": "Gemiddelde kWh/100km per aankomstlocatie: waar je het meest verbruikt.","km dal": "km sinds","km dall'attivazione (odometro − km iniziali)": "km sinds activering (kilometerteller − beginkm)","km dell'ultimo cambio": "km van de laatste wissel","modificabile, si salva nel number": "bewerkbaar, wordt opgeslagen in het getal","· termica": "· brandstof","— include i valori dichiarati": "— inclusief opgegeven waarden","— solo dati reali ✅": "— alleen werkelijke gegevens ✅","€ vs elettrica": "€ vs elektrisch","€/anno": "€/jaar","⏹️ FERMA": "⏹️ STOP","▶️ AVVIA": "▶️ START","★ NETTO": "★ NETTO","⛽ Carburante": "⛽ Brandstof","✖ azzera date": "✖ datums wissen","✨ Crea automazioni consigliate": "✨ Aanbevolen automatiseringen maken","➕ Aggiungi intervento": "➕ Onderhoudsbeurt toevoegen","🎚️ Corrente di carica (A)": "🎚️ Laadstroom (A)","🏁 Chiudi viaggio ora": "🏁 Rit nu beëindigen","💚 Differenza": "💚 Verschil","💰 Risparmio netto": "💰 Netto besparing","💾 Applica corrente": "💾 Stroom toepassen","💾 Registra ricarica": "💾 Laadbeurt registreren","💾 Salva": "💾 Opslaan","💾 Salva giorni": "💾 Dagen opslaan","💾 Salva programma clima": "💾 Klimaatschema opslaan","💾 Salva programma ricarica": "💾 Laadschema opslaan","💾 Salva scadenza tagliando": "💾 Vervaldatum onderhoud opslaan","📄 Bollo": "📄 Wegenbelasting","📥 Esporta viaggi CSV": "📥 Ritten exporteren als CSV","🔄 Aggiorna posizione auto": "🔄 Autolocatie bijwerken","🔄 Reset contatori Costi": "🔄 Kostentellers resetten","🔄 Reset contatori Energia": "🔄 Energietellers resetten","🔄 Reset contatori Km": "🔄 Km-tellers resetten","🔧 Tagliandi": "🔧 Onderhoudsbeurten","🔴 Auto termica": "🔴 Brandstofauto","🕘 Ricariche prima": "🕘 Eerdere laadbeurten","🟢 Auto elettrica": "🟢 Elektrische auto","🤖 Automazioni create — attiva/disattiva": "🤖 Aangemaakte automatiseringen — aan/uit","🧭 Range reale vs dichiarato": "🧭 Werkelijk vs opgegeven bereik","Sconosciuto": "Onbekend","attivo": "actief","spento": "uit","Netto": "Netto","Reale · media viaggi": "Werkelijk · ritgemiddelde","Dichiarato · WLTP": "Opgegeven · WLTP","casa madre al 100%": "fabrieksopgave bij 100%","Nessun number corrente wallbox in configurazione": "Geen wallbox-stroomsterkte geconfigureerd","Nessun viaggio per il filtro scelto": "Geen ritten voor het gekozen filter","n. viaggi": "aantal ritten","ora di partenza": "vertrektijd","zona d'arrivo": "aankomstlocatie","giorno": "dag","mese": "maand","Km Percorsi": "Gereden km","Media Consumi": "Gem. verbruik","Primavera": "Lente","Estate": "Zomer","Autunno": "Herfst","Inverno": "Winter","Cambio gomme": "Bandenwissel","Assicurazione": "Verzekering","Tagliando": "Onderhoudsbeurt","Bollo": "Wegenbelasting","Revisione": "Keuring","Gomme": "Banden","Scadenza": "Vervaldatum","giorni": "dagen","Km mancanti": "resterende km","Nessun dato": "Geen gegevens","Nessun intervento": "Geen onderhoudsbeurt","Ricarica": "Laden","Avvia": "Start","Ferma": "Stop",};        // chiave = stringa italiana sorgente di UI
const NL_UI2 = {"Oggi": "Vandaag","Ieri": "Gisteren","Settimana": "Week","Mese": "Maand","Anno": "Jaar","Fuori": "Buiten","Casa": "Thuis","Pubblica": "Openbaar","attesa": "wachten","viaggi": "ritten","AC (lenta)": "AC (langzaam)","DC (fast)": "DC (snel)","i filtri": "de filters","in archivio": "in het archief","Tagliando annuale": "Jaarlijkse onderhoudsbeurt","(consegna)": "(levering)","Nessun dato stagionale": "Geen seizoensgegevens","Nessun viaggio nel periodo scelto (servono viaggi ≥3 km con la temperatura esterna).": "Geen rit in de gekozen periode (ritten ≥3 km met buitentemperatuur vereist).","Tutte": "Alle","Tutto": "Alles","Tutti": "Alle","Auto in movimento": "Auto rijdt","Auto parcheggiata": "Auto geparkeerd","Inattiva": "Inactief","Km oggi": "Km vandaag","Fotovoltaico": "Zonne-energie","Gennaio": "Januari","Febbraio": "Februari","Marzo": "Maart","Aprile": "April","Maggio": "Mei","Giugno": "Juni","Luglio": "Juli","Agosto": "Augustus","Settembre": "September","Ottobre": "Oktober","Novembre": "November","Dicembre": "December","Ricarica a Casa": "Thuisladen","Ricarica Pubblica": "Openbaar laden","Non disponibile": "Niet beschikbaar","In carica (potenza non nota)": "Aan het laden (vermogen onbekend)","Nessun viaggio.": "Geen ritten.","Nessuna ricarica registrata": "Geen laadbeurten geregistreerd","Nessuna sessione": "Geen sessies","Nessun dato storico.": "Geen historische gegevens.","Nessun dato risparmio.": "Geen besparingsgegevens.","Nessun dato per le fasce.": "Geen gegevens voor de tijdvakken.","Nessun dato per il filtro": "Geen gegevens voor het filter","Nessun dato per l'anno scelto": "Geen gegevens voor het gekozen jaar","Nessun intervento registrato": "Geen onderhoud geregistreerd","Dati insufficienti.": "Onvoldoende gegevens.","Grafico non disponibile.": "Grafiek niet beschikbaar.","Mappa non disponibile": "Kaart niet beschikbaar","Posizione non disponibile": "Locatie niet beschikbaar","Nessuna automazione attiva (Renault/Wallbox/Bilanciamento).": "Geen actieve automatiseringen (Renault/Wallbox/Balancering).","Nessuna automazione Renault trovata. Usa \"Crea automazioni consigliate\" in Impostazioni.": "Geen Renault-automatisering gevonden. Gebruik \"Aanbevolen automatiseringen maken\" in Instellingen.","Elimina": "Verwijderen","Modifica": "Bewerken","Fascia di temperatura": "Temperatuurbereik","kWh/100km (media)": "kWh/100km (gemiddelde)","Ricariche FV": "Zonne-laadbeurten","Ricariche Pubbliche": "Openbare laadbeurten","SOH stimato %": "Geschatte SOH %","Potenza istantanea wallbox": "Huidig vermogen wallbox","Mappa il sensore": "Koppel de sensor","in Configura → Wallbox.": "in Instellingen → Wallbox.","Serve la card «apexcharts-card»": "De kaart «apexcharts-card» is vereist","Per vedere questo grafico installa da": "Om deze grafiek te zien, installeer via","poi riavvia Home Assistant e ricarica la pagina.": "herstart daarna Home Assistant en laad de pagina opnieuw.","Attiva il confronto con l'auto termica in": "Schakel de vergelijking met de brandstofauto in via","Configura → Risparmi": "Instellingen → Besparingen","Nessuno storico mensile ancora": "Nog geen maandelijkse geschiedenis","Ricaricati": "Geladen","SOH ufficiale %": "Officiële SOH %","Temperatura esterna (°C)": "Buitentemperatuur (°C)","A/C avviata": "Airco gestart","Avvia carica (auto)": "Start laden (auto)","Viaggio chiuso": "Rit beëindigd","CSV esportato": "CSV geëxporteerd","Aggiornamento auto richiesto": "Autoverversing aangevraagd","Km azzerati": "Km gereset","Energia azzerata": "Energie gereset","Costi azzerati": "Kosten gereset","Rinnovata +6 mesi": "Verlengd +6 maanden","Rinnovata +1 anno": "Verlengd +1 jaar","Ricarica avviata": "Laden gestart","Ricarica fermata": "Laden gestopt","Luci": "Verlichting","Luci lampeggianti": "Knipperende lichten","Giorni avviso salvati": "Waarschuwingsdagen opgeslagen","Stop carica": "Stop laden","Intervento registrato": "Onderhoud geregistreerd","🔔 Notifiche — attiva/disattiva": "🔔 Meldingen — aan/uit","Notifica attivata": "Melding ingeschakeld","Notifica disattivata": "Melding uitgeschakeld","Automazione attivata": "Automatisering ingeschakeld","Automazione disattivata": "Automatisering uitgeschakeld","Avvio ricarica": "Start laden","Batteria bassa": "Batterij bijna leeg","Riepilogo giornaliero": "Dagelijks overzicht","Scadenze": "Vervaldata","Bilanciamento casa": "Load balancing thuis","Bilanciamento solare": "Load balancing zonne-energie","GSE stop": "GSE stop","GSE ripresa": "GSE hervatten","Avvio programmato": "Geplande start","da configurare": "nog te configureren","TOTALE": "TOTAAL","sess": "sess","gg": "dagen","giorni": "dagen","FV": "Zon","Bat": "Bat","Pub": "Opb","⚠️ Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.": "⚠️ Eerder geladen kWh/€ ontbreken: deze waarde is vertekend (eerdere laadbeurten zijn niet meegeteld). Vul Instellingen → Prijzen in.","Nessun dato.": "Geen gegevens.","inviato": "verzonden","Filtro": "Filter","Limite corrente": "Stroomlimiet","Intervento eliminato": "Onderhoud verwijderd","Ricarica eliminata": "Laadbeurt verwijderd","Ricarica separata": "Laadbeurt gesplitst","Ricarica modificata": "Laadbeurt bijgewerkt","Ricarica registrata": "Laadbeurt geregistreerd","Notifica di prova inviata": "Testmelding verzonden","Testi salvati": "Teksten opgeslagen","Zone salvate": "Zones opgeslagen","A/C: 21 °C": "Airco: 21 °C","Configura → Bilanciamento casa": "Instellingen → Load balancing thuis","Configura → Fotovoltaico": "Instellingen → Zonne-energie","Configura → Sperimentazione GSE": "Instellingen → GSE-proef","Configura → Prezzi": "Instellingen → Prijzen","Configura → Comandi": "Instellingen → Opdrachten","Configura → Wallbox": "Instellingen → Wallbox","Batteria solo senza sole": "Batterij alleen zonder zon","Archivio viaggi vuoto": "Ritarchief leeg",};       // chiave = stringa italiana sorgente di UI2
const NL_PHRASES = {"km mancanti": "resterende km","in archivio": "in het archief","i filtri": "de filters","Tagliando annuale": "Jaarlijkse onderhoudsbeurt","attesa": "wachten","viaggi": "ritten","giorni": "dagen","charge history": "laadgeschiedenis","(ridotta)": "(beperkt)","(piena)": "(vol)","Fuori": "buiten",};   // chiave = stringa italiana sorgente di PHRASES
I18N.nl = Object.assign({}, I18N.en, NL_I18N);
for (const k in UI) UI[k].nl = NL_UI[k] || UI[k].en || UI[k].it;
for (const k in UI2) UI2[k].nl = NL_UI2[k] || UI2[k].en || UI2[k].it;
PHRASES.forEach(([s, m]) => { m.nl = NL_PHRASES[s] || m.en || m.it; });

// pressione gomme (solo Zoe): chiavi nuove in un blocco unico per le 7 lingue,
// così non si toccano i dizionari I18N già grandi
const TYRE_I18N = {
  it: {
    h3_pressione_gomme: "🛞 Pressione gomme",
    lbl_avviso_pressione: "Avviso pressione",
    lbl_pressione_minima: "Pressione minima",
    note_pressione_gomme: "Una notifica al giorno quando una gomma scende sotto la soglia.",
    note_gomme_soglia: "In rosso sotto la soglia: la imposti in Impostazioni.",
    lbl_gomma_fl: "Ant. sx", lbl_gomma_fr: "Ant. dx",
    lbl_gomma_rl: "Post. sx", lbl_gomma_rr: "Post. dx",
  },
  en: {
    h3_pressione_gomme: "🛞 Tyre pressure",
    lbl_avviso_pressione: "Tyre pressure warning",
    lbl_pressione_minima: "Minimum pressure",
    note_pressione_gomme: "One notification a day when a tyre drops below the threshold.",
    note_gomme_soglia: "Red below the threshold: set it in Settings.",
    lbl_gomma_fl: "Front left", lbl_gomma_fr: "Front right",
    lbl_gomma_rl: "Rear left", lbl_gomma_rr: "Rear right",
  },
  fr: {
    h3_pressione_gomme: "🛞 Pression des pneus",
    lbl_avviso_pressione: "Alerte pression",
    lbl_pressione_minima: "Pression minimale",
    note_pressione_gomme: "Une notification par jour quand un pneu passe sous le seuil.",
    note_gomme_soglia: "En rouge sous le seuil : réglez-le dans Réglages.",
    lbl_gomma_fl: "Av. gauche", lbl_gomma_fr: "Av. droit",
    lbl_gomma_rl: "Ar. gauche", lbl_gomma_rr: "Ar. droit",
  },
  es: {
    h3_pressione_gomme: "🛞 Presión de neumáticos",
    lbl_avviso_pressione: "Aviso de presión",
    lbl_pressione_minima: "Presión mínima",
    note_pressione_gomme: "Una notificación al día cuando un neumático baja del umbral.",
    note_gomme_soglia: "En rojo bajo el umbral: se ajusta en Ajustes.",
    lbl_gomma_fl: "Del. izq.", lbl_gomma_fr: "Del. dcha.",
    lbl_gomma_rl: "Tras. izq.", lbl_gomma_rr: "Tras. dcha.",
  },
  de: {
    h3_pressione_gomme: "🛞 Reifendruck",
    lbl_avviso_pressione: "Reifendruck-Warnung",
    lbl_pressione_minima: "Minimaler Druck",
    note_pressione_gomme: "Eine Benachrichtigung pro Tag, wenn ein Reifen unter die Schwelle fällt.",
    note_gomme_soglia: "Rot unter der Schwelle: in den Einstellungen anpassbar.",
    lbl_gomma_fl: "Vorne links", lbl_gomma_fr: "Vorne rechts",
    lbl_gomma_rl: "Hinten links", lbl_gomma_rr: "Hinten rechts",
  },
  hr: {
    h3_pressione_gomme: "🛞 Tlak u gumama",
    lbl_avviso_pressione: "Upozorenje na tlak",
    lbl_pressione_minima: "Najmanji tlak",
    note_pressione_gomme: "Jedna obavijest dnevno kad guma padne ispod granice.",
    note_gomme_soglia: "Crveno ispod granice: postavlja se u Postavkama.",
    lbl_gomma_fl: "Prednja lijevo", lbl_gomma_fr: "Prednja desno",
    lbl_gomma_rl: "Stražnja lijevo", lbl_gomma_rr: "Stražnja desno",
  },
  nl: {
    h3_pressione_gomme: "🛞 Bandenspanning",
    lbl_avviso_pressione: "Waarschuwing bandenspanning",
    lbl_pressione_minima: "Minimale spanning",
    note_pressione_gomme: "Eén melding per dag wanneer een band onder de drempel zakt.",
    note_gomme_soglia: "Rood onder de drempel: in te stellen bij Instellingen.",
    lbl_gomma_fl: "Voor links", lbl_gomma_fr: "Voor rechts",
    lbl_gomma_rl: "Achter links", lbl_gomma_rr: "Achter rechts",
  },
};
for (const _lg in TYRE_I18N) Object.assign(I18N[_lg], TYRE_I18N[_lg]);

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
};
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
/** testo non fidato (entità, zone, toponimi OSM, note) dentro innerHTML */
function _esc(v) {
  return String(v === null || v === undefined ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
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
  "ora_completamento_ricarica": "ora_completamento",
  "perdite_ultima_ricarica": "perdite_ricarica",
  "prezzo_carburante": "fuel_price",
  "priorita_batteria_casa": "battery_priority",
  "promemoria_batteria_bassa": "low_soc",
  "promemoria_fine": "low_soc_end",
  "promemoria_inizio": "low_soc_start",
  "prossima_scadenza": "scadenze",
  "ricaricato_fotovoltaico_mese": "fv_mese",
  "soh_ufficiale": "soh_official",
  "sperimentazione_gse": "gse",
  "statistiche_viaggi": "stat_viaggi",
  "tempo_ricarica_stimato": "tempo_ricarica",
  "tipo_ricarica_attuale": "tipo_ricarica",
  "viaggio_top_stop_del_mese": "viaggio_estremo",
  "wallbox_potenza": "wb_potenza",
  "wallbox_tempo_sessione": "wb_tempo_sessione",
};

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
    setTimeout(check, 3000);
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
    this._raf = null;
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
      else if (!this._raf) this._raf = requestAnimationFrame(() => {
        this._raf = null;
        try { if (!PAGES()[this._page] || !this._pages().some(([id]) => id === this._page)) this._page = "p1"; this._update(); this._translateDom(); }
        catch (e) { this._showError(e); }
      });
    } catch (e) { this._showError(e); }
  }

  _showError(e) {
    try {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const msg = (e && e.stack) ? e.stack : String(e);
      this.shadowRoot.innerHTML = `<div style="padding:16px;background:#1a0f12;color:#f87171;font-family:monospace;font-size:12px;white-space:pre-wrap">Renault EV Center — errore:<br>${msg}</div>`;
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
  /** prima ENTITÀ tra i candidati, ignorando lo stato: i `button.` sono sempre "unknown" */
  _cmdEnt(...cands) {
    for (const c of cands) {
      const id = typeof c === "string" ? c : null;
      if (!id) continue;
      const s = this._hass.states[id];
      if (s) return s;
    }
    return null;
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
    return Number(v).toLocaleString(this._locNum(), { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  _i(v) { return v === null || v === undefined || isNaN(v) ? "—" : Math.round(Number(v)).toLocaleString(this._locNum()); }
  _distUnit() { return this._disp().dist === "mi" ? "mi" : "km"; }
  _moneyUnit() { return this._disp().cur === "GBP" ? "£" : "€"; }
  _distV(v) { if (v === null || v === undefined || isNaN(v)) return null; const n = Number(v); return this._disp().dist === "mi" ? n * 0.621371 : n; }
  _moneyV(v) { if (v === null || v === undefined || isNaN(v)) return null; const n = Number(v); return this._disp().cur === "GBP" ? n * this._disp().fx : n; }
  _fmtDist(v, dec = 1) { const n = this._distV(v); return n === null ? "—" : this._fmt(n, dec); }
  _fmtMoney(v, dec = 2) { const n = this._moneyV(v); return n === null ? "—" : this._fmt(n, dec); }
  _effUnit() { return this._disp().dist === "mi" ? "kWh/100mi" : "kWh/100km"; }
  _effV(v) { if (v === null || v === undefined || isNaN(v)) return null; const n = Number(v); return this._disp().dist === "mi" ? n / 0.621371 : n; }
  _fmtEff(v, dec = 1) { const n = this._effV(v); return n === null ? "—" : this._fmt(n, dec); }

  _d(iso) { const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}-${m[2]}-${m[1]}` : (iso || "—"); }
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
    const eid = this._cfg.entryId || "";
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
    // device Renault ufficiale: prima entita VIVA di quel dominio che finisce con
    // _<rest> e NON appartiene a questa integrazione (prefisso gia' scartato)
    if (rest) {
      const mine = (this._pfx() || "").split(".")[1];
      for (const id of Object.keys(st)) {
        if (!id.startsWith(dom + ".") || !id.endsWith(sfx)) continue;
        if (this._regIds && this._regIds.has(id)) continue;
        const base = id.slice(dom.length + 1, -sfx.length);
        if (mine && base === mine) continue;
        if (vivo(id)) return id;
      }
    }
    return cands.find((c) => st[c]) || cands[0];
  }

  /** chiamata servizio con toast di conferma */
  _call(domain, service, data, msg) {
    this._hass.callService(domain, service, data || {});
    this._toast(msg || `✅ ${domain}.${service} inviato`);
  }
  _toast(text) {
    const t = this.shadowRoot.getElementById("toast");
    if (!t) return;
    t.textContent = _trText(text);
    t.classList.add("show");
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ------------------------------------------------------------- campi dati
  /** primo stato (opz. filtrato per dominio) la cui entity_id contiene tutte le parole */
  _findState(domain, ...words) {
    for (const id of Object.keys(this._hass.states)) {
      if (domain && !id.startsWith(domain + ".")) continue;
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
    const ids = Object.keys(st);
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
      return `<div class="row"><span>${_t(lbl, fb)}</span><b style="color:${low ? "var(--bad)" : "inherit"}">${bar === null ? "—" : `${this._fmt(bar, 1)} bar`}</b></div>`;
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
      case "plug": return S._st(S._car("binary_sensor", "plug_status"), S._car("binary_sensor", "plugged_in"), S._sid("stato_della_spina"), `binary_sensor.wallbox_${c}`);
      case "batt_kwh": return S._num(S._sid("batteria_kwh_disponibili"), S._car("sensor", "battery_remaining_capacity"), S._car("sensor", "battery_available_energy"));
      case "km_oggi": {
        // priorità all'ODOMETRO (delta km giornaliero): è il dato reale dell'auto.
        // I km dei viaggi possono essere meno (trip non ancora chiusi).
        const odo = S._num(S._sid("km_giornalieri"), "sensor.km_giornalieri", "sensor.megane_km_giornalieri");
        if (odo !== null && odo > 0) return odo;
        const rows = S._list(S._sid("percorrenza"));
        const r = rows.find((x) => S._slug(String(x.nome ?? "")) === "oggi");
        const v = r ? (parseFloat(r.km) || 0) : null;
        if (v !== null && v > 0) return v;
        return S._num(S._sid("km_oggi_trip"));
      }
      case "kwh_oggi_k": {
        const rows = S._list(S._sid("percorrenza"));
        const r = rows.find((x) => S._slug(String(x.nome ?? "")) === "oggi");
        const v = r ? (parseFloat(r.usati) || 0) : null;
        if (v !== null && v > 0) return v;
        const m = S._num(S._sid("battery_energy_daily_discharge"), "sensor.megane_battery_energy_daily_discharge", S._sid("kwh_usati_giorno"), S._sid("kwh_oggi"));
        if (m !== null && Math.abs(m) > 0.05) return Math.abs(m);
        const pct = r ? (parseFloat(r.pct) || 0) : 0;
        if (pct > 0) return Math.round(pct / 100 * (parseFloat(S._cfg.capacity) || 60) * 100) / 100;
        return m === null ? null : Math.abs(m);
      }
      case "km_per_kwh": {
        const k = S._num(S._sid("km_per_kwh"), "sensor.megane_km_per_kwh");
        if (k !== null && k > 0) return k;
        const e = S._field("kwh_100");
        return (typeof e === "number" && e > 0) ? 100 / e : null;
      }
      case "kwh_100": {
        const e = S._num(S._sid("kwh_per_100km"), S._sid("kwh_per_100_km"), "sensor.megane_kwh_per_100_km");
        if (e !== null && e > 0) return e;
        const b = S._num("sensor.megane_batteria_per_100_km");
        return (b === null || b <= 0) ? e : b * (parseFloat(S._cfg.capacity) || 60) / 100;
      }
      case "kwh_tot": return S._num(S._sid("kwh_totali_consumati"), "sensor.megane_kwh_totali");
      case "stat_km_tot": { const s = S._st(S._sid("statistiche_viaggi")); return s ? S._attrAny(s, ["km_totali"]) : null; }
      case "stat_n_trip": { const s = S._st(S._sid("statistiche_viaggi")); return s ? S._attrAny(s, ["totale_viaggi", "n_trip"]) : null; }
      case "stat_eff": { const s = S._st(S._sid("statistiche_viaggi")); return s ? S._attrAny(s, ["efficienza_media", "kwh_per_100km"]) : null; }
      case "costo_km": return S._num(S._sid("costo_per_km"), "sensor.costo_per_km_megane");
      case "costo_100": {
        const c100 = S._num(S._sid("costo_per_100_km"), "sensor.costo_per_100_km_megane");
        if (c100 !== null && c100 > 0) return c100;
        const k = S._field("costo_km");
        return (typeof k === "number" && k > 0) ? k * 100 : c100;
      }
      case "risp_netto_tot": {
        const s = S._sensorByPrefix("risparmio_totale_vs");
        const a = s && s.attributes ? s.attributes : null;
        const di = a && a.da_installazione;
        if (a && a.install_odometer === 0 && di && typeof di.differenza === "number") return di.differenza;
        const vs = [S._field("risp_tot"), S._field("risp_tagliandi"), S._field("risp_bollo")].filter((v) => typeof v === "number");
        return vs.length ? vs.reduce((a, v) => a + v, 0) : null;
      }
      case "ricarica_oggi_pct": return S._num(S._sid("batteria_caricata_oggi"), S._sid("battery_perc_giorno_charge"), "sensor.megane_battery_perc_giorno_charge");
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
        return s.state === "on" ? "🚗 Auto in movimento" : "🅿️ Auto parcheggiata";
      }
      // Ultima ricarica / ricariche
      case "media_ult": {
        const r = S._list(S._sid("lista_ricariche"))[0];
        const v = r ? (r.potenza_media_kw ?? r.media_kw ?? r.potenza_media ?? r.power ?? null) : null;
        const n = S._num(S._sid("potenza_media_ultima_ricarica"), S._sid("media_kW"), S._sid("potenza_media_kw"));
        const wp = S._field("wb_potenza");
        return v ?? n ?? (typeof wp === "number" && wp > 0 ? wp : null);
      }
      case "ultima": return S._st(S._sid("ultima_ricarica"));
      case "ultima_data": {
        const rs = S._list(S._sid("lista_ricariche"));
        const r = rs[0];
        if (r) return `${this._d(r.data ?? r.giorno)}${r.ora_inizio ? " · " + r.ora_inizio : ""}`;
        const s = S._st(S._sid("ultima_data_ricarica"), "sensor.ultima_data_ricarica_megane", "sensor.ultima_ricarica");
        return s ? S._txt(s) : null;
      }
      case "batt_ult_pct": {
        const r = S._list(S._sid("lista_ricariche"))[0];
        const a = r ? (r.soc_start ?? r.soc_inizio ?? r.inizio ?? r.start ?? null) : null;
        const b = r ? (r.soc_end ?? r.soc_fine ?? r.fine ?? r.end ?? null) : null;
        if (a !== null && b !== null) return `${Math.round(a)}% → ${Math.round(b)}%`;
        const start = S._num(S._sid("soc_inizio_carica"), "sensor.megane_soc_inizio_carica");
        const delta = S._num(S._sid("ultima_ricarica_delta_batteria"), "sensor.ultima_ricarica_delta_batteria");
        return (start === null || delta === null) ? null : `${Math.round(start)}% → ${Math.round(Math.min(100, start + Math.abs(delta)))}%`;
      }
      case "kwh_oggi_wb": return S._num("sensor.megane_battery_energy_daily_charge", S._sid("battery_energy_daily_charge"), S._sid("energia_caricata_giornaliera"), S._sid("wb_energy_oggi"), S._sid("ricariche_oggi"));
      case "kwh_sett_wb": return S._num(S._sid("energia_caricata_settimanale"), S._sid("wb_energy_settimana"), S._sid("ricariche_settimana"), "sensor.megane_battery_energy_weekly_charge");
      case "kwh_mese_wb": return S._num(S._sid("energia_caricata_mensile"), S._sid("wb_energy_mese"), S._sid("ricariche_mese"), "sensor.megane_battery_energy_monthly_charge");
      case "kwh_anno_wb": return S._num(S._sid("energia_caricata_annuale"), S._sid("wb_energy_anno"), S._sid("ricariche_anno"), "sensor.megane_battery_energy_yearly_charge");
      case "costo_oggi": return S._num(S._sid("costo_ricarica_giornaliero"), S._sid("costo_ricarica_oggi"), "sensor.costo_ricarica_oggi");
      case "costo_sett": return S._num(S._sid("costo_ricarica_settimanale"), S._sid("costo_ricarica_settimana"), "sensor.costo_ricarica_settimana");
      case "costo_mese": return S._num(S._sid("costo_ricarica_mensile"), S._sid("costo_ricarica_mese"), "sensor.costo_ricarica_mese");
      case "costo_anno": return S._num(S._sid("costo_ricarica_annuale"), S._sid("costo_ricarica_anno"), "sensor.costo_ricarica_anno");
      case "lista_ric": return S._list(S._sid("lista_ricariche"));
      case "wb_potenza": return S._kwS(S._st(S._sid("wallbox_potenza")));
      case "tipo_ric": return S._st(S._sid("tipo_ricarica_attuale"), "sensor.megane_charger_type", "sensor.megane_charging_mode");
      case "tempo_ric": return S._st(S._sid("tempo_ricarica_stimato"), S._car("sensor", "remaining_charge_time"));
      case "ora_compl": return S._st(S._sid("ora_completamento_ricarica"), "sensor.ora_completamento_ricarica", S._car("sensor", "remaining_charge_time"));
      case "costo_corr": return S._num(S._sid("costo_ricarica_corrente_stimato"), "sensor.costo_ricarica_corrente_stimato");
      // Statistiche
      case "stats": return S._st(S._sid("statistiche_viaggi"));
      case "percorrenza": return S._st(S._sid("percorrenza"));
      case "storico": return S._list(S._sid("storico_giornaliero"));
      case "energia_casa": return S._num(S._sid("energia_caricata_casa_totale"), "sensor.megane_battery_energy_total_charge");
      case "fv_tot": return S._num(S._sid("energia_caricata_fotovoltaico_totale"), "sensor.energia_caricata_fotovoltaico_totale");
      case "fv_mese": return S._num(S._sid("ricaricato_fotovoltaico_mese"), "sensor.energia_caricata_fotovoltaico_mensile");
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
        const soh = S._num(S._nid("soh_ufficiale"), S._sid("soh_stimato"), "sensor.megane_soh_stimato");
        return (n !== null && soh !== null && soh > 0) ? Math.round(n * soh / 100 * 10) / 10 : null;
      }
      case "soh_off": return S._num(S._nid("soh_ufficiale"), "sensor.megane_soh_ufficiale");
      case "soh_est": return S._num(S._sid("soh_stimato"), "sensor.megane_soh_stimato");
      case "kwh_1pct": return S._num(S._sid("kwh_per_1_batteria"), S._sid("kwh_per_1pct"), "sensor.megane_kwh_per_1");
      case "eff_ric": return S._num(S._sid("efficienza_ricarica"), "sensor.megane_efficienza");
      case "perdite": return S._st(S._sid("perdite_ultima_ricarica"));
      case "batt_ult": return S._num(S._sid("energia_batteria_ultima_ricarica"), S._sid("energia_teorica_sessione"), "sensor.megane_energia_teorica_sessione");
      // costo della ULTIMA ricarica (record), non quello stimato della carica in corso:
      // a carica finita costo_stimato = needed_kwh * prezzo = 0 e il box mostrava 0 €
      case "costo_ult": {
        const s = S._st(S._sid("ultima_ricarica"));
        const v = s ? S._attrAny(s, ["costo"]) : null;
        const n = v === null || v === undefined ? NaN : parseFloat(v);
        if (!isNaN(n)) return n;
        return S._num(S._sid("costo_ricarica_corrente_stimato"), "sensor.costo_ricarica_corrente_stimato");
      }
      case "rete_ult": { const s = S._st(S._sid("energia_batteria_ultima_ricarica")); const v = s ? S._attrAny(s, ["dalla_rete_kwh"]) : null; return v === null ? S._num(S._sid("ultima_ricarica")) : parseFloat(v); }
      case "dispersa_ult": { const s = S._st(S._sid("energia_batteria_ultima_ricarica")); const v = s ? S._attrAny(s, ["dispersa_kwh"]) : null; return v === null ? null : parseFloat(v); }
      // Manutenzione
      case "tagliandi": return S._st(S._sid("tagliandi"));
      case "assic": return S._st(S._sid("assicurazione"));
      case "scadenze": return S._st(S._sid("prossima_scadenza"));
      case "teo_tagliandi": { const km = S._num(S._sid("chilometraggio"), S._ov("odometer"), S._car("sensor", "odometer")); const st = S._st(S._sid("tagliandi")); const iv = st ? (S._attrAny(st, ["intervallo_km"]) || 15000) : 15000; return km === null ? null : Math.floor(km / iv) * 450; }
      case "risp_tagliandi": { const v0 = S._rispNum("tagliandi"); if (v0 !== null) return v0; const km = S._num(S._sid("chilometraggio"), S._ov("odometer"), S._car("sensor", "odometer")); const iv = S._num(S._sid("tagliandi")) === null ? null : (S._attrAny(S._st(S._sid("tagliandi")), ["intervallo_km"]) || 15000); const sp = S._num(S._sid("tagliandi")); return (km === null || iv === null || sp === null || iv <= 0) ? null : Math.floor(km / iv) * 450 - sp; }
      case "risp_bollo": { const v = S._rispNum("bollo"); return v !== null ? v : (S._ov("bollo_termico") ? S._num(S._ov("bollo_termico")) : null); }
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
        // % consumata oggi = SoC reale della batteria (delta %). È il consumo effettivo:
        // il calcolo dai kWh dei viaggi sbaglia sui tragitti corti.
        const v = S._num(S._sid("batteria_scaricata_oggi"), S._sid("battery_perc_giorno_discharge"), "sensor.megane_battery_perc_giorno_discharge");
        if (v !== null && Math.abs(v) > 0) return Math.round(Math.abs(v) * 10) / 10;
        const rows = S._list(S._sid("percorrenza"));
        const r = rows.find((x) => S._slug(String(x.nome ?? "")) === "oggi");
        const p = r ? (parseFloat(r.pct) || 0) : 0;
        if (p > 0) return Math.round(p * 10) / 10;
        const kwh = S._field("kwh_oggi_k");
        const cap = S._num(S._nid("capacita_batteria")) || parseFloat(S._cfg.capacity) || 60;
        if (typeof kwh === "number" && kwh > 0 && cap > 0) return Math.round(kwh / cap * 1000) / 10;
        return null;
      }
      case "perc_100km": {
        const v = S._num(S._sid("batteria_per_100km"), "sensor.megane_batteria_per_100_km");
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
        const _n = (_pg && _pg.attributes && _pg.attributes.notify_service) || "";
        return _n || S._cfg.notify || _ui("da configurare");
      }
      // Impostazioni (entità di configurazione)
      case "n_price_home": return S._nid("costo_energia_casa");
      case "n_price_public": return S._nid("costo_colonnina");
      case "n_price_solar": return S._nid("costo_fotovoltaico");
      case "n_capacity": return S._nid("capacita_batteria");
      case "n_target": return S._nid("obiettivo_ricarica");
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
      case "t_sum": return S._tid("notify_summary_time");
      case "t_dead": return S._tid("notify_scadenze_time");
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
    // decimali con la virgola (it-IT); interi senza separatore migliaia
    if (s !== "" && !isNaN(n) && Number.isFinite(n)) {
      return Number.isInteger(n) ? s : String(n).replace(".", ",");
    }
    return s;
  }
  _f(k) { return this._txt(this._field(k)); }
  /** primo entity_id live per un campo KPI cliccabile */
  _ent(k) {
    const S = this;
    const cands = {
      charging: [S._car("binary_sensor", "in_carica"), S._sid("in_carica")],
      plug: [S._car("binary_sensor", "spina"), S._sid("stato_della_spina")],
      loc: [S._car("device_tracker", "posizione"), S._sid("posizione")],
      ora_compl: [S._sid("ora_completamento_ricarica"), S._car("sensor", "remaining_charge_time")],
      batt: [S._ov("battery"), S._car("sensor", "batteria"), S._car("sensor", "battery_level"), S._sid("batteria")],
      range: [S._ov("range"), S._car("sensor", "range_electric"), S._sid("autonomia_della_batteria")],
      odo: [S._ov("odometer"), S._car("sensor", "odometer"), S._sid("chilometraggio")],
      batt_kwh: [S._sid("batteria_kwh_disponibili"), S._car("sensor", "battery_remaining_capacity"), S._car("sensor", "battery_available_energy")],
      km_oggi: [S._sid("km_giornalieri"), "sensor.km_giornalieri"],
      kwh_oggi_k: [S._sid("battery_energy_daily_discharge"), "sensor.megane_battery_energy_daily_discharge", S._sid("energia_batteria_giornaliero"), S._sid("batteria_scaricata_oggi")],
      drain: [S._sid("battery_perc_giorno_discharge"), "sensor.megane_battery_perc_giorno_discharge", S._sid("batteria_scaricata_oggi")],
      km_per_kwh: [S._sid("km_per_kwh"), "sensor.megane_km_per_kwh"],
      kwh_100: [S._sid("kwh_per_100km"), "sensor.megane_kwh_per_100_km"],
      perc_100km: [S._sid("batteria_per_100km"), "sensor.megane_batteria_per_100_km"],
      costo_km: [S._sid("costo_per_km"), "sensor.costo_per_km_megane"],
      costo_100: [S._sid("costo_per_100_km"), "sensor.costo_per_100_km_megane"],
      kwh_tot: [S._sid("kwh_totali_consumati"), "sensor.megane_kwh_totali"],
      wb_potenza: [S._sid("wallbox_potenza"), "sensor.wallbox_instant_power", S._car("sensor", "battery_charger_power")],
      temp_est: [S._sid("temperatura_esterna"), S._sid("temp_esterna")],
      media_ult: [S._sid("potenza_media_ultima_ricarica")],
      eff_ric: [S._sid("efficienza_ricarica"), "sensor.megane_efficienza"],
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
  /** plug: binary_sensor on|off oppure sensor testuale (plugged/unplugged, collegata/scollegata) */
  _plugOn() {
    const s = this._field("plug");
    if (!s) return false;
    const v = this._slug(s.state);
    return s.state === "on" || (/(plug|connect|collegat|conness|inserit)/.test(v) && !/(unplug|disconn|scollegat|non_)/.test(v));
  }
  /** carica: binary_sensor on|off oppure sensor testuale (charging/not_charging, in_carica/non_in_carica) */
  _chargeOn() {
    const s = this._field("charging");
    if (!s) return false;
    const v = this._slug(s.state);
    return s.state === "on" || (/(charg|carica)/.test(v) && !/(not|no_|non_|end|finit|terminat|stop)/.test(v));
  }
  /** zona dell'auto: tracker configurato o dell'integrazione (in_zones o state) */
  _zoneName() {
    for (const id of [
      this._ov("location"),
      `device_tracker.${this._slug(this._cfg.name)}_posizione`,
      this._car("device_tracker", "location"),
      this._car("device_tracker", ""),
    ]) {
      const s = id ? this._hass.states[id] : null;
      if (!s || s.state === "unavailable" || s.state === "unknown") continue;
      const z = Array.isArray(s.attributes.in_zones) ? s.attributes.in_zones[0] : null;
      if (z) return this._zn(String(z).replace(/^zone\./, ""));
      if (s.state !== "not_home") return this._zn(s.state);
    }
    const z = this._st(this._sid("zona"), this._sid("zona_attuale"), "sensor.megane_zona_attuale");
    return z ? this._txt(z) : null;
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
    this._kmChart = null;
    this._mapCard = null;
    this._mapPos = null;
    this._mapTs = 0;
    this._mapTry = 0;
    if (this._mapT) clearTimeout(this._mapT);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const c = this._cfg;
    this.shadowRoot.innerHTML = `
    <style>${REC_CSS}</style>
    <div class="app" data-theme="${this._theme}" data-mode="${this._mode}">
      <div class="sidebar">
        <div class="logo">
          <svg class="ph" viewBox="-70 -70 140 140" aria-hidden="true"><path d="M0,-62 L40,0 L0,62 L-40,0 Z" fill="none" stroke="currentColor" stroke-width="10" stroke-linejoin="miter"/><path d="M0,-34 L21,0 L0,34 L-21,0 Z" fill="#FFCB00"/></svg>
          <div><b>Renault EV<br>Center</b><span class="ver">v${REC_VER}</span><small>${c.name} · live</small></div>
        </div>
        <div class="nav" id="nav">
          ${this._navItems().map(([id, em, label]) => `<button data-p="${id}" class="${id === this._page ? "active" : ""}"><span class="em">${em}</span> ${_t("nav_" + id, label)}</button>`).join("")}
        </div>
        <div class="modes">
          <button data-mode="dark" class="${this._mode === "light" ? "" : "on"}">🌙 ${_t("mode_dark", "Scuro")}</button>
          <button data-mode="light" class="${this._mode === "light" ? "on" : ""}">☀️ ${_t("mode_light", "Chiaro")}</button>
        </div>
      </div>
      <div class="mobilenav" id="mnav">
        ${this._navItems().map(([id, em, label]) => `<button data-p="${id}" class="${id === this._page ? "active" : ""}"><span class="em">${em}</span> ${_t("nav_" + id, label)}</button>`).join("")}
      </div>
      <div class="main">${this._pages().map(([id, html]) => `<section id="${id}" class="page ${id === this._page ? "active" : ""}">${html}</section>`).join("")}
      </div>
    </div>
    <div id="toast"></div>`;
    // nav + temi
    const gotoHandler = (ev) => {
      const b = ev.target.closest("button[data-p]");
      if (!b) return;
      this._goto(b.dataset.p);
    };
    this.shadowRoot.getElementById("nav").addEventListener("click", gotoHandler);
    this.shadowRoot.getElementById("mnav").addEventListener("click", gotoHandler);
    this.shadowRoot.querySelectorAll("[data-palette]").forEach((b) => {
      b.addEventListener("click", () => this._theme_(b.dataset.palette));
    });
    this.shadowRoot.querySelectorAll(".modes [data-mode]").forEach((b) => {
      b.addEventListener("click", () => this._mode_(b.dataset.mode));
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
    this.shadowRoot.addEventListener("click", (ev) => {
      const del = ev.target && ev.target.closest ? ev.target.closest("[data-mdel]") : null;
      if (del) {
        this._call("renault_ev_center", "delete_maintenance",
          { maintenance_id: parseInt(del.dataset.mdel, 10) }, "🗑 Intervento eliminato");
        return;
      }
      const cdel = ev.target && ev.target.closest ? ev.target.closest("[data-cdel]") : null;
      if (cdel) {
        if (window.confirm(_t("confirm_del_charge", "Eliminare questa ricarica?"))) {
          this._call("renault_ev_center", "delete_charge",
            { charge_id: parseInt(cdel.dataset.cdel, 10) }, _t("toast_charge_deleted", "🗑 Ricarica eliminata"));
        }
        return;
      }
      const cedit = ev.target && ev.target.closest ? ev.target.closest("[data-cedit]") : null;
      if (cedit) { this._editCharge(parseInt(cedit.dataset.cedit, 10)); return; }
      const csplit = ev.target && ev.target.closest ? ev.target.closest("[data-csplit]") : null;
      if (csplit) {
        this._call("renault_ev_center", "split_charge",
          { charge_id: parseInt(csplit.dataset.csplit, 10) }, _t("toast_charge_split", "✂️ Ricarica separata"));
        return;
      }
      const rday = ev.target && ev.target.closest ? ev.target.closest("[data-rday]") : null;
      if (rday) {
        const k = rday.dataset.rday;
        this._ricDay = this._ricDay === k ? null : k;
        localStorage.setItem("rec_ric_day", this._ricDay || "");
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
        localStorage.setItem("rec_ric_day", this._ricDay || "");
        this._tableRicariche(this.shadowRoot); this._calRic(this.shadowRoot);
        return;
      }
      const target = ev.target && ev.target.closest ? ev.target.closest("[data-more], [data-f]") : null;
      if (!target) return;
      const key = target.dataset.more || target.dataset.f;
      const eid = this._ent(key);
      if (eid) this._moreInfo(eid);
    });
    // input number: risolvi entità dal mapping PRIMA di attaccare i listener
    this.shadowRoot.querySelectorAll("input[data-n]").forEach((inp) => { if (!inp.dataset.ent) inp.dataset.ent = this._field(inp.dataset.n); });
    this.shadowRoot.querySelectorAll("input[data-ent]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const v = parseFloat(inp.value.replace(",", "."));
        if (isNaN(v)) return;
        const eid = inp.dataset.ent || this._field(inp.dataset.n);
        if (!eid || typeof eid !== "string") return;
        this._call("number", "set_value", { entity_id: eid, value: v });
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
        this._call("homeassistant", inp.checked ? "turn_on" : "turn_off", { entity_id: eid });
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
        this._call("time", "set_value", { entity_id: eid, time: `${hh}:${mm}:00` });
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
    // input locali (localStorage): prezzo diesel, consumo equivalente, notify, preavviso
    this.shadowRoot.querySelectorAll("input[data-ls]").forEach((inp) => {
      let saved = localStorage.getItem(inp.dataset.ls);
      // notify: se non impostato localmente, prefill dall'integrazione (config wizard/opzioni)
      if ((saved === null || saved === "") && inp.dataset.ls === "rec_notify") {
        const _pg = this._sensorByPrefix("programmazione");
        saved = (_pg && _pg.attributes && _pg.attributes.notify_service) || "";
      }
      if (saved !== null && saved !== "") inp.value = saved;
      inp.addEventListener("change", () => { localStorage.setItem(inp.dataset.ls, inp.value); this._update(); });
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
    // notify salvato localmente → config runtime se non impostato in YAML
    if (!this._cfg.notify) { const nn = localStorage.getItem("rec_notify"); if (nn) this._cfg.notify = nn; }
    this._update();
    this._theme_(this._theme);
  }
  _goto(p) {
    this._page = p;
    this._editCid = null;
    localStorage.setItem("rec_panel_page", p);
    this.shadowRoot.querySelectorAll(".nav button, .mobilenav button").forEach((b) => b.classList.toggle("active", b.dataset.p === p));
    this.shadowRoot.querySelectorAll(".page").forEach((s) => s.classList.toggle("active", s.id === p));
    // la mappa è WebGL: la creo quando la pagina diventa visibile. NON la distruggo
    // uscendo (la 1.0.51.9 lo faceva): al rientro la mappa ripartiva da zero, con tile
    // e contesto da ricaricare, e sembrava lenta / "non caricava". Il riciclo dei
    // contesti WebGL inutilizzati lo fa il browser.
    const box = this.shadowRoot.querySelector("#evmap");
    if (box && box.clientHeight && !this._mapCard) this._drawMap();
  }
  _mode_(m) {
    this._mode = m;
    localStorage.setItem("rec_panel_mode", m);
    this.shadowRoot.querySelector(".app").dataset.mode = m;
    this.shadowRoot.querySelectorAll(".modes [data-mode]").forEach((b) => b.classList.toggle("on", b.dataset.mode === m));
  }
  _theme_(t) {
    this._theme = t;
    localStorage.setItem("rec_panel_theme", t);
    this.shadowRoot.querySelector(".app").dataset.theme = t;
    this.shadowRoot.querySelectorAll("[data-palette]").forEach((b) => b.classList.toggle("active", b.dataset.palette === t));
  }
  _dur(v, unit) {
    if (v === null || v === undefined || isNaN(v)) return "—";
    let sec = Number(v);
    const u = String(unit || "s").toLowerCase();
    if (u === "h" || u.includes("hour") || u.includes("ora")) sec = v * 3600;
    else if (u.includes("min")) sec = v * 60;
    const s = Math.max(0, Math.round(sec));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    return (h > 0 ? h + "h " : "") + (m > 0 || h > 0 ? m + "m " : "") + ss + "s";
  }
  /** Wallbox: valori live + slider A + bilanciamento (entità da config, fallback Lektrico) */
  _drawWallbox(root) {
    if (!root.getElementById("p11")) return;
    const S = this;
    const set = (k, v) => root.querySelectorAll(`[data-wb="${k}"]`).forEach((el) => { el.textContent = v; });
    const stMap = { available: _t("st_available", "Pronta"), charging: _t("st_charging", "In carica"), preparing: _t("st_preparing", "Preparazione"),
      suspended: _t("st_suspended", "Pausa"), finishing: _t("st_finishing", "Completamento"), faulted: _t("st_faulted", "Errore"), idle: _t("st_idle", "Inattiva"),
      connected: _t("st_connected", "Connesso"), disconnected: _t("st_disconnected", "Disconnesso"), completed: _t("st_completed", "Completa"),
      error: _t("st_error", "Errore"), need_auth: _t("st_need_auth", "Connesso, attesa"), paused: _t("st_paused", "Pausa"), locked: _t("st_locked", "Bloccata") };

    // sperimentazione GSE: fascia e limite di potenza attuale
    const _pg = S._sensorByPrefix("programmazione");
    const _gse = (_pg && _pg.attributes) ? _pg.attributes.gse : null;
    if (_gse) {
      set("gse_fascia", _gse.fascia + (_gse.domenica ? " · Dom 24h" : ""));
      set("gse_now", _gse.attivo
        ? `${S._fmt(_gse.kw_adesso === undefined ? 0 : _gse.kw_adesso, 1)} kW ${_gse.in_fascia ? "(piena)" : "(ridotta)"}`
        : "non attiva");
    }
    const _gseCard = this.shadowRoot.querySelector("#gse-card");
    if (_gseCard) _gseCard.style.display = (_gse && _gse.abilitato !== false) ? "" : "none";

    const stateEnt = S._st(S._ov("wallbox_state"), "sensor.wallbox_charger_state");
    set("state", stateEnt ? (stMap[stateEnt.state] || stateEnt.state) : "—");

    const power = S._kwS(S._st(S._ov("wallbox_power"), S._sid("wallbox_potenza"), "sensor.wallbox_instant_power"));
    set("power", power === null ? "—" : S._fmt(power) + " kW");
    const curEnt = S._st(S._ov("wallbox_current")) || S._findState("sensor", "wallbox", "current")
      || S._findState("sensor", "wallbox", "amp") || S._findState("sensor", "current");
    const cur = curEnt ? parseFloat(String(curEnt.state).replace(",", ".")) : null;
    set("current", (cur === null || isNaN(cur)) ? "-" : S._fmt(cur, 1) + " A");
    const voltEnt = S._st(S._ov("wallbox_voltage")) || S._findState("sensor", "wallbox", "volt")
      || S._findState("sensor", "wallbox", "tension") || S._findState("sensor", "voltage")
      || S._findState("sensor", "tensione");
    const volt = voltEnt ? parseFloat(String(voltEnt.state).replace(",", ".")) : null;
    set("voltage", (volt === null || isNaN(volt)) ? "—" : S._fmt(volt, 0) + " V");
    const tempEnt = S._st(S._ov("wallbox_temperature"))
      || S._findState("sensor", "wallbox", "temperature")
      || S._findState("sensor", "wallbox", "temp");
    const temp = tempEnt ? parseFloat(String(tempEnt.state).replace(",", ".")) : null;
    set("temp", (temp === null || isNaN(temp)) ? "—" : S._fmt(temp, 1) + " °C");
    const limEnt = S._st("sensor.wallbox_limit_reason") || S._findState("sensor", "wallbox", "limit");
    set("limit", limEnt ? limEnt.state : "—");

    const skwh = S._kwhE(S._ov("wallbox_session_energy"), "sensor.wallbox_session_energy");
    const stEnt = S._st(S._ov("wallbox_session_time"), S._sid("wallbox_tempo_sessione"), "sensor.wallbox_charging_time");
    const stime = S._num(S._ov("wallbox_session_time"), S._sid("wallbox_tempo_sessione"), "sensor.wallbox_charging_time");
    // la sessione conta SOLO se QUESTA auto è collegata/in carica: la stessa wallbox può caricare altre auto
    const autoColl = S._chargeOn() || S._plugOn();
    set("session_kwh", !autoColl ? "—" : (skwh === null ? "—" : S._fmt(skwh, 2) + " kWh"));
    set("session_time", !autoColl ? "—" : (stime === null ? "—" : S._dur(stime, stEnt ? stEnt.attributes.unit_of_measurement : "s")));
    const _wkw = S._field("wb_potenza");
    set("session_w", (!autoColl || _wkw === null || _wkw === undefined) ? "—" : Math.round(_wkw * 1000) + " W");
    const tot = S._kwhE(S._ov("wallbox_total_energy"), "sensor.wallbox_total_charged_energy");
    set("total_kwh", tot === null ? "—" : S._fmt(tot, 1) + " kWh");

    // slider ampere (number di config, fallback Lektrico)
    const eid = S._ov("wallbox_max_current") || "number.wallbox_user_limit";
    const sNum = S._hass.states[eid];
    const sl = root.getElementById("wb_amp");
    const live = root.getElementById("wb_amp_live");
    if (sl && sNum) {
      const a = sNum.attributes || {};
      if (a.min !== undefined) sl.min = a.min;
      if (a.max !== undefined) sl.max = a.max;
      if (a.step !== undefined) sl.step = a.step;
      const amps = parseFloat(sNum.state);
      if (!isNaN(amps)) {
        if (sl.getRootNode().activeElement !== sl) sl.value = amps;   // non rubare il cursore
        if (live) live.textContent = `${S._fmt(amps, 0)} A`;
      }
      root.getElementById("wb_amp_val").textContent = `${S._fmt(parseFloat(sNum.state), 0)} A (min ${a.min ?? "?"} · max ${a.max ?? "?"} A)`;
    } else if (sl) {
      root.getElementById("wb_amp_val").textContent = "Nessun number corrente wallbox in configurazione";
      if (live) live.textContent = "—";
    }

    // bilanciamento solare (switch integrazione + ultimo stato dal sensore potenza)
    const ps = S._st(S._sid("wallbox_potenza"));
    const bAttr = (k) => { const v = ps ? S._attrAny(ps, [k]) : null; return v === null || v === undefined ? "—" : v; };
    set("bal_surplus", bAttr("surplus_w"));
    set("bal_grid", bAttr("rete_w"));
    set("bal_amps", bAttr("ampere_impostati"));
    set("bal_ts", bAttr("bilanciamento_ultimo_aggiustamento"));

    // bilanciamento casa (switch integrazione + config dal sensore Programmazione)
    const pgHome = (_pg && _pg.attributes && _pg.attributes.home) ? _pg.attributes.home : {};
    const homeEnt = pgHome.sensor ? S._hass.states[pgHome.sensor] : null;
    let hw = homeEnt ? parseFloat(String(homeEnt.state).replace(",", ".")) : null;
    if (hw !== null && !isNaN(hw) && /kw/i.test(String(homeEnt.attributes.unit_of_measurement || ""))) hw *= 1000;
    set("home_w", (hw === null || isNaN(hw)) ? "—" : S._fmt(hw, 0));
    set("home_hi", pgHome.meter_kw ? S._fmt(Number(pgHome.meter_kw) * 1000, 0) : "—");
    set("home_amps", sNum ? S._fmt(parseFloat(sNum.state), 0) : "—");
    const homeSw = S._hass.states[S._swid("bilanciamento_casa")];
    set("home_state", homeSw ? (homeSw.state === "on" ? "attivo" : "spento") : "—");
  }
  /** Elenco delle automazioni attive (Renault / Wallbox / Bilanciamento). */
  /** Timeline della posizione: cambi di zona registrati dal coordinator (stile cronologia HA). */
  _drawPosHistory(root) {
    const host = root.querySelector('[data-c="pos-history"]');
    if (!host) return;
    const s = this._st(this._sid("viaggi_recenti"));
    const hist = (s && Array.isArray(s.attributes.pos_history)) ? s.attributes.pos_history : [];
    if (!hist.length) {
      host.innerHTML = `<div style="color:var(--muted);font-size:12px">${_ui("Nessun cambio di posizione registrato.")}</div>`;
      return;
    }
    const byDay = {};
    for (let i = hist.length - 1; i >= 0; i--) {
      const h = hist[i];
      const day = String(h.ts || "").slice(0, 10);
      const t = String(h.ts || "").slice(11, 19);
      (byDay[day] = byDay[day] || []).push({ t: t, loc: h.loc || "—" });
    }
    let html = "";
    for (const day of Object.keys(byDay).reverse()) {
      html += `<div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin:10px 0 6px">${this._d(day)}</div>`;
      for (const e of byDay[day]) {
        html += `<div class="row"><span style="font-family:monospace;min-width:64px">${_esc(e.t)}</span><b>📍 ${_esc(e.loc)}</b></div>`;
      }
    }
    host.innerHTML = html;
  }

  _drawAutos(root) {
    const host = root.querySelector('[data-c="autos-on"]');
    if (!host) return;
    const list = Object.values(this._hass.states)
      .filter((s) => s.entity_id.startsWith("automation.") && s.state === "on"
        && /renault|wallbox|bilanc/i.test(s.entity_id + " " + (s.attributes.friendly_name || "")))
      .sort((a, b) => String(a.attributes.friendly_name || a.entity_id)
        .localeCompare(String(b.attributes.friendly_name || b.entity_id), "it"));
    host.innerHTML = list.length
        ? list.map((s) => `<div class="row"><span>🟢 ${_esc(s.attributes.friendly_name || s.entity_id)}</span></div>`).join("")
      : `<div style="color:var(--muted);font-size:12px">${_ui("Nessuna automazione attiva (Renault/Wallbox/Bilanciamento).")}</div>`;
  }
  /** Toggle on/off delle automazioni create (pagina Automazioni). */
  /** icona per automazione creata, dedotta dall'alias */
  _autoIcon(txt) {
    const t = String(txt).toLowerCase();
    if (/scadenz|assicur|bollo|revision/.test(t)) return "🛡️";
    if (/completat|fine ricarica/.test(t)) return "🔋";
    if (/avvio|avvia/.test(t)) return "⚡";
    if (/batteria bassa|low/.test(t)) return "⚠️";
    if (/riassunt|giornalier/.test(t)) return "📊";
    if (/clima|condizion|ac\b/.test(t)) return "❄️";
    if (/bilanciament|solar/.test(t)) return "☀️";
    if (/aggiorna|posizione|refresh/.test(t)) return "🔄";
    if (/programma|ricarica/.test(t)) return "⏰";
    return "🤖";
  }
  _drawNotifSwitches(root) {
    const host = root.querySelector('[data-c="notif-switches"]');
    if (!host) return;
    const S = this;
    // [switch, label, campo orario]: l'orario c'e' solo dove la notifica parte a
    // un'ora fissa (riepilogo, scadenze). Avvio/fine ricarica e batteria bassa
    // nascono da un evento: un orario non avrebbe senso.
    const rows = [
      ["daily_summary", _t("nt_sum", "📊 Riepilogo giornaliero"), "t_sum"],
      ["notify_deadline", _t("nt_deadline", "📅 Promemoria scadenze"), "t_dead"],
      ["notifica_avvio_ricarica", _t("nt_start", "⚡ Notifica avvio ricarica"), null],
      ["notifica_fine_ricarica", _t("nt_end", "🔋 Notifica fine ricarica"), null],
      ["promemoria_batteria_bassa", _t("nt_low", "⚠️ Promemoria batteria bassa"), null],
      ["notifica_auto_pronta", _t("nt_ready", "🚗 Avviso partenza"), null],
    ];
    const sig = rows.map(([k, , tf]) => `${S._swid(k)}|${tf ? S._field(tf) : ""}`).join("|");
    if (host.dataset.sig !== sig) {
      host.dataset.sig = sig;
      host.innerHTML = rows.map(([k, label, tf]) =>
        `<div class="row"><span>${label}</span><span style="display:flex;align-items:center;gap:10px">` +
        (tf ? `<input type="time" data-time="${tf}" style="width:96px;padding:4px 6px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:inherit">` : "") +
        `<label class="switch"><input type="checkbox" data-ntsw="${_esc(S._swid(k))}"><span></span></label></span></div>`).join("");
      host.querySelectorAll("[data-ntsw]").forEach((el) => el.addEventListener("change", () =>
        S._call("switch", el.checked ? "turn_on" : "turn_off", { entity_id: el.dataset.ntsw },
          el.checked ? "🔔 Notifica attivata" : "🔕 Notifica disattivata")));
      host.querySelectorAll("input[data-time]").forEach((inp) => inp.addEventListener("change", () => {
        const eid = S._field(inp.dataset.time);
        if (!eid || !inp.value) return;
        S._call("time", "set_value", { entity_id: eid, time: inp.value + ":00" },
          "⏰ " + _t("nt_time_saved", "Orario salvato"));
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
          return `<div class="row"><span>${S._autoIcon(nome + " " + s.entity_id)} ${nome}</span><label class="switch"><input type="checkbox" ${s.state === "on" ? "checked" : ""} data-auto="${_esc(s.entity_id)}"><span></span></label></div>`;
        }).join("")
        : `<div style="color:var(--muted);font-size:12px">${_ui("Nessuna automazione Renault trovata. Usa \"Crea automazioni consigliate\" in Impostazioni.")}</div>`;
      host.querySelectorAll("[data-auto]").forEach((el) => el.addEventListener("change", () =>
        S._call("renault_ev_center", "set_auto_state",
          { entity_id: el.dataset.auto, state: el.checked ? "on" : "off" },
          el.checked ? "Automazione attivata" : "Automazione disattivata")));
    }
    // stato sempre allineato a HA, senza toccare quello che l'utente sta cliccando
    list.forEach((s) => {
      const el = host.querySelector(`[data-auto="${s.entity_id}"]`);
      if (el && el.getRootNode().activeElement !== el) el.checked = s.state === "on";
    });
  }
  _cmd(cmd, el) {
    const n = this._slug(this._cfg.name);
    const D = "renault_ev_center";
    switch (cmd) {
      case "ac": {
        const cl = this._st(
          this._ov("ac_button"),
          this._ov("climate"),
          this._car("climate", ""),
          "button.start_air_conditioner",
          this._car("button", "start_air_conditioner"),
          this._car("button", "avviare_il_condizionatore_d_aria"),
          this._sid("climatizzatore"),
        );
        if (cl && cl.entity_id.startsWith("climate.")) this._call("climate", "set_temperature", { entity_id: cl.entity_id, temperature: 21 }, "❄️ A/C: 21 °C");
        else if (cl && cl.entity_id.startsWith("button.")) this._call("button", "press", { entity_id: cl.entity_id }, "❄️ A/C avviata");
        else this._toast(_t("toast_no_ac", "⚠️ Nessun comando A/C dell'auto trovato"));
        break;
      }
      case "charge": {
        // comando dell'AUTO (app Renault): avvia la ricarica lato veicolo
        const b = this._cmdEnt(this._ov("start_charge")) || this._st(
          this._car("button", "start_charge"),
          this._car("button", "avviare_la_ricarica"),
          "button.start_charge",
          this._ov("wb_charge_switch"),
          "button.wallbox_charger_start",
        );
        if (!b) { this._toast(_t("toast_no_start", "⚠️ Nessun avvio carica trovato (mappa 'Pulsante Avvia carica' in Configura)")); break; }
        const dom = String(b.entity_id).split(".")[0];
        if (dom === "switch") this._call("switch", "turn_on", { entity_id: b.entity_id }, "⚡ Avvia carica");
        else if (dom === "button") this._call("button", "press", { entity_id: b.entity_id }, "⚡ Avvia carica (auto)");
        else this._call("homeassistant", "turn_on", { entity_id: b.entity_id }, "⚡ Avvia carica");
        break;
      }
      case "close_trip": this._call(D, "close_trip", {}, "🏁 Viaggio chiuso"); break;
      case "openmap": this._moreInfo(this._car("device_tracker", "posizione") || "device_tracker.megane_posizione"); break;
      case "csv": this._call(D, "export_trips_csv", {}, "📥 CSV esportato"); break;
      case "notify_save": this._saveNotifyTexts(); break;
      case "notify_test": this._call(D, "test_notification", { tipo: el.dataset.ntype }, "🔔 Notifica di prova inviata"); break;
      case "refresh_car": this._call(D, "refresh_car", {}, "🔄 Aggiornamento auto richiesto"); break;
      case "schsave_ricarica": this._saveSchedule("ricarica"); break;
      case "schsave_clima": this._saveSchedule("clima"); break;
      case "schsave_promemoria": this._saveSchedule("promemoria"); break;
      case "maint_tagliando": this._saveMaint("tagliando"); break;
      case "maint_gomme": this._saveMaint("gomme"); break;
      case "maint_add": this._addMaint(); break;
      case "save_zones": this._saveZones(); break;
      case "export_data": this._exportData(); break;
      case "import_data": this._importData(); break;
      case "reset_km": this._call(D, "reset_counters", { scope: "km" }, "🔄 Km azzerati"); break;
      case "reset_energia": this._call(D, "reset_counters", { scope: "energia" }, "🔄 Energia azzerata"); break;
      case "reset_costi": this._call(D, "reset_counters", { scope: "costi" }, "🔄 Costi azzerati"); break;
      case "ass_plus6": this._call(D, "renew_insurance", { mesi: 6 }, "🛡️ Rinnovata +6 mesi"); break;
      case "ass_plus12": this._call(D, "renew_insurance", { mesi: 12 }, "🛡️ Rinnovata +1 anno"); break;
      case "switch": {
        const eid = el.dataset.ent;
        const s = this._hass.states[eid];
        if (!s) return;
        this._call("homeassistant", s.state === "on" ? "turn_off" : "turn_on", { entity_id: eid });
        break;
      }
      case "wb_start": {
        const b = this._cmdEnt(this._ov("wb_charge_switch")) || this._st("button.wallbox_charger_start");
        if (!b) { this._toast(_t("toast_no_wb_start", "⚠️ Comando avvio wallbox non trovato (configura la wallbox)")); break; }
        if (b.entity_id.startsWith("switch.")) this._call("switch", "turn_on", { entity_id: b.entity_id }, "🔌 Ricarica avviata");
        else this._call("button", "press", { entity_id: b.entity_id }, "🔌 Ricarica avviata");
        break;
      }
      case "wb_stop": {
        const b = this._cmdEnt(this._ov("wb_stop_switch"))
          || this._st(this._car("button", "stop_charge"), "button.wallbox_charger_stop", "button.wallbox_charge_stop");
        if (!b) { this._toast(_t("toast_no_wb_stop", "⚠️ Stop wallbox non mappato (Configura → Wallbox → Stop carica)")); break; }
        if (b.entity_id.startsWith("switch.")) this._call("switch", "turn_off", { entity_id: b.entity_id }, "⏹️ Ricarica fermata");
        else this._call("button", "press", { entity_id: b.entity_id }, "⏹️ Ricarica fermata");
        break;
      }
      case "wb_set_current": {
        const eid = this._ov("wallbox_max_current") || "number.wallbox_user_limit";
        const inp = this.shadowRoot.getElementById("wb_amp");
        const v = inp ? parseFloat(inp.value) : null;
        if (v) this._call("number", "set_value", { entity_id: eid, value: v }, `🔌 ${_ui("Limite corrente")}: ${v} A`);
        break;
      }
      case "horn": {
        const b = this._st(this._ov("horn"), this._ov("horn_button"), this._car("button", "sound_horn"), "button.megane_sound_horn");
        if (b) this._call("button", "press", { entity_id: b.entity_id }, "📣 Clacson");
        else this._toast(_t("toast_no_horn", "⚠️ Clacson non mappato (Configura → Comandi)"));
        break;
      }
      case "flash": {
        const b = this._st(this._ov("light"), this._ov("flash_button"), this._car("button", "flash_lights"), "button.megane_flash_lights");
        if (!b) { this._toast(_t("toast_no_lights", "⚠️ Luci non mappate (Configura → Comandi)")); break; }
        const d = String(b.entity_id).split(".")[0];
        if (d === "light") this._call("light", "toggle", { entity_id: b.entity_id }, "💡 Luci");
        else if (d === "switch") this._call("switch", "toggle", { entity_id: b.entity_id }, "💡 Luci");
        else this._call("button", "press", { entity_id: b.entity_id }, "💡 Luci lampeggianti");
        break;
      }
      case "ric_period": {
        const per = (el && el.dataset && el.dataset.per) || "Mese";
        const sel = this.shadowRoot.querySelector('select[data-sel="sel_periodo"]');
        if (!sel) break;
        sel.value = per;
        const eid = sel.dataset.ent || this._field("sel_periodo");
        if (eid) this._call("select", "select_option", { entity_id: eid, option: per }, `📅 ${_ui("Filtro")}: ${_ui(per)}`);
        break;
      }
      case "lowsave": {
        const giorni = [...this.shadowRoot.querySelectorAll("[data-lowday].on")].map((e) => e.dataset.lowday);
        this._call("renault_ev_center", "set_low_soc_days", { giorni }, "🔔 Giorni avviso salvati");
        this._lowTouched = false;  // da ora li gestisce lo switch
        break;
      }
      case "add_charge_manual": {
        const g = (k) => this.shadowRoot.querySelector(`[data-mc="${k}"]`);
        const kwh = parseFloat((g("kwh") || {}).value);
        if (isNaN(kwh) || kwh <= 0) { this._toast(_t("toast_kwh", "⚠️ Inserisci i kWh")); break; }
        const costo = parseFloat((g("costo") || {}).value);
        const durata = parseInt((g("durata") || {}).value, 10);
        const data = (g("data") || {}).value || "";
        const tipo = (g("tipo") || {}).value || "Pubblica";
        const descrizione = ((g("descrizione") || {}).value || "").trim();
        const km = parseFloat((g("km") || {}).value);
        if (this._editCid) {
          const payload = { charge_id: this._editCid, kwh, costo: isNaN(costo) ? 0 : costo, tipo, descrizione };
          const orig = this._editWhen || { data: "", time: "12:00" };
          // manda la data (con l'ora originale) solo se è cambiata: altrimenti
          // l'update riscrive l'ora di inizio/fine a mezzogiorno
          if (data && data !== orig.data) payload.quando = `${data}T${orig.time}:00`;
          if (!isNaN(durata) && durata > 0) payload.durata_min = durata;
          if (!isNaN(km) && km > 0) payload.km = km;
          this._call("renault_ev_center", "update_charge", payload, _t("toast_charge_updated", "✏️ Ricarica modificata"));
          this._editCid = null;
          this._editWhen = null;
          const btn = this.shadowRoot.querySelector('[data-cmd="add_charge_manual"]');
          if (btn) btn.textContent = _t("btn_add_charge", "💾 Registra ricarica");
        } else {
          const payload = { kwh, costo: isNaN(costo) ? 0 : costo, tipo };
          if (descrizione) payload.descrizione = descrizione;
          if (data) payload.quando = `${data}T12:00:00`;
          if (!isNaN(durata) && durata > 0) payload.durata_min = durata;
          if (!isNaN(km) && km > 0) payload.km = km;
          this._call("renault_ev_center", "add_manual_charge", payload, _t("toast_charge_added", "➕ Ricarica registrata"));
        }
        ["data", "kwh", "costo", "durata", "km", "descrizione"].forEach((k) => { const el = g(k); if (el) el.value = ""; });
        break;
      }
      case "tfilter-reset": {
        const f = this.shadowRoot.querySelector('[data-tfd="from"]');
        const t = this.shadowRoot.querySelector('[data-tfd="to"]');
        if (f) f.value = "";
        if (t) t.value = "";
        this._update();
        break;
      }
      case "charge_stop": {
        const b = this._cmdEnt(this._ov("wb_stop_switch"))
          || this._st(this._car("button", "stop_charge"), "button.wallbox_charger_stop");
        if (!b) { this._toast(_t("toast_no_stop", "⚠️ Stop carica non mappato (Configura → Wallbox)")); break; }
        const d = String(b.entity_id).split(".")[0];
        if (d === "switch") this._call("switch", "turn_off", { entity_id: b.entity_id }, "⏹ Stop carica");
        else this._call("button", "press", { entity_id: b.entity_id }, "⏹ Stop carica");
        break;
      }
    }
  }

  // ------------------------------------------------------------- aggiornamento valori
  _update() {
    const root = this.shadowRoot;
    // barra batteria
    const b = this._field("batt");
    const bar = root.querySelector('[data-b="battbar"]');
    if (bar) {
      bar.style.width = `${b === null ? 0 : Math.min(100, Math.max(0, b))}%`;
      bar.style.background = b === null ? "var(--line)" : b < 20 ? "var(--bad)" : b < 45 ? "var(--warn)" : "var(--accent)";
    }
    root.querySelectorAll("[data-f]").forEach((el) => {
      if (el.tagName === "INPUT") return; // gli input data-ls si inizializzano in _build
      if (el.dataset.dec) {
        const raw = this._field(el.dataset.f);
        const num = typeof raw === "number" ? raw : parseFloat(raw);
        el.textContent = (num === null || num === undefined || isNaN(num)) ? "—" : this._fmt(num, parseInt(el.dataset.dec, 10));
      } else {
        el.textContent = this._f(el.dataset.f);
      }
      el.classList.toggle("clk", !!this._ent(el.dataset.f));
    });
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
    // chips stato
    const chipLoc = root.querySelector('[data-c="loc"]');
    if (chipLoc) chipLoc.textContent = `📍 ${this._f("loc")}`;
    const chipCh = root.querySelector('[data-c="charging"]');
    if (chipCh) {
      const on = this._chargeOn();
      chipCh.textContent = on ? _t("chip_in_carica", "🔌 In carica") : _t("chip_non_in_carica", "🔓 Non in carica");
      chipCh.className = `chip ${on ? "ok" : ""}`;
    }
    const chipPlug = root.querySelector('[data-c="plug"]');
    if (chipPlug) chipPlug.textContent = this._plugOn() ? _t("chip_collegata", "🔗 Collegata") : _t("chip_scollegata", "🔗 Scollegata");
    const chargeStatus = root.querySelector('[data-c="chargestatus"]');
    if (chargeStatus) chargeStatus.textContent = this._chargeOn() ? _t("state_in_carica", "In carica") : _t("state_non_in_carica", "Non in carica");
    // foto auto: /config/www/renault-ev-center/auto.png se presente, altrimenti modello
    const img = root.querySelector('[data-c="carimg"]');
    if (img) {
      const bust = (u) => u + (u.indexOf("?") < 0 ? "?v=" : "&v=") + REC_VER +
      // la foto utente ha già il mtime nel config, ma resta fermo finché non si ricarica
      // l'integrazione: un parametro PER CARICAMENTO PAGINA (non per render) evita la
      // cache del browser senza far sfarfallare l'immagine a ogni aggiornamento hass
      (u.indexOf("auto.png") >= 0 ? "&t=" + _REC_PAGE_TS : "");
      const fb = this._cfg.imageFallback;
      const ph = "this.parentNode.innerHTML='<div class=\\'ph\\'>🚗</div>'";
      const onerr = fb
        ? `if(this.dataset.fb&&this.getAttribute('src')!==this.dataset.fb){this.src=this.dataset.fb}else{${ph}}`
        : ph;
      const html = this._cfg.image
        ? `<img src="${bust(this._cfg.image)}" alt="${this._cfg.name}"${fb ? ` data-fb="${bust(fb)}"` : ""} onerror="${onerr}">`
        : `<div class="ph">🚗</div>`;
      // ricostruito solo se il markup cambia: un innerHTML uguale ricaricava l'immagine
      if (img.dataset.html !== html) { img.dataset.html = html; img.innerHTML = html; }
    }
    // comandi: valori
    const setV = (attr, val) => root.querySelectorAll(`[data-v="${attr}"]`).forEach((el) => { el.textContent = val; });
    setV("cmd_charge", this._chargeOn() ? _t("state_in_carica", "In carica") : _t("state_non_in_carica", "Non in carica"));
    setV("cmd_plug", this._plugOn() ? _t("state_collegata", "Collegata") : _t("state_scollegata", "Scollegata"));
    setV("cmd_zona", this._zoneName() || "—");
    setV("cmd_addr", this._addrName() || "—");
    setV("cmd_tipo", this._f("tipo_ric"));
    setV("cmd_tempo", this._f("tempo_ric"));
    setV("cmd_ora", this._f("ora_compl"));
    setV("cmd_wb", this._wb_state_txt());
    // chip switch: ON/OFF
    root.querySelectorAll("[data-sw]").forEach((el) => {
      const s = el.dataset.ent ? this._hass.states[el.dataset.ent] : null;
      if (!s) { el.textContent = "—"; el.className = "chip"; return; }
      const on = s.state === "on";
      el.textContent = on ? "ON" : "OFF";
      el.className = `chip ${on ? "ok" : ""}`;
    });
    // input number: valore corrente
    root.querySelectorAll("input[data-n]").forEach((inp) => {
      if (inp.getRootNode().activeElement === inp) return;
      const s = this._hass.states[inp.dataset.ent];
      if (s) inp.value = s.state;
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
    root.querySelectorAll("[data-attr-list]").forEach((tb) => {
      const rows = this._list(this._sid(tb.dataset.attrList));
      tb.innerHTML = rows.slice(0, 8).map((r) =>
        `<tr><td>${_esc(r.zona ?? r.nome ?? r.rotta ?? r.tipo ?? "—")}</td><td>${_esc(r.viaggi ?? r.n ?? "—")}</td>
        <td>${this._fmtDist(parseFloat(r.km ?? 0), 1)} ${this._distUnit()}</td>
        <td><span class="badge">${this._fmtEff(parseFloat(r.kwh_100km ?? r.efficienza ?? r.eff ?? 0), 1)} ${this._effUnit()}</span></td></tr>`).join("")
        || `<tr><td colspan="4" style="color:var(--muted)">Nessun dato</td></tr>`;
    });
    this._tableRotte(root);
    this._drawWallbox(root);
      this._drawAutos(root);
      this._drawPosHistory(root);
    this._drawAutoToggles(root);
    this._drawNotifSwitches(root);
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
      this._drawDrainWeek(root);
      this._drawCostMese(root);
      this._drawPrezzoMese(root);
      this._drawRisparmio(root);
      this._drawOrari(root);
      this._drawRange(root);
      if (this._tempChart) this._tempChart.hass = this._hass;
    }
    this._drawSavings(root);
    this._drawLearn(root);
    // tabelle scadenze (attributo scadenze di prossima_scadenza) — p1 (righe) e p8 (tabella)
    const _sc = this._st(this._sid("prossima_scadenza"));
    const _scRows = (_sc && Array.isArray(_sc.attributes.scadenze) ? _sc.attributes.scadenze : []);
    const tbSc = root.querySelector('[data-c="tab-scadenze"]');
    if (tbSc) {
      tbSc.innerHTML = _scRows.slice(0, 6).map((r) => {
        const haKm = r.km !== undefined && r.km !== null && !isNaN(parseFloat(r.km));
        const val = haKm ? `${this._i(this._distV(parseFloat(r.km)))} ${this._distUnit()}` : `${r.giorni ?? r.gg ?? "—"} ${_ui("gg")}`;
        return `<tr><td>${_esc(r.tipo ?? r.nome ?? "—")}</td><td><b>${_esc(val)}</b></td></tr>`;
      }).join("") || `<tr><td colspan="2" style="color:var(--muted)">Nessuna scadenza</td></tr>`;
    }
    const scP1 = root.querySelector('[data-c="tab-scadenze-p1"]');
    if (scP1) {
      scP1.innerHTML = _scRows.slice(0, 6).map((r) => {
        const g = parseInt(r.giorni ?? r.gg, 10);
        // se la scadenza è per KM mostro i km mancanti (es. cambio gomme), altrimenti i giorni
        const haKm = r.km !== undefined && r.km !== null && !isNaN(parseFloat(r.km));
        const val = haKm ? `${this._i(this._distV(parseFloat(r.km)))} ${this._distUnit()}` : (isNaN(g) ? "—" : g + " " + _ui("gg"));
        const ref = haKm ? parseFloat(r.km) : g;
        const col = isNaN(ref) ? "var(--muted)" : (ref <= 15 ? "var(--bad)" : ref <= 45 ? "var(--warn)" : "var(--good)");
        return `<div class="row"><span>${_esc(r.tipo ?? r.nome ?? "—")}</span>` +
          `<b style="color:${col}">${val}</b></div>`;
      }).join("") || `<div style="color:var(--muted);font-size:12px">Nessuna scadenza</div>`;
    }
    // manutenzione: ripopola i campi scadenza e mostra il prossimo cambio gomme
    const _scSt = this._st(this._sid("prossima_scadenza"));
    if (_scSt && _scSt.attributes) {
      const _sa = _scSt.attributes;
      const _gg = (_sa.scadenze || []).find((r) => r.key === "gomme" || /gomme/i.test(String(r.nome || "")));
      root.querySelectorAll('[data-gomme="prossimo"]').forEach((el) => {
        el.textContent = _gg
          ? `${_gg.data} · ${this._i(_gg.km)} ${_ui("Km mancanti")}`
          : _ui("Nessun dato");
      });
      for (const [tipo, attr] of [["tagliando", "tagliando_km"], ["gomme", "gomme_km"]]) {
        const v = _sa[attr];
        if (v === null || v === undefined) continue;
        const el = root.querySelector(`input[data-mk="${tipo}"]:not([data-mdate])`);
        if (el && el.getRootNode().activeElement !== el) el.value = v;
      }
      for (const [tipo, attr] of [["tagliando", "tagliando_data"], ["gomme", "gomme_data"]]) {
        const v = _sa[attr];
        if (!v) continue;
        const el = root.querySelector(`input[data-mk="${tipo}"][data-mdate]`);
        if (el && el.getRootNode().activeElement !== el) el.value = v;
      }
    }
    // celle percorrenza: [data-per="oggi|usati"] → riga attributo `righe`
    // NB: selettore SOLO per le celle nel formato "periodo|chiave": le tile di Ricariche
    // usano data-per="Settimana|Mese|Anno" per il filtro e NON vanno toccate (venivano svuotate).
    root.querySelectorAll('[data-per*="|"]').forEach((el) => {
      const [per, key] = el.dataset.per.split("|");
      const rows = this._list(this._sid("percorrenza"));
      const r = rows.find((x) => this._slug(String(x.nome ?? "")) === per);
      const v = r ? parseFloat(r[key]) : NaN;
      el.textContent = isNaN(v) ? "—" : (key === "km" ? this._i(this._distV(v)) + " " + this._distUnit() : this._fmt(v, 2) + " kWh");
    });
    // tabella storico tagliandi
    const tbTag = root.querySelector('[data-c="tab-tagliandi"]');
    if (tbTag) {
      const rows = this._list(this._sid("tagliandi"));
      tbTag.innerHTML = rows.slice(0, 12).map((r) =>
        `<tr><td>${_esc(this._d(r.data))}</td><td>${this._i(parseFloat(r.km) || 0)}</td><td>${_esc(r.tipo ?? "—")}</td><td><b>${this._fmtMoney(parseFloat(r.costo ?? r.euro ?? 0), 0)} ${this._moneyUnit()}</b></td><td><span class="dchip" data-mdel="${_esc(r.id)}" title="Elimina">🗑</span></td></tr>`).join("")
        || `<tr><td colspan="5" style="color:var(--muted)">${_ui("Nessun intervento registrato")}</td></tr>`;
    }
    // righe top/stop da attributi oggetto: [data-topstop="migliore|kwh_per_100km"]
    root.querySelectorAll("[data-topstop]").forEach((el) => {
      const [key, sub] = el.dataset.topstop.split("|");
      const s = this._st(this._sid("viaggio_top_stop_del_mese"));
      const o = s ? s.attributes[key] : null;
      const v = o ? o[sub] : null;
      el.textContent = v === undefined || v === null ? "—" : this._fmt(parseFloat(v), 1);
    });
    // grafico 7 giorni (apexcharts se installato, altrimenti barre native del pannello)
    this._drawKmChart(root);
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
    this._translateDom();
  }
  _addMaint() {
    const root = this.shadowRoot;
    const g = (k) => root.querySelector(`[data-ma="${k}"]`);
    const data = g("data") && g("data").value ? g("data").value : "";
    const km = g("km") && g("km").value ? parseFloat(g("km").value) : undefined;
    const costo = g("costo") && g("costo").value ? parseFloat(g("costo").value) : 0;
    const tipo = (g("tipo") && g("tipo").value) || "Tagliando";
    const payload = { data, tipo, costo, note: "" };
    if (km !== undefined && !isNaN(km)) payload.km = km;
    this._call("renault_ev_center", "add_maintenance", payload, "➕ Intervento registrato");
  }
  _saveMaint(tipo) {
    const root = this.shadowRoot;
    const kmEl = root.querySelector(`input[data-mk="${tipo}"]:not([data-mdate])`);
    const dEl = root.querySelector(`input[data-mk="${tipo}"][data-mdate]`);
    const km = kmEl && kmEl.value ? parseFloat(kmEl.value) : undefined;
    const data = dEl && dEl.value ? dEl.value : "";
    const payload = { tipo, data };
    if (km !== undefined && !isNaN(km)) payload.km = km;
    this._call("renault_ev_center", "set_maintenance", payload, `💾 Scadenza ${tipo} salvata`);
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
    this._call("renault_ev_center", "set_schedule", d, `⏰ Schedulazione ${tipo} salvata`);
    // da qui in poi i valori li gestisce il sensore Programmazione
    this._schTouched = this._schTouched || {};
    this._schTouched[tipo] = false;
  }
  /** 8 righe zona/prezzo: zone HA (tranne home) + tariffa propria */
  _drawZoneRows(prog) {
    const host = this.shadowRoot.querySelector('[data-c="zone-rows"]');
    if (!host || !this._hass) return;
    if (host.contains(host.getRootNode().activeElement)) return; // mentre si modifica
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
    for (let i = 0; i < 8; i++) {
      const [z, p] = pairs[i] || ["", ""];
      const opts = [`<option value="">—</option>`]
        .concat(keys.map((k) => `<option value="${_esc(k)}"${k === z ? " selected" : ""}>${_esc(names[k])}</option>`))
        .join("");
      rows.push(`<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">
        <select data-zone="${i}" style="flex:1">${opts}</select>
        <input data-zprice="${i}" type="number" min="0" step="0.001" value="${p}" style="width:92px;text-align:right">
        <span style="color:var(--muted);font-size:11px;width:44px">€/kWh</span></div>`);
    }
    host.innerHTML = rows.join("");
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
    this._call("renault_ev_center", "set_charge_zones", { zones }, _t("toast_zone_salvate", "💾 Zone salvate"));
  }

  /** testi notifiche: ripopola i campi dalla configurazione salvata */
  _fillNotifyTexts(prog) {
    const saved = (prog && prog.attributes && prog.attributes.notify_texts) || {};
    this.shadowRoot.querySelectorAll("[data-nt]").forEach((el) => {
      if (el.getRootNode().activeElement === el) return; // non sovrascrivere mentre si scrive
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
      _t("toast_notify_saved", "💾 Testi salvati"));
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
        "renault_ev_center", "export_data", {}, undefined, false, true);
      const payload = this._resp(res);
      const blob = new Blob([JSON.stringify(payload, null, 1)],
        { type: "application/json" });
      const a = document.createElement("a");
      const d = new Date();
      const p = (n) => String(n).padStart(2, "0");
      a.href = URL.createObjectURL(blob);
      a.download = `renault_ev_center_data_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      this._toast(_t("toast_export_ok", "✅ Backup scaricato"));
    } catch (err) {
      this._toast(_t("toast_import_err", "⚠️ Operazione non riuscita"));
    }
  }

  _importData() {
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
        this._toast(_t("toast_import_err", "⚠️ File non valido"));
        return;
      }
      if (!confirm(_t("confirm_import", "Sostituire tutti i dati con quelli del file? Operazione irreversibile."))) return;
      try {
        await this._hass.callService(
          "renault_ev_center", "import_data", { data: raw });
        this._toast(_t("toast_import_ok", "✅ Dati importati"));
      } catch (err) {
        this._toast(_t("toast_import_err", "⚠️ Import fallito"));
      }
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
      if (!this._mapCard) box.innerHTML = `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:var(--muted);font-size:12px">${_ui("Posizione non disponibile")}</div>`;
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
        theme_mode: "dark",
        auto_fit: false,
        default_zoom: 15,
        focus_entity: loc,
      });
      card.hass = this._hass;
      card.style.display = "block";
      card.style.height = "100%";
      box.innerHTML = "";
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
      box.innerHTML = `<div style="display:flex;height:100%;align-items:center;justify-content:center;color:var(--muted);font-size:12px">${_ui("Mappa non disponibile")}</div>`;
    }
  }
  /**
   * Grafico "Km percorsi (7 giorni)".
   * Con apexcharts-card installata rende il grafico completo (colonne km + linea consumi,
   * come da config utente); altrimenti ripiega sulle barre native del pannello.
   */
  async _drawKmChart(root) {
    const box = root.querySelector("#kmchart");
    if (!box) return;
    const hasApex = typeof customElements !== "undefined" && !!customElements.get("apexcharts-card");
    if (!hasApex) { this._noApexNotice(box); return; }
    if (this._kmChart && box.contains(this._kmChart)) { this._kmChart.hass = this._hass; return; }
    // se prima era attivo il fallback nativo, rimuovi la sua intestazione
    box.parentElement && box.parentElement.querySelectorAll("[data-c='bars7-head']")
      .forEach((el) => el.remove());
    if (typeof window.loadCardHelpers !== "function") return;
    try {
      const helpers = await window.loadCardHelpers();
      if (!box.isConnected) return;   // _build() ha rifatto la DOM durante l'attesa
      const card = helpers.createCardElement({
        type: "custom:apexcharts-card",
        graph_span: "7d",
        span: { end: "day" },
        update_interval: "10min",
        apex_config: { enabled: true, autoScaleYaxis: false, chart: { height: "200px" } },
        yaxis: [
          { id: "first", min: 0, decimals: 0 },
          { id: "second", opposite: true, decimals: 1 },
        ],
        series: [
          {
            entity: this._sid("km_giornalieri"),
            name: _ui("Km Percorsi"),
            type: "column",
            yaxis_id: "first",
            curve: "smooth",
            stroke_width: 2,
            fill_raw: "last",
            color: "#ff9933",
            extend_to: "end",
            min: 0,
            float_precision: 0,
            group_by: { func: "max", fill: "zero", duration: "1day" },
            show: { legend_value: false },
          },
          {
            entity: this._sid("kwh_per_100km"),
            name: _ui("Media Consumi"),
            yaxis_id: "second",
            curve: "smooth",
            stroke_width: 3,
            fill_raw: "last",
            color: "green",
            extend_to: "end",
            float_precision: 2,
            min: 0,
            // gli 0 dello stato (nessun viaggio, dati non ancora pronti) non devono
            // abbassare la media giornaliera: la linea scendeva a 0 nel grafico
            transform: "return x > 0 ? x : null",
            group_by: { func: "avg", fill: "last", duration: "1day" },
            show: { legend_value: false },
          },
        ],
        header: { show: true, show_states: true },
        all_series_config: { stroke_width: 1, show: { extremas: true } },
      });
      card.hass = this._hass;
      card.style.display = "block";
      box.innerHTML = "";
      box.appendChild(card);
      this._kmChart = card;
    } catch (e) {
      this._noApexNotice(box);
    }
  }
  /** apexcharts-card assente (o in errore): solo avviso, nessun grafico alternativo */
  _noApexNotice(box) {
    box.style.cssText = "";
    box.innerHTML =
      `<div style="padding:16px;border:1px dashed var(--accent);border-radius:12px;background:rgba(255,255,255,.04)">
        <div style="font-weight:700;margin-bottom:6px">📦 ${_ui("Serve la card «apexcharts-card»")}</div>
        <div style="font-size:13px;color:var(--muted);line-height:1.7">
          ${_ui("Per vedere questo grafico installa da")} <b>HACS → Frontend</b> → <code>apexcharts-card</code>,
          ${_ui("poi riavvia Home Assistant e ricarica la pagina.")}
        </div></div>`;
  }
  /** ciambella con CSS conic-gradient: nessuna card HACS richiesta */
  _donut(parts, center) {
    const tot = parts.reduce((a, p) => a + (p.value || 0), 0);
    let acc = 0;
    const segs = [];
    for (const p of parts) {
      const pct = tot > 0 ? ((p.value || 0) / tot) * 100 : 0;
      if (pct > 0) segs.push(`${p.color} ${acc}% ${acc + pct}%`);
      acc += pct;
    }
    const bg = segs.length ? `conic-gradient(${segs.join(",")})` : "var(--panel2)";
    const legend = parts.map((p) => {
      const pct = tot > 0 ? Math.round(((p.value || 0) / tot) * 100) : 0;
      return `<div style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-bottom:8px">
        <span style="width:11px;height:11px;border-radius:50%;background:${p.color};flex:0 0 auto"></span>
        <span style="flex:1">${p.label}</span>
        <b>${p.n || 0}</b><span style="color:var(--muted)"> ${_ui("sess")} · </span>
        <b>${this._fmtMoney(p.value || 0, 2)} ${this._moneyUnit()}</b><span style="color:var(--muted)"> kWh · ${pct}%</span></div>`;
    }).join("");
    return `<div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap">
      <div style="position:relative;width:150px;height:150px;border-radius:50%;background:${bg};flex:0 0 auto">
        <div style="position:absolute;inset:30px;border-radius:50%;background:var(--panel);display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div style="font-size:26px;font-weight:800;line-height:1">${center}</div>
          <div style="font-size:10.5px;color:var(--muted)">Ricariche</div></div></div>
      <div style="flex:1;min-width:160px">${legend}</div></div>`;
  }
  /** statistiche ricariche: AC/DC e Casa/Pubblica (attributo `stats` della lista ricariche) */
  _drawChargesStats(root) {
    const s = this._st(this._sid("lista_ricariche"));
    const st = s && s.attributes ? s.attributes.stats : null;
    const set = (k, v) => root.querySelectorAll(`[data-cs="${k}"]`).forEach((el) => { el.textContent = v; });
    const d1 = root.querySelector('[data-c="donut-acdc"]');
    const d2 = root.querySelector('[data-c="donut-casa"]');
    if (!st || !st.n) {
      ["n", "kwh", "durata", "picco", "costo", "prezzo"].forEach((k) => set(k, "—"));
      if (d1) d1.innerHTML = `<div style="color:var(--muted);font-size:12px">${_ui("Nessuna ricarica registrata")}</div>`;
      if (d2) d2.innerHTML = `<div style="color:var(--muted);font-size:12px">${_ui("Nessuna ricarica registrata")}</div>`;
      return;
    }
    set("n", this._i(st.n));
    set("kwh", this._fmt(st.kwh, 2));
    set("durata", this._fmt((st.durata_media_min || 0) / 60, 1) + " h");
    set("picco", this._fmt(st.picco_kw, 1));
    set("costo", this._fmt(st.costo, 2) + " €");
    set("prezzo", this._fmt(st.prezzo_medio, 3));
    if (d1) d1.innerHTML = this._donut([
      { label: "AC (lenta)", n: (st.ac || {}).n, value: (st.ac || {}).kwh, color: "#3ea6ff" },
      { label: "DC (fast)", n: (st.dc || {}).n, value: (st.dc || {}).kwh, color: "#ff9933" },
    ], this._i(st.n));
    if (d2) d2.innerHTML = this._donut([
      { label: "Casa", n: (st.casa || {}).n, value: (st.casa || {}).kwh, color: "#22c55e" },
      { label: "Pubblica", n: (st.pubblica || {}).n, value: (st.pubblica || {}).kwh, color: "#7cc4ff" },
    ], this._i(st.n));
  }
  /** grafico potenza wallbox 48 h (apex), sensore da Configura → Wallbox */
  async _drawWbChart(root) {
    const box = root.querySelector("#wbchart");
    if (!box) return;
    const ent = this._ov("wallbox_power");
    if (!ent) {
      box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">
        ${_ui("Mappa il sensore")} <b>${_ui("Potenza istantanea wallbox")}</b> ${_ui("in Configura → Wallbox.")}</div>`;
      return;
    }
    const hasApex = typeof customElements !== "undefined" && !!customElements.get("apexcharts-card");
    if (!hasApex) {
      box.innerHTML = `<div style="padding:12px;border:1px dashed var(--accent);border-radius:12px;font-size:12.5px;color:var(--muted)">
        📦 Per questo grafico installa <b>apexcharts-card</b> da HACS → Frontend.</div>`;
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
        // verde < 3000 W, giallo < 6300 W, rosso oltre
        color_threshold: [
          { value: 0, color: "green" },
          { value: 3000, color: "yellow" },
          { value: 6300, color: "red" },
        ],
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
      box.innerHTML = "";
      box.appendChild(card);
      this._wbChart = card;
    } catch (e) {
      box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Grafico non disponibile.")}</div>`;
    }
  }
  /** grafico a dispersione consumi vs temperatura esterna (apex), con periodo selezionabile */
  async _drawTempChart(root) {
    const box = root.querySelector("#tempchart");
    if (!box) return;
    const sel = root.querySelector('[data-trend="trend"]');
    const mode = sel ? sel.value : "month";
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
    const vis = pts.filter((p) => (p.d || "0000-01-01") >= lim);
    if (!vis.length) {
      box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun viaggio nel periodo scelto (servono viaggi ≥3 km con la temperatura esterna).")}</div>`;
      return;
    }
    // scatter SVG nativo: x = temperatura esterna (°C), y = consumo (kWh/100km)
    const W = 560, H = 150, pl = 44, pr = 12, pt = 14, pb = 30;
    const iw = W - pl - pr, ih = H - pt - pb;
    const xs = vis.map((p) => p.t), ys = vis.map((p) => p.e);
    let x0 = Math.min(...xs), x1 = Math.max(...xs);
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = (a, b, m) => { const d = (b - a) * 0.12 || m; return [a - d, b + d]; };
    [x0, x1] = pad(x0, x1, 2); [y0, y1] = pad(y0, y1, 1);
    y0 = Math.max(0, y0);
    const X = (v) => pl + (v - x0) / (x1 - x0) * iw;
    const Y = (v) => pt + (1 - (v - y0) / (y1 - y0)) * ih;
    const f1 = (v) => this._fmt(v, 1);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">`;
    for (let i = 0; i <= 4; i++) {
      const gx = X(x0 + (x1 - x0) * i / 4), gy = Y(y0 + (y1 - y0) * i / 4);
      svg += `<line x1="${gx}" y1="${pt}" x2="${gx}" y2="${pt + ih}" stroke="var(--line)" stroke-width="1"/>`;
      svg += `<text x="${gx}" y="${pt + ih + 15}" fill="var(--muted)" font-size="11" text-anchor="middle">${f1(x0 + (x1 - x0) * i / 4)}°</text>`;
      svg += `<line x1="${pl}" y1="${gy}" x2="${pl + iw}" y2="${gy}" stroke="var(--line)" stroke-width="1"/>`;
      svg += `<text x="${pl - 6}" y="${gy + 4}" fill="var(--muted)" font-size="11" text-anchor="end">${f1(y0 + (y1 - y0) * i / 4)}</text>`;
    }
    const n = vis.length;
    if (n >= 2) {
      const sx = xs.reduce((a, b) => a + b, 0), sy = ys.reduce((a, b) => a + b, 0);
      const sxx = xs.reduce((a, b) => a + b * b, 0);
      const sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
      const den = n * sxx - sx * sx;
      if (den !== 0) {
        const m = (n * sxy - sx * sy) / den, q = (sy - m * sx) / n;
        svg += `<line x1="${X(x0)}" y1="${Y(m * x0 + q)}" x2="${X(x1)}" y2="${Y(m * x1 + q)}" stroke="#7cc4ff" stroke-width="2" stroke-dasharray="6 4"/>`;
      }
    }
    const tMin = Math.min(...xs), tMax = Math.max(...xs);
    vis.forEach((p) => {
      const kk = (p.t - tMin) / (tMax - tMin || 1);
      const col = `rgb(${Math.round(90 + 165 * kk)},${Math.round(170 - 80 * kk)},${Math.round(255 - 200 * kk)})`;
      svg += `<circle cx="${X(p.t)}" cy="${Y(p.e)}" r="5" fill="${col}" stroke="#0d1522" stroke-width="1"><title>${f1(p.t)}°C · ${f1(p.e)} kWh/100km</title></circle>`;
    });
    svg += `<text x="${pl + iw / 2}" y="${H - 4}" fill="var(--muted)" font-size="11" text-anchor="middle">Temperatura esterna (°C)</text>`;
    svg += `<text x="13" y="${pt + ih / 2}" fill="var(--muted)" font-size="11" text-anchor="middle" transform="rotate(-90 13 ${pt + ih / 2})">kWh/100km</text>`;
    svg += `</svg>`;
    box.innerHTML = svg;
    // barre per fascia (stesso periodo) — affiancate
    const boxB = root.querySelector("#tempbars");
    if (boxB) this._drawTempBars(boxB, vis);
  }

  /** Barre per fasce di temperatura: media kWh/100km in ogni fascia. */
  _drawTempBars(box, vis) {
    if (!box) return;
    if (!vis || !vis.length) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun viaggio.")}</div>`; return; }
    const bins = [[0, 10], [10, 18], [18, 26], [26, 99]];
    const rows = [];
    bins.forEach(([a, b]) => {
      const v = vis.filter((p) => p.t >= a && p.t < b);
      if (v.length) {
        const sum = v.reduce((x, p) => x + p.e, 0);
        rows.push({ l: `${a}–${b >= 99 ? "∞" : b}°`, v: sum / v.length, n: v.length });
      }
    });
    if (!rows.length) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun dato per le fasce.")}</div>`; return; }
    const W = 560, H = 150, pl = 44, pr = 12, pt = 14, pb = 30;
    const iw = W - pl - pr, ih = H - pt - pb;
    const max = Math.max(...rows.map((r) => r.v)) * 1.15;
    const bw = iw / rows.length;
    const f1 = (v) => this._fmt(v, 1);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">`;
    for (let i = 0; i <= 4; i++) {
      const gy = pt + ih - (ih * i / 4);
      svg += `<line x1="${pl}" y1="${gy}" x2="${pl + iw}" y2="${gy}" stroke="var(--line)" stroke-width="1"/>`;
      svg += `<text x="${pl - 6}" y="${gy + 4}" fill="var(--muted)" font-size="10" text-anchor="end">${f1(max * i / 4)}</text>`;
    }
    rows.forEach((r, i) => {
      const h = r.v / max * ih, x = pl + bw * i + bw * 0.2, y = pt + ih - h;
      svg += `<rect x="${x}" y="${y}" width="${bw * 0.6}" height="${h}" rx="5" fill="#3ea6ff" fill-opacity="0.85"><title>${r.l} = ${f1(r.v)} kWh/100km (${r.n} viaggi)</title></rect>`;
      svg += `<text x="${x + bw * 0.3}" y="${y - 5}" fill="var(--txt)" font-size="11" text-anchor="middle">${f1(r.v)}</text>`;
      svg += `<text x="${x + bw * 0.3}" y="${pt + ih + 15}" fill="var(--muted)" font-size="10" text-anchor="middle">${r.l}</text>`;
      svg += `<text x="${x + bw * 0.3}" y="${pt + ih + 28}" fill="var(--muted)" font-size="9" text-anchor="middle">${r.n} ${_pl(r.n, "viaggi")}</text>`;
    });
    svg += `<text x="${pl + iw / 2}" y="${H - 4}" fill="var(--muted)" font-size="10" text-anchor="middle">${_ui("Fascia di temperatura")}</text>`;
    svg += `<text x="13" y="${pt + ih / 2}" fill="var(--muted)" font-size="10" text-anchor="middle" transform="rotate(-90 13 ${pt + ih / 2})">kWh/100km (media)</text>`;
    svg += `</svg>`;
    box.innerHTML = svg;
  }
    /** Grafico a barre generico: rows = [{l, v, n?, u?, color?}] */
  _svgBars(box, rows, yLabel, xLabel) {
    if (!box) return;
    if (!rows || !rows.length) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun dato.")}</div>`; return; }
    const W = 560, H = 150, pl = 44, pr = 12, pt = 14, pb = 30;
    const iw = W - pl - pr, ih = H - pt - pb;
    const max = Math.max.apply(null, rows.map((r) => r.v)) * 1.15 || 1;
    const bw = iw / rows.length;
    const f1 = (v) => this._fmt(v, 1);
    let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block">`;
    for (let i = 0; i <= 4; i++) {
      const gy = pt + ih - (ih * i / 4);
      svg += `<line x1="${pl}" y1="${gy}" x2="${pl + iw}" y2="${gy}" stroke="var(--line)" stroke-width="1"/>`;
      svg += `<text x="${pl - 6}" y="${gy + 4}" fill="var(--muted)" font-size="10" text-anchor="end">${f1(max * i / 4)}</text>`;
    }
    rows.forEach((r, i) => {
      const h = Math.max(2, r.v / max * ih), x = pl + bw * i + bw * 0.15, y = pt + ih - h;
      const dec = r.dec !== undefined ? r.dec : 1;
      const vtxt = this._fmt(r.v, dec);
      const tip = r.l + ": " + vtxt + (r.u || "") + (r.n !== undefined ? " (" + r.n + ")" : "");
      svg += `<rect x="${x}" y="${y}" width="${bw * 0.7}" height="${h}" rx="4" fill="${_esc(r.color || "#3ea6ff")}" fill-opacity="0.85"><title>${_esc(tip)}</title></rect>`;
      svg += `<text x="${x + bw * 0.35}" y="${y - 5}" fill="var(--txt)" font-size="10" text-anchor="middle">${_esc(vtxt)}</text>`;
      svg += `<text x="${x + bw * 0.35}" y="${pt + ih + 14}" fill="var(--muted)" font-size="9" text-anchor="middle">${_esc(r.l)}</text>`;
    });
    if (xLabel) svg += `<text x="${pl + iw / 2}" y="${H - 3}" fill="var(--muted)" font-size="10" text-anchor="middle">${_esc(xLabel)}</text>`;
    if (yLabel) svg += `<text x="13" y="${pt + ih / 2}" fill="var(--muted)" font-size="10" text-anchor="middle" transform="rotate(-90 13 ${pt + ih / 2})">${yLabel}</text>`;
    svg += `</svg>`;
    box.innerHTML = svg;
  }

  _drawTrendMese(root) {
    const box = root.querySelector('[data-c="trend_mese"]');
    if (!box) return;
    const s = this._st(this._sid("storico_giornaliero"));
    const days = (s && Array.isArray(s.attributes.days)) ? s.attributes.days : [];
    if (!days.length) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun dato storico.")}</div>`; return; }
    const byM = {};
    days.forEach((d) => {
      const m = String(d.data || "").slice(0, 7);
      if (!m) return;
      const e = parseFloat(d.kwh_per_100km);
      if (isNaN(e) || e <= 0) return;
      (byM[m] = byM[m] || []).push(e);
    });
    const rows = Object.keys(byM).sort().map((m) => {
      const arr = byM[m];
      return { l: m.slice(5) + "/" + m.slice(2, 4), v: arr.reduce((a, b) => a + b, 0) / arr.length, n: arr.length };
    });
    this._svgBars(box, rows, "kWh/100km", "mese");
  }

  _drawEffZona(root) {
    const box = root.querySelector('[data-c="eff_zona"]');
    if (!box) return;
    const s = this._st(this._sid("viaggi_recenti"));
    const trips = (s && Array.isArray(s.attributes.trips)) ? s.attributes.trips : [];
    if (!trips.length) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun viaggio.")}</div>`; return; }
    const byZ = {};
    trips.forEach((t) => {
      let z = String(t.zona_arrivo || "Sconosciuto");
      // normalizza i nomi zona (home → Casa, not_home → Fuori, etc.)
      if (z === "home" || z === "not_home") z = this._zn(z);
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
      .map((z) => ({ l: z, v: byZ[z].km > 0 ? byZ[z].tot / byZ[z].km : 0, n: byZ[z].n }))
      .filter((r) => r.v > 0)
      .sort((a, b) => a.v - b.v);
    this._svgBars(box, rows, "kWh/100km", "zona d'arrivo");
  }

  _drawDrainWeek(root) {
    const box = root.querySelector('[data-c="drain_week"]');
    if (!box) return;
    const s = this._st(this._sid("storico_giornaliero"));
    const days = (s && Array.isArray(s.attributes.days)) ? s.attributes.days : [];
    const week = days.filter((d) => {
      const dt = new Date(String(d.data || ""));
      return !isNaN(dt) && (Date.now() - dt.getTime()) < 7 * 86400000;
    });
    const rows = week.map((d) => ({ l: String(d.data).slice(8) + "/" + String(d.data).slice(5, 7), v: parseFloat(d.drain) || 0 }));
    this._svgBars(box, rows, "%", "giorno");
  }

  _drawCostMese(root) {
    const box = root.querySelector('[data-c="cost_mese"]');
    if (!box) return;
    const s = this._st(this._sid("storico_giornaliero"));
    const mesi = (s && s.attributes.mesi) ? s.attributes.mesi : {};
    const rows = [];
    Object.keys(mesi).sort().forEach((y) => {
      Object.keys(mesi[y]).sort().forEach((m) => {
        rows.push({ l: m + "/" + y.slice(2), v: parseFloat(mesi[y][m].costo) || 0 });
      });
    });
    this._svgBars(box, rows, "€", "mese");
  }

  _drawRisparmio(root) {
    const box = root.querySelector('[data-c="risp_cmp"]');
    if (!box) return;
    const s = this._sensorByPrefix("risparmio_totale_vs");
    const a = s && s.attributes ? s.attributes : {};
    const rows = [
      { l: _ui("Termica"), v: parseFloat(a.termica_totale) || 0, color: "#f97316" },
      { l: _ui("Elettrica"), v: parseFloat(a.elettrico_totale) || 0, color: "#3ea6ff" },
      { l: _ui("Netto"), v: parseFloat(a.netto) || 0, color: a.netto >= 0 ? "#22c55e" : "#ef4444" },
    ];
    if (!rows.some((r) => r.v > 0)) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun dato risparmio.")}</div>`; return; }
    this._svgBars(box, rows, "€", "");
  }

  _drawOrari(root) {
    const box = root.querySelector('[data-c="orari"]');
    if (!box) return;
    const s = this._st(this._sid("viaggi_recenti"));
    const trips = (s && Array.isArray(s.attributes.trips)) ? s.attributes.trips : [];
    if (!trips.length) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Nessun viaggio.")}</div>`; return; }
    const byH = {};
    trips.forEach((t) => {
      const h = parseInt(String(t.ora_inizio || "").split(":")[0], 10);
      if (!isNaN(h) && h >= 0 && h < 24) byH[h] = (byH[h] || 0) + 1;
    });
    const rows = [];
    for (let h = 0; h < 24; h++) {
      if (byH[h]) rows.push({ l: String(h).padStart(2, "0"), v: byH[h], u: " viaggi", dec: 0 });
    }
    this._svgBars(box, rows, "n. viaggi", "ora di partenza");
  }

  _drawRange(root) {
    const box = root.querySelector('[data-c="range_cmp"]');
    if (!box) return;
    const st = this._st(this._sid("statistiche_viaggi"));
    // Dichiarato = WLTP costruttore a 100% batteria (sensore autonomia residua = fallback)
    const wl = st ? parseFloat(this._attrAny(st, ["wltp_km", "wltp"])) : NaN;
    const declared = wl > 0 ? wl
      : this._num(this._ov("range"), this._car("sensor", "range_electric"), this._sid("autonomia_della_batteria"));
    // Reale = capacità ÷ MEDIA kWh/100km di TUTTI i viaggi (fallback: sensore live)
    const avg = st ? parseFloat(this._attrAny(st, ["efficienza_media", "kwh_per_100km"])) : NaN;
    const kwh100 = avg > 0 ? avg : this._num(this._sid("kwh_per_100km"));
    const cap = this._num(this._nid("capacita_batteria")) || parseFloat(this._cfg.capacity) || 60;
    const real = kwh100 && kwh100 > 0 ? (cap / kwh100) * 100 : null;
    const okD = declared !== null && declared !== undefined && !isNaN(declared);
    if (!okD && real === null) { box.innerHTML = `<div style="color:var(--muted);font-size:12px;padding:10px">${_ui("Dati insufficienti.")}</div>`; return; }
    const cell = (label, val, color, sub, right) =>
      `<div style="flex:1;min-width:0;padding:10px 12px;border-radius:10px;background:rgba(128,128,128,.10);text-align:${right ? "right" : "left"}">
         <div style="font-size:11px;color:var(--muted)">${label}</div>
         <div style="font-size:28px;font-weight:700;color:${color};line-height:1.3">${this._i(val)}<span style="font-size:13px;font-weight:400;color:var(--muted)"> km</span></div>
         <div style="font-size:11px;color:var(--muted)">${sub}</div>
       </div>`;
    // sinistra = reale (dalla media di tutti i viaggi), destra = dichiarato WLTP casa madre
    let html = `<div style="display:flex;gap:10px;align-items:stretch">`;
    if (real !== null) html += cell("Reale · media viaggi", real, "#22c55e",
      (kwh100 > 0 ? this._fmt(kwh100, 1) + " kWh/100km · " : "") + this._fmt(cap, 0) + " kWh", false);
    if (okD) html += cell("Dichiarato · WLTP", declared, "#3ea6ff", "casa madre al 100%", true);
    html += `</div>`;
    box.innerHTML = html;
  }

  _drawPrezzoMese(root) {
    const box = root.querySelector('[data-c="prezzo_mese"]');
    if (!box) return;
    const s = this._st(this._sid("storico_giornaliero"));
    const mesi = (s && s.attributes.mesi) ? s.attributes.mesi : {};
    const rows = [];
    Object.keys(mesi).sort().forEach((y) => {
      Object.keys(mesi[y]).sort().forEach((m) => {
        const d = mesi[y][m];
        const kwh = parseFloat(d.kwh) || 0;
        const costo = parseFloat(d.costo) || 0;
        if (kwh > 0) rows.push({ l: m + "/" + y.slice(2),
          v: Math.ceil((costo / kwh) * 100 - 1e-9) / 100, dec: 2 });
      });
    });
    this._svgBars(box, rows, "€/kWh", "mese");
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
    const set = (k, v) => root.querySelectorAll(`[data-l="${k}"]`).forEach((el) => { el.textContent = v; });
    const pct = (k, v) => root.querySelectorAll(`[data-l="${k}"]`).forEach((el) => { el.style.width = Math.max(0, Math.min(100, Number(v) || 0)) + "%"; });
    const src = String(a.fonte || "reserve");
    const camp = Number(a.campioni || 0);
    const attivo = a.notifica_attiva === true;
    const kwh = Number(a.kwh_mancanti || 0);
    let stKey = "pronto";
    if (!attivo) stKey = "disattivo";
    else if (camp < 3) stKey = "in_apprendimento";
    else if (kwh > 1) stKey = "da_caricare";
    set("status", _t("lrn_st_" + stKey, stKey));
    set("samples", camp + "/3");
    pct("learnbar", camp / 3 * 100);
    set("reserve", _t("lrn_reserve", "Riserva km") + ": " + String(this._cfg.reserve_km ?? 50));
    const week = Array.isArray(a.settimana) ? a.settimana : [];
    const GIORNI = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
    const tb = root.querySelector('[data-l="week"]');
    if (tb) tb.innerHTML = week.map((w) => {
      const wd = Number(w.weekday || 0);
      const h = Number(w.departure_hour || 0);
      const hh = String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.round((h % 1) * 60)).padStart(2, "0");
      const sTxt = String(w.source || (Number(w.samples || 0) >= 3 ? "learned" : "reserve"));
      return `<tr><td>${_esc(GIORNI[wd] || wd)}</td><td>${this._fmtDist(w.km_p80 || w.km_median || 0, 0)} ${this._distUnit()}</td><td>${h ? hh : "—"}</td><td>${Number(w.samples || 0)}</td><td><span class="badge">${_esc(_t("lrn_src_" + sTxt, sTxt))}</span></td></tr>`;
    }).join("") || `<tr><td colspan="5" style="color:var(--muted)">${_t("lrn_nessun_dato", "Nessun dato")}</td></tr>`;
    set("next", a.partenza_prevista ? String(a.partenza_prevista).slice(5, 16).replace("T", " ") : "—");
    set("source", _t("lrn_src_" + src, src));
    set("missing", this._fmt(kwh, 1) + " kWh");
    set("target", this._fmt(a.target_soc || 0, 0) + "%");
    const socSt = this._st(this._sid("batteria"));
    const soc = socSt ? parseFloat(String(socSt.state).replace(",", ".")) : 0;
    pct("socbar", Number(a.target_soc || 0) ? soc / Number(a.target_soc) * 100 : 0);
    set("last_evening", a.ultimo_avviso ? String(a.ultimo_avviso).slice(5, 16).replace("T", " ") : "—");
    set("last_now", a.ultimo_carica_ora ? String(a.ultimo_carica_ora).slice(5, 16).replace("T", " ") : "—");
    const plug = a.spina;
    set("plug", _t("lrn_plug_" + (plug === true ? "true" : plug === false ? "false" : "null"), String(plug)));
    const acc = Number(sh && sh.state !== "unavailable" && sh.state !== "unknown" ? parseFloat(String(sh.state).replace(",", ".")) : 0);
    set("shadow", this._fmt(acc, 0) + "% · " + Number(sa.giorni || 0) + " gg · " + Number(sa.quarti || 0) + " quarti");
    pct("shadowbar", acc);
    set("tile", _t("lrn_st_" + stKey, stKey));
    set("tile2", a.partenza_prevista ? _t("lrn_next", "Prossima partenza") + ": " + String(a.partenza_prevista).slice(5, 16).replace("T", " ") : "");
  }

  _drawSavings(root) {
    const s = this._sensorByPrefix("risparmio_totale_vs");
    const a = s && s.attributes ? s.attributes : null;
    const money = (k, v) => root.querySelectorAll(`[data-sv="${k}"]`).forEach((el) => {
      el.textContent = (v === null || v === undefined || isNaN(v)) ? "—" : this._fmt(v, 2);
    });
    const bar = root.querySelector('[data-c="bar-risp"]');
    const keys = ["t_carb", "e_ric", "d_carb", "e_pre", "pre_kwh", "t_tag", "e_tag", "d_tag",
                  "t_bollo", "e_bollo", "d_bollo", "t_tot", "e_tot", "d_tot", "fv_eur", "fv_kwh"];
    if (!a || !a.termica || !a.elettrica) {
      keys.forEach((k) => money(k, null));
      root.querySelectorAll('[data-sv="km"]').forEach((el) => { el.textContent = "—"; });
      root.querySelectorAll('[data-sv="prezzo"]').forEach((el) => { el.textContent = "—"; });
      if (bar) bar.innerHTML = `<div style="color:var(--muted);font-size:12px">${_ui("Attiva il confronto con l'auto termica in")} <b>${_ui("Configura → Risparmi")}</b>.</div>`;
      return;
    }
    const t = a.termica, e = a.elettrica;
    money("t_carb", t.carburante); money("e_ric", e.ricariche);
    money("e_pre", e.ricariche_pre);
    root.querySelectorAll('[data-sv="pre_kwh"]').forEach((el) => { el.textContent = this._fmt(a.pre_kwh || 0, 1); });
    money("d_carb", (t.carburante || 0) - (e.ricariche || 0));
    money("t_tag", t.tagliandi); money("e_tag", e.tagliandi);
    money("d_tag", (t.tagliandi || 0) - (e.tagliandi || 0));
    money("t_bollo", t.bollo); money("e_bollo", e.bollo);
    money("d_bollo", (t.bollo || 0) - (e.bollo || 0));
    const di = a.da_installazione;
    money("t_tot", t.totale); money("e_tot", e.totale); money("d_tot", di && di.differenza !== null && di.differenza !== undefined ? di.differenza : a.differenza);
    money("fv_eur", a.fv_eur); money("fv_kwh", a.fv_kwh);
    // confronto "da installazione" (solo dati reali)
    money("i_diff", di ? di.differenza : null);
    money("i_term", di ? di.termica : null);
    money("i_ele", di ? di.elettrica : null);
    root.querySelectorAll('[data-sv="i_km"]').forEach((el) => { el.textContent = di ? this._i(di.km) : "—"; });
    root.querySelectorAll('[data-sv="i_date"]').forEach((el) => { el.textContent = a.install_date || "—"; });
    // avviso: senza i valori dichiarati il confronto "da sempre" è gonfiato
    root.querySelectorAll('[data-sv="warn_sempre"]').forEach((el) => {
      const senzaDichiarati = !a.pre_eur || a.pre_eur <= 0;
      const autoGiaPercorsa = !!(a.install_odometer && a.install_odometer > 0);
      el.textContent = (senzaDichiarati && autoGiaPercorsa)
        ? _ui("⚠️ Mancano i kWh/€ caricati prima: questo valore è gonfiato (le ricariche fatte prima non sono contate). Compila Configura → Prezzi.")
        : "";
    });
    root.querySelectorAll('[data-sv="km"]').forEach((el) => { el.textContent = this._i((a.install_odometer === 0 && typeof di !== "undefined" && di) ? di.km : a.km_totali); });
    root.querySelectorAll('[data-sv="prezzo"]').forEach((el) => {
      el.textContent = (a.prezzo_termico === null || a.prezzo_termico === undefined)
        ? "—" : this._fmt(a.prezzo_termico, 2);
    });
    if (bar) {
      const max = Math.max(t.totale || 0, e.totale || 0, 1);
      const row = (label, val, color) => `
        <div style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;font-size:12.5px"><span>${label}</span><b>${this._fmtMoney(val, 2)} ${this._moneyUnit()}</b></div>
          <div style="height:14px;border-radius:7px;background:var(--panel2);margin-top:5px;overflow:hidden">
            <i style="display:block;height:14px;border-radius:7px;width:${Math.max(3, ((val || 0) / max) * 100)}%;background:${color}"></i></div>
        </div>`;
      bar.innerHTML = row("🔴 Auto termica", t.totale, "#e05555")
        + row("🟢 Auto elettrica", e.totale, "#22c55e")
        + `<div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between">
             <b>💚 Risparmio</b><b style="color:var(--accent);font-size:19px">${this._fmtMoney(di && di.differenza !== null && di.differenza !== undefined ? di.differenza : a.differenza, 2)} ${this._moneyUnit()}</b></div>`;
    }
  }
  _wb_state_txt() {
    const p = this._num(this._sid("wallbox_potenza"), "sensor.wallbox_instant_power", this._car("sensor", "battery_charger_power"));
    if (p !== null) return p > 0 ? `${this._fmt(p, 2)} kW` : "Inattiva";
    const b = this._st(this._sid("wallbox"), `binary_sensor.wallbox_${this._cfg.car}`, this._car("binary_sensor", "wallbox"), this._car("binary_sensor", "charging"));
    if (!b) return "—";
    const v = this._slug(b.state);
    return v === "on" || v === "charging" || v === "in_carica" ? _t("wb_attiva", "Wallbox attiva") : _t("state_scollegata", "Scollegata");
  }
  _last7() {
    const cands = [this._sid("storico_giornaliero"), this._sid("trip_history"), "sensor.megane_trip_history"];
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
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const row = arr.find((r) => String(r.data || r.giorno || r.date || r.name || "").startsWith(key));
      const km = row ? parseFloat(row.km ?? row.km_percorsi ?? row.chilometri ?? 0) || 0 : 0;
      const kwh = row ? parseFloat(row.kwh ?? row.kwh_consumati ?? 0) || 0 : 0;
      const eff = row ? parseFloat(row.kwh_per_100km ?? row.efficienza ?? row.eff ?? 0) || 0 : 0;
      const pct = row ? parseFloat(row.pct ?? row.batteria_pct ?? 0) || 0 : 0;
      out.push({ label: d.toLocaleDateString(_loc(), { weekday: "narrow" }), km, kwh, eff, pct });
    }
    return out;
  }
  _drawBars(box, data) {
    if (!box) return;
    const max = Math.max(1, ...data.map((d) => d.km));
    const totKwh = data.reduce((a, d) => a + d.kwh, 0);
    const totKm = data.reduce((a, d) => a + d.km, 0);
    const media = totKm > 0 && totKwh > 0 ? totKm / totKwh : 0;
    box.parentElement.querySelectorAll("[data-c='bars7-head']").forEach((el) => el.remove());
    const head = document.createElement("div");
    head.dataset.c = "bars7-head";
    head.style.cssText = "font-size:11.5px;color:var(--muted);margin-bottom:8px";
    head.textContent = `7 ${_ui("giorni")}: ${this._i(this._distV(totKm))} ${this._distUnit()} · ${this._fmt(totKwh, 1)} kWh` +
      (media > 0 ? ` · media ${this._fmt(media, 2)} km/kWh` : "");
    box.parentElement.insertBefore(head, box);
    box.innerHTML = data.map((d) => {
      const h = d.km > 0 ? Math.round((d.km / max) * 100) : 2;
      const tip = `${d.km} km · ${this._fmt(d.kwh, 2)} kWh · ${this._fmt(d.eff, 1)} kWh/100km${d.pct ? " · " + d.pct + "% usata" : ""}`;
      return `<div title="${tip}" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;height:100%">
        <span style="font-size:10px;font-weight:700;color:var(--txt)">${d.km > 0 ? Math.round(d.km) : ""}</span>
        <div style="width:100%;background:var(--accent);opacity:.85;border-radius:4px 4px 0 0;height:${h}%"></div>
        <span style="font-size:10px;color:var(--muted)">${d.label}</span></div>`;
    }).join("");
  }
  _rowsOf(state, keys) {
    const list = this._list(state ? state.entity_id : "");
    return list;
  }
  _tableRotte(root) {
    const tb = root.querySelector('[data-c="tab-rotte"]');
    if (!tb) return;
    const trips = this._list(this._sid("archivio_viaggi"), this._sid("viaggi_recenti"));
    const selY = root.querySelector('[data-rf="year"]');
    const selM = root.querySelector('[data-rfm="month"]');
    const years = [...new Set(trips.map((r) => String(r.data || "").slice(0, 4)).filter(Boolean))].sort().reverse();
    if (selY && (selY.dataset.sig || "") !== years.join("|")) {
      selY.dataset.sig = years.join("|");
      const cur = selY.value;
      selY.innerHTML = `<option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option>` + years.map((y) => `<option value="${y}">${y}</option>`).join("");
      selY.value = cur;
    }
    if (selM && !selM.dataset.done) {
      selM.dataset.done = "1";
      selM.innerHTML = `<option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option>` + NOMI_MESI().map((n, i) => `<option value="${String(i + 1).padStart(2, "0")}">${n}</option>`).join("");
    }
    const fy = selY ? selY.value : "";
    const fm = selM ? selM.value : "";
    const groups = {};
    trips.forEach((r) => {
      const d = String(r.data || "");
      if (fy && d.slice(0, 4) !== fy) return;
      if (fm && d.slice(5, 7) !== fm) return;
      const key = `${this._zn(r.zona_partenza ?? r.ricarica_precedente)} → ${this._zn(r.zona_arrivo)}`;
      const g = groups[key] = groups[key] || { n: 0, km: 0, kwh: 0, costo: 0 };
      g.n += 1;
      g.km += parseFloat(r.km || 0) || 0;
      g.kwh += Math.abs(parseFloat(r.kwh_consumati ?? r.kwh ?? 0)) || 0;
      g.costo += parseFloat(r.costo_stimato ?? r.costo ?? 0) || 0;
    });
    const rows = Object.entries(groups).sort((a, b) => b[1].km - a[1].km);
    tb.innerHTML = rows.map(([k, g]) => {
      const eff = g.km > 0 ? g.kwh / g.km * 100 : 0;
      return `<tr><td>${_esc(k)}</td><td>${g.n}</td><td>${this._i(g.km)}</td><td>${this._fmtMoney(g.kwh, 1)} ${this._moneyUnit()}</td>
        <td><span class="badge">${this._fmtMoney(eff, 1)} ${this._moneyUnit()}</span></td><td>${this._fmtMoney(g.costo, 2)} ${this._moneyUnit()}</td></tr>`;
    }).join("") || `<tr><td colspan="6" style="color:var(--muted)">${_ui("Nessun dato per il filtro")}</td></tr>`;
  }
  _tableMesi(root) {
    const box = root.querySelector('[data-c="tab-mesi"]');
    if (!box) return;
    const st = this._st(this._sid("storico_giornaliero"));
    const mesi = st && st.attributes ? st.attributes.mesi : null;
    if (!mesi || !Object.keys(mesi).length) {
      box.innerHTML = `<div style="color:var(--muted)">${_ui("Nessuno storico mensile ancora")}</div>`;
      return;
    }
    const now = new Date();
    const curY = String(now.getFullYear());
    const curM = String(now.getMonth() + 1).padStart(2, "0");
    // selettore anno
    const selY = root.querySelector('[data-myear="year"]');
    const anni = Object.keys(mesi).sort().reverse();
    if (selY && (selY.dataset.sig || "") !== anni.join("|")) {
      selY.dataset.sig = anni.join("|");
      const cur = selY.value;
      selY.innerHTML = `<option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option>` +
        anni.map((y) => `<option value="${y}">${y}</option>`).join("");
      selY.value = anni.includes(cur) ? cur : "";
    }
    const fY = selY ? selY.value : "";
    // stato aperto/chiuso ricordato: senza questo il re-render riapre tutto da solo
    const opened = (this._mesiOpen = this._mesiOpen || {});
    const op = (k) => (opened[k] === false ? "" : "open");
    box.innerHTML = anni.filter((y) => !fY || y === fY).map((y) => {
      const mm = mesi[y] || {};
      let tC = 0, tK = 0, tKm = 0, tFv = 0, tBat = 0, tPub = 0;
      const rows = NOMI_MESI().map((nome, i) => {
        const m = String(i + 1).padStart(2, "0");
        const r = mm[m];
        const futuro = y > curY || (y === curY && m > curM);
        const c = r ? r.costo : 0, k = r ? r.kwh : 0, km = r ? r.km : 0;
        const fv = r ? (r.fv || 0) : 0, bat = r ? (r.batteria || 0) : 0, pub = r ? (r.pubblica || 0) : 0;
        tC += c; tK += k; tKm += km; tFv += fv; tBat += bat; tPub += pub;
        return `<tr><td>${nome}</td><td>${r ? this._fmt(c, 2) + " €" : (futuro ? "" : "0,00 €")}</td>
          <td>${r ? this._fmt(k, 1) + " kWh" : (futuro ? "" : "0,0 kWh")}</td>
          <td>${r ? this._fmt(fv, 1) + " kWh" : (futuro ? "" : "0,0 kWh")}</td>
          <td>${r ? this._fmt(bat, 1) + " kWh" : (futuro ? "" : "0,0 kWh")}</td>
          <td>${r ? this._fmt(pub, 1) + " kWh" : (futuro ? "" : "0,0 kWh")}</td>
          <td>${r && km ? this._i(this._distV(km)) + " " + this._distUnit() : (futuro ? "attesa" : "0 km")}</td></tr>`;
      }).join("");
      return `<details class="anno" data-mk="${y}" ${op(y)}><summary><span class="tr">${y} · ${this._fmtMoney(tC, 2)} ${this._moneyUnit()} · ${this._fmt(tK, 1)} kWh · ${_ui("FV")} ${this._fmtMoney(tFv, 1)} ${this._moneyUnit()} · ${_ui("Bat")} ${this._fmtMoney(tBat, 1)} ${this._moneyUnit()} · ${_ui("Pub")} ${this._fmtMoney(tPub, 1)} ${this._moneyUnit()} · ${this._i(this._distV(tKm))} ${this._distUnit()}</span></summary>
        <table><tr><th>Mese</th><th>Costo</th><th>Ricaricati</th><th>Ricariche FV</th><th>Batteria FV</th><th>Ricariche Pubbliche</th><th>KM</th></tr>${rows}
        <tr class="totrow"><td>${_ui("TOTALE")}</td><td>${this._fmtMoney(tC, 2)} ${this._moneyUnit()}</td><td>${this._fmt(tK, 1)} kWh</td><td>${this._fmt(tFv, 1)} kWh</td><td>${this._fmt(tBat, 1)} kWh</td><td>${this._fmt(tPub, 1)} kWh</td><td>${this._i(this._distV(tKm))} ${this._distUnit()}</td></tr></table></details>`;
    }).join("") || `<div style="color:var(--muted)">${_ui("Nessun dato per l'anno scelto")}</div>`;
    box.querySelectorAll("details[data-mk]").forEach((d) => {
      d.addEventListener("toggle", () => { this._mesiOpen[d.dataset.mk] = d.open; });
    });
  }
  _tableViaggi(root) {
    const s = this._st(this._sid("viaggi_recenti"));
    let rows = this._list(s ? s.entity_id : "");
    if (!rows.length) {
      // fallback: core Renault espone sensor.<car>_trip_history.attributes.days
      const th = this._st(this._sid("trip_history"), "sensor.megane_trip_history");
      const days = th && Array.isArray(th.attributes.days) ? th.attributes.days : [];
      rows = days.map((d) => ({
        data: d.date, ora_inizio: null, km: d.km, batteria_delta: d.battery_pct,
        kwh: d.kwh, kwh_per_100km: d.kwh_100, costo_stimato: NaN, zona_partenza: null,
      }));
    }
    const tq = (this._tq || "").trim().toLowerCase();
    if (tq) {
      rows = rows.filter((r) => `${r.data || ""} ${r.zona_partenza || ""} ${r.zona_arrivo || ""} ${r.luogo_partenza || ""} ${r.luogo_arrivo || ""} ${r.paese_partenza || ""} ${r.paese_arrivo || ""} ${r.note || ""}`.toLowerCase().includes(tq));
    }
    const tb = root.querySelector('[data-c="tab-viaggi"]');
    if (!tb) return;
    const selY = root.querySelector('[data-tf="year"]');
    const selM = root.querySelector('[data-tfm="month"]');
    const years = [...new Set(rows.map((r) => String(r.data || "").slice(0, 4)).filter(Boolean))].sort().reverse();
    if (selY && (selY.dataset.sig || "") !== years.join("|")) {
      selY.dataset.sig = years.join("|");
      const cur = selY.value;
      selY.innerHTML = `<option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option>` + years.map((y) => `<option value="${y}">${y}</option>`).join("");
      // default: anno corrente (se presente nei dati)
      const thisY = String(new Date().getFullYear());
      selY.value = cur || (years.includes(thisY) ? thisY : "");
    }
    if (selM && !selM.dataset.done) {
      selM.dataset.done = "1";
      selM.innerHTML = `<option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option>` + NOMI_MESI().map((n, i) => `<option value="${String(i + 1).padStart(2, "0")}">${n}</option>`).join("");
      // default: mese corrente
      selM.value = String(new Date().getMonth() + 1).padStart(2, "0");
    }
    const fy = selY ? selY.value : "";
    const fm = selM ? selM.value : "";
    const from = (root.querySelector('[data-tfd="from"]') || {}).value || "";
    const to = (root.querySelector('[data-tfd="to"]') || {}).value || "";
    const vis = rows.filter((r) => {
      const dd = String(r.data || "");
      if (fy && dd.slice(0, 4) !== fy) return false;
      if (fm && dd.slice(5, 7) !== fm) return false;
      if (from && dd < from) return false;
      if (to && dd > to) return false;
      return true;
    });
    tb.innerHTML = vis.slice(0, 30).map((r) => {
      const eff = r.kwh_per_100km ?? r.efficienza ?? r.eff;
      const d = r.batteria_delta ?? r.delta_soc;
      const soc = (r.batteria_inizio != null && r.batteria_fine != null)
        ? `${Math.round(r.batteria_inizio)}% → ${Math.round(r.batteria_fine)}%`
        : (d !== undefined && d !== null ? d + "%" : "—");
      return `<tr><td>${this._d(r.data)}</td>        <td>${r.stima_orario ? "≈ " : ""}${r.ora_inizio ?? "—"}${r.ora_fine ? "–" + r.ora_fine : ""}</td>
        <td><b>${this._fmtDist(parseFloat(r.km ?? r.chilometri ?? 0), 1)} ${this._distUnit()}</b></td>
        <td>${soc}</td><td>${d !== undefined && d !== null ? d + "%" : "—"}</td><td>${this._fmt(parseFloat(r.kwh_consumati ?? r.kwh ?? 0), 2)} kWh</td>
        <td><span class="badge">${this._fmtEff(parseFloat(eff ?? 0), 1)} ${this._effUnit()}</span></td>
        <td>${this._fmtMoney(parseFloat(r.costo_stimato ?? r.costo ?? 0), 2)} ${this._moneyUnit()}</td>
        <td>${_esc(this._zn(r.zona_partenza ?? r.ricarica_precedente))}${r.luogo_partenza ? `<br><span style="color:var(--muted);font-size:11px">${_esc(r.luogo_partenza)}${r.paese_partenza ? " · " + _esc(r.paese_partenza) : ""}</span>` : ""}</td>
        <td>${_esc(this._zn(r.zona_arrivo))}${r.luogo_arrivo ? `<br><span style="color:var(--muted);font-size:11px">${_esc(r.luogo_arrivo)}${r.paese_arrivo ? " · " + _esc(r.paese_arrivo) : ""}</span>` : ""}</td></tr>`;
    }).join("") || `<tr><td colspan="10" style="color:var(--muted)">${_ui("Nessun viaggio per il filtro scelto")}</td></tr>`;
  }
  /** carica una ricarica nel form "Aggiungi ricarica manuale" e passa in modalità modifica */
  _editCharge(id) {
    const rows = this._list(this._sid("lista_ricariche"));
    const r = rows.find((x) => String(x.id) === String(id));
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
    const btn = this.shadowRoot.querySelector('[data-cmd="add_charge_manual"]');
    if (btn) {
      btn.textContent = _t("btn_save_charge", "💾 Salva modifiche");
      const card = btn.closest ? btn.closest(".card") : null;
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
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
      const d = String(r.data || "");
      if (d) byDay[d] = (byDay[d] || 0) + (parseFloat(r.kwh ?? r.energia ?? 0) || 0);
    });
    if (this._ricMon === undefined) this._ricMon = localStorage.getItem("rec_ric_mon") || "";
    if (this._ricDay === undefined) this._ricDay = localStorage.getItem("rec_ric_day") || null;
    const now = new Date();
    if (!this._ricMon) this._ricMon = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const [y, m] = this._ricMon.split("-").map(Number);
    const startDow = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const days = new Date(y, m, 0).getDate();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    let cells = "";
    for (let i = 0; i < startDow; i++) cells += "<div></div>";
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const kwh = byDay[key];
      const sel = key === this._ricDay;
      const isToday = key === today;
      const bg = sel ? "background:var(--accent);color:#fff" : (isToday ? "outline:1px solid var(--accent)" : "");
      cells += `<div data-rday="${key}" title="${kwh ? kwh.toFixed(1) + " kWh" : ""}" style="cursor:pointer;padding:3px 1px;text-align:center;border-radius:8px;font-size:11.5px;${bg}">${d}${kwh ? `<br><span style="font-size:9px;color:${sel ? "#fff" : "var(--muted)"}">${kwh.toFixed(0)}</span>` : ""}</div>`;
    }
    const mesi = NOMI_MESI();
    box.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
        <span class="chip" data-rcal="prev" style="cursor:pointer">‹</span>
        <b style="font-size:12.5px">${mesi[(m - 1) % 12]} ${y}</b>
        <span class="chip" data-rcal="next" style="cursor:pointer">›</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;font-size:10px;color:var(--muted);text-align:center">
        ${["L", "M", "M", "G", "V", "S", "D"].map((x) => `<div>${x}</div>`).join("")}
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px">${cells}</div>
      <div style="margin-top:6px;text-align:right">
        <span class="chip" data-rcal="today" style="cursor:pointer">${_t("cal_today", "Oggi")}</span>
        ${this._ricDay ? `<span class="chip" data-rcal="clear" style="cursor:pointer">✖</span>` : ""}
      </div>`;
  }
  _tableRicariche(root) {
    let rows = this._list(this._sid("lista_ricariche"));
    const q = (this._ricQ || "").trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) => `${r.tipo || ""} ${r.note || ""} ${r.luogo || ""} ${r.paese || ""} ${r.data || ""}`.toLowerCase().includes(q));
    }
    if (this._ricDay) rows = rows.filter((r) => String(r.data || "") === this._ricDay);
    const tb = root.querySelector('[data-c="tab-ricariche"]');
    if (!tb) return;
    const vis = rows.slice(0, (q || this._ricDay) ? 60 : 30);
    const cells = vis.map((r) => {
      const dm = parseFloat(r.durata_min ?? r.durata ?? 0);
      const dur = dm > 0 ? this._fmt(dm / 60, 1) + " h" : "—";
      const dsoc = (r.soc_end !== undefined && r.soc_start !== undefined) ? "+" + Math.round(r.soc_end - r.soc_start) + "%" : "—";
      return `<tr><td>${this._d(r.data)}${r.ora_inizio ? " · " + r.ora_inizio : ""}</td>
        <td>${_esc(r.tipo ?? "—")}${r.zona && r.zona !== r.tipo && !["Fuori", "—"].includes(r.zona) ? `<br><span style="color:var(--muted);font-size:11px">🗺️ ${_esc(r.zona)}</span>` : ""}${r.note ? `<br><span style="color:var(--muted);font-size:11px">${_esc(r.note)}</span>` : ""}${r.luogo ? `<br><span style="color:var(--muted);font-size:11px">📍 ${_esc(r.luogo)}${r.paese ? " · " + _esc(r.paese) : ""}</span>` : ""}</td><td>${dur}</td>
        <td><b>${dsoc}</b></td>
        <td>${this._fmt(parseFloat(r.kwh ?? r.energia ?? 0), 2)} kWh</td>
        <td>${this._fmt(parseFloat(r.potenza_media_kw ?? r.kw_medio ?? 0), 2)} kW</td>
        <td>${this._fmtMoney(parseFloat(r.kwh > 0 ? r.costo / r.kwh : NaN), 3)} ${this._moneyUnit()}</td>
        <td><b>${this._fmtMoney(parseFloat(r.costo ?? 0), 2)} ${this._moneyUnit()}</b></td>
        <td style="white-space:nowrap">${r.id != null ? `${r._merged ? `<span class="dchip" data-csplit="${r.id}" title="${_t("ttl_split_charge", "Separa")}">✂️</span> ` : ""}<span class="dchip" data-cedit="${r.id}" title="${_t("ttl_edit_charge", "Modifica")}">✏️</span> <span class="dchip" data-cdel="${r.id}" title="${_t("ttl_del_charge", "Elimina")}">🗑</span>` : ""}</td></tr>`;
    });
    if (vis.length) {
      const totKwh = vis.reduce((a, r) => a + (parseFloat(r.kwh ?? r.energia ?? 0) || 0), 0);
      const totCost = vis.reduce((a, r) => a + (parseFloat(r.costo ?? 0) || 0), 0);
      cells.push(`<tr class="totrow"><td colspan="4" style="color:var(--muted);font-weight:700">${_ui("TOTALE")} (${vis.length})</td><td><b>${this._fmt(totKwh, 2)} kWh</b></td><td></td><td></td><td><b>${this._fmtMoney(totCost, 2)} ${this._moneyUnit()}</b></td><td></td></tr>`);
    }
    tb.innerHTML = cells.join("") || `<tr><td colspan="9" style="color:var(--muted)">${_ui("Nessuna ricarica registrata")}</td></tr>`;
  }
  _tableSalute(root) {
    const rows = this._list(this._sid("lista_ricariche"));
    const tb = root.querySelector('[data-c="tab-salute"]');
    if (!tb) return;
    tb.innerHTML = rows.slice(0, 6).map((r) => {
      const rete = parseFloat(r.rete_kwh ?? r.kwh ?? 0);
      const batt = parseFloat(r.batteria_kwh ?? 0) || (rete > 0 ? NaN : 0);
      const eff = r.efficienza !== undefined ? parseFloat(r.efficienza) : (rete > 0 && !isNaN(batt) ? batt / rete * 100 : NaN);
      const dsoc = (r.soc_end !== undefined && r.soc_start !== undefined) ? "+" + Math.round(r.soc_end - r.soc_start) + "%" : "—";
      return `<tr><td>${this._d(r.data)}</td><td>${dsoc}</td>
        <td>${this._fmt(rete, 2)} kWh</td><td>${isNaN(batt) ? "?" : this._fmt(batt, 2) + " kWh"}</td>
        <td><span class="badge">${isNaN(eff) ? "?" : this._fmt(eff, 1) + "%"}</span></td></tr>`;
    }).join("") || `<tr><td colspan="5" style="color:var(--muted)">${_ui("Nessuna sessione")}</td></tr>`;
  }
  _treeViaggi(root) {
    const box = root.querySelector('[data-c="tree"]');
    if (!box) return;
    const arch = this._st(this._sid("archivio_viaggi"), this._sid("storico_giornaliero"));
    let rows = this._list(arch ? arch.entity_id : "");
    if (!rows.length) {
      const th = this._st(this._sid("trip_history"), "sensor.megane_trip_history");
      const days = th && Array.isArray(th.attributes.days) ? th.attributes.days : [];
      rows = days.map((d) => ({ data: d.date, km: d.km, kwh_per_100km: d.kwh_100, costo_stimato: null }));
    }
    if (!rows.length) { box.innerHTML = `<div style="color:var(--muted)">${_ui("Archivio viaggi vuoto")}</div>`; return; }
    // aggrega per giorno
    const byDay = {};
    rows.forEach((r) => {
      const d = String(r.data || "");
      if (!d) return;
      const g = byDay[d] = byDay[d] || { data: d, km: 0, kwh: 0, peso_eff: 0, n_eff: 0, costo: 0 };
      g.km += parseFloat(r.km || 0) || 0;
      g.kwh += parseFloat(r.kwh_consumati ?? r.kwh ?? 0) || 0;
      const c = parseFloat(r.costo_stimato ?? r.costo ?? 0);
      if (!isNaN(c)) g.costo += c;
      const e = parseFloat(r.kwh_per_100km ?? r.efficienza ?? 0);
      if (!isNaN(e) && e > 0) { g.peso_eff += e; g.n_eff += 1; }
    });
    const days = Object.values(byDay).sort((a, b) => String(b.data).localeCompare(String(a.data)));
    const tree = {};
    days.forEach((r) => {
      const d = String(r.data);
      const y = d.slice(0, 4) || "—", m = d.slice(5, 7) || "—";
      (tree[y] = tree[y] || {})[m] = (tree[y][m] || []).concat(r);
    });
    const effOf = (day) => day.n_eff ? (day.peso_eff / day.n_eff) : NaN;
    // stato aperto/chiuso ricordato per chiave: il re-render non riapre più i rami chiusi
    const opened = (this._treeOpen = this._treeOpen || {});
    // solo l'ULTIMO mese presente in archivio resta espanso: con tutti i mesi aperti
    // l'albero diventava lunghissimo. Gli anni sono contenitori sempre aperti, un'apertura
    // manuale di un mese viene ricordata.
    const _ys = Object.keys(tree).sort((a, b) => b.localeCompare(a));
    const _lastY = _ys[0] || "";
    const _ms = _lastY ? Object.keys(tree[_lastY]).sort((a, b) => b.localeCompare(a)) : [];
    const lastKey = _ms.length ? `${_lastY}-${_ms[0]}` : "";
    const op = (k, dflt) => {
      if (opened[k] === true) return "open";
      if (opened[k] === false) return "";
      return dflt ? "open" : "";
    };
    box.innerHTML = Object.entries(tree).sort((a, b) => b[0].localeCompare(a[0])).map(([y, mesi]) => {
      const tot = Object.values(mesi).flat();
      const km = tot.reduce((a, r) => a + r.km, 0);
      return `<details class="anno" data-tk="${y}" ${op(y, true)}>
        <summary>▼ ${y} <span class="tr">${tot.length} ${_pl(tot.length, "giorni")} · <b>${this._i(this._distV(km))} ${this._distUnit()}</b></span></summary>
        ${Object.entries(mesi).sort((a, b) => b[0].localeCompare(a[0])).map(([m, rs]) => {
          const kmM = rs.reduce((a, r) => a + r.km, 0);
          const nm = NOMI_MESI()[parseInt(m, 10) - 1] || m;
          return `<details class="mese" data-tk="${y}-${m}" ${op(`${y}-${m}`, `${y}-${m}` === lastKey)}>
            <summary>▼ ${nm} <span class="tr">${rs.length} ${_pl(rs.length, "giorni")} · <b>${this._i(this._distV(kmM))} ${this._distUnit()}</b></span></summary>
            ${rs.map((r) => `<div class="giorno">• <b>${this._d(r.data)}</b> — ${this._fmtDist(r.km, 1)} ${this._distUnit()} <span class="badge">${this._fmtEff(effOf(r), 1)} ${this._effUnit()}</span> · ${this._fmtMoney(r.costo, 2)} ${this._moneyUnit()}</div>`).join("")}
          </details>`;
        }).join("")}
      </details>`;
    }).join("");
    box.querySelectorAll("details[data-tk]").forEach((d) => {
      d.addEventListener("toggle", () => { this._treeOpen[d.dataset.tk] = d.open; });
    });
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
      return v;
    };
    const set = (id, v, dec) => { const el = root.querySelector(`[data-t="${id}"]`); if (el) el.textContent = v; };
    set("tot_viaggi", this._i(parseFloat(g(["totale_viaggi", "n_trip", "viaggi"])) || 0));
    set("tot_km", this._i(parseFloat(g(["km_totali", "km"])) || 0));
    set("eff_media", this._fmt(parseFloat(g(["kwh_per_100km", "efficienza_media", "kwh_100km"])) || 0, 1));
    const min = parseFloat(g(["durata_totale_min", "tempo_guida"])) || 0;
    set("tempo", this._fmt(min / 60, 0) + " h");
    set("energia", this._i(parseFloat(g(["kwh_totali", "energia_usata", "kwh_totali_viaggi"])) || 0));
    const lr = this._st(this._sid("lista_ricariche"));
    set("n_ricariche", this._i(lr ? parseFloat(this._attrAny(lr, ["total"])) : null));
    set("energia_caricata", this._i(this._num(this._sid("energia_caricata_totale"))));
  }
  _drawSeasons(root) {
    // media kWh/100km per stagione dallo storico giornaliero (merged)
    const box = root.querySelector('[data-c="stagioni"]');
    if (!box) return;
    const hist = this._list(this._sid("storico_giornaliero"));
    const seasonOf = (m) => (m === 12 || m <= 2 ? "Inverno" : m <= 5 ? "Primavera" : m <= 8 ? "Estate" : "Autunno");
    const acc = { Inverno: { km: 0, kwh: 0 }, Primavera: { km: 0, kwh: 0 }, Estate: { km: 0, kwh: 0 }, Autunno: { km: 0, kwh: 0 } };
    hist.forEach((d) => {
      const m = parseInt(String(d.data || "").slice(5, 7), 10);
      if (!m) return;
      const km = parseFloat(d.km || 0) || 0;
      const kwh = parseFloat(d.kwh || 0) || 0;
      acc[seasonOf(m)].km += km;
      acc[seasonOf(m)].kwh += kwh;
    });
    const icons = { Inverno: "❄️", Primavera: "🌸", Estate: "☀️", Autunno: "🍂" };
    box.innerHTML = ["Inverno", "Primavera", "Estate", "Autunno"].map((s) => {
      const eff = acc[s].km > 0 ? acc[s].kwh / acc[s].km * 100 : NaN;
      return `<div class="row"><span>${icons[s]} ${s}</span><b>${isNaN(eff) ? "—" : this._fmtEff(eff, 1) + " " + this._effUnit()}</b></div>`;
    }).join("") || `<div style="color:var(--muted)">${_ui("Nessun dato stagionale")}</div>`;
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
      el.textContent = String(v);
    });
  }

  static getStubConfig() {
      return { name: "Megane", car: "megane", image: "/renault_ev_center/images/custom.png" };
  }
}

const NOMI_MESI = () => _t("mesi", "Gennaio|Febbraio|Marzo|Aprile|Maggio|Giugno|Luglio|Agosto|Settembre|Ottobre|Novembre|Dicembre").split("|");
const NAV = [
  ["p1", "📊", "Panoramica"], ["p2", "🛣️", "Viaggi"], ["p3", "📈", "Statistiche"],
  ["p4", "🔌", "Ricariche"], ["p11", "🎛️", "Wallbox"], ["p5", "💚", "Salute batteria"],
  ["p6", "🔧", "Manutenzione"], ["p7", "💰", "Risparmi"], ["p8", "⭐", "Extra"],
  ["p9", "🤖", "Automazioni"], ["p12", "🚚", "Pronto per partire"], ["p10", "⚙️", "Impostazioni"],
];
const THEMES = [
  ["ev", "#ffd23f", "⚡ EV Center"], ["blu", "#4d8dff", "🔵 Blu Megane"], ["giallo", "#F5CB39", "🟡 Giallo R5"],
  ["verde", "#57b98a", "🟢 Verde R4"], ["aviation", "#c9d4e2", "⚪ Grigio Aviation"],
];

// NB: nome prefissato per NON ombreggiare window.CSS (romperebbe CSS.escape di altre card)
const REC_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap");
.app{background:var(--bg);color:var(--txt);font-family:Inter,'Segoe UI',system-ui,sans-serif;transition:background .25s,color .25s;user-select:text}
.app[data-theme="ev"]{--bg:#0b0f17;--panel:rgba(255,255,255,.06);--panel2:#111826;--glass:rgba(255,255,255,.06);--glass-hi:rgba(255,255,255,.10);--line:rgba(255,255,255,.09);--txt:#f3f6fb;--muted:#8b97a8;--accent:#ffd23f;--accent-soft:rgba(255,210,63,.14);--good:#3ee08f;--warn:#ffb020;--bad:#ff5d6c;--blob1:rgba(77,141,255,.28)}
.app[data-theme="blu"]{--bg:#0d1522;--panel:#14202f;--panel2:#101b2c;--glass:rgba(77,141,255,.07);--glass-hi:rgba(77,141,255,.12);--line:rgba(120,160,220,.14);--txt:#e8eef6;--muted:#8296ad;--accent:#4d8dff;--accent-soft:rgba(77,141,255,.15);--good:#4ade80;--warn:#fbbf24;--bad:#f87171;--blob1:rgba(77,141,255,.28)}
.app[data-theme="giallo"]{--bg:#141414;--panel:#1d1d1d;--panel2:#181818;--glass:rgba(255,255,255,.05);--glass-hi:rgba(255,255,255,.09);--line:rgba(255,255,255,.10);--txt:#f2f2f2;--muted:#9e9e9e;--accent:#F5CB39;--accent-soft:rgba(245,203,57,.14);--good:#7ed957;--warn:#ff9f43;--bad:#ff5252;--blob1:rgba(245,203,57,.18)}
.app[data-theme="verde"]{--bg:#0f1613;--panel:#16211c;--panel2:#121a16;--glass:rgba(87,185,138,.06);--glass-hi:rgba(87,185,138,.11);--line:rgba(120,200,160,.14);--txt:#e9f2ec;--muted:#87a094;--accent:#57b98a;--accent-soft:rgba(87,185,138,.15);--good:#57b98a;--warn:#fbbf24;--bad:#f87171;--blob1:rgba(87,185,138,.24)}
.app[data-theme="aviation"]{--bg:#16181c;--panel:#20242b;--panel2:#1a1d23;--glass:rgba(255,255,255,.05);--glass-hi:rgba(255,255,255,.09);--line:rgba(255,255,255,.10);--txt:#eef1f5;--muted:#9aa4b1;--accent:#c9d4e2;--accent-soft:rgba(201,212,226,.13);--good:#7ed957;--warn:#fbbf24;--bad:#ff6b6b;--blob1:rgba(201,212,226,.12)}
.app[data-mode="light"]{--bg:#eef2f8;--panel:#ffffff;--panel2:#f6f8fc;--glass:rgba(255,255,255,.8);--glass-hi:rgba(255,255,255,.95);--line:rgba(15,23,42,.09);--txt:#0f172a;--muted:#64748b;--blob1:rgba(37,99,235,.16)}
.app[data-mode="light"][data-theme="ev"]{--accent:#2563eb;--accent-soft:rgba(37,99,235,.12);--good:#16a34a;--warn:#d97706;--bad:#dc2626}
*{margin:0;padding:0;box-sizing:border-box}
:host{display:block}
.sidebar{position:absolute;top:0;bottom:0;left:0;width:230px;background:var(--glass);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border-right:1px solid var(--line);padding:18px 12px;overflow-y:auto}
.app{display:flex;min-height:520px;position:relative;overflow:hidden;border-radius:14px}
.app::before{content:"";position:absolute;width:620px;height:620px;border-radius:50%;filter:blur(90px);background:var(--blob1);top:-200px;right:-160px;pointer-events:none;z-index:0}
.main{flex:1;margin-left:230px;padding:24px 28px}
.logo{display:flex;align-items:center;gap:12px;padding:6px 10px 14px}
.logo .ph{width:34px;height:34px;flex:0 0 auto;display:block}
.logo b{display:block;font-size:15px;line-height:1.15}
.ver{display:inline-block;font-size:10.5px;font-weight:700;color:var(--accent);border:1px solid var(--accent);border-radius:6px;padding:1px 7px;margin-top:4px;letter-spacing:.05em}
.logo small{color:var(--muted);font-size:11px;display:block;margin-top:3px}
.nav{display:flex;flex-direction:column;gap:3px;margin-top:10px}
.nav button{display:flex;align-items:center;gap:10px;background:none;border:none;color:var(--muted);padding:9px 14px;border-radius:10px;font-size:13.5px;cursor:pointer;text-align:left;width:100%}
.nav button:hover{background:var(--accent-soft);color:var(--txt)}
.nav button.active{background:var(--accent-soft);color:var(--accent);font-weight:600}
.nav .em{width:20px;text-align:center}
.sw{width:14px;height:14px;border-radius:4px;border:1px solid var(--line);display:inline-block}
h1{font-size:26px;margin-bottom:4px}
.sub{color:var(--muted);font-size:13.5px;margin-bottom:22px}
.page{display:none}.page.active{display:block}
.grid{display:grid;gap:16px}
.g3{grid-template-columns:repeat(3,1fr)}
.g4{grid-template-columns:repeat(4,1fr)}
.g2{grid-template-columns:repeat(2,1fr)}
@media(max-width:1200px){.g4{grid-template-columns:repeat(2,1fr)}}
@media(max-width:1100px){.g3{grid-template-columns:repeat(2,1fr)}}
@media(max-width:700px){.g3,.g2,.g4{grid-template-columns:1fr}.sidebar{display:none}.app{flex-direction:column;min-height:0}.main{margin-left:0;width:100%}}
.mobilenav{display:none;position:sticky;top:0;z-index:30;background:var(--panel2)}
  @media(max-width:700px){
    .card{overflow-x:auto}
    table{font-size:12px}
    th,td{padding:6px 6px}
  }
  .note{margin-top:26px;color:var(--muted);font-size:12.5px;border-top:1px dashed var(--line);padding-top:14px}
.switch{position:relative;width:46px;height:25px;flex-shrink:0;display:inline-block}
.switch input{opacity:0;width:0;height:0}
.switch span{position:absolute;inset:0;background:#39445a;border-radius:999px;transition:.25s;cursor:pointer}
.switch span::before{content:"";position:absolute;width:19px;height:19px;border-radius:50%;background:#fff;top:3px;left:3px;transition:.25s}
.switch input:checked + span{background:var(--accent)}
.switch input:checked + span::before{transform:translateX(21px)}
@media(max-width:700px){
  .mobilenav{display:flex;gap:6px;overflow-x:auto;padding:10px 0 12px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
  .mobilenav::-webkit-scrollbar{display:none}
  .mobilenav button{flex:0 0 auto;display:flex;align-items:center;gap:6px;background:var(--panel2);border:1px solid var(--line);color:var(--muted);padding:8px 12px;border-radius:10px;font-size:12.5px;cursor:pointer;white-space:nowrap}
  .mobilenav .em{font-size:15px}
  .mobilenav button.active{background:var(--accent-soft);border-color:var(--accent);color:var(--accent);font-weight:600}
  .main{padding:14px 14px}
}
.card{position:relative;background:var(--glass);backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);border:1px solid var(--line);border-radius:24px;padding:20px;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 -14px 30px rgba(0,0,0,.42),0 16px 36px rgba(0,0,0,.32)}
.card::before{content:"";position:absolute;inset:0;border-radius:16px;padding:1px;background:linear-gradient(135deg,var(--accent),transparent 42%,rgba(255,255,255,.04));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
.card h3{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:12px;font-weight:600}
.compact .card{padding:14px}.compact .card h3{margin-bottom:8px}.compact .row{padding:5px 0;font-size:13.5px}.compact .inp{margin:5px 0;font-size:13.5px}.compact .btn{padding:7px 12px;font-size:13px}.compact .grid{gap:12px}
.big{font-size:44px;font-weight:800;line-height:1}
.big small{font-size:18px;font-weight:600;color:var(--muted)}
.bar{height:10px;background:rgba(0,0,0,.35);border-radius:99px;margin-top:12px;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
.bar i{display:block;height:100%;border-radius:99px;background:var(--accent);box-shadow:0 0 12px var(--accent)}
.row{display:flex;justify-content:space-between;font-size:14.5px;padding:8px 0;border-bottom:1px solid var(--line);gap:10px}
.row:last-child{border-bottom:none}
.row span:first-child{color:var(--muted)}
.clk{cursor:pointer}
.clk:hover{color:var(--accent)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.chip{font-size:12px;padding:5px 11px;border-radius:999px;border:1px solid var(--line);background:var(--panel2)}
.chip.ok{color:var(--good);border-color:var(--good)}
.chip.acc{color:var(--accent);border-color:var(--accent)}
.dchip{cursor:pointer;user-select:none}
.dchip.on{background:var(--accent-soft);border-color:var(--accent);color:var(--accent)}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:16px}
@media(max-width:900px){.tiles{grid-template-columns:repeat(2,1fr)}}
.tile{position:relative;background:var(--glass);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid var(--line);border-radius:22px;padding:16px;display:flex;gap:13px;align-items:center;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 -12px 26px rgba(0,0,0,.38),0 14px 30px rgba(0,0,0,.3)}
.tile .em{width:42px;height:42px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:21px;background:var(--accent-soft)}
.tile .v{font-size:24px;font-weight:800;line-height:1.05}
.tile .l{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-top:3px}
.cmd{position:relative;background:var(--glass-hi);border:1px solid var(--line);border-radius:20px;padding:15px 8px;text-align:center;font-size:13.5px;cursor:pointer;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 -10px 22px rgba(0,0,0,.35),0 12px 26px rgba(0,0,0,.3)}
.kv{text-align:center;background:rgba(255,255,255,.07);border:1px solid var(--line);border-radius:12px;padding:10px 4px;box-shadow:0 1px 0 rgba(255,255,255,.08) inset}
.kv:hover{border-color:var(--accent)}
.kv b{display:block;font-size:22px;font-weight:800;line-height:1.1}
.kv div{font-size:10.5px;letter-spacing:.04em;color:var(--muted);margin-top:2px}
.cmd .em{font-size:22px;display:block;margin-bottom:5px}
.cmd b{display:block;margin-top:2px;font-weight:600}
.cmd:hover{border-color:var(--accent)}
table{width:100%;border-collapse:collapse;font-size:13.5px}
th{color:var(--muted);text-align:left;font-weight:600;font-size:11.5px;text-transform:uppercase;letter-spacing:.05em;padding:8px 10px;border-bottom:1px solid var(--line)}
td{padding:9px 10px;border-bottom:1px solid var(--line)}
tr:last-child td{border-bottom:none}
.badge{color:var(--accent);background:var(--accent-soft);border-radius:7px;padding:3px 8px;font-size:12px;font-weight:600}
.tree{font-size:14px}
.tree .anno{background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:12px 16px;margin-bottom:12px}
.tree .mese{margin:10px 0 4px 18px;font-weight:700}
.tree .giorno{margin:5px 0 5px 40px;color:var(--muted)}
.tree .giorno b{color:var(--txt)}
.tree summary{cursor:pointer;list-style:none;user-select:none;display:flex;align-items:center;gap:8px}
.tree summary::-webkit-details-marker{display:none}
.tree .anno summary{font-weight:700}
.tree .mese summary{font-weight:600}
.tree .tr{margin-left:auto;color:var(--muted);font-weight:400;font-size:12px}
.tree .tr b{color:var(--txt)}
.totrow td{border-top:2px solid var(--accent);font-weight:700}
select,input{background:var(--panel2);color:var(--txt);border:1px solid var(--line);border-radius:8px;padding:8px 12px;font-size:14px}
.inp{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:14px;gap:10px}
.inp input{width:110px;text-align:right}
.inp .u{color:var(--muted);font-size:12px;width:52px}
.btn{background:var(--glass-hi);border:1px solid var(--line);color:var(--txt);border-radius:16px;padding:11px 14px;font-size:13px;cursor:pointer;text-align:center;flex:1;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 10px 22px rgba(0,0,0,.3)}
.btn:hover{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent-soft),0 1px 0 rgba(255,255,255,.05) inset,0 12px 24px rgba(0,0,0,.35)}
.btn.active{border-color:var(--accent);background:var(--accent-soft);color:var(--txt);font-weight:600;box-shadow:0 0 0 1px var(--accent)}
.palette .btn{flex:0 0 auto;min-width:150px;display:flex;align-items:center;gap:8px;justify-content:flex-start}
.netto{background:linear-gradient(135deg,var(--accent-soft),transparent);border-color:var(--accent)}
.carbox{position:relative;border-radius:14px;overflow:hidden;border:1px dashed var(--accent);background:radial-gradient(ellipse at 50% 115%,var(--accent-soft),transparent 60%),var(--panel);display:flex;align-items:center;justify-content:center;min-height:210px;flex-direction:column;gap:8px}
.carbox .ph{font-size:52px}
.carbox img{max-height:190px;max-width:90%;object-fit:contain;-webkit-mask-image:linear-gradient(to bottom,#000 55%,transparent 100%);mask-image:linear-gradient(to bottom,#000 55%,transparent 100%)}
.modes{display:flex;gap:6px;margin:12px 4px 0;background:var(--glass-hi);border-radius:999px;padding:4px}
.modes button{flex:1;background:none;border:none;color:var(--muted);padding:6px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit}
.modes button.on{background:var(--txt);color:var(--bg)}
.mapbox{border-radius:14px;overflow:hidden;border:1px solid var(--line);background:var(--panel2);height:100%;min-height:0}
.mapbox ha-map{display:block;width:100%;height:100%}
#toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(80px);background:var(--panel);color:var(--txt);border:1px solid var(--accent);border-radius:12px;padding:12px 20px;font-size:14px;opacity:0;transition:.3s;z-index:999}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
`;

const PAGES = () => ({
  p1: `<h1>Panoramica</h1>
  <div class="grid g3">
    <div class="card" style="padding:0;overflow:hidden">
      <div class="carbox" style="min-height:170px;border:none;border-radius:0;background:var(--panel);position:relative;padding:18px 16px">
        <div data-c="carimg" style="width:100%;display:flex;align-items:center;justify-content:center;min-height:120px"><div class="ph">🚗</div></div>
        <div style="position:absolute;top:10px;left:12px"><span class="chip" data-c="charging">${_t("chip_non_in_carica", "🔓 Non in carica")}</span></div>
        <div style="position:absolute;top:10px;right:12px"><span class="chip acc">⚡ <span data-f="range">—</span> km</span></div>
      </div>
      <div style="padding:14px 16px">
        <div style="display:flex;align-items:center;gap:12px">
          <div style="font-size:42px;font-weight:800;color:var(--accent)"><span data-f="batt">—</span><span style="font-size:17px;color:var(--muted)">%</span></div>
          <div style="flex:1">
            <div class="bar" style="margin-top:0"><i data-b="battbar" style="width:0%"></i></div>
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:13.5px;font-weight:600;margin-top:6px"><span>🔋 <span data-f="batt_kwh">—</span> kWh a bordo</span><span>🧭 <span data-f="odo">—</span> km</span></div>
            <div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted);margin-top:4px"><span>🔻 <span data-f="drain" data-dec="1">—</span>% consumata oggi</span><span>⚡ <span data-f="kwh_oggi_k" data-dec="2">—</span> kWh oggi</span></div>
          </div>
        </div>
        <div style="margin-top:10px;padding:8px 12px;border-radius:10px;background:var(--panel2);font-size:13px;display:flex;justify-content:space-between"><span data-c="chargestatus">Non in carica</span><b><span data-f="wb_potenza">—</span> kW</b></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:8px;margin-top:12px">
          <div class="kv" data-more="km_per_kwh" style="cursor:pointer"><b data-f="km_per_kwh" data-dec="2">—</b><div>KM/KWH</div></div>
          <div class="kv" data-more="kwh_100" style="cursor:pointer"><b data-f="kwh_100" data-dec="2">—</b><div>KWH/100KM</div></div>
          <div class="kv" data-more="km_oggi" style="cursor:pointer"><b data-f="km_oggi" data-dec="1">—</b><div>KM OGGI</div></div>
          <div class="kv" data-more="drain" style="cursor:pointer"><b data-f="drain" data-dec="1">—</b><div>% OGGI</div></div>
          <div class="kv" data-more="kwh_oggi_k" style="cursor:pointer"><b data-f="kwh_oggi_k" data-dec="2">—</b><div>KWH OGGI</div></div>
        </div>
      </div>
    </div>
    <div class="card"><h3>${_t("h3_comandi_renault", "Comandi Renault")}</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        <div class="cmd" data-more="charging"><span class="em">🔌</span>Carica<b data-v="cmd_charge">—</b></div>
        <div class="cmd" data-more="loc"><span class="em">📍</span>Zona ricarica<b data-v="cmd_zona">—</b></div>
        <div class="cmd" data-more="loc"><span class="em">🏠</span>Indirizzo<b data-v="cmd_addr">—</b></div>
        <div class="cmd" data-more="plug"><span class="em">🔗</span>Presa<b data-v="cmd_plug">—</b></div>
        <div class="cmd" data-cmd="ac"><span class="em">🧊</span>Avvia A/C<b>Premi ▸</b></div>
        <div class="cmd" data-cmd="charge"><span class="em">⚡</span>Avvia carica<b>Premi ▸</b></div>
        <div class="cmd" data-more="ora_compl"><span class="em">⏱</span>Fine ricarica<b data-v="cmd_ora">—</b></div>
        <div class="cmd" data-cmd="horn"><span class="em">📣</span>Clacson<b>Premi ▸</b></div>
        <div class="cmd" data-cmd="flash"><span class="em">💡</span>Lampeggia<b>Premi ▸</b></div>
      </div>
    </div>
    <div class="card"><h3>${_t("h3_efficienza", "Efficienza")}</h3>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        <div style="text-align:center"><div class="big" style="font-size:24px;color:var(--accent)" data-f="perc_100km" data-dec="1">—</div><div style="color:var(--muted);font-size:10.5px">% batt./100km</div></div>
        <div style="text-align:center"><div class="big" style="font-size:24px" data-f="costo_km" data-dec="3">—</div><div style="color:var(--muted);font-size:10.5px">€/km</div></div>
        <div style="text-align:center"><div class="big" style="font-size:24px" data-f="costo_100" data-dec="2">—</div><div style="color:var(--muted);font-size:10.5px">€/100km</div></div>
      </div>
      <div style="margin-top:10px">
        <div class="row"><span>${_t("lbl_viaggio_in_corso", "Viaggio in corso")}</span><b data-f="trip_attivo">—</b></div>
        <div class="row"><span>${_t("lbl_wallbox_ora", "⚡ Wallbox ora")}</span><b data-v="cmd_wb">—</b></div>
      </div>
      <div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">
        <div style="margin-top:10px;padding:8px 10px;border-radius:10px;background:var(--panel2);display:flex;justify-content:space-between;gap:8px"><span>🚚 ${_t("nav_p12", "Pronto per partire")}</span><b data-l="tile">—</b></div>
        <div style="color:var(--muted);font-size:11px;margin-top:4px" data-l="tile2">—</div>
        <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">💰 Risparmio netto</div>
        <div class="row"><span>${_t("lbl_carburante_evitato", "Carburante evitato")}</span><b style="color:var(--accent)"><span data-f="risp_tot" data-dec="2">—</span> €</b></div>
        <div class="row"><span>${_t("lbl_tagliandi", "+ Tagliandi")}</span><b><span data-f="risp_tagliandi" data-dec="2">—</span> €</b></div>
        <div class="row"><span>${_t("lbl_bollo", "+ Bollo")}</span><b><span data-f="risp_bollo" data-dec="2">—</span> €</b></div>
        <div class="row" style="border-top:2px solid var(--accent)"><span><b>★ NETTO</b></span><b style="color:var(--accent);font-size:17px"><span data-f="risp_netto_tot" data-dec="2">—</span> €</b></div>
      </div>
    </div>
  </div>

  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_oggi_a_colpo_d_occhio", "Oggi a colpo d'occhio")}</h3>
      <div class="grid g2">
        <div>
          <div class="row"><span>${_t("lbl_consumata_oggi", "🔴 Consumata oggi")}</span><b><span data-f="drain" data-dec="1">—</span>%</b></div>
          <div class="row"><span>${_t("lbl_kwh_usati_oggi", "🔋 kWh usati oggi")}</span><b><span data-f="kwh_oggi_k" data-dec="2">—</span> kWh</b></div>
          <div class="row"><span>${_t("lbl_km_oggi", "🚗 Km oggi")}</span><b><span data-f="km_oggi">—</span> km</b></div>
        </div>
        <div>
          <div class="row"><span>${_t("lbl_ricaricati_oggi", "⚡ Ricaricati oggi")}</span><b><span data-f="kwh_oggi_wb" data-dec="2">—</span> kWh · <span data-f="ricarica_oggi_pct" data-dec="0">—</span>%</b></div>
          <div class="row"><span>${_t("lbl_ricariche_oggi", "💰 Ricariche oggi")}</span><b><span data-f="costo_oggi" data-dec="2">—</span> €</b></div>
          <div class="row"><span>${_t("lbl_ricariche_mensili", "💰 Ricariche mensili")}</span><b><span data-f="costo_mese" data-dec="2">—</span> €</b></div>
        </div>
      </div>
    </div>
    <div class="card"><h3>${_t("h3_ultima_ricarica", "Ultima ricarica")}</h3>
      <div class="row"><span>${_t("lbl_data", "Data")}</span><b data-f="ultima_data">—</b></div>
      <div class="row"><span>${_t("lbl_energia", "Energia")}</span><b><span data-f="batt_ult">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_batteria", "Batteria")}</span><b data-f="batt_ult_pct">—</b></div>
      <div class="row"><span>${_t("lbl_media", "Media")}</span><b><span data-f="media_ult">—</span> kW</b></div>
      <div class="row"><span>${_t("lbl_costo_eff", "Costo · Eff.")}</span><b><span data-f="costo_ult" data-dec="2">—</span> € · <span data-f="eff_ric">—</span>%</b></div>
    </div>
  </div>

  <div class="card" data-c="tyres" style="margin-top:16px;display:none"><h3>${_t("h3_pressione_gomme", "🛞 Pressione gomme")}</h3>
    <div data-c="tyre-rows"></div>
    <div style="color:var(--muted);font-size:11.5px;margin-top:6px">${_t("note_gomme_soglia", "In rosso sotto la soglia: la imposti in Impostazioni.")}</div>
  </div>

  <div class="grid g2" style="margin-top:16px;grid-auto-rows:330px">
    <div style="display:flex;flex-direction:column;min-height:0">
      <div class="btn" data-cmd="refresh_car" style="flex:0 0 auto;margin-bottom:8px;padding:8px 14px;font-size:13px">🔄 Aggiorna posizione auto</div>
      <div class="mapbox" id="evmap" style="flex:1;min-height:0"></div>
    </div>
    <div class="card"><h3>${_t("h3_km_percorsi_7_giorni", "📈 Km percorsi (7 giorni)")}</h3>
      <div id="kmchart" style="min-height:150px"></div>
    </div>
  </div>

  <div class="card" style="margin-top:16px"><h3>${_t("h3_cronologia_posizione", "📍 Cronologia posizione")}</h3>
    <div data-c="pos-history"><div style="color:var(--muted);font-size:12px">${_ui("Nessun cambio di posizione registrato.")}</div></div>
  </div>

  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_automazioni_attive", "🤖 Automazioni attive")}</h3>
      <div data-c="autos-on"></div>
    </div>
    <div class="card"><h3>${_t("h3_scadenze_e_manutenzione", "🔧 Scadenze e manutenzione")}</h3>
      <div data-c="tab-scadenze-p1"><div style="color:var(--muted);font-size:12px">Nessuna scadenza</div></div>
    </div>
  </div>`,

  p2: `<h1>Viaggi</h1>
  <div class="tiles">
    <div class="tile"><div class="em">🛣️</div><div><div class="v" data-f="stat_km_tot">—</div><div class="l">Distanza viaggi (km)</div></div></div>
    <div class="tile"><div class="em">📖</div><div><div class="v" data-f="stat_n_trip">—</div><div class="l">Viaggi totali</div></div></div>
    <div class="tile"><div class="em">⚡</div><div><div class="v" data-f="stat_eff">—</div><div class="l">Consumo medio kWh/100km</div></div></div>
  </div>
  <div class="card tree"><h3>${_t("h3_archivio", "Archivio")}</h3><div data-c="tree">—</div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_dettaglio_viaggi_recenti", "Dettaglio viaggi recenti")}</h3>
    <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
      <select data-tf="year" style="width:auto"><option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option></select>
      <select data-tfm="month" style="width:auto"><option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option></select>
      <span style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)">da
        <input type="date" data-tfd="from" style="width:auto"></span>
      <span style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)">a
        <input type="date" data-tfd="to" style="width:auto"></span>
      <span class="chip" data-cmd="tfilter-reset" style="cursor:pointer">✖ azzera date</span>
      <input data-tq placeholder="${_t("ph_cerca", "🔍 Cerca…")}" style="width:auto;min-width:140px">
    </div>
    <table><tr><th>Data</th><th>Ora</th><th>Km</th><th>SoC</th><th>Consumata</th><th>kWh</th><th>kWh/100km</th><th>Spesa</th><th>Partenza · via · paese</th><th>Arrivo · via · paese</th></tr>
    <tbody data-c="tab-viaggi"></tbody></table></div>`,

  p3: `<h1>Statistiche</h1>
  <div class="tiles">
    <div class="tile"><div class="em">🏁</div><div><div class="v" style="color:var(--accent)" data-t="tot_viaggi">—</div><div class="l">Totale viaggi</div></div></div>
    <div class="tile"><div class="em">🛣️</div><div><div class="v" data-t="tot_km">—</div><div class="l">Distanza km</div></div></div>
    <div class="tile"><div class="em">📊</div><div><div class="v" data-t="eff_media">—</div><div class="l">Avg efficienza</div></div></div>
    <div class="tile"><div class="em">⏱️</div><div><div class="v" data-t="tempo">—</div><div class="l">Tempo di guida</div></div></div>
    <div class="tile"><div class="em">🔋</div><div><div class="v" data-t="energia">—</div><div class="l">Energia usata kWh</div></div></div>
    <div class="tile"><div class="em">🔌</div><div><div class="v" data-t="n_ricariche">—</div><div class="l">Ricariche</div></div></div>
    <div class="tile"><div class="em">⚡</div><div><div class="v" data-t="energia_caricata">—</div><div class="l">Energia caricata kWh</div></div></div></div>
  <div class="grid g2">
    <div class="card"><h3>${_t("h3_energia_caricata_differenziata", "Energia caricata differenziata")}</h3>
      <div class="row"><span>${_t("lbl_casa_wallbox", "🏠 Casa (rete)")}</span><b><span data-f="energia_casa">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_fotovoltaico", "☀️ Fotovoltaico")}</span><b><span data-f="fv_tot">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_colonnine", "⚡ Colonnine")}</span><b data-attr="statistiche_viaggi|caricata_pubblica">—</b></div></div>
    <div class="card"><h3>${_t("h3_percorrenza", "Percorrenza")}</h3>
      <table><tr><th>Periodo</th><th>Usati</th><th>Caricati</th><th>Ricariche FV</th><th>Batteria FV</th><th>Ricariche Pubbliche</th><th>KM</th></tr>
        <tr><td><b>OGGI</b></td><td data-per="oggi|usati">—</td><td data-per="oggi|caricati">—</td><td data-per="oggi|fv">—</td><td data-per="oggi|batteria">—</td><td data-per="oggi|pubblica">—</td><td data-per="oggi|km">—</td></tr>
        <tr><td><b>IERI</b></td><td data-per="ieri|usati">—</td><td data-per="ieri|caricati">—</td><td data-per="ieri|fv">—</td><td data-per="ieri|batteria">—</td><td data-per="ieri|pubblica">—</td><td data-per="ieri|km">—</td></tr>
        <tr><td><b>SETTIMANA</b></td><td data-per="settimana|usati">—</td><td data-per="settimana|caricati">—</td><td data-per="settimana|fv">—</td><td data-per="settimana|batteria">—</td><td data-per="settimana|pubblica">—</td><td data-per="settimana|km">—</td></tr>
        <tr><td><b>MESE</b></td><td data-per="mese|usati">—</td><td data-per="mese|caricati">—</td><td data-per="mese|fv">—</td><td data-per="mese|batteria">—</td><td data-per="mese|pubblica">—</td><td data-per="mese|km">—</td></tr>
        <tr><td><b>ANNO</b></td><td data-per="anno|usati">—</td><td data-per="anno|caricati">—</td><td data-per="anno|fv">—</td><td data-per="anno|batteria">—</td><td data-per="anno|pubblica">—</td><td data-per="anno|km">—</td></tr></table></div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_rotte_consumo_per_zona", "Rotte (consumo per zona)")}</h3>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      <select data-rf="year" style="width:auto"><option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option></select>
      <select data-rfm="month" style="width:auto"><option value="">${_t("opt_tutti_i_mesi", "Tutti i mesi")}</option></select>
    </div>
    <table><tr><th>Rotta</th><th>Viaggi</th><th>Km</th><th>kWh</th><th>kWh/100km</th><th>Spesa</th></tr>
    <tbody data-c="tab-rotte"></tbody></table></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_storico_mensile_tutti_gli_anni", "Storico mensile (tutti gli anni)")}</h3>
    <div style="margin-bottom:10px"><select data-myear="year" style="width:auto"><option value="">${_t("opt_tutti_gli_anni", "Tutti gli anni")}</option></select></div>
    <div data-c="tab-mesi"></div></div>`,

  p4: `<h1>Ricariche</h1>
  <div class="tiles">
    <div class="tile" data-cmd="ric_period" data-per="Settimana" style="flex-direction:column;align-items:flex-start;cursor:pointer" title="${_t("ttl_filtra_settimana", "Filtra: settimana")}"><div class="l">OGGI</div><div class="v"><span data-f="kwh_oggi_wb" data-dec="2">—</span> kWh</div><div style="color:var(--muted);font-size:12px;margin-top:6px"><span data-f="costo_oggi" data-dec="2">—</span> €</div></div>
    <div class="tile" data-cmd="ric_period" data-per="Settimana" style="flex-direction:column;align-items:flex-start;cursor:pointer" title="${_t("ttl_filtra_settimana", "Filtra: settimana")}"><div class="l">SETTIMANA</div><div class="v"><span data-f="kwh_sett_wb" data-dec="2">—</span> kWh</div><div style="color:var(--muted);font-size:12px;margin-top:6px"><span data-f="costo_sett" data-dec="2">—</span> €</div></div>
    <div class="tile" data-cmd="ric_period" data-per="Mese" style="flex-direction:column;align-items:flex-start;cursor:pointer" title="${_t("ttl_filtra_mese", "Filtra: mese")}"><div class="l">MESE</div><div class="v"><span data-f="kwh_mese_wb" data-dec="2">—</span> kWh</div><div style="color:var(--muted);font-size:12px;margin-top:6px"><span data-f="costo_mese" data-dec="2">—</span> €</div></div>
    <div class="tile" data-cmd="ric_period" data-per="Anno" style="flex-direction:column;align-items:flex-start;cursor:pointer" title="${_t("ttl_filtra_anno", "Filtra: anno")}"><div class="l">ANNO</div><div class="v"><span data-f="kwh_anno_wb" data-dec="2">—</span> kWh</div><div style="color:var(--muted);font-size:12px;margin-top:6px"><span data-f="costo_anno" data-dec="2">—</span> €</div></div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_aggiungi_ricarica_manuale", "➕ Aggiungi ricarica manuale")}</h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)">Data
        <input type="date" data-mc="data" style="width:auto"></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)">kWh
        <input type="number" data-mc="kwh" step="0.01" min="0" style="width:90px"></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)">Costo €
        <input type="number" data-mc="costo" step="0.01" min="0" style="width:90px"></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)" title="${_t("ttl_km_ricarica", "km percorsi con questa ricarica: servono al confronto risparmi")}">km
        <input type="number" data-mc="km" step="1" min="0" style="width:80px"></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)">Durata min
        <input type="number" data-mc="durata" step="1" min="0" style="width:80px"></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted)">Tipo
        <select data-mc="tipo" style="width:auto"><option>${_t("opt_casa", "Casa")}</option><option>${_t("opt_fotovoltaico", "Fotovoltaico")}</option><option selected>${_t("opt_pubblica", "Pubblica")}</option><option>${_t("opt_manuale", "Manuale")}</option></select></label>
      <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--muted);flex:1;min-width:180px">Descrizione
        <input data-mc="descrizione" placeholder="${_t("ph_es_colonnina_dc_autostrada", "es. Colonnina DC autostrada")}" style="width:100%"></label>
      <div class="btn" data-cmd="add_charge_manual" style="flex:0 0 auto;padding:8px 14px;font-size:13px;align-self:flex-end">${_t("btn_add_charge", "💾 Registra ricarica")}</div>
    </div>
    <div style="color:var(--muted);font-size:11.5px;margin-top:8px">Utile per le colonnine DC. Se lasci vuoto il costo, resta 0 €.</div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_distribuzione_ricariche", "📊 Distribuzione ricariche")}</h3>
    <div class="grid g2">
      <div><div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px">AC vs DC</div>
        <div data-c="donut-acdc"></div></div>
      <div><div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px">Casa vs Pubblica</div>
        <div data-c="donut-casa"></div></div>
    </div>
    <div class="tiles" style="margin-top:14px">
      <div class="tile"><div><div class="v" data-cs="n">—</div><div class="l">Sessioni</div></div></div>
      <div class="tile"><div><div class="v" data-cs="kwh">—</div><div class="l">Energia totale kWh</div></div></div>
      <div class="tile"><div><div class="v" data-cs="durata">—</div><div class="l">Durata media</div></div></div>
      <div class="tile"><div><div class="v" data-cs="picco">—</div><div class="l">Potenza picco kW</div></div></div>
      <div class="tile"><div><div class="v" data-cs="costo">—</div><div class="l">Costo totale €</div></div></div>
      <div class="tile"><div><div class="v" data-cs="prezzo">—</div><div class="l">Prezzo medio €/kWh</div></div></div>
    </div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_storico_ricariche", "Storico ricariche")}</h3>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <select data-sel="sel_tipo"></select>
      <select data-sel="sel_periodo"></select>
      <select data-sel="sel_mese"></select>
      <select data-sel="sel_anno"></select>
      <input data-rs placeholder="${_t("ph_cerca", "🔍 Cerca…")}" style="width:auto;min-width:140px"></div>
    <div style="display:grid;grid-template-columns:minmax(200px,260px) 1fr;gap:14px;align-items:start">
      <div data-c="cal-ric" style="font-size:12px"></div>
      <div style="overflow-x:auto">
        <table><tr><th>Data</th><th>Tipo</th><th>Durata</th><th>Δ SoC</th><th>kWh</th><th>Ø kW</th><th>€/kWh</th><th>Costo</th><th></th></tr>
        <tbody data-c="tab-ricariche"></tbody></table>
      </div>
    </div></div>`,

  p5: `<h1>Salute batteria</h1>
  <div class="tiles">
    <div class="tile"><div class="em">📉</div><div><div class="v" data-f="cap_stim">—</div><div class="l">CAPACITÀ STIM. (kWh)</div></div></div>
    <div class="tile"><div class="em">🔋</div><div><div class="v" data-f="cap_nom">—</div><div class="l">NOMINALE (kWh)</div></div></div>
    <div class="tile"><div class="em">💚</div><div><div class="v" data-f="soh_est">—</div><div class="l">SOH STIMATO %</div></div></div>
    <div class="tile"><div class="em">✅</div><div><div class="v" data-f="soh_off">—</div><div class="l">SOH UFFICIALE %</div></div></div>
  </div>
  <div class="grid g3">
    <div class="card"><h3>${_t("h3_soh_ufficiale", "SOH Ufficiale ✏️")}</h3>
      <div class="inp" style="border:none"><input data-n="n_soh" style="width:120px;font-size:26px;font-weight:800"><span class="u" style="font-size:16px">%</span></div>
      <div style="color:var(--muted);font-size:12px">modificabile, si salva nel number</div></div>
    <div class="card"><h3>${_t("h3_soh_stimato", "SOH Stimato")}</h3><div class="big" style="font-size:34px;color:var(--accent)"><span data-f="soh_est">—</span><small>%</small></div>
      <div style="color:var(--muted);font-size:12px;margin-top:8px">dalle ricariche a casa</div></div>
    <div class="card"><h3>${_t("h3_kwh_per_1", "kWh per 1%")}</h3><div class="big" style="font-size:34px;color:var(--accent)"><span data-f="kwh_1pct">—</span> <small>kWh</small></div>
      <div style="color:var(--muted);font-size:12px;margin-top:8px">= capacità × SOH ÷ 100</div></div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_dove_finisce_l_energia", "Dove finisce l'energia")}</h3>
      <div class="row"><span>${_t("lbl_dalla_rete_ac", "Dalla rete (AC)")}</span><b><span data-f="rete_ult">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_in_batteria", "In batteria")}</span><b><span data-f="batt_ult">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_dispersa", "Dispersa")}</span><b><span data-f="dispersa_ult">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_efficienza", "Efficienza")}</span><b><span data-f="eff_ric">—</span>%</b></div></div>
    <div class="card"><h3>${_t("h3_sessioni_analizzate", "Sessioni analizzate")}</h3>
      <table><tr><th>Data</th><th>Δ SoC</th><th>Rete</th><th>Batteria</th><th>Eff.</th></tr>
      <tbody data-c="tab-salute"></tbody></table></div></div>`,

  p6: `<h1>Manutenzione</h1>
  <div class="grid g3">
    <div class="card"><h3>${_t("h3_tagliando", "🔧 Tagliando")}</h3>
      <div class="row"><span>${_t("lbl_prossimo_km", "Prossimo (km)")}</span><b><span data-attr="tagliandi|prossimo_km">—</span> km</b></div>
      <div class="row"><span>${_t("lbl_speso_finora", "Speso finora")}</span><b><span data-f="tagliandi">—</span> € (<span data-attr="tagliandi|n">—</span> interventi)</b></div>
      <div class="inp"><span>${_t("lbl_scadenza_a_km", "Scadenza a km")}</span><input type="number" data-mk="tagliando"><span class="u">km</span></div>
      <div class="inp"><span>${_t("lbl_scadenza_a_data", "Scadenza a data")}</span><input type="date" data-mk="tagliando" data-mdate="1"><span class="u"></span></div>
      <div class="btn" data-cmd="maint_tagliando" style="margin-top:8px">💾 Salva scadenza tagliando</div></div>
    <div class="card"><h3>${_t("h3_cambio_gomme", "🛞 Cambio gomme")}</h3>
      <div class="row"><span>${_t("lbl_ultimo_cambio_a", "Ultimo cambio a")}</span><b><span data-attr="prossima_scadenza|gomme_km" data-nostate="1">—</span> km</b></div>
      <div class="row"><span>${_t("lbl_prossimo_cambio", "Prossimo cambio")}</span><b><span data-gomme="prossimo">—</span></b></div>
      <div class="inp"><span>${_t("lbl_ultimo_cambio_km", "Ultimo cambio (km)")}</span><input type="number" data-mk="gomme" placeholder="${_t("ph_es_60000", "es. 60000")}"><span class="u">km</span></div>
      <div class="inp"><span>${_t("lbl_scadenza_a_data_opz", "Scadenza a data (opz.)")}</span><input type="date" data-mk="gomme" data-mdate="1"><span class="u"></span></div>
      <div class="btn" data-cmd="maint_gomme" style="margin-top:8px">💾 Salva</div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:8px">Inserisci i <b>km dell'ultimo cambio</b>:
        l'integrazione aggiunge l'<b>intervallo gomme</b> configurato e ti dice a quanti km cambiarle.</div></div>
    <div class="card"><h3>${_t("h3_assicurazione", "🛡️ Assicurazione")}</h3>
      <div class="row"><span>${_t("lbl_scadenza", "Scadenza")}</span><b><span data-attr="assicurazione|data">—</span> · <span data-f="assic">—</span> gg</b></div>
      <div class="inp"><span>${_t("lbl_costo_annuo", "Costo annuo")}</span><input data-n="n_assic"><span class="u">€/anno</span></div>
      <div style="display:flex;gap:8px;margin-top:14px">
        <div class="btn" data-cmd="ass_plus6">Rinnova +6 mesi</div>
        <div class="btn" data-cmd="ass_plus12">Rinnova +1 anno</div></div></div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_registra_intervento", "➕ Registra intervento")}</h3>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;align-items:center">
      <select data-ma="tipo" style="width:100%"><option>${_t("opt_tagliando", "Tagliando")}</option><option>${_t("opt_cambio_gomme", "Cambio gomme")}</option><option>${_t("opt_riparazione", "Riparazione")}</option><option>${_t("opt_altro", "Altro")}</option></select>
      <input type="date" data-ma="data" style="width:100%">
      <input type="number" data-ma="km" placeholder="km" style="width:100%">
      <input type="number" data-ma="costo" step="0.01" placeholder="€" style="width:100%">
    </div>
    <div class="btn" data-cmd="maint_add" style="margin-top:10px">➕ Aggiungi intervento</div>
  </div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_interventi_registrati", "📋 Interventi registrati")}</h3>
    <table><tr><th>Data</th><th>Km</th><th>Tipo</th><th>€</th><th></th></tr>
    <tbody data-c="tab-tagliandi"></tbody></table></div>
  <div class="card netto" style="margin-top:16px"><h3>${_t("h3_risparmio_manutenzione", "🏆 Risparmio manutenzione")}</h3>
    <div class="row"><span>${_t("lbl_termica_teorica_450_×_tagliandi", "Termica teorica (450 € × tagliandi)")}</span><b><span data-f="teo_tagliandi">—</span> €</b></div>
    <div class="row"><span>${_t("lbl_spesa_reale_ev", "Spesa reale EV")}</span><b><span data-f="tagliandi">—</span> €</b></div>
    <div class="row"><span>${_t("lbl_risparmio_tagliandi", "Risparmio tagliandi")}</span><b style="color:var(--good)"><span data-f="risp_tagliandi" data-dec="2">—</span> €</b></div>
    <div class="row"><span>${_t("lbl_risparmio_bollo", "Risparmio bollo")}</span><b><span data-f="risp_bollo" data-dec="2">—</span> €</b></div></div>`,

  p7: `<h1>Risparmi</h1>
  <div class="card"><h3>${_t("h3_termica_vs_elettrica", "⚖️ Termica vs Elettrica")}</h3>
    <table style="width:100%">
      <tr><th>Voce</th><th style="text-align:right">🔴 Auto termica</th><th style="text-align:right">🟢 Auto elettrica</th><th style="text-align:right">💚 Differenza</th></tr>
      <tr><td>⛽ Carburante</td><td style="text-align:right"><span data-sv="t_carb">—</span> €</td><td style="text-align:right"><span data-sv="e_ric">—</span> €</td><td style="text-align:right"><b data-sv="d_carb">—</b> €</td></tr>
      <tr><td>🕘 Ricariche prima<span style="color:var(--muted);font-size:11px"> (dichiarate, <span data-sv="pre_kwh">—</span> kWh)</span></td><td style="text-align:right">—</td><td style="text-align:right"><span data-sv="e_pre">—</span> €</td><td style="text-align:right">—</td></tr>
      <tr><td>🔧 Tagliandi</td><td style="text-align:right"><span data-sv="t_tag">—</span> €</td><td style="text-align:right"><span data-sv="e_tag">—</span> €</td><td style="text-align:right"><b data-sv="d_tag">—</b> €</td></tr>
      <tr><td>📄 Bollo</td><td style="text-align:right"><span data-sv="t_bollo">—</span> €</td><td style="text-align:right"><span data-sv="e_bollo">—</span> €</td><td style="text-align:right"><b data-sv="d_bollo">—</b> €</td></tr>
      <tr style="border-top:2px solid var(--accent)"><td><b>TOTALE</b></td>
        <td style="text-align:right"><b data-sv="t_tot">—</b> €</td>
        <td style="text-align:right"><b data-sv="e_tot">—</b> €</td>
        <td style="text-align:right"><b style="color:var(--accent);font-size:17px" data-sv="d_tot">—</b> €</td></tr>
    </table>
    <div style="color:var(--muted);font-size:11.5px;margin-top:8px" data-sv="nota">Il risparmio è la differenza fra quello che avresti speso con l'auto termica e quello che hai speso davvero.</div>
  </div>

  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_confronto_costi", "📊 Confronto costi")}</h3>
      <div data-c="bar-risp"></div></div>
    <div class="card"><h3>${_t("h3_risparmio_per_periodo", "📅 Risparmio per periodo")}</h3>
      <div class="row"><span>${_t("lbl_mese", "Mese")}</span><b style="color:var(--accent)"><span data-f="risp_mese" data-dec="2">—</span> €</b></div>
      <div class="row"><span>${_t("lbl_anno", "Anno")}</span><b style="color:var(--accent)"><span data-f="risp_anno" data-dec="2">—</span> €</b></div>
      <div class="row" style="border-top:1px solid var(--line)"><span><b>Totale</b></span><b style="color:var(--accent)"><span data-sv="d_tot">—</span> €</b></div>
      <div class="row"><span>${_t("lbl_km_miei_dall_attivazione", "Km miei (dall'attivazione)")}</span><b><span data-sv="km">—</span> km</b></div>
      <div class="row"><span>${_t("lbl_prezzo_carburante", "Prezzo carburante")}</span><b><span data-sv="prezzo">—</span> €/l</b></div></div>
  </div>

  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_fotovoltaico", "☀️ Fotovoltaico")}</h3>
      <div class="row"><span>${_t("lbl_risparmiato_col_fv", "Risparmiato col FV")}</span><b style="color:var(--good);font-size:17px"><span data-sv="fv_eur" data-dec="2">—</span> €</b></div>
      <div class="row"><span>${_t("lbl_energia_dal_fv", "Energia dal FV")}</span><b><span data-sv="fv_kwh">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_ricaricato_fv_questo_mese", "Ricaricato FV questo mese")}</span><b><span data-f="fv_mese">—</span> kWh</b></div>
      <div class="row"><span>${_t("lbl_energia_fv_totale", "Energia FV totale")}</span><b><span data-f="fv_tot">—</span> kWh</b></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Risparmio = kWh dal FV × (costo rete casa − costo FV).</div></div>
    <div class="card"><h3>${_t("h3_come_si_calcola", "ℹ️ Come si calcola")}</h3>
      <div style="color:var(--muted);font-size:12.5px;line-height:1.8">
        <b>Termica</b>: km × consumo × prezzo carburante + tagliandi + bollo.<br>
        <b>Elettrica</b>: ricariche registrate + quelle dichiarate + tagliandi reali + bollo EV.<br>
        <b>Risparmio</b>: termica − elettrica. Periodi (mese/anno) usano i dati di quel periodo.</div></div>
  </div>

  <div class="card" style="margin-top:16px"><h3>${_t("h3_affidabilità_del_confronto", "🎯 Affidabilità del confronto")}</h3>
    <div class="row"><span><b>Da installazione</b> — solo dati reali ✅</span><b style="color:var(--good);font-size:17px"><span data-sv="i_diff">—</span> €</b></div>
    <div style="color:var(--muted);font-size:11.5px;margin-bottom:10px">
      <span data-sv="i_km">—</span> km dal <span data-sv="i_date">—</span> ·
      termica <span data-sv="i_term">—</span> € vs elettrica <span data-sv="i_ele">—</span> €</div>
    <div class="row" style="border-top:1px solid var(--line);padding-top:10px"><span><b>Totale</b> — include i valori dichiarati</span><b style="color:var(--accent);font-size:17px"><span data-sv="d_tot">—</span> €</b></div>
    <div style="color:var(--muted);font-size:11.5px"><span data-sv="km">—</span> km dall'attivazione (odometro − km iniziali)</div>
    <div data-sv="warn_sempre" style="color:var(--warn);font-size:11.5px;margin-top:6px"></div>
    <div class="note">${_t("note_confronto", "Il confronto <b>da installazione</b> è il più attendibile: entrambi i lati nascono da dati reali\n      (km percorsi con l'integrazione attiva contro ricariche registrate). Quello <b>totale</b> dipende dai\n      kWh/€ che hai inserito in Configura → Prezzi. Entrambi usano i km <b>dall'attivazione</b>, non\n      l'odometro intero: i chilometri già percorsi da altri (auto usata) non entrano nel confronto.")}</div>
  </div>`,


  p8: `<h1>Extra</h1>
  <div class="grid g3">
    <div class="card"><h3>${_t("h3_vampire_drain", "🔋 Vampire drain")}</h3><div class="big" style="font-size:32px;color:var(--accent)"><span data-f="vampire" data-dec="1">—</span><small>% oggi</small></div>
      <div style="color:var(--muted);font-size:12px;margin-top:6px">≈ <span data-attr="batteria_persa_da_fermo_oggi|equivalente_kwh">—</span> kWh oggi · ieri <b><span data-attr="batteria_persa_da_fermo_oggi|ieri_pct">—</span>%</b> (<span data-attr="batteria_persa_da_fermo_oggi|ieri_kwh">—</span> kWh)</div>
      <div style="color:var(--muted);font-size:12px;margin-top:4px">Settimana: <b><span data-attr="batteria_persa_da_fermo_oggi|settimana_pct">—</span>%</b> (<span data-attr="batteria_persa_da_fermo_oggi|settimana_kwh">—</span> kWh) · Mese: <b><span data-f="drain_mese_pct" data-dec="1">—</span>%</b> (<span data-attr="batteria_persa_da_fermo_mese|equivalente_kwh">—</span> kWh)</div></div>
    <div class="card"><h3>${_t("h3_co2_evitata", "🌍 CO2 evitata")}</h3><div class="big" style="font-size:32px;color:var(--good)"><span data-f="co2">—</span> <small>kg</small></div>
      <div style="color:var(--muted);font-size:12px;margin-top:6px">Anno: <span data-attr="co2_risparmiata|quest_anno">—</span> kg</div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:4px">evitata = termica − rete</div></div>
    <div class="card"><h3>${_t("h3_scadenze", "📅 Scadenze")}</h3>
      <table><tr><th>Tipo</th><th>Km / Giorni</th></tr><tbody data-c="tab-scadenze"></tbody></table></div></div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_meteo_vs_consumi", "🌦️ Meteo vs consumi")}</h3>
      <div class="row"><span>${_t("lbl_temperatura_esterna", "Temperatura esterna")}</span><b><span data-f="temp_est">—</span> °C</b></div>
      <div class="row"><span>${_t("lbl_consumo_attuale", "Consumo attuale")}</span><b><span data-f="kwh_100">—</span> kWh/100km</b></div>
      <div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">
        <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px">Media per stagione</div>
        <div data-c="stagioni"></div>
      </div></div>
    <div class="card"><h3>${_t("h3_top_e_stop_mese", "🏆 Top &amp; Stop · mese")}</h3>
      <div class="row"><span>${_t("lbl_migliore", "Migliore")}</span><b><span data-topstop="migliore|kwh_per_100km">—</span> kWh/100km</b></div>
      <div class="row"><span>${_t("lbl_peggiore", "Peggiore")}</span><b><span data-topstop="peggiore|kwh_per_100km">—</span> kWh/100km</b></div>
      <div class="row"><span>${_t("lbl_energia_casa_totale", "Energia casa (totale)")}</span><b><span data-f="energia_casa">—</span> kWh</b></div>
      <div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">
        <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px">🧭 Range reale vs dichiarato</div>
        <div data-c="range_cmp" style="min-height:96px"></div>
        <div style="color:var(--muted);font-size:11.5px;margin-top:6px">WLTP casa madre a 100% vs reale (capacità ÷ media di tutti i viaggi).</div>
      </div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_consumi_vs_temperatura", "🌡️ Consumi vs temperatura")}</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <select data-trend="trend" style="width:auto">
          <option value="week">${_t("opt_settimana", "Settimana")}</option>
          <option value="month" selected>${_t("opt_mese", "Mese")}</option>
          <option value="season">${_t("opt_stagione", "Stagione")}</option>
          <option value="all">${_t("opt_tutto", "Tutto")}</option>
        </select>
      </div>
      <div id="tempchart" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Un punto per viaggio (≥3 km): kWh/100km vs temperatura. <b>Freddo = blu, caldo = rosso</b>. La linea tratteggiata è la tendenza. Passa il mouse sui punti per i dettagli.</div></div>
    <div class="card"><h3>${_t("h3_consumi_per_fascia", "📊 Consumi per fascia")}</h3>
      <div id="tempbars" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Media kWh/100km in ogni fascia di temperatura. Passa il mouse sulle barre per i dettagli.</div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_trend_mensile_kwh_100km", "📈 Trend mensile kWh/100km")}</h3><div data-c="trend_mese" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Media mensile del consumo: vedi se migliora o peggiora.</div></div>
    <div class="card"><h3>${_t("h3_efficienza_per_zona", "📍 Efficienza per zona")}</h3><div data-c="eff_zona" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">kWh/100km medi per zona d'arrivo: dove consumi di più.</div></div>
  </div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_vampire_drain_7_gg", "🔋 Vampire drain (7 gg)")}</h3><div data-c="drain_week" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">% batteria persa da fermo ogni giorno.</div></div>
    <div class="card"><h3>${_t("h3_costo_ricarica_mese", "💶 Costo ricarica · mese")}</h3><div data-c="cost_mese" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Quanto spendi ogni mese in ricariche.</div></div>
    <div class="card"><h3>${_t("h3_prezzo_medio_kwh", "⚡ Prezzo medio €/kWh")}</h3><div data-c="prezzo_mese" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Prezzo medio di ogni kWh ricaricato.</div></div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_risparmio_vs_termica", "💰 Risparmio vs termica")}</h3><div data-c="risp_cmp" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Quanto avresti speso a termica vs quanto hai speso con l'EV.</div></div>
    <div class="card"><h3>${_t("h3_orario_di_partenza", "🕐 Orario di partenza")}</h3><div data-c="orari" style="min-height:160px"></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">A che ora parti di più: histogram per ora.</div></div>
  </div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_note", "ℹ️ Note")}</h3>
    <div style="color:var(--muted);font-size:12.5px;line-height:1.7">Vampire drain: % persa a fermo (batteria spenta).<br>CO2 evitata vs termica (termica − rete).<br>Scadenze: da <i>Prossima scadenza</i> (revisione/bollo/assicurazione).</div></div>`,

  p9: `<h1>Automazioni</h1>
  <div class="grid g2">
    <div class="card"><h3>${_t("h3_notifiche", "Notifiche")}</h3>
      <div class="row"><span>${_t("lbl_servizio_notify", "📨 Servizio notify")}</span><b data-f="notify">—</b></div>
      <div style="margin-top:10px;border-top:1px solid var(--line);padding-top:10px">
        <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">🔔 Notifiche — attiva/disattiva</div>
        <div data-c="notif-switches" style="display:flex;flex-direction:column;gap:2px"></div>
      </div>
      <div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px">
        <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">🤖 Automazioni create — attiva/disattiva</div>
        <div data-c="autos-created" style="display:flex;flex-direction:column;gap:2px"></div>
        <div style="color:var(--muted);font-size:11.5px;margin-top:8px">Sono le automazioni create in Home Assistant (Impostazioni → Automazioni). Accendile/spegni da qui, senza YAML.</div>
      </div></div>
    <div class="card"><h3>${_t("h3_programma_ricarica", "⏰ Programma ricarica")}</h3>
      <div class="row"><span>${_t("lbl_attivo", "Attivo")}</span><label class="switch"><input type="checkbox" data-schon="ricarica"><span></span></label></div>
      <div class="row"><span>${_t("lbl_inizio", "Inizio")}</span><input type="time" data-sch="ricarica" data-k="inizio" value="23:30"></div>
      <div class="row"><span>${_t("lbl_fine", "Fine")}</span><input type="time" data-sch="ricarica" data-k="fine" value="07:00"></div>
      <div class="row"><span>${_t("lbl_soc_obiettivo", "SoC obiettivo %")}</span><input type="number" data-n="n_target" min="50" max="100" style="width:80px"></div>
      <div class="row" style="flex-wrap:wrap;gap:6px"><span>${_t("lbl_giorni", "Giorni")}</span>
        <span><span class="chip dchip" data-schday="ricarica|mon">Lun</span><span class="chip dchip" data-schday="ricarica|tue">Mar</span><span class="chip dchip" data-schday="ricarica|wed">Mer</span><span class="chip dchip" data-schday="ricarica|thu">Gio</span><span class="chip dchip" data-schday="ricarica|fri">Ven</span><span class="chip dchip" data-schday="ricarica|sat">Sab</span><span class="chip dchip" data-schday="ricarica|sun">Dom</span></span>
      </div>
      <div class="btn" data-cmd="schsave_ricarica" style="margin-top:10px">💾 Salva programma ricarica</div>
    </div>
    <div class="card"><h3>${_t("h3_programma_clima", "❄️ Programma clima")}</h3>
      <div class="row"><span>${_t("lbl_attivo", "Attivo")}</span><label class="switch"><input type="checkbox" data-schon="clima"><span></span></label></div>
      <div class="row"><span>${_t("lbl_orario", "Orario")}</span><input type="time" data-sch="clima" data-k="inizio" value="07:00"></div>
      <div class="row" style="flex-wrap:wrap;gap:6px"><span>${_t("lbl_giorni", "Giorni")}</span>
        <span><span class="chip dchip" data-schday="clima|mon">Lun</span><span class="chip dchip" data-schday="clima|tue">Mar</span><span class="chip dchip" data-schday="clima|wed">Mer</span><span class="chip dchip" data-schday="clima|thu">Gio</span><span class="chip dchip" data-schday="clima|fri">Ven</span><span class="chip dchip" data-schday="clima|sat">Sab</span><span class="chip dchip" data-schday="clima|sun">Dom</span></span>
      </div>
      <div class="btn" data-cmd="schsave_clima" style="margin-top:10px">💾 Salva programma clima</div>
      <div style="color:var(--muted);font-size:11px;margin-top:6px">Premе il tasto Avvia A/C all'orario scelto (modo/temperatura non sono inviabili coi button Renault).</div>
    </div>
    <div class="card"><h3>${_t("h3_avviso_batteria_bassa", "🔔 Avviso batteria bassa")}</h3>
      <div class="row"><span>${_t("lbl_attivo", "Attivo")}</span><label class="switch"><input type="checkbox" data-sw="sw_low"><span></span></label></div>
      <div class="row"><span>${_t("lbl_soglia", "Soglia")}</span><input type="number" data-n="n_low_soc" min="5" max="80" step="1" style="width:80px"><span class="u">%</span></div>
      <div class="row"><span>${_t("lbl_dalle", "Dalle")}</span><input type="time" data-time="t_low_start"></div>
      <div class="row"><span>${_t("lbl_alle", "Alle")}</span><input type="time" data-time="t_low_end"></div>
      <div class="row" style="flex-wrap:wrap;gap:6px"><span>${_t("lbl_giorni", "Giorni")}</span>
        <span><span class="chip dchip" data-lowday="mon">Lun</span><span class="chip dchip" data-lowday="tue">Mar</span><span class="chip dchip" data-lowday="wed">Mer</span><span class="chip dchip" data-lowday="thu">Gio</span><span class="chip dchip" data-lowday="fri">Ven</span><span class="chip dchip" data-lowday="sat">Sab</span><span class="chip dchip" data-lowday="sun">Dom</span></span>
      </div>
      <div class="btn" data-cmd="lowsave" style="margin-top:10px">💾 Salva giorni</div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Una notifica al giorno quando l'auto è <b>a casa</b>, sotto la soglia, nella fascia oraria e nei giorni scelti.</div>
    </div>
  </div>
  <div style="color:var(--muted);font-size:11.5px;margin-top:8px">La schedulazione crea/aggiorna un'<b>automazione</b> in Home Assistant (orario + giorni) che preme il tasto di avvio.</div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_come_si_cambiano_i_parametri", "Come si cambiano i parametri")}</h3>
    <div style="color:var(--muted);font-size:13px;line-height:1.8">
      Tutto in <b>Impostazioni → Integrazioni → Renault EV Center → Configura</b>:
      servizio notify, % minima e fascia oraria del promemoria, modalità programmazione
      (orario o %), orari e % di avvio/stop, pulsante di avvio carica e number target
      per lo stop. Gli interruttori si trovano anche tra i dispositivi
      ("Renault EV Center" → switch).</div></div>`,

  p10: `<h1>Impostazioni</h1>
  <div class="compact">
  <div class="grid g3">
    <div class="card"><h3>${_t("h3_prezzi_energia", "Prezzi energia")}</h3>
      <div class="inp"><span>${_t("lbl_costo_casa", "Costo casa")}</span><input data-n="n_price_home"><span class="u">€/kWh</span></div>
      <div class="inp"><span>${_t("lbl_costo_colonnina", "Costo colonnina")}</span><input data-n="n_price_public"><span class="u">€/kWh</span></div>
      <div class="inp"><span>${_t("lbl_costo_fotovoltaico", "Costo fotovoltaico")}</span><input data-n="n_price_solar"><span class="u">€/kWh</span></div>
      <div class="inp"><span>${_t("lbl_prezzo_carburante", "Prezzo carburante")}</span><input data-n="n_fuel_price"><span class="u">€/l</span></div></div>
    <div class="card"><h3>${_t("h3_batteria", "Batteria")}</h3>
      <div class="inp"><span>${_t("lbl_obiettivo_ricarica", "Obiettivo ricarica")}</span><input data-n="n_target"><span class="u">%</span></div>
      <div class="inp"><span>${_t("lbl_capacità", "Capacità")}</span><input data-n="n_capacity"><span class="u">kWh</span></div>
      <div class="inp"><span>${_t("lbl_soh_ufficiale", "SOH ufficiale")}</span><input data-n="n_soh"><span class="u">%</span></div>
      <div class="inp"><span>${_t("lbl_costo_assicurazione", "Costo assicurazione")}</span><input data-n="n_assic"><span class="u">€/anno</span></div></div>
    <div class="card"><h3>${_t("h3_reset_e_export", "Reset &amp; export")}</h3>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div class="btn" data-cmd="close_trip">🏁 Chiudi viaggio ora</div>
        <div class="btn" data-cmd="reset_km">🔄 Reset contatori Km</div>
        <div class="btn" data-cmd="reset_energia">🔄 Reset contatori Energia</div>
        <div class="btn" data-cmd="reset_costi">🔄 Reset contatori Costi</div>
        <div class="btn" data-cmd="csv">📥 Esporta viaggi CSV</div>
        <div class="btn" data-cmd="export_data">${_t("btn_export_data", "⬇️ Esporta tutti i dati")}</div>
        <div class="btn" data-cmd="import_data">${_t("btn_import_data", "⬆️ Importa da file")}</div></div>
      <div style="color:var(--muted);font-size:11px;margin-top:8px">${_t("note_backup", "Un solo file JSON con viaggi, ricariche, storico e contatori. Importandolo su un'altra installazione i dati vengono sostituiti.")}</div></div></div>
  <div class="grid g4" style="margin-top:12px">
    <div class="card"><h3>${_t("h3_zone_ricariche", "🗺️ Zone ricariche")}</h3>
      <div data-c="zone-rows"><div style="color:var(--muted);font-size:12px">—</div></div>
      <div class="btn" data-cmd="save_zones" style="margin-top:8px">${_t("btn_salva_zone", "💾 Salva zone")}</div>
      <div style="color:var(--muted);font-size:11px;margin-top:6px">${_t("note_zone", "Le ricariche in queste zone contano come pubbliche, con il prezzo che imposti. Home resta la zona dei bilanciamenti wallbox e del fotovoltaico.")}</div></div>
    <div class="card palette"><h3>${_t("h3_aspetto_lingua", "🎨 Aspetto e lingua")}</h3>
      <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px">${_t("h3_palette_colori_renault", "🎨 Palette (colori Renault)")}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${THEMES.map(([id, dot, label]) => `<button class="btn" data-palette="${id}"><span class="sw" style="background:${dot}"></span> ${_t("theme_" + id, label)}</button>`).join("")}</div>
      <div class="inp" style="margin-top:12px"><span>${_t("lbl_lingua_pannello", "Lingua pannello")}</span>
        <select data-lang style="width:130px">
          <option value="">🌐 ${_t("opt_automatica_home_assistant", "Automatica (Home Assistant)")}</option>
          <option value="it">🇮🇹 Italiano</option>
          <option value="en">🇬🇧 English</option>
          <option value="fr">🇫🇷 Français</option>
          <option value="es">🇪🇸 Español</option>
          <option value="de">🇩🇪 Deutsch</option>
          <option value="hr">🇭🇷 Hrvatski</option>
          <option value="nl">🇳🇱 Nederlands</option>
        </select></div>
      <div style="border-top:1px solid var(--line);margin:12px 0;padding-top:10px;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em">${_t("h3_unita_visualizzazione", "📐 Unità e visualizzazione")}</div>
      <div class="inp"><span>${_t("lbl_dist_unit", "Unità distanza")}</span>
        <select data-disp="dist" style="width:150px"><option value="km">km</option><option value="mi">mi</option></select></div>
      <div class="inp"><span>${_t("lbl_currency", "Valuta")}</span>
        <select data-disp="cur" style="width:150px"><option value="EUR">€ EUR</option><option value="GBP">£ GBP</option></select></div>
      <div class="inp"><span>${_t("lbl_fx_gbp", "Tasso EUR→GBP")}</span>
        <input data-disp="fx" type="number" step="0.0001" min="0.1" max="5" style="width:110px"><span class="u">£/€</span></div>
      <div class="inp"><span>${_t("lbl_dec_sep", "Separatore decimali")}</span>
        <select data-disp="dec" style="width:150px">
          <option value="locale">${_t("opt_dec_locale", "Locale (lingua)")}</option>
          <option value="comma">${_t("opt_dec_comma", "Virgola (1.234,56)")}</option>
          <option value="dot">${_t("opt_dec_dot", "Punto (1,234.56)")}</option>
        </select></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:4px">${_t("note_display_only", "Solo visualizzazione pannello: sensori e storico restano in km/€.")}</div></div>
    <div class="card"><h3>${_t("h3_notifiche", "🔔 Notifiche")}</h3>
      <div class="inp"><span>${_t("lbl_servizio_notify_2", "Servizio notify")}</span><input data-ls="rec_notify" data-f="notify" style="width:110px"><span class="u"></span></div>
      <div class="inp"><span>${_t("lbl_preavviso_scadenze", "Preavviso scadenze")}</span><input data-ls="rec_preavviso" value="30"><span class="u">gg</span></div>
      <div class="inp" style="margin-top:8px"><span>${_t("lbl_nt_start", "Titolo avvio")}</span><input data-nt="cs_title" style="width:150px"><span class="u"></span></div>
      <div class="inp"><span>${_t("lbl_nt_end_title", "Titolo fine")}</span><input data-nt="cc_title" style="width:150px"><span class="u"></span></div>
      <div style="margin-top:8px;font-size:12px;color:var(--muted)">${_t("lbl_nt_end_body", "Messaggio fine ricarica")}</div>
      <textarea data-nt="cc_body" rows="4" style="width:100%;font-family:inherit;font-size:12px;background:var(--panel2);color:var(--fg);border:1px solid var(--line);border-radius:10px;padding:8px" placeholder="${_t("ph_nt_body", "📍 {zona}\n⚡️ {kwh:.2f} kWh\n🕐 {durata:.2f} h\n📊 {soc0:.0f}% → {soc1:.0f}%\n💰 €{costo:.2f}")}"></textarea>
      <div class="btn" data-cmd="notify_save" style="margin-top:8px">${_t("btn_notify_save", "💾 Salva testi")}</div>
      <div style="margin-top:10px;font-size:12px;color:var(--muted)">${_t("lbl_prova_notifiche", "▶ Invia una notifica di prova (dati di esempio)")}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        ${[["cs", "🟢 Avvio ricarica"], ["cc", "🔋 Fine ricarica"], ["lb", "⚠️ Batteria bassa"], ["sum", "📊 Riepilogo giornaliero"], ["dead", "🛡️ Scadenze"], ["bal", "🏠 Bilanciamento casa"], ["sol", "☀️ Bilanciamento solare"], ["gse_stop", "⛔ GSE stop"], ["gse_go", "▶️ GSE ripresa"], ["auto_start", "⏰ Avvio programmato"]].map(([k, l]) => `<div class="btn" style="flex:0 0 auto;padding:6px 10px;font-size:12px" data-cmd="notify_test" data-ntype="${k}">${l}</div>`).join("")}
      </div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">${_t("note_nt_vars", "Variabili: {zona} {kwh} {durata} {soc0} {soc1} {costo}. Vuoto = testo predefinito.")}</div></div>
    <div class="card" data-c="tyres-settings" style="display:none"><h3>${_t("h3_pressione_gomme", "🛞 Pressione gomme")}</h3>
      <div class="inp"><span>${_t("lbl_avviso_pressione", "Avviso pressione")}</span><label class="switch"><input type="checkbox" data-sw="sw_tyre"><span></span></label></div>
      <div class="inp"><span>${_t("lbl_pressione_minima", "Pressione minima")}</span><input type="number" data-n="n_tyre_min" min="1" max="4" step="0.1" style="width:80px"><span class="u">bar</span></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">${_t("note_pressione_gomme", "Una notifica al giorno quando una gomma scende sotto la soglia.")}</div></div>
  </div>
  <div class="card" style="margin-top:12px"><h3>${_t("h3_automazioni", "🤖 Automazioni")}</h3>
    <div class="note" style="margin-top:0;border-top:none;padding-top:0">${_t("note_crea", "Le notifiche (avvio, fine ricarica, batteria bassa) sono inviate direttamente dall'integrazione: non servono automazioni. Se hai ancora le vecchie automazioni «Renault EV Center», eliminale da Impostazioni → Automazioni per evitare notifiche doppie. Esempi pronti in examples/.")}</div></div>
  </div>`,

  p11: `<h1>Wallbox</h1>
  <div class="grid g3">
    <div class="card"><h3>${_t("h3_stato_wallbox", "🔌 Stato wallbox")}</h3>
      <img src="/renault_ev_center/images/wallbox.png" alt="Wallbox" style="display:block;width:100%;max-width:230px;height:150px;object-fit:contain;margin:0 auto 10px;filter:drop-shadow(0 8px 20px rgba(0,0,0,.45))">
      <div class="big" style="font-size:26px;color:var(--accent);text-align:center;margin-bottom:8px"><span data-wb="state">—</span></div>
      <div class="row"><span>${_t("lbl_potenza_ora", "Potenza ora")}</span><b><span data-wb="power">—</span></b></div>
      <div class="row"><span>${_t("lbl_corrente", "Corrente")}</span><b><span data-wb="current">—</span></b></div>
      <div class="row"><span>${_t("lbl_tensione", "Tensione")}</span><b><span data-wb="voltage">—</span></b></div>
      <div class="row"><span>${_t("lbl_temperatura", "Temperatura")}</span><b><span data-wb="temp">—</span></b></div>
      <div class="row"><span>${_t("lbl_motivo_limite", "Motivo limite")}</span><b><span data-wb="limit">—</span></b></div></div>
    <div class="card"><h3>${_t("h3_sessione_corrente", "⏱️ Sessione corrente")}</h3>
      <div class="big" style="font-size:32px;color:var(--good)"><span data-wb="session_kwh">—</span></div>
      <div class="row"><span>${_t("lbl_tempo_di_ricarica", "Tempo di ricarica")}</span><b><span data-wb="session_time">—</span></b></div>
      <div class="row"><span>${_t("lbl_potenza_wallbox", "Potenza wallbox")}</span><b><span data-wb="session_w">—</span></b></div>
      <div class="row"><span>${_t("lbl_energia_totale", "Energia totale")}</span><b><span data-wb="total_kwh">—</span></b></div>
      <div style="margin-top:12px;border-top:1px solid var(--line);padding-top:12px">
        <div style="color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px">🎚️ Corrente di carica (A)</div>
        <div class="inp"><span>${_t("lbl_limite", "Limite")}</span><input id="wb_amp" type="range" min="6" max="32" step="1" style="flex:1" oninput="this.closest('.inp').querySelector('#wb_amp_live').textContent=this.value+' A'"><b id="wb_amp_live" style="min-width:54px;text-align:right">—</b></div>
        <div style="color:var(--muted);font-size:11.5px;margin-top:4px" id="wb_amp_val">—</div>
        <div class="btn" data-cmd="wb_set_current" style="margin-top:10px;flex:0 0 auto;padding:8px 14px;font-size:13px">💾 Applica corrente</div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <div class="btn" data-cmd="wb_start" style="flex:1;background:linear-gradient(180deg,#22c55e,#16a34a);border-color:#16a34a;color:#fff;font-size:15px;font-weight:800;padding:12px 6px">▶️ AVVIA</div>
        <div class="btn" data-cmd="wb_stop" style="flex:1;background:linear-gradient(180deg,#ef4444,#b91c1c);border-color:#b91c1c;color:#fff;font-size:15px;font-weight:800;padding:12px 6px">⏹️ FERMA</div></div></div>
    <div class="card"><h3>${_t("h3_stima_ricarica", "⏱️ Stima ricarica")}</h3>
      <div class="row"><span>${_t("lbl_tempo_stimato", "Tempo stimato")}</span><b data-f="tempo_ric">—</b></div>
      <div class="row"><span>${_t("lbl_orario_stimato", "Orario stimato")}</span><b data-f="ora_compl">—</b></div>
      <div class="row"><span>${_t("lbl_costo_stimato", "Costo stimato")}</span><b><span data-f="costo_corr" data-dec="2">—</span> €</b></div>
      <div class="inp"><span>${_t("lbl_obiettivo_ricarica", "Obiettivo ricarica")}</span><input data-n="n_target" style="width:80px"><span class="u">%</span></div>
      <div class="note">${_t("note_stima_verso_il_obiettivo_configurato_con", "Stima verso il % obiettivo configurato. Con auto non in carica mostra l'ultimo stato.")}</div></div></div>
  <div class="card" style="margin-top:16px"><h3>${_t("h3_potenza_wallbox_48_h", "⚡ Potenza wallbox (48 h)")}</h3>
    <div id="wbchart" style="min-height:150px"></div>
    <div style="color:var(--muted);font-size:11.5px;margin-top:6px">Sensore preso da <b>Configura → Wallbox → Potenza istantanea</b>.</div></div>
  <div class="grid g3" style="margin-top:16px">
    <div class="card"><h3>${_t("h3_bilanciamento_casa", "🏠 Bilanciamento casa")}</h3>
      <div class="row"><span>${_t("lbl_attivo", "Attivo")}</span><label class="switch"><input type="checkbox" data-sw="sw_home"><span></span></label></div>
      <div class="row"><span>${_t("lbl_consumo_casa", "Consumo casa")}</span><b><span data-wb="home_w">—</span> W</b></div>
      <div class="row"><span>${_t("lbl_soglia_contatore", "Soglia contatore")}</span><b><span data-wb="home_hi">—</span> W</b></div>
      <div class="row"><span>${_t("lbl_ampere_wallbox", "Ampere wallbox")}</span><b><span data-wb="home_amps">—</span> A</b></div>
      <div class="note">${_t("note_sopra_la_soglia_10_min_ridotta_a_sotto_l", "Sopra la soglia 10 min → Ridotta A; sotto l'80% per 15 min → Max A. Sensore/contatore in <b>Configura → Bilanciamento casa</b>.")}</div></div>
    <div class="card" id="gse-card"><h3>${_t("h3_sperimentazione_gse", "⚡ Sperimentazione GSE")}</h3>
      <div class="row"><span>${_t("lbl_attiva", "Attiva")}</span><label class="switch"><input type="checkbox" data-sw="sw_gse"><span></span></label></div>
      <div class="row"><span>${_t("lbl_limite_adesso", "Limite adesso")}</span><b data-wb="gse_now">—</b></div>
      <div class="row"><span>${_t("lbl_fascia_piena", "Fascia piena")}</span><b><span data-wb="gse_fascia">—</span></b></div>
      <div class="note">${_t("note_fuori_fascia_la_wallbox_è_limitata_alla_", "Fuori fascia la wallbox è limitata alla potenza ridotta. Orari in <b>Configura → Sperimentazione GSE</b>.")}</div></div>
    <div class="card"><h3>${_t("h3_bilanciamento_fotovoltaico", "☀️ Bilanciamento fotovoltaico")}</h3>
      <div class="row"><span>${_t("lbl_attivo", "Attivo")}</span><label class="switch"><input type="checkbox" data-sw="sw_bal"><span></span></label></div>
      <div class="row"><span>${_t("lbl_batteria_solo_senza_sole", "Batteria solo senza sole")}</span><label class="switch"><input type="checkbox" data-sw="sw_night"><span></span></label></div>
      <div class="row"><span>${_t("lbl_surplus_rete", "Surplus rete")}</span><b><span data-wb="bal_surplus">—</span> W</b></div>
      <div class="row"><span>${_t("lbl_prelievo_rete", "Prelievo rete")}</span><b><span data-wb="bal_grid">—</span> W</b></div>
      <div class="row"><span>${_t("lbl_ampere_impostati", "Ampere impostati")}</span><b><span data-wb="bal_amps">—</span> A</b></div>
      <div class="note">${_t("note_adatta_gli_ampere_per_tenere_il_prelievo", "Adatta gli ampere per tenere il prelievo da rete ~0. Con <b>Batteria solo senza sole</b> di giorno l'auto va a <b>solare puro</b>; la batteria entra solo quando la rete importa (sera/notte). Sensori in <b>Configura → Fotovoltaico</b>.")}</div></div></div>`,
  p12: `<h1>${_t("h3_apprendimento", "Pronto per partire")}</h1>
  <div class="card"><h3>${_t("lrn_status", "Stato")}</h3>
    <div class="row"><span>${_t("lrn_status", "Stato")}</span><b style="color:var(--accent);font-size:17px" data-l="status">—</b></div>
    <div class="row"><span>${_t("lrn_samples", "Campioni")}</span><b data-l="samples">—</b></div>
    <div class="bar" style="margin-top:8px"><i data-l="learnbar" style="width:0%"></i></div>
    <div style="color:var(--muted);font-size:11.5px;margin-top:6px" data-l="reserve">—</div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3>${_t("lrn_week", "Settimana tipica")}</h3>
      <table style="width:100%"><tr><th>${_t("lrn_week", "Settimana tipica")}</th><th>km</th><th>${_t("lrn_next", "Prossima partenza")}</th><th>${_t("lrn_samples", "Campioni")}</th><th>${_t("lrn_source", "Fonte")}</th></tr>
      <tbody data-l="week"></tbody></table></div>
    <div class="card"><h3>${_t("lrn_next", "Prossima partenza")}</h3>
      <div class="row"><span>${_t("lrn_next", "Prossima partenza")}</span><b data-l="next">—</b></div>
      <div class="row"><span>${_t("lrn_source", "Fonte")}</span><b data-l="source">—</b></div>
      <div class="row"><span>${_t("lrn_missing", "kWh mancanti")}</span><b data-l="missing">—</b></div>
      <div class="row"><span>${_t("lrn_target", "SoC target")}</span><b data-l="target">—</b></div>
      <div class="bar" style="margin-top:8px"><i data-l="socbar" style="width:0%"></i></div>
    </div>
  </div>
  <div class="grid g2" style="margin-top:14px">
    <div class="card"><h3>${_t("lrn_notify", "Notifiche")}</h3>
      <div class="row"><span>${_t("lrn_avviso_serale", "Avviso serale")}</span><b data-l="last_evening">—</b></div>
      <div class="row"><span>${_t("lrn_avviso_carica_ora", "Carica ora")}</span><b data-l="last_now">—</b></div>
      <div class="row"><span>${_t("lrn_plug_null", "sconosciuta")}</span><b data-l="plug">—</b></div>
    </div>
    <div class="card"><h3>${_t("lrn_shadow", "Shadow mode")}</h3>
      <div class="row"><span>${_t("lrn_status", "Stato")}</span><b data-l="shadow">—</b></div>
      <div class="bar" style="margin-top:8px"><i data-l="shadowbar" style="width:0%"></i></div>
      <div style="color:var(--muted);font-size:11.5px;margin-top:6px">${_t("lrn_only", "Solo avvisi: nessun controllo wallbox")}</div>
    </div>
  </div>`,

});

if (!customElements.get("renault-ev-center-panel")) {
  customElements.define("renault-ev-center-panel", RenaultEvCenterPanel);
}


