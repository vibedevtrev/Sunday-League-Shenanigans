# Unity port plan

Goal: recreate the browser prototype in Unity with the same feel, **before adding any features**.
`index.html` is the source of truth. If this file and the code disagree, follow the code.

## Decisions

- Put the Unity project in `unity/` in this repo. Keep `index.html` playable for side-by-side comparison.
- Use the newest Unity 6 LTS editor already installed, with URP and the Input System package.
- Target PC first (keyboard and mouse), then add a controller. Touch controls are not needed in the port.
- Single player with bots only. Online play is out of scope.
- Build the scene, characters and pitch from code or simple prefabs. Characters are primitive shapes for now.

## Keep the physics custom

The feel comes from a hand-written simulation, not a physics engine. Port `step()` as plain C# and move
transforms from it. Do not use Rigidbody for the ball or players.

- `step()` runs at a fixed 90 steps per second, separate from rendering. Interpolate visuals between steps.
- Player gravity (`g`) and ball gravity (`bg`) are separate, per planet.
- Hit pause (`stop`) halts the simulation. Slow motion (`slow`) scales the time fed into it.
- Three.js is right-handed and the player attacks towards -Z. Unity is left-handed. Convert once, by
  negating Z, so the player attacks towards +Z. Check left/right aim and spin afterwards.

## Suggested scripts

| Script | Ported from |
|---|---|
| `Tuning`, `PlanetData`, `UpgradeData` (ScriptableObjects) | `TUNE`, `PLANETS`, `UPS`, `CD`, pitch constants |
| `MatchSim` | `step`, `kickoff`, `scored`, `wall` |
| `PlayerState`, `BallState` | `mkPlayer`, `mkBall` |
| `PlayerActions` | `shoot`, `strike`, `lob`, `pass`, `flick`, `slam`, `tackle`, `power` |
| `BotBrain` | `bot`, `go`, `steer` |
| `RunManager` | `run`, `choose`, `take`, `end` |
| `FollowCamera` | camera code in `draw` (mouse and auto modes) |
| `Feedback` | `impact`, `ringAt`, `burst`, `thump`, `snd`, `noise` |
| `Hud` | score, power cooldowns, charge bar, ball arrow, upgrade cards, menus |

## Order of work

1. Project, pitch, player movement and camera. Compare with the browser version.
2. Ball: dribble, charged shot, walls, goals, and all of `Feedback`. Stop here and let the owner judge the feel.
3. Passing, high crosses, flick, air strike, slam, jump pads.
4. Bots and tackling.
5. Three powers, upgrades, three planets, menus and win/lose flow.

Commit after each stage, and have the owner play it before moving on.

## Matching checks

Port the checks in `tests/play.js` as Unity Edit Mode tests against `MatchSim`:

- Flick peaks at about 6 m, a cross at about 9 m, and a jump pad launch at about 7 m.
- A cross comes down within 3 m of a standing target.
- An air strike leaves at over 45 m/s and scores from 28 m against an empty goal.
- A slam stuns nearby opponents and pops up a loose ball.
- Ten simulated minutes of bots per planet: goals are scored, the ball never leaves the arena, and it is
  never loose for 30 seconds or more.

## Known state of the prototype

- The owner found the first version floaty with almost no impact. The current version is the rework, and
  they have not yet said whether the impact is right. Keep `Feedback` and `Tuning` easy to adjust.
- Bots rarely attempt air strikes.
- In bot-only matches the first planet is easy, the second is moderate and the third is slightly against the player.
