# VELOOP Rewards — Level-Up Dashboard

A responsive React frontend prototype for the VELOOP internship assignment. The dashboard combines level progression, achievement badges, a skill-based mini-game and daily demo rewards in a compact navy-and-gold interface.

## Run locally

Use a Node.js version supported by Vite 8 (Node 22.12+ recommended, or a supported newer release).

```bash
npm install
npm test
npm run dev
```

Open the terminal's local URL at `/Lvl-Dashboard` (normally `http://localhost:5173/Lvl-Dashboard`). Run `npm install` first to synchronize the supplied lockfile with Bootstrap and Popper; commit the refreshed lockfile.

## Features

- Eight progression levels, animated XP counter and progress bar, next milestone and reward preview.
- Responsive dashboard, metallic badges, premium motion and scroll-aware bottom navigation.
- XP Catcher: 20-second skill challenge, score tracking, basket catch animation, pause, replay and demo reward claim.
- Daily missions, centered claim dialog and read-once notification dropdown.
- Recent activity filters, level-up celebration and browser-local progress persistence.
- Loading skeletons, empty activity state and error recovery interface.
- Reduced-motion styling and keyboard controls.

## Demo mission configuration

| Mission | XP |
| --- | ---: |
| Visit dashboard | 10 |
| Complete first game | 20 |
| Reach 80 points | 25 |
| Explore levels | 10 |
| Total | 65 |

Reward values are configurable demo values, not official reward policy.

## Technology and structure

React, Vite, Bootstrap utilities, CSS Modules, Lucide React and browser localStorage.

- `src/components/`: dashboard, navigation, game, activity, badges and UI states.
- `src/hooks/`: progression, daily missions, activity and animation state.
- `src/data/`: level thresholds, mission values and dashboard configuration.
- `public/`: original SVG illustrations and icons.
- `tests/`: automated core logic tests.
- `vercel.json`: deployment rewrite for `/Lvl-Dashboard`.

## Build and deploy

```bash
npm run build
npm run preview
```

For Vercel, import the GitHub repository, select Vite, use `npm run build` and output directory `dist`. Verify the deployed `/Lvl-Dashboard` route. No backend credentials are needed for this prototype.

## Verification and screenshots

The core logic suite passed 10 tests during packaging. The final compact version still requires a fresh local production build and browser checks at 320, 768, 1280, 1440 and 1920 pixels. Test reward claims, refresh persistence, notification read status, game controls and navigation. The earlier successful build was for a previous version.

Normal mode hides developer preview controls. Open `/Lvl-Dashboard?demo=1` to capture loading, empty and error states. Capture desktop, tablet, mobile, game start/gameplay/result and level-up celebration screenshots; add actual captures before submission.

## Scope and limitations

This is a frontend demo, not a real wallet or financial reward service. XP and missions use localStorage, not server-side validation. Wallet/Profile and unsupported earning features are placeholders; existing external earning routes require confirmation against the original platform. The loading state is simulated. Official artwork and backend integrations are not supplied. No real rewards or transactions are issued.
