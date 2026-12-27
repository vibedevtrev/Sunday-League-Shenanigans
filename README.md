# Sunday League Shenanigans

3v3 superpower soccer in space. A browser prototype for testing game feel, built with Three.js.

Open `index.html` in a browser to play. It needs an internet connection for Three.js and fonts.

## Controls

| Action | Input |
|---|---|
| Move | WASD or arrows |
| Shoot | Hold left click or J, then release |
| Air strike | Jump, then shoot when the ball is close |
| Pass, or call for the ball | Tap right click or K |
| High cross, or call for one | Hold right click or K |
| Flick the ball up | F |
| Jump | Space |
| Tackle, or dash with the ball | Shift |
| Ground slam | Shift in the air |
| Black hole, split ball, blink | Q, E, R |
| Auto camera, pause, mute | C, Esc, M |

## Tuning

The numbers that shape the feel are at the top of the script in `index.html`:

- `TUNE`: speeds, jump, cross and flick heights, shot power
- `PLANETS`: `g` is player gravity, `bg` is ball gravity, `grip` is ground traction
- `L`, `W`: half the pitch length and width; `PADS`: jump pad positions

## Tests

```bash
npm install && npx playwright install chromium && npm test
```

The tests check each move, simulate 10 minutes of bot matches per planet, and play a full run.

## Unity port

The game is moving to Unity. See [docs/UNITY_PORT.md](docs/UNITY_PORT.md) for the plan.
