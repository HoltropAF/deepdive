# Developer guide

<p align="center"><img src="images/header-developer.png" width="100%" alt="Developer guide: how it is built, and how to change it"></p>

deepdive is a small React app without a server of its own. This page is for people who want to know how it works, or who want to change it. If you only want your own copy running, the [Setup guide](Setup-guide.md) is all you need.

## How deepdive is built

The app runs in your browser and works without an account. Dives are in the browser's storage, photos in IndexedDB, and a service worker keeps the app's files there, so it opens without internet. **Supabase** comes in only when you sign in on your own copy: it checks who you are and keeps a copy of your log in one table. **Vercel** serves the built files. There are no server functions and no secrets to look after.

There are no other outside services. The fonts, the drawings, the world map and all animal facts are part of the app.

## Getting set up

You need Node.js 22.12 or newer, [pnpm](https://pnpm.io) and Git. Fork [the repository](https://github.com/HoltropAF/deepdive), then:

```sh
git clone https://github.com/YOUR_GITHUB_USERNAME/deepdive.git
cd deepdive
pnpm install
pnpm dev
```

Open the address it prints. Without settings the app has no sync and connects to nothing, which is fine for most work. To work with sync, make a file `.env.local`:

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Everything that starts with `VITE_` ends up in the public app, so never put a secret or `service_role` key there. For sign-in on your computer, add `http://localhost:5173/**` to the redirect URLs in Supabase. The app on your computer then talks to the same database as your live app, so what you delete is really deleted.

The author's own site is the one exception in the code: a build from the author's repository uses the author's project and takes no new accounts (`ownerBuild` in `vite.config.ts`, `ownSite` in `src/remote.ts`). A fork never connects to it.

## Making a change

```sh
pnpm test
DD_OWNER_BUILD=1 pnpm build
pnpm e2e
```

`pnpm test` checks the counting, the drawings and the facts. `pnpm build` also checks the types. `pnpm e2e` uses the built app in a browser as a person would, with an invented database for the sync; it needs that owner build, and once `pnpm exec playwright install chromium`. GitHub runs all three on every push to `main`.

`pnpm onefile` puts the whole app in one file, `deepdive.html`, that opens without a server. It has no sync.

## Where everything is

| Path | Contents |
| --- | --- |
| `src/App.tsx` | The frame: the tabs, the sheets on top of them, and the compass |
| `src/useLog.ts` | The one place where the log is read and changed, with Undo, parties and backups |
| `src/dives.ts` | What a dive and a group are, and how anything is cleaned into one. A dive leaves a field empty to follow its group (`fill`, `strip`) |
| `src/storage.ts`, `src/photos.ts` | Browser storage, and photos in IndexedDB. A dive or a buddy only knows the names of its photos |
| `src/sync.ts`, `src/remote.ts`, `src/useSync.ts` | The rules, the Supabase calls, and when to sync |
| `src/backup.ts`, `src/aiDives.ts`, `src/aiMore.ts` | The backup file, and the prompts and readers for dives, animals and courses from an AI. `src/svg.ts` cleans their drawings |
| `src/wildlife.ts`, `facts.ts`, `spots.ts`, `plates.json` | The animals: which there are, their facts, where to spot them, and the plates |
| `src/families.ts`, `kinds.ts`, `sightings.ts` | Groups of animals, what you decide about your own ones, and sightings without a dive |
| `src/cards.ts`, `src/library.ts`, `src/names.ts` | Your notes about schools, buddies, places and gear (kept with the profile), the shelves of the Library, and names: spelling, typos, and dives of the same week |
| `src/training.ts` | The courses and modules of PADI and SSI, refreshers, and what could come next |
| `src/trip.ts` | Before you go: counting down, who lives there, and the weight you had |
| `src/ascent.ts` | The stops on the way up, and the line they make |
| `src/found.ts` | What you found on a dive, for the page in the logbook: how often you had met each animal by then, and where it goes in the picture |
| `src/atlas.ts` | Dive areas and countries, found by the words in a place name |
| `src/badges.ts`, `secrets.ts`, `seasons.ts`, `tricks.ts` | Levels, medals and badges, the secrets, special days, and what an animal does when you touch it |
| `src/shareCard.ts` | The picture you share, drawn on a canvas |
| `src/screens/` | The five tabs, and the pages and forms on top of them |
| `src/components/` | The parts they share |
| `src/scenes/` | The places behind a dive. `places.tsx` chooses which one a dive gets |
| `src/styles/` | The looks, one file for each part. `theme.css` works out every colour from one hue |
| `public/sw.js` | The offline copy. The build fills in the list of files |
| `docs/database.sql` | The table for a database of your own |
| `docs/wiki/`, `scripts/wiki.cjs` | This wiki, and the script that publishes it |

## Data

Everything in the browser's storage starts with `dd-`. The log itself is in `dd-dives`, `dd-groups`, `dd-animals` (what you decided about your own animals), `dd-sightings` and `dd-profile`. The rest are preferences of this device.

A dive needs only an `id` and a `date`. Other fields are left out when they are empty, and `cleanDive` drops anything it doesn't know. Example dives carry `example: true`; they are never in a backup or the sync, and become your own when you change one.

A backup is one JSON file with `app`, `version`, `dives`, `groups`, `animals`, `sightings`, `profile` and `photos`.

## Sync

There is one table, `deepdive_log`, with a row for every dive, group, animal, sighting, profile and photo: `owner_id`, `kind`, `id`, `data` and `deleted`. Row-level security lets an account reach only its own rows.

For each item the app compares three things: what this device has, what the database has, and what both had after the last sync (`dd-sync`). That last one tells a new dive from one that was deleted. If both sides changed, a dive wins from its deletion, and otherwise the last change does. `plan` in `src/sync.ts` holds these rules and is tested on its own.

Photos travel apart from the log, one by one, because they are large and never change.

## Adding an animal

1. Draw it as a square picture of 480 by 480 pixels without a background, facing right, in `src/assets/animals/` as `.webp`.
2. Add it to the list in `src/wildlife.ts`.
3. Give it facts in `src/facts.ts`, with its family, and a place to look in `src/spots.ts`.
4. Give it a plate in `src/plates.json`: three or four `marks` that point at the drawing (`at` is a point from 0 to 100), its classification and a rough range.

`pnpm test` tells you what is missing. Use sources a biologist would accept, and only point at what the drawing really shows.

## Contributing

Corrections to the animals are the most welcome of all, with a source. For anything big, start with an [issue](https://github.com/HoltropAF/deepdive/issues), so that you don't build something that doesn't fit. Keep changes small, and add a line to `NEWS` in `src/screens/Settings.tsx` when people will notice them. deepdive is released under the [MIT licence](../../LICENSE), so you are also free to take your copy in your own direction.

One rule stays: nothing in the app may tempt a diver to go deeper or stay longer.

## The wiki

The pages are in `docs/wiki`. When something there changes on `main`, a small job copies them to the GitHub wiki, so change them there and not in the wiki itself.
