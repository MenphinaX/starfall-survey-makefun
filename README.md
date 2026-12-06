# Starfall Survey

A space exploration game for the make.fun bounty "Make the best space
exploration game" (https://make.fun/bounty/best-space-exploration-game-20261204-1200).

Pilot the survey ship KSV Meridian across twelve uncharted star systems.
Hold inside a planet's orbit ring to scan it, salvage derelicts and
anomalies, refuel and repair at depots, and chart every system before the
forty-sol survey window closes. Fuel and hull make every route a decision:
the far systems pay the most science, if you can get home.

Play: serve `game/` with any static file server and open `index.html`.
Controls: W thrust, A/D turn, S brake, hold the mouse to steer and burn,
M for the star chart, F for depot service.

`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` with the vendored make.fun library.
MIT licensed; standard library only, no network.
