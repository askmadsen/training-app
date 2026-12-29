# TODO: Training app

[Guide](README.md) · [How it is built](docs/DEVELOPMENT.md) · [The plan](training-app-plan.md) · [Drawings](docs/mockups/README.md)

Version 1 is built (28 Dec 2026).

## The way to GitHub

**Ready**

- [x] The app is built: lifting, running, stretching, My week, stats and backup
- [x] All automatic tests pass, with made-up data
- [x] Guide with real pictures
- [x] Licence: MIT
- [x] Decided: a public repository
- [x] The name: **Training App**, in the app, the guide and the pictures

**You, from 29 Dec**

- [x] **Test Garmin** on the PC: it fetches runs (29 Dec 2026)
- [x] **Set up the connector on Cloudflare,** from the PC (29 Dec 2026)
- [ ] Send me what **What does Garmin give?** shows, but never your Garmin key
- [ ] **Try [stretching](README.md#12-stretching):** are the drawings clear, and is 10 seconds enough to get ready?
- [ ] **Read the [guide](README.md)** and approve it, or say what to change
- [x] **Make the repository on GitHub,** with Pages turned on. The app is online (29 Dec 2026)

**Me, when you have approved**

- [ ] Fix what the Garmin test shows
- [ ] Push, and check that it builds and that the page opens

**Together, when it is online**

- [ ] Link the phone by scanning, and try the *Open Cloudflare* button
- [ ] iPhone and Android: add to the home screen, log a workout in flight mode, try the sound of both timers, add *My week* to the calendar
- [ ] Use it for two weeks in the gym
- [ ] Look at the machines: kilos, pounds or blocks, and does each have a number?

## Questions that can wait

They are [in the plan](training-app-plan.md#still-to-decide): front page, more weight, Garmin watch, gyms, colours, language and the server.

## Ideas

- [ ] Choose from the [10 drawn ideas](docs/mockups/README.md#more-ideas)
- [ ] Phone and PC in step by themselves
- [ ] Pictures of Garmin's and Cloudflare's own pages in the guide
- [ ] Make the page for one run cleaner, once real runs are in it

### More statistics (chosen after some weeks of use)

All of it can be drawn from what the app already saves. Size: S = small, M = medium. Suggested order:

| | Idea | What you see | Size |
|---|---|---|---|
| [ ] | **This year against last year** | Two lines for kilometres since 1 January, so you see at once if you are ahead. The same for workouts | S |
| [ ] | **Strength over time** | Your main lifts in one graph, in percent since you started, so a small and a large lift can be compared | M |
| [ ] | **Easy and hard running** | Time in each pulse zone per week, as stacked bars. Shows if the easy runs really are easy | M |
| [ ] | **Balance** | The figure coloured by sets in the last 4 weeks, with push, pull and legs beside each other | S |
| [ ] | **Are you getting fitter?** | VO2 max, resting pulse and pace at the same pulse, under each other on the same months | M |
| [ ] | **More than usual?** | Kilometres this week against the average of the last 4 weeks | S |
| [ ] | **When you train** | A grid of weekdays and hours. Stronger colour: more training | S |
| [ ] | **Strength for your weight** | Each lift divided by your body weight, over time. Only when weight is followed | S |

*Next race* and *Same route* are [drawn already](docs/mockups/README.md#more-from-your-runs).

## Done

- [x] Faster logging: Start opens the first exercise, the rest runs on the same page, several exercises are added at once, and gyms are only a name and machines (29 Dec 2026)
- [x] Gyms, machines, exercises and logging checked for errors, and the ones found are fixed (29 Dec 2026)
- [x] Best times only for runs of that distance, *last used* on shoes, runs kept apart from trained muscles, and clearer graphs in Stats (29 Dec 2026)
- [x] Stretching built, with your own stretches as the ready-made routine (28 Dec 2026)
- [x] Decided: MIT licence, and a public repository (28 Dec 2026)
- [x] The whole app, with tests and a guide with real pictures (28 Dec 2026)
- [x] Decided: figure and rep plan stay as they are, and one page for every kind of run (28 Dec 2026)
- [x] The old Android app removed (28 Dec 2026)
- [x] Style chosen, plan and guide written and reviewed (28 Dec 2026)
