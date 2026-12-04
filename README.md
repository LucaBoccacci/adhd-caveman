# adhd-caveman

Stile di risposta personale per Claude Code:
- **Advisor**: verità scomoda in prima riga, tag di confidenza `[Certain]`/`[Likely]`/`[Guessing]`.
- **Struttura** da [i-have-adhd](https://github.com/ayghri/i-have-adhd): prossima azione per prima, passi numerati, stato ripetuto.
- **Compressione** da [caveman](https://github.com/JuliusBrussee/caveman): frasi corte, payload verbatim, solo diff.

## Installazione (su ogni macchina)

```bash
claude plugin marketplace add <utente-github>/adhd-caveman
claude plugin install adhd-caveman@adhd-caveman
```

Riavvia Claude Code. Le regole si caricano da sole a ogni sessione (richiede Node.js nel PATH).

## Aggiornare

```bash
claude plugin marketplace update adhd-caveman
```

## Spegnere

- Per una sessione: scrivi `normal mode`.
- Su una macchina: crea `~/.claude/.adhd-caveman-off` (Windows: `%USERPROFILE%\.claude\.adhd-caveman-off`).
- Attivazione manuale senza hook: `/adhd-caveman`.

## Licenze

MIT per questo repo. Vedi `NOTICE` per i progetti da cui deriva (MIT e Apache 2.0).
