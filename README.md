<p align="center">
  <img src="docs/assets/header.svg" alt="deepdive: the name floats out of the snorkel of a dive mask in a sunken ruin, with a coral reef behind the cracked glass. Carved in the stone: down to the last bubble" width="760">
</p>

<p align="center">
  <a href="https://deepdive-olive.vercel.app"><img src="https://img.shields.io/badge/open_the-app-ec6a5c?style=for-the-badge&labelColor=0f3f4c" alt="Open the app"></a>
  <a href="https://github.com/HoltropAF/deepdive/wiki"><img src="https://img.shields.io/badge/read_the-guide-ec6a5c?style=for-the-badge&labelColor=0f3f4c" alt="Read the guide"></a>
  <a href="https://buymeacoffee.com/annuhfloor"><img src="https://img.shields.io/badge/Buy_me_a_coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

<p align="center">
  Every dive you've made, in a log that works the way you want it to.<br>
  Write down where you went, how deep it was and which animals you met.
</p>

<p align="center">
  <img src="docs/readme/home.png" alt="Home: one dive as an underwater picture, with its animals on the line of the dive" width="18%">
  <img src="docs/readme/night.png" alt="A night dive: strings of blue light from ostracods rise through the dark, behind an octopus" width="18%">
  <img src="docs/readme/logs.png" alt="Logs: a trip with its stamp and how deep each dive went" width="18%">
  <img src="docs/readme/wildlife.png" alt="The Library, with Wildlife first: a long reef with the animals met so far" width="18%">
  <img src="docs/readme/stats.png" alt="Stats: the dive watch and the depth of every dive" width="18%">
</p>

## What it does

- 🐠 **Logging is a dive itself**: from the dive shop to the reef, screen by screen, and back up past the safety stop. The weather and the water change with what you fill in. Leave out what you like, and dive it again whenever you open it.
- 🌊 **A dive to remember** on the home screen: one of your dives as a picture, with the animals you met swimming past. A wreck, a wall, a pier, a night dive or a lesson each have their own place.
- 🎓 **Dives that belong together**, like a course or a trip, share the school and the gear. You fill those in once, and every trip gets its own poster and stamp.
- 🐙 **A field guide for 73 animals**: a plate with what to recognise each one by, its classification, range, depth and Red List status, and where to spot it. Any other animal can be added by name, joined with one you already have, or put in a group.
- 🌙 **The reef by day and by night**, with a search bar and filters for where animals live, their family, when they are active and their place on the Red List.
- 📚 **A library that fills itself**: your dive schools, buddies, places and gear, each with its own page, your own notes, and a world map of where you dived.
- ⌚ **Stats** with a dive watch that counts how long you have been on the surface.
- 📸 **Photos and sharing**: up to three photos with a dive, and any dive as a picture to share.
- 🎓 **Your training as one line**: courses with their modules, and how deep you can go, with the names of PADI or SSI.
- 🧳 **Plan a trip**, with only the days and the place. Before you go there is a card to show at the dive school, how much weight to ask for, whether you need a refresher, and who you could meet there.
- 📓 **Your old logbook, filled in by an AI**: it reads your screenshots or paper pages, and you check the result before it is added.
- 🏅 **Medals, badges and levels**, from bronze to diamond, and a few secrets to find. The page of a dive in your logbook shows which ones you earned on it.
- 🤿 **Works without internet**, so also on a boat.

The pictures show invented example dives.

## Start your log

There are three ways to use deepdive.

| | What you get | Where your dives are |
| --- | --- | --- |
| **Look around** | Example dives, to see how it works | Nowhere: they are invented, and one tap takes them away |
| **On this device** | Your own log, right away. No email, no account | Only in that browser, on that one device |
| **Your own copy** | The same on all your devices, with your own web address | On your devices, and in your own [Supabase](https://supabase.com) database, which only you manage |

**The first two** are at **[deepdive-olive.vercel.app](https://deepdive-olive.vercel.app)**: tap **look around with example dives** or **Log a dive**. That site takes no new accounts, so nobody else's dives end up with me.

**Your own copy** is made with the [Setup guide](https://github.com/HoltropAF/deepdive/wiki/Setup-guide). Did you start on one device? A backup brings your dives along.

New here? [Using the app](https://github.com/HoltropAF/deepdive/wiki/Using-the-app) goes from your first dive to a whole log. The rest is in the [wiki](https://github.com/HoltropAF/deepdive/wiki).

## Work on the code

```bash
pnpm install
pnpm dev
```

Without settings the app has no sync and connects to nothing, which is fine for most work. `pnpm onefile` puts the whole app in one file, `deepdive.html`, that you can open anywhere.

### Where everything is

| Folder | What is in it |
| --- | --- |
| [`src/screens`](src/screens) | The screens: Home, Logs, Wildlife, Stats, Settings, and the pages and forms on top of them |
| [`src/components`](src/components) | The parts they share, like the compass, the watch and the puffer |
| [`src/scenes`](src/scenes) | The places behind a dive, one file each. [`places.tsx`](src/scenes/places.tsx) chooses which one a dive gets |
| [`src/styles`](src/styles) | The colours and the look, one file for each part |
| [`src/assets`](src/assets) | The animals and the letters |
| [`docs`](docs) | The [wiki](https://github.com/HoltropAF/deepdive/wiki) and its pictures, and [`database.sql`](docs/database.sql) for a database of your own |
| [`src`](src) | What the app knows: dives, animals, badges, settings, saving, the backup and the sync |

Every push is checked: `pnpm test` for the counting and the drawings, `pnpm build`, and `pnpm e2e`, which uses the app in a browser as a person would.

deepdive is open source under the [MIT licence](LICENSE), so you are free to use and change it. The letters of the titles, Gelasio, have a licence of their own: the [SIL Open Font License](https://openfontlicense.org).

---

<p align="center">
  Built by <a href="https://instagram.com/AnnuhFloor">@annuhfloor</a>, one dive at a time. 🐡<br>
  More from me: <a href="https://github.com/HoltropAF/concert_tracker">settracker</a> · <a href="https://github.com/HoltropAF/myrecipes">myrecipes</a> · <a href="https://github.com/HoltropAF/sideQuest">SideQuest</a> · <a href="https://github.com/HoltropAF/Decoding_AI_course">Decoding AI</a>
</p>
