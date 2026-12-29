# Training app: the drawings

*28 Dec 2026. Drawn **before** the app was built, so details differ. **For the app as it is, read the [guide](../../README.md).***

- [`app/`](app) has every page in the chosen style, four phone screens in each picture. `phone-` and `pc-` are in the plan, `idea-` is not.
- **[Stretching](../../README.md#12-stretching)** was drawn here first, and is built now.

## Decided

| Question | Decision |
|---|---|
| Style | Dark, large figure, large orange buttons. No light version |
| 14 days or more | Violet, so orange only means buttons, numbers and lifting |
| Figure | One large side on the phone, both sides on the PC |
| Bottom of the front page | This week |
| Sets | Always written one by one, because reps and weight can differ |
| New ideas | *My week*, *A whole year* and *Intervals* are built |
| Figure | Two athletic figures and hair. No body types or skin colours |

## More ideas

Drawn, but **not in the app**. Write the ones you want. Size: S = small, M = medium.

### In the gym

![Warm-up, plates, two in turn, how many more](app/idea-1-in-the-gym.png)

| Idea | Size | My view |
|---|---|---|
| **Warm-up sets** worked out from today's weight | S | Yes. Saves thinking, and stays out of records |
| **Plates on the bar:** what to put on each side | S | Yes. Small, and useful every time |
| **Two exercises in turn** (superset) | M | Yes, if you train like that |
| **How many more could you do?** | S | Maybe. One more tap, so off by default |

### More from your runs

![Next race, same route, everywhere you ran](app/idea-2-more-from-your-runs.png)

| Idea | Size | My view |
|---|---|---|
| **Next race:** goal, days left and an estimate | S | Yes. The front page can already show the date |
| **Same route:** compare the times you ran it | M | Yes. The clearest way to see that you got fitter |
| **Everywhere you ran** on one map | M | Yes, but it can wait |

### Calendar, picture and search

![Calendar, save as a picture, search](app/idea-3-calendar-picture-search.png)

| Idea | Size | My view |
|---|---|---|
| **Calendar** of a month, looking back | S | Maybe. *My week* looks forward, and *A whole year* already looks back |
| **Save a workout as a picture** | S | Maybe. The year can already be saved |
| **Search** in notes, exercises and runs | S | Later |

## Change the drawings

`source/fitness.js` has the pages, `ideas.js` the ideas and the whole year, `stretch.js` stretching, `mockup.css` the colours, `shared.js` the numbered badges, and `pages.json` which pages go in which picture.

From the Projects folder, `node mockup-kit/render.mjs Trainer_App` redraws them, or only some with `--only stretch` ([about the kit](../../../mockup-kit/README.md)). To look around in a browser, open `source/mockup.html?page=fit-you`.
