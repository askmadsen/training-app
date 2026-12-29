# The connector

A small program between Garmin and the training app. Garmin does not let a web page ask for your runs directly, and your key must not be in the app. So the connector holds the key, and only answers an app that has your code.

**To set it up, follow the [guide](../README.md#141-connect-garmin).**

- **Two secrets:** `GARMIN_KEY` from Garmin, and `APP_CODE` from the app. Nobody can read them back.
- **It can only fetch:** the list of activities, one activity's file, resting pulse, VO2 max and weight. It cannot change anything at Garmin.
- **It saves nothing,** unless you add the calendar below.

## Try it on your PC

Copy `.dev.vars.example` to `.dev.vars`, fill in the two secrets, and run `npm run connector` from the folder above. Git ignores `.dev.vars`.

Each line it prints is a status and what was asked for, never your key or your data.

## Calendar

Optional. Your phone's calendar can follow *My week* by itself. That needs a place to keep the calendar:

1. In Cloudflare: **Storage & databases → KV → Create**. Call it for example `calendar`.
2. Open your connector there: **Settings → Bindings → Add → KV namespace**. Name it `CALENDAR`, and choose the one you made.
3. In the app: **My week → Calendar**.

The calendar's address is long and secret, but anyone who has it can read your week. *Not tried on Cloudflare yet, and the names of the menus may differ.*
