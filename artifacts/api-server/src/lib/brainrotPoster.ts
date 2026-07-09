import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { logger } from "./logger";

const POST_INTERVAL_MS = 30_000;

// After bundling, this module runs from dist/index.mjs, so assets copied
// to the sibling `assets/` directory (see build.mjs) resolve one level up.
const ASSETS_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../assets/brainrots",
);

// Secret-tier brainrots from Steal a Brainrot, with their real in-game
// income (visible in-game as "$/s") sourced from public game guides.
const SECRET_BRAINROTS = [
  { name: "Hydra Dragon Cannelloni", dps: 350_000_000, file: "hydra-dragon-cannelloni.webp" },
  { name: "Headless Horseman", dps: 325_000_000, file: "headless-horseman.webp" },
  { name: "Dragon Gingerini", dps: 300_000_000, file: "dragon-gingerini.webp" },
  { name: "Dragon Cannelloni", dps: 250_000_000, file: "dragon-cannelloni.webp" },
  { name: "La Supreme Combinasion", dps: 200_000_000, file: "la-supreme-combinasion.webp" },
  { name: "Cerberus", dps: 175_000_000, file: "cerberus.webp" },
  { name: "Popcuru and Fizzuru", dps: 170_000_000, file: "popcuru-and-fizzuru.webp" },
  { name: "Capitano Moby", dps: 160_000_000, file: "capitano-moby.webp" },
  { name: "Cooki and Milki", dps: 155_000_000, file: "cooki-and-milki.webp" },
  { name: "Burguro and Fryuro", dps: 150_000_000, file: "burguro-and-fryuro.webp" },
  { name: "Ketupat Bros", dps: 145_000_000, file: "ketupat-bros.webp" },
  { name: "Reinito Sleighito", dps: 140_000_000, file: "reinito-sleighito.webp" },
  { name: "La Secret Combinasion", dps: 125_000_000, file: "la-secret-combinasion.webp" },
  { name: "Fragrama and Chocrama", dps: 100_000_000, file: "fragrama-and-chocrama.webp" },
  { name: "La Casa Boo", dps: 100_000_000, file: "la-casa-boo.webp" },
  { name: "Spooky and Pumpky", dps: 80_000_000, file: "spooky-and-pumpky.webp" },
  { name: "Los Spaghettis", dps: 70_000_000, file: "los-spaghettis.webp" },
  { name: "Spaghetti Tualetti", dps: 60_000_000, file: "spaghetti-tualetti.webp" },
  { name: "Garama and Madundung", dps: 50_000_000, file: "garama-and-madundung.webp" },
  { name: "Los Primos", dps: 31_000_000, file: "los-primos.webp" },
] as const;

type SecretBrainrot = (typeof SECRET_BRAINROTS)[number];

// Every mutation from Steal a Brainrot with its exact income multiplier.
// Weight controls how often each shows up here, mirroring how rare each
// mutation is in-game (Default is the most common, Phantom the rarest).
const MUTATIONS = [
  { name: "Default", multiplier: 1, weight: 400 },
  { name: "Gold", multiplier: 1.25, weight: 200 },
  { name: "Diamond", multiplier: 1.5, weight: 120 },
  { name: "Bloodrot", multiplier: 2, weight: 80 },
  { name: "Celestial", multiplier: 4, weight: 50 },
  { name: "Candy", multiplier: 4, weight: 50 },
  { name: "Lava", multiplier: 6, weight: 30 },
  { name: "Galaxy", multiplier: 7, weight: 20 },
  { name: "Yin Yang", multiplier: 7.5, weight: 15 },
  { name: "Radioactive", multiplier: 8.5, weight: 12 },
  { name: "Cursed", multiplier: 9, weight: 10 },
  { name: "Rainbow", multiplier: 10, weight: 5 },
  { name: "Divine", multiplier: 10, weight: 4 },
  { name: "Cyber", multiplier: 11, weight: 3 },
  { name: "1 Year", multiplier: 11.5, weight: 2 },
  { name: "Phantom", multiplier: 12, weight: 1 },
] as const;

function pickRandom<T>(items: readonly T[]): T {
  const item = items[Math.floor(Math.random() * items.length)];
  if (!item) {
    throw new Error("pickRandom called with an empty array");
  }
  return item;
}

function pickMutation(): (typeof MUTATIONS)[number] {
  const totalWeight = MUTATIONS.reduce((sum, m) => sum + m.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const mutation of MUTATIONS) {
    if (roll < mutation.weight) {
      return mutation;
    }
    roll -= mutation.weight;
  }
  return MUTATIONS[0];
}

function formatDollarsPerSecond(dps: number): string {
  if (dps >= 1_000_000_000) {
    return `${(dps / 1_000_000_000).toFixed(2)}B/s`;
  }
  return `${(dps / 1_000_000).toFixed(0)}M/s`;
}

async function postBrainrot(webhookUrl: string): Promise<void> {
  const brainrot: SecretBrainrot = pickRandom(SECRET_BRAINROTS);
  const mutation = pickMutation();
  const mutatedDps = Math.round(brainrot.dps * mutation.multiplier);
  const imageBuffer = await readFile(path.join(ASSETS_DIR, brainrot.file));

  const payloadJson = JSON.stringify({
    username: "Zenith",
    embeds: [
      {
        author: { name: "Zenith — 1 pet found" },
        title: brainrot.name,
        description: `💰 ${formatDollarsPerSecond(mutatedDps)} · 🚀 ${mutation.name}`,
        color: 0xffd700,
        thumbnail: { url: `attachment://${brainrot.file}` },
        footer: { text: "Zenith • .gg/zenithfinder" },
        timestamp: new Date().toISOString(),
      },
    ],
  });

  const form = new FormData();
  form.append("payload_json", payloadJson);
  form.append(
    "files[0]",
    new Blob([imageBuffer], { type: "image/webp" }),
    brainrot.file,
  );

  const response = await fetch(webhookUrl, { method: "POST", body: form });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    logger.error(
      { status: response.status, body },
      "Failed to post brainrot pet to Discord webhook",
    );
    return;
  }

  logger.info(
    { pet: brainrot.name, mutation: mutation.name, dps: mutatedDps },
    "Posted secret brainrot pet to Discord webhook",
  );
}

export function startBrainrotPoster(): void {
  const webhookUrl = process.env["DISCORD_WEBHOOK_URL"];

  if (!webhookUrl) {
    logger.warn(
      "DISCORD_WEBHOOK_URL is not set; brainrot poster will not run.",
    );
    return;
  }

  const run = () => {
    postBrainrot(webhookUrl).catch((err) =>
      logger.error({ err }, "Error posting brainrot pet"),
    );
  };

  run();
  setInterval(run, POST_INTERVAL_MS);

  logger.info({ intervalMs: POST_INTERVAL_MS }, "Brainrot poster started");
}
