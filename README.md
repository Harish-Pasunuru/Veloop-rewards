[![VELOOP Rewards — Score 80 points in 20 seconds to earn 30 demo XP in XP Catcher](./veloop.svg)](https://veloop-rewards-liart.vercel.app/)

# VELOOP Rewards

[**Open the live demo ↗**](https://veloop-rewards-liart.vercel.app/) · [Run locally](#run-locally) · [Review checklist](./SUBMISSION_CHECKLIST.md)

I built this React dashboard during my frontend internship at VELOOP. The part I’d try first is **XP Catcher**. A single round connects the game timer, score, reward animation, level progress and activity history.

`React`  `Vite`  `JavaScript`  `CSS Modules`  `Three.js`  `localStorage`

## Try one round

1. **Check your starting XP** on the dashboard, then open XP Catcher.
2. **Catch falling items** with the basket using a keyboard, mouse or touch. Reach **80 points in 20 seconds**. You can pause, resume or mute the sound.
3. **Check the result.** A win transfers **30 demo XP** to the dashboard. If you miss the target, your XP stays the same. Use **Play Again** for another attempt.
4. **Refresh the page** in the same browser. Check your XP and look for the reward in Recent Activity after a win.

<details>
<summary><strong>What should the counter show?</strong></summary>

Start with 6,420 XP and win one round. The dashboard should show **6,450 XP**. Refreshing should keep that total. The 80 points are the score needed to win the round. Only the 30 XP reward counts toward your level.

</details>

## How the dashboard works

| Activity | Demo behavior |
| --- | --- |
| Watch & Earn | Adds 15 XP and starts a four-hour cooldown that survives a refresh. |
| Daily tasks | Tracks mission progress and claimed rewards. |
| Refer & Earn | Simulates a referral worth 50 XP. |
| XP Catcher | Adds 30 XP on a successful round. |
| Streak XP and Weekly Quest | Shown as coming soon. |

**Choosing a task.** The dashboard greets the user and suggests an available activity based on their progress.

**Tracking progress.** The XP bar animates when a reward arrives. An interactive roadmap shows level milestones. Crossing a threshold triggers a level-up celebration, with checks to prevent duplicate milestones.

**Reviewing activity.** Recent Activity updates as rewards arrive. Category filters separate game rewards, other earning activity and level milestones. An empty state explains when there’s nothing to show.

> **Demo scope**  
> All XP, viewing activities and referrals are simulated. The prototype has no live ads, verified referrals, payments or real financial rewards. The roadmap uses demo values because some original thresholds and reward details could not be verified.

## Frontend decisions

- **Saved progress.** Browser `localStorage` keeps XP, level progress, recent activity, claims, daily missions and cooldowns. Clearing site data removes that browser’s saved progress. A production reward system would need server-side validation.
- **Loading cost.** XP Catcher and the level-up celebration load on demand. The production build splits out Three.js dependencies.
- **Responsive layout.** The dashboard uses the assignment’s navy background (`#161827`), gold accents and Inter with system font fallbacks. Spacing, typography and scroll-aware bottom navigation adapt across laptops, desktops, tablets, Android and iOS phones.
- **Interaction states.** Keyboard navigation, visible focus indicators, touch controls and reduced motion sit alongside loading, empty and error states.

<details>
<summary><strong>What changed after mentor feedback?</strong></summary>

I redesigned the achievement badges and level roadmap, adjusted spacing and typography on smaller screens, and added personalized suggestions for the next activity. I also revised the victory screen and XP transfer animation so players can follow a reward back to the dashboard. The activity feed gained category filters, and I refined interaction feedback and production loading behavior.

</details>

<details>
<summary><strong>Full stack and project structure</strong></summary>

| Area | Tools |
| --- | --- |
| Components and logic | React, JavaScript ES6+ |
| Layout and motion | CSS3, CSS Modules, Bootstrap, Lucide React |
| 3D graphics | Three.js, React Three Fiber, Drei |
| Local persistence | Browser localStorage |
| Development and quality | Vite, Oxlint, Prettier |
| Version control and deployment | Git, GitHub, Vercel |

- [src/components/](./src/components/) contains reusable UI components.
- [src/data/](./src/data/), [src/hooks/](./src/hooks/) and [src/utils/](./src/utils/) group data, hooks and helpers.
- [src/App.jsx](./src/App.jsx) brings the dashboard together.
- Styles in `src/` include `App.module.css`, `index.css`, `phase2.css`, `phase5.css` and `navigation.css`.
- [public/](./public/) holds static assets. [tests/](./tests/) contains automated tests.
- [package.json](./package.json) and [vite.config.js](./vite.config.js) define scripts, dependencies and build settings.

</details>

## Run locally

With Git, Node.js and npm installed, run the following commands.

```bash
git clone https://github.com/Harish-Pasunuru/Veloop-rewards.git
cd Veloop-rewards
npm install
npm run dev
```

Open the URL printed by Vite, usually [http://localhost:5173](http://localhost:5173).

### Checks and production preview

Run these from the project folder in a second terminal.

```bash
npm run lint
npm run test
npm run build
npm run preview
```

<details>
<summary><strong>Manual review checklist</strong></summary>

- Compare XP totals before and after a win and a missed target.
- Pause and resume a round. Check scoring, the countdown and reward animation.
- Cross a level threshold and check that the milestone appears only once.
- Refresh during a cooldown and confirm that the reward remains unavailable.
- Filter activity by category and check empty, loading and error states.
- Try keyboard and touch navigation on small and large screens. Check focus visibility and reduced motion.

</details>

## Planned work

- Add authentication, a backend and a database for verified referrals, server-side reward checks and real reward processing.
- Explore Daily Spin, Mystery Box rewards, weekly challenges and leaderboards.
- Complete the wallet and profile screens.

---

**[Pasunuru Harish](https://github.com/Harish-Pasunuru)** · Frontend Development Intern at VELOOP
