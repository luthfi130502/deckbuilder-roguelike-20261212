// Lantern of the Drowned Vault — hand-in program.
// Copies the static game and its screenshots into the output directory and
// writes the dossier the judge reads, using the kit library unchanged.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function clearDirectoryContents(dir: string): void {
  // The grader owns /output itself; only its contents are ours to replace.
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTreeInto(sourceName: string): void {
  const source = join(repoRoot, sourceName);
  if (!existsSync(source)) {
    throw new Error(`missing ${sourceName}/ in the repository`);
  }
  cpSync(source, join(outputDir, sourceName), { recursive: true });
}

function handInTheGame(): void {
  clearDirectoryContents(outputDir);
  copyTreeInto("game");
  copyTreeInto("screenshots");
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(`handed in game/ + screenshots/ + dossier.json (${dossier.length} bytes)`);
}

handInTheGame();
