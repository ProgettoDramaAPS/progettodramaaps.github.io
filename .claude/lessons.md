# Lessons — Sito Drama APS

Decisioni piccole e reversibili prese in autonomia durante il lavoro, annotate qui
invece di interrompere Paolo per ognuna. Se una scelta va rivista, si cambia qui.

## Fase 1 — scheletro del sito
- Branch principale del repo: `main` (non `master`).
- Deploy GitHub Actions con `withastro/action@v3`, forzando `node-version: 22`
  (di default userebbe Node 20, non più supportato da Astro 7).
- GitHub Pages impostato su "Deploy da GitHub Actions", non da branch.
- Identity git locale del repo: nome "Progetto Drama APS", email
  progettodrama.aps@gmail.com (account associazione, non personale).
- Nome del pacchetto in `package.json`: `progettodramaaps.github.io` (allineato al repo).

## Fase 3 — migrazione iscrizioni
- Il modulo attuale vive nel repo `ProgettoDramaAPS/iscrizioni` (GitHub Pages come
  "project page"), non nel repo del sito nuovo. Le project page oscurano il path
  corrispondente sul sito principale — per questo la nostra `/iscrizioni` non sarà
  visibile finché non disattiviamo quel repo. Decisione da prendere con Paolo,
  non in autonomia, perché è il passaggio più rischioso (URL già in giro).
- Ho copiato testo legale (dichiarazione + informativa privacy) e nomi dei campi
  parola per parola dal modulo attuale, senza parafrasare: sono testi legalmente
  rilevanti, non contenuti discrezionali.
- Cutover eseguito disattivando SOLO le GitHub Pages del repo `iscrizioni`
  (`DELETE repos/.../pages` via gh api), senza cancellare il repo: resta lì come
  backup silenzioso, riattivabile in un minuto in caso di problemi.

## Fase 4 — eventi
- Un evento senza data resta sempre tra i "prossimi" (non lo sappiamo classificare
  come passato). Non è un bug: appena si aggiunge la data, si sposta da solo.
- Il sito è statico: un evento passa da "prossimi" ad "archivio" solo al prossimo
  build/pubblicazione (push), non da solo a mezzanotte. Per ora va bene così: Paolo
  pubblica comunque spesso. Se in futuro servisse l'aggiornamento automatico anche
  senza push, servirebbe un'azione GitHub schedulata — non richiesta ora, da
  proporre solo se serve davvero.

## Fase 5 — prenotazione evento
- **Bug scoperto con clasp**: un deployment Apps Script creato via `clasp create-deployment`
  (API), pur con `"webapp": {"access": "ANYONE_ANONYMOUS", ...}` corretto nel manifest
  `appsscript.json`, risultava comunque "Accesso negato" per chi non è loggato — anche
  dopo redeploy, anche col manifest confermato giusto nell'interfaccia. Soluzione che ha
  funzionato: creare il deployment manualmente dall'editor Apps Script (Deploy > Nuova
  implementazione > Web app > Chiunque). Il deployment "buono" da usare è quello con
  quell'origine; quello creato da clasp è stato cancellato. **Non fidarsi delle
  implementazioni create da clasp per l'accesso pubblico: verificare sempre con una
  richiesta anonima (incognito o curl) prima di considerarle pronte.**
- Il conteggio posti funziona con una richiesta GET normale (fetch, mode cors) dal
  browser verso l'endpoint Apps Script: il redirect automatico verso
  script.googleusercontent.com include `Access-Control-Allow-Origin: *`, quindi la
  risposta è leggibile. L'invio (POST) resta invece in `mode: 'no-cors'`, senza
  poter leggere la risposta — stessa scelta già fatta per le iscrizioni.
- Codice del backend versionato in `sito/apps-script/prenotazioni/` (clasp), a
  differenza del backend iscrizioni che non ha mai avuto un sorgente tracciato
  da nessuna parte (probabilmente scritto a mano nell'editor online).
- Il testo di consenso privacy nel modulo prenotazione era VOLUTAMENTE segnato come
  "provvisorio, non pubblicare": non è un contenuto che decido io, andava scritto dal
  direttivo e aggiunto all'informativa generale prima che un evento reale avesse
  `prenotabile: true`.
- Risolto il 04/09/2026: l'informativa privacy generale (v2.1, approvata dal
  Consiglio Direttivo il 23 luglio 2026, § 5 e § 9) copriva già la partecipazione
  a eventi di persone non socie — nessuno se n'era accorto perché il modulo
  prenotazione era stato scritto prima che quella versione esistesse. Aggiornato
  `PrenotazioneForm.astro` per rimandare a quel testo invece della bozza; versione
  accettata registrata come "2.1" nel campo nascosto `informativaVersione`.
- Sezione eventi passati: titolo cambiato da "Archivio" a "Passati" (richiesta di Paolo, 12/10/2026). "Tanto pe' cantà" (19/9/2026) ci finisce da solo al build, la data è già trascorsa.
- Ripubblicazione notturna: aggiunto `schedule` (cron 00:30 UTC) in deploy.yml, così gli eventi passano a "Passati" da soli. Attivo solo dopo il push su main (12/10/2026).
- I campi vuoti obbligatori prendevano il bordo di errore (rosso) senza essere toccati: in Campo.astro `:invalid:not(:placeholder-shown)` scatta sempre perché nessun campo ha placeholder. Corretto solo nel tema esoterico (global.css); la correzione vera in Campo.astro toccherebbe anche /iscrizioni, da chiedere a Paolo (12/10/2026).
- Bordo rosso dei campi vuoti: rimossa la regola `:invalid` da Campo.astro su richiesta di Paolo, quindi tutti i campi hanno bordo del colore del tema (nero su iscrizioni e Tanto pe' cantà, oro su Soffritto). Rimosso l'override nel tema esoterico, non serve più (12/10/2026).
- Chiusura prenotazioni (31/10/2026): il build notturno delle ~06 UTC trovava la data di Soffritto (mezzanotte UTC) già "passata" e chiudeva le prenotazioni la mattina stessa dell'evento, spostandolo anche tra i "Passati". Aggiunto il campo facoltativo `chiusuraPrenotazioni` (data+ora con fuso) negli eventi: il modulo si chiude da solo nel browser a quell'ora, perché nessun build parte in quel momento. Nella pagina elenco il confronto ora è con l'inizio di oggi, così un evento resta tra i prossimi per tutto il suo giorno. Il backend Apps Script non blocca le prenotazioni dopo l'orario: la chiusura è solo lato pagina.
- Gamenight (01/12/2026): aggiunto agli eventi il campo facoltativo `domandeExtra` (`tesserato`, `livelloGioco`). Le domande compaiono solo negli eventi che le elencano, e l'elenco dei dati nell'informativa del modulo si aggiorna da solo. Nuovo componente condiviso `CampoScelta.astro` per le domande a scelta singola. Il backend prenotazioni salva due colonne in coda (Tesserato, Livello di gioco) e ne scrive le intestazioni se mancano. Nel testo dell'evento, "Prenotazione gradita al link in bio" (pensato per Instagram) è diventato "trovate il modulo qui sotto".
