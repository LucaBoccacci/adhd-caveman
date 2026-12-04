// SessionStart hook: inietta le regole di adhd-caveman a inizio sessione.
// Attivo di default. Per spegnerlo su una macchina: crea il file
// $CLAUDE_CONFIG_DIR/.adhd-caveman-off (default ~/.claude/.adhd-caveman-off).
// Non blocca mai l'avvio: qualsiasi errore esce con 0.
// Basato sull'hook di i-have-adhd (MIT, (c) 2026 Ayoub Ghriss).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

try {
  const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), ".claude");
  const offFlag = path.join(claudeDir, ".adhd-caveman-off");
  if (fs.existsSync(offFlag)) process.exit(0);

  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const skillPath = path.join(scriptDir, "..", "skills", "adhd-caveman", "SKILL.md");
  if (!fs.existsSync(skillPath)) process.exit(0);

  const body = fs
    .readFileSync(skillPath, "utf8")
    .replace(/^---[^\S\r\n]*\r?\n[\s\S]*?\r?\n---[^\S\r\n]*(?:\r?\n|$)/, "")
    .replace(/(?:\r?\n)+$/, "");

  process.stdout.write(
    "ADHD-CAVEMAN ATTIVO (always-on). Le regole sotto valgono per ogni risposta. " +
      '"normal mode" lo spegne per questa sessione; ' +
      `crea ${offFlag} per spegnerlo su questa macchina.\n\n${body}\n`,
  );
} catch {
  process.exit(0);
}
