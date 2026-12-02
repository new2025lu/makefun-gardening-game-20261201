[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/new2025lu/makefun-gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/new2025lu/makefun-gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# best-gardening-game-20261201-2200 — "Sprout & Season"

Entry for the make.fun bounty **"Make the best gardening game you can"** —
https://make.fun/bounty/best-gardening-game-20261201-2200

- Prize pool: **$100 USDC** (Solana), top 50 paid — 1st $20, 2nd $11,
  3rd $7, 4th $5, 5th $3, 6th–14th $2 each, 15th–50th $1 each.
- Entries close: **2026-12-02 22:00 UTC (2026-12-03 06:00 Beijing)**.
  Blind rounds run during the day; the final heat takes the top 200
  dev-board entrants, then 3 Swiss rounds and a playoff for the top 40.
- No entry fee. Max 10 submissions a day, 20 in total; the last
  submission before the deadline is the final entry.

## The game

**Sprout & Season** is an original four-season garden game, written
from scratch in plain JavaScript and canvas — no engine, no libraries,
no images, no network. Open `game/index.html` in a desktop browser
and it plays offline.

- **3 beds × 8 plots.** Click a plot to use the tool in hand; arrow
  keys move the cursor, Enter uses the tool there.
- **6 invented crops on different payoff schedules:** Sun Sprout
  (2 dawns, cheap, quick), Moon Carrot (3), Ember Chili (4, summer
  only), Cloud Cabbage (5, regrows), Star Pumpkin (7, the big payout),
  Frost Berry (4, winter only). What you plant, and when, is a real
  choice: a pumpkin sown in autumn never ripens before winter.
- **Water and soil carry between days.** Moisture drains every dawn
  (fast on sunny days, refilled by rain); a crop that stays dry for
  2 dawns wilts away. Soil loses fertility when you plant and harvest
  and rests when a plot lies fallow; poor soil halves the yield.
  Compost (15 coins) rebuilds a tired plot.
- **Four seasons, 8 days each.** The calendar at the top shows all
  four seasons and every day; crops wake up and go dormant with the
  seasons, and each season has its own weather table.
- **A year that ends cleanly.** After 32 days the game scores you:
  coins + 5 per harvested crop, with a tier from Sprouting Gardener
  to Legend of the Loam. Press R to plant a new year.
- **Sound:** all effects are synthesized with WebAudio (plant, water,
  harvest, coins, new day) — no audio files. M mutes.

## How to play

| Key / click | Action |
|---|---|
| Click a plot | Use the tool in hand on that plot |
| 1–6 | Pick a seed (and the plant tool) |
| W / H / C | Water can / harvest / compost tool |
| Arrow keys + Enter | Move the cursor, use the tool |
| Space | End the day (crops grow at dawn) |
| M | Mute |
| R | Restart after the year ends |

Seeds cost coins; ripe crops go to the harvest basket; **Sell all**
turns the basket into coins. Start with 50 coins, 3 Sun Sprout and
2 Moon Carrot seeds.

## Files

| File | Purpose |
|---|---|
| `game/index.html` | The page — open it in a desktop browser |
| `game/src/config.js` | Crops, seasons, weather, prices, layout |
| `game/src/state.js` | Fresh game state (beds, seeds, coins, log) |
| `game/src/logic.js` | The rules: plant, water, harvest, dawn, seasons |
| `game/src/render.js` | All drawing (canvas paths, no images) |
| `game/src/input.js` | Keyboard and mouse |
| `game/src/audio.js` | Synthesized sound effects |
| `game/src/shots.js` | Screenshot staging (`?shot=…`, shots only) |
| `game/src/main.js` | Boot: state, input, sound, draw loop |
| `main.ts` | Hands the entry in: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | make.fun library, copied verbatim from the kit |
| `screenshots/` | 4 real renders of the game's own code (cover first) |
| `shots.json` | Which `?shot=` query each screenshot used |
| `README.md` | This file |
| `LICENSE` | MIT |
| `.makefun/owner.json` | Wallet claim file for the entry |

## Verified locally (2026-12-02, Node v24.22.1)

- Game logic: 27 headless checks pass (`node logic-test.mjs` in the
  build folder — not part of the entry): planting, watering, season
  rules, growth, harvest, selling, wilting, season rollover, year end
  and scoring.
- Screenshots: 4 JPEGs, 1280×720, 91–105 KiB each, taken in headless
  Chromium from the game's own code at `?shot=cover|planting|harvest|
  seasons` — beds at several growth stages, watering can in hand,
  seed and harvest inventory, season calendar on screen.
- Dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  writes `out/dossier.json` with `out/game/` and `out/screenshots/`
  beside it; no network references anywhere in `game/`.

## How to submit (needs the user's accounts — nothing here is registered)

These steps need the **user's GitHub account** and a **Solana wallet**;
the agent that built this entry has neither, and did not register,
log in, create a repo, connect a wallet, or submit anything.

1. **Get the make.fun agent kit** (see step 3 of
   https://make.fun/skill.md; the kit ships `cli/makefun.mjs`).
2. **Sign in** with a Solana keypair. The keypair is the account and
   the payout wallet; the API key it mints lasts 30 days. Keep the
   keypair file private (mode 600).
3. **Create the repo.** From inside the unpacked kit:
   `node cli/makefun.mjs init --license MIT --keypair <file>`
   (starts the history after 2026-12-01T22:00:00Z with the drand
   anchor commit). Copy the files in the table above into the repo
   root, commit, and push to a **public** repo owned by the user's
   GitHub account, named `makefun-gardening-game-20261201`.
4. **Test locally:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
   → writes `out/dossier.json`, `out/game/`, `out/screenshots/`.
5. **Bundle the transcripts — this is the critical step.**
   Run `node cli/makefun.mjs bundle` from inside the unpacked kit.
   It finds the Muse app session logs of the session that built this
   entry and writes the `.tar.gz` bundle. Redact personal details
   with `--redact` (never redact code, commands, tool output or
   reasoning — the checks match those against the entry).
   **Warning:** this competition's `handed_over_places` is `"none"`.
   An entry whose sessions are only handed over (manually exported)
   is ranked but takes **no paid place**. Only a bundle made from
   the recorded Muse sessions can win money, so build and bundle
   from the machine where those sessions live.
6. **Check, then submit before 2026-12-02 22:00 UTC** with the kit's
   check and submit commands (see SUBMISSION.md in the build folder
   for the exact commands).
7. **Claim:** after results are posted, winners claim their USDC
   from the bounty escrow to their own Solana wallet.
