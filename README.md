# Zenith Brainrot Bot

Posts a random Secret-tier "Steal a Brainrot" pet to a Discord webhook every 30 seconds,
with a real in-game $/s income (scaled by a randomly rolled mutation) and a matching
transparent-background image.

## Setup

1. `npm install`
2. Set the `DISCORD_WEBHOOK_URL` environment variable to your Discord webhook URL.
3. `npx tsx src/index.ts` (or compile with `tsc` and run the output).

## Structure

- `src/lib/brainrotPoster.ts` — brainrot/mutation data, price calculation, and the
  Discord webhook posting logic (runs on a 30s interval).
- `src/lib/logger.ts` — small pino logger used for status/error logging.
- `src/index.ts` — starts the poster.
- `assets/brainrots/*.png` — transparent-background renders for each brainrot pet.
