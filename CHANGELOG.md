## 1.6.0 - Grafica nuova, tutte le migliorie e fix tagliando

> **IT — ATTENZIONE: CAMBIA LA GRAFICA.** Aggiornando a questa versione cambia l'aspetto di tutto: pannello e card hanno un disegno nuovo, con colori, font e schermate diversi. Dentro trovi tutte le migliorie e aggiunte delle ultime versioni (carica intelligente, ore economiche, notifiche con pulsanti) e i fix: dati, comandi e servizi restano gli stessi, cambia solo come si vedono. La prima volta che apri può sembrare un altro programma: è normale.
>
> **EN — WARNING: THE LOOK CHANGES.** Updating to this version changes the appearance of everything: the panel and the card have a new design, with different colors, fonts and screens. Inside you find all the improvements and additions from the recent releases (smart charging, off-peak hours, notification buttons) plus fixes: data, controls and services stay the same, only the way they look changes. The first time you open it, it may look like a different app: that's expected.

Versione stabile: diventa l'ultima disponibile per tutti su HACS, al posto della 1.2.5, anche per chi finora usava le beta.

### Da 1.2.5 a 1.6.0

- **Nuova grafica** (dalla 1.5.0-beta): pannello e card ridisegnati, cinque temi, nuovo carattere incluso, foto auto ritoccate.
- **Carica intelligente, ore economiche, notifiche con pulsanti** (dalla 1.4.0-beta).
- **Media per stagione** con km, costo e confronto anno su anno (dalla 1.5.1-beta).
- **Fix di questa versione — Tagliando**: con la sola data salvata conta ora solo la data: non arriva più la scadenza a chilometraggio (né la notifica) ricavata dall'ultimo tagliando. Se salvi sia km sia data, quale dei due conta lo decide "Tagliando: scadenza per km o data" in Configura. Il cambio gomme non cambia.

## 1.5.1-beta - Media per stagione con km e temperatura

Versione beta. Cambia solo il pannello, nella pagina Analisi consumi: dati, comandi, servizi ed entita sono quelli della 1.5.0-beta. Verificata controllando il codice del pannello: non provata su un Home Assistant reale.

### Media per stagione (Analisi consumi)

- La sezione "Media per stagione" diventa un grafico a barre: per ognuna delle quattro stagioni mostra la media dei consumi (kWh/100km) con la barra, e sotto il valore i km totali percorsi in quella stagione.
- Con i km compare anche il numero di giorni registrati e di viaggi per stagione, e i km medi a viaggio, cosi si vede su quanti dati si basa ogni media.
- Sotto trovi il costo per 100 km della stagione (dalle ricariche registrate) e la temperatura media quando c'e.
- In fondo c'e il confronto con la stessa stagione dell'anno prima: verde se consumi in calo, rosso se in aumento. Il confronto compare solo quando ci sono entrambi gli anni con dati; l'inverno viene contato con dicembre, gennaio e febbraio insieme.
- La barra della stagione piu efficiente e verde, quella dei consumi piu alti e rossa.
- Km, efficienza, viaggi e costo arrivano dallo storico giornaliero; la temperatura media arriva dai viaggi recenti con temperatura registrata (gli ultimi 500), quindi per le stagioni piu vecchie puo non esserci: in quel caso la temperatura non viene scritta.
- La nota sotto il grafico spiega da dove arriva ogni numero, in tutte le lingue del pannello.

## 1.5.0-beta - Nuovo aspetto del pannello e della card

Versione beta. Cambia solo l'aspetto: dati, comandi, servizi ed entità sono quelli della 1.4.0-beta. Provata con test automatici e aprendo pannello e card in un browser Chromium con un Home Assistant simulato: **non** su un Home Assistant, un'auto o un telefono veri

### Panoramica

- In apertura c'è l'auto su un pavimento di LED che è la batteria: la parte accesa è la carica, il segno bianco è l'obiettivo. Durante la ricarica la luce scorre, più svelta quando la potenza è più alta. Sotto il 45% i LED diventano arancioni, sotto il 20% rossi.
- Percentuale, autonomia e stato si leggono a colpo d'occhio; i comandi e i dati dell'auto sono subito sotto.
- Il resto della pagina è a riquadri: la giornata, oggi e questo mese, pronto per partire, efficienza, ultima ricarica, posizione, gomme, scadenze, automazioni, risparmio e ultimi 7 giorni.
- Lampeggia, Clacson, Clima e Aggiorna hanno una risposta visiva sull'auto.

### Tutte le pagine

- Nuovo carattere, incluso nell'integrazione: nessuna richiesta a siti esterni. Licenza OFL, nel file `www/ev-center-sans-OFL.txt`.
- I cinque temi, chiari e scuri, hanno colori nuovi. Il passaggio fra Chiaro e Scuro si apre dal pulsante premuto.
- La carica resta visibile in ogni pagina: nella barra laterale e, sul telefono, in alto.
- Le foto delle auto sono state riscontornate; alcune sono disegni nuovi. Le tue foto in `/config/www/renault-ev-center/` continuano ad avere la precedenza.
- La card riprende la stessa scena e lo stesso tema del pannello.

### Accessibilità

- Nuovo interruttore «Animazioni» in Impostazioni → Aspetto, salvato sul dispositivo. Se il sistema chiede meno movimento le animazioni sono spente comunque.
- La pressione bassa di una gomma è scritta sotto il valore, con icona e testo, non solo con il colore.
- Con il testo molto ingrandito su telefono viaggi, tabelle e barra in basso cambiano disposizione, così le parole restano intere.

## 1.4.0-beta - Carica intelligente, ore economiche, notifiche con pulsanti

Versione beta. Provata con test automatici (Home Assistant 2025.11, wallbox e prezzi simulati) e aprendo il pannello in un browser con un Home Assistant simulato: **non** su auto, wallbox, telefoni o servizi di prezzo veri

### Da sapere prima di aggiornare

- **La carica intelligente parte in modalità Prova**: calcola il piano e lo confronta con le ricariche vere, senza comandare la wallbox. Il programma a orario funziona come prima finché non scegli «Attiva» in Automazioni.
- **Con «Attiva» il programma a orario è di riserva**: vale solo finché le partenze non sono state imparate o la batteria non è leggibile. Una carica avviata a mano fuori dalle ore del piano viene fermata: per caricare subito usa «Carica ora».
- **Le notifiche hanno pulsanti che comandano la ricarica** (solo con `notify.mobile_app_…` e con i comandi della wallbox configurati). Chi riceve la notifica può usarli.
- **Fasce F1/F2/F3**: se le compili tutte e tre, dal salvataggio in poi valgono anche per il costo delle ricariche a casa, se non c'è un sensore del prezzo. Le ricariche già registrate non cambiano.

### Carica intelligente

- Decide quando caricare per la prossima partenza: orario ed energia vengono dai viaggi degli stessi giorni della settimana, più la riserva. Si arriva almeno alla carica minima (50%, modificabile) e al massimo all'obiettivo di ricarica.
- Finisce mezz'ora prima della partenza. Sotto il 20% parte subito, fino al 20%.
- Il piano si rifà ogni quarto d'ora e quando cambiano batteria, spina, prezzi o impostazioni. Accensioni e pause durano almeno mezz'ora, salvo quando il tempo non basta.
- Se la wallbox non risponde ci sono al massimo tre tentativi, uno ogni 15 minuti, poi un avviso. Con un pulsante di avvio e nessuna lettura dalla wallbox il tentativo è uno solo, perché un secondo potrebbe spegnerla.
- Non ferma mai una ricarica fuori casa né quella di un'altra auto (spina staccata). Di giorno, con il bilanciamento solare acceso, non interrompe una carica in corso sotto l'obiettivo.
- La GSE resta sopra al piano: le ore senza potenza per almeno 6 A non vengono scelte.
- Il registro «Piano e ricariche vere» mette a confronto energia e costo previsti con quelli reali.

### Ore economiche

- Nuovo campo «Prezzi delle prossime ore»: Nord Pool, Tibber, Octopus Energy, ENTSO-e, EPEX Spot, Prezzi PUN e sensori simili, a ore o a quarti d'ora.
- Nuovi prezzi per le fasce F1, F2 e F3, con le festività nazionali.
- I prezzi non ancora pubblicati si stimano dal giorno prima e sono segnati come stimati. Se la scala dei prezzi non è riconoscibile, le ore si scelgono lo stesso ma il costo non viene mostrato.

### Notifiche con pulsanti

- «Carica ora», «Salta stanotte» e «Porta al 100%» negli avvisi di partenza e di batteria bassa. Dopo la scelta arriva una conferma con «Annulla».
- Con la carica intelligente attiva e l'auto collegata, all'ora dell'avviso di partenza arriva il piano della notte.
- «Salta stanotte» vale fino a mezzogiorno e ferma anche il programma a orario. «Porta al 100%» vale una volta sola: alza anche il limite di carica dell'auto, se configurato, e poi lo rimette com'era.
- Le stesse azioni sono nel servizio `renault_ev_center.smart_action` e nel pannello.

## 1.3.0-beta - Pannello ridisegnato e correzioni a ricarica, dati e permessi

Versione beta. Provata con test automatici (Home Assistant 2025.11 ed entità simulate) e aprendo pannello e card in un browser Chromium con un Home Assistant simulato: **non** su auto, wallbox o cloud Renault veri, né con la mappa e i grafici ApexCharts veri.

### Da sapere prima di aggiornare

- **Fai prima un backup** di Home Assistant (i dati dell'integrazione sono in `.storage`). Con una sola auto puoi salvare in più un file con il servizio `renault_ev_center.export_data`; con più auto non basta, perché nella versione precedente i file delle diverse auto hanno lo stesso nome e possono sovrascriversi.
- **Alcuni servizi sono riservati agli amministratori**: `reset_counters`, `delete_charge`, `delete_trip`, `delete_maintenance`, `export_data`, `export_trips_csv`, `import_data`, `set_notify_texts`, `create_dashboard`, `set_auto_state`. Una chiamata fatta da un utente non amministratore viene rifiutata; le automazioni avviate senza un utente continuano a funzionare. Lo stesso vale per i pulsanti (entità `button`) Esporta CSV e i tre Reset premuti da un utente non amministratore; «Chiudi viaggio» resta libero. Una pressione rifiutata aggiorna comunque l'ora di ultima pressione del pulsante: non usarla come innesco di un'automazione.
- **Con più auto serve `entry_id`** nelle chiamate ai servizi (nella schermata Azioni è il campo «Auto»). Senza, la chiamata viene rifiutata invece di agire su tutte. Vale anche per le automazioni e per le vecchie dashboard YAML. La card senza `entry_id` non sempre riesce a ricavarlo: in quel caso aggiungilo alla card.
- **Comandi solo su entità mappate o di quest'auto**: clacson, luci, A/C, avvio e stop carica, comandi wallbox e limite di corrente non usano più nomi predefiniti né «la prima entità simile». Se compare «non mappato», scegli l'entità in Configura.
- **Ricerca di via e paese (OpenStreetMap)**: ora è spenta se l'opzione non è mai stata salvata. Se nella tua configurazione risulta già attiva (di norma perché salvata con il valore predefinito di prima) **resta attiva**: se non la vuoi, spegnila in Configura, sezione «Avanzate» → «Via e paese in viaggi e ricariche».
- **Interruttori delle notifiche**: se in Configura «Notifica avvio», «Notifica fine» o «Promemoria batteria bassa» sono spenti, al primo avvio i relativi interruttori si spengono, anche se li avevi lasciati accesi dalla dashboard.
- **Programma clima**: ora viene eseguito davvero. **I programmi già salvati e attivi partiranno** dopo l'aggiornamento: controllali. Il tipo `promemoria` di `set_schedule`, che non veniva mai eseguito, ora dà errore.
- **Scadenze**: una scadenza superata risulta scaduta, con giorni (o km) negativi nei sensori. Le date passate di bollo e assicurazione già salvate diventano ricorrenti ogni anno e una notifica elenca le date originali: se una è davvero scaduta, correggila. Una revisione con data passata risulta scaduta.
- **I valori sbagliati già registrati non vengono corretti in automatico**, tranne i nomi tradotti dei tipi di ricarica e di intervento (viaggi, ricariche, costi, righe doppie nella cronologia posizione, storico di Home Assistant). Controllali e, se serve, modificali o eliminali.
- **Target di carica Renault**: se la versione precedente l'aveva lasciato abbassato, rimettilo a mano; il ripristino automatico vale solo per gli abbassamenti fatti da questa versione.
- **Importazione e valori dalla dashboard**: «Importa» sostituisce i dati dell'auto (prima ne salva un backup). Il valore di un'entità scelto dalla dashboard resta finché non cambi la stessa opzione in Configura.
- **Aggiornamento automatico (esempio)**: la vecchia automazione «auto update» installava gli aggiornamenti da sola. Il nuovo `examples/aggiornamento_automatico.yaml` avvisa soltanto; se avevi importato la vecchia, sostituiscila o eliminala.
- **Card**: è stata rimossa la copia duplicata in `www/`. Se una risorsa Lovelace punta a `/local/renault-ev-center/renault-ev-center-card.js`, usa `/renault_ev_center/www/renault-ev-center-card.js`.

### Nuovo aspetto

- **La giornata** in Panoramica: una striscia da 8 ore fa a 20 ore avanti con soste, viaggi (km), ricariche (kWh) e, tratteggiati, la fine della ricarica, la carica programmata e la prossima partenza prevista. Sotto c'è lo stesso contenuto come elenco.
- In cima, una frase dice che cosa sta facendo l'auto. Prima ancora vengono gli avvisi, in ordine: batteria bassa, gomme, dati non aggiornati, scadenze. Ognuno apre la pagina che lo risolve.
- Menu in cinque gruppi (Adesso, Ricarica, Viaggi, Auto e costi, Imposta), in basso sul telefono.
- «Extra» ora si chiama **Analisi consumi**. Alcuni blocchi sono nella pagina a cui appartengono: consumo da fermo e autonomia reale in Salute batteria, costo e prezzo mensili in Ricariche, risparmio e CO2 in Risparmi, scadenze in Manutenzione.
- «Chiudi viaggio» ed «Esporta CSV» sono in Viaggi, non più in Impostazioni. «Chiudi viaggio» compare con un viaggio in corso e chiede conferma.
- Accessibilità: contrasti verificati nei cinque temi, scuri e chiari; comandi raggiungibili da tastiera; il focus e i campi non salvati restano al loro posto quando arrivano dati nuovi; nessuno scorrimento orizzontale da 320 px in su e con il testo al 200%.
- «Ferma carica» in Panoramica ferma la wallbox di casa solo se l'auto è a casa e la wallbox non dice di essere ferma; con la posizione sconosciuta, solo se la wallbox dichiara di caricare. Altrimenti usa il pulsante dell'auto.
- Un comando verso un dispositivo non disponibile lo dice e non viene inviato. Prima il pannello poteva scrivere «Carica fermata» senza averla fermata.
- I decimali seguono ovunque la lingua o la scelta di Impostazioni: alcuni valori avevano sempre la virgola.
- Card ridisegnata coi colori del tema di Home Assistant. Nuova opzione facoltativa `tap_action`: `navigate` con `navigation_path` per aprire una pagina, `none` per non fare nulla. Le card già configurate funzionano senza modifiche.

### Ricarica, wallbox e clima

- Quando lo stop abbassa il target Renault, il valore scelto da te viene ricordato e rimesso all'avvio successivo, a spina staccata o quando lo stop non serve più. Con l'auto fuori casa il target non viene toccato (posizione sconosciuta = a casa).
- Uno stop senza effetto viene ripetuto ogni 5 minuti.
- La corrente della wallbox è decisa in un solo punto: non supera il più basso tra limite GSE, riduzione di bilanciamento casa, massimo impostato e massimo della wallbox, e non scende sotto 6 A.
- Il bilanciamento casa agisce anche con la GSE attiva (solo per ridurre) e la riduzione resta dopo un riavvio o con il sensore casa non disponibile.
- La pausa GSE esiste solo se la GSE ha fermato una carica in corso o impedito l'avvio programmato: un picco di consumi con l'auto solo collegata non lascia pause e non ritarda la carica notturna. Staccando la spina (a wallbox ferma) la pausa decade; se succede dentro la fascia di ricarica e il programma di ricarica è acceso, la carica resta dovuta e riparte ricollegando, con le stesse condizioni della ripresa.
- Ripresa dopo una pausa: in fascia di ricarica e con la casa sotto soglia da 30 minuti. I 30 minuti si contano a ogni lettura, anche fuori fascia: se sono già passati, la carica riparte subito all'orario. Un avvio programmato senza pausa parte all'orario se in quel momento c'è margine per 6 A; se non c'è, resta in attesa e parte dopo 30 minuti sotto soglia. L'attesa vale fino a fine fascia anche se spina o posizione si aggiornano dopo mezzanotte (almeno 5 minuti dopo la conferma).
- L'avvio programmato non preme un pulsante di avvio se la wallbox sta già erogando (un pulsante a impulso la spegnerebbe).
- Sensori della wallbox lenti: con la GSE attiva ogni avvio parte da 6 A e, per 5 minuti dopo un cambio di corrente, finché la casa resta entro la soglia la GSE non alza, non abbassa e non ferma. Limite noto: con un sensore di potenza in ritardo di 5 minuti o più, l'avvio e lo stop ogni mezz'ora possono ripresentarsi.
- Un avvio rimandato dalla GSE aspetta la spina: non viene speso su una wallbox vuota e, appena colleghi l'auto, lascia 5 minuti alla wallbox per partire da sola.
- Lo stop GSE a fine finestra di ricarica non lascia più una pausa che faceva ripartire la carica la sera dopo, anche in un giorno escluso.
- Rendimento di ricarica: senza l'opzione impostata valeva 0,9% invece di 90% e le stime di fine ricarica erano circa 100 volte più lunghe.
- Limite noto, come nelle versioni precedenti: se colleghi l'auto dopo l'orario di avvio e la casa era sotto soglia, l'avvio di quel giorno è già stato usato e la carica non parte da sola. Collegala prima, o avviala a mano.
- Pausa e conteggio dei 30 minuti sono ricordati dopo un riavvio. Con il sensore del consumo casa non disponibile il conteggio non parte né si azzera.
- Se la GSE non riesce a fermare la wallbox, abbassa la corrente a 6 A; senza un comando di stop lo dice in una notifica (al massimo una al giorno).
- Con la wallbox che eroga, il ciclo completo gira a ogni lettura anche se l'auto non risulta ancora in carica.
- Una pausa della wallbox che prevede di riprendere non divide più la ricarica in due, e l'intervallo fermo non viene contato come energia erogata.
- Programma clima: un avvio al giorno, nei giorni scelti, entro 15 minuti dall'orario, col pulsante/switch A/C o in mancanza con l'entità climate. Un orario che non esiste per l'ora legale slitta di un'ora.
- Climatizzatore: risulta non disponibile se non lo è la sorgente, si aggiorna subito, funziona con sorgenti senza accensione/spegnimento diretti e rispetta unità e limiti di temperatura.
- **W per ampere** (GSE e bilanciamento): 230 per le nuove installazioni monofase, 690 per il trifase. Le installazioni esistenti non cambiano: se sei in monofase e leggi 690, impostalo a 230. La configurazione rifiuta una corrente «a carico alto» oltre la potenza del contatore; nelle Opzioni un 690 salvato vale come trifase, quindi se sei in monofase e il modulo rifiuta, imposta 230. Con il sensore di potenza della wallbox il trifase viene anche riconosciuto dalla misura, dopo 5 minuti di letture coerenti con un valore cambiato dopo l'ultimo cambio di corrente (lo stesso valore ripubblicato non conta). Limite noto: in trifase senza sensore di potenza della wallbox, la riduzione di bilanciamento casa usa ancora il valore della GSE (230 se non modificato).

### Dati, viaggi e scadenze

- Importazione: backup automatico prima di sostituire, ripristino anche dei contatori, file di versioni precedenti o con campi mancanti accettati, contatori km riallineati se il file è di un'altra auto. Un contachilometri solo rinominato, o l'integrazione Renault reinstallata, viene riconosciuto; un sensore senza identità nel registro di Home Assistant, se rinominato, conta come un'altra auto. Se lo stesso nome passa a un'altra integrazione, valgono nome e chilometri. Il file contiene solo un'impronta dell'identità del sensore, non il VIN in chiaro.
- I file esportati includono un identificativo dell'auto nel nome; l'esportazione CSV crea due file (viaggi e ricariche) e neutralizza le formule nei testi.
- ID doppi di ricariche, viaggi e manutenzioni rinumerati.
- I servizi rifiutano date e numeri non validi invece di salvarli. Una data di scadenza cambiata in Configura ora ha effetto; una cancellata col servizio non ritorna.
- «Chilometri all'attivazione = 0» conta davvero tutti i km: possono cambiare km totali e confronto con la termica.
- Con il cloud Renault non raggiungibile dopo un riavvio restano gli ultimi SoC, km e autonomia validi, senza falso avviso di batteria allo 0%. SoC, km o autonomia mai letti dall'installazione non compaiono più come 0: i sensori kWh in batteria, kWh totali, km/kWh risultano sconosciuti.
- Date e orari seguono il fuso di Home Assistant.
- La cronologia posizione sopravvive ai riavvii senza aggiungere righe doppie.
- **CO2 evitata**: l'auto termica conta i km dall'attivazione, come i risparmi. Prima usava tutto il contachilometri ma solo le ricariche registrate: il totale era gonfiato e ora scende. Con «Chilometri all'attivazione = 0» restano tutti i km, e contano anche i kWh dichiarati.
- **Pronto per partire**: carica necessaria e avviso serale «Auto pronta per domani» si calcolano sul giorno della prossima partenza. Prima usavano i km tipici di oggi: prima di un giorno di viaggio lungo poteva risultare pronta un'auto da caricare. L'avviso serale arriva solo se domani è prevista una partenza.
- Il prossimo tagliando si calcola dall'ultimo tagliando: prima anche una riparazione o un cambio gomme lo spostavano in avanti.

### Privacy, permessi e affidabilità

- Le coordinate GPS non sono più negli attributi dei sensori di viaggi e ricariche (restano nei dati salvati e nell'export; il tracker dell'auto continua a mostrare la posizione attuale). Quanto già registrato dal database di Home Assistant non viene cancellato.
- La zona casa non viene inviata a OpenStreetMap; dopo un rifiuto o un errore le richieste si fermano per un po'.
- Un errore in notifiche, scadenze o ricerca indirizzi non blocca più carica programmata, bilanciamento e GSE. Nuovo sensore diagnostico «Problema aggiornamento».
- Le notifiche non rallentano più l'aggiornamento (abbandonate dopo 10 secondi senza risposta).
- Meno scritture su disco durante la carica (dopo un arresto brusco si possono perdere gli ultimi minuti) ed elenchi voluminosi esclusi dal database di Home Assistant.

### Pannello, card e configurazione

- ✅ compare solo se il comando riesce, altrimenti viene mostrato l'errore di Home Assistant.
- Con più auto il pannello non prende più dati dalle entità di un'altra: può comparire «—» dove prima c'era un valore.
- Azzeramenti ed eliminazioni chiedono conferma; gli utenti non amministratori non vedono i comandi riservati.
- Card: energia di oggi letta dal sensore giusto (mostrava sempre 0); con dati mancanti compare «—» invece di «unknown» e batteria 0% rossa; funziona anche con Home Assistant in una lingua diversa dall'italiano.
- Spina: letta anche dall'entità mappata in Configura e dai sensori dell'auto; gli stati di errore, sconosciuto e `not_connected` non risultano più «Collegata», `plugged_waiting_for_charge` sì.
- Automazioni: «Riepilogo giornaliero» e «Avviso pronto per partire» agiscono sugli interruttori veri.
- Ricariche: una modifica si può annullare e cambiare pagina non crea più un doppione; totale, ricerca e giorno scelto usano tutto l'archivio esposto (ultime 500 ricariche), non le 30 righe mostrate. In Panoramica «Ultima ricarica» non segue più il filtro della pagina Ricariche.
- Risparmi e Manutenzione: la riga Totale torna, i totali del solo carburante sono indicati come tali, «da installazione» conta solo le ricariche registrate, con il confronto manutenzione spento il bollo non raddoppia più il netto.
- Manutenzione: un modulo vuoto non registra più un intervento da 0 €; un'assicurazione senza data non risulta in scadenza oggi.
- **Rinnova assicurazione** (pannello, servizio e dashboard): i mesi si aggiungono alla scadenza se è futura, altrimenti a oggi. Prima partivano sempre da oggi, anche nelle automazioni.
- Tipi di ricarica e di intervento salvati sempre in italiano, qualunque sia la lingua del pannello: prima, fuori dall'italiano, non venivano riconosciuti nei totali. Quelli già registrati tradotti (es. «Home», «Service») vengono corretti all'avvio e all'importazione; i nomi scritti da te restano invariati.
- Impostazioni: servizio di notifica e preavviso mostrano il valore reale e dove si cambia (prima il campo non aveva effetto). «Esporta CSV» dice che i file finiscono in `config/renault_ev_center_export`.
- Senza wallbox, ricariche o letture dell'auto il pannello non mostra più zeri o stime inventate.
- Il pannello si aggiorna al massimo una volta al secondo, non cancella i campi non ancora salvati e non carica font da Google.
- Testi ed URL provenienti da entità e configurazione vengono filtrati prima di essere mostrati; kWh e consumi non compaiono più come valuta; corretti l'orario «07:60» e diversi testi di notifica.
- Cambiare in Configura prezzi, capacità, obiettivo, orari e soglie aggiorna le entità corrispondenti.
- La dashboard generata non viene più riscritta per intero: si aggiorna solo la scheda del pannello, le modifiche fatte a mano restano. Corretta la creazione automatica su Home Assistant 2025.11.
- Tutti i servizi hanno campi guidati e tradotti; rimuovendo l'ultima auto i servizi spariscono.

### Progetto

- Workflow GitHub con permessi minimi e azioni fissate a una versione precisa; la validazione ora esegue i test.

## 1.2.6-beta5 - Corrente e tensione wallbox configurabili

- **Corrente e tensione della wallbox ora si scelgono in configurazione**: in Integrazioni → Renault EV Center → Configura aggiunti due campi opzionali "Sensore corrente di carica wallbox (A)" e "Sensore tensione di carica wallbox (V)". Prima il pannello usava solo un'euristica sui nomi delle entità e con wallbox tipo Easee (che non contengono "wallbox") i valori restavano "-" o 0.
- La dashboard automatica passa questi due sensori al pannello (`wallbox_current`, `wallbox_voltage`), come già faceva per potenza, stato, energia e temperatura.
- Etichette tradotte in tutte le 7 lingue e in `strings.json`; self-check `tools/test_wallbox_mapping.py`.
- **Vampire drain calcolato anche per la Zoe**: il SoC che il cloud Renault comunica solo alla riaccensione non veniva mai conteggiato (il calo tra due poll da 2 minuti superava la soglia di "calo lento" e, all'apertura del viaggio, il controllo `not trip.active` lo scartava). Ora il riferimento di SoC da fermo resta fermo per tutta la sosta, il calo misurato all'ultima lettura viene distribuito sui giorni di sosta (oggi/ieri/settimana/mese e grafico 7 giorni), sottratto dal consumo del viaggio successivo e persistito tra i riavvii di HA. Self-check `tools/test_vampire_drain.py`.

## 1.2.6-beta4 - Obiettivo ricarica unico (e anche in Wallbox)

- **La carica non si ferma più al vecchio 80% quando imposti Obiettivo ricarica a 100%**: il fermo carica usava il SoC della programmazione salvata (`schedule.ricarica.soc`) e `Carica ferma sopra`, ignorando `number.*_obiettivo_ricarica`. Ora fermo carica (modalità orario e percentuale), stime di ricarica e ripresa GSE usano sempre e solo l'Obiettivo ricarica (`number.*_obiettivo_ricarica`).
- **Stesso obiettivo in Automazioni e Wallbox**: il campo "SoC obiettivo %" della card Programmazione ricarica e il nuovo campo nella card Stima ricarica della pagina Wallbox modificano la stessa entità di Impostazioni → Batteria (nessun valore separato da tenere allineato).
- Nessuna nuova stringa: riuso delle etichette già tradotte in IT/EN/FR/ES/DE/HR/NL.
- Self-check `tools/test_target_stop.py`.

## 1.2.6-beta3 - Pressione gomme per la Zoe

- **La tua foto dell'auto non viene più persa con gli aggiornamenti**: le foto messe in `/config/www/renault-ev-center/` hanno ora la precedenza su quelle incluse nell'integrazione, anche per singolo modello (`zoe.png`, `megane_etech.png`, `custom.png` per la macchinina generica). La cartella dell'integrazione viene sostituita in blocco a ogni update, quella di `/config/www` no. Se il file non c'è si usa l'immagine del modello come prima.
- **Sensori gomme trovati anche con la coda `_tyre_pressure`**: oltre a `sensor.<auto>_front_left_pressure` (Renault ufficiale) il blocco riconosce `sensor.<auto>_rear_left_tyre_pressure` e la variante americana `_tire_pressure`. Basta che le 4 ruote abbiano la stessa coda.

- **Blocco "Pressione gomme" solo con modello Zoe**: mostra le 4 pressioni della pagina Panoramica, in bar, in rosso sotto la soglia. I valori arrivano dai sensori dell'integrazione Renault ufficiale (`sensor.<auto>_front_left_pressure`, `_front_right_`, `_rear_left_`, `_rear_right_`): cercati per coda dell'`entity_id`, perché il nome del device cambia da utente a utente. Se manca anche una sola ruota il blocco resta nascosto.
- **Soglia e avviso** in Impostazioni → Pressione gomme: number `Pressione minima gomme` (1,0-4,0 bar, default 2,2) e switch `Avviso pressione gomme`. La notifica parte quando una gomma scende sotto la soglia, al massimo una volta al giorno, nella lingua di HA.
- Entrambe le entità vengono create **solo** se il modello configurato è Zoe: per gli altri modelli l'elenco entità resta identico.
- Nuove stringhe tradotte in IT/EN/FR/ES/DE/HR/NL (pannello + notifiche) e `entity.number.tyre_min_bar` / `entity.switch.tyre_alert` nei 7 `translations/*.json`.
- Self-check `tools/test_tyres.py` (4 sensori, mbar/psi, ruota mancante, stato `unknown`).

## 1.2.5 - Traduzione olandese

- **Olandese completo, con revisione nativa** ([@rudi159](https://github.com/rudi159), issue #15 e PR #22): l'interfaccia, il wizard e le notifiche sono interamente in olandese. Prima `translations/nl.json` era una copia identica di `en.json` e il pannello non aveva alcun blocco `nl`: scegliendo "Nederlands" si vedeva inglese.
- Pannello: `NL_I18N` (312 stringhe), `NL_UI` (213), `NL_UI2` (137), `NL_PHRASES` (11). Integrazione: `_NOTIFY_L10N["nl"]` (36 testi di notifica, prima assenti), testi "auto pronta" in `_UI_L10N` e 20 chiavi `lrn_*` che mancavano.
- Corrette due chiavi sbagliate (`scad_tagliandi*` → `scad_tagliando*`), alcuni refusi (`Efficientie`, `Energye`, `Tiid`, `Kilmometerstand`, `Gemiddelede`, `berrekend`) e due stringhe rimaste in inglese.
- Terminologia "load balancing" uniformata in notifiche e impostazioni dopo la revisione nativa.
- README (IT/EN/FR) e `docs/TRANSLATING.md` aggiornati con l'olandese.

## 1.2.5-beta - Traduzione olandese

- **Olandese completo** (traduzione contribuita da [@rudi159](https://github.com/rudi159), issue #15): `translations/nl.json` (497 chiavi: wizard, entità, servizi, selettori), pannello (`NL_I18N`, `NL_UI`, `NL_UI2`, `NL_PHRASES`: 312 + 213 + 137 + 11 stringhe) e testi delle notifiche (`_NOTIFY_L10N`, prima assenti). Finora `nl.json` era una copia di `en.json` e il pannello non aveva alcun blocco olandese: scegliendo "Nederlands" si vedeva inglese.
- **Aggiunte mie**: 20 chiavi `lrn_*` della sezione "Klaar voor vertrek" (mancavano perché nate dopo la sua traduzione), i 5 testi "auto pronta" in `_UI_L10N`, i 36 testi delle notifiche e la correzione di due chiavi sbagliate (`scad_tagliandi` → `scad_tagliando`, `scad_tagliandi_annuale` → `scad_tagliando_annuale`) che altrimenti restavano in inglese.
- **Refusi corretti** nelle stringhe olandesi: `Efficientie` → `Efficiëntie`, `Energye` → `Energie`, `Tiid` → `Tijd`, `Kilmometerstand` → `Kilometerstand`, `Gemiddelede` → `Gemiddelde`, `berrekend` → `berekend`, più due stringhe rimaste in inglese.
- README (IT/EN/FR) e `docs/TRANSLATING.md` aggiornati con l'olandese.

## 1.2.4-beta - Costo della ricarica con tariffe dinamiche

- **Costo integrato campione per campione**: con tariffe orarie/quarter-hour (Octopus, Nord Pool, ENTSO-E) il prezzo cambia anche dentro la stessa ricarica. Prima si leggeva il prezzo all'avvio e lo si applicava a tutti i kWh. Ora ogni poll integra `potenza × tempo reale trascorso` al prezzo di quell'istante, separando la quota prelevata dalla rete (`min(wallbox, prelievo rete)`) da fotovoltaico e batteria di casa.
- **Buchi di misura**: l'energia mai campionata (poller fermo, auto addormentata, timeout cloud) viene fatturata all'ultimo prezzo noto invece di sparire. Se l'integrale ha visto più kWh del misurato, il costo viene scalato per restare coerente.
- **Nessun cambio di dati**: stessi record in `charges`, stessi campi; il costo classico resta come fallback per le sessioni senza campioni (es. spina scollegata a metà, energia stimata dal SoC).
- Self-check `tools/test_costing.py` (prezzo fisso, prezzo dinamico, split rete/FV, buco, scala).

## 1.2.3 - Avvio della ricarica programmata all'orario scelto

- **Fix avvio carica programmata perso**: con l'auto ferma il ciclo completo gira una volta all'ora, ma gli orari scelti sono al minuto. Se il primo aggiornamento dell'ora cadeva prima dell'orario (es. 23:02 contro 23:05), la ricarica non partiva affatto e lo stop per SoC funzionava lo stesso (durante la carica gli input cambiano). Ora programmazione e riepilogo giornaliero vengono valutati anche nei cicli saltati dall'early-exit: le azioni sono idempotenti (contatori `sched_start_*`, `last_summary`), quindi nessun doppio invio.
- Self-check `tools/test_schedule_guard.py` per non perdere più la chiamata nell'early-exit.

## 1.2.2 - README corretto e caratteri nelle traduzioni

- **README (IT/EN/FR)**: *Chilometri all'attivazione* aveva la semantica invertita. Ora dice il vero: `0` = dall'inizio vita auto (km 0, tutti i km), `1` = dal giorno d'installazione (odometro catturato), `≥100` = km odometro a quella data (auto usata).
- **Caratteri corrotti (`?`) nelle traduzioni**: `install_odo`, `reserve_km` e `notify_ready_time` in FR/ES/HR + `install_odo` in tutte le lingue. Ora `≥100` invece di `?100` e accenti ripristinati.

## 1.2.1 - Notifiche a orario affidabili
- Fix simboli valuta in Impostazioni: "€ EUR" e "£ GBP" (prima mostravano "? EUR"/"? GBP").

- **Fix notifiche perse con auto ferma**: quando nessun dato cambiava, l'aggiornamento usciva in anticipo e saltava tutti i controlli a orario (riepilogo giornaliero, promemoria scadenze, avviso partenza). Ora il ciclo completo gira almeno una volta all'ora.
- Orario regolabile per **Riepilogo giornaliero** e **Promemoria scadenze**: nuovo campo orario accanto allo switch nella pagina Automazioni (entita time dedicate, il valore in opzioni resta solo il default).
- Nuovo switch **Promemoria scadenze** (attivo di default).
- Le automazioni che ricaricano l'integrazione partono **spente** di default.

## 1.2.2-beta - Fix grafico Panoramica e doppia icona

- Fix definitivo del grafico ApexCharts che spariva dopo mezzo secondo: il riferimento alla card del grafico "Km percorsi" non veniva azzerato quando il pannello ricostruiva la sua DOM, quindi gli aggiornamenti successivi restavano agganciati a un elemento rimosso. Ora la card viene ricreata se non e piu nel DOM e non viene salvata se la DOM cambia durante l'attesa.
- Rimosso il doppio emoji nella voce di menu "Pronto per partire".

## 1.2.1-beta - Nomi piu chiari, prezzo casa live e fix grafici

- Rinominata la sezione “Auto pronta” in **Pronto per partire** (menu, tile e pagina), con un solo emoji e stati espliciti: ✅ Pronto per domani · ⚠️ Carica consigliata · 🎓 In apprendimento · ⚪ Avviso disattivo.
- Nuovo selettore opzionale **Sensore prezzo energia casa**: se configurato e valido usa il prezzo live del sensore, altrimenti resta il valore fisso. Nessun entity_id cambiato.
- Fix grafici ApexCharts e mappa: dopo il rebuild della shadow DOM i riferimenti alle card restavano agganciati a elementi rimossi, quindi il grafico appariva per mezzo secondo e poi spariva. Ora le cache vengono azzerate e si riaggancia solo se la card è ancora nel DOM.

## 1.2.0 - Auto pronta visiva, notifiche e risparmi

### 🧠 Sistema “auto pronta” (impara dai viaggi)
- Il sensore `uso_tipico` impara dai viaggi già registrati i km tipici e l’orario di prima partenza per ogni giorno della settimana (p80/mediana, ultimi 8 campioni minimo 3). Sotto 3 campioni vale solo `reserve_km` (default 50 km): l’apprendimento può alzare il fabbisogno, non abbassarlo sotto la riserva. Con `home_charge_share < 0.3` usa solo la riserva (`fonte=away`). Nessun comando wallbox.
- Attributi del sensore: `settimana`, `partenza_prevista`, `fonte` (`learned`/`reserve`/`away`/`plus`), `campioni`, `kwh_mancanti`, `target_soc`, più `notifica_attiva`, `spina`, `ultimo_avviso`, `ultimo_carica_ora` per la diagnostica.
- Due notifiche: avviso serale configurabile (`notify_ready_time`, default 21:00) se il SoC non basta, e rete di sicurezza “carica ora” entro 3 ore dalla partenza (max una ogni 3 ore). Spina collegata = silenzio; spina ignota = testo neutro. Switch dedicato `Notifica auto pronta`.
- Shadow mode: confronta ogni quarto d’ora intenzione e realtà senza comandare nulla. Sensore `shadow_accordo` con `giorni`, `quarti`, `pronti` (obiettivo ≥80% su ≥7 giorni). Dati nello store, inclusi in export/import.
- **Visualizzazione**: nuova pagina **🧠 Auto pronta** nel menu e tile in Panoramica con stato (pronto / da caricare / in apprendimento / disattivo), tabella settimanale, prossima partenza, SoC target, kWh mancanti, log notifiche e pannello shadow. Tutto tradotto IT/EN/FR/ES/DE/HR.

- **Risparmi**: `install_odo` coerente (`0` = dall’inizio vita auto, `1` = dal giorno d’installazione, `>=100` = km odometro alla data scelta); costo carburante calcolato dai km determinati dalla baseline; fix `da_installazione`, `km_totali`, `€€`, costi/km e archivio viaggi in kWh/100km.
- **Pannello**: Aspetto e lingua in un solo riquadro; unità km/mi, EUR/GBP con tasso manuale, separatore decimali; solo display, sensori e storico restano km/€.
- **Notifiche**: riepilogo giornaliero anche con km/kWh a 0; log esplicito quando la carica programmata non parte; nome auto nelle notifiche di avvio ricarica.
- **Scadenze**: non arrivano più avvisi “cambio gomme” con km ancora mancanti; fix formattazione e garbling UI.

## 1.1.48 - Apprendimento visivo e notifiche

- Nuova pagina **Auto pronta** e tile in Panoramica: stato apprendimento, settimana tipica, prossima partenza, kWh mancanti, log notifiche e shadow mode.
- Attributi `uso_tipico`: `notifica_attiva`, `spina`, `ultimo_avviso`, `ultimo_carica_ora`. Etichette tradotte IT/EN/FR/ES/DE/HR.
- Riepilogo giornaliero inviato anche nelle giornate senza km/kWh.
- Log esplicito quando la carica programmata non parte (finestra, giorno, stato carica, pulsante, orario).
- Fix scadenze km, formattazione valuta/unità e archivio viaggi.

## 1.1.53-beta - Riepilogo e diagnostica carica programmata

- Il riepilogo giornaliero viene inviato anche nelle giornate senza km/kWh (prima veniva soppresso).
- Log esplicito quando la carica programmata non parte, con finestra/giorno/stato carica/pulsante/orario.

## 1.1.48-beta - Apprendimento visivo

- Nuova pagina **Auto pronta** con stato apprendimento, tabella settimanale, prossima partenza, kWh mancanti, target SoC, log notifiche e shadow mode.
- Tile **Auto pronta** in Panoramica con semaforo: pronto / da caricare / in apprendimento / disattivo.
- Attributi sensore `uso_tipico` estesi: `notifica_attiva`, `spina`, `ultimo_avviso`, `ultimo_carica_ora`.
- Tutte le nuove etichette tradotte in IT/EN/FR/ES/DE/HR.

## 1.1.47 - Release stabile

- Partenze apprese, shadow mode, notifiche auto pronta con orario configurabile, unità display, fix `install_odo` e calcolo carburante dalla baseline (`0` = tutti i km, `>=100` = da quel km).
- Fix pannello: simboli valuta, unità costo/km e kWh/100km, scadenze km, archivio viaggi, formattazione valori.

## 1.1.47-beta - Beta di test (1.1.46 + fix)

Beta per test prima di final. Include fix pannello `?`, unit? formattazione, `notify_ready_time`, nome auto notifica, `install_odo=0`/birth risparmi hardening. Non comandare wallbox con sistema apprendimento.

## 1.1.46 - Fix display/pannello, notifiche e risparmi

- **Fix garbling UI pannello**: riparate emoji/bandiere/label corrotte in "Aspetto e lingua", "Unità e visualizzazione" e automazioni (es. "Auto pronta"). Ripuliti anche artefatti `?` da formattazione errata.
- **Fix formattazione unità**: corretti casi in cui km/kWh/kWh/100km/% venivano mostrati come valuta (es. tabella Salute batteria, viaggi/statistiche).
- **Notifica avvio ricarica**: usa il nome auto configurato (es. "Megane") invece di "{cap}-kWh".
- **Notifica auto pronta**: nuovo orario configurabile `notify_ready_time` in opzioni (default 21:00), accanto al riepilogo giornaliero.
- **Fix risparmi `install_odo=0` (birth)**: il confronto `da_installazione` ora viene calcolato anche in modalità "dall'inizio vita auto" (baseline 0, km = odometro totale); hardening baseline `_man==0`/`mode=birth`, `km_tot`, `_base_ok`.


## 1.1.45 - Partenze apprese, shadow mode, unit? display e fix risparmi

- **Partenze apprese (solo avvisi, nessun controllo wallbox)**: sensore `uso_tipico` impara km tipici e orario di prima partenza per weekday dai viaggi (p80, ultimi 8 campioni). Attributi: `settimana`, `partenza_prevista`, `fonte`, `campioni`, `kwh_mancanti`, `target_soc`.
- **Notifiche auto pronta**: avviso serale dopo 20:00 se SoC insufficiente (1/giorno) + "carica ora" entro 3h dalla partenza (max ogni 3h). Switch `Notifica auto pronta`. Spina collegata ? silenzio; spina ignota ? testo neutro.
- **`reserve_km`** (opzioni, default 50 km): pavimento sempre garantito; l'apprendimento alza solo se il giorno tipico ? pi? lungo.
- **Shadow mode**: log quarti intenzione vs realt?, nessun comando wallbox. Sensore `shadow_accordo` (%) con `giorni/quarti/pronti`.
- **Aspetto e lingua + Unit? e visualizzazione**: palette e lingua in un solo riquadro; sotto opzioni display-only per distanza km/mi, valuta EUR/GBP con tasso EUR?GBP manuale, separatore decimali (locale/virgola/punto). Sensori e storico restano in km/?.
- **Fix `install_odo` / risparmi**: semantica coerente ? `0` = dall'inizio vita auto (tutti i km, cresce con l'odometro), `1` = dal giorno d'installazione (auto-cattura), `>=100` = km odometro alla data scelta. Etichette aggiornate in IT/EN/FR/ES/DE/HR.

## 1.1.44 - Release: ricarica programmata, kWh a bordo, ora delle notifiche

Tre correzioni, due delle quali da segnalazione degli utenti.

- **La carica programmata partiva a mezzanotte invece che all'ora scelta**: con una finestra che attraversa mezzanotte (es. 23:05 → 07:00) il primo ciclo dopo le 00:00 rientrava già nella finestra, consumava la chiave "una volta al giorno" e premeva *Avvia* alle 00:01; alle 23:05 la chiave del giorno era già usata e non partiva più. L'avvio ora richiede anche `ora >= orario di avvio`. Confermato sui dati reali: `button.wallbox_charger_start` premuto alle 00:01:16, 00:01:27 e 00:01:07 (ora locale) nei tre giorni registrati, mai alle 23:05.
- **"kWh a bordo" uguale su entrambe le auto (anteprima)**: il campo `batt_kwh` cadeva sull'id fisso `sensor.megane_battery_available_energy_2` e il registro entità era una mappa globale `translation_key → entity_id`: con due entry entrambe le card risolvevano sullo stesso sensore. Ora l'id fisso è rimosso (prima viene il sensore proprio della card) e il registro tiene una mappa separata per la famiglia della card quando ci sono più auto.
- **Ora di invio delle notifiche**: due nuovi campi in *Opzioni → Notifiche* — **Ora riepilogo giornaliero** (default `21:00`, prima era fissato alle 21) e **Ora notifica scadenze** (default `00:00`, comportamento di sempre). Etichette tradotte in IT/EN/FR/ES/DE/HR.

## 1.1.42 - Release: correzioni della segnalazione di @PedroHA2026

Segnalazione dettagliata di **@PedroHA2026** (Renault Scenic E-Tech, Shelly EM al posto della wallbox, Home Assistant in portoghese): cinque problemi, tutti corretti qui.

- **Pannello vuoto con Home Assistant in lingua diversa dall'italiano**: le entità hanno il nome tradotto, quindi HA crea `sensor.<dispositivo>_last_charge` invece di `..._ultima_ricarica`; il pannello costruiva gli id a mano e mostrava "—" su ricariche, viaggi, risparmi e zone. Ora gli id si leggono dal **registro entità** (lingua-indipendente), con un dizionario per le chiavi storiche del pannello. In italiano il comportamento non cambia.
- **Potenza wallbox mostrata in kW anche con il sensore in W**: una pinza da 11,5 W appariva come "11,5 kW". Ora l'unità (`W`/`kW`/`MW`) viene normalizzata sul valore della tile "Potenza adesso" e nei valori derivati.
- **Configura → Wallbox**: anche "Potenza istantanea" e "Stato della wallbox" sono opzionali. Un setup con la sola pinza di misura non resta più bloccato (etichette aggiornate in tutte e 6 le lingue).
- **Ricarica manuale con km**: nuovo campo `km` nel form e nei servizi `add_manual_charge` / `update_charge`; le ricariche importate portano i loro km e il confronto risparmi non li ignora più (con soli costi importati, risparmio e CO₂ diventavano negativi).
- **Km dall'installazione**: una baseline di 1 km (default di "km all'attivazione") faceva contare **tutto** l'odometro al box "da quando usi l'integrazione". Ora i valori sotto 100 km non sono considerati una scelta e valgono i km davvero tracciati.

Grazie a **@PedroHA2026** per la segnalazione e per aver indicato dove intervenire.

# Changelog

Release accorpate: **1.0.4 · 1.0.3 · 1.0.1 · 1.0.0** — le patch `1.0.3.x` / `1.0.4.x`
non esistono più come release separate.
La serie **1.0.5** è ancora attiva come `1.0.5.x`; verrà accorpata in un unico tag `1.0.5`
al passaggio alla **1.0.6** (workflow *Collapse release series*).

## 1.1.38 - Release: internazionalizzazione completa (accorpa le beta 1.1.35→1.1.37)

Release stabile che raccoglie le ultime tre beta. In sintesi rispetto alla **1.1.34-beta**:

- **Archivio viaggi**: espanso solo l'ultimo mese (gli anni restano aperti, l'apertura manuale viene ricordata).
- **Testi del pannello tradotti in IT/EN/FR/ES/DE/HR**: tutte le stringhe che erano letterali italiani nel codice (avvisi, `TOTALE`, `sess`, `gg`, legenda e tooltip dei grafici, "da configurare", `FV · Bat · Pub`, ~30 messaggi "Nessun dato…" e i **toast**) ora passano dalle tabelle di traduzione.
- **Plurali**: supporto alle forme croate 1 / 2-4 / 5+ (vožnja/vožnje/vožnji, dan/dana) e corretta pluralizzazione italiana/inglese/francese/spagnola/tedesca.
- **Geocoding**: il backfill non è più una tantum (prima si fermava dopo 120 viaggi + 40 ricariche e il resto restava in italiano) e la lingua viene marcata solo se il toponimo è stato davvero aggiornato.
- **Options flow**: giorni della settimana, `€/anno`, `gg`, opzione `data` e opzione `Custom` seguono la lingua di Home Assistant.
- **Fix**: unità `?` → `€` sul campo "speso prima dell'integrazione"; la foto auto si aggiorna senza ricaricare l'integrazione.
- **Francese** (PR #5, grazie al contributor): toast tradotti, 24 voci UI2 nuove in sei lingue, correzioni minori.
- **Croato**: 17 correzioni del revisore applicate; pannello e config flow completi.

## 1.1.37-beta - Toast tradotti e ultime stringhe del pannello (PR #5)

- **Toast tradotti**: la logica di traduzione del DOM è stata estratta in `_trText()` e applicata anche ai toast, che prima restavano in italiano in ogni lingua.
- **24 voci nuove in UI2** (IT/EN/FR/ES/DE/HR): esiti delle azioni ("Ricarica eliminata/modificata/separata/registrata", "Intervento eliminato", "Testi salvati", "Zone salvate", "Notifica di prova inviata"), "Limite corrente", "Filtro", "A/C: 21 °C", i rimandi "Configura → …" e "Archivio viaggi vuoto".
- **~30 stringhe residue** nei punti dove l'HTML viene generato da codice ora passano da `_ui()` (stesso problema in tutte le lingue): "Serve la card apexcharts", "Mappa il sensore …", "Nessun viaggio.", "Nessuna sessione", "Posizione non disponibile", "Nessuno storico mensile ancora", "Nessun dato stagionale", …
- **Francese**: "Batterie uniquement sans soleil"; completata la descrizione del campo `scope` ("Valeurs : km, énergie, coûts, trajets, recharges ou tout").

## 1.1.36-beta - Testi del pannello traducibili, plurali croati, geocoding a più passate

- **Pannello**: i testi che erano scritti solo in italiano dentro il codice ora passano dalle traduzioni (IT/EN/FR/ES/DE/HR): avviso "kWh/€ mancanti" nella pagina Risparmi, `TOTALE` nelle tabelle, `sess`, `gg`, legenda e tooltip del grafico Termica/Elettrica/Netto, riga riepilogo mensile `FV · Bat · Pub`, "da configurare" nelle Automazioni, unità `gg` delle scadenze. Era lo stesso problema in tutte le lingue, non solo in croato.
- **Plurali**: nuova funzione `_pl()`; in croato "1 vožnja / 2-4 vožnje / 5+ vožnji" e "1 dan / 5 dana" (istogramma orari, temperatura, archivio viaggi).
- **Geocoding**: il backfill non è più una tantum. Prima si fermava dopo 120 viaggi + 40 ricariche e la lingua veniva segnata come "fatta" comunque: i record oltre il limite restavano per sempre in italiano. Ora si riprova a ogni passata finché non resta nulla e `geo_lang` viene scritto solo se il toponimo è stato davvero aggiornato.
- **Options flow**: giorni della settimana, `€/anno`, `gg`, opzione `data` e opzione `Custom` del modello ora seguono la lingua di Home Assistant (i selector HA non traducono label né unità).
- **Fix**: il campo "€ già speso su ricarica prima dell'integrazione" aveva `?` come unità di misura invece di `€`.
- **Foto auto**: l'URL aggiunge un parametro per caricamento pagina, così sostituire `auto.png` si vede subito senza ricaricare l'integrazione.
- **Croato**: applicate le 17 correzioni proposte dal revisore (Puni se (snaga nepoznata), Raspon temperature, Punjenja iz solara, Produljeno za …, Klima pokrenuta, Vožnja završena, … vraćeni na nulu, Balansiranje opterećenja kuće, Balansiranje prema solaru, "u Postavkama → …").

## 1.1.35-beta - Archivio viaggi: espanso solo l'ultimo mese

- Nell'albero **Archivio viaggi** restava aperto ogni mese tranne quello precedente a oggi: l'elenco diventava lunghissimo. Ora di default è espanso **solo l'ultimo mese presente in archivio**, gli altri restano chiusi; gli anni restano contenitori aperti e un mese aperto a mano viene ricordato.

## 1.1.34-beta - Fix: manifest con BOM UTF-8 (la 1.1.33-beta non si caricava)

- `manifest.json`, `VERSION` e i due JS erano stati riscritti con il **BOM UTF-8**: Home Assistant non riesce a leggere il manifest e hassfest si ferma (`AssertionError: manifest has not been loaded`). Rimossi i BOM da tutti e cinque i file (anche `preview/index.html`).
- Nessun'altra modifica funzionale: contiene i tre fix della 1.1.33-beta (toponimi ri-geocodificati al cambio lingua, pulsanti di test notifica tradotti, "Fuori" nei testi composti).

## 1.1.33-beta - Toponimi nella lingua di HA (anche per i viaggi già salvati)

- **Reverse geocoding per lingua, davvero**: ogni viaggio/ricarica salva la lingua con cui è stato geocodificato (`geo_lang`); al cambio di lingua di Home Assistant i record vengono riletti una volta sola (cache e throttle Nominatim invariati). Prima il backfill si fermava ai record senza toponimi, quindi i viaggi vecchi restavano in italiano.
- **Pulsanti di test notifica tradotti**: le 9 etichette della pagina Impostazioni non passano da `_t()`, ora sono voci `UI2` (en/fr/es/de/hr).
- **"Fuori" dentro testi composti**: aggiunto a `PHRASES`, così la tabella Rotte mostra "Dehors → Dehors" e non "Dehors → Fuori".

## 1.1.32-beta - Pannello: testi residui tradotti (contributo esterno)

- **Voci `UI2` aggiunte** (fr/en/es/de, 68 voci, grazie a un contributo esterno): valori di stato che arrivano dal backend (`Ricarica a Casa`, `Ricarica Pubblica`, `Non disponibile`, `In carica (potenza non nota)`), mesi (`Gennaio`…`Dicembre`), opzioni dei filtri (`Fotovoltaico`, `Tutte`, `Tutti`), messaggi di tabella vuota (`Nessun viaggio.`, `Nessun dato storico.`, `Dati insufficienti.`, `Posizione non disponibile`…), etichette e tooltip (`Elimina`, `Modifica`, `Ricariche FV`, `SOH stimato %`, `Fascia di temperatura`…) e i toast inviati come stringa semplice.
- Nessuna stringa esistente modificata o rimossa; i valori inviati a Home Assistant (`select_option`, attributi, entity_id) restano in italiano e **non cambiano**.
- Cache-busting della risorsa: già presente (`?v=<versione>` in `dashboard.py:93`), nessuna modifica necessaria.
- **Croato (hr) aggiunto** (contributo esterno): nuovo `translations/hr.json` (482 chiavi, completo come `en.json`) e pannello con `I18N.hr` (271 chiavi), `UI.hr` (213), `UI2.hr` (98), `PHRASES.hr`, `_LOCALES.hr = "hr-HR"`, indice DOM e voce `🇭🇷 Hrvatski` nel selettore lingua. Le 73 voci `UI2` assenti dal contributo sono state tradotte in questa release.
- **Foto auto personalizzata**: metti `auto.png` in `/config/www/renault-ev-center/` e il pannello la usa al posto dell'immagine del modello (`dashboard.py`, mtime come cache-busting). Se il file sparisce o non si carica, il pannello torna da solo all'immagine del modello.
- **Toponimi nella lingua di Home Assistant**: il reverse geocoding Nominatim usa `hass.config.language` invece di `it` fisso; la lingua fa parte della chiave di cache, quindi i nomi già salvati vengono riletti una volta con la lingua corretta (`coordinator.py`).

## 1.1.31 - Climatizzatore senza avvisi di deprecazione

- `climate.py` passa alle API native richieste da Home Assistant: `_attr_native_temperature_unit`, `native_target_temperature`, `native_current_temperature`. Spariscono i tre avvisi `provides the deprecated ... this will stop working in Home Assistant 2027.11`.

## 1.1.30 - Vampire drain piu' onesto

- Il calo di batteria da fermo contava anche pezzi di **guida lenta**: ora serve che l'auto non abbia un viaggio in corso e che l'odometro sia **noto e immobile** tra due letture. Se l'odometro non si conosce, non si conta nulla (meglio zero che gonfiato).
- Soglia velocita' di calo abbassata da 3 a **1 %/h**: sopra quella velocita' e' guida, non stand-by.
- Pannello: corretto l'`entity_id` dello switch **Riepilogo giornaliero** nella nuova sezione notifiche (era `..._riepilogo_giornaliero`, l'entita' reale e' `switch.<auto>_daily_summary`).

## 1.1.29 - Lo switch "Notifica fine ricarica" ora funziona

- Corretto: la notifica di **fine ricarica** veniva inviata anche con lo switch spento. Ora rispetta `switch.<auto>_notifica_fine_ricarica`, quindi le quattro notifiche (avvio, fine, batteria bassa, riepilogo) si accendono e spengono ognuna per conto suo dal pannello.

## 1.1.28 - Pannello: notifiche on/off e Impostazioni compatte

- **Automazioni → Notifiche**: nuova sezione con gli interruttori delle notifiche (`Riepilogo Giornaliero`, `Notifica Avvio Ricarica`, `Notifica Fine Ricarica`, `Promemoria Batteria Bassa`): si accendono e spengono direttamente dal pannello.
- **Impostazioni più compatte**: card ridotte, "Backup dati" unita a "Reset & export".
- **Riga unica**: Zone ricariche, Palette, Lingua e Notifiche ora stanno su un solo rigo (2 colonne sotto i 1200 px, 1 colonna su mobile).
- Etichette degli interruttori tradotte in IT/EN/FR/ES/DE.

## 1.1.27 - Nomi entità tradotti, riepilogo giornaliero e notifiche di prova

- **Riepilogo giornaliero di nuovo nativo**: ogni sera (dopo le 21:00) arriva una notifica con km del giorno, energia consumata, costo stimato (tariffa casa), consumo kWh/100km e costo/km. Prima lo mandava un'automazione esterna: se l'avevi eliminata, la notifica spariva.
- Nuovo switch **`Riepilogo Giornaliero`** (`switch.<auto>_riepilogo_giornaliero`): spegnendolo la notifica non parte più. È acceso di default.
- Testi personalizzabili in Configura → Notifiche; lingua seguendo Home Assistant (IT/EN/FR/ES/DE).
- **Notifiche di prova**: in Configura → Notifiche c'è ora un pulsante per ogni tipo di notifica (avvio/fine ricarica, batteria bassa, riepilogo giornaliero, scadenze, bilanciamenti, GSE, avvio programmato). Premendolo parte una notifica con dati di esempio, così vedi subito titolo, testo e se il servizio notify è configurato correttamente. Disponibile anche come servizio `renault_ev_center.test_notification` con campo `tipo`.
- **Nomi entità tradotti** (vedi 1.1.26-beta): `translation_key` + `has_entity_name` per IT/EN/FR/ES/DE, `entity_id` invariati.

## 1.1.26-beta - Nomi entità tradotti (IT/EN/FR/ES/DE)

- **Nomi delle entità tradotti**: le entità adottano `translation_key` + `has_entity_name`, quindi il nome segue la lingua di Home Assistant (IT/EN/FR/ES/DE). Traduzione francese basata sul CSV proposto dalla community.
- Gli `entity_id` esistenti NON cambiano (basati su `unique_id`): aggiornare non rompe dashboard, automazioni né statistiche.
- I valori di stato (`Non in Carica`, `Tutte`, `Mese`, ecc.) restano in italiano: sono confrontati come stringhe dalle dashboard, tradurli li romperebbe.
- I 6 sensori "Risparmio vs <carburante>" mantengono il nome dinamico col carburante scelto (es. "vs Diesel") e non sono tradotti.
- Lingua senza traduzione → fallback ai nomi italiani di `strings.json` (per le lingue fuori IT/EN/FR/ES/DE, fallback inglese).

## 1.1.25 - La ricarica sopravvive al riavvio

- **Sessione di ricarica persistente**: la sessione aperta viene salvata nello store (con l'energia accumulata fino a quel momento). Se Home Assistant si riavvia mentre l'auto sta caricando — tipico durante un aggiornamento via HACS — la sessione viene ripresa al primo ciclo e chiusa normalmente: la ricarica entra nell'elenco invece di sparire.
- L'integrale della potenza riparte dal momento del riavvio, quindi il buco tra spegnimento e riaccensione non viene contato due volte; l'energia accumulata prima del riavvio resta.
- Il riferimento viene azzerato alla chiusura della sessione (fusa o registrata), così un record vecchio non può risorgere.

## 1.1.24 - Chiusura delle ricariche e lista HACS

- **Ricariche mai registrate (fix)**: la sessione si chiudeva solo con la spina staccata o con la wallbox che segnalava "finita". Con una Lektrico in `need_auth` e la spina `plugged` nessuna delle due condizioni era vera: la ricarica restava aperta e **non finiva mai nell'elenco** (l'ultima registrata era del 1 novembre, mentre i costi continuavano a salire dai contatori). Ora `need_auth`, `available`, `idle`, `ready` e `paused` contano come fine ricarica.
- **Rete di sicurezza (15 min)**: se la potenza della wallbox resta a zero per 15 minuti, la sessione si chiude comunque, anche con spina inserita e stato della wallbox sconosciuto. Il timer riparte da zero appena la wallbox torna a erogare, e i 15 minuti stanno sotto la finestra di fusione: una pausa che riprende non spezza la ricarica in due.
- **Fusione delle ricariche spezzate**: la finestra passa da 6 a **20 minuti**, così il top-off dopo il raggiungimento del target (es. 80% → 81%, 0,6 kWh) viene unito alla ricarica principale in una riga sola invece di restarne due.
- **README**: installazione riscritta per la **lista predefinita di HACS** (basta cercare "Renault EV Center" in HACS → Integrazioni), niente più repository personalizzato. L'integrazione è stata approvata e inclusa nella lista (PR hacs/default#11769, 2 novembre 2026).

## 1.1.23 - Zone di ricarica nel filtro

- **Filtro tipo ricarica**: le opzioni non sono più fisse. Oltre a `Tutte`, `Casa`, `Fotovoltaico` e `Pubblica` compaiono i nomi delle zone configurate in *Impostazioni → Zone di ricarica* e quelli gia' presenti nelle ricariche salvate. Il filtro si popola da solo: aggiungi una zona e la trovi nell'elenco al refresh successivo.
- **Filtro per zona**: scegliendo il nome di una zona, la lista mostra le ricariche fatte in quella zona (confronto sul campo `zona`) invece che per tipo. Se la zona viene rinominata o eliminata, il filtro torna a `Tutte`.
- Nessuna entita' o impostazione nuova: e' lo stesso `select.<nome>_filtro_tipo_ricarica`.

## 1.1.22 - Filtro tipo ricarica e lista completa

- **Filtro tipo**: il confronto ora normalizza il valore (`_norm_tipo`), quindi `fotovoltaico`, `Fotovoltaico ` o `FOTOVOLTAICO` finiscono nello stesso filtro. La normalizzazione si applica anche quando il tipo arriva da `update_charge` o dalla ricarica manuale, così il dato salvato resta canonico.
- **Lista ricariche**: senza ricerca né giorno selezionato la tabella mostrava solo le **8** più recenti (le altre sembravano sparite). Ora ne mostra **30** (il massimo pubblicato dal sensore).

## 1.1.21 - Zona della ricarica decisa dal GPS all'avvio

- **Fix ricariche fuori casa classificate come "Casa"**: se il tracker di posizione era in ritardo (auto offline o cloud Renault lento), la sessione nasceva con zona `home` e veniva tariffata col prezzo di casa. Ora la zona viene fissata all'avvio usando prima il **GPS** (zona HA che contiene il punto) e, se nessuna zona lo contiene ma il GPS è chiaramente lontano da casa, la ricarica è trattata come **pubblica**. Vale anche per prezzo e ripartizione rete/FV/batteria (che resta solo per la zona casa).
- Le ricariche già registrate non cambiano: si correggono con `update_charge` (`tipo`, `costo`).

## 1.1.20 - Escaping completo e import_data riservato agli admin

- **Escaping**: portati sotto `_esc()` anche gli ultimi renderer (storico posizioni, tabella rotte, grafico per zona incluse le `<text>`/`<title>` SVG, righe attributi, tabella manutenzione). Nessun valore di entità, zona o toponimo finisce più grezzo nell'HTML.
- **`import_data` riservato agli amministratori**: registrato con `async_register_admin_service`; il `path` è accettato solo se punta a un `.json` dentro `config/renault_ev_center_export/`. Dal pannello il file viene inviato come contenuto, quindi il percorso non serve.

## 1.1.19 - Requisiti HACS: niente YAML utente, asset dell'integrazione, escaping

**Cambiamenti che richiedono un'azione (una volta sola)**

- **Automazioni non più create/scritte**: l'integrazione non tocca più `automations.yaml` (era la richiesta principale della review HACS: un file YAML malformato veniva sovrascritto). Notifiche di **avvio** e **fine ricarica** e **batteria bassa** sono inviate direttamente dall'integrazione; la **carica programmata** ora parte e si ferma dal coordinator. Se hai ancora le automazioni «Renault EV Center» create dalle versioni precedenti, **eliminale** da *Impostazioni → Automazioni*: restano attive e produrrebbero notifiche doppie (il pannello te lo segnala nel log).
- **Risorse Lovelace spostate**: card e pannello non vengono più copiati in `/config/www/renault-ev-center/` ma serviti dall'integrazione (`/renault_ev_center/www/...` e `/renault_ev_center/images/...`). La risorsa viene migrata da sola; se in dashboard/card avevi un `image:` che puntava a `/local/renault-ev-center/auto.png`, sostituiscilo con `/renault_ev_center/images/<modello>.png`.
- **`/config/www` non viene più toccato**: alla disinstallazione non cancella più la cartella con le tue immagini.

**Novità**

- **Testi delle notifiche personalizzabili**: *Impostazioni → 🔔 Notifiche* (o servizio `set_notify_texts`) per titolo avvio, titolo e messaggio di fine ricarica; variabili `{zona} {kwh} {durata} {soc0} {soc1} {costo}`.
- **Sicurezza del pannello**: tutti i valori esterni (nomi zona, nomi entità, toponimi OpenStreetMap, note delle ricariche e dei viaggi) sono ora passati da escaping prima di finire nell'HTML.
- Servizi `create_automations` rimosso; esempi pronti in `examples/` da importare a mano se li vuoi.

## 1.1.18 - Zone di ricarica con tariffa propria

- **Zone con prezzo**: puoi associare un prezzo (€/kWh) alle tue zone HA. Una ricarica che parte in quella zona usa quel prezzo al posto della tariffa pubblica generica.
- **`home` resta speciale**: ripartizione rete/FV/batteria e bilanciamento wallbox continuano a valere solo per la zona casa; le ricariche nelle altre zone restano `Pubblica` e mostrano il **nome della zona** nella colonna Tipo dello storico (e nella notifica di fine carica).
- **Dove si imposta**: *Impostazioni → Zone ricariche* nel pannello (8 righe, zona + prezzo) oppure *Configura → Prezzi* nel config flow. Entrambe scrivono la stessa opzione, quindi restano allineate.
- **Servizio** `renault_ev_center.set_charge_zones` (`zones: [{zone, price}]`) per impostarle da automazione.
- **Backup completo**: `export_data` scrive tutto in un unico JSON (`config/renault_ev_center_export/`); `import_data` lo rilegge e sostituisce i dati — così viaggi, ricariche e storico si portano su un'altra installazione senza toccare `.storage`. Anche dal pannello: *Impostazioni → 💾 Backup dati* (scarica il file / importa da file, con conferma prima di sovrascrivere).
- **Traduzioni**: etichette in IT/EN/FR/ES/DE.

## 1.1.17 - Fix I/O bloccante nell'export CSV

- **Export CSV**: la creazione della cartella di export (`os.makedirs`) avviene ora nell'executor, fuori dall'event loop — segnalazione della review HACS.

## 1.1.16 - Stile grafico "EV Center", tema chiaro/scuro e correzioni ricarica

- **Stile grafico**: palette `EV Center` predefinita (superfici glass, raggi più ampi, alone colorato); le palette Renault restano selezionabili in Impostazioni. CSS precedente salvato in `preview/backup_1.1.15_REC_CSS.txt`.
- **Tema chiaro/scuro**: interruttore 🌙 Scuro / ☀️ Chiaro in sidebar, scelta salvata nel browser.
- **Font**: Inter (Google Fonts), con fallback Segoe UI se offline.
- **Foto auto**: sfumatura in basso, niente stacco netto sul pannello.
- **Ricarica: SoC fine**: a fine sessione una lettura batteria 0% non sovrascrive più il dato; si usa l'ultimo valore valido (niente più «30% → 0%»).
- **Notifica batteria bassa**: non arriva più con l'auto collegata alla wallbox.
- **Modifica ricarica**: il servizio `update_charge` accetta anche `soc_start` e `soc_end`; l'ID ricarica è esposto tra gli attributi di `ultima_ricarica`.

## 1.1.15 - Fix vampire drain, calendario ricariche e km all'attivazione

- **Vampire drain**: misura il calo di SoC da fermo dal **delta batteria** (senza usare i
  viaggi, che a volte sbagliano). Un calo è "da fermo" se è **lento** (sotto ~3%/h) e
  l'odometro non si è mosso; i cali veloci della guida vengono esclusi.
- **Calendario ricariche**: il calendario della pagina *Ricariche* mostra ora **tutte** le
  ricariche (anche i mesi vecchi), non solo quelle filtrate dai menu a tendina.
- **Km all'attivazione**: default a **1** (dall'inizio vita dell'auto); `0` = dal giorno
  dell'installazione; auto **usata** → i km alla data d'acquisto. Spiegato nel README.

## 1.1.14 - Chiusura ricarica robusta

- **Chiusura ricarica robusta**: la sessione si chiude solo se la spina è **staccata** oppure
  la wallbox segnala "ricarica finita/ferma" (debounce 2 poll). Se la spina è dentro e la
  wallbox è in pausa (load-balancing/surplus) la sessione resta aperta → niente più ricariche
  spezzettate.

## 1.1.13 - Diagnostica, indirizzi ricariche, auto-fusione e calendario

- **Diagnostica** (Download diagnostics): snapshot redatto con stato delle entità sorgente,
  ultimo errore classificato (timeout / DNS / refused / reset / unreachable / TLS), ultima
  lettura riuscita, statistiche geocoding e conteggi dello store.
- **Indirizzo delle ricariche**: a fine ricarica viene salvato il luogo (geocoding
  OpenStreetMap, stessa cache dei viaggi) e mostrato nella tabella; l'opzione geocoding vale
  ora per viaggi **e** ricariche. Richieste a Nominatim distanziate (>=1.1 s).
- **Auto-fusione ricariche spezzate**: se la spina viene tolta e rimessa entro 6 minuti
  (stessa zona/tipo, batteria non calata) le due sessioni vengono unite in una; icona
  ✂️ nella tabella per separarle di nuovo. Opzione in configurazione.
- **Calendario e ricerca**: nella pagina *Ricariche* un calendario mensile mostra i kWh per
  giorno (click su un giorno filtra la tabella); ricerca libera in *Viaggi* e *Ricariche*.
- Nuovo servizio `renault_ev_center.split_charge`.

## 1.1.12 - Prezzo carburante salvato per giorno (confronto termica stabile)

- Il prezzo del carburante viene **salvato giorno per giorno** nello storico giornaliero
  (`prezzo_carburante`). Il confronto "auto termica vs elettrica" usa ora la **media pesata
  sui km** dei prezzi dei giorni del periodo (totale/mese/anno) invece del prezzo attuale su
  tutti i km: le oscillazioni del sensore non riscrivono più i periodi passati.
- `savings.prezzo_termico` = prezzo medio effettivo usato; nuovo `savings.prezzo_live` =
  prezzo attuale del sensore.

## 1.1.11 - Consumo giornaliero reale (media non sballata dai giorni a 0 km)

- Nuovo sensore **`kWh per 100km Giornaliero`**: consumo reale del giorno
  (`kWh scaricati / km × 100`), **unknown** se non si è guidato.
- Grafico **Consumi (7 giorni)** della dashboard: la linea verde «Media Consumi» ora usa questo
  sensore (pesato sui km) invece della stima istantanea → niente più crolli nei giorni a 0 km.
- **Bollo EV** di default a **0 €** (le elettriche sono esenti in molte regioni); resta modificabile
  in configurazione.

## 1.1.10 - Ricariche manuali: aggiornamento immediato, modifica ed eliminazione

- **Aggiornamento immediato**: dopo aver registrato una ricarica manuale il pannello si
  aggiorna subito (prima attendeva il ciclo di polling).
- **Modifica ed eliminazione** delle ricariche dallo storico: icone ✏️/🗑 nella tabella
  *Ricariche*; la modifica riusa il form di inserimento manuale.
- **Durata opzionale** (minuti) nel form manuale: calcola potenza media (Ø kW) e ora di fine;
  modificabile anche in seguito.
- Nuovi servizi `renault_ev_center.delete_charge` e `renault_ev_center.update_charge`.

## 1.1.9 - GSE opzionale, default confronti, fix notify nel pannello

- **Sperimentazione GSE opzionale**: nuova opzione in configurazione («Uso la sperimentazione
  GSE»). Se disattivata, lo switch e la card GSE non compaiono e il limite di potenza non è
  applicato.
- **Default**: confronto **CO2** e **manutenzione** termico/EV attivi di default; **carburante**
  attivo di default (Diesel 2,00 €/l); tagliando EV 100 €.
- **Fix**: il servizio notify configurato nell'integrazione ora è mostrato nella pagina
  *Impostazioni* del pannello (prima leggeva solo la config della card/localStorage).

## 1.1.8 - Notifiche multilingua + colonna "Batteria FV"

- **Notifiche e automazioni multilingua** (IT/EN/FR/ES/DE): avvio ricarica, batteria bassa,
  bilanciamento casa/solare, GSE (sospeso/ripreso), scadenze e riassunto giornaliero seguono
  la lingua di Home Assistant.
- **Colonna "Batteria FV"** in *Percorrenza* e *Storico mensile* (era "Batteria"): indica la
  quota caricata dalla **batteria di casa/FV**; tradotta in tutte le lingue del pannello.
- `strings.json` allineato alle traduzioni (4 chiavi mancanti) e rimossa l'opzione morta
  `charge_sched_enabled`.

## 1.1.7 - Ricarica: ripartizione sorgente (FV/rete/batteria) + notifica multilingua

- **Ripartizione sorgente** delle ricariche a casa (con sensore rete nella sezione FV):
  ogni ciclo la **rete copre per prima**, poi la **batteria di casa**, il resto è
  **fotovoltaico**. Si **paga solo la quota prelevata dalla rete**; FV e batteria al prezzo FV.
  Richiede il sensore rete mappato; senza, resta il comportamento precedente (tutto rete).
- **Statistiche**: nuova colonna **Batteria** in *Percorrenza* e *Storico mensile*; le colonne
  **FV** ora includono il fotovoltaico caricato a casa; "Casa" = quota **rete pagata**.
- **Risparmi**: il costo elettrico usa i kWh **effettivamente pagati** (quota rete), non i kWh
  caricati: FV e batteria non pesano.
- **Notifica fine ricarica** riformattata (Location / Energia / Tempo / Batteria / Costo stimato)
  e **tradotta** nella lingua di Home Assistant (IT/EN/FR/ES/DE).

## 1.1.6 - Statistiche: ricariche FV/Pubbliche + fix campi editabili

- **Statistiche**: nuove colonne **Ricariche FV** e **Ricariche Pubbliche** (kWh) nelle
  tabelle *Percorrenza* e *Storico mensile*, ricavate dai record ricarica per `tipo`.
- **Fix SOH ufficiale** (e ogni controllo editabile: numeri, orari, testi, switch): dentro lo
  Shadow DOM `document.activeElement` ritorna l'host, non l'input → il campo veniva
  riscritto a ogni refresh e non si riusciva a digitare. Ora usa
  `el.getRootNode().activeElement`.

## 1.1.5 - Pannello: filtri Ricariche e ultimi residui in italiano

- Le `<option>` dei filtri "Storico ricariche" (Tutte/Tutto/Tutti) restavano in italiano:
  ora hanno un `value` esplicito, così il testo è traducibile **senza rompere il valore**
  inviato a Home Assistant.
- Aggiunte le ultime etichette hardcoded: "Auto in movimento" / "Auto parcheggiata",
  "Inattiva", "(ridotta)" / "(piena)".
- Confermata la traduzione della **configurazione iniziale** (config flow, opzioni e servizi)
  in IT/EN/FR/ES/DE.

## 1.1.4 - Pannello: traduzione di etichette hardcoded e grafici apex

- Il traduttore DOM ora è **bidirezionale**: riconosce come sorgente anche le stringhe
  inglesi (Period/Used/Charged…) e le converte nella lingua attiva (incluse → italiano).
- Gestite le etichette **maiuscole** (OGGI/SETTIMANA/MESE/ANNO/TOTALE), con prefisso
  **emoji** (🌸 Primavera) o **numerico** (3 viaggi, 148 gg) e le **frasi** dentro testi
  più lunghi (km mancanti, in archivio, i filtri, attesa…).
- Corretti i **grafici apexcharts**: i nomi delle serie "Km Percorsi"/"Media Consumi" non
  erano tradotti (apex renderizza fuori dallo shadow DOM del pannello). Corretti anche i
  **giorni della settimana** del grafico (usa la lingua attiva).
- Aggiunte etichette mancanti (Casa/Fuori/Pubblica/AC (lenta)/DC (fast)/(consegna)…).

## 1.1.3 - Pannello: traduzione completa (etichette statiche e dinamiche)

- **Molte etichette restavano in italiano** (titoli pagina, intestazioni tabelle, note,
  bottoni, nomi di mesi/stagioni, stati wallbox, giorni della settimana, grafici…). Le
  versioni precedenti coprivano solo `h3`/`span`/`option`: restavano ~190 testi statici e
  diversi dinamici non tradotti.
- Aggiunto un **traduttore DOM** (`_translateDom`): dopo ogni render applica una mappa
  `UI` (197 voci IT → EN/FR/ES/DE) ai nodi di testo e agli attributi
  `title`/`placeholder`/`aria-label`. Copre tutte le pagine (Panoramica → Wallbox), le
  note, i grafici e i testi generati dinamicamente.
- Il rendering **italiano resta identico** (il traduttore non tocca `it`).

## 1.1.2 - Fix: il pannello non si apriva (chiave I18N con "×")

- **`SyntaxError: illegal character U+00D7` che impediva l'apertura della dashboard.**
  La chiave `lbl_termica_teorica_450_×_tagliandi` era scritta **senza virgolette** negli
  oggetti `I18N`: `×` non è un carattere valido per un identificatore JS, quindi l'intero
  `panel.js` non veniva parsato (nessuna pagina si apriva). Ora la chiave è quotata in
  tutte le lingue.
- **Guardia** in `tools/check_status.py`: verifica che ogni chiave `I18N` non quotata sia
  un identificatore JS valido (previene la regressione).

## 1.1.1 - Fix foto auto (modello da Opzioni + cache)

- **La foto dell'auto restava quella generica ("macchinina" 🚗).** `setup_car_image`
  leggeva il modello solo da `entry.data`; chi l'aveva scelto/cambiato dal flusso
  **«Configura»** (che scrive in `entry.options`) cadeva sul default `Custom` → foto
  generica. Ora il modello è letto da `{**entry.data, **entry.options}`.
- **Cache dell'immagine:** pannello e card ora aggiungono `?v=<versione>` alla foto,
  così dopo l'aggiornamento il browser non serve più la vecchia `auto.png`.

## 1.1.0 - Pannello multi-lingua (IT/EN/FR/ES/DE)

- **Internazionalizzazione del pannello.** Tutte le stringhe hardcoded (~230) ora
  passano da `I18N` + `_t(chiave, fallback)`: titoli (`h3_`), etichette (`lbl_`),
  opzioni, note, placeholder, tooltip, temi colore, nomi dei mesi, stati wallbox e
  messaggi toast. Lingue supportate: **IT (fallback), EN, FR, ES, DE**.
- **Selettore lingua** in *Impostazioni → card "🌐 Lingua"*; la scelta è salvata in
  `localStorage["rec_lang"]` e al cambio il pannello si ricostruisce. Lingua iniziale
  da `hass.language` (fallback IT).
- **Traduzioni lato HA:** aggiunti `translations/es.json` e `de.json` (333 foglie
  ciascuno, allineati a `en.json`/`fr.json`) → anche il config/options flow è tradotto.
- Il rendering **italiano resta identico** (fallback = testo originale).

## 1.0.55 - Carica programmata, foto auto, GSE sulla casa, potenza wallbox in sessione

- **La carica non si fermava a SoC obiettivo / fine finestra.** Il fermo nel
  coordinatore e' governato da `switch.<nome>_carica_programmata`, che nasce OFF:
  il checkbox "Attivo" del pannello salvava solo il programma e non accendeva lo
  switch, quindi l'automazione avviava ma nessuno fermava (carica fino al 100%).
  Ora il salvataggio del programma rispecchia lo switch e, all'avvio, l'integrazione
  accende il gate se il programma salvato e' attivo: basta aggiornare.
- **Foto auto mancante** per Megane/New Megane/Scenic/Twingo: i file usano il
  suffisso `_etech`, lo slug di HA produce `_e_tech`. Aggiunto il fallback del nome.
- **I campi del programma ricarica si azzeravano.** `_update()` riscriveva gli input
  dal salvataggio a ogni refresh: bastava cambiare pagina e l'ora/SoC digitati
  sparivano. Ora restano finche' non premi "Salva programma ricarica".
- **GSE: la soglia era applicata solo alla wallbox.** `_apply_gse` metteva la wallbox
  al budget pieno (es. 3 kW) senza sottrarre il resto della casa, quindi il totale
  casa sfondava la soglia. Ora la corrente e' calcolata dal margine reale, con una
  **tolleranza +10%** sul budget (`const.GSE_TOLERANCE`, 3/4.5 kW possono sforare):
  `budget*1.1 - (casa_totale - wallbox)` via `home_power_sensor` (fallback invariato
  se il sensore manca). Es.: casa 3.94 kW, wallbox 2.91 kW, budget 3 kW -> 10 A (non 13).
- **GSE: se non basta nemmeno il minimo (6 A)** la ricarica viene **fermata** (non piu'
  solo ridotta) e riprende solo se i consumi restano sotto soglia per **30 minuti**, in
  fascia impostata e sotto il SoC obiettivo (`_gse_resume_ok`). Notifiche su stop/ripresa,
  avvio con l'entita' "Avvio carica wallbox" / stop con "Stop carica wallbox".
- **Bilanciamento casa vs GSE:** con la GSE attiva `_home_balance` non tocca piu' gli
  ampere (prima li riportava a 25 A ignorando il tetto GSE di 3 kW, stesso entity).
- **Sessione corrente:** aggiunta la potenza istantanea della wallbox in **W**.

## 1.0.53 — Risparmi (regressione 1.0.52), record "Peggiore", media giornaliera

Tre correzioni:

- **Risparmi spariti con la 1.0.52.** La 1.0.52 accettava l'id col nome della card solo
  se l'entità era viva, ma poi pretendeva che l'id alternativo esistesse **come id
  completo**: le ricerche per **prefisso** (`risparmio_totale_vs` →
  `..._risparmio_totale_vs_diesel`) ricadevano sul nome della card e non trovavano più
  nulla — pagina Risparmi vuota e card *Risparmio netto* col calcolo di ripiego. Ora il
  prefisso reale viene sempre usato quando l'entità col nome della card non è viva.
- **Record "Peggiore" assurdo (37,7 kWh/100km).** Il confronto Top/Stop del mese
  accettava anche viaggi da 1-2 km con delta batteria rumoroso. Ora vale lo stesso
  filtro del record *Migliore*: almeno 3 km e consumo fra 0 e 60 kWh/100km.
- **"Km percorsi (7 giorni)" con la media a 0.** La linea *Media Consumi* era la media
  giornaliera di `sensor.<nome>_kwh_per_100km`, che vale **0** finché il dato non è
  pronto (subito dopo un reload dell'integrazione i sensori sorgente sono
  `unavailable`): bastava un campione a 0 per far crollare la media del giorno. Ora il
  sensore pubblica `unknown` invece di 0 quando il dato non è pronto, e il grafico
  esclude comunque gli 0 dalla media (`transform`).

Per cancellare un singolo viaggio dallo storico: servizio
`renault_ev_center.delete_trip` con `trip_id` = `id` del viaggio (visibile fra gli
attributi di `sensor.<nome>_viaggi_recenti` / `archivio_viaggi`, o nell'export CSV).
Serve poi ricaricare l'integrazione perché i record vengano ricalcolati.

Pannello allineato a **1.0.53**.

## 1.0.52 — Entità omonime morte: vince quella viva

Numerazione: quella che era annunciata come `1.0.51.10` esce come **1.0.52** — con
quattro numeri il confronto fra `1.0.51.9` e `1.0.51.10` ordina male (`10` prima di
`9`), quindi i tag vanno a tre cifre.

Due rifiniture sulla scia di 1.0.51.8/1.0.51.9:

- **`_car()` preferisce l'entità viva.** Anche `_car()` (device_tracker, binary_sensor,
  button, climate...) si fermava alla prima omonima **esistente**: con un orfano di una
  entry cancellata restituiva quello — un `device_tracker` senza `latitude`/`longitude`
  — e la mappa restava vuota. Ora scarta `unavailable`/`unknown`, sia tra i candidati
  sia nel ripiego sull'entità del device Renault ufficiale.
- **La mappa non riparte più da zero a ogni rientro.** La 1.0.51.9 distruggeva la card
  mappa uscendo dalla pagina: al rientro la mappa ricreava contesto WebGL e tile, e
  sembrava lenta o "non caricare". Ora la card resta montata: viene creata solo la prima
  volta che la pagina è visibile. Il riciclo dei contesti WebGL inutilizzati lo fa il
  browser.
- **La mappa riprova se il box non è ancora disegnato.** Il primo layout può arrivare
  con altezza 0: prima si usciva e la mappa non compariva più finché non si cambiava
  pagina. Ora al massimo 4 tentativi (2 secondi) e poi si ferma — nessun loop infinito.

Nessuna entità rinominata. Pannello allineato a **1.0.52**.

## 1.0.51.9 — Mappa: il contesto WebGL viene liberato

Due ritocchi alla card mappa nativa (WebGL):

- **La card mappa vive solo mentre la pagina è visibile.** Prima, una volta creata,
  restava montata anche uscendo dalla pagina: il contesto WebGL rimaneva allocato e il
  browser — che ne tiene pochi e li scarta — finiva per ucciderlo, con
  `WebGL context was lost` in console e mappa grigia. Ora `_goto()` la distrugge quando
  si cambia pagina e la ricrea al ritorno.
- **Niente mappa senza coordinate.** Se il `device_tracker` non ha ancora
  `latitude`/`longitude`, la card non viene creata (mostra "Posizione non disponibile"):
  era la causa di `Expected value to be of type string, but found null instead`.

Le due righe su `.../static/fonts/roboto/*.woff2` ("precaricata, non utilizzata") sono
del frontend di Home Assistant, non di questa integrazione.

## 1.0.51.8 — Risparmi col prefisso sbagliato, stagione vera, mappa WebGL

Cinque correzioni, tutte di pannello (nessuna entità rinominata, nessuna migrazione):

- **Risparmi vuoti o con un numero sbagliato.** Il pannello costruiva l'id dei sensori
  dal nome scritto nella card **senza controllare che l'entità fosse viva**: con una
  famiglia omonima rimasta lì (entry rimossa o rinominata) i sensori `risparmio_*` non
  venivano trovati, la card *Risparmio netto* mostrava il ripiego client
  (spesa teorica − costo ricariche: 495 € invece dei 4,60 € reali) e la pagina
  *Risparmi* restava a "—" col messaggio "Attiva il confronto con l'auto termica".
  Ora `_eid()` accetta l'id col nome della card **solo se vivo**, altrimenti passa
  alla famiglia reale eletta da `_pfx()`; `_sensorByPrefix()` preferisce l'omonimo
  vivo; `_rispNum()` ripiega sull'attributo omonimo
  (`totale`/`mese`/`anno`/`tagliandi`/`bollo`).
- **Numeri non arrotondati.** *Carburante evitato*, *+ Tagliandi* e *+ Bollo* (in
  Panoramica e in Manutenzione) non avevano `data-dec`: finivano nel ramo stringa e
  stampavano il float grezzo (`495,04600000000005`). Ora sono a 2 decimali.
- **"Consumi vs temperatura": periodi veri.** "Mese" erano *gli ultimi 31 giorni* e
  "Stagione" *gli ultimi 90*: con 12 giorni di storico le voci Mese, Stagione e Tutto
  restituivano gli stessi punti, e solo "Settimana" cambiava qualcosa. Ora
  *Settimana* = ultimi 7 giorni, *Mese* = mese di calendario, *Stagione* = stagione
  astronomica in corso (21/03, 21/06, 23/09, 21/12), *Tutto* = tutto; i punti senza
  data restano fuori dalle finestre finite.
- **Mappa: contesti WebGL a ripetizione.** La card mappa nativa (WebGL) veniva
  ricreata a **ogni** cambio di posizione GPS e, con la pagina nascosta, la funzione
  riprovava ogni 200 ms **all'infinito**: da lì i `WebGL context was lost` e le
  `Subscription not found` in console. Ora la card si crea solo quando la pagina è
  visibile (la ridisegna `_goto`), si ricentra al massimo una volta ogni 5 minuti e
  il retry infinito non esiste più.
- **README**: badge del canale Telegram ufficiale
  ([t.me/redrex_domotica](https://t.me/redrex_domotica)) nelle tre sezioni (IT/EN/FR).

Pannello allineato a **1.0.51.8** (`VERSION`, `manifest.json`, `REC_VER`, `CARD_VER`,
`preview/index.html`).

## 1.0.51.6 — Risparmio calcolato sui km tuoi, wallbox in Wh

Due correzioni:

- **Il costo termico usava l'odometro intero.** Su un'auto comprata usata (10.000 km
  già percorsi) il confronto veniva fatto su 12.000 km invece che sui 2.000 tuoi, e
  il risparmio risultava gonfiato. Ora la base è l'odometro **all'attivazione**
  (`install.odometer`: *Chilometri all'attivazione* in Configura, oppure catturato al
  primo avvio) → `km_tot = odometer − base`. Le etichette del pannello passano da
  "Km percorsi / km totali (odometro)" a "Km miei (dall'attivazione)", e i blocchi
  "Da sempre" diventano "Totale".
- **Wallbox che espone i contatori in Wh.** Sessione ed energia totale venivano lette
  come se fossero kWh: con un sensore in Wh i valori risultavano 1000× e i delta dei
  contatori inquinavano kWh e costi di ricarica. Ora il coordinatore usa `_num_kwh()`,
  che guarda `unit_of_measurement` e divide per 1000 se è "Wh"; il pannello fa lo
  stesso con `_kwhE()` per le tile *Sessione* ed *Energia totale*.

## 1.0.51.5 — Filtro ricariche che non filtrava

Un difetto:

- **Filtro ricariche che "non filtrava".** I select Tipo/Periodo/Mese/Anno **non
  entravano nella firma dell'early-exit** del coordinatore: `async_select_option()`
  chiedeva il refresh, ma `_async_update_data` usciva subito restituendo `self.data`
  e `charges_filtered` restava quello del filtro precedente — mese "Ottobre" e la
  tabella mostrava ancora Settembre. Ora `_curr_inputs` include `_filtri_sig()`.
  Verificato sul campo: su una installazione con `periodo=Tutto` + `mese=Agosto`
  uscivano **tutte** le 7 ricariche di Settembre, segno che il filtro non veniva mai
  applicato dopo il cambio del select.

## 1.0.51.4 — Risparmi a "-" con un carburante diverso dal diesel

Un difetto, segnalato da chi ha installato l'integrazione su un'altra auto:

- **Risparmi a "-" per chi non ha il diesel.** Il pannello puntava a entità fisse
  `..._risparmio_totale_vs_diesel` / `..._risp_mese_vs_diesel` / `..._bollo_vs_diesel`,
  ma i sensori si chiamano `Risparmio Totale vs <nome carburante>`: con "Benzina",
  "Gasolio" o un nome libero la stringa non combaciava e le tile mostravano "-" (le
  viste Risparmi usavano già la ricerca per prefisso, le tile no). Ora c'è un helper
  `_rispNum()` che cerca il sensore per prefisso, e `_sensorByPrefix` usa il prefisso
  reale delle entità (serve anche se l'entry è stata rinominata). Guardie aggiornate.

## 1.0.51.3 — Manutenzione invisibile, storico ricariche vuoto, bollo/tagliandi senza anni

Sei difetti: quattro sulla card Manutenzione, due su pannello (viaggi/ricariche):

- **"Intervento registrato" ma la riga non compariva.** `persist(force=True)` non
  invalidava l'early-exit: `_curr_inputs` guarda solo odometro/SoC/stato, quindi con
  l'auto ferma nulla cambiava e il record restava fuori da `maintenance["items"]`.
  Ora `persist(force)` azzera `_last_inputs` e i servizi manutenzione/scadenze
  chiedono `async_request_refresh()` → la riga appare subito, non fra 2 minuti
  (eco-poll minimo 120 s con la macchina ferma).
- **Bollo termico contato per un solo anno** (`bollo_termica = bollo_termico` = 350).
  Con acquisto 03/2023 servono 1050. Ora `anni dall'acquisto × costo annuo`, sia per
  la termica sia per l'EV.
- **Tagliandi termici calcolati sui km** (`km/15000 × 450` = 1800 con 70592 km).
  Con costo impostato a 450 € e auto di 3 anni l'atteso è 1350. Ora
  `anni × costo annuo`, con fallback al vecchio calcolo km-based se manca la data
  di acquisto. Resta invariato `teo_tagliandi` della card Manutenzione, che è la
  scadenza per intervento sull'intervallo km.
- **Etichetta "Costo tagliando termico (€)"** → **"Costo tagliando termico (€/anno)"**
  in Configura (it/en/fr + strings), con unità del selettore allineata a `€/anno`
  come già accade per il bollo.
- **Storico ricariche vuoto, sia per il mese corrente sia per il precedente.** I due
  filtri erano combinati con AND: `filtro_mese` = "Ottobre" **e** `filtro_periodo` =
  "Mese" (dal 01/10). Un mese diverso da quello in corso restava quindi **sempre**
  vuoto, e a inizio mese restava vuoto anche il mese corrente. Ora il mese scelto
  **sostituisce** la finestra del periodo, e `filtro_mese` parte da "Tutti": sono i
  pulsanti Settimana/Mese/Anno/Tutto a decidere (a inizio mese il risultato è lo
  stesso di prima).
- **Albero viaggi lunghissimo.** Il **mese precedente** ora resta chiuso di default;
  un'apertura manuale viene ricordata come prima, il resto resta aperto.

## 1.0.51.2 — Carica programmata: avviava due volte, non fermava mai, date rotte

Tre difetti trovati sulla carica notturna reale (23:05 → **100% alle 06:13**,
nessuno stop né alle 80% né alle 07:00):

- **Il fermo non partiva MAI.** Il gate era
  `if not (self.charge_sched_enabled and self._switch_on("charge_sched")): return`
  ma **`CONF_CHARGE_SCHED_ENABLED` non compare in nessuno schema del config
  flow** (solo import) → restava sempre `False` → il blocco era irraggiungibile
  anche con lo switch acceso. Ora il gate è **solo** sullo switch
  *Carica Programmata*; l'opzione morta è stata rimossa. Guardia `[63]`.
- **Avvio unico: solo l'automazione della vista Automazioni.** Il coordinatore
  premeva *Avvia* anche lui (in `orario` e in `percentuale`), così la carica
  partiva **due volte**: automazione alle 23:05 + poll nello stesso istante.
  Ora `_handle_charge_events` **ferma e basta** — `_wb_charge(True)` non esiste
  più, via anche `_sched_done_key` e `avvio_soc`. Di conseguenza il numero
  *Carica avvio sotto* non ha più effetto: è l'automazione a decidere quando
  parte. Guardia `[64]`.
- **Stop con catena di fallback.** `wb_stop_switch` → `charge_target_number`
  (porta il target al SoC attuale) → in ultimo il button di avvio: prima, senza
  stop mappato, si ripremeva l'avvio che non ferma nulla.
- **`Could not parse date at 'advanced.tagliando_data'`.** `_sugg_date`
  passava al `DateSelector` qualsiasi stringa non vuota: un valore salvato in
  un altro formato (campo testo nelle vecchie versioni) faceva fallire la
  validazione e il modulo **Configura non si apriva**. Ora `_norm_date()`
  riporta a `YYYY-MM-DD` i sei campi data (acquisto, assicurazione, tagliando,
  bollo, revisione, assicurazione2), normalizza `15/03/2027` e `2027-3-5`,
  azzera il resto con un warning in log — e lofa **anche su `base`**, sennò il
  valore vecchio restava in `entry.options` e il problema tornava. Guardia `[65]`.

## 1.0.51.1 — Shutdown: contatori, install e schedule non spariscono più

**Bug radice** trovato a audit su HA reale. `_async_save_on_stop` salvava il
file **appiattito** (`counters | {trips, …}` al top-level), mentre `async_load`
legge `raw["counters"]`, `raw["install"]`, `raw["schedule"]`: ogni shutdown
pulito lasciava un file senza quelle chiavi e al riavvio **tutti i contatori
tornavano a 0**, sparivano *Chilometri all'attivazione* e la programmazione di
ricarica.

- **Salvataggio allo shutdown con la stessa forma di `save()`** —
  `MateStore._payload()` + `save_now()`: `counters`, `install` e `schedule`
  restano annidati. Guardia `[61]`.
- **km/kWh dei periodi lunghi non scendono più sotto i viaggi.** Misurato:
  `km_settimanali/mensili/annuali = 0` e
  `energia_batteria_settimanale/mensile/annuale = 0`, mentre l'archivio viaggi
  diceva 102 / 627 / 627 km e 11,28 / 91,37 / 91,37 kWh. Solo i valori *giorno*
  sembravano OK perché lì esisteva già un fallback. Ora `_km_shown()` e
  `_kwh_shown()` prendono il **maggiore** fra meter e somma viaggi — la stessa
  "fonte di verità" già usata per costi ed energia wallbox. Esteso a risparmio
  mese/anno, CO₂, `km_anno`, report generale e `today_rec`.
- **Archivio mensile protetto.** `arch_mese[mese corrente]` veniva congelato col
  valore del meter: con il meter a 0 anche lo storico anni perdeva il mese.
- **kWh disponibili con SOH.** `battery_kwh` usava la capacità **nominale**
  (60 kWh → 21,0) mentre `kwh_per_1_batteria` usava quella **effettiva**
  (56,4 → 0,564): due entità che si contraddicevano. Guardia `[62]`.

## 1.0.51 — Rimosso "Best efficienza" (valore sballato)

Il tile prendeva il **minimo** `kwh/100km` su **tutti** i viaggi, senza filtro: un
tratto da 1-2 km o con delta batteria rumoroso batteva il record e dava
**4 kWh/100km**, impossibile per un'EV (12-20 reali).

- **Tile "Best efficienza" rimosso** dalla pagina Statistiche (era sballato per
  tutti, non solo per chi configura ora).
- Il valore resta negli attributi ma ora è **calcolato su viaggi ≥ 3 km** (stessa
  soglia del grafico *Consumi vs temperatura*) con soglia massima 40 kWh/100km.
- **"Chilometri all'attivazione" non si salvava.** `async_create_entry(data=...)`
  nello options flow **sostituisce** `entry.options`: se il form non riusava un
  campo (sezione *Auto* collapsed) la chiave spariva e al riaprire tornava a 0.
  Ora i valori già salvati vengono **preservati** (`setdefault`).
- **Risparmio falsato dalle gomme.** `tag_ev` sommava **tutti** i costi in
  *Interventi registrati*, quindi 850 € di gomme finivano nella colonna EV e
  venivano addebitati alla ricarica. Le gomme (e riparazioni/altro) le avresti
  fatte **anche con la termica**: ora nel confronto contano **solo gli
  interventi con tipo `Tagliando`**. Gli altri restano nella tabella ma fuori
  dal risparmio.
- **Riavvio di HA azzerava i contatori giornalieri.** Con l'auto ferma nessun
  input cambia, quindi l'early-exit del polling tornava indietro **senza**
  chiamare `persist()`: il file restava fermo all'ultimo salvataggio e al
  riavvio venivano ripristinati valori vecchi (% scaricata 14  11, persa da
  fermo 14  0). Ora l'early-exit persiste, l'unload dell'entry persiste (un
  reload/aggiornamento non passa per `EVENT_HOMEASSISTANT_STOP`) e il
  salvataggio allo shutdown non viene piu' silenziato da `except: pass`.

---

## 1.0.50 — Opzioni lette in tempo reale + Chilometri all'attivazione

- **Tagliandi: la colonna "termica" era troppo bassa.** Era il costo di **un**
  intervento (450) invece del **totale stimato** (`km_totali / intervallo × costo`).
  Con 45.000 km e 15.000 km d'intervallo → 3 interventi → 1.350. Il costo per
  intervento resta nella card *Manutenzione* (`teo_tagliandi`).
- **Viaggio fantasma 00:01–08:05** (0 km, 49% → 47%, Casa → Casa): creato dal fix
  precedente che salvava anche i viaggi con km=0 e solo ≥1% di batteria (standby).
  Ora salva solo se c'è l'**odometro** (km ≥ 0,5) oppure una **guida plausibile**
  senza odometro (≥5% di batteria in max 4 h). Standby = scartato.
- **Temperatura wallbox 0,0 °C**: il fallback cercava solo entità con *wallbox* e
  *temperature* nello stesso id. Nuovo campo **"Sensore temperatura wallbox"**
  nella sezione Wallbox → passa alla card come override `wallbox_temperature`.
- **`install_odo` (e ogni altra opzione) "non si salvava".** `self.opts` era copiata
  **una sola volta** in `__init__`: un valore impostato in *Configura* restava
  nell'entry ma non veniva piu' letto fino al reload dell'integrazione. Ora
  `self.opts` e' una **proprieta'** che legge `entry.data` + `entry.options` a
  ogni accesso → il valore ha effetto subito.
- **Bollo/tagliando senza calcoli.** Confermato: il prezzo inserito e' quello che
  deve apparire (236 = 236). Tolto il proporzionamento `anni = km/15000` che
  riscriveva il bollo a 211 e il tagliando a un multiplo dei km.
- **Ortografia**: **"Chilometri all'attivazione"** (it + strings; EN/FR con i
  loro termini: *Kilometres at activation*, *Kilométrage à l'activation*).
- **% di utilizzo a 2% SENZA ricarica intermedia**: la baseline
  `soc_start_oggi` e' il massimo SoC osservato **del record di oggi**, che si
  ricostruisce da zero se il record viene perso (es. riavvio): la partenza reale
  a 72% non era piu' in memoria e restava solo il valore finale (51%). Il
  consumo ora e' il **massimo** tra delta netto, `DeltaMeter("down")` e la
  percorrenza di oggi → torna il 21% reale. *(Il contatore di oggi si azzera
  comunque a mezzanotte, quindi da domani segna bene anche senza fix.)*

---

## 1.0.49 — Il viaggio non si chiudeva (due cause, entrambe risolte)

**Causa 1 — riavvio di HA.** `TripEngine.should_close()` confrontava
`time.monotonic()` con `mono_last_change`, che `restore()` riprende dallo store.
Dopo un riavvio `monotonic()` riparte da un **altro** valore (o `mono_last_change`
era un timestamp wall, se il record era di vecchio formato) → l'elapsed risultava
**negativo** → `elapsed >= timeout` mai vero → il viaggio restava aperto per sempre.
Fix: se `elapsed_min < 0` o `> 24h` (fuori scala) → ripiego sull'orologio di parete
(`time.time() - ts_last_change`).

**Causa 2 — GPS fluttuante in casa.** Il timer di chiusura viene rinfrescato da
`moved_gps` (soglia `0.0005°` ≈ 55 m), che serve a non chiudere il viaggio durante
la guida (il cloud Renault aggiorna l'odometro solo a motore spento). In casa il
GPS fluttua oltre quella soglia → `mono_last_change` si aggiornava a ogni poll →
il timeout non scadeva mai.
Fix: **chiusura per zona di partenza** — se l'auto torna nella zona da cui è
partita (≥ 5 min di viaggio) il viaggio si chiude subito.

Per chiudere subito il viaggio aperto: bottone **"Chiudi viaggio ora"** nella
pagina Viaggi del pannello.

### Fix km/kWh del viaggio (stessa release)

**Causa 3 — il viaggio veniva scartato.** `close()` rifiutava il record se
`km < 0.5` **in OR** con la durata: il cloud Renault aggiorna l'odometro solo a
motore spento, quindi i viaggi chiudevano con `km = 0` e sparivano del tutto —
niente km, niente kWh. E `self.active = False` veniva impostato **prima** dello
scarto, così il poll dopo riapriva un viaggio nuovo col seed corrente:
da qui il **9%** in dashboard (60 → 51) invece del **21%** reale (72 → 51).

- lo scarto ora è in **AND**: il viaggio conta se c'è km, **oppure** consumo di
  batteria (≥ 1%), **oppure** durata minima
- il viaggio resta **aperto** se l'odometro non si è ancora aggiornato ma c'è
  consumo: chiudere subito darebbe km = 0 e kWh = 0 (limite 6 h)
- riferimento confermato: **km = delta odometro**, **kWh = delta batteria × capacità**

---

## 1.0.49 — Fix A→E (naming, date, decimali, device Renault)

- **A — naming unificato.** `sensor.py` / `button.py` / `binary_sensor.py` usavano il
  default `"Auto"`, gli altri `"Renault"`: con `name` e `title` vuoti le entità si
  sparpagliavano su prefissi diversi. Ora tutte e 9 le piattaforme + `config_flow`
  usano lo stesso default (`"Renault"`).
- **B — `_entry_name()` non ritorna più `""`**: unique_id vuoto per più entry.
- **C — `_car()` multi-prefisso.** Prima provava solo `slugify(car)`, quindi i
  fallback puntavano a `sensor.renault_*` inesistenti. Ora prova `car`, poi
  `name`, poi la prima entità di quel dominio che **non** è dell'integrazione
  (device Renault ufficiale, es. `sensor.gy966mh_battery`).
- **D — virgola it-IT.** `_txt()` lasciava `String(v)` → `34.97` col punto.
  Decimali con la virgola, interi senza separatore migliaia (l'odometro non
  deve diventare `34.567`).
- **E — campi data come `DateSelector`.** `CONF_ASSICURAZIONE_DATA`,
  `CONF_TAGLIANDO_DATA`, `CONF_SCAD_BOLLO`, `CONF_SCAD_REVISIONE`,
  `CONF_SCAD_ASSICURAZIONE` erano `TextSelector` (incoerente con
  `CONF_PURCHASE_DATE`); ora `DateSelector` con `_sugg_date`.
- **F — wallbox: avvio/stop obbligatori.** In Pro/Enterprise sono ora `Required`
  insieme a potenza e stato: senza i comandi la pagina Wallbox non può avviare
  né fermare la ricarica. (La sezione resta assente in Base.)

---

## 1.0.49 — Valori configurati, consumo giornaliero, install_odo

- **Bollo 236 € → 211 in dashboard.** `anni = km_tot/15000` proporzionava il bollo
  ai km percorsi: il valore inserito non compariva mai. Ora il box di confronto
  mostra il **valore configurato** (bollo annuo, tagliando per intervento);
  il proporzionamento resta solo dove serve (stima anni di possesso).
- **Stessa cosa per il tagliando**: `tag_termica = tagliandi_termici × costo` →
  ora `costo per intervento`.
- **% di utilizzo scesa a 2%.** Il consumo giornaliero usava solo il delta netto
  (`SoC inizio giornata → attuale`): ricaricando in mezzo il valore crollava
  (72 → 51 → 85 ⇒ 72-85 < 0 ⇒ 0-2%). Ora è il **massimo** tra delta netto,
  `DeltaMeter("down")` e la % della percorrenza di oggi. **Da domani segna bene**
  anche senza questo fix (il contatore riparte a mezzanotte), ma con la ricarica
  intermedia restava sbagliato.
- **`install_odo` non si salvava** perché stava in *Prezzi energia* (sezione
  `collapsed`, facile da non vedere). Ora è nel menu **Auto**, etichetta
  **"Kilometri all'attivazione"** (`strings.json` + it/en/fr).

---

## 1.0.48 — slugify allineato a HA · audit naming

`dashboard.py` aveva uno `slugify` locale che **cancellava** la punteggiatura
invece di convertirla in `_`: `Clio E-Tech` → `clio_etech` mentre HA genera
`clio_e_tech` per gli `entity_id`. Consequenza: il campo `car:` della card non
trovava i fallback del device Renault, e l'`url_path` della dashboard non
combaciava con quello che ci si aspetta.

- `dashboard.py` → delega a `homeassistant.util.slugify`
- guardia `[48]` + verifica dei 4 default del nome ancora presenti

### Audit naming (aperto)
Restano **4 risoluzioni diverse del nome** quando `name` e `title` sono vuoti:
`sensor/button/binary_sensor` → `"Auto"` · `climate/number/select/switch/time/device_tracker`
→ `"Renault"` · `dashboard.entry_name()` → `"Renault"` · `config_flow._entry_name()` → `""`.
Con `name` obbligatorio nel wizard non scattano, ma vanno allineate: è il prossimo intervento.

---

## 1.0.47 — Tagliando/bollo che non si mantengono · media consumi che crolla

### I valori inseriti in Configura venivano buttati
Al salvataggio dello wizard, i campi di manutenzione venivano rimossi con
`user_input.pop(...)` **incondizionato** quando la feature era spenta. Compilavi
tagliando/bollo/scadenze, salvavi, e al prossimo save ritrovavi i default:
"non mantiene i valori".

- `_pop_vuoti()` rimuove solo ciò che è **davvero vuoto** (`None` o `""`), mai
  quello che l'utente ha scritto
- copy-paste bug: `notify_service` / `notify_days` venivano rimossi insieme ai campi
  della manutenzione (non dipendono da quella) — ora non vengono più toccati
- `tagliando_data`, `assicurazione_data`, `scad_bollo`, `scad_revisione`,
  `scad_assicurazione` sopravvivono al save

### Media consumi a 7 giorni che crolla
`eff_kwh_100 = 100 × kWh_disponibili / autonomia`. Quando i dati non bastano
(auto ferma, autonomia non aggiornata, polling che fallisce) il sensore **andava
a 0**, e con `group_by: avg` su `1day` la media di quei giorni si azzava.

- l'ultima efficienza valida resta memorizzata (`_prev_eff_*`) e viene riusata
  quando i dati mancano
- lo **schema apexcharts che già usi va bene com'è**, non va cambiato

---

## 1.0.46 — Il prefisso reale scarta le famiglie di entità morte

Raffinamento di 1.0.45: quando nel registro coesistono più famiglie di prefissi
(es. i `sensor.renault_*` rimasti orfani da un'entry cancellata, o una entry
rinominata le cui piattaforme non sono state ricaricate), `_pfx()` ora **sceglie la
famiglia con le entità vive** invece di dichiarare ambiguo tutto.

- entità `unavailable`/`unknown` non contano → se una famiglia è morta e l'altra no,
  vince quella viva
- **a parità nessun prefisso**: con 2 entry attive non si indovina, il pannello resta
  com'è e serve configurare il nome giusto

---

## 1.0.45 — Il pannello trovava i sensori solo col nome scritto nella card

La card dice `name: Renault`, ma le entità dell'integrazione si chiamano
`sensor.renault_scenic_*`. Tutti i `_sid()` costruivano l'id **solo** da
`_slug(name)` → `sensor.renault_*` → inesistente → mezza pagina a `-`
(foto 1: 325 km e 13683 km grazie agli override, ma *kWh a bordo*,
*consumata oggi*, *km/kWh*, *kWh/100km* tutti vuoti).
Scrivendo `renault_scenic` al posto di `Renault` tornava tutto (foto 2).

- `_pfx()` scopre il **prefisso reale** dal registro (`*_tagliandi` è l'ancoraggio:
  esiste sempre) e lo riusa in tutti i domini
- `_eid(dom, rest)`: prova col nome della card, se quell'id **non esiste** usa il
  prefisso reale — quindi la card torna corretta anche dopo un rinominamento
- **con più entry i candidati sono ambigui → nessun prefisso**: niente scelte a caso
- valido per `sensor`/`number`/`binary_sensor`/`switch`/`time`/`select`

**Nota:** se nel tuo HA ci sono **due entry** (es. una "Renault" e una
"Renault Scenic"), i sensori di quella vecchia restano vivi e il prefisso diventa
 ambiguo: in quel caso il fallback non scatta e la causa va risolta cancellando
l'entry obsoleta.

---

## 1.0.44 — Riassunto giornaliero: prefisso entità sbagliato nelle automazioni

Il riassunto delle 21:30 è un'automazione con **condizione**
`sensor.<prefisso>_km_giornalieri > 0.5`. Il prefisso veniva calcolato con

```python
slugify(str(self.opts.get("name", "Renault")))
```

mentre i sensori li crea `sensor.py` con `entry.data.get("name") or entry.title`.
Se la chiave `name` manca, è vuota o il default scatta, la condizione punta a un
`sensor.…` **inesistente** → `numeric_state` mai soddisfatto → **notifica mai inviata**.

Stessa radice del bug 1.0.39 (pannello vuoto con `car: renault`): il fix di allora
aveva coperto `dashboard.py` e `__init__.py`, ma non le **4 occorrenze** in
`coordinator.py` (`service_create_automations`, `_automations_apply`,
`service_set_schedule`, `async_sync_schedule_from_automation`).

- `coordinator.py` → tutte e 4 ora usano `slugify(entry_name(self.entry))`
- guardia `[41]` estesa a `coordinator.py`

---

## 1.0.43 — "Ultima ricarica" mostrava 0 € di costo

La riga **Costo · Eff.** della card *Ultima ricarica* leggeva
`sensor.…_costo_ricarica_corrente_stimato`, che vale
`needed_kwh × prezzo casa`. Appena la carica arriva al target
(`needed_pct <= 0`) il necessario è 0 → **il costo spariva e diventava 0 €**,
mentre kWh, % e potenza media continuavano a mostrare la carica appena chiusa.

Ora la card legge l'attributo `costo` del record **ultima_ricarica** (quello vero,
dai `charges`), con in coda il vecchio stimato solo se il record manca.
`data-dec="2"` → virgola italiana. Lo stimato resta dov'è servito: pagina *Ricarica*.

---

## 1.0.42 — automation.off inesistente · baseline installazione configurabile

### `set_auto_state` chiamava un servizio che non esiste
Spegnere "Aggiorna posizione" da `renault_ev_center.set_auto_state` falliva con
*"La servizia automation.off non è stata trovata"*: `service_set_auto_state` passava
lo **stato** (`on`/`off`) come nome del servizio, ma in Home Assistant si chiamano
`automation.turn_on` / `automation.turn_off`. Stesso errore in `async_restore_auto_states`?
No — quella era già corretta, l'errore era solo nel servizio.

### Configura → Prezzi energia → "Odometro all'installazione"
Il confronto **Da installazione** prendeva la baseline dal primo ciclo in cui
l'odometro leggeva > 0, senza possibilità di correggerla: se la prima lettura arrivava
dal cloud Renault in ritardo (0 o un valore sbagliato) la baseline restava sbagliata
per sempre, e un'auto **comprata usata** non poteva dichiarare da quanti km far partire
il confronto.

- `const.py` → `CONF_INSTALL_ODO`
- `config_flow.py` → campo numerico in **Prezzi energia** (`0` = come prima, automatico)
- `coordinator.py` → se valorizzato **prevale** sulla cattura automatica
- label in `strings.json` + `translations/{it,en,fr}.json`

Risponde: **sì, serve solo ai Risparmi** — `install.odometer` alimenta esclusivamente
il box "Da installazione" (e l'avviso "questo valore è gonfiato"). Non tocca efficienza,
km giornalieri, trip o stime di fine carica.

---

## 1.0.41 — Stop carica mappata · SOH ufficiale · override con fallback · dashboard orfane

### Stop carica: l'entità mappata veniva ignorata
`button.*` in Home Assistant hanno **sempre stato `unknown`**, e `_st()` scarta gli
stati `unknown`/`unavailable`. Un tasto avvio/stop **correttamente mappato** nello
wizard veniva quindi saltato e il pannello rispondeva "non mappato".

- `_cmdEnt(...cands)`: nuovo lookup dei **comandi** che ignora lo stato (i KPI invece
  restano su `_st()`), usato per `wb_start`, `wb_stop`, `charge` e `charge_stop`.

### Override: priorità ma senza cortocircuito
Da 1.0.39 le entità scelte nello wizard avevano priorità **ma sostituivano del tutto**
i fallback: se l'entità mappata spariva o veniva rinominata, il valore diventava `—`
anche se gli altri candidati c'erano ("aggiunto l'odometro, persi batteria e autonomia").
Ora l'override è il **primo candidato di una lista**, non un blocco.

### Capacità stimata ignorava il SOH ufficiale
`cap_stim` usava solo `soh_stimato` (ricavato dalle cariche). Ora prende prima il
**SOH ufficiale della concessionaria**, come già faceva `_eff_capacity()`.

### Prezzo medio €/kWh
Mostrato a **2 decimali** e **arrotondato per eccesso** (`Math.ceil`), con la virgola
decimale italiana.

### Dashboard orfana dopo il cambio nome
Rinominare l'entry cambia lo `url_path` della dashboard laterale: la vecchia restava
in sidebar e apriva il pannello senza i sensori nuovi. `dashboard.py` →
`_purge_orphans()` la rimuove (solo con una sola entry, per non farsi guerre tra
installazioni multiple).

### Wallbox: potenza e stato obbligatori
In **Pro/Enterprise** `CONF_WB_POWER` e `CONF_WB_STATE` sono ora `vol.Required`:
senza di loro la pagina Wallbox e il bilanciamento non hanno nulla da leggere.
Avvio/stop restano opzionali, non tutte le wallbox li espongono.

---

## 1.0.40 — Capacità dal modello · no entry duplicate · YAML legacy chiusi

### Capacità batteria dal modello scelto
`DEFAULT_CAPACITY = 60` veniva usata per **tutte** le auto. Ma **Renault 5 e Renault 4**
(nonché Zoe, Twingo E-Tech, Alpine A290) **non esistono in una variante da 60 kWh**:
sbagliava `kWh a bordo`, `kWh per 1%` e la **variante WLTP** scelta dal confronto.

- `const.py` → `MODEL_CAPACITY` (R5/R4/Zoe/A290 **52**, Twingo **27,5**, Megane/Scenic **60**)
- `config_flow.py` → `_capacity_for_model()`: se la capacità è ancora il default 60 e il
  modello ha una capacità nota, la usa. Chi la ha impostata a mano resta invariato.
- Lo schema la precompila già dal modello nelle Opzioni.

### Niente più entry doppia (entità con suffisso `_2`)
Il `unique_id` usava `.lower()` grezzo mentre l'`entity_id` usa `slugify()`: nomi che
differiscono per maiuscole/spazi/punteggiatura (`Renault ` vs `Renault`) passavano il
controllo, producevano **due entry** e gli `entity_id` venivano generati **uguali** →
seconda serie con `_2`, e la dashboard punta alla serie sbagliata.

Ora: `unique_id` costruito sullo **stesso slug** + pre-check su tutte le entry esistenti
(`already_configured`) confrontando il prefisso effettivo.

### Percorso YAML legacy chiuso
`dashboards/*.yaml` contiene **182 riferimenti hardcoded a `sensor.renault_`**: con un auto
diversa da "Renault" si rompe tutto (vedi caso reale: `sensor.renault_scenic_*` vs `renault_`).

Le 3 guide (IT/EN/FR) **non invitano più** a importarli: indicano il servizio
`renault_ev_center.create_dashboard`, che ricostruisce il pannello col prefisso giusto,
e segnalano i file come **legacy**.

### Controlli
- `check_status.py` **[42]**: `MODEL_CAPACITY` per modello, `_capacity_for_model()` chiamato
  in wizard **e** options, `unique_id` su slug, rifiuto entry duplicate, 3 doc senza invito
  all'import + con `create_dashboard` e avviso legacy → **127 controlli**.

## 1.0.39 — Dashboard e entità finalmente con lo stesso nome

### Bug: pannello vuoto con sensori popolati
Un utente aveva **~100 entità tutte funzionanti** e la **Panoramica completamente vuota**
(compresi i tagliandi inseriti a mano). Causa: **due fallback diversi per lo stesso campo**.

```python
# sensor.py (+ altre 8 piattaforme) → entità
name = str(entry.data.get("name") or entry.title or "Auto")   # → "Renault Scenic"

# __init__.py → dashboard
str(opts.get(CONF_NAME, "Renault"))                            # → "Renault"
```

Quando `entry.data` **non contiene la chiave `name`**, le entità nascono come
`sensor.renault_scenic_*` mentre la card riceve `name: Renault` e cerca
`sensor.renault_*` → **zero match, tutto `—`**.

- **`dashboard.py` → `entry_name(entry)`**: unico punto che risolve il nome
  (`entry.data` → `entry.title` → default), **stessa espressione delle piattaforme**.
- **`__init__.py`**: le 3 chiamate (`setup` / `create_dashboard` / `remove_entry`)
  usano `entry_name()`; rimosso `opts.get(CONF_NAME, "Renault")`.

### Bug: batteria/range/odometro sempre vuoti con device Renault diverso
Il wizard raccoglie `battery_level_entity`, `range_entity`, `odometer_entity`,
`charging_entity`… ma **`dashboard.py` non li inoltrava mai in `overrides`**, mentre
il pannello li legge (`_ov("battery"|"range"|"odometer"|"charging")`).

Risultato: cadeva sui fallback `_car()` che presumono `sensor.<nome_entry>_battery_level`,
ma il device dell'integrazione Renault ufficiale può chiamarsi diversamente
(es. **`gy966mh`** vs entry `Renault`) → batteria/range/odometro vuoti.

Ora le 4 entità scelte in wizard arrivano in `overrides` e il pannello le usa **prima** dei fallback.

### Fix collaterale
`async_remove_entry`: la riga `await async_remove_dashboard(...)` era stata
commentata da un edit precedente → la dashboard non veniva più rimossa
all'eliminazione dell'integrazione. Ripristinata.

### Controlli
- `check_status.py` **[41]**: `entry_name()` unico, nessun `opts.get(CONF_NAME)`
  in `__init__.py`, testa `data → title` nelle 9 piattaforme, 4 override forwardati
  → **126 controlli**.

## 1.0.38 — README trilingue completo + riga Extra a 3 card

### Pagina Extra
- **Vampire drain**, **Costo ricarica · mese** e **Prezzo medio €/kWh** tornano **tre card
  separate su un'unica riga** (`.g3`): prima il costo e il prezzo erano fusi in un box.
- Layout: `Top & Stop` (con dentro il range) / `Consumi vs temperatura` / `Consumi per
  fascia` / `Trend mensile` / `Efficienza per zona` / **riga g3: drain · costo · prezzo** /
  `Risparmio vs termica` / `Orario di partenza`.

### README trilingue
- **Sezione inglese riscritta per intero**: prima erano ~60 righe e rimandava "vedi la
  sezione italiana"; ora copre **tutto** l'italiano — Requisiti (+ i 2 avvisi ⚠️ zona Casa
  e "servono km"), Installazione (con avviso doppio riavvio), Configurazione 4 schermate
  con le 3 tabelle, **Cosa crea** (90+ entità), **Dashboard incluse** (11 viste), **Servizi**
  (tutti gli 8), **FAQ** (tutte le 8) e Crediti.
- **Sezione francese completata**: aggiunti i **2 avvisi ⚠️**, l'**avviso doppio riavvio**,
  le voci mancanti di "C'est quoi" (lista ricariche, vista mobile, viaggi verificati,
  pagina Extra, cronologia posizione), **Ce que ça crée**, **Tableaux de bord inclus**,
  **4 servizi** mancanti (`create_dashboard`, `create_automations`, `add_maintenance`,
  `renew_insurance`, `set_scadenza`, `set_tagliando`) e **3 FAQ**.

### Controlli
- `check_status.py` **[40]** → **layout 3 card su riga g3** + **parità EN/FR del README**
  (controlla gli heading e le stringhe chiave di entrambe le sezioni) → **125 controlli**.

## 1.0.37 — Ricariche verificate + pagina Extra accorpata

### Ricariche: controllo spina e wallbox di un'altra auto
- **Bug**: `CONF_PLUG_ENTITY` veniva letto ma **mai usato** → nessuna verifica che la
  corrente della wallbox fosse della *nostra* Renault.
- Ora l'energia della wallbox è attribuita all'auto **solo con la spina collegata**:
  una wallbox condivisa che carica un'altra macchina **non viene più conteggiata**
  (né kWh né €). Vincolo applicato in **3 punti**: meter, accumulo costo, sessione.
- `plug_ok` è **peggiorativo**: se la spina si stacca a metà sessione, alla fine si
  scarta la misura wallbox e si ricade sul delta SoC.
- Entità spina non configurata → nessun vincolo (compatibilità con l'installazione
  di prima).

### Fix del "13 kWh → 4,67 kWh"
- **Causa**: `counter_start` preso all'avvio sessione HA + `_best_measured_delta`
  che scarta i delta negativi (reset contatore a metà sessione) → misura a 0 →
  fallback sul **delta SoC** (4,67 ≈ 8% × 58 kWh).
- Ora la sessione accumula il delta wallbox **passo-passo** (`wb_accum`, 0 < Δ ≤ 10 kWh
  per poll): immune a reset e ad avvii in ritardo. In finalize si prende
  `max(kwh_accum, wb_accum)`.

### Pagina Extra accorpata
- **Range reale vs dichiarato** è ora dentro il box **🏆 Top & Stop · mese**
  (eliminata la card autonoma).
- **Costo ricarica per mese** + **€/kWh per mese** → un solo box **💶 Costo ricarica ·
  mese** con i due grafici impilati (dicono pressoché la stessa cosa).

### Guida
- **README + guide installazione (IT/EN/FR)**: avviso **Fortemente consigliato** —
  definire in HA **almeno la zona Casa** (altrimenti le ricariche non si distinguono
  dalle pubbliche e i prezzi casa non si applicano) e nota che **alcuni valori si
  popolano solo guidando qualche decina di km**.

### Controlli
- `check_status.py` **[39]** spina/wallbox · **[40]** layout Extra + README → **125 controlli**.

## 1.0.36 — Range: WLTP casa madre + box affiancato

### Fix
- **Range reale vs dichiarato**: il "Dichiarato" usava `sensor.autonomia_della_batteria`
  (autonomia **residua** all'attuale SoC, es. 161 km al 40%) → appariva troppo basso.
  Ora usa il **WLTP ufficiale a 100% batteria** del modello selezionato in wizard.
- **Reale** ora usa la **media di tutti i viaggi** (`efficienza_media` di `stats_all`),
  non più il sensore live dell'ultimo tratto.

### Tabella WLTP (km a 100% batteria, varianti per capacità)
| Modello | WLTP km |
|---|---|
| Megane E-Tech | 40→310 · 60→**470** |
| New Megane E-Tech | 67→**501** |
| Scenic E-Tech | 60→400 · 87→**625** |
| Renault 5 | 40→300 · 52→**400** |
| Renault 4 | 40→322 · 52→**409** |
| Zoe | 41→300 · 52→**395** |
| Twingo E-Tech | 27,5→**263** |
| Alpine A290 | 52→**380** |

Sceglie la variante batteria più vicina alla capacità configurata. Modello `Custom`
→ fallback sul sensore di autonomia residua.

### Box affiancato
- **Sinistra** = *Reale · media viaggi* (con kWh/100km e capacità sotto).
- **Destra** = *Dichiarato · WLTP* (casa madre al 100%).

### Altre correzioni pagina Extra
- **Efficienza per zona**: media **pesata per km** (`sum(e×km)÷sum(km)`); prima era
  divisa per il numero di viaggi → valori gonfiati (309, 346, 408…). Nomi zona
  `home`/`not_home` normalizzati in **Casa**/**Fuori**.
- **Orario di partenza**: conteggi senza decimali (`dec: 0`).

### Controlli
- `check_status.py` **[38]** — guardia tabella WLTP, attributo `wltp_km`, media
  e ordine del box (sinistra reale, destra dichiarato) → **123 controlli**.

## 1.0.35 — Pagina Extra: 8 grafici

> Include anche **1.0.28 → 1.0.34** (mai pubblicate separatamente).

### Nuova funzione
- **Pagina Extra → 8 nuovi grafici** (SVG nativi, con tooltip):
  1. **📈 Trend mensile kWh/100km** — media per mese: migliora o peggiora?
  2. **📍 Efficienza per zona** — kWh/100km medi per zona d'arrivo (dove consumi di più)
  3. **🔋 Vampire drain (7 gg)** — % batteria persa da fermo, giorno per giorno
  4. **💶 Costo ricarica per mese** — € spesi mese per mese
  5. **€/kWh per mese** — prezzo medio di ogni kWh ricaricato
  6. **💰 Risparmio vs termica** — termica vs elettrica vs netto
  7. **🕐 Orario di partenza** — a che ora parti di più
  8. **🧭 Range reale vs dichiarato** — autonomia reale vs costruttore
- **📍 Cronologia posizione** (Panoramica): timeline dei cambi di zona (In casa / Lavoro / Non
  disponibile) con orario — stile cronologia Home Assistant ma dentro una card del pannello.
  Registrata dal coordinator e salvata nello store.
- Il **drain giornaliero** ora viene salvato nello storico (serve per il grafico 3).

### Correzioni
- **Pagina Extra → Consumi vs temperatura**: ora **2 grafici affiancati** (`grid g2`):
  1. **Scatter colorato** (freddo = blu, caldo = rosso) con tendenza e **tooltip** sui punti;
  2. **Barre per fascia** (4 fasce: **0–10 · 10–18 · 18–26 · ≥26 °C**) con **tooltip**.
  SVG ridotto (560×150, ~metà dell'altezza precedente) — come `preview/v3.html`.
  Selettore periodo (Settimana/Mese/Stagione/Tutto) applicato a **entrambi**.
  Niente più dipendenza da `apexcharts-card` per questi due grafici.
- **"Programma clima" sembrava attivo dopo l'update**: lo switch *Attivo* aveva `checked` fisso nel
  markup e, se lo scheduler non esisteva, non veniva sovrascritto → appariva sempre acceso. Ora lo
  switch viene **sempre** impostato dallo store (`false` se lo scheduler non c'è).

### Correzioni
- **Automazioni che si riattivano** (es. *Programma clima*) su F5 / riavvio / update: ora lo **store è la
  fonte di verità** — l'integrazione **impone** a ogni ciclo lo stato on/off scelto. Il toggle del
  pannello chiama il nuovo servizio `renault_ev_center.set_auto_state` (salva + applica), quindi la tua
  scelta **non viene più sovrascritta** da HA.

### Guida
- **README**: sezione **Anteprima** con gli screenshot reali (3 per rigo, cliccabili).

### Correzioni
- **Programma clima che si riattiva**: lo stato on/off delle automazioni viene ripristinato **solo
  dopo che sono caricate** (prima il ripristino poteva girare a vuoto e poi sovrascrivere con «on»).
- **Grafico «Consumi vs temperatura» — "Errore di configurazione"**: apexcharts-card accetta solo
  `line`/`area`/`column` in `series.type` (non `scatter`); per i punti si usa `chart_type: scatter`.
  Corretto (+ `entity` sulla serie *Tendenza*).
- **«Best efficienza» sempre 0,0**: leggeva `efficienza_best`/`best`/`record`, ma il sensore espone
  `migliore_efficienza`. Corretto.
- **Aggiorna posizione auto (forzato)**: nuovo tasto in *Panoramica* (sopra la mappa) + servizio
  `renault_ev_center.refresh_car` — chiede a HA di rileggere dal cloud Renault posizione, odometro,
  batteria, autonomia, spina e stato carica (il cloud a volte resta indietro).
  In più l'automazione **«Aggiorna posizione auto»** (ogni 30 min), **attivabile/disattivabile** dalla
  vista *Automazioni*.
- **Configurazione — errori di validazione risolti**: *Contatore di casa* aveva default `"6.0"` mentre le
  opzioni sono `"3" · "4.5" · "6" · "10"` (`value must be one of…`); *Data acquisto* passava un
  `suggested_value` vuoto al `DateSelector` (`Could not parse date`). Ora i default sono validi.
- **% batt./100 km coerente col kWh/100 km**: era il delta SoC ÷ km (gonfiato sui tragitti corti, es. 60%);
  ora è **consumo (kWh/100km) ÷ capacità effettiva** → es. ~29% con 16 kWh/100km.
- **Batteria solo senza sole** (switch in *Wallbox → Bilanciamento fotovoltaico*): con lo switch ON, di
  giorno l'auto va a **solare puro** e la **batteria di casa** entra nel surplus **solo quando la rete
  importa** (sera/notte) — così non scarichi la batteria quando c'è il sole.
- **Grafico Potenza wallbox a 48 h**.
- **Lista automazioni**: le automazioni legacy rimosse (rimaste `unavailable` nel registro) **non
  compaiono più** nel pannello.
- **Wallbox condivisa con altre auto**: la *Sessione corrente* mostra i valori **solo se QUESTA auto è
  collegata/in carica** (sensore spina o stato carica). Se la wallbox carica un'altra auto, i valori
  restano «—» e non inquinano i record dell'integrazione.

### Guida
- Nuova sezione **«Caricare l'auto dalla batteria di casa (di notte)»** con il bilanciamento.

## 1.0.27 — Pagina Wallbox + automazioni

> Include anche **1.0.26** (mai pubblicata separatamente).

### Correzioni
- **Conflitto `CSS.escape is not a function`** con altre card (es. *entity-progress-card*): il pannello
  dichiarava `const CSS` a livello globale, **ombreggiando `window.CSS`** per tutte le card. Rinominato
  in `REC_CSS`.
- **Wallbox**: riga unica **Stato wallbox · Sessione corrente · Stima ricarica** (3 colonne) con
  l'**immagine della wallbox** (`wallbox.png`) più grande dentro *Stato wallbox*.
- **Corrente di carica** inglobata nel box **Sessione corrente** (slider + Applica).
- **I 3 bilanciamenti** (*Bilanciamento casa · Sperimentazione GSE · Bilanciamento fotovoltaico*) su
  **un solo rigo** (griglia a 3 colonne).
- **Stato on/off delle automazioni persistente**: quelle spente (es. *Programma clima*) **restano
  spente** anche dopo update/riavvio (salvate nello store e riapplicate all'avvio).
- **Rimozione legacy robusta** (match su id **e** alias): «Promemoria collegamento» e «Batteria bassa
  fuori casa» vengono eliminate da `automations.yaml` all'avvio.

## 1.0.25.1 — Logo, consumi, programmazione e temperatura

> Include le patch **1.0.24.1 · 1.0.24.2 · 1.0.24.3 · 1.0.24.4 · 1.0.25** (mai pubblicate separatamente).

### Correzioni
- **Sidebar**: sostituita la 🚗 con il **logo Renault EV Center** (marchio a diamante con il giallo
  Renault), adattivo al tema (`currentColor`).
- **Consumi dal SoC reale**: «Consumata oggi %», «Batteria % per 100 km» e i kWh dei viaggi ora
  derivano dal **delta SoC della batteria** (il dato effettivo), con la **capacità effettiva**
  (nominale × SOH, es. 60 × 0,94 = 56,4 kWh → **1% = 0,564 kWh**). Il calcolo dai kWh dei viaggi era
  impreciso sui tragitti corti (media non significativa).
- **Ricariche a cavallo di mezzanotte**: attribuite al **giorno di fine** (es. 23:06→00:12 conta sul
  giorno dopo), così «Ricariche oggi» le include.
- **% caricata oggi**: usava un sensore inesistente → mostrava «—». Ora usa `batteria_caricata_oggi`.
- **SoC della programmazione ricarica**: il recupero dall'automazione ora legge anche il **SoC
  obiettivo** dall'azione (`number.set_value`), non solo l'orario → non torna più a 0.
- **Temperatura esterna**: se il sensore mappato manca o è `unknown`, ripiega sull'entità **weather**
  (`weather.forecast_casa`, attributo `temperature`) — meglio di niente. Il selettore in *Configura*
  ora accetta anche entità `weather`.

## 1.0.24.3 — Ritocchi

### Correzioni
- **Prezzo carburante con 2 decimali** (es. `2,00 €/l`): in *Risparmi* era mostrato con 3 decimali.
- **Tasto "Registra ricarica" più corto**: la classe `.btn` ha `flex:1` e lo allargava a tutta la riga;
  ora è `flex:0 0 auto` (larghezza del testo).
- **Mappa a 48 ore + zoom fisso sull'ultima posizione**: ripristinata la traccia `hours_to_show: 48`,
  centrata sull'auto (la card si ricrea quando l'auto si sposta).
- **Automazioni che si riaccendevano** (es. *Programma clima*): `automation.reload` riaccendeva **tutte**
  le automazioni, non solo quelle salvate. Ora lo stato on/off di **ogni** automazione è ripristinato
  dopo il reload → restano spente se le hai spente.
- **Rimossa l'automazione duplicata "Batteria bassa fuori casa"**: la notifica batteria bassa è **nativa**;
  all'avvio l'integrazione rimuove le automazioni legacy (e riscrive `automations.yaml` anche quando
  rimuove solo quelle).
- **Doppio interruttore "Avviso batteria bassa"** nella vista *Automazioni*: rimosso quello in alto
  (resta nel box dedicato).

## 1.0.24.2 — Configurazione in una schermata + mappa

### Correzioni
- **SOH stimato mai sopra il 100%**: la stima ora richiede una **ricarica significativa (≥15%)**
  (sotto, il rapporto kWh/% è troppo sensibile e dava valori assurdi tipo 102,1%) ed è **limitata a 100%**
  anche in lettura.
- **Orario «Programma ricarica» che tornava alle 23:30**: all'avvio l'integrazione **riprende l'orario
  dall'automazione** esistente (`automations.yaml`) e lo salva nello store → **non si perde più** agli
  aggiornamenti/riavvii.
- **Carica programmata rimossa dalla configurazione**: niente più sezione nel wizard né nelle *Opzioni*;
  si usa **solo** quella nella vista *Automazioni*. Il *Target di carica* Renault è passato in *Comandi Renault*.
- **Profilo Base**: **niente sezione Wallbox** (né Bilanciamento casa / GSE) nel wizard e **niente pagina
  Wallbox** nel pannello/dashboard (già nascosta quando `wallbox=false`).
- **Configurazione iniziale in UNA schermata** (come le *Opzioni*): il wizard non è più a passi
  (auto → wallbox → impostazioni), ma mostra **tutte le sezioni** insieme — *L'auto, Comandi Renault,
  Wallbox, Bilanciamento casa, Sperimentazione GSE, Fotovoltaico* (dal profilo) *+ Batteria, Prezzi,
  Confronto carburante, Manutenzione e bollo, Notifiche, Avanzate*.
- **Sezioni chiuse di default**: tutte `collapsed`, si aprono a mano come nella schermata *Opzioni*.
- **Mappa**: niente più traccia 48 h che spostava l'inquadratura. Ora mostra la **posizione corrente**
  e la card viene **ricreata quando l'auto si sposta** → centrata sull'ultima posizione.

## 1.0.24.1 — Fix automazioni, filtri e mappa

### Correzioni
- **Tile di *Ricariche* sempre a "—" (bug)**: il loop della *percorrenza* selezionava **tutti** gli
  elementi `data-per`, comprese le tile OGGI/SETTIMANA/MESE/ANNO che usano `data-per` per il filtro,
  e le **svuotava** scrivendo "—". Ora il selettore è ristretto alle celle nel formato `periodo|chiave`
  (`[data-per*="|"]`). Valori di nuovo visibili e formattati (es. *57,84 kWh · 14,46 €*).
- **Configurazione: sezioni sempre visibili**. Tutte le sezioni del wizard (Batteria, Prezzi,
  Carburante, Manutenzione, Notifiche, Programmazione, Avanzate e, per pro/enterprise, Wallbox,
  Bilanciamento casa, GSE, Fotovoltaico) ora sono **espanse**: prima erano `collapsed` e in HA
  apparivano come intestazioni chiuse, facendo sembrare "mancanti" i menu.
- **Automazione ricarica che tornava alle 23:30**: gli orari/SoC **non si configurano più nel
  wizard**; lo scheduler nativo usa l'orario dell'**automazione salvata** (vista Automazioni) con
  priorità sui default. Prima il default `23:30` sovrascriveva la scelta dell'utente.
- **Toggle automazioni**: al **reload/aggiornamento** le automazioni **conservano** lo stato scelto
  (on/off). Solo quelle **nuove** vengono accese; quelle spente dall'utente restano spente.
- **Storico ricariche**: il filtro **mese** parte dal **mese corrente** (es. *Settembre*), senza
  ripristinare il vecchio valore.
- **Bilanciamento solare**: ora ha lo **switch on/off** (come il bilanciamento casa) al posto del
  pulsante testuale.
- **Mappa**: attende che il riquadro abbia la sua altezza prima di creare la card (Leaflet centrava
  male a 0 px) e mantiene la card viva per aggiornare la posizione.

## 1.0.24 — Profili di installazione (base / pro / enterprise)

### Nuova funzione: bilanciamento casa (contatore)
L'integrazione ora **bilanciamento anche il contatore di casa**, senza automazioni YAML. Nella
pagina **Wallbox**, accanto a *Bilanciamento solare*:
- **switch** *Bilanciamento Casa* (`switch.<nome>_bilanciamento_casa`);
- **consumo casa** live, **soglia contatore** e **ampere wallbox** attuali.

Configurazione (*Configura → Bilanciamento casa*): **sensore consumo casa** (W o kW), **contatore**
(3 · 4.5 · 6 · 10 = superiore, kW), **ampere a carico basso** (ripristino) e **ampere a carico alto** (riduzione).
Soglie derivate: alta = potenza contatore, bassa = **80%**. Isteresi: **10 min** sopra → ampere ridotti;
**15 min** sotto → ampere ripristinati (adattato dalle automazioni dell'utente).

### Nuova funzione: profilo scelto all'inizio
La **prima schermata** della configurazione ora chiede il **profilo**, che decide quali sezioni
vedrai e quali pagine compaiono nel pannello:

| Profilo | Include | Esclude |
|---|---|---|
| **Base** — solo auto | auto, viaggi, costi, ricariche, risparmi, manutenzione | **wallbox** e **fotovoltaico**; la **pagina Wallbox non compare** |
| **Pro** — auto + wallbox | Base **+ wallbox** (+ GSE) | fotovoltaico |
| **Enterprise** — tutto | Pro **+ fotovoltaico** e bilanciamento solare | — |

- Il wizard diventa: **profilo → auto → wallbox (saltata in Base) → impostazioni**.
- Le sezioni **GSE** (pro/enterprise) e **fotovoltaico** (solo enterprise) compaiono solo dove serve.
- Il profilo forza `wallbox_enabled` e `has_pv`; il pannello riceve `wallbox`/`profile` e **nasconde
  la pagina Wallbox** (sidebar, nav mobile e sezione) quando è disattivata.
- Etichette tradotte in IT/EN/FR (`selector.profile`).

### Automazione carica
- **Diagnostica**: se l'automazione del programma ricarica non ha **nessuna azione** (nessuna entità
  di avvio mappata) ora lo scrive **nel log** con la spiegazione.
- **Fallback** sui nomi comuni (`button.wallbox_charger_start`, `button.<auto>_start_charge`).
- Dopo il salvataggio l'automazione viene **accesa** se era spenta (prima restava off → non partiva),
  e se l'entità non esiste lo segnala (indizio: `automations.yaml` non incluso in `configuration.yaml`).

### Correzioni
- **Risparmi con i valori dichiarati**: `kWh/€ caricati prima` ora entrano anche nei **totali
  ufficiali** (`elettrico_totale`, `savings["totale"]` → sensore `Risparmio Totale vs Diesel` e card
  *Risparmio netto* in Panoramica), non solo nel box di confronto. Prima i due numeri non coincidevano.
- **Dettaglio viaggi recenti**: i filtri partono sul **mese corrente** (anno corrente se presente nei dati).
- **Tasto "Registra ricarica"** più piccolo (padding 8/14, font 13).
- **Mappa = stessa altezza del grafico a fianco**: riga a `grid-auto-rows:330px` e `.mapbox`
  in `height:100%` (prima era fissa a 280 px → più bassa della card Km percorsi).
- **Scadenze: km mancanti**. Le voci per chilometraggio (es. **Cambio gomme**) ora mostrano i
  **km che mancano** (`35.806 km`) invece dei soli giorni, sia nel box in *Panoramica* sia nella
  tabella in *Extra* (colonna rinominata **"Km / Giorni"**). Le voci per data restano in giorni.

### Guida
- **§1 (IT/EN/FR)**: flusso HACS completo — *repo → cerca in HACS → scarica → riavvia → aggiungi
  l'integrazione → configura*.
- **§2**: nuova **Schermata 0 — Profilo** con la tabella delle 3 opzioni e cosa comportano.
- **Risparmi (§5.2 IT / §4.2 EN/FR)**: spiegato che inserendo **kWh/€ caricati prima** i valori
  entrano in **tutti** i numeri della pagina (tabella, differenze, NETTO, barre, sensore Risparmio
  Totale e card in Panoramica) — non solo nel box "Affidabilità del confronto".

## 1.0.23 — Fonte unica prezzo carburante, orario programma, tile

### Duplicazioni eliminate (segnalate dall'utente, confermate)
- **Prezzo carburante — DUE fonti diverse** 😱
  - il **coordinator** (risparmi) usava il valore fisso di *Configura* (`fuel_price`, default 1,65);
  - il **pannello** (spesa teorica, €/km) usava `localStorage.rec_diesel` (default 1,72).
  → con 2,10 impostati in Impostazioni, i Risparmi calcolavano con **l'altro** prezzo.
  **Ora c'è una fonte unica**: nuovo `number.<auto>_prezzo_carburante`, usato da **entrambi**.
  Il campo *Impostazioni → Prezzo carburante* scrive lì (non più in localStorage).
- **Orario "Programma ricarica"**: il sensore `Programmazione` leggeva i dati del coordinator,
  che si aggiornano **solo al poll successivo** → dopo il salvataggio il form si **resettava a 23:30**.
  Ora legge **direttamente dallo store**: sempre aggiornato.

### Correzioni
- **Tile Ricariche (OGGI/SETTIMANA/MESE/ANNO)**: avevo tolto lo stile della colonna → sembravano
  spariti. Ripristinato il layout **e** resi cliccabili (filtro periodo).

### Controlli
- `check_status.py` **[22]** esteso: prezzo carburante a fonte unica, Programmazione dallo store.

## 1.0.22 — Una sola notifica, orario programmato, tile cliccabili

### Correzioni
- **Due notifiche di fine carica** → ora **una sola**: la mandava sia l'integrazione (nativa) sia
  l'automazione. Tenuta l'**automazione** "Ricarica completata" (visibile e attivabile dal pannello)
  e **aggiunta la posizione** al messaggio: `📍 <zona>`.
  La ricarica ora salva la **zona** (attributo `zona` di *Ultima Ricarica*).
- **Panoramica → "Carica programmata"** mostrava sempre `23:30` (il default dell'entità time). Ora
  legge l'**orario della programmazione salvata** (quella dell'automazione).
- **Programmazione che non si salvava**: le caselle **"Attivo"** partivano **non spuntate**, quindi il
  primo "Salva" inviava `attivo=false` e **cancellava** l'automazione. Ora partono **spuntate** e i
  campi si ripopolano dai valori salvati.
- **Ricariche**: i riquadri **OGGI / SETTIMANA / MESE / ANNO** sono ora **cliccabili** e impostano il
  filtro periodo.
- **Avviso batteria bassa**: aggiunto **lo stesso interruttore** anche nel box *Notifiche* (prima c'era
  solo nel box in basso): accendendolo in uno si accende nell'altro — è la stessa entità.

### Risposta: quale delle due automazioni serve?
- **"Avviso batteria bassa"** (notifica nativa): è quella che serve — soglia, orari e giorni
  configurabili, interruttore `switch.<auto>_promemoria_batteria_bassa`.
- **"Batteria bassa fuori casa"** (automazione): **rimossa**, era un doppione. Non c'è più nulla da
  scegliere.

## 1.0.21 — Cambio gomme: km dell'ultimo cambio

### Correzione
- Il campo della scadenza gomme era interpretato come **km obiettivo assoluto**. Ora è il **km
  dell'ultimo cambio**: l'integrazione **somma l'intervallo gomme** configurato e mostra dove
  cambiarle.
  - Esempio: ultimo cambio **60.000 km** + intervallo **40.000 km** → **"Cambio gomme · a 100.000 km"**
    con i km mancanti rispetto all'odometro.
  - Vale anche per un intervento registrato nel registro manutenzione (usa il suo km).
  - Il **Tagliando** resta invariato (lì il valore è già l'obiettivo).
- **Pannello → Manutenzione → Cambio gomme**: campo rinominato **"Ultimo cambio (km)"**, aggiunta la
  riga **"Prossimo cambio"** (km obiettivo + km mancanti) e i campi si **ripopolano** dai valori salvati.
- `check_status.py` **[22]** esteso: somma dell'intervallo all'ultimo cambio.

## 1.0.20 — Stop carica al SoC e grafico wallbox

### Correzioni
- **La carica non si fermava al SoC impostato (70%)**: due cause.
  1. In modalità **orario** lo stop avveniva **solo uscendo dalla fascia**: il SoC obiettivo era
     **ignorato**. Ora ferma anche quando `battery >= target` (il SoC dell'automazione, es. 70%).
  2. Il coordinator **non usava mai** l'entità di **stop** dedicata: se l'avvio è un `button`,
     ripremerlo **riavvia** invece di fermare. Ora per fermare usa **`wb_stop_switch`**; se manca,
     ripiega sull'avvio (switch → `turn_off`) e solo alla fine sul number target Renault.
- **Grafico apex wallbox senza valori**: il sensore può essere in **kW** (la pagina lo convertiva,
  il grafico no) e l'asse aveva un **massimo fisso 7000**. Ora se il sensore è in kW applica
  `return x * 1000` e **non c'è più il massimo fisso** (non taglia wallbox diverse).
- Controllo `check_status.py` **[22]** esteso: stop dedicato, SoC obiettivo, conversione kW.

## 1.0.19 — Sperimentazione GSE + automazioni

### Nuova funzione: limite di potenza a fasce orarie (GSE)
Interruttore **Sperimentazione GSE** (tra i dispositivi, o nella pagina *Wallbox*). Quando è
**attivo**, durante la carica la wallbox viene limitata automaticamente:

| Momento | Potenza |
|---|---|
| Feriali **23:00 → 07:00** | **piena** (default 6 kW) |
| **Domenica** (e festivi, se mappati) | **piena** 24 h |
| Tutti gli altri orari | **ridotta** (default 3 kW) |

- Configurazione in *Configura → ⚡ Sperimentazione GSE*: potenza piena, potenza ridotta,
  inizio/fine fascia, "domenica 24 h", sensore **festivi** opzionale, e **W/A della wallbox**
  (230 monofase · 690 trifase) per convertire kW → ampere.
- Agisce sul `number` **corrente massima wallbox** già mappato; non fa nulla se è già corretto.
- Nel pannello (*Wallbox*) vedi **limite adesso** (piena/ridotta) e la fascia configurata.
- Controllo `check_status.py` **[21]**: domenica, in fascia, dopo mezzanotte, fuori fascia.

### Correzioni (automazioni)
- **"Messaggio fine carica" mai inviato**: l'automazione aveva una condizione che confrontava la
  **data d'inizio** della ricarica con **oggi** → una carica notturna (inizia ieri, finisce oggi)
  veniva **scartata**. Condizione rimossa.
- **Trigger su entità sbagliata**: l'automazione scattava sull'entità *sorgente* (che può essere un
  sensore testuale `charging`/`not_charging`, quindi `from: on → to: off` non scattava mai). Ora usa
  il **nostro `binary_sensor.<auto>_in_carica`**, sempre `on`/`off`.
- **Tasto "Ferma carica" (Wallbox)**: usava `button.wallbox_charge_stop` e ripiegava sullo switch di
  **avvio** → non fermava nulla. Ora usa **`wb_stop_switch`** (Configura → Wallbox → Stop carica).
- **Schedulazione ricarica non si salvava**: i campi tornavano ai default a ogni refresh. Ora i
  valori sono **salvati nello store** ed esposti dal nuovo sensore **`Programmazione`**; il pannello
  li **ripopola** (senza sovrascrivere quello che stai scegliendo: flag "toccato").
- **Date nelle notifiche**: `2026-09-19 19:42:09` → **`19-09-2026 19:42`**.
- **Automazioni mostrate "spente"**: la lista veniva **ricostruita** a ogni aggiornamento (stato
  transitorio/unavailable). Ora si ricostruisce solo se la lista cambia e lo stato si allinea a HA
  senza toccare il checkbox che stai cliccando.

### Correzioni (wallbox, stima, scadenze)
- **Automazione "Batteria bassa fuori casa" eliminata** in automatico: era un doppione della
  notifica **nativa** (quella configurabile in *Automazioni → Avviso batteria bassa*). Non serve più
  ri-lanciare "Crea automazioni": viene rimossa al primo giro.
  → **"Promemoria collegamento" NON fa la stessa cosa**: quello avvisa a un **orario** fisso di
  collegare la spina; "batteria bassa" avvisa **quando il SoC scende sotto la soglia**.
- **Stima ricarica**: usava l'*Obiettivo Ricarica* di configurazione invece del **SoC dell'automazione**
  (es. 70%): due valori diversi. Ora se la carica programmata è attiva usa **il suo SoC**.
- **Scadenze**: "Tagliando" (per km) + "Tagliando annuale (consegna)" erano **due voci** per la stessa
  cosa, con la prima a 0 giorni. Ora resta **solo quella della consegna**.
- **Wallbox**: corrente/tensione/temperatura erano lette solo da `sensor.wallbox_*` (vuote se i nomi
  differiscono). Ora c'è anche la **ricerca per nome** (`wallbox` + `current`/`voltage`/`temperature`).
- **Slider corrente**: il valore non veniva mostrato dopo un refresh (restava "—"). Ora mostra gli
  ampere correnti e non ruba il cursore mentre lo trascini.
- **Tasti Avvia/Ferma**: ora **verde e rosso, più grandi**.

### Controlli
- `check_status.py` **[22]**: batteria bassa rimossa, stima col SoC programmato, tagliando unico, wallbox.

## 1.0.18 — Due confronti di risparmio + guida

### Il problema dei km
I km termici usano **tutto l'odometro**, le ricariche solo da quando installi l'integrazione.
Due domande diverse richiedono due risposte: le ho rese **entrambe esplicite**.

- **Base odometro automatica**: al primo avvio salvo l'odometro in `install` (store). Nessun input.
- **Nuovo confronto "da installazione"** (il più attendibile): km **dal giorno dell'installazione**
  contro **solo ricariche registrate** → entrambi da dati reali, zero stime.
- Il confronto **"da sempre"** resta e usa i **valori dichiarati** (`pre_kwh` / `pre_eur`).
- In *Risparmi* nuova card **🎯 Affidabilità del confronto** con i due numeri, km e data d'installazione.

### Configurazione
- **Modello auto come 1° campo** della schermata "L'auto": prima di nome, odometro e sensori.
  È quello che imposta la foto del veicolo e la dashboard. Spostato dentro la sezione, quindi
  ora è modificabile anche dal *Configura* successivo.
- Etichette aggiornate (IT/EN/FR): "Modello dell'auto — 1ª scelta: imposta la foto".

### Guida
- Nuova sezione **§5.2 (IT)** / **§4.2 (EN/FR)**: "Risparmi con un'auto già percorsa", con la tabella
  dei due confronti e l'esempio wallbox `8.326,4 kWh`.
- Aggiunti i due campi anche alle tabelle di configurazione delle 3 guide.

## 1.0.17 — Risparmi ridisegnati (termica vs elettrica)

### Perché "Risparmiato MESE/ANNO" era 0
Il risparmio per periodo usava `cost_meters` (i *meter live*, che restano a 0) e i km del meter.
Ora il costo delle ricariche del periodo è **somma dei record**, e i km hanno come ripiego la
somma dei viaggi di quel periodo. Vale per RadiciFuel/Risparmi mese, anno e totale.

### Pagina Risparmi — nuova
- **Tabella di confronto** "🔴 Auto termica vs 🟢 Auto elettrica" con le voci
  **Carburante / Tagliandi / Bollo**, i **totali** e la **Differenza** per riga.
- **Barre semplici** che confrontano i due totali + il risparmio in evidenza.
- **Risparmio per periodo**: mese, anno, da sempre, km percorsi, prezzo carburante.
- **Fotovoltaico**: nuovo **"Risparmiato col FV"** in **€** = kWh dal FV ×
  (costo rete casa − costo FV), più i kWh dal sole.
- Card "Come si calcola" con la formula in chiaro.

### Controlli
- `check_status.py` **[18]**: verifica la struttura del confronto e che il costo del periodo
  **non** torni a usare i meter live.

### Ricariche fatte prima dell'integrazione (risparmi corretti)
Problema: i km termici usano **tutto l'odometro**, ma le ricariche registrate partono da quando
installi l'integrazione → il risparmio risultava gonfiato.
- In *Configura → Prezzi* due nuovi campi:
  - **kWh caricati prima** (es. `8326,4`);
  - **€ già spesi in ricariche prima** (ha priorità sui kWh).
- I kWh vengono convertiti in € col prezzo casa se non indichi gli €.
- In *Risparmi* la voce appare come **"🕘 Ricariche prima (dichiarate)"** con i kWh usati, ed è
  inclusa nel totale elettrico. Differenza e barre tornano coerenti.

### Peso su Home Assistant (recorder)
- Gli attributi "archivio" (viaggi, storico giornaliero/mensile, liste ricariche, consumi/temp,
  report) finivano **nel database del recorder** a ogni aggiornamento: fino a **~750 KB per ciclo**
  (solo `ArchivioViaggi` ~650 KB con 1000 viaggi). Con polling 30 s/120 s diventano centinaia di MB.
- Ora sono esclusi dal recorder con `_unrecorded_attributes`: restano **disponibili nella UI**,
  ma **non vengono più salvati** nel DB. Nessun dato perso (l'archivio vero è in `.storage`).
- **`ArchivioViaggi` 1000 → 600 viaggi**: ~650 KB → ~390 KB per ciclo nel websocket.
- **Salvataggio su disco: ogni 5 → 15 minuti** (`persist()` non forzato). Viaggi e ricariche
  si salvano comunque **subito** (`force=True`); al massimo un crash perde i contatori di 15 min.
- `check_status.py` **[19]** blocca la regressione.

## 1.0.16 — Riordino Panoramica, ricarica manuale, selettore anno

### Panoramica (p1) — nuovo ordine
1. **Prima riga**: auto · **Comandi Renault** · **Efficienza** (con dentro anche il
   **Risparmio netto**: carburante evitato, tagliandi, bollo, NETTO).
2. **Seconda riga**: **Oggi a colpo d'occhio** + **Ultima ricarica** affiancati.
3. **Terza riga**: **Mappa** + **Km percorsi (7 giorni)**.
4. **Quarta riga**: **Automazioni attive** + **Scadenze e manutenzione** (con giorni colorati:
   rosso ≤15, giallo ≤45, verde oltre).

### Mappa
- Centrata **sull'ultima posizione** dell'auto (`focus_entity` + zoom 13, `auto_fit: false`),
  mantenendo la **traccia delle 48 ore**.
- **Riempie tutta la cella** come la card a fianco (`height:100%; min-height:260px`) e dopo il
  layout forza un `resize` così Leaflet ricentra l'auto (non più spostata verso il basso).

### Storico mensile
- **Non si riapre più da solo**: lo stato aperto/chiuso è ricordato (`_mesiOpen`), come per l'archivio.
- Nuovo **selettore anno** ("Tutti gli anni" o un anno specifico).
- Tolta la doppia freccia `▼ ▼`: il triangolo era scritto a mano e si sommava a quello nativo
  del `<details>`.

### Ricariche
- **Filtri incorporati** nello Storico ricariche (una sola card, non più due).
- Nuovo box **➕ Aggiungi ricarica manuale**: data, kWh, costo, tipo e **Descrizione** → servizio
  `add_manual_charge` (nuovo campo `descrizione`, mostrato sotto il tipo nello storico).
- Nuovo box **📊 Distribuzione ricariche**:
  - **ciambella AC vs DC** e **Casa vs Pubblica** (CSS `conic-gradient`, nessuna card HACS);
  - tile: sessioni, energia totale, durata media, **potenza di picco**, costo totale, prezzo medio.
- **AC/DC rilevato dalla potenza**: ogni sessione registra il **picco** (`potenza_max_kw`);
  oltre **22 kW** (3 fasi 32 A) è considerata **DC/fast**, altrimenti **AC**. I record vecchi
  usano la potenza media come ripiego. Controllo `check_status` **[16]**.

### Wallbox (p11)
- Nuovo box **⏱️ Stima ricarica**: tempo stimato, orario stimato, costo stimato.
- Nuovo grafico **⚡ Potenza wallbox (48 h)** con **apexcharts**: area con soglie di colore
  verde < 3000 W, giallo < 6300 W, rosso oltre. Il sensore è preso da
  **Configura → Wallbox → Potenza istantanea** (non è hardcoded).

### Extra — Consumi vs temperatura esterna
- Nuovo grafico a dispersione (apexcharts): un punto per viaggio (≥3 km) con **kWh/100km** sulla
  **temperatura esterna**, più la **linea di tendenza** (regressione lineare).
- Selettore periodo: **Settimana · Mese · Stagione (90 gg) · Tutto**.
- Ogni viaggio ora salva la **temperatura esterna** all'arrivo (`temp_est`).

## 1.0.15 — Automazioni duplicate, filtro mese, indirizzo, layout Impostazioni

### Correzioni
- **Automazione "Batteria bassa fuori casa" rimossa**: era un doppione della notifica nativa
  dell'integrazione (soglia/fascia/giorni configurabili dalla vista Automazioni). Alla prossima
  "Crea automazioni consigliate" viene cancellata; restano solo ricarica completata, avvio ricarica
  e riassunto giornaliero.
- **Indirizzo (Panoramica)**: prendeva `list[length-1]`, cioè il viaggio **più vecchio** (le liste
  sono ordinate newest-first). Ora indice `[0]` = ultimo viaggio, con via + città + paese di arrivo
  (stesse chiavi della tabella Viaggi).
- **Filtro ricariche**: aggiunto il select **Mese** (Tutti, Gennaio…Dicembre) accanto a tipo,
  periodo e anno.
- **Impostazioni**: i box **Palette**, **Notifiche** e **Automazioni** ora sono affiancati su una
  sola riga (`grid g3`).

## 1.0.14 — Ricariche: costi/energia dai record, km dall'odometro, indirizzo

### Correzioni
- **Ricariche oggi/settimana/mese/anno a 0**: energia e costo per periodo erano letti dai
  *meter live*, che si aggiornano **solo** se nel polling lo stato wallbox è esattamente
  `charging` (con contatore presente). Ora sono **sommati dai record** delle ricariche
  (fonte di verità): `data["cost"]`, `data["wb_energy"]` e la tabella **Percorrenza → Caricati**.
- **Percorrenza**: la colonna "Caricati" mostrava 0 per lo stesso motivo; ora usa i record.
- **Km oggi (64 vs 58)**: il dato veniva dai **viaggi** (che si chiudono ~20 min dopo la sosta).
  Ora ha priorità il **delta odometro giornaliero** (`sensor.<auto>_km_giornalieri`), il dato reale
  dell'auto; i viaggi restano come ripiego.
- **Indirizzo**: leggeva chiavi che non esistono sul tracker. Ora usa **via + città + paese**
  dell'ultimo viaggio (stessa fonte della pagina Viaggi), con fallback sul geocode dell'integrazione.
- **Etichetta**: "Colonnine fuori casa" → **"Colonnine"**.
- **Efficienza su mobile**: i tre valori (%batt/100km, costo/km, costo/100km) ora stanno
  **sulla stessa riga** (griglia a 3 colonne fisse), non più impilati.

### Controlli
- `check_status.py` **[15]**: fallisce se costi/energia delle ricariche tornano a usare i meter live.

## 1.0.13 — Fix pannello morto (setConfig usava _cfg prima di crearlo)

### Bug critico (regressione 1.0.11)
- `setConfig` chiamava `_startVersionWatch()` **prima** di assegnare `this._cfg`. Quella funzione
  fa `this._sid("prossima_scadenza")` → `this._slug(this._cfg.name)` su `undefined` →
  **TypeError** → `setConfig` si interrompeva e la card non veniva mai configurata:
  **pannello vuoto/bloccato**.
- Ora `this._cfg` viene assegnato per primo; `_checkVersion()` e `_startVersionWatch()` girano
  **dopo**. In più il watcher risolve l'entità **a ogni giro** (non più una volta sola all'avvio),
  così non dipende dall'ordine di inizializzazione.
- `check_status.py` **[14]**: fallisce se una chiamata precede `this._cfg = {...}` nella
  `setConfig`. Verificato che cattura davvero l'ordine rotto.

## 1.0.12 — Fix blocking call nell'event loop (dashboard rotta)

### Bug critico (regressione 1.0.11)
- La versione veniva letta con `open()` **dentro l'event loop** (chiamata da `extra_state_attributes`
  di un sensore). Home Assistant la segnala come `Detected blocking call to open ... at
  custom_components/renault_ev_center/const.py` e in pratica la piattaforma `sensor` non si
  completava più → pannello vuoto.
- Ora la versione è letta **una sola volta**, all'avvio della entry, dentro
  `hass.async_add_executor_job(...)` e salvata su `coordinator.version`. I sensori leggono un
  attributo in memoria: **zero I/O** a runtime.
- `const.py` non contiene più I/O (il check [11] ora lo verifica).

## 1.0.11 — Panoramica: batteria/media, costo ricariche, auto-refresh via websocket

### Correzioni
- **Panoramica → Ultima ricarica**: "Batteria" e "Media" erano vuoti perché il pannello cercava
  chiavi inesistenti (`soc_inizio`, `media_kw`). Il record usa `soc_start`/`soc_end` e
  `potenza_media_kw` (le stesse che la pagina Ricariche legge correttamente).
- **Costo totale ricariche a 0 €**: il totale è ora ricalcolato **anche al caricamento**
  dell'integrazione, non solo a fine ricarica — così i record già in archivio entrano subito
  nel conteggio.

### Auto-refresh — ora via websocket
- La versione dell'integrazione viaggia come **attributo del sensore "Prossima Scadenza"**
  (`version`), quindi arriva al pannello per **websocket**, senza passare da cache HTTP o
  Service Worker. Il controllo gira **ogni minuto** (prima ogni 2) + 3 s dopo l'apertura.
- Il `fetch` del file JS resta solo come ripiego per integrazioni vecchie.
- In console: `Renault EV Center: JS 1.0.11 · integrazione 1.0.11`.

## 1.0.10 — Release beta e versioning a 3 numeri

### Versioning (regole definitive)
- **Solo 3 numeri**: `x.y.z`. Il quarto numero **non si usa più**: HACS prende la *prima* release
  dell'elenco GitHub e con 4 numeri l'ordine si rompe (`1.0.6.8` prima di `1.0.6.12` → nessun
  aggiornamento). Sequenza: `1.0.10 → 1.0.11 → …`, `1.1.0` per gruppi di funzioni.
- **Versioni di test**: `VERSION = 1.0.10-beta` → il workflow crea una **pre-release GitHub**
  (`--prerelease`). HACS la mostra **solo** a chi attiva *"Mostra le beta"* su quel repository;
  per gli altri l'ultima stabile resta quella valida.
  ⚠️ Senza `--prerelease` una beta verrebbe distribuita a tutti come stabile.
- `check_status.py` [13] accetta `x.y.z` e `x.y.z-suffisso`, rifiuta i 4 numeri.

### Release
- `collapse-release.yml` accorpa **più serie** in un colpo (input `1.0.5,1.0.6` → un tag `1.0.5`).

## 1.0.9 — Auto-refresh, costo ricariche, layout Extra

### Auto-refresh (niente più Ctrl+F5)
- Il controllo versione ora gira **anche periodicamente** (ogni 2 minuti + 5 s dopo l'apertura):
  prima girava solo in `setConfig`, quindi una pagina **già aperta** durante un aggiornamento
  non se ne accorgeva mai.
- Il reload usa un **cache-bust** nell'URL (`?_recv=<versione>`) e logga in console
  `JS <mia> · integrazione <server>` per diagnosticare al volo.
- La versione arriva dalla config della card (letta dal `manifest.json`), non dal file JS:
  la cache non può più mascherare l'aggiornamento.

### Correzioni
- **Costo totale ricariche a 0**: `cost_total` è ora ricalcolato come **somma delle ricariche
  registrate** (fonte di verità), non solo accumulato dal contatore live della wallbox.
- **Extra**: "Meteo vs consumi" e "Top & Stop · mese" ora affiancati; le Note sono una card a parte.
- **Automazioni**: rimossa la card "Priorità batteria casa" (resta come `number` tra i dispositivi).
- **Versioning**: `collapse-release.yml` accorpa più serie in un colpo (`1.0.5,1.0.6`).

### Bug critico
- **Notifiche ripetute (~2000 a notte)**: `persist()` e il salvataggio allo shutdown
  sovrascrivevano `counters`, cancellando `last_notify` / `last_low_notify` / `balance_last` /
  `last_geocode`. Ora fanno **merge**: il riepilogo scadenze torna a inviarsi una sola volta al
  giorno e la card "Bilanciamento solare" non resta più vuota.
- **Riepilogo giornaliero** (21:30): aggiunti **kWh consumati** e **costo totale della giornata**
  (energia × tariffa casa) con fallback "non disponibile".
- **Consumo batteria di oggi**: riferimento = **SoC massimo della giornata** (dati app Renault),
  non più la sola somma dei viaggi (né una baseline falsata da un riavvio a metà giornata).
- **Energia di ricarica**, in ordine di affidabilità: 1) delta contatori wallbox, 2) **integrale della
  potenza istantanea** accumulato nella sessione, 3) stima dal SoC (solo fuori casa). A casa, se la
  misura manca, il record viene marcato `stima`.
- **Notifica batteria scarica**: oltre a soglia % e fascia oraria, ora si scelgono **i giorni della settimana**.
- Nuovo sensore **Δ % Ultima Carica** (`soc_end − soc_start`).
- I comandi `Avvia carica` del pannello sono dell'**auto** (app Renault); lo **stop** resta lato wallbox.

### HACS — perché non vedeva più gli aggiornamenti- HACS prende come "versione disponibile" la **prima release dell'elenco GitHub**, senza ordinarla.
  Con tag a 4 numeri (`1.0.6.8` vs `1.0.6.12`) l'ordine si rompe: GitHub metteva in testa `1.0.6.8`,
  cioè la stessa versione installata → nessun aggiornamento proposto.
- Da qui in avanti la versione è **semver a 3 numeri** (`1.0.7`, poi `1.0.8`, `1.0.9`, `1.1.0`, …).
  `check_status.py` [13] blocca versioni non `x.y.z`.

### Auto-refresh (niente più Ctrl+F5)
- La card dichiara la **versione dell'integrazione** (`version` nella config, letta dal manifest):
  il pannello la confronta con il proprio JS e ricarica la pagina **una volta** se differiscono.
  Prima il confronto rileggeva lo stesso file JS: con la cache di mezzo restava vecchio-con-vecchio
  e non scattava nulla.
- `check_status.py` [11]: fallisce se `REC_VER`/`CARD_VER` non corrispondono a `VERSION`.

### Configurazione
- **Wallbox**: mappabili in *Configura → Wallbox* sia **avvio** sia **stop** carica (switch/button).
- **Comandi**: mappabili **luci esterne** (light/switch/button) e **clacson** (button/switch).
- **Promemoria batteria bassa**: soglia % e **fascia oraria con time picker** (prima testo libero).
- Cleanup automatico delle **automazioni orfane** quando il nome dell'auto cambia (niente più
  "Programma avvio ricarica" duplicato).

### Pannello
- **Fix layout**: un `</div>` orfano in Panoramica spostava tutte le altre pagine a sinistra;
  `check_status.py` [12] ora verifica il bilanciamento dei `<div>`.
- **Avviso batteria bassa**: tornata la configurazione in *Automazioni* — attivo, soglia %,
  dalle/alle e **giorni della settimana** (nuovo servizio `set_low_soc_days`).
- Grafico Km percorsi: senza `apexcharts-card` compare **solo** l'avviso d'installazione.
- Card **"Automazioni create"** spostata in cima accanto a *Fine ricarica*, con **icona per tipo**.
- Panoramica: i KPI dell'auto sono **box cliccabili** (aprono il sensore) con **% e kWh consumati oggi**
  al posto di €/km; **Efficienza** mostra %batteria/100km al posto dei duplicati.
- Comandi: **Avvia carica** ora è il comando dell'**auto** (app Renault), **Zona ricarica** e **Indirizzo**
  (dai viaggi); il comando **stop** è lato wallbox, non Renault.
- Panoramica: **grafico Km percorsi 7 giorni** (colonne km + linea consumi) accanto al box
  **Automazioni attive**. Con `apexcharts-card` installata usa il grafico completo, altrimenti
  mostra l'avviso d'installazione.
- **Archivio viaggi**: i rami chiusi dall'utente **non si riaprono più** al refresh.
- **Dettaglio viaggi**: aggiunto il filtro **da / a** (date), oltre a anno e mese.
- Box KPI più leggibili; **Efficienza** con %batteria/100km (con ripiego calcolato se il sensore è a 0).
- Risparmio netto e costi con **2 decimali**; **mappa** con zoom predefinito più ampio.
- Rimossi i doppioni: box promemoria da *Automazioni* e la voce "Fine ricarica" duplicata.

## 1.0.5 — Pannello EV Center, Wallbox e rifiniture

### Pannello Lovelace (`renault-ev-center-panel.js`)
- Pannello completo a **11 pagine**: Panoramica, Viaggi, Statistiche, Ricariche,
  Salute batteria, Manutenzione, Risparmi, Extra, Automazioni, Impostazioni, **Wallbox**.
- Sensori cliccabili → more-info di Home Assistant; date `gg-mm-aaaa`; zone leggibili;
  selettore tema (pulsante palette) + navigazione laterale e mobile.

### Wallbox (nuova pagina)
- Live: **stato**, potenza, corrente, tensione, temperatura, motivo limite.
- **Tempo sessione** e **kWh sessione**: entità prese dalla configurazione, con fallback
  al **contatore interno** (parte oltre la soglia W) e ai sensori Lektrico; formattazione
  adattiva **secondi/minuti/ore**.
- **Limite di carica in A** (slider sul `number` mappato) e **avvio/stop** ricarica.
- **Bilanciamento solare** (switch + surplus/rete/ampere) e **bilanciamento casalingo**
  (automazioni HA con "wallbox" nel nome).

### Manutenzione · Risparmi · Extra · Automazioni
- Manutenzione: Tagliando e Cambio gomme affiancati, **registro interventi** con elimina,
  form d'inserimento compatto; scadenze da ultima manutenzione + intervallo km.
- Risparmi: mese/anno, bollo e **costo totale ricariche** letti dai sensori reali.
- Extra: Meteo a piena larghezza, **CO₂ evitata**, scadenze; rimosse card ridondanti.
- Automazioni: notifiche, programma ricarica/clima, promemoria batteria bassa e nuova
  **"Notifica avvio ricarica"** (trigger sull'entità stato wallbox mappata in configurazione),
  create da *Impostazioni → Crea automazioni consigliate* in `automations.yaml`.

### Correzioni
- Contatori giornalieri **dimezzati**: baseline ancorata all'odometro; workaround `max(contatore, viaggi)`.
- **Giorno sbagliato** per l'early-exit del coordinator (aggiunta chiave `daily`).
- `DeltaMeter`: direzione "down" ripristinata + auto-heal; `button.press` ora fa refresh.
- **Trip engine** seed-based: niente viaggi fantasma ad auto ferma; chiusura su arrivo/GPS.
- Mappa spostamenti via card nativa; rimossi i sottotitoli `.sub`; numeri `data-dec`.

## 1.0.4 — Pannello Lovelace e servizi

- Introdotto il **pannello Lovelace** (`www/renault-ev-center-panel.js`, vista `panel`)
  registrato dalla dashboard laterale.
- `dashboard.py` riscritto; `RELAZIONE_INTEGRAZIONE.md`; nuovi servizi in `services.yaml`;
  `strings.json` + traduzioni **it** ampliati.
- Card JS `renault-ev-center-card.js`; preview aggiornata.

## 1.0.3 — Branding, icone e documentazione

- Aggiunti **brand assets** (`brand/icon.png`, `icon@2x`, logo) e icona HACS + `icon.png`.
- **README** ampliato (guida completa, funzionalità, esempi); docs d'installazione (IT/EN/FR).
- `__init__.py` esteso; allineamento traduzioni **en**/**fr**; workflow `validate` aggiornato.
- *(Assorbe la 1.0.2.)*

## 1.0.1 — Correzioni bug

- **Import mancanti**: aggiunti `DOMAIN` e `CONF_WB_MAX_CURRENT` in `coordinator.py`;
  costanti notifiche/manutenzione in `config_flow.py` (evitati `NameError` in caricamento,
  config flow e bilanciamento solare).
- **Number collegati ai calcoli**: prezzi casa/colonnina/FV, capacità, obiettivo % e costo
  assicurazione ora letti dalle entità number della dashboard (fallback ai valori config).
- **Early-exit**: il controllo "niente è cambiato" include ora switch/time/select/number,
  quindi le automazioni partono subito dopo la modifica delle impostazioni.
- **Carica programmata**: corretta la finestra notturna (es. 23:30 → 07:00) con helper
  `_in_window()`; start/stop ora usano la stessa finestra.
- **Switch**: la variazione richiede subito un refresh del coordinator.
- **Number `balance_max_amps`**: corretta la chiave iniziale (`balance_max_amps`).
- **Traduzioni**: `options` spostato a livello radice in `en.json`/`fr.json` (hassfest
  lo rifiuta dentro `config`); workflow `validate` aggiornato a `checkout@v5` /
  `setup-python@v6` (deprecation Node 20).
- Rimossi import duplicati; aggiunto file `VERSION`; checker versione aggiornato.

## 1.0.0 — Prima release pubblica

Prima versione completa di **Renault EV Center**, integrazione HACS per le Renault elettriche.

### Motori e calcoli
- Rilevamento **viaggi automatico** dall'odometro con chiusura per timeout, kWh, efficienza,
  costo stimato e fonte dell'ultima ricarica prima della partenza.
- **Sessioni di ricarica** con energia wallbox (AC), SoC iniziale→finale, durata, **Ø kW**,
  tipo (Casa/Fotovoltaico/Pubblica) e costo reale; ricariche manuali per le colonnine DC.
- Contatori **km / energia / costi** per giorno/settimana/mese/anno con `last_period`.
- Efficienza live (km/kWh, kWh/100km), costi €/km e €/100km, stime ricarica (tempo,
  completamento, costo verso il % obiettivo).
- **Risparmio netto** vs auto termica: carburante (con prezzo live opzionale da sensore),
  **tagliandi con spesa reale** (registro manutenzioni) e **bollo**.
- **Salute batteria**: efficienza ricarica (mai >100%), breakdown rete/batteria/dispersa,
  SOH stimato dalle ricariche a casa, **SOH ufficiale** concessionaria, **kWh per 1%**.
- **Extra**: vampire drain, consumo per zona (rotte), meteo vs consumi, CO₂ risparmiata,
  scadenze (bollo/revisione/assicurazione), viaggio Top&Stop del mese,
  sensore **Energy Dashboard** ("Energia Caricata Casa (totale)").
- Report tabelle **Generale / Settimanale / Mensile**; storico giornaliero 365 giorni.

### Configurazione e controllo
- Wizard in 3 schermate (auto → wallbox → impostazioni) con selettori di entità; opzioni
  modificabili dopo. Prefisso entità = nome auto (default `renault_`).
- **Number** in dashboard: prezzi casa/colonnina/FV, capacità, obiettivo %, SOH ufficiale.
- **Select** filtri ricariche: tipo, periodo e **anno** (Tutti/2024…2032) con totali automatici.
- Servizi: close_trip, reset_counters, export_trips_csv, add_manual_charge, delete_trip,
  add_maintenance, delete_maintenance. Pulsanti rapidi e notifiche d'esempio.

### Dashboard (8 viste) e temi
- Panoramica (foto auto, sensori Renault, comandi, mappa spostamenti, box Risparmi),
  Viaggi ad albero Anno→Mese→Giorno, Statistiche stile LeapMotor, Ricariche stile app,
  Salute batteria, **Manutenzione**, Extra, Impostazioni.
- **3 temi inclusi** (`/themes`): renault-jaune, renault-blu, renault-luce.
- Logo Renault (marchio di Renault S.A.S., uso descrittivo).
