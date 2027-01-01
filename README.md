# Training App

**See yourself, your strength, your running and your stretching in one place: a figure whose muscles are coloured by when you last trained them, with your best lifts and best times around it.**

Log a set with one tap, let your runs come in from Garmin by themselves, stretch with a timer, and follow it all on your phone and your PC. It works without internet, needs no account, and keeps your data on your own device.

<table>
<tr>
<td width="25%"><img src="docs/images/you.png" alt="The figure with your best lifts and times"></td>
<td width="25%"><img src="docs/images/log-a-set.png" alt="Logging a set, with last time beside it"></td>
<td width="25%"><img src="docs/images/my-week.png" alt="The week with lifting and running"></td>
<td width="25%"><img src="docs/images/one-run.png" alt="One run with route and pulse zones"></td>
</tr>
<tr>
<td align="center">You, at a glance</td>
<td align="center">Last time beside today, set by set</td>
<td align="center">The coming week</td>
<td align="center">Runs from Garmin</td>
</tr>
</table>

![The front page on the PC](docs/images/pc-you.png)

---

## Contents

1. [Get the app](#1-get-the-app)
2. [First start](#2-first-start)

**On the phone**

3. [You: the front page](#3-you-the-front-page)
4. [My week](#4-my-week)
5. [Do a workout](#5-do-a-workout)
6. [Exercises and trainings](#6-exercises-and-trainings)
7. [Machines and gyms](#7-machines-and-gyms)
8. [Ready for more weight](#8-ready-for-more-weight)
9. [Look back and correct](#9-look-back-and-correct)
10. [Running](#10-running)
11. [Shoes](#11-shoes)
12. [Stretching](#12-stretching)
13. [Stats and records](#13-stats-and-records)
14. [Garmin, backup and settings](#14-garmin-backup-and-settings)

**On the PC**

15. [What the PC is good for](#15-what-the-pc-is-good-for)
16. [The pages on the PC](#16-the-pages-on-the-pc)

---

## 1. Get the app

### 1.1 On your own PC, today

You need [Node.js 22](https://nodejs.org) or newer. In this folder:

```
npm install
npm run dev
```

Open the address it shows, normally <http://localhost:5173>. To look around first, choose **Look around with made-up data**. That has its own storage, so your own data is never touched.

### 1.2 On your phone and everywhere

Open **<https://askmadsen.github.io/training-app/>**, and add it like a normal app:

- **iPhone** (Safari): **Share → Add to Home Screen**.
- **Android** (Chrome): **⋮ → Add to Home screen → Install**.
- **PC** (Chrome or Edge): the **install icon** in the address bar.

| | You need |
|---|---|
| **Lifting** | Nothing else |
| **Running** | A Garmin watch, and a one-time setup ([14.1](#141-connect-garmin)) |

After an update, close the app completely and open it again. It never changes in the middle of a workout.

---

## 2. First start

Two short pages, and you are done in under a minute. Everything can be changed later.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/first-start-1.png" width="260" alt="What do you train?"></td>
<td align="center" width="50%"><img src="docs/images/first-start-2.png" width="260" alt="A little about you"></td>
</tr>
<tr>
<td valign="top"><b>2.1 What do you train?</b><br>Lifting, running or both, and stretching if you like. What you do not use is hidden everywhere.</td>
<td valign="top"><b>2.2 A little about you</b><br>Height and figure. Follow your weight, something else, or nothing.</td>
</tr>
</table>

---

# On the phone

## 3. You: the front page

<table>
<tr>
<td width="280"><img src="docs/images/you-numbered.png" width="260" alt="The front page with numbered parts"></td>
<td>
<b>1</b>&nbsp; <b>Height and weight</b>, only as numbers<br>
<b>2</b>&nbsp; <b>Your lifts</b>: choose which (<a href="#32-choose-what-to-show">3.2</a>)<br>
<b>3</b>&nbsp; <b>Your best times</b>, found in your runs<br>
<b>4</b>&nbsp; <b>The figure</b>: tap a muscle to open it<br>
<b>5</b>&nbsp; <b>Turn around</b> to see the back<br>
<b>6</b>&nbsp; <b>Colours</b>: days since last trained (<a href="#31-the-muscle-colours">3.1</a>)<br>
<b>7</b>&nbsp; <b>Start workout</b> (<a href="#5-do-a-workout">5</a>)<br>
<b>8</b>&nbsp; <b>This week</b>: opens <i>My week</i> (<a href="#4-my-week">4</a>)<br>
<b>9</b>&nbsp; <b>⚙ Settings</b> (<a href="#144-settings">14.4</a>)<br>
<b>10</b>&nbsp; <b>The tabs</b>: You, Lift, Run, Stretch, Stats
</td>
</tr>
</table>

### 3.1 The muscle colours

| Colour | Last trained |
|---|---|
| 🟢 **Bright green** | 0 to 2 days ago |
| 🟩 **Dark green** | 3 to 6 days ago |
| 🟡 **Yellow** | 7 to 13 days ago |
| 🟣 **Violet** | 14 days ago or more |

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/you-from-behind.png" width="260" alt="The figure from behind"></td>
<td align="center" width="50%"><img src="docs/images/one-muscle.png" width="260" alt="The page for hamstrings"></td>
</tr>
<tr>
<td valign="top"><b>From behind</b><br>With the muscles that have waited the longest.</td>
<td valign="top"><b>Tap a muscle</b><br>When it was last trained, sets per week, and your exercises for it.</td>
</tr>
</table>

- Only the **main** muscles of an exercise count.
- **Runs are kept apart** and do not colour the muscles. The page for quads, calves and shins shows your last run by itself. If you only use the app for running, your runs do colour the legs.
- It only shows you. The app never tells you what to train.

### 3.2 Choose what to show

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/choose-lifts.png" width="260" alt="Choosing lifts and distances"></td>
<td valign="top">
<p>Pick the lifts and distances you care about. Each lift can show:</p>
<ul>
<li><b>Heaviest single</b>: One rep you really lifted.</li>
<li><b>Best set</b>: The heaviest set with at least the reps you choose, for example 8.</li>
<li><b>Estimated single</b>: Worked out from your best set, and marked as an estimate.</li>
</ul>
<p>For a machine you also choose <b>which one</b>, by its number, for example <i>Leg curl, no. 14</i> (<a href="#7-machines-and-gyms">7</a>).</p>
</td>
</tr>
</table>

### 3.3 A front page of your own

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/my-front-page.png" width="260" alt="Switching blocks on and off"></td>
<td align="center" width="50%"><img src="docs/images/add-to-front-page.png" width="260" alt="Adding blocks"></td>
</tr>
<tr>
<td valign="top"><b>Set it up</b><br>Switch blocks on and off, and drag to move them. <i>Back to the start</i> undoes everything.</td>
<td valign="top"><b>Add to it</b><br>One exercise, one muscle, resting pulse, shoes, a race date, or a number of your own.</td>
</tr>
<tr>
<td align="center"><img src="docs/images/front-page-runner.png" width="260" alt="Front page for a runner"></td>
<td align="center"><img src="docs/images/front-page-lifter.png" width="260" alt="Front page for a lifter"></td>
</tr>
<tr>
<td valign="top"><b>Example: only running</b><br>Best times, kilometres and shoes. No lifting.</td>
<td valign="top"><b>Example: only lifting</b><br>Best lifts and workouts. No running.</td>
</tr>
</table>

### 3.4 Your figure

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/your-figure.png" width="260" alt="Setting up the figure"></td>
<td valign="top">
<p>Choose one of <b>two athletic figures</b>, and the hair. That is all, and you can skip it.</p>
<p>Everyone gets the same neutral grey and no face, because the muscle colours are the important part. The figure follows your <b>height</b>, but <b>never your weight</b>.</p>
<p>It wears the shoes you ran in last.</p>
</td>
</tr>
</table>

### 3.5 Weight, or a number of your own

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/weight.png" width="260" alt="Weight over time"></td>
<td align="center" width="50%"><img src="docs/images/own-number.png" width="260" alt="Waist over time"></td>
</tr>
<tr>
<td valign="top"><b>Weight</b><br>The average of 7 days, a goal if you want one, and a graph. Switched off, it is gone everywhere.</td>
<td valign="top"><b>Your own number</b><br>Anything with a name and a unit, for example <i>Waist, cm</i>. It works the same way.</td>
</tr>
</table>

---

## 4. My week

What you plan to do on which day, for this week and the coming ones.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/my-week.png" width="260" alt="The week with lifting, running and stretching"></td>
<td align="center" width="50%"><img src="docs/images/my-week-day.png" width="260" alt="Planning stretching on Mondays, Wednesdays and Fridays"></td>
</tr>
<tr>
<td valign="top"><b>4.1 The week</b><br>Orange is lifting, blue is running, pink is stretching. <b>Start</b> opens today's training. Swipe or use the arrows to change week.</td>
<td valign="top"><b>4.2 Plan something</b><br>Tap <b>+</b> on a day. Choose what to do, and <b>tap all the days you do it</b>. It can be every week, every other week or only once. <b>Every day</b> chooses all seven, and you can tap away the ones you do not want.</td>
</tr>
</table>

If there is another training on the same day, you choose: do it **instead**, or do both.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/my-week-move.png" width="260" alt="Moving Thursday's training to another day"></td>
<td align="center" width="50%"><img src="docs/images/my-week-plan.png" width="260" alt="Everything that repeats, in one list"></td>
</tr>
<tr>
<td valign="top"><b>4.3 Move or skip one</b><br>Tap it in the week and choose another day, or <b>Skip it this time</b>. You can also hold it and drag it. Only that one changes, and <b>Undo</b> puts it back.</td>
<td valign="top"><b>4.4 My plan</b><br>Everything that repeats, in one list. Tap one to change its days or take it out. A change counts from today: weeks that have been stay as they were.</td>
</tr>
</table>

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/my-week-done.png" width="260" alt="What is done has a tick, and what was not done is pale"></td>
<td valign="top">
<p><b>4.5 It ticks itself off</b><br>When you finish a workout or stretching, or a run comes in from Garmin. Each thing has its own tick, and what you did without planning it is shown too. Tap one that is done to see it.</p>
<p><b>No pressure</b><br>What was not done turns pale. No reminders, and nothing turns red. Did you forget to write a workout down? Tap it, and choose <b>I did it, write it down</b>.</p>
</td>
</tr>
</table>

### 4.6 In your phone's calendar

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/my-week-calendar.png" width="260" alt="Adding the week to the phone's calendar"></td>
<td valign="top">
<p>See your trainings in the calendar you already use.</p>
<ul>
<li><b>Add to my calendar</b> copies the coming weeks. It is a copy, so it does not follow later changes.</li>
<li><b>Keep it up to date</b> makes the calendar follow your plan by itself. It is an extra for your connector, <b>off unless you add it</b> (<a href="connector/README.md#calendar">how</a>). The calendar app decides how often it looks for changes.</li>
</ul>
<p>It only goes one way: the app cannot see your appointments.</p>
</td>
</tr>
</table>

---

## 5. Do a workout

### 5.1 Start

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/lifting.png" width="240" alt="Choosing a training"></td>
<td align="center" width="33%"><img src="docs/images/log-without-a-plan.png" width="240" alt="Logging without a plan"></td>
<td align="center" width="33%"><img src="docs/images/continue-workout.png" width="240" alt="Continuing an unfinished workout"></td>
</tr>
<tr>
<td valign="top"><b>From a training</b><br>Tap <b>Start</b> on Push, Pull, Legs or your own. The first exercise opens, ready to log. The arrow at the top shows the whole list.</td>
<td valign="top"><b>Without a plan</b><br><b>Empty workout</b> lists the exercises you use most.</td>
<td valign="top"><b>Continue</b><br>Closed the app halfway? Nothing is lost, and it waits on the front page.</td>
</tr>
</table>

### 5.2 Log a set

<table>
<tr>
<td width="280"><img src="docs/images/log-a-set-numbered.png" width="260" alt="Logging a set with numbered parts"></td>
<td>
<b>1</b>&nbsp; <b>Last time and today</b>, one line per set<br>
<b>2</b>&nbsp; <b>The set you are doing now</b>. Tap another line to change it<br>
<b>3</b>&nbsp; <b>Reps</b>, filled in from <b>the same set</b> last time<br>
<b>4</b>&nbsp; <b>Weight</b>, filled in too. Tap the number to type it<br>
<b>5</b>&nbsp; <b>Same as set 2</b> copies the set before. Want an extra set? Just save one more<br>
<b>6</b>&nbsp; <b>Save set and rest</b>. Same as last time? Then this is your only tap
</td>
</tr>
</table>

**Faster than pen and paper:** if you do the same as last time, a whole workout is one tap for each set. The rest starts by itself, and the next set or exercise is already filled in.

<p align="center"><img src="docs/images/log-while-resting.png" width="260" alt="Resting, with the next set filled in below"></p>

**How sets are written:** always reps × weight, one set after the other: `12 × 22, 10 × 26, 8 × 28 kg`. It is the same in the whole app.

**More than an ordinary set**

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/drop-set.png" width="240" alt="A set where the weight was dropped"></td>
<td align="center" width="33%"><img src="docs/images/slow-set.png" width="240" alt="A slow set with a note"></td>
<td align="center" width="33%"><img src="docs/images/superset.png" width="240" alt="Making a superset"></td>
</tr>
<tr>
<td valign="top"><b>Drop set</b><br>Less weight in the middle of a set? Write the reps you did first, and tap <b>+ Drop</b>. It is still one set: <code>2 × 24 → 4 × 18 kg</code>. The first weight can be a record, and all reps count in the kilos.</td>
<td valign="top"><b>Pause, Slow or Other</b><br>For pause reps, slow lowering and the like, with your own note. Such a set <b>is never a record</b> and is not in the graphs, because the seconds differ from time to time. You see it beside the last set of the same kind.</td>
<td valign="top"><b>Superset</b><br>Under <b>Supersets</b> in a workout or a training, choose the exercises you do in turn. The app changes between them, and the rest comes after the round.</td>
</tr>
</table>

### 5.3 The workout and the rest

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/workout.png" width="240" alt="The exercises of a workout"></td>
<td align="center" width="33%"><img src="docs/images/rest.png" width="240" alt="Rest timer"></td>
<td align="center" width="33%"><img src="docs/images/exercise-in-workout.png" width="240" alt="One exercise during a workout"></td>
</tr>
<tr>
<td valign="top"><b>The list</b><br>Done, next and still to do. Do them in any order.</td>
<td valign="top"><b>Rest timer</b><br>Starts by itself on top of the page, with the next set filled in below. Ready early? Just save the next set. Tap the time for this large clock. The screen stays on while you rest.</td>
<td valign="top"><b>One exercise</b><br>Its muscles, last time, best set and your own note, for example the height of the rack.</td>
</tr>
</table>

**Change the rest, or turn it off**

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/rest-settings.png" width="260" alt="Settings for the rest timer"></td>
<td align="center" width="50%"><img src="docs/images/log-without-rest.png" width="260" alt="Logging without rest"></td>
</tr>
<tr>
<td valign="top"><b>Your own times</b><br>Set the normal rest, and another for one exercise or training.</td>
<td valign="top"><b>Turned off</b><br>The button says <b>Save set</b> and goes straight to the next one. Good if you never want a timer.</td>
</tr>
</table>

**Write it all down afterwards**

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/write-down-when.png" width="260" alt="When was the workout, and what did you train"></td>
<td align="center" width="50%"><img src="docs/images/write-down.png" width="260" alt="Writing down a whole workout"></td>
</tr>
<tr>
<td valign="top"><b>When was it?</b><br>Under <b>Lift</b>, tap <b>Write down a workout you have done</b>. Choose the day and the time, and what you trained.</td>
<td valign="top"><b>All sets at once</b><br>Write <i>5 sets, 6 reps, 80 kilos</i> and tap <b>Fill in</b>, or <b>Same again</b>. Then tap only the sets that were different. There is no rest timer.</td>
</tr>
</table>

### 5.4 Swap or skip for today

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/swap.png" width="260" alt="Swapping an exercise for today"></td>
<td valign="top">
<p>Is someone using the bench? <b>Swap exercise</b> shows others for the same muscles, the ones you know first.</p>
<p>The training itself stays the same, unless you switch on <b>Always use the new one</b>.</p>
</td>
</tr>
</table>

### 5.5 Finish

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/workout-done.png" width="260" alt="Summary after a workout"></td>
<td align="center" width="50%"><img src="docs/images/save-as-training.png" width="260" alt="Saving a workout as a training"></td>
</tr>
<tr>
<td valign="top"><b>Summary</b><br>What you trained, what went up, and new records.</td>
<td valign="top"><b>Save as a training</b><br>Made it up as you went? Save it, and next time it is one tap.</td>
</tr>
</table>

---

## 6. Exercises and trainings

### 6.1 Find an exercise, or make one in seconds

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/find-exercise.png" width="240" alt="Searching for an exercise"></td>
<td align="center" width="33%"><img src="docs/images/new-exercise-quick.png" width="240" alt="A new exercise with guessed muscles"></td>
<td align="center" width="33%"><img src="docs/images/did-you-mean.png" width="240" alt="Did you mean this one?"></td>
</tr>
<tr>
<td valign="top"><b>Find</b><br>More than 160 common exercises, with a picture of the muscles.</td>
<td valign="top"><b>Make your own</b><br>Type a name. The app guesses the muscles and how the weight is counted. Change it if it is wrong.</td>
<td valign="top"><b>Did you mean…?</b><br>So the same exercise does not end up under two names.</td>
</tr>
</table>

### 6.2 All the details, and joining two

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/new-exercise-full.png" width="260" alt="All details of an exercise"></td>
<td align="center" width="50%"><img src="docs/images/join-exercises.png" width="260" alt="Joining two exercises"></td>
</tr>
<tr>
<td valign="top"><b>Details</b><br>Tap the muscles on the body, and choose how the weight is counted. Barbells and dumbbells can also be in <b>pounds</b>.</td>
<td valign="top"><b>Join</b><br>Two names for the same thing? Put them together, and keep all workouts.</td>
</tr>
</table>

**Body weight, and a plate or dumbbell too?** For back extensions, dips and pull-ups, write what you hold under **Extra kilos**. 0 is only your body.

**Hand grippers,** such as Captains of Crush: there is one exercise for the **left** hand and one for the **right**, so each has its own records. Tap your Captains of Crush, from *Guide* (25 kg) to *No. 4* (165 kg), or write the kilos of another gripper.

### 6.3 Your trainings

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/edit-training.png" width="260" alt="Editing a training"></td>
<td align="center" width="50%"><img src="docs/images/goal-set-by-set.png" width="260" alt="A goal for each set"></td>
</tr>
<tr>
<td valign="top"><b>Edit a training</b><br>Add several exercises at once, and change order, rest and goals. Copy it to make a similar one. The small figure under <b>Lift</b> shows which muscles it trains.</td>
<td valign="top"><b>Goals</b><br>Tap the reps beside an exercise, and change them right under it. The same reps in every set, such as 3 × 8, or <b>set by set</b>, such as 12, 10, 8.</td>
</tr>
</table>

**No fixed reps or exercises?** Turn that on in the training. Then there are no goals: you see what you did last time, and write what you do today. New exercises you add in a workout stay in the training for next time. *Ready for more weight* and the rep plan are off there.

### 6.4 Rep plan: change the reps after some weeks

For example 12, 10, 8 for a while, then 10, 8, 6, then 8, 6, 4, and then from the start again.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/rep-plan.png" width="260" alt="A rep plan with three steps"></td>
<td align="center" width="50%"><img src="docs/images/rep-plan-next-step.png" width="260" alt="Time for the next step"></td>
</tr>
<tr>
<td valign="top"><b>Set it up</b><br>Your own steps, for the exercises you choose. Change after 6 workouts, or any number, and choose <b>which trainings count</b>.</td>
<td valign="top"><b>When it is time</b><br>The app asks, with new weights filled in. Or let it change by itself.</td>
</tr>
</table>

- **Which workouts count:** tick the trainings that count together, for example *Push* and *Pull*, and leave the others out. It goes both ways. Each training still has its own steps. Or count all workouts.
- **New weights:** each set gets the weight you last used for that many reps. Reps you have not done before get one step more.
- **After a break** of 14 days it waits, and you do 2 more workouts before it changes.
- **Off** until you turn it on, under **Edit** in a training.

---

## 7. Machines and gyms

"50" on one machine is not "50" on another, even in the same gym, and some stacks only say 1, 2, 3. **So every machine has its own numbers, and the app never compares two machines.**

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/machine.png" width="240" alt="Three leg curl machines"></td>
<td align="center" width="33%"><img src="docs/images/machine-other-gym.png" width="240" alt="A machine in pounds"></td>
<td align="center" width="33%"><img src="docs/images/gyms.png" width="240" alt="Gyms and their machines"></td>
</tr>
<tr>
<td valign="top"><b>7.1 Each machine</b><br>Give it the <b>number</b> on its sign. Choose kilos, <b>pounds</b>, blocks or letters. What a block weighs is only for that machine.</td>
<td valign="top"><b>7.2 While you log</b><br>Choose the machine at the top. It shows <i>last time on this one</i>, and pounds are also shown in kilos.</td>
<td valign="top"><b>7.3 Your gyms</b><br>The machines for each part of the body, with your <b>best set</b> and when you last used it. Add them here, or let the app learn them as you log.</td>
</tr>
</table>

| | Everywhere | Only on the same machine |
|---|---|---|
| Sets, reps, trained muscles, history | ✅ | |
| Records, progress, *ready for more weight* | Free weights | Machines |
| Kilos in total | Free weights and known kilos | Blocks are left out, never guessed |

**Only machines belong to a gym.** Bench press, dumbbells, push-ups and pull-ups are the same everywhere. A special machine that only one gym has can be marked **Only at** that gym, and then it does not show up in the others.

**In a training:** tap **+ Add exercises**, and the machines you added are listed first under **Your machines**. The training remembers the one you choose. In another gym it uses the machine there.

**Assisted machines** help you, so **less weight is better**. The app knows it from the word *assisted* in the name, and you can change it under **The machine helps**. Records, progress and *ready for less help* then go the other way.

Only one leg curl in your gym? Then you never have to give it a number.

**Kilos or pounds:** the app itself uses kilos and kilometres. Pounds are only for machines and dumbbells that are marked in pounds. They are turned into kilos with the exact number, 1 lb = 0.45359237 kg, so 45 lb is 20.4 kg and not 20.

---

## 8. Ready for more weight

A quiet line while you log, only when you have really earned it.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/more-weight-line.png" width="260" alt="The line while logging"></td>
<td align="center" width="50%"><img src="docs/images/more-weight-why.png" width="260" alt="Why it is suggested"></td>
</tr>
<tr>
<td valign="top"><b>8.1 The line</b><br>Nothing changes unless you tap <b>Use</b>.</td>
<td valign="top"><b>8.2 Why?</b><br>What it would be, and the workouts behind it. <b>Not yet</b> hides it until you have done three more.</td>
</tr>
<tr>
<td align="center"><img src="docs/images/more-weight-not-yet.png" width="260" alt="Why nothing is suggested"></td>
<td align="center"><img src="docs/images/more-weight-rule.png" width="260" alt="Changing the rule"></td>
</tr>
<tr>
<td valign="top"><b>8.3 Why not?</b><br>You can always see what is missing.</td>
<td valign="top"><b>8.4 Your own rule</b><br>For all exercises or just one. Or switch it off.</td>
</tr>
</table>

**It needs all of this:** all reps in every set, 3 workouts in a row, at most 10 days between them, and the same weights each time.

**Which sets go up?** You choose, for all exercises or just one:

| | Now | Next |
|---|---|---|
| **Every set** (normal) | 12 × 50, 10 × 55, 8 × 60 | 12 × **52.5**, 10 × **57.5**, 8 × **62.5** |
| **Only the last set** | 12 × 50, 10 × 55, 8 × 60 | 12 × 50, 10 × 55, 8 × **62.5** |

With a [rep plan](#64-rep-plan-change-the-reps-after-some-weeks), only workouts in the same step are compared.

---

## 9. Look back and correct

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/history.png" width="260" alt="History of workouts and runs"></td>
<td align="center" width="50%"><img src="docs/images/old-workout.png" width="260" alt="An old workout with every set"></td>
</tr>
<tr>
<td valign="top"><b>9.1 History</b><br>Workouts, runs and stretching month by month, each with its own colour.</td>
<td valign="top"><b>9.2 An old workout</b><br>Every set as you did it. <b>Do it again</b> starts the same one.</td>
</tr>
<tr>
<td align="center"><img src="docs/images/progress.png" width="260" alt="Progress for bench press"></td>
<td align="center"><img src="docs/images/fix-a-set.png" width="260" alt="Correcting a set"></td>
</tr>
<tr>
<td valign="top"><b>9.3 Progress</b><br>The heaviest set, all kilos together, or reps, over time.</td>
<td valign="top"><b>9.4 Fix a mistake</b><br>Tap any set, today or a year ago. Records follow, and what you remove can be undone.</td>
</tr>
</table>

---

## 10. Running

**You never type in a run.** Sync your watch as always, open the app, and the run is there.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/running.png" width="260" alt="Running overview"></td>
<td align="center" width="50%"><img src="docs/images/running-before-garmin.png" width="260" alt="Running before Garmin is connected"></td>
</tr>
<tr>
<td valign="top"><b>10.1 Overview</b><br>Kilometres this year and week, and your latest runs.</td>
<td valign="top"><b>10.2 No Garmin?</b><br>Connect one, or hide running and use the app for lifting.</td>
</tr>
</table>

### 10.3 One run

Every kind of run opens the same way: **an overview first, then the details.** Tap any part to see the same details for only that part.

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/intervals.png" width="240" alt="Intervals: warm-up, 8 × 400 m, pause and cool-down"></td>
<td align="center" width="33%"><img src="docs/images/all-intervals.png" width="240" alt="All eight intervals"></td>
<td align="center" width="33%"><img src="docs/images/one-interval.png" width="240" alt="Interval 3 of 8"></td>
</tr>
<tr>
<td valign="top"><b>1. The overview</b><br>Warm-up, <b>8 × 400 m</b>, the pause between them, and cool-down.</td>
<td valign="top"><b>2. Tap 8 × 400 m</b><br>Every one with its time, pace and pulse.</td>
<td valign="top"><b>3. Tap one of them</b><br>Its own route, zones, pace and pulse. <b>Next ›</b> goes to the one after.</td>
</tr>
</table>

**The same details for every run and every part:** route, distance, time, pace, pulse, metres climbed, steps, minutes in each pulse zone, pace for each kilometre (each 100 m for short parts) and a pulse graph.

**The pause** is worked out when the watch shows it. If not, or if it is wrong, tap it and write it, such as `90` or `1:30`.

**The route** is only a line until you tap **Show map**. The map comes from [OpenFreeMap](https://openfreemap.org), which then sees which area you look at.

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/one-run.png" width="260" alt="A long run"></td>
<td align="center" width="50%"><img src="docs/images/race.png" width="260" alt="A race"></td>
</tr>
<tr>
<td valign="top"><b>An easy or long run</b><br>Has no parts, so it goes straight to the details.</td>
<td valign="top"><b>A race</b><br>Marked in every list and in your records. Set it under <b>Change → This was a race</b>.</td>
</tr>
</table>

### 10.4 Best times

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/records-running.png" width="260" alt="Running records"></td>
<td valign="top">
<p><b>Only a run of that distance counts.</b> A 5 km record needs a 5 km run, so a fast 5 km in the middle of 7 km does not count.</p>
<p>A watch is not exact, so the run may be <b>2% shorter or 5% longer</b>: 9.8 to 10.5 km counts as 10 km. The time is then for the distance itself. A short run gets a little extra time, at its own pace. Only distances <b>under 3 km</b>, such as 1 km, are found inside longer runs.</p>
<p><b>The time is the one on your watch,</b> without pauses. If the run was a little longer or shorter than 10 km, it is worked out for exactly 10 km. A run that looks faster but is not the record is shown under the graph, with the reason.</p>
<p><b>Tap a record</b> to open only that run, without the warm-up and cool-down.</p>
<p><b>Pace at the same pulse</b> shows if you got fitter, because it compares runs that were equally hard.</p>
</td>
</tr>
</table>

### 10.5 Runs that belong together

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/runs-that-belong-together.png" width="260" alt="Changing what belongs together"></td>
<td valign="top">
<p>Some people save warm-up, every fast lap and cool-down as separate runs. The app puts them together again. It also finds intervals in the <b>laps</b> of a single run.</p>
<ul>
<li><b>Less than 60 minutes between them</b> makes it one session. You can change the limit.</li>
<li><b>Hours between them?</b> Then it stays two runs, as on a day with two trainings.</li>
<li><b>Wrong guess?</b> Tap <b>Change</b> on the run. Say what each part is, split them, or put two together.</li>
</ul>
</td>
</tr>
</table>

---

## 11. Shoes

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/shoes.png" width="240" alt="Shoes and their kilometres"></td>
<td align="center" width="33%"><img src="docs/images/two-pairs.png" width="240" alt="Two pairs in one run"></td>
<td align="center" width="33%"><img src="docs/images/new-shoes.png" width="240" alt="Adding new shoes"></td>
</tr>
<tr>
<td valign="top"><b>11.1 Your shoes</b><br>The sole fills up towards the limit you set. You also see when each pair was <b>last used</b>, in yellow if it was today or yesterday.</td>
<td valign="top"><b>11.2 Two pairs in one run</b><br>Drag to where you changed, or choose after which part.</td>
<td valign="top"><b>11.3 New shoes</b><br>Can be chosen by itself for trail, intervals, races or long runs.</td>
</tr>
</table>

New runs go to the **default pair** by themselves. If you ran in another pair, change it on the run, or *last used* will be wrong.

Old pairs are **retired**, not deleted, so their kilometres stay. Retire the default pair, and the one you used last takes over.

---

## 12. Stretching

**Make a routine once, tap Start, and follow the timer.** The app counts how long each muscle was stretched in a week.

<table>
<tr>
<td width="25%"><img src="docs/images/stretch-home.png" alt="Your stretched muscles this week, and your routines"></td>
<td width="25%"><img src="docs/images/stretch-ready.png" alt="Getting ready, with a drawing of the stretch"></td>
<td width="25%"><img src="docs/images/stretch-hold.png" alt="Holding, with 42 seconds left"></td>
<td width="25%"><img src="docs/images/stretch-change.png" alt="Changing to the right side"></td>
</tr>
<tr>
<td align="center">Your week</td>
<td align="center">Get ready</td>
<td align="center">Hold</td>
<td align="center">Change side</td>
</tr>
</table>

### 12.1 The Stretch page

It has its own tab. Do you not stretch? Switch it off in **⚙ Settings**, and it is gone everywhere.

<p align="center"><img src="docs/images/stretch-bars.png" width="260" alt="A bar for every muscle, with a dashed line at the goal"></p>

At the top is **your stretching figure**. Further down, **every muscle has a bar** with its minutes this week, and a dashed line shows your goal. Both get brighter in levels:

| Level | With a goal of 5 minutes |
|---|---|
| **Below the goal** | Under 5 |
| **Goal** | 5 |
| **Double** | 10 |
| **Triple or more** | 15 |

**Not interested in every muscle?** Tap **Choose** on the graph, and tap the muscles you want to show or hide. **Only legs** hides the whole upper body in one tap. Your minutes are still counted for all of them.

The lines on the bars are the goal, double and triple. Everything starts again on Monday. Below are your routines, each with a **Start** button.

**First time?** Tap **Use the ready-made one**: nine stretches for legs and hips. The time is written in two parts: the stretching itself, and the whole time with 10 seconds to get ready for each side. The page shows a drawing of each one. Change it as you like.

Just one stretch, while the coffee is brewing? Tap **One stretch**.

### 12.2 Make a routine

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/stretch-routine.png" width="260" alt="A routine for legs and hips"></td>
<td align="center" width="50%"><img src="docs/images/stretch-edit.png" width="260" alt="Seconds, sets and sides for one stretch"></td>
</tr>
<tr>
<td valign="top"><b>The routine</b><br>Works like a training: add stretches, and drag them into order. It shows how long it takes in all.</td>
<td valign="top"><b>One stretch</b><br>How many seconds and how many sets. The app knows which stretches have a left and a right side.</td>
</tr>
<tr>
<td align="center"><img src="docs/images/stretch-find.png" width="260" alt="Choosing from a list of stretches"></td>
<td align="center"><img src="docs/images/stretch-own.png" width="260" alt="Making your own stretch"></td>
</tr>
<tr>
<td valign="top"><b>Find</b><br>30 common stretches, each with a drawing and a short text.</td>
<td valign="top"><b>Make your own</b><br>Name, muscles, and a picture: one of the drawings, or your own photo.</td>
</tr>
</table>

### 12.3 Do it

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/stretch-session.png" width="260" alt="The list of stretches, one done"></td>
<td valign="top">
<p>You see all stretches. <b>Tap one</b>, and this happens:</p>
<ol>
<li><b>Get ready:</b> 10 seconds to get into position, with the drawing and a short text. Need more? <b>+10 s</b>. Ready before? <b>Start now</b>.</li>
<li><b>Hold the left side:</b> the timer runs, and the ring gets shorter.</li>
<li><b>Change side:</b> a sound of its own, the drawing turns around, and you get 10 seconds again.</li>
<li><b>Hold the right side.</b> Then the next set, if there is one.</li>
</ol>
<p><b>Want more of one?</b> Tap <b>+1 set</b> while you hold it, just after, or in the list. Your routine stays as it is.</p>
<p><b>You can hear what to do:</b> 3, 2, 1 before every change, then rising tones to start, one long low tone when a stretch is done, and high and low in turn to change side.</p>
<p>With <b>Go on by itself</b>, the next stretch follows without touching the phone. Do them in any order, and skip what you like.</p>
<p>Only the time you really held counts. <b>Skip</b> halfway, and the half is kept. Close the app in the middle, and you can go on later.</p>
</td>
</tr>
</table>

**The drawings:** simple figures in the same style as yours, with the stretched muscle in pink. These are the nine in the ready-made routine:

![The nine stretches in the ready-made routine](docs/images/stretch-drawings.png)

### 12.4 Minutes per muscle

<table>
<tr>
<td align="center" width="33%"><img src="docs/images/stretch-done.png" width="240" alt="After a session"></td>
<td align="center" width="33%"><img src="docs/images/stretch-muscle.png" width="240" alt="Hamstrings week by week"></td>
<td align="center" width="33%"><img src="docs/images/stretch-front.png" width="240" alt="The figure coloured by stretching"></td>
</tr>
<tr>
<td valign="top"><b>When you finish</b><br>What you stretched, and how far each muscle is this week.</td>
<td valign="top"><b>One muscle</b><br>Week by week. You can also follow how far you reach, as a number of your own.</td>
<td valign="top"><b>On the front page</b><br>Switch the figure from <i>Trained</i> to <i>Stretched</i>. Same levels as on the Stretch page. The two never mix.</td>
</tr>
</table>

**How minutes are counted:** for **one side**. 2 × 60 seconds on each leg is 2 minutes for hamstrings, not 4, because each leg only got 2.

**The goal is 5 minutes a week for each muscle,** and you can change it. Here is what the research says:

- **At least 5 minutes a week**, preferably spread over 5 days or more, gave better flexibility in [a review from 2018](https://pubmed.ncbi.nlm.nih.gov/29506306/).
- **Up to about 10 minutes a week** gave the most in [a newer review](https://pubmed.ncbi.nlm.nih.gov/39614059/). More than that, or more than 4 minutes at a time, did not add anything. How many days it was spread over made no difference there.

So the two agree on the total, but not on how often. The app only counts the minutes.

### 12.5 In the rest of the app

- **My week:** put a routine on a day. It is pink, ticks itself off, and can go in your phone's calendar.
- **History:** old sessions, among your workouts and runs.
- **Stats:** minutes per week, month or year, and per muscle, also on the PC.
- **Backup:** included, also as a spreadsheet with one row per stretch.
- **Settings:** the goal, the time to get ready, sound, and going on by itself.
- **The figure has no hip flexors, outer thigh or feet.** They are only in the lists.
- **No pressure:** no reminders and no warnings, as in the rest of the app.

---

## 13. Stats and records

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/stats.png" width="260" alt="Stats overview"></td>
<td align="center" width="50%"><img src="docs/images/then-and-now.png" width="260" alt="Then and now"></td>
</tr>
<tr>
<td valign="top"><b>13.1 Overview</b><br>Sets, kilometres and stretching per week, month or year. Tap a bar in the kilometres to see the runs in it.</td>
<td valign="top"><b>13.2 Then and now</b><br>Pick two dates and compare every number. What got better is <b>green</b>.</td>
</tr>
<tr>
<td align="center"><img src="docs/images/records-lifting.png" width="260" alt="Lifting records"></td>
<td align="center"><img src="docs/images/year.png" width="260" alt="Year in review"></td>
</tr>
<tr>
<td valign="top"><b>13.3 Records</b><br>Update by themselves, and are sorted by part of the body. Every machine has its own record.</td>
<td valign="top"><b>13.4 Your year</b><br>Can be saved as a picture. The PC shows every day of it (<a href="#167-a-whole-year">16.7</a>).</td>
</tr>
</table>

---

## 14. Garmin, backup and settings

### 14.1 Connect Garmin

You do this **once**. After that, new runs come by themselves. If you only lift, skip it.

**What is the connector?** A small program that fetches your runs from Garmin and hands them to the app. It is ready-made, and you get your own copy.

> Your watch → Garmin → **your connector** → the app

**Why is it needed?** Garmin gives you a secret key to your runs, and only you may use it. A web page cannot keep a secret, so the key lives in your connector instead. It runs at Cloudflare, so new runs reach your phone also when your PC is off.

**Only want it on a PC?** Then you can [run the connector there](connector/README.md#run-it-on-your-pc), without GitHub or Cloudflare.

**You need**

| | What for | Price |
|---|---|---|
| **Garmin account** | You have it already, from your watch | – |
| **GitHub account** | Only for way A in part 2: your copy of the connector is stored here. [Make one](https://github.com/signup) | Free |
| **Cloudflare account** | Runs the connector. [Make one](https://dash.cloudflare.com/sign-up) | Free |

**Phone or PC?** Do parts 1 to 3 on **one** of them, and then part 4 on the other.

| You have | Do this |
|---|---|
| **Both** | Parts 1 to 3 on the PC, because copying between pages is easier there. Then part 4 on the phone |
| **Only a phone** | Parts 1 to 3 in the phone's browser. Skip part 4 |
| **Only a PC** | Parts 1 to 3. Skip part 4 |

<table>
<tr>
<td align="center" width="50%"><img src="docs/images/connect-garmin.png" width="260" alt="Connecting Garmin in three steps"></td>
<td align="center" width="50%"><img src="docs/images/connect-another-device.png" width="260" alt="Adding another device with a code"></td>
</tr>
<tr>
<td valign="top"><b>Parts 1 to 3</b><br>In the app: <b>Run → Connect Garmin</b>. It takes you through them.</td>
<td valign="top"><b>Part 4</b><br>The second device only scans a code.</td>
</tr>
</table>

#### Part 1: Make your key at Garmin

1. Open [Garmin's page for the key](https://connect.garmin.com/app/settings/personalApiToken) in a browser and log in. It is on Garmin's **website**, not in the phone app.
2. Choose **Create Key**, and accept the terms.
3. Choose **one year**, so you do not have to do this often. Then **Create**.
4. **Copy the key now.** Garmin only shows it once. Keep the page open until part 2 is done.

#### Part 2: Make your connector

There are two ways, and the result is the same. Choose **one**.

**A. With the button**, on a phone or a PC. For when you use the app from its web address.

1. In the app, open **Run → Connect Garmin**. Copy the **app code**, and tap **Open Cloudflare**.
2. Log in to Cloudflare, and let it use your GitHub account when it asks.
3. Paste your **Garmin key** in one field and the **app code** in the other.
4. Start it, and wait until Cloudflare says it is ready.

**B. From your PC**, if you have this folder there. It needs [Node.js 22](https://nodejs.org) or newer, but no GitHub account.

1. In the app, open **Run → Connect Garmin**, and copy the **app code**.
2. In the folder `connector`, copy the file `.dev.vars.example` and call the copy `.dev.vars`. Open it in Notepad, write the two secrets between the quotes, and save:

   ```
   GARMIN_KEY="your key from Garmin"
   APP_CODE="the code from the app"
   ```

   Git ignores this file, so it never goes to GitHub.
3. Open a terminal in the folder `connector`, and log in. A browser window opens, where you make an account or log in, and choose **Allow**:

   ```
   npx wrangler login
   ```
4. Send the connector to Cloudflare:

   ```
   npx wrangler deploy --secrets-file .dev.vars
   ```

   The first time, it may ask you to choose a name for your `workers.dev` address. Any free name will do.

#### Part 3: Link the app

1. Copy the **address** Cloudflare shows. It starts with `https://` and ends in `workers.dev`. With way B, it is in the terminal.
2. Paste it in the app, under **Run → Connect Garmin**, and tap **Test and link**. A brand new address can take a few minutes before it answers.
3. The app starts to fetch your old runs. You can use the app meanwhile.

With many runs, the app may say that **Garmin asks for a break**. Nothing is lost: open the app again later, and it goes on from where it stopped.

<img src="docs/images/first-fetch.png" width="260" alt="Fetching old runs">

#### Part 4: Your other device

1. On the first device: **⚙ → Runs and sync → Add another device**. A code is shown.
2. On the other: open the app. On a phone, [add it to the home screen](#12-on-your-phone-and-everywhere) first, and open it from there. Then **Run → Connect Garmin → I have a connector**.
3. Scan the code there. A PC without a camera? Use **Copy the link**, send it to yourself, and paste it.

**Many old runs?** Move a backup file to the second device before you scan. Then it does not have to fetch them all again.

This is only for **runs**. Your workouts are moved with a [backup file](#143-backup-and-moving-to-another-device).

**Once a year: a new key**

Garmin emails you about a week before the key runs out. If you miss it, the app says that Garmin no longer accepts the key. Everything you have fetched stays.

1. Make a new key, as in part 1.
2. In [Cloudflare](https://dash.cloudflare.com), open **Workers & Pages → your connector → Settings → Variables and Secrets**.
3. Replace the Garmin key, and choose **Deploy**. The app does not need to be linked again.

Used way B? Then you can also write the new key in `.dev.vars` and run the last command again.

**If something is wrong**

| Problem | What to do |
|---|---|
| **I lost the key** | Delete it on Garmin's page, make a new one, and put it in Cloudflare as above |
| **Someone saw my key** | The same. The old key stops working when you delete it |
| **The app cannot find the connector** | Check that the whole address was pasted, also `https://` |
| **I have a new address for the connector** | **⚙ → Runs and sync → Change the connector**. Paste it at number 3. The app code stays the same, so do not disconnect |
| **The app code is wrong** | Copy it again from the app, and replace it in Cloudflare |
| **Garmin asks for a break** | Wait a while, and open the app again. It goes on from where it stopped |
| **Something is missing from my runs** | Open **⚙ → Runs and sync → What does Garmin give?** and tap **Test**. The report holds only the *names* of Garmin's fields, so it is safe to share when you ask for help |
| **I want to stop** | Delete the key at Garmin and the connector at Cloudflare. Runs already in the app stay |

**Keep these secret:** the Garmin key, and the code for another device. Never paste the Garmin key in the app, in an email or in a chat.

### 14.2 Sync

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/sync.png" width="260" alt="Runs and sync"></td>
<td valign="top">
<p>New runs are fetched when you open the app. Without internet everything else works, and the runs come later.</p>
<p>Choose what to use from Garmin: runs, resting pulse, VO2 max and weight. Turn one on later, and its old days come too.</p>
</td>
</tr>
</table>

### 14.3 Backup, and moving to another device

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/backup.png" width="260" alt="Backup page"></td>
<td valign="top">
<p><b>Your data is only on your device</b>, so save a backup now and then. The app can remind you every month.</p>
<p><b>To use both phone and PC:</b> save on one, open the file on the other. Both sides are kept and joined.</p>
<p>You can also export a spreadsheet, with one row per set, per run or per stretch.</p>
</td>
</tr>
</table>

### 14.4 Settings

<table>
<tr>
<td width="280" valign="top"><img src="docs/images/settings.png" width="260" alt="Settings"></td>
<td valign="top">
<p>Everything you can change, on one page: figure, front page, week, exercises and gyms, more weight, rest timer, stretching, shoes, sync and backup.</p>
<p>The app has one look, which is dark, and uses kilos and kilometres.</p>
</td>
</tr>
</table>

---

# On the PC

## 15. What the PC is good for

The PC has the same features. The phone is for the gym, and the PC is for **looking back and planning** on a large screen.

| | Phone | PC |
|---|---|---|
| Log sets, rest timer | Best | Works |
| Set up trainings, exercises and the week | Works | Best |
| Graphs, tables, a whole year | Works | Best |
| Front page | Your own order | Its own order |

The PC has **its own copy of your data**. Move it with a backup file ([14.3](#143-backup-and-moving-to-another-device)). Doing this by itself is a later, optional step.

---

## 16. The pages on the PC

### 16.1 You

![The front page on the PC with numbered parts](docs/images/pc-you-numbered.png)

| # | Part | What it shows |
|---|---|---|
| 1 | **Height and weight** | Only numbers |
| 2 | **Last trained / This week / Stretched** | Colours by days since last time, by sets this week, or by minutes stretched |
| 3 | **The figure** | Both sides at once. Click a muscle to open it |
| 4 | **Lifting** | The lifts you chose |
| 5 | **Running** | The distances you chose |
| 6 | **Then and now** | Two dates beside each other |
| 7 | **Weight** | With your goal as a dashed line. Can be another number |
| 8 | **Kilometres per week** | The week that is not over is paler |
| 9 | **Menu** | The same five tabs as on the phone, and ⚙ |

### 16.2 Your own front page

![Setting up the front page on the PC](docs/images/pc-your-own-front-page.png)

Switch blocks on and off, and drag them into order. The phone's front page does not change.

### 16.3 My week

![My week on the PC](docs/images/pc-my-week.png)

This week and the next below each other. Drag a day to another day.

### 16.4 Lifting

![Lifting on the PC](docs/images/pc-lifting.png)

Trainings and exercises to the left. To the right: the graph, and every workout **set by set**.

### 16.5 Running

![Running on the PC](docs/images/pc-running.png)

Weeks, pace at the same pulse, pulse zones, routes and shoes on one page.

### 16.6 Stretching

![Stretching on the PC](docs/images/pc-stretching.png)

Routines to the left, minutes per muscle and per week to the right.

### 16.7 A whole year

![A whole year on the PC](docs/images/pc-a-whole-year.png)

One square per day: orange for lifting, blue for running, both colours when you did both. Click a day to open it.

### 16.8 Stats

![Stats on the PC](docs/images/pc-stats.png)

### 16.9 Garmin and backup

![Garmin and backup on the PC](docs/images/pc-garmin-and-backup.png)

---

For developers: [how it is built](docs/DEVELOPMENT.md) · [the connector](connector/README.md) · [the full plan](training-app-plan.md) · [drawings](docs/mockups/README.md) · [TODO](TODO.md)
