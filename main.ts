// Writes the judged artifact: a short Node program (main.mjs) that
// deduplicates CSV rows. The program text is the entry; it must stay
// within the 1-1000 character gate, so it is kept lean below.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const program = `// main.mjs - fast CSV dedupe: /input/<id>.in -> /output/<id>.out. Header once,
// unchanged; exact duplicate data rows dropped, first occurrence and order kept;
// whole lines compared, so quoted fields need no parsing. One trailing empty
// line ignored; output lines end in a newline. One pass, one Set add per row.
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from "node:fs";
mkdirSync("/output", {recursive: true});
for (const name of readdirSync("/input")) {
  if (!name.endsWith(".in")) continue;
  let text = readFileSync("/input/" + name, "utf8");
  if (text.endsWith("\\n")) text = text.slice(0, -1);
  const lines = text.split("\\n");
  if (lines.at(-1) === "") lines.pop();
  const seen = new Set(), out = [];
  for (let i=0; i<lines.length; i++) {
    const row = lines[i], n = seen.size;
    if (i) seen.add(row);
    if (!i || seen.size > n) out.push(row);
  }
  writeFileSync("/output/" + name.slice(0, -3) + ".out",
    out.length ? out.join("\\n") + "\\n" : "");
}
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), program);
