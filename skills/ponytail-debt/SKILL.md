---
name: ponytail-debt
description: 'Elenca tutti i commenti `shortcut:` (e i vecchi `ponytail:`) come registro del debito tecnico. Report unico, non modifica nulla. Usa per "elenca le scorciatoie", "che debito c''è", "ponytail debt".'
license: MIT
---

<!-- Adattato da ponytail-debt — https://github.com/DietrichGebert/ponytail — MIT, (c) 2026 DietrichGebert -->

Ogni scorciatoia voluta è marcata con un commento `shortcut: <limite>, <quando aggiornare>`. Questa skill li raccoglie in un registro, così una scorciatoia non diventa permanente senza che nessuno se ne accorga.

## Scansione
Cerca i marcatori, saltando `.git` e tutto ciò che `.gitignore` esclude:

```bash
git grep --no-index --exclude-standard -nE '(#|//|/[*]|%|;) ?(shortcut|ponytail):'
```

(`%` copre MATLAB e LaTeX, `;` assembly e alcuni config. Aggiungi altri prefissi di commento se servono.)

Se il lettore indica una parola sua (`TODO`), cerca quella. Ogni risultato è una riga del registro. Salta i risultati che non sono una scorciatoia (per esempio una nota su una scorciatoia da tastiera).

## Output
Una riga per marcatore, raggruppate per file:

`<file>:<riga>, <cosa è stato semplificato>. limite: <limite indicato>. aggiorna quando: <trigger>.`

Un marcatore senza trigger di aggiornamento prende il tag `senza-trigger`: sono quelli che marciscono in silenzio. Per avere un responsabile per riga: `git blame -L<riga>,<riga>`.

Chiudi con `<N> marcatori, <M> senza trigger.` Nessun risultato: `Nessun debito. Registro pulito.`

Legge e riporta, non modifica nulla. Se il lettore lo chiede, scrive il registro in un file (per esempio `DEBITO.md`).
