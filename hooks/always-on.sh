#!/usr/bin/env sh
# SessionStart hook: inietta le regole di adhd-caveman a inizio sessione.
# POSIX sh puro: gira in Git Bash (Windows), macOS e Linux, senza Node.
# Attivo di default. Per spegnerlo su una macchina: crea
# $CLAUDE_CONFIG_DIR/.adhd-caveman-off (default ~/.claude/.adhd-caveman-off).
# Non blocca mai l'avvio: qualsiasi errore esce con 0.
# Basato sull'hook di i-have-adhd (MIT, (c) 2026 Ayoub Ghriss).

claude_dir="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
off_flag="$claude_dir/.adhd-caveman-off"
[ -f "$off_flag" ] && exit 0

script_dir=$(dirname -- "$0")
skill_path="$script_dir/../skills/adhd-caveman/SKILL.md"
[ -f "$skill_path" ] || exit 0

# Rimuove il frontmatter YAML iniziale (--- ... ---).
body=$(awk '
  NR == 1 && /^---[[:space:]]*\r?$/ { fm = 1; next }
  fm && /^---[[:space:]]*\r?$/      { fm = 0; next }
  !fm { print }
' "$skill_path") || exit 0

printf 'ADHD-CAVEMAN ATTIVO (always-on). Le regole sotto valgono per ogni risposta. "normal mode" lo spegne per questa sessione; crea %s per spegnerlo su questa macchina.\n\n%s\n' "$off_flag" "$body"
exit 0
