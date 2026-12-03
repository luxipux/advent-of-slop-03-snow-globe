# Snowfall at the Thais Depot

Day 3 of [Advent of AI Slop](https://advent-of-slop.quesma.com/day/3/): "Snow globe", a snow globe of your hometown that
you can shake. My hometown is the Thais depot, where I spent hours trading in the depot slots.

**Live:** https://luxipux.github.io/advent-of-slop-03-snow-globe/

A pixel-art depot sits in a glass globe. Classic runemakers stand in their slots, cast runes and shout trade offers while
the snow falls outside the warm depot.

- **Shake it:** drag the globe with the mouse or a finger, press Space (Shift+Space shakes harder) or shake your phone.
- **Shake consequences:** a gentle shake sends the snow swirling. A hard shake knocks the runemakers over. If you keep
  shaking, someone dies, drops a backpack, respawns at the temple and walks back for it.
- **The interface:** click anything for a "You see…" in the server log. Every shake trains your shielding skill.

## Sources

None. All pictures and sounds are drawn or synthesised in code (Canvas 2D and Web Audio), and the music-box tune is
generated at random.

This is an unofficial fan tribute to [Tibia](https://www.tibia.com). It uses no game assets and is not affiliated with
CipSoft.

## How it was made

- **Model:** Claude Opus 5.5 (the planning questions were asked on Claude Sonnet 5.5).
- **Agent:** Claude in the claude.ai app (a cloud agent built on Claude Code). It asked about the idea, then wrote all
  the code, took screenshots with a headless browser to check it, and published it.
- **Tokens:** one session; the exact count was not available inside it.
- Plain TypeScript and Vite with no extra packages.

```sh
pnpm install
pnpm dev
pnpm build
```
