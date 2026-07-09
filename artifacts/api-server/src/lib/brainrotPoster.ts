import { logger } from "./logger";

const POST_INTERVAL_MS = 30_000;

const PETS = [
  { name: "Cerberus", emoji: "🐕‍🦺" },
  { name: "Dragon Cannelloni", emoji: "🐉" },
  { name: "Meowl", emoji: "🐱" },
  { name: "Skibidi Toilet", emoji: "🚽" },
  { name: "Venuspino", emoji: "🌱" },
  { name: "Kraken", emoji: "🐙" },
  { name: "Ketupat Bros", emoji: "🍚" },
  { name: "La Casa Boo", emoji: "👻" },
  { name: "Pancake and Syrup", emoji: "🥞" },
  { name: "Los Hackers", emoji: "💻" },
  { name: "Tralalero Tralala", emoji: "🦈" },
  { name: "Chimpanzini Bananini", emoji: "🍌" },
  { name: "Bombardiro Crocodilo", emoji: "🐊" },
  { name: "Tung Tung Tung Sahur", emoji: "🥁" },
  { name: "Ballerina Cappuccina", emoji: "☕" },
  { name: "Boneca Ambalabu", emoji: "🪆" },
  { name: "Brr Brr Patapim", emoji: "🌳" },
  { name: "Girafa Celestre", emoji: "🦒" },
];

const RARITIES: Array<{ name: string; weight: number }> = [
  { name: "Normal", weight: 55 },
  { name: "Gold", weight: 25 },
  { name: "Rainbow", weight: 12 },
  { name: "Radioactive", weight: 6 },
  { name: "Secret", weight: 2 },
];

function pickRandom<T>(items: readonly T[]): T {
  const item = items[Math.floor(Math.random() * items.length)];
  if (!item) {
    throw new Error("pickRandom called with an empty array");
  }
  return item;
}

function pickRarity(): string {
  const totalWeight = RARITIES.reduce((sum, r) => sum + r.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const rarity of RARITIES) {
    if (roll < rarity.weight) {
      return rarity.name;
    }
    roll -= rarity.weight;
  }
  return RARITIES[0]!.name;
}

function formatMoneyPerSecond(): string {
  const magnitudes = [
    { suffix: "M", min: 50, max: 999 },
    { suffix: "B", min: 1, max: 20 },
  ];
  const magnitude = pickRandom(magnitudes);
  const value =
    magnitude.min + Math.random() * (magnitude.max - magnitude.min);
  const formatted =
    magnitude.suffix === "B" ? value.toFixed(2) : Math.round(value).toString();
  return `$${formatted}${magnitude.suffix}/s`;
}

function buildEmbed() {
  const pet = pickRandom(PETS);
  const rarity = pickRarity();
  const moneyPerSecond = formatMoneyPerSecond();

  return {
    username: "Zenith",
    embeds: [
      {
        author: { name: "Zenith — 1 pet found" },
        title: `${pet.emoji} ${pet.name}`,
        description: `💰 ${moneyPerSecond} · 🚀 ${rarity}`,
        color: rarityColor(rarity),
        footer: { text: "Zenith • .gg/zenithfinder" },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function rarityColor(rarity: string): number {
  switch (rarity) {
    case "Gold":
      return 0xd4af37;
    case "Rainbow":
      return 0xff66cc;
    case "Radioactive":
      return 0x39ff14;
    case "Secret":
      return 0x1a1a1a;
    default:
      return 0x9a9a9a;
  }
}

async function postBrainrot(webhookUrl: string): Promise<void> {
  const payload = buildEmbed();
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    logger.error(
      { status: response.status, body },
      "Failed to post brainrot pet to Discord webhook",
    );
    return;
  }

  logger.info(
    { pet: payload.embeds[0]?.title },
    "Posted brainrot pet to Discord webhook",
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

  postBrainrot(webhookUrl).catch((err) =>
    logger.error({ err }, "Error posting brainrot pet"),
  );

  setInterval(() => {
    postBrainrot(webhookUrl).catch((err) =>
      logger.error({ err }, "Error posting brainrot pet"),
    );
  }, POST_INTERVAL_MS);

  logger.info(
    { intervalMs: POST_INTERVAL_MS },
    "Brainrot poster started",
  );
}
