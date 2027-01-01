# How it is built

For using the app, read the [guide](../README.md). This page is for changing it.

A web app without a server: Svelte 5, TypeScript and Vite. All data is on the device (IndexedDB through Dexie). Runs come through a small [connector](../connector/README.md) that each user runs for themselves.

## Commands

Needs Node.js 22 or newer. The browser tests and the pictures also need Google Chrome.

| Command | Does |
|---|---|
| `npm run dev` | Starts the app while you change it |
| `npm run build`, `npm run preview` | Builds it into `dist/`, and shows the built version |
| `npm test` | The rules: 192 tests, about a second |
| `npm run check` | Types |
| `npm run e2e` | Uses the built app like a person, in Chrome. Run `npm run build` first |
| `npm run look` | Opens every page in three sizes, and finds errors, text that sticks out and small buttons. Build first |
| `npm run screenshots` | Takes the pictures for the guide again. Add part of a name for only some: `npm run screenshots rest` |
| `npm run connector` | The connector on this PC, at `http://localhost:8787` |

**In the address:** `?demo` opens made-up data in a database of its own. `?test` gives the tests access to the app.

## Where things are

| Folder | Holds |
|---|---|
| `src/lib/` | The rules, without any pages |
| `src/pages/` | One file for each page. `App.svelte` has the list of addresses |
| `src/ui/` | Building blocks: figure, graphs, buttons |
| `connector/` | The program between Garmin and the app |
| `tests/` | Tests of the rules, and a copy of Garmin's service (`fake-garmin.ts`) |
| `e2e/` | Tests in a browser |
| `scripts/` | Makes the icons and the pictures |
| `docs/images/` | Pictures in the guide. All come from the app: `npm run screenshots` |
| `docs/mockups/` | [Drawings](mockups/README.md) from before the app was built, and ideas |

The most important files in `src/lib/`:

| File | Does |
|---|---|
| `types.ts` | Everything that is saved |
| `store.svelte.ts` | Keeps the data in memory, and saves every change |
| `lifting.ts` | Last time, records, more weight, rep plan, last trained |
| `running.ts` | Runs that belong together, intervals, best times, pulse zones, shoes |
| `stretching.ts` | The list of stretches, minutes per muscle, and what comes next |
| `stretch-timer.svelte.ts` | Get ready, hold, change side, next. Kept on the device, so it survives a restart |
| `poses.ts` | The drawings of the stretches |
| `garmin.ts` | Asks the connector, and reads what Garmin answers |
| `fit.ts` | Reads the watch's own file (FIT) |
| `sync.svelte.ts` | Fetches runs, and goes on where it stopped |
| `backup.ts` | Saves, and joins two devices |
| `exercises.ts` | The list of exercises |

## Rules in the code

- **Only what you did is saved.** Records, best times and suggestions are worked out from it, so correcting a set corrects everything
- **Every row has an id and a time of change.** When two devices are joined, the newest change wins. Removed rows are kept as removed
- **Kilos inside.** Weights are saved as written, with their unit, and compared in kilos
- **Garmin's field names are not described anywhere,** so `garmin.ts` looks for several names and leaves out what it cannot find
- **Your own changes to a run are kept** when it is fetched again
- **The database is called `fitness`,** and backup files say `fitness-app` inside. That was the first name. Changing it would hide the data people already have
- **A new version waits** until the app has been closed

## Put it on GitHub

1. Make a repository on GitHub called `training-app`. Keep that name: data belongs to the web address, so a new one later means backup and restore for everyone.
2. Send this folder to it. The branch must be called `main`.
3. **Settings → Pages → Source: GitHub Actions**.
4. `.github/workflows/deploy.yml` tests, builds and publishes after every push. The address is `https://<you>.github.io/<repository>/`.

- The repository must be **public** for the *Open Cloudflare* button in the app to work.
- The licence is [MIT](../LICENSE).
- **Never in Git:** `connector/.dev.vars` (your Garmin key), `.fit` files and backups. `.gitignore` keeps them out.

## Tested, and not

| Part | Status |
|---|---|
| Lifting, week, stats, backup, front page | **Built.** Tested by itself in Chrome, in phone and PC size |
| Stretching | **Built.** Tested by itself in Chrome, with the timer |
| Working without internet | **Built and tested** in Chrome |
| Running and sync | **Built.** Tested with made-up runs. The reader for watch files is also checked against real files from Garmin watches |
| Your real Garmin data | **Fetches runs** with a real key. Not every field is checked yet, so some names may need a fix |
| Old runs | **Not known** how far back Garmin lets you go |
| The connector on Cloudflare | **Works,** sent from a PC (way B). The *Open Cloudflare* button (way A) is **not tested** |
| Real iPhone and Android phones | **Not tested.** Also not the camera, the timer sounds or adding to a real calendar |
| Public address | <https://askmadsen.github.io/training-app/>. The code may be used by anyone ([MIT](../LICENSE)) |

The FIT reader was compared with the Python library `fitdecode` on 42 public files. In the ordinary Garmin recordings it found the same number of points and laps, and the same distance and time. Files that hold several recordings can differ a little, and one file that does not follow the format is refused.
