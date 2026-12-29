# Training app: the full plan

*28 Dec 2026. **Version 1 is built.** This is the plan behind it, with its drawings. For the app as it is, read the [guide](README.md), and for the code, [how it is built](docs/DEVELOPMENT.md).*

**What is left:** try it with your own Garmin data, on real phones and on GitHub. The list is in [TODO](TODO.md). [Stretching](README.md#12-stretching) came later and is built too.

![The You page on the PC](docs/mockups/app/pc-1-you.png)

**Contents:** [Idea](#the-idea) · [Decided](#decided) · [What it does](#what-it-does) · [Weights and machines](#weights-machines-and-different-gyms) · [More weight](#when-it-suggests-more-weight) · [Runs](#where-the-runs-come-from) · [How it is built](#how-it-is-built) · [Steps](#steps) · [Risks](#what-can-go-wrong) · [Questions](#still-to-decide)

---

## The idea

You open the app and see yourself: a figure where every muscle is coloured by how long ago you trained it, with your best lifts and your best running times around it. Lifting and running live in one place, look good, and are yours alone.

**Rules for every page**

- **Real numbers only.** No points, levels or badges
- **Quiet.** No warnings about what you should or should not train. The colours tell you, and you decide
- **Works without internet.** Only fetching runs needs it
- **No account.** Your data is on your device

## Decided

| Question | Decision |
|---|---|
| Name | Training App. It is shared by link, so it does not have to be unique |
| Direction | Lifting, running and stretching in one app, built from scratch with a new design |
| Style | Dark, large figure, large orange buttons (chosen 28 Dec 2026). No light version |
| The figure | Two athletic figures and hair, confirmed 28 Dec 2026. Always neutral grey. Follows your **height**. No body types, which could offend, and no skin colours, because the muscles cover them. Weight is only a number |
| Units | Kilos and kilometres, no choice. Pounds only for machines and weights marked in pounds |
| Machines | Every single machine has its own numbers, also two of the same kind in one gym |
| Rest timer | Own times, and it can be turned off |
| Rep plan | Goal reps can change by themselves after a number of workouts. Each set then gets the weight you last used for that many reps, and new reps get one step more |
| One run | Every kind of run shows an overview, then the same details. Tap a part to see only that part. Races are marked |
| Around the figure | Height, weight, lifts you choose, and 5 km, 10 km and half marathon |
| Front page | One large figure and this week on the phone, both sides on the PC. Everyone can set up their own, and switch weight off |
| Sets | **Reps and weight can differ in every set,** so sets are always saved, shown and compared one by one |
| New ideas | *My week*, *A whole year* and *Intervals* are in. [The other 10](docs/mockups/README.md#more-ideas) are not |
| Ease of use | Logging and new exercises must be quick, [with limits we test](#quick-and-easy) |
| Then and now | Numbers only |
| More weight | Only after steady training, [see the rule](#when-it-suggests-more-weight) |
| Dropped | Warnings about exercises, daily suggestions, a figure that grows with weight |
| Runs | Only from Garmin, by themselves. No typing, no files, no COROS or Strava |
| For others too | Open on GitHub. Anyone can use the lifting part, and those with a Garmin can connect their own |
| Stretching | A tab of its own. Minutes counted for one side, goal 5 a week for each muscle, 10 seconds to get ready, only a sound. Hip flexors, outer thigh and feet are only in the lists |
| Licence | MIT, in a public repository |
| Technology | Svelte and TypeScript as a web app, like the Japan map. iPhone, Android and PC |

---

## What it does

The [guide](README.md) shows every page. This part has the rules behind them.

### You

![You, one muscle, what to show](docs/mockups/app/phone-01-you.png)

- **Colours:** 0–2 days bright green, 3–6 dark green, 7–13 yellow, 14 or more violet. Orange is kept for buttons, numbers and lifting. Only an exercise's *main* muscles count. Runs are kept apart, unless you only use the app for running
- **Tap a muscle:** when it was last trained, sets per week, and your exercises for it
- **Choose your lifts.** For each one, choose what to show:
  - *Heaviest single:* one rep you really lifted
  - *Best set:* the heaviest set with at least the number of reps you choose, for example 8
  - *Estimated single:* weight × (1 + reps ÷ 30), always marked as an estimate
- **Choose your distances:** 5 km, 10 km, half, marathon or your own

### A front page of your own

![Set up the page, add to it, a runner, a lifter](docs/mockups/app/phone-02-your-own-front-page.png)

The front page is made of blocks. Everyone chooses which ones to show, in which order, inside the app.

- **Start quickly:** the first start asks what you train and gives you a finished page. Nobody has to set up anything
- **Change it:** hold a block, or open *My front page*. Drag to move, switch off to hide
- **Blocks:** figure, my lifts, my distances, longest ago, weight, this week, my week, kilometres, one exercise with graph, one muscle, resting pulse, shoes, next race, then and now
- **Not everyone wants to track weight.** Switched off, it is gone everywhere: front page, stats, and then and now. The numbers are kept if you change your mind
- **Your own number instead:** a name and a unit, for example *Waist, cm*. It gets a graph and can be in *then and now*, like weight
- **Phone and PC** each have their own order, because the screens are so different
- **Limits, so it stays nice:** blocks have fixed sizes and always fit together. Colours and fonts follow the style. *Back to the start* undoes everything

### Figure, weight, then and now, records

![Figure, weight, then and now, records](docs/mockups/app/phone-03-figure-weight-then-and-now.png)

- **Figure:** two athletic figures, three kinds of hair and four hair colours. Taller people get longer legs and arms
- **Then and now:** pick two dates and compare every number. A dash if there was no number yet
- **Records:** update by themselves. Every machine has its own record

### My week

![This week, set up a day, join two exercises](docs/mockups/app/phone-15-my-week-and-join.png)

- **A pattern** for each weekday: a training, a kind of run, or both, every week or every other week. It fills the coming weeks
- **Move one day** by dragging it. Only that week changes, and the pattern stays
- **Ticked off by itself:** by a finished workout of that training, or by any run on that day. Garmin does not always say what kind of run it was, so the kind is not checked
- **No reminders,** and nothing turns red. *1 of 3 workouts this week* on the front page counts against this plan. Without a plan, it only says *1 workout*

- **In the phone's calendar.** A web app cannot write in a calendar by itself, so there are two ways:
  - *Add to my calendar:* a calendar file with the coming weeks. A copy, which does not follow changes
  - *Keep it up to date:* the connector gives a secret calendar link, and the calendar app looks at it now and then. The plan is then also stored at the connector, so this is off until you turn it on. In Google Calendar, a link is added on the PC
  - Only one way. Reading your appointments needs a login at Google or Apple, and is left out

### Lifting

![Lifting home, workout, log a set, rest](docs/mockups/app/phone-04-workout.png)

- Start a training, or an empty workout and add exercises as you go
- **One line per set,** with last time beside today: *12 × 22, 10 × 26, 8 × 28 kg*. Reps and weight are filled in from **the same set** last time. An extra set starts as a copy of the one before
- Every set is saved at once, so closing the app loses nothing
- The rest timer keeps the screen on. A web app cannot ring reliably with the screen locked. The time can be set for everything, one training or one exercise
- **Rest off:** *Save set* goes straight to the next set, also for those who log everything afterwards
- [Notes, summary, history and progress](docs/mockups/app/phone-06-exercise-and-after.png). You can [swap](docs/mockups/app/phone-08-change-swap-and-join.png) or skip an exercise for one day without changing the training
- An unfinished workout [waits on the front page](docs/mockups/app/phone-10-continue-look-back-own-number.png)

### Rep plan

![Rep plan, next step, rest timer, without rest](docs/mockups/app/phone-16-rep-plan-and-rest.png)

- **Steps** of goal reps for one training, for example 12, 10, 8 → 10, 8, 6 → 8, 6, 4 → from the start. Choose which exercises follow it
- **It changes** after a number of workouts, of this training or of all. The app asks, or changes by itself
- **After a break:** if there are 14 days or more without a workout, 2 more workouts are needed before the next change
- **New weights:** each set gets the weight you last used for that many reps, so 10 × 55 and 8 × 60 are already known. Reps never done before get one step more than the heaviest set
- *Last time* and *more weight* only look at workouts in the same step, also when the plan starts again

### Quick and easy

![Log without a plan, new exercise, fix a mistake, save as a training](docs/mockups/app/phone-05-quick-and-easy.png)

The fewer steps the better, so these are goals we test in every step:

| You want to | Goal |
|---|---|
| Log a set that is the same as last time | **1 tap** |
| Log a set with one more rep or the next weight | **2 taps** |
| Start a workout from the front page | **2 taps** |
| Add a new exercise and start logging it | **Under 20 seconds**, only a name is needed |
| Fix a mistake | Tap the set, change it. *Undo* after everything you remove |

- **Filled in from last time,** so you mostly just confirm
- **No plan needed:** start empty, pick from the exercises you use most, and save it as a training afterwards if you want
- **A new exercise guesses for you:** *High row machine* gives back, biceps and a number on the machine. It looks for words such as *row*, *press* and *curl* in the name, works offline, and you can change it
- **Nothing has to be set up first:** no gym, machine or goal
- **Large buttons** at the bottom of the page, where the thumb is. The same thing is always in the same place
- **One question at a time,** in normal words, and never a page full of settings

### Running

![Running home, one run, records, shoes](docs/mockups/app/phone-11-running.png)

- Kilometres per week, the route, pulse zones, pace per km, and pace at the same pulse, which shows fitness better than speed alone
- **Best times need a run of that distance** (up to 5% longer), so a fast 5 km in the middle of 7 km does not count. Only distances under 3 km are found inside longer runs. *Changed 29 December after using it.* They come from the watch's GPS, so they can differ a little from an official race time
- **Runs that belong together** become [one session](docs/mockups/app/phone-17-calendar-and-intervals.png): the same day, with less than 60 minutes from the end of one to the start of the next. Hours between them means two runs
- **What was what?** Short fast parts of about the same length are intervals. A slower part before them is the warm-up, and one after them the cool-down. The same rule is used on laps inside one run. You can always correct it, and the correction is kept
- The numbers from Garmin are never changed. A session is only a way to show them, so splitting it loses nothing
- **Details for each kind of run** (easy, long, intervals, race) are decided after step 0.4, when we know what Garmin gives
- The route is drawn without internet too. The map behind it needs internet

### Shoes

![Two pairs in one run, new shoes, before Garmin, first fetch](docs/mockups/app/phone-12-shoes-and-first-fetch.png)

- **Every run goes to your default pair.** Nothing to do after a normal run
- **Two pairs in one run:** drag to where you changed, or choose by lap. The two parts always add up to the whole run
- Optional: a pair chosen by itself for races, trail, intervals or long runs
- You set the limit. The sole fills up, and the figure wears the pair you ran in last
- Old pairs are retired, not deleted, so their kilometres stay

---

## Weights, machines and different gyms

You are right to be careful here. "50" on one machine is not "50" on another, and some stacks only say 1, 2, 3.

**The rule: never pretend that two machines are the same,** not even two leg curls in the same gym.

| Kind | Examples | Saved as | Can be compared |
|---|---|---|---|
| **Free weights** | Barbell, dumbbell | Kilos or pounds | In every gym |
| **Stack or cable** | Leg curl, pulldown | The number on the machine, in kilos, pounds, blocks or letters | Only on that machine |
| **Plates on a machine** | Leg press, high row | Kilos you put on. The empty sled can be noted | Only on that machine |
| **Body weight** | Pull-ups, dips | Reps, plus extra weight or help | Everywhere |
| **Time or reps only** | Plank | Seconds or reps | Everywhere |

| | Counts everywhere | Only on the same machine |
|---|---|---|
| Sets, reps, trained muscles, history | ✅ | |
| Records, progress graph, *more weight* | | ✅ |
| Total kilos lifted | Free weights and known kilos. Blocks are left out, never guessed | |

![Find, create, machine, another gym](docs/mockups/app/phone-07-add-exercises-and-machines.png)

**In practice:**

1. You choose the gym when you start, and it remembers the last one. If you only use one gym, you never see this
2. The first time you use a machine, the app asks once what the stack shows. After that, − and + follow that stack
3. **More than one of the same kind?** Give each the number on its sign, or a name. The app remembers which one you used last. With only one, no number is needed
4. On another machine you see *last time on this one*, with the others small underneath as a hint
5. If you know that block 6 is 42 kg, you can say so, but only for that machine

**Details that are easy to get wrong**

- Dumbbells are counted **per hand**, and the app says so
- A barbell weight **includes the bar**. Each gym can have bars of 20, 15 and 10 kg
- On a machine that *helps* you, such as assisted pull-ups, **less weight is better**, so records turn around
- One arm at a time: reps are per side
- Pounds are saved as you wrote them, and shown in kilos beside. The rest of the app is always in kilos

### Adding exercises

- **The list:** about 150 common exercises to start with, so searching stays easy. The source is [free-exercise-db](https://github.com/yuhonas/free-exercise-db): 897 exercises with muscles and equipment, free to use without conditions. The rest can be searched under *more*
- **Something special in your gym:** type the name, tap the muscles on the body, choose how the weight is counted. Three things, then log. It can belong to one gym only
- **Nearly the same?** *Did you mean Seated row?* is shown while you type. Two exercises can be joined later without losing history
- **Generic or exact?** Both. *Bench press* with a barbell is one exercise everywhere. A chest press machine is its own exercise, so it never breaks your bench record

---

## When it suggests more weight

Twice in a row is too little if the workouts are two weeks apart. So **all** of these must be true:

| Check | Default | You can change it |
|---|---|---|
| All reps in every set | 3 workouts in a row | Yes, for all or one exercise |
| Trained steadily | At most 10 days between those workouts | Yes |
| Still fresh | At most 10 days since the last one | Same setting |
| Comparable | Set 1 had the same weight each time, set 2 had the same, and so on. Same machine too | No |

![The line while logging, why, why not, the rule](docs/mockups/app/phone-09-more-weight.png)

- **Which reps?** Each exercise in a training has a goal: the same in every set, for example 3 × 8, or set by set, for example 12, 10, 8. Without a goal, last time's reps are used
- **Which sets?** You choose *every set* (normal) or *only the last set*. With 12 × 50, 10 × 55, 8 × 60, every set gives 12 × 52.5, 10 × 57.5, 8 × 62.5
- **How much?** The smallest step: 2.5 kg on a barbell, the next dumbbell, or the next block.
- **How is it shown?** A small line when you log that exercise. No pop-ups. *Not yet* hides it until you have done three more
- **You can always see why,** including why it says nothing
- After a break it stays quiet until you are steady again

---

## Where the runs come from

**Only from Garmin, by themselves.** You never type in a run, and there are no files to handle. Without a Garmin watch, the app is a lifting app and running is hidden.

COROS and Strava were checked and left out: COROS's API is [reported to be for companies](https://nirmitee.io/blog/coros-api-integration-guide/), and Strava requires a [paid subscription](https://developers.strava.com/docs/getting-started/) and does not let an app keep data [longer than 7 days](https://www.strava.com/legal/api_policy).

### How it works

You sync the watch to Garmin Connect as always. Next time you open the app, the run is there.

```
Watch → Garmin Connect → your own connector → the app on your phone or PC
                          (holds your key)
```

**Why a connector in the middle?**

- Garmin's terms say the key may be used *only by you*, in tools you *"develop or operate for your own use"*, and never shared. So I must not make one server that holds everyone's keys
- Garmin does not let a web page call it directly. I tested it on 28 December: the request is refused
- So each person runs their own small connector, and the app never sees the key

**The connector** is a small program in your own free account at Cloudflare. The [guide](README.md#141-connect-garmin) has the steps for phone and PC, and it is done once.

- **Installed with a button.** [Deploy to Cloudflare](https://developers.cloudflare.com/workers/platform/deploy-buttons/) copies the program to the person's own GitHub account and starts it. So everyone needs a free GitHub account too, and the connector's code must be public. No keys are in it
- **The app makes the code,** and it is pasted into the connector together with the Garmin key. The connector never shows either of them
- **The free plan** allows [100,000 requests a day, but only 10 milliseconds of work for each](https://developers.cloudflare.com/workers/platform/pricing/). So the connector only passes data on, and the app does the calculations
- **The Garmin key is not used directly.** The connector trades it for an access that lasts [24 hours](https://developer.garmin.com/gc-developer-program/personal/personal-faq/), and gets a new one when needed
- **A second device** gets the address and the code from the first one, by scanning or as a link

The connector only fetches and passes on. It stores nothing but the key, and only answers an app with your code.

**What Garmin gives:** activities and health data. Exactly which numbers is **not certain**: two sources disagree about VO2 max, and none mentions shoes. Your first try with a real key will show it. The key lasts at most a year. Garmin emails you before it ends, and the app says when it no longer works.

![Connect Garmin, sync, settings, backup](docs/mockups/app/phone-13-garmin-sync-settings.png)

### What happens to a run

Each run has Garmin's own number, so it is never counted twice. If you correct a run in Garmin Connect, the app follows. What you set yourself, such as shoes, is always kept.

---

## How it is built

| Part | Choice | Why |
|---|---|---|
| App | Svelte 5, TypeScript, Vite | The same as the Japan map, so parts can be reused |
| On the device | IndexedDB with Dexie | Holds years of runs, works offline |
| Offline and install | vite-plugin-pwa | Already used and tried in the Japan map |
| Map behind a route | MapLibre, as in the Japan map | Only when online |
| Graphs and figure | Own SVG drawings, from the mockup kit | Already drawn, small, and follow the style |
| Connector | A small TypeScript program on each person's own free server | Keeps the key away from the app |
| Online | GitHub Pages | Free, and only serves the app. No data goes there |
| Tests | Vitest and Playwright | Rules are tested with made-up histories, pages on phone and PC size |

### Data

```
Profile         height, figure, hair, what I use the app for, normal rest
WeightEntry     date, kg, source
Gym             name, bars, smallest plate
Exercise        name, main muscles, helping muscles, equipment, how weight is counted, own or from the list
Machine         exercise, gym, its number or name, unit (kg, lb, block, letter), from, to, step, optional kilos per number
Training        name, colour, exercises in order, each with a list of goal reps, one per set
RepPlan         training, exercises, steps of goal reps, workouts per step, which are counted, ask or change, break
WeekPlan        weekday, training or kind of run, every week, every other or once, days that were moved
Workout         training, gym, start, end, note
Set             workout, exercise, machine, order, reps, weight as written, unit, warm-up or not
Run             Garmin's id, start, distance, time, climb, pulse, laps, type, name
RunSession      runs that belong together, what each part is, corrected by hand or not
RunTrack        run, points (place, time, pulse, height)        kept apart so lists stay fast
RunShoe         run, shoe, metres                               one line per pair
Shoe            name, colour, start km, limit, default, chosen for, retired
Block           what is on the front page: kind, exercise or distance, order, on or off, phone or PC
OwnNumber       name, unit, and its dates and values
```

- Records, best times, *last trained* and suggestions are **worked out** from this, never saved as facts. Correct a wrong set, and everything follows
- Everything has an id and a time of change, so two devices can be joined

### Phone and PC together

The phone and the PC each have their own copy. First by **backup file**: save on one, open on the other, and both sides are kept and joined, as in the Japan map. Later perhaps by itself through your own connector, encrypted (step 6.3).

### Open on GitHub

- **Others can** open the page and use the lifting part at once, and set up their own Garmin connector for running. They can also run their own copy
- **Licence:** MIT. The exercise list is free to use
- **Never in the repository:** keys, runs, or your own data. Example data is made up
- **Garmin's file reader** may not be passed on under its [licence](https://github.com/garmin/fit-javascript-sdk/blob/main/LICENSE.txt). If the runs only come as files, an open reader is used instead
- **Name:** without *Garmin*, *Strava* or *COROS* in it. Choose it **before** anyone uses the app: the data belongs to the web address, and moving means backup and restore for everyone

---

## Steps

Phases 1 to 6 are built, except what is listed here. The tables are kept as they were planned. Size: S = small, M = medium, L = large.

- **0.4 Your Garmin key:** not tried yet. The app now has the test built in: **⚙ → Runs and sync → What does Garmin give?**
- **5.2 The guide to Garmin:** without pictures of Garmin's and Cloudflare's own pages
- **6.2 Open repository:** the licence is there. Waits for your approval of the guide
- **6.3 Phone and PC in step by themselves:** not built. Backup joins them
- **"Done when" on real phones, in the gym and with real runs:** not checked yet

### Phase 0: You

| Step | What | Done when |
|---|---|---|
| **0.1** | Style ✅, colours and front page ✅, new ideas ✅. Review the [guide](README.md) | The guide describes the app you want |
| **0.2** | Answer [the questions](#still-to-decide), and pick a name | – |
| **0.3** | Approve the plan | You say so |
| **0.4** | **Try your Garmin key.** I write a small test program, and you run it with your key. It lists what Garmin gives: route, pulse, laps, VO2 max, weight, and how far back | We know that running can be built as drawn. If not, the plan is changed first |

### Phase 1: Foundation

| Step | What | Size | Done when |
|---|---|---|---|
| **1.1** | New project with Git, tests and the chosen style as building blocks: colours, buttons, lists, number fields | M | A page with every building block looks like the drawings on phone and PC |
| **1.2** | Installable app with the four tabs, online on GitHub Pages | S | Opens in flight mode on iPhone, Android and PC |
| **1.3** | All data types, and backup and restore with joining | M | Save, wipe and restore gives the same data. Two different copies join without losing anything |
| **1.4** | First start: what do you train, height, figure, and whether to track weight | S | *Lifting only* hides everything about running, and the other way round. Finished in under a minute |

### Phase 2: Lifting

| Step | What | Size | Done when |
|---|---|---|---|
| **2.1** | Exercise list: 150 checked by hand, search, filters | M | Every one has the right muscles and way of counting |
| **2.2** | Own exercises: name, muscles on the body, way of counting, guess from the name, *did you mean*, join two | M | A new exercise takes under 20 seconds. The guess is right for at least 8 of 10 names from your own gym |
| **2.3** | Gyms and machines, with numbers, pounds and blocks | M | Two leg curls never mix numbers, in two gyms or in the same one. Pounds are shown in kilos too |
| **2.4** | Trainings with goals (the same or set by set), order, copy | S | A goal of 12, 10, 8 shows up set by set when you log |
| **2.5** | Logging: last time beside today set by set, every set saved, swap, skip, note, rest timer that can be changed or off | L | Three sets with three different weights are filled in correctly next time. Close the app in the middle, and nothing is lost. Usable with one hand. The [tap goals](#quick-and-easy) are met |
| **2.6** | Summary, history, progress, change old workouts | M | Correcting an old set updates records |
| **2.7** | *More weight*, with the reasons | M | Tests: steady gives a suggestion, also with different weights per set, for every set or only the last. 14 days between, another machine, missed reps or a break do not |
| **2.8** | Rep plan: steps, ask or change, wait after a break | M | Tests: changes after the right number of workouts, waits after 14 days away, starts again after the last step, and fills in the right weights |

**After phase 2 you can use it in the gym.** Try it for two weeks before going on.

### Phase 3: You

| Step | What | Size | Done when |
|---|---|---|---|
| **3.1** | The figure: height, two figures, hair, front and back | S | Every choice looks right on small phones |
| **3.2** | Colours by last trained, and the page for one muscle | M | Matches the history, also just after midnight |
| **3.3** | Choose lifts and what each shows. Records | M | |
| **3.4** | Weight with average and goal, or an own number instead. Then and now | M | With weight off, it shows nowhere |
| **3.5** | Front page of your own: show, hide, move and add blocks, separately on phone and PC | L | Every combination looks right on a small phone. *Back to the start* works |
| **3.6** | My week: pattern, move a day, this week and the next | M | A finished workout ticks off its day. Moving one day does not change other weeks |
| **3.7** | Add the week to the phone's calendar | S | Tried on iPhone, Android and PC. Not tested yet whether the iPhone opens the file straight from the app |

### Phase 4: Garmin

| Step | What | Size | Done when |
|---|---|---|---|
| **4.1** | The connector on your own free server | L | It gives your runs to your app. Without the code it answers nobody. Installing it with the button works, on PC and in a phone's browser |
| **4.2** | Linking with a code, a second device, first fetch of old runs, then new runs each time the app opens | L | A new run shows up by itself. Losing the connection halfway loses nothing |
| **4.3** | Sync page, reminder about the key | S | Offline, wrong key and expired key all give a clear message |

### Phase 5: Running

| Step | What | Size | Done when |
|---|---|---|---|
| **5.1** | Running home, one run, route, pulse zones | L | Distance and time match Garmin |
| **5.2** | [The guide to connecting Garmin](README.md#141-connect-garmin) with real pictures of every click, for phone and PC | M | Someone who does not program gets through it |
| **5.3** | Best times found inside runs | M | Tests with made-up runs where the answer is known |
| **5.4** | Shoes, default pair, two pairs in one run | M | The parts always add up to the run |
| **5.5** | Runs in *My week* | S | A run from Garmin ticks off its day |
| **5.6** | Runs that belong together, with warm-up, intervals and cool-down | L | Tests: 10 short runs become one session, morning and evening stay two, and a correction is kept |
| **5.7** | Your remarks about the page for each kind of run | M | Decided with you after 0.4 |

### Phase 6: Finish

| Step | What | Size | Done when |
|---|---|---|---|
| **6.1** | Stats, year in review, a whole year in one picture, spreadsheet | M | Every square matches the history |
| **6.2** | The guide with real pictures instead of drawings, licence, open the repository | S | No drawings are left in it |
| **6.3** | Optional: phone and PC in step by themselves | L | Two devices offline at the same time join correctly |
| **6.4** | Optional: a calendar link that follows *My week* | S | A moved day shows up in the calendar by itself |

---

## What can go wrong

| Risk | What we do |
|---|---|
| **Garmin's terms.** They speak of tools you *operate for your own use*. A connector you run yourself fits best, but they do not say so directly | Fine for yourself. Ask Garmin before the guide for others goes out (5.2) |
| Garmin gives fewer numbers than hoped | Tested before anything else (0.4). Numbers that are missing are left out of the design |
| Garmin changes or closes the Personal API | New runs stop, because it is the only source. Everything already fetched stays on your device |
| Garmin does not give old runs | Your history starts from the day you connect. If that is a pity, a one-time import of Garmin's own export can be added |
| The phone is lost, or the browser's data is deleted | Monthly reminder and one-tap backup. On iPhone the app must be on the home screen, where data is better protected |
| Too many choices make it hard to use | Good defaults, and every choice can be skipped. Someone who has never seen the app logs a workout without help |
| Too much to type in the gym | Phase 2 is tried for two weeks before more is built |
| It becomes too big | Every phase is useful on its own, and you can stop after any of them |

**Not in the plan:** typing in runs, importing files, COROS and Strava, recording runs with the phone, following friends, food, sending workouts to the watch, reading Apple Health or Health Connect.

## Still to decide

The app works without these answers.

- [ ] **Front page:** which blocks do you want on yours? Is any missing?
- [ ] **More weight:** are 3 workouts and at most 10 days right for you?
- [ ] **Which Garmin watch** do you have? Do you use its laps?
- [ ] **How many gyms** do you use, and do any stacks show blocks or pounds instead of kilos?
- [ ] **Colours by last trained:** are 3, 7 and 14 days the right limits?
- [ ] **Language:** English only, or Danish as well?
- [ ] **Your own free server** for the connector, at Cloudflare, and a free GitHub account for the copy: is that fine with you?
