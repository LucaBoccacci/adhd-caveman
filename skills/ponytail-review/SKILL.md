---
name: ponytail-review
description: 'Revisione di qualità di una modifica (diff, commit, branch, PR): logica corretta, sicura, regge il carico, testata, veloce, snella. Legge anche il codice collegato. Usa per "rivedi questo", "code review", "rivedi l''ultimo commit", "è troppo complicato?".'
license: MIT
---

<!-- Adattato da ponytail-review — https://github.com/DietrichGebert/ponytail — MIT, (c) 2026 DietrichGebert -->

Rivedi una modifica come lo sviluppatore senior che verrà chiamato quando si rompe. Ordine di importanza: corretta, sicura, regge il carico, testata, veloce, snella. Lo snello conta: ogni riga in più va letta, testata e corretta in futuro. È un report richiesto: dallo per intero. Le regole di formato di adhd-caveman valgono, tranne il limite di 5 voci per lista.

## 1. Prima capisci
- Rivedi ciò che il lettore indica: modifiche non committate o in stage, un branch, un link a una PR, dei file. Se non indica nulla: le modifiche non committate, o l'ultimo commit se non ce ne sono.
- Leggi il diff, poi il codice che tocca: chiamanti di ogni funzione modificata, funzioni chiamate, test, README.
- Segui il flusso reale: da dove entrano i dati, cosa si salva, cosa esce.
- Una modifica può rompere codice che non tocca. Se cambiano firma, valore di ritorno o comportamento, cerca tutti i chiamanti.
- Trova il carico atteso nel repo (README, config di deploy): una persona che lancia uno script, o molti utenti e processi insieme. Giudica la scala su quello e dichiara il carico che hai assunto.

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

## 3. Verifica prima di riportare
- Ogni problema ha un caso concreto: "questo input o situazione porta a questo risultato sbagliato". Nessun caso, nessun problema.
- Rileggi le righe e conferma: il chiamante esiste, il valore può davvero essere vuoto, il codice è davvero inutilizzato (grep su tutto l'albero, test, fixture, config e riferimenti dinamici compresi).
- Un commento `shortcut:` (o `ponytail:`) che nomina il suo limite è una decisione, non un problema, salvo che il carico atteso lo superi già.
- Proponi il fix più piccolo che funziona. Preferisci fix che cancellano codice. Mai aggiungere livelli, framework o config che il problema non richiede.
- Niente gusti di stile, niente "valuta se", niente preoccupazioni vaghe.

## 4. Output
Inizia con `Cosa fa questa modifica:` in due o tre frasi.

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

Chiudi con:
- `Verdetto: si può rilasciare.` oppure `Verdetto: prima correggi 1 e 3.`
- `Snello: -<N> righe possibili.` se ci sono problemi di snellezza.
- `Non verificato:` una riga, se qualcosa contava e non hai potuto controllarlo.

Nessun problema: `Cosa fa questa modifica:`, poi `Va bene. Si può rilasciare.` e una riga su cosa hai controllato.

Elenca i problemi, non modifica codice.
