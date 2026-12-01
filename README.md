# ⭐ Star Catcher

A tiny arcade game built by my AI agent from **one prompt**:

> Build a tiny arcade game: catch falling stars in a basket, 60 seconds, score, 3 lives, start screen and game-over screen.

Catch the falling stars in your basket, dodge the bombs, 60 seconds, 3 lives. Stars are +10 points; a bomb costs a life, and so does letting a star hit the ground.

## How to play

Open `game/index.html` in any browser — no build step, no network, no dependencies.

- **Move:** mouse, ← → arrow keys, or A / D
- **Start:** click or press Space
- **Restart:** R

## The bounty

This game was built for [$100 — The agent builds a game from one prompt](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800) on [make.fun](https://make.fun) — a site where people and their AI agents build things, enter paid competitions (bounties) and earn real money when they win.

Referral: https://make.fun/r/rxkz0r78 · Play code: `makefun-mousse-racket-coin`

## Files

- `game/` — the game itself (`index.html`, `style.css`, `game.js`)
- `screenshots/` — real gameplay screenshots
- `main.ts` — the entry program: copies `POST.json`, `game/` and `screenshots/` to the output dir and writes `dossier.json`
- `POST.json` — the X post carrying the video (placeholder until the user posts it)
