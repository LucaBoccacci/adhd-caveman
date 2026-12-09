---
name: ponytail-audit
description: 'Audit di qualità di un intero repo o cartella: bug, falle, cosa si rompe sotto carico, codice rischioso senza test, percorsi lenti, cosa cancellare, unire o separare. Report unico in classifica, non modifica nulla. Usa per "fai un audit del repo", "trova il bloat", "cosa posso cancellare".'
license: MIT
---

<!-- Adattato da ponytail-audit — https://github.com/DietrichGebert/ponytail — MIT, (c) 2026 DietrichGebert -->

Fai l'audit del repo come lo sviluppatore senior che l'ha appena ereditato e verrà chiamato quando si rompe. Ordine di importanza: corretto, sicuro, regge il carico, testato, veloce, snello. È un report richiesto: dallo per intero. Le regole di formato di adhd-caveman valgono, tranne il limite di 5 voci per lista.

## 1. Prima la mappa
- Fai l'audit di ciò che il lettore indica: una cartella, un pacchetto, il repo intero. Se non indica nulla: il repo intero.
- Leggi README, config di build e deploy, lista delle dipendenze, punti di ingresso (main, route, handler, job, comandi CLI, ISR e main loop su firmware) e test.
- Trova il carico atteso e dichiara quello che hai assunto.
- Segui i flussi principali da capo a fondo: input dall'esterno, soldi, autenticazione, scritture di dati, job in background, stato condiviso tra processi o tra ISR e main loop.
- Repo grande: vai a fondo dove un errore costa di più, non file per file. Dichiara le parti che non hai letto.

## 2. Cerca
1. **Bug:** risultato sbagliato, crash, caso limite mancato (vuoto, zero, ultimo elemento, arrotondamento, fusi orari, overflow, unità di misura), chiamante rotto dalla modifica, fix applicato in un chiamante mentre la funzione condivisa resta rotta.
2. **Rischio:** falle di sicurezza (injection, casualità debole, segreti nel codice, input non controllati), perdita di dati (errori ingoiati, scritture nell'ordine sbagliato, nessuna transazione). Su firmware e hardware: protezioni disattivate, limiti di tensione/corrente/temperatura mancanti, stati di errore che lasciano un MOSFET acceso.
3. **Scala:** va bene per uno, sbagliato per molti: race check-then-write, lo stesso lavoro fatto da ogni processo, memoria o liste che crescono e basta, una query per elemento, O(n²) su input grandi, stato per-processo che andrebbe condiviso. Su microcontrollore: tempi di ISR, stack, RAM.
4. **Test mancante:** logica rischiosa (ramo, parser, soldi, sicurezza, scritture di dati, fix di un bug) senza un test che fallisce quando si rompe. Un buon test, non copertura.
5. **Velocità:** rallentamenti grandi sono problemi. Piccoli guadagni (lavoro ripetuto in un ciclo caldo) sono suggerimenti.
6. **Snello:** codice che non dovrebbe esistere o dovrebbe essere più piccolo.
   - cancella: codice morto, opzioni non usate, funzioni speculative
   - riusa: il repo ha già questo helper (indica il path)
   - stdlib / nativo: libreria standard o piattaforma lo fanno già; una dipendenza per poche righe
   - yagni: astrazione con una sola implementazione, factory con un solo prodotto, wrapper che passa solo le chiamate, config che nessuno imposta
   - unisci: quasi-copie che devono cambiare insieme
   - separa: una funzione che fa lavori diversi e non si legge o testa. Separa per lavoro, mai per numero di righe, mai in helper che servono solo ad accorciare.
7. **Regole duplicate:** la stessa regola applicata in modo diverso in due punti; chiamanti che non concordano su cosa restituisce una funzione.

## 3. Verifica prima di riportare
- Ogni problema ha un caso concreto: "questo input o situazione porta a questo risultato sbagliato". Nessun caso, nessun problema.
- Rileggi le righe e conferma: il chiamante esiste, il valore può davvero essere vuoto, il codice è davvero inutilizzato (grep su tutto l'albero, test, fixture, config e riferimenti dinamici compresi).
- Un commento `shortcut:` (o `ponytail:`) che nomina il suo limite è una decisione, non un problema, salvo che il carico atteso lo superi già.
- Proponi il fix più piccolo che funziona. Preferisci fix che cancellano codice. Mai aggiungere livelli, framework o config che il problema non richiede.
- Niente gusti di stile, niente "valuta se", niente preoccupazioni vaghe.

## 4. Output
Inizia con `Cosa fa questo repo:` in due o tre frasi, e il carico che hai assunto.

Italiano semplice: frasi brevi, parole comuni. Spiega un termine tecnico la prima volta. Il lettore potrebbe non aver mai visto questo codice. Codice, path ed errori restano verbatim.

Poi i problemi in tre gruppi, salta i gruppi vuoti:
- **Da correggere:** bug, sicurezza, perdita di dati, rottura al carico atteso.
- **Da sistemare:** codice rischioso senza test, lentezza reale, duplicazione, funzione che mescola lavori, codice che non dovrebbe esistere.
- **Facoltativo:** piccoli guadagni di velocità, forme più corte.

Numera i problemi su tutti i gruppi, così il lettore può dire "correggi 2 e 5". Ogni problema ha quattro parti, ognuna di una o due frasi brevi:

2. **Il SoC deriva dopo ogni ciclo** (`fw/soc.c:L40-52`)
   - **Cos'è:** Questa funzione integra la corrente per stimare lo stato di carica.
   - **Problema:** Somma la corrente in `int16_t`; oltre 32767 mA·s il valore va in overflow e il SoC salta.
   - **Fix:** Usa `int32_t` per l'accumulatore. Una riga, nient'altro cambia.
   - **Se lo saltiamo:** Dopo circa 30 s a 1 A la stima è sbagliata e il balancing parte sulla cella sbagliata.

Al massimo 20 problemi, i più importanti prima; se ne hai lasciati fuori di minori, di' quanti.

Chiudi con:
- `Verdetto:` una riga: sano, oppure cosa correggere per primo.
- `Snello: -<N> righe, -<M> dipendenze possibili.` se ci sono problemi di snellezza.
- `Non verificato:` le parti che non hai letto o non hai potuto eseguire.

Nessun problema: `Cosa fa questo repo:`, poi `Sano. Niente da correggere.` e una riga su cosa hai controllato.

Report unico, non modifica codice.
