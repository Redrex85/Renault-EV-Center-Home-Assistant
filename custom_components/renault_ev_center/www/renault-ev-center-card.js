/**
 * Renault EV Center Card
 * ======================
 * Card Lovelace dedicata: auto con barra batteria, stato carica,
 * efficienza, viaggio in corso e wallbox — in un solo blocco.
 *
 * Installazione:
 *   1) copia questo file in /config/www/renault-ev-center/
 *   2) Impostazioni → Dashboard → ⋮ → Risorse → + → URL:
 *      /renault_ev_center/www/renault-ev-center-card.js
 *   3) aggiungi la card manuale di tipo "custom:renault-ev-center-card"
 *
 * Configurazione:
 *   type: custom:renault-ev-center-card
 *   name: Renault            # prefisso entità (il nome dell'auto)
 *   image: /renault_ev_center/images/custom.png
 *   battery_entity: sensor.battery_level
 *   range_entity: sensor.battery_autonomy
 *   odometer_entity: sensor.mileage
 *   tap_action:              # facoltativo: senza, il tocco apre il dettaglio della batteria
 *     action: navigate       # more-info (predefinito) | navigate | none
 *     navigation_path: /renault-ev-center
 *
 * Testi e fondo dal tema di Home Assistant; il palco segue i colori scelti nel pannello. Lingua, miglia, sterline e separatore
 * decimale sono quelli scelti nel pannello.
 */
const CARD_VER = "1.5.0-beta";
let _cardVerChecked = false;
/** stesso carattere del pannello, da un file locale: si registra una volta sola nel documento */
(function () {
  if (typeof document === "undefined" || !document.fonts || typeof FontFace === "undefined" || window.__recFont) return;
  window.__recFont = true;
  const base = "/renault_ev_center/www/ev-center-sans";
  const latino = "U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212";
  // "EV Center Cifre" è lo stesso file col riquadro stretto: i numeri grandi non invadono le righe vicine
  for (const [nome, file, unicodeRange, metrica] of [
    ["EV Center Sans", "", latino], ["EV Center Sans", "-ext", "U+0100-0130,U+0132-0151,U+0154-017F"],
    ["EV Center Cifre", "", latino, { ascentOverride: "80%", descentOverride: "10%", lineGapOverride: "0%" }]]) {
    try { document.fonts.add(new FontFace(nome, `url(${base}${file}.woff2?v=${CARD_VER}) format("woff2")`, { weight: "400 700", stretch: "100% 125%", display: "swap", unicodeRange, ...metrica })); }
    catch (e) { /* resta il carattere di Home Assistant */ }
  }
})();

/** testo non fidato dentro innerHTML */
/** il numero e la sua unità non si spezzano a capo (come nel pannello) */
function _unito(s) {
  return String(s).replace(/(\d)[ \xa0](?=(?:kWh|kW|km|mi|W|A|V|°C|bar|%|€|£|h|min|s)(?![\p{L}\p{N}]))/gu, "$1\xa0");
}
function _esc(v) {
  return String(v === null || v === undefined ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/** come lo slugify di HA: "Megane E-Tech" -> "megane_e_tech" */
function _slug(s) {
  return String(s).toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}
/** URL di immagine accettato: http(s), percorso assoluto o data:image; altrimenti "" */
function _safeUrl(u) {
  const s = String(u || "").trim();
  return /^(https?:\/\/|\/|data:image\/)/i.test(s) ? s : "";
}

const _CARD_LANGS = ["it", "en", "fr", "es", "de", "hr", "nl"];
const _CARD_LOCALES = { it: "it-IT", en: "en-GB", fr: "fr-FR", es: "es-ES", de: "de-DE", hr: "hr-HR", nl: "nl-NL" };
/** testi della card: chiave|it|en|fr|es|de|hr|nl */
const _CARD_TESTI = `
apri|Apri i dettagli di {nome}|Open details of {nome}|Ouvrir les détails de {nome}|Abrir los detalles de {nome}|Details zu {nome} öffnen|Otvori pojedinosti: {nome}|Details van {nome} openen
foto|Foto di {nome}|Photo of {nome}|Photo de {nome}|Foto de {nome}|Foto von {nome}|Fotografija: {nome}|Foto van {nome}
autonomia|di autonomia|of range|d'autonomie|de autonomía|Reichweite|dometa|actieradius
batt|Batteria {pct}%|Battery {pct}%|Batterie {pct} %|Batería {pct} %|Batterie {pct} %|Baterija {pct} %|Accu {pct}%
obiettivo|obiettivo {soc}%|target {soc}%|objectif {soc} %|objetivo {soc} %|Ziel {soc} %|cilj {soc} %|doel {soc}%
carica|In carica|Charging|En charge|Cargando|Lädt|Puni se|Aan het laden
kw| a {kw} kW| at {kw} kW| à {kw} kW| a {kw} kW| mit {kw} kW| na {kw} kW| met {kw} kW
fine|, fine alle {ora}|, done at {ora}|, fin à {ora}|, termina a las {ora}|, fertig um {ora}|, gotovo u {ora}|, klaar om {ora}
tipo_nessuna|Non in Carica|Not charging|Pas en charge|Sin cargar|Nicht laden|Ne puni se|Niet aan het laden
tipo_casa|Ricarica a Casa|Home charging|Charge à domicile|Carga en casa|Laden zu Hause|Punjenje kod kuće|Laden thuis
tipo_fv|Ricarica Fotovoltaico|Solar charging|Charge solaire|Carga solar|Solar laden|Solarno punjenje|Laden op zonne-energie
tipo_pubblica|Ricarica Pubblica|Public charging|Charge publique|Carga pública|Öffentlich laden|Javno punjenje|Openbaar laden
fine_soc|, {al}{soc}% alle {ora}|, {soc}% at {ora}|, {soc} % à {ora}|, {soc} % a las {ora}|, {soc} % um {ora}|, {soc} % u {ora}|, {soc}% om {ora}
viaggio|In viaggio|Driving|En route|En trayecto|Unterwegs|Na putu|Onderweg
viaggio_km|In viaggio da {km}|Driving for {km}|En route depuis {km}|En trayecto desde hace {km}|Seit {km} unterwegs|Na putu već {km}|Onderweg sinds {km}
collegata|Collegata, non in carica, {dove}|Plugged in, not charging, {dove}|Branchée, pas en charge, {dove}|Enchufado, sin cargar, {dove}|Angesteckt, lädt nicht, {dove}|Priključen, ne puni se, {dove}|Aangesloten, laadt niet, {dove}
staccata|Scollegata, {dove}|Unplugged, {dove}|Débranchée, {dove}|Desenchufado, {dove}|Nicht angesteckt, {dove}|Iskopčan, {dove}|Niet aangesloten, {dove}
ferma|Non in carica|Not charging|Pas en charge|Sin cargar|Lädt nicht|Ne puni se|Laadt niet
a_casa|a Casa|at Home|à la maison|en Casa|zu Hause|kod Kuće|thuis
fuori|fuori casa|away from home|hors de la maison|fuera de casa|außer Haus|izvan kuće|niet thuis
nodati|L'auto non ha ancora inviato dati. Apri il pannello e premi Aggiorna dati auto.|The car has not sent any data yet. Open the panel and press Refresh car data.|La voiture n'a pas encore envoyé de données. Ouvrez le panneau et appuyez sur Actualiser les données.|El coche aún no ha enviado datos. Abre el panel y pulsa Actualizar datos.|Das Auto hat noch keine Daten gesendet. Öffne das Panel und tippe auf Fahrzeugdaten aktualisieren.|Auto još nije poslao podatke. Otvorite ploču i pritisnite Osvježi podatke.|De auto heeft nog geen gegevens gestuurd. Open het paneel en druk op Gegevens vernieuwen.
oggi|Oggi|Today|Aujourd'hui|Hoy|Heute|Danas|Vandaag
km_oggi|percorsi|driven|parcourus|recorridos|gefahren|prijeđeno|gereden
km_oggi_odo|percorsi, dal contachilometri|driven, by the odometer|parcourus, selon le compteur|recorridos, según el cuentakilómetros|gefahren, laut Kilometerzähler|prijeđeno, prema brojaču kilometara|gereden, volgens de kilometerteller
consumata_viaggi|batteria usata nei viaggi|battery used on trips|batterie utilisée en trajet|batería usada en viajes|Batterie für Fahrten|baterija za vožnje|accu voor ritten
usati_viaggi|energia usata nei viaggi|energy used on trips|énergie utilisée en trajet|energía usada en viajes|Energie für Fahrten|energija za vožnje|energie voor ritten
consumata_sosta|batteria usata, sosta compresa|battery used, parking included|batterie utilisée, stationnement compris|batería usada, con aparcamiento|Batterie verbraucht, mit Standzeit|potrošeno baterije, s mirovanjem|accu gebruikt, met stilstand
usati_sosta|energia usata, sosta compresa|energy used, parking included|énergie utilisée, stationnement compris|energía usada, con aparcamiento|Energie verbraucht, mit Standzeit|potrošeno energije, s mirovanjem|energie gebruikt, met stilstand
spesa|spesa ricariche|charging cost|coût des recharges|coste de recarga|Ladekosten|trošak punjenja|laadkosten
km_kwh|{u} con 1 kWh|{u} per kWh|{u} par kWh|{u} por kWh|{u} pro kWh|{u} po kWh|{u} per kWh
kwh_100|kWh ogni 100 {u}|kWh per 100 {u}|kWh aux 100 {u}|kWh cada 100 {u}|kWh pro 100 {u}|kWh na 100 {u}|kWh per 100 {u}
costo_km|costo al {u}|cost per {u}|coût au {u}|coste por {u}|Kosten pro {u}|trošak po {u}|kosten per {u}
a_bordo|a bordo|on board|à bord|en batería|an Bord|u bateriji|aan boord
odo|contachilometri|odometer|compteur|cuentakilómetros|Kilometerstand|brojač kilometara|kilometerstand
fermi|Dati dell'auto fermi da {quando}|Car data not updated since {quando}|Données de la voiture figées depuis {quando}|Datos del coche sin actualizar desde {quando}|Fahrzeugdaten unverändert seit {quando}|Podaci auta nisu osvježeni od {quando}|Autogegevens niet bijgewerkt sinds {quando}
agg|Dati dell'auto: {quando}|Car data: {quando}|Données de la voiture : {quando}|Datos del coche: {quando}|Fahrzeugdaten: {quando}|Podaci auta: {quando}|Autogegevens: {quando}
av_batt|Batteria al {batt}%, sotto la soglia del {soglia}%|Battery at {batt}%, below the {soglia}% threshold|Batterie à {batt} %, sous le seuil de {soglia} %|Batería al {batt} %, por debajo del umbral del {soglia} %|Batterie bei {batt} %, unter der Schwelle von {soglia} %|Baterija na {batt} %, ispod praga od {soglia} %|Accu op {batt}%, onder de drempel van {soglia}%
av_gomme|Pressione gomme bassa: {elenco}|Low tyre pressure: {elenco}|Pression des pneus basse : {elenco}|Presión de neumáticos baja: {elenco}|Reifendruck niedrig: {elenco}|Nizak tlak u gumama: {elenco}|Lage bandenspanning: {elenco}
fl|Ant. sx|Front left|Av. gauche|Del. izq.|Vorne links|Prednja lijevo|Voor links
fr|Ant. dx|Front right|Av. droit|Del. dcha.|Vorne rechts|Prednja desno|Voor rechts
rl|Post. sx|Rear left|Ar. gauche|Tras. izq.|Hinten links|Stražnja lijevo|Achter links
rr|Post. dx|Rear right|Ar. droit|Tras. dcha.|Hinten rechts|Stražnja desno|Achter rechts
av_scaduta|{nome}: scadenza passata da {n} giorni|{nome}: overdue by {n} days|{nome} : en retard de {n} jours|{nome}: plazo vencido hace {n} días|{nome}: seit {n} Tagen überfällig|{nome}: rok prošao prije {n} dana|{nome}: {n} dagen te laat
av_ieri|{nome}: scaduta ieri|{nome}: overdue since yesterday|{nome} : échue hier|{nome}: venció ayer|{nome}: seit gestern überfällig|{nome}: isteklo jučer|{nome}: sinds gisteren te laat
av_oggi|{nome}: scade oggi|{nome}: due today|{nome} : échéance aujourd'hui|{nome}: vence hoy|{nome}: heute fällig|{nome}: istječe danas|{nome}: vervalt vandaag
av_domani|{nome}: scade domani|{nome}: due tomorrow|{nome} : échéance demain|{nome}: vence mañana|{nome}: morgen fällig|{nome}: istječe sutra|{nome}: vervalt morgen
av_tra|{nome}: scade tra {n} giorni|{nome}: due in {n} days|{nome} : échéance dans {n} jours|{nome}: vence en {n} días|{nome}: in {n} Tagen fällig|{nome}: istječe za {n} dana|{nome}: vervalt over {n} dagen
av_km_oltre|{nome}: soglia superata di {km}|{nome}: exceeded by {km}|{nome} : seuil dépassé de {km}|{nome}: límite superado en {km}|{nome}: um {km} überschritten|{nome}: granica prekoračena za {km}|{nome}: {km} over de grens
av_km_tra|{nome}: mancano {km}|{nome}: {km} to go|{nome} : encore {km}|{nome}: faltan {km}|{nome}: noch {km}|{nome}: još {km}|{nome}: nog {km}
av_problema|Ultimo aggiornamento dei dati non riuscito|The last data update failed|La dernière mise à jour des données a échoué|La última actualización de datos falló|Die letzte Datenaktualisierung ist fehlgeschlagen|Zadnje osvježavanje podataka nije uspjelo|De laatste gegevensupdate is mislukt
s_revisione|Revisione|Inspection|Contrôle technique|Revisión|HU|Tehnički pregled|APK
s_bollo|Bollo|Road tax|Taxe auto|Impuesto|Kfz-Steuer|Cestarina|Wegenbelasting
s_assicurazione|Assicurazione|Insurance|Assurance|Seguro|Versicherung|Osiguranje|Verzekering
sc_per_data|a data|by date|à date fixe|por fecha|nach Datum|po datumu|op datum
sc_per_km|a chilometri|by distance|au kilométrage|por kilómetros|nach Kilometern|po kilometrima|op kilometers
s_tagliando|Tagliando|Service|Entretien|Mantenimiento|Wartung|Servis|Onderhoud
s_gomme|Cambio gomme|Tyre change|Changement de pneus|Cambio de neumáticos|Reifenwechsel|Zamjena guma|Bandenwissel
s_consegna|Tagliando annuale (consegna)|Yearly service (delivery)|Entretien annuel (livraison)|Mantenimiento anual (entrega)|Jahresservice (Übergabe)|Godišnji servis (isporuka)|Jaarlijks onderhoud (aflevering)
a|a {luogo}|at {luogo}|à {luogo}|en {luogo}|bei {luogo}|na lokaciji {luogo}|bij {luogo}
av_sc_scadute|Scadute: {elenco}|Overdue: {elenco}|En retard : {elenco}|Vencidos: {elenco}|Überfällig: {elenco}|Isteklo: {elenco}|Te laat: {elenco}
av_sc_arrivo|In scadenza: {elenco}|Due soon: {elenco}|Bientôt à échéance : {elenco}|Por vencer: {elenco}|Bald fällig: {elenco}|Uskoro istječe: {elenco}|Binnenkort: {elenco}
`;
const _cardDiz = Object.fromEntries(_CARD_TESTI.trim().split("\n").map((r) => { const [k, ...v] = r.split("|"); return [k, v]; }));

const _CARD_STILE = `
:host{display:block;container-type:inline-size}
[hidden]{display:none!important}
ha-card{position:relative;display:block;overflow:hidden;color:var(--primary-text-color);
  --segno:color-mix(in srgb,var(--primary-color,#03a9f4) 70%,var(--primary-text-color));
  --male:color-mix(in srgb,var(--error-color,#db4437) 75%,var(--primary-text-color));
  --avviso:color-mix(in srgb,var(--warning-color,#ffa600) 60%,var(--primary-text-color));
  --bene:color-mix(in srgb,var(--success-color,#43a047) 80%,var(--primary-text-color))}
.c{padding:0 16px 16px;font:400 14px/1.4 "EV Center Sans",var(--ha-font-family-body,Roboto),"Segoe UI",system-ui,sans-serif}
/* il palco del pannello in piccolo: l'auto sul pavimento LED che è la batteria. Il tema è quello scelto
   nel pannello, chiaro e scuro li dice Home Assistant */
.palco{--curva:cubic-bezier(.16,1,.3,1);position:relative;isolation:isolate;overflow:hidden;height:276px;margin:0 -16px;color:var(--w-txt);background:radial-gradient(46% 60% at 66% 42%,var(--w1),transparent),linear-gradient(180deg,var(--w2),var(--w3) 78%)}
.c[data-theme="ev"]{--w1:#474c5d;--w2:#20232d;--w3:#13151b;--w-txt:#f7f8fa;--w-muted:#c2c8d4;--led:#ffd23f}
.c[data-theme="ev"][data-mode="light"]{--w1:#ffe88f;--w2:#ffd23f;--w3:#fcc81f;--w-txt:#16130a;--w-muted:#4a3c05;--led:#ffd23f}
.c[data-theme="blu"]{--w1:#3463c4;--w2:#152c62;--w3:#0c1734;--w-txt:#f4f7ff;--w-muted:#c3d2f2;--led:#7fb0ff}
.c[data-theme="blu"][data-mode="light"]{--w1:#4a86f5;--w2:#1f5fd6;--w3:#1a51bd;--w-txt:#ffffff;--w-muted:#e6eeff;--led:#8fb9ff}
.c[data-theme="giallo"]{--w1:#6d611f;--w2:#2d2810;--w3:#171509;--w-txt:#fbf8ec;--w-muted:#d3cbb0;--led:#ffe34d}
.c[data-theme="giallo"][data-mode="light"]{--w1:#fff4a3;--w2:#ffe34d;--w3:#f8d62f;--w-txt:#171505;--w-muted:#4a4204;--led:#ffe34d}
.c[data-theme="verde"]{--w1:#2a7355;--w2:#13382a;--w3:#0b1d15;--w-txt:#f1faf5;--w-muted:#bcd8ca;--led:#6fe3ac}
.c[data-theme="verde"][data-mode="light"]{--w1:#2f9a6d;--w2:#17734c;--w3:#115c3c;--w-txt:#ffffff;--w-muted:#dcf3e8;--led:#7ceab6}
.c[data-theme="aviation"]{--w1:#667287;--w2:#2d333e;--w3:#171a20;--w-txt:#f6f8fb;--w-muted:#c8cfda;--led:#dfe9f6}
.c[data-theme="aviation"][data-mode="light"]{--w1:#f3f7fc;--w2:#cfdae8;--w3:#bccadb;--w-txt:#12161c;--w-muted:#3b4554;--led:#dfe9f6}
.testa{padding:16px 48px 0 16px}
h2{min-width:0;margin:0;font-size:17px;font-weight:650;font-stretch:112%;overflow-wrap:anywhere}
/* il bottone è la freccia in alto; il suo ::after copre tutta la card (tocco ovunque): per questo
   non è "position", o coprirebbe solo se stesso; sta sul palco con un margine negativo */
.tocco{isolation:isolate;display:flex;align-items:center;justify-content:center;width:32px;height:28px;margin:-262px -6px 252px auto;padding:0;border:0;background:none;color:var(--w-txt);cursor:pointer;-webkit-tap-highlight-color:transparent}
.tocco svg{transition:transform .35s var(--curva)}
.tocco:hover svg{transform:translateX(4px)}
.tocco::after{content:"";position:absolute;inset:0;z-index:1;border-radius:var(--ha-card-border-radius,12px)}
.tocco:hover::after{background:color-mix(in srgb,var(--primary-text-color) 3%,transparent)}
.tocco:active::after{background:color-mix(in srgb,var(--primary-text-color) 7%,transparent)}
.tocco:focus-visible{outline:none}
.tocco:focus-visible::after{outline:3px solid var(--segno);outline-offset:-4px}
.cima{padding:0 16px}
.cifre{position:relative;z-index:-1;min-width:0;margin-top:10px}
.pct{font-family:"EV Center Cifre","EV Center Sans",var(--ha-font-family-body,Roboto),"Segoe UI",system-ui,sans-serif;display:flex;align-items:flex-start;font-size:clamp(64px,23cqi,112px);font-weight:700;font-stretch:125%;line-height:.86;letter-spacing:-.05em}
.pct small{margin:.02em 0 0 .08em;font-size:.36em;font-weight:700;line-height:1;letter-spacing:0;color:var(--w-muted)}
.aut{margin-top:10px;line-height:1.25;font-size:18px;font-weight:700;font-stretch:125%;letter-spacing:-.02em}
.aut span+span{font-size:13px;font-weight:450;font-stretch:100%;letter-spacing:0;color:var(--w-muted)}
@container (max-width:519px){.aut span+span{display:block}}
.foto{position:absolute;right:3%;bottom:22px;width:62%;height:158px;object-fit:contain;object-position:100% 100%;filter:drop-shadow(0 8px 7px rgba(0,0,0,.45));animation:entra .9s var(--curva) backwards}
.foto.quadro{right:16px;bottom:44px;width:auto;max-width:46%;height:128px;border-radius:16px;object-fit:cover}
/* pavimento */
.suolo{position:absolute;z-index:-1;right:0;bottom:0;left:0;height:72px;perspective:300px;perspective-origin:50% -24px;background:linear-gradient(180deg,#1b1d24,#0a0b0e 55%)}
.barra{position:absolute;right:3%;bottom:10px;left:3%;height:130px;border-radius:5px;background:rgba(255,255,255,.1);transform:rotateX(66deg);transform-origin:50% 100%}
.barra i{position:relative;display:block;height:100%;overflow:hidden;border-radius:5px 0 0 5px;background:var(--led);box-shadow:0 0 30px -4px var(--led);transition:width .9s var(--curva)}
.barra.bassa i{background:#ff9186;box-shadow:0 0 30px -4px #ff9186}
.barra i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent 40%,rgba(255,255,255,.8) 50%,transparent 60%);opacity:0;transform:translateX(-60%)}
.c[data-stato="carica"] .barra i::after{opacity:1;animation:corri 2.6s linear infinite}
.barra::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent calc(100% - 3px),#0a0b0e 0) 0 0/2.5% 100%,linear-gradient(0deg,transparent calc(100% - 6px),#0a0b0e 0) 0 0/100% 25%}
.barra s{position:absolute;z-index:1;top:-5%;bottom:-5%;width:5px;margin-left:-2.5px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px #0a0b0e}
@keyframes corri{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
@keyframes entra{from{opacity:0;transform:translateX(48px)}}
.c[data-moto="no"] *,.c[data-moto="no"] *::after{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){*,*::after{animation:none!important;transition:none!important}}
h3{margin:0 0 8px;font-size:13px;font-weight:600}
.frase{display:flex;align-items:baseline;gap:10px;margin:18px 0 0;font-size:17px;font-weight:650;font-stretch:106%;line-height:1.3}
.frase i{flex:none;width:10px;height:10px;border-radius:999px;background:var(--secondary-text-color)}
.frase.carica i{background:var(--bene)}
.frase.viaggio i{background:var(--segno)}
.sotto{margin:4px 0 0 20px;font-size:13px;color:var(--secondary-text-color)}
.avvisi{list-style:none;margin:12px 0 0;padding:0}
.avvisi li{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-top:1px solid var(--divider-color);font-size:13px}
.avvisi svg{flex:none;width:16px;height:16px;margin-top:1px;fill:none;stroke:var(--avviso);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.avvisi li.bad svg{stroke:var(--male)}
/* sopra il ::after della freccia: aprire il dettaglio non è un tocco sulla card */
.avvisi details{position:relative;z-index:2;flex:1;min-width:0}
.avvisi summary{cursor:pointer;margin:-8px 0;padding:8px 0;list-style:none}
.avvisi summary::-webkit-details-marker{display:none}
.avvisi summary::after{content:"";display:inline-block;width:6px;height:6px;margin-left:8px;vertical-align:2px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg)}
.avvisi details[open] summary::after{vertical-align:-2px;transform:rotate(-135deg)}
.avvisi summary:focus-visible{outline:2px solid var(--segno);outline-offset:-2px}
.avvisi details div{padding-top:8px;color:var(--secondary-text-color)}
.sez{margin-top:16px;padding-top:12px;border-top:1px solid var(--divider-color)}
dl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 12px;margin:0}
dl.tre{grid-template-columns:repeat(3,minmax(0,1fr))}
dl.due{grid-template-columns:repeat(2,minmax(0,1fr))}
dl>div{display:flex;flex-direction:column;min-width:0}
dt{order:2;font-size:12px;color:var(--secondary-text-color);overflow-wrap:anywhere}
dd{order:1;margin:0;font-size:17px;font-weight:700;font-stretch:112%;letter-spacing:-.015em;white-space:nowrap}
.agg{margin:12px 0 0;font-size:12px;color:var(--secondary-text-color)}
.agg svg{display:none}
.agg.vecchio{display:flex;align-items:flex-start;gap:8px;color:var(--primary-text-color);font-weight:600}
.agg.vecchio svg{display:block;flex:none;width:16px;height:16px;fill:none;stroke:var(--avviso);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
@container (max-width:479px){dl.quattro{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (forced-colors:active){.barra{border:1px solid CanvasText}.barra::after{display:none}.barra i,.barra s,.frase i{forced-color-adjust:none;background:CanvasText}.avvisi svg,.agg svg{stroke:CanvasText}}
`;

const _CARD_TRIANGOLO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5 21 19.5H3Z"/><path d="M12 10v4M12 17v.01"/></svg>';

class RenaultEvCenterCard extends HTMLElement {
  /** Se la risorsa servita ha una versione diversa, ricarica la pagina una volta. */
  _checkVersion() {
    if (_cardVerChecked) return;
    _cardVerChecked = true;
    try {
      fetch(`/renault_ev_center/www/renault-ev-center-card.js?ts=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.text() : ""))
        .then((t) => {
          const m = t && t.match(/const CARD_VER = "([^"]+)"/);
          if (!m || m[1] === CARD_VER) return;
          const key = "rec_card_ver_" + m[1];
          if (sessionStorage.getItem(key)) return;
          sessionStorage.setItem(key, "1");
          location.reload();
        })
        .catch(() => {});
    } catch (e) { /* ignore */ }
  }
  setConfig(config) {
    if (!config || !config.name) {
      throw new Error("renault-ev-center-card: serve il campo 'name' (prefisso entità)");
    }
    this._checkVersion();
    this._config = Object.assign(
      {
        name: "Renault",
        image: "/renault_ev_center/images/custom.png",
        battery_entity: "sensor.battery_level",
        range_entity: "sensor.battery_autonomy",
        odometer_entity: "sensor.mileage",
      },
      config
    );
    // HA può richiamare setConfig sullo stesso elemento
    if (!this.shadowRoot) { this.attachShadow({ mode: "open" }); this._build(); }
    if (this._hass) this._update();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._config) this._update();
  }

  get _p() {
    return _slug(this._config.name);
  }

  /** stato da mostrare; "—" se l'entità manca o non ha un valore */
  _st(id) {
    const s = this._hass && this._hass.states[id];
    return s && s.state !== "unknown" && s.state !== "unavailable" ? s.state : "—";
  }

  /** entity_id di un sensore dell'integrazione: quello italiano se c'è; altrimenti (HA creato in
   *  un'altra lingua) lo dice il registro del frontend, per piattaforma e translation_key */
  _id(dom, rest, key) {
    const id = `${dom}.${this._p}_${rest}`;
    const s = this._hass && this._hass.states[id];
    if (s && s.state !== "unavailable") return id;
    return this._reg()[`${dom}.${key}`] || id;
  }

  /** "dominio.translation_key" -> entity_id delle entità di QUESTA auto, da hass.entities: nessuna
   *  chiamata, ricalcolata solo quando cambia il registro. Con più auto e nome ambiguo non si sceglie */
  _reg() {
    const h = this._hass || {};
    const src = h.entities;
    if (this._regMap && src === this._regSrc && this._p === this._regName) return this._regMap;
    this._regSrc = src;
    this._regName = this._p;
    const own = Object.values(src || {}).filter((e) => e && e.platform === "renault_ev_center" && e.device_id);
    const unico = (list) => { const d = new Set(list.map((e) => e.device_id)); return d.size === 1 ? [...d][0] : null; };
    // prima il nome del dispositivo (è il nome dell'auto), poi il prefisso degli id
    const dev = unico(own.filter((e) => _slug(((h.devices || {})[e.device_id] || {}).name || "") === this._p))
      || unico(own.filter((e) => e.entity_id.split(".")[1].startsWith(this._p + "_")));
    this._regMap = {};
    for (const e of own) {
      if (e.device_id === dev && e.translation_key) this._regMap[`${e.entity_id.split(".")[0]}.${e.translation_key}`] = e.entity_id;
    }
    return this._regMap;
  }

  _attr(id, name) {
    if (!this._hass) return null;
    const s = this._hass.states[id];
    return s ? s.attributes[name] : null;
  }

  /** lo scheletro si scrive una volta sola; poi cambiano solo i testi che cambiano */
  _build() {
    const cella = (k) => `<div><dt data-l="${k}"></dt><dd data-k="${k}">—</dd></div>`;
    this.shadowRoot.innerHTML = `<style>${_CARD_STILE}</style>
<ha-card>
  <div class="c">
    <div class="palco">
    <div class="testa">
      <h2 data-k="nome"></h2>
    </div>
    <div class="cima">
      <div class="cifre">
        <div class="pct"><span data-k="pct">—</span><small data-k="pct_u"></small></div>
        <div class="aut"><span data-k="autonomia">—</span> <span data-l="autonomia"></span></div>
      </div>
      <img class="foto" alt="" hidden>
    </div>
    <div class="suolo"><div class="barra" role="img"><i></i><s hidden></s></div></div>
    </div>
    <button type="button" class="tocco"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"></path></svg></button>
    <p class="frase"><i aria-hidden="true"></i><span data-k="frase"></span></p>
    <p class="sotto" data-k="sotto" hidden></p>
    <ul class="avvisi" hidden></ul>
    <div class="sez">
      <h3 data-l="oggi"></h3>
      <dl class="quattro">${["km_oggi", "consumata", "usati", "spesa"].map(cella).join("")}</dl>
    </div>
    <div class="sez"><dl class="tre">${["km_kwh", "kwh_100", "costo_km"].map(cella).join("")}</dl></div>
    <div class="sez"><dl class="due">${["a_bordo", "odo"].map(cella).join("")}</dl></div>
    <p class="agg" hidden>${_CARD_TRIANGOLO}<span data-k="agg"></span></p>
  </div>
</ha-card>`;
    const img = this.shadowRoot.querySelector(".foto");
    img.addEventListener("error", () => { img.hidden = true; });
    img.addEventListener("load", () => { img.hidden = false; this._quadro(img); });
    this.shadowRoot.querySelector(".tocco").addEventListener("click", () => this._tocca());
  }

  /** una foto senza trasparenza (con il suo sfondo) si incornicia invece di appoggiarla sul pavimento */
  _quadro(foto) {
    let pieno = false;
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 8;
      const x = c.getContext("2d");
      x.drawImage(foto, 0, 0, 8, 8);
      const d = x.getImageData(0, 0, 8, 8).data;
      pieno = [0, 7, 56, 63].every((i) => d[i * 4 + 3] > 250);
    } catch (e) { /* immagine di un altro sito: non si può leggere, resta com'è */ }
    foto.classList.toggle("quadro", pieno);
  }

  /** tocco, Invio o Spazio: il dettaglio dell'entità, oppure il percorso scelto in tap_action */
  _tocca() {
    const a = this._config.tap_action || {};
    const percorso = a.navigation_path || this._config.navigation_path;
    const azione = a.action || (percorso ? "navigate" : "more-info");
    const evento = (tipo, detail) => Object.assign(new Event(tipo, { bubbles: true, composed: true }), { detail });
    if (azione === "navigate" && /^\/(?!\/)/.test(String(percorso || ""))) {
      history.pushState(null, "", percorso);
      window.dispatchEvent(evento("location-changed", { replace: false }));
    } else if (azione === "more-info") {
      this.dispatchEvent(evento("hass-more-info", { entityId: a.entity || this._config.battery_entity }));
    }
  }

  get _lang() {
    let l = null;
    try { l = localStorage.getItem("rec_lang"); } catch (e) { /* senza memoria locale */ }
    const h = this._hass || {};
    l = String(l || h.language || (h.locale && h.locale.language) || "it").slice(0, 2).toLowerCase();
    return _CARD_LANGS.includes(l) ? l : "it";
  }
  _t(k, v) {
    const s = _cardDiz[k][_CARD_LANGS.indexOf(this._lang)];
    return v ? s.replace(/\{(\w+)\}/g, (m, n) => (n in v ? v[n] : m)) : s;
  }
  /** miglia, sterline e separatore decimale: le stesse scelte fatte nel pannello */
  _disp() {
    const leggi = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    return { mi: leggi("rec_dist_unit") === "mi", gbp: leggi("rec_currency") === "GBP",
      fx: parseFloat(leggi("rec_fx_gbp")) || 0.86, dec: leggi("rec_dec_sep") };
  }
  _fmt(v, max = 2, min = 0) {
    const d = this._disp().dec;
    const loc = d === "dot" ? "en-US" : d === "comma" ? "it-IT" : _CARD_LOCALES[this._lang];
    // migliaia sempre separate, come nel pannello
    return Number(v).toLocaleString(loc, { minimumFractionDigits: min, maximumFractionDigits: max, useGrouping: "always" });
  }
  _num(id) {
    const v = parseFloat(this._st(id));
    return isNaN(v) ? null : v;
  }
  _sens(rest, key) {
    return this._num(this._id("sensor", rest, key));
  }
  _dist(km, max = 1) {
    const d = this._disp();
    return `${this._fmt(d.mi ? km * 0.621371 : km, max)} ${d.mi ? "mi" : "km"}`;
  }
  _soldi(eur, max = 2) {
    const d = this._disp();
    return `${this._fmt(d.gbp ? eur * d.fx : eur, max, 2)} ${d.gbp ? "£" : "€"}`;
  }
  /** la riga "Oggi" di percorrenza: energia e batteria dei soli viaggi (gli stessi numeri del pannello) */
  _rigaOggi() {
    const righe = this._attr(this._id("sensor", "percorrenza", "percorrenza"), "righe");
    return (Array.isArray(righe) && righe.find((r) => r && r.usati != null && r.pct != null && _slug(r.nome ?? "") === "oggi")) || null;
  }
  /** true/false dalla spina, null se non c'è un sensore che lo dica */
  _spina() {
    const p = this._p;
    const pg = this._attr(this._id("sensor", "programmazione", "programmazione"), "plug_entity");
    const id = [pg, ...["plug_status", "plugged_in", "plug"].map((r) => `binary_sensor.${p}_${r}`), `sensor.${p}_stato_della_spina`]
      .find((x) => x && this._st(x) !== "—");
    if (!id) return null;
    const v = _slug(this._st(id));
    return ["on", "true", "1", "completed"].includes(v) || (/(plug|connect|collegat|conness|inserit)/.test(v) && !/(unplug|disconn|scollegat|non_|not_|error|unknown)/.test(v));
  }
  _luogo() {
    const p = this._p;
    const z = [this._id("device_tracker", "posizione", "posizione"), `device_tracker.${p}_location`].map((id) => this._st(id)).find((s) => s !== "—");
    if (!z) return "";
    return z === "home" ? this._t("a_casa") : z === "not_home" ? this._t("fuori") : this._t("a", { luogo: z });
  }
  _ora(ms) {
    const h = this._hass || {};
    const tz = (h.config && h.config.time_zone) || undefined;
    const loc = _CARD_LOCALES[this._lang];
    const giorno = (t) => new Intl.DateTimeFormat(loc, { timeZone: tz, day: "numeric", month: "short" }).format(t);
    const ora = new Intl.DateTimeFormat(loc, { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
    return giorno(ms) === giorno(Date.now()) ? ora : `${giorno(ms)}, ${ora}`;
  }

  /** avvisi per rischio: batteria, gomme, dati fermi, scadenze (stesse regole e parole del pannello) */
  _avvisi(batt, inCarica) {
    const c = this._config, p = this._p, scadenze = [];
    const sc = this._attr(this._id("sensor", "prossima_scadenza", "scadenze"), "scadenze");
    const giorni = this._attr(this._id("sensor", "programmazione", "programmazione"), "notify_days");
    const preavviso = typeof giorni === "number" ? giorni : 30;
    const NOMI = { Revisione: "revisione", Bollo: "bollo", Assicurazione: "assicurazione", Tagliando: "tagliando", "Cambio gomme": "gomme" };
    for (const r of Array.isArray(sc) ? sc : []) {
      const crudo = String(r.tipo ?? r.nome ?? "—");
      const km = parseFloat(r.km), g = parseInt(r.giorni ?? r.gg, 10);
      // il nome viene dalla chiave: il server lo scrive nella sua lingua, non in quella della card
      let chiave = Object.values(NOMI).includes(r.key) ? r.key : NOMI[crudo];
      if (chiave === "tagliando" && isNaN(km) && /\([^()]+\)\s*$/.test(crudo)) chiave = "consegna";
      let nome = chiave ? this._t("s_" + chiave) : crudo;
      // due scadenze con lo stesso nome (a data e a km): il nome dice quale è, come nel pannello
      if (sc.filter((x) => String(x.tipo ?? x.nome ?? "—") === crudo).length > 1) nome += ` (${this._t(isNaN(km) ? "sc_per_data" : "sc_per_km")})`;
      if (!isNaN(km)) {
        if (km <= 45) scadenze.push({ tono: km <= 0 ? "bad" : "warn", nome, testo: this._t(km < 0 ? "av_km_oltre" : "av_km_tra", { nome, km: this._dist(Math.abs(km), 0) }) });
      } else if (g <= preavviso) {
        const k = g === -1 ? "av_ieri" : g < 0 ? "av_scaduta" : g === 0 ? "av_oggi" : g === 1 ? "av_domani" : "av_tra";
        scadenze.push({ tono: g < 0 ? "bad" : "warn", nome, testo: this._t(k, { nome, n: Math.abs(g) }) });
      }
    }
    const prima = [];
    const soglia = this._num(this._id("number", "batteria_minima_promemoria", "low_soc"));
    if (batt !== null && soglia !== null && batt < soglia && !inCarica) prima.push({ tono: "warn", testo: this._t("av_batt", { batt: Math.round(batt), soglia: Math.round(soglia) }) });
    const gomme = this._gomme();
    if (gomme.length) prima.push({ tono: "bad", testo: this._t("av_gomme", { elenco: gomme.map(([k, bar]) => `${this._t(k)} ${this._fmt(bar, 1, 1)} bar`).join(", ") }) });
    if (this._st(this._id("binary_sensor", "problema_aggiornamento", "problema_aggiornamento")) === "on") prima.push({ tono: "bad", testo: this._t("av_problema") });
    const scadute = scadenze.filter((a) => a.tono === "bad"), arrivo = scadenze.filter((a) => a.tono !== "bad");
    const elenco = (chiave, voci) => (voci.length ? this._t(chiave, { elenco: [...new Set(voci.map((v) => v.nome))].join(", ") }) : "");
    // più di due scadenze: una riga sola, che si apre sulla card con il dettaglio
    return [...prima, ...(scadenze.length > 2
      ? [{ tono: scadute.length ? "bad" : "warn", testo: [elenco("av_sc_scadute", scadute), elenco("av_sc_arrivo", arrivo)].filter(Boolean).join(". "), voci: [...scadute, ...arrivo].map((a) => a.testo) }]
      : [...scadute, ...arrivo])];
  }
  /** ruote sotto la soglia [[fl|fr|rl|rr, bar]]; come nel pannello, solo per la Zoe */
  _gomme() {
    const h = this._hass || {}, c = this._config, p = this._p;
    const reg = h.entities || {};
    const dev = reg[c.battery_entity] && reg[c.battery_entity].device_id;
    const modello = String(c.model || ((h.devices || {})[dev] || {}).model || "").toLowerCase();
    if (!modello.startsWith("zoe") && !String(c.image).toLowerCase().includes("/zoe")) return [];
    const soglia = this._num(this._id("number", "tyre_min_bar", "tyre_min_bar")) ?? 2.2;
    const delDevice = dev ? Object.keys(h.states).filter((id) => reg[id] && reg[id].device_id === dev) : [];
    const out = [];
    for (const [k, ruota] of [["fl", "front_left"], ["fr", "front_right"], ["rl", "rear_left"], ["rr", "rear_right"]]) {
      const code = ["_pressure", "_tyre_pressure", "_tire_pressure"].map((s) => "_" + ruota + s);
      const id = [...code.map((s) => `sensor.${p}${s}`).filter((x) => h.states[x]), ...delDevice.filter((x) => code.some((s) => x.endsWith(s)))][0];
      const f = id && { bar: 1, mbar: 0.001, hpa: 0.001, kpa: 0.01, psi: 0.0689476 }[String(this._attr(id, "unit_of_measurement") || "").trim().toLowerCase()];
      const bar = f ? this._num(id) * f : null;
      if (bar > 0 && bar < soglia) out.push([k, bar]);
    }
    return out;
  }

  _update() {
    const c = this._config, p = this._p, root = this.shadowRoot;
    const q = (s) => root.querySelector(s);
    const testo = (el, s) => { if (el.textContent !== s) el.textContent = s; };
    const attr = (el, a, v) => { if (el.getAttribute(a) !== v) el.setAttribute(a, v); };
    const nascosto = (el, si) => { if (el.hidden !== si) el.hidden = si; };
    const val = (k, v) => testo(q(`[data-k="${k}"]`), _unito(v));
    const oppure = (v, f) => (v === null ? "—" : f(v));
    const mi = this._disp().mi, unita = mi ? "mi" : "km";

    attr(q("ha-card"), "lang", this._lang);
    // colori e animazioni: le scelte fatte nel pannello; chiaro o scuro lo dice Home Assistant
    const leggi = (v) => { try { return localStorage.getItem(v); } catch (e) { return null; } };
    const tema = leggi("rec_panel_theme"), corpo = q(".c");
    attr(corpo, "data-theme", ["ev", "blu", "giallo", "verde", "aviation"].includes(tema) ? tema : "ev");
    attr(corpo, "data-mode", ((this._hass || {}).themes || {}).darkMode === false ? "light" : "dark");
    attr(corpo, "data-moto", leggi("rec_moto") === "no" ? "no" : "si");
    // le due voci di oggi dicono di che consumo parlano: dei viaggi, o anche della sosta
    const viaggiOggi = this._rigaOggi(), dai = viaggiOggi ? "_viaggi" : "_sosta";
    // il contachilometri conta anche il tratto in corso, i viaggi no: se differiscono, la voce lo dice
    const oltre = !!viaggiOggi && this._sens("km_giornalieri", "km_daily") - (parseFloat(viaggiOggi.km) || 0) >= 1;
    const voce = (k) => (k === "consumata" || k === "usati" ? k + dai : k === "km_oggi" && oltre ? "km_oggi_odo" : k);
    root.querySelectorAll("[data-l]").forEach((el) => testo(el, this._t(voce(el.dataset.l), { u: unita })));
    val("nome", String(c.name));
    attr(q(".tocco"), "aria-label", this._t("apri", { nome: c.name }));
    nascosto(q(".tocco"), (c.tap_action || {}).action === "none");

    const img = q(".foto");
    const url = _safeUrl(c.image);
    const src = !url || url.startsWith("data:") ? url : url + (url.indexOf("?") < 0 ? "?v=" : "&v=") + CARD_VER;
    if (src && img.getAttribute("src") !== src) { img.setAttribute("src", src); img.hidden = false; }
    if (!src) nascosto(img, true);
    attr(img, "alt", this._t("foto", { nome: c.name }));

    const batt = this._num(c.battery_entity), km = this._num(c.range_entity), odo = this._num(c.odometer_entity);
    const inCarica = this._st(this._id("binary_sensor", "in_carica", "in_carica")) === "on";
    val("pct", oppure(batt, (v) => this._fmt(v, 0)));
    val("pct_u", batt === null ? "" : "%");
    val("autonomia", oppure(km, (v) => this._dist(v, 0)));
    nascosto(q(".cifre"), batt === null && km === null);
    nascosto(q(".barra"), batt === null);

    const soc = this._num(this._id("number", "obiettivo_ricarica", "target"));
    const barra = q(".barra"), piena = q(".barra i"), tacca = q(".barra s");
    const largo = `${batt === null ? 0 : Math.min(100, Math.max(1, batt))}%`;
    if (piena.style.width !== largo) piena.style.width = largo;
    nascosto(tacca, soc === null);
    if (soc !== null && tacca.style.left !== `${soc}%`) tacca.style.left = `${soc}%`;
    const soglia = this._num(this._id("number", "batteria_minima_promemoria", "low_soc")) ?? 20;
    attr(barra, "class", batt !== null && batt < soglia ? "barra bassa" : "barra");
    attr(barra, "aria-label", [batt === null ? this._t("nodati").replace(/\.$/, "") : this._t("batt", { pct: Math.round(batt) }), soc === null ? "" : this._t("obiettivo", { soc: Math.round(soc) })].filter(Boolean).join(", "));

    // una frase sola: viaggio, carica o spina
    const viaggio = this._st(this._id("sensor", "trip_attivo", "trip_attivo")) === "on";
    const tripKm = this._sens("km_trip_corrente", "trip_km");
    const inViaggio = tripKm > 0 ? this._t("viaggio_km", { km: this._dist(tripKm) }) : this._t("viaggio");
    const luogo = this._luogo();
    let frase, sotto = [];
    if (inCarica) {
      // fuori casa la potenza della wallbox non è quella di quest'auto
      const kw = luogo && luogo !== this._t("a_casa") ? null : this._sens("wallbox_potenza", "wb_potenza");
      const fine = String(this._st(this._id("sensor", "ora_completamento_ricarica", "ora_completamento")));
      const ora = /^\d\d?:\d\d/.test(fine) ? fine.slice(0, 5) : null;
      frase = this._t("carica") + (kw > 0.1 ? this._t("kw", { kw: this._fmt(kw, 1) }) : "")
        + (ora ? (soc === null ? this._t("fine", { ora }) : this._t("fine_soc", { al: /^(1|8\d?|11)$/.test(String(Math.round(soc))) ? "all'" : "al ", soc: Math.round(soc), ora })) : "");
      // il sensore dà il testo nella lingua del server: si riconosce e si ridice in quella della card
      const tipo = this._st(this._id("sensor", "tipo_ricarica_attuale", "tipo_ricarica"));
      const noto = ["tipo_casa", "tipo_fv", "tipo_pubblica", "tipo_nessuna"].find((k) => _cardDiz[k].some((v) => _slug(v) === _slug(tipo)));
      if (tipo !== "—" && noto !== "tipo_nessuna") sotto.push(noto ? this._t(noto) : tipo);
      if (viaggio) sotto.push(inViaggio);
    } else if (viaggio) {
      frase = inViaggio;
    } else {
      // le stesse frasi del pannello
      const spina = this._spina();
      if (batt === null && !luogo) frase = this._t("nodati");
      else if (spina !== null) frase = this._t(spina ? "collegata" : "staccata", { dove: luogo }).replace(/,\s*$/, "");
      else frase = luogo ? luogo.charAt(0).toUpperCase() + luogo.slice(1) : this._t("ferma");
    }
    val("frase", frase);
    attr(corpo, "data-stato", inCarica ? "carica" : viaggio ? "viaggio" : "ferma");
    attr(q(".frase"), "class", inCarica ? "frase carica" : viaggio ? "frase viaggio" : "frase");
    val("sotto", sotto.join(" · "));
    nascosto(q(".sotto"), !sotto.length);

    const avvisi = this._avvisi(batt, inCarica);
    const riga = (a) => `<li class="${a.tono}">${_CARD_TRIANGOLO}${a.voci
      ? `<details><summary>${_esc(_unito(a.testo))}</summary>${a.voci.map((v) => `<div>${_esc(_unito(v))}</div>`).join("")}</details>`
      : `<span>${_esc(_unito(a.testo))}</span>`}</li>`;
    const html = avvisi.map(riga).join("");
    const ul = q(".avvisi");
    if (this._avHtml !== html) {
      const prima = ul.querySelector("details"), aperto = !!prima && prima.open;
      this._avHtml = html;
      ul.innerHTML = html;
      if (aperto && ul.querySelector("details")) ul.querySelector("details").open = true;
    }
    nascosto(ul, !avvisi.length);

    // l'auto non ha ancora detto niente: uno zero di "oggi" non è un dato
    const muta = batt === null && km === null && odo === null;
    const oggi = (v) => (muta && v === 0 ? null : v);
    val("km_oggi", oppure(oggi(this._sens("km_giornalieri", "km_daily")), (v) => this._dist(v)));
    const consumata = viaggiOggi ? parseFloat(viaggiOggi.pct) || 0 : this._sens("batteria_scaricata_oggi", "pct_oggi_down");
    val("consumata", oppure(oggi(consumata), (v) => `${this._fmt(v, 1, 1)}%`));
    // "giornaliera": il nome che aveva il vecchio pacchetto YAML
    const usati = viaggiOggi ? parseFloat(viaggiOggi.usati) || 0 : this._sens("energia_batteria_giornaliero", "batt_energy_daily") ?? this._num(`sensor.${p}_energia_batteria_giornaliera`);
    val("usati", oppure(oggi(usati), (v) => `${this._fmt(v, 2, 2)} kWh`));
    val("spesa", oppure(oggi(this._sens("costo_ricarica_giornaliero", "cost_daily")), (v) => this._soldi(v)));
    const k = mi ? 0.621371 : 1;
    const eff = this._sens("km_per_kwh", "eff_km_per_kwh"), kwh100 = this._sens("kwh_per_100km", "eff_kwh_100km");
    val("km_kwh", oppure(eff, (v) => this._fmt(v * k, 2, 2)));
    val("kwh_100", oppure(kwh100, (v) => this._fmt(v / k, 2, 2)));
    const costo = this._sens("costo_per_km", "cost_per_km");
    // un costo a zero senza nessun consumo misurato non è un dato (stessa regola del pannello)
    val("costo_km", oppure(costo === 0 && !(kwh100 > 0) ? null : costo, (v) => this._soldi(v / k, 3)));
    val("a_bordo", oppure(this._sens("batteria_kwh_disponibili", "battery_kwh"), (v) => `${this._fmt(v, 2, 2)} kWh`));
    val("odo", oppure(odo, (v) => this._dist(v, 0)));

    // una griglia di soli trattini non dice niente: si nasconde, e si spiega cosa fare
    const vuote = [...root.querySelectorAll(".sez")].map((s) => {
      const si = [...s.querySelectorAll("dd")].every((d) => d.textContent === "—");
      nascosto(s, si);
      return si;
    });
    if (vuote.every(Boolean) && frase !== this._t("nodati")) {
      val("sotto", [...sotto, this._t("nodati")].join(" · "));
      nascosto(q(".sotto"), false);
    }

    // un sensore senza valore ha comunque un'ora: non è l'ora di nessun dato
    const quando = Math.max(...[c.battery_entity, c.range_entity, c.odometer_entity].map((id) => {
      const s = (this._hass.states || {})[id];
      return (s && !isNaN(parseFloat(s.state)) && Date.parse(s.last_updated)) || 0;
    }));
    // fermi da più di un giorno: la riga lo dice e si fa notare
    const vecchi = quando > 0 && Date.now() - quando > 86400000;
    val("agg", quando > 0 ? this._t(vecchi ? "fermi" : "agg", { quando: this._ora(quando) }) : "");
    attr(q(".agg"), "class", vecchi ? "agg vecchio" : "agg");
    nascosto(q(".agg"), !(quando > 0));
  }

  getCardSize() {
    return 8;
  }

  static getStubConfig() {
      return { name: "Renault", image: "/renault_ev_center/images/custom.png" };
  }
}

customElements.define("renault-ev-center-card", RenaultEvCenterCard);

try {
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "renault-ev-center-card",
    name: "Renault EV Center Card",
    description: "Auto, batteria, carica ed efficienza Renault in un solo blocco",
    preview: true,
  });
} catch (e) {
  /* ambiente non-HA (demo): ignora */
}

  console.info("%c RENAULT EV CENTER CARD %c v" + CARD_VER + " " , "background:#4d8dff;color:#fff", "background:#333;color:#fff");
