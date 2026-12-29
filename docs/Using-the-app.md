# Using the app

This page goes from your first dive to a whole log. The pictures show invented example dives.

**On this page:** [Getting in](#getting-in) · [Log a dive](#log-a-dive) · [Bring in an old logbook](#bring-in-an-old-logbook) · [Trips and courses](#trips-and-courses) · [Wildlife](#wildlife) · [Stats](#stats) · [Make it yours](#make-it-yours) · [Keep your dives safe](#keep-your-dives-safe) · [When something is off](#when-something-is-off)

## Getting in

Open [deepdive](https://deepdive-olive.vercel.app) and start. You don't need an account. **Look around with example dives** fills the log with invented ones, and in **Settings**, **Data** you switch them off again. They never mix with your own dives or end up in a backup.

To put it on your phone, open **Settings**, **Data** and tap **Install the app**, or choose **Add to Home screen** in your browser's menu.

## Log a dive

<p align="center">
  <img src="readme/home.png" align="top" width="32%" alt="Home: a dive as a picture, with its animals on the line of the dive">
  <img src="images/log.png" align="top" width="32%" alt="Log a dive, from the surface down">
  <img src="readme/dive.png" align="top" width="32%" alt="A dive: the reef, the line down to 15 metres and the note">
</p>

Tap **Log a dive** and go down the page as you went down the dive: at the surface, going down, on the reef, the safety stop, and back up. Everything can be left out. Next time, one tap fills in the same place and buddy as your last dive.

Add the animals you met by searching, or type any name. The more you fill in, the more there is to see in the picture of that dive: a wreck, a wall, a pier, a night dive and a lesson each look different.

**Photos.** Add up to three under **Safety stop**. They are made smaller, and where they were taken is left out.

**Share a dive** with the arrow at the top of its page: as a drawing or with your own photo, tall for a story or square. Your note and your buddy are never on it.

**Home** shows one dive to remember. Were you under water on this day in an earlier year? Then that dive comes first. Tap an animal in a bubble, or **Another dive** for the next one.

Don't need all the questions, or want more, like water temperature and tank pressure? Choose them in **Settings**, **Logs**.

## Bring in an old logbook

Did you keep your dives in another app or on paper? In **Settings**, **Data**, tap **Let AI fill in your dives**.

1. Copy the instructions.
2. Paste them in the AI you use, together with your screenshots or photos of the pages. That AI reads what you send it; DeepDive itself sends nothing.
3. Paste its answer back. You see which dives it found before anything is added, and dives you already have are skipped.

Check the depths and dates afterwards: an AI can misread handwriting.

## Trips and courses

<p align="center">
  <img src="readme/logs.png" align="top" width="32%" alt="Logs: a trip with its stamp and how deep each dive went">
  <img src="images/trip.png" align="top" width="32%" alt="A trip: its dives, and what was the same for all of them">
</p>

Dives that belong together, like a course or a week away, can be one group. The school, the suit, the tank and the weights are then filled in once. Under **Logs** you switch between **Trips and courses** and **All dives**, a table you can sort by depth and time and narrow down with the quick filters. A calendar is there too, if you switch it on in **Settings**, **Logs**.

## Wildlife

<p align="center">
  <img src="readme/wildlife.png" align="top" width="32%" alt="Wildlife by day">
  <img src="images/night.png" align="top" width="32%" alt="Wildlife by night: animals that are active at night stand out">
  <img src="images/card.png" align="top" width="32%" alt="The card of a clownfish, with numbers that show how to recognise it">
</p>

One long reef, from the open water down to the sand. **Met** holds the animals you have seen, **Not yet** the ones still to find. The sun and the moon switch between day and night, and the button in the search bar opens the filters.

Tap an animal for its card. **Recognise** has a plate with numbers that show what to look at, the kind it is easy to mix up with, where to spot it, its depth and range, and its place on the Red List of the IUCN. **Biology** has its classification, size and food. **My records** lists the dives you met it on. Animals of one family swim together, such as the sea turtles.

**Touch an animal** and see what it does. Most of it is what it really does when it is startled.

**Your own animals.** Type any name in a dive, or tap **Who else?** in Wildlife. On its card you can say it is the same as another animal (names differ from place to place), or put it in a group.

**Saw something, but forgot on which dive?** Add it from Wildlife or from a trip, without choosing a dive.

## Stats

<p align="center">
  <img src="readme/stats.png" align="top" width="32%" alt="Stats: the dive watch and the depth of every dive">
  <img src="images/places.png" align="top" width="32%" alt="Places: a world map with the countries you dived in, and their stamps">
  <img src="images/badges.png" align="top" width="32%" alt="Badges: your level and the medals">
</p>

The watch turns by itself, or at a tap: time on the surface, dives, and more. **Places** has the map, **Animals** who you met most, **Gear** what was left in your tank, how you went in and what you wore. **Badges** holds your level, the medals from bronze to diamond, and the badges. They are worked out from your dives, so there is nothing to keep up. Under **Secrets** are nine more, and you only get a hint.

## Make it yours

**Settings**, **Look** has light and dark, and six colours. **Profile** has your name, your certificate and the dives you made before this app, so new ones are numbered on from there. Tap the puffer three times. 🐡

On special days something small changes, like a hat for the puffer. Fill in your birthday under **Profile** if you want one then too, or switch **Seasons** off under **Look**.

## Keep your dives safe

**On one device**, your dives are only in that browser. Tap **Download backup** in **Settings**, **Data** now and then. On an iPhone, put the app on your home screen first: Safari can clear a website's storage when you haven't opened it for a week.

**On all your devices**, you need [your own copy](Setup-guide.md). There, tap **Sync** in **Settings**, **Data** and sign in with your email. The first time you get a link; after that you can choose a password. Your dives stay on the device as well, so everything keeps working without internet, and what you change is sent once you are back online.

**Restore a backup** adds what is missing and deletes nothing. Your photos are in it too. **Delete everything** empties this device; what is in your database stays there.

## When something is off

| What you see | What to do |
| --- | --- |
| My log is empty | It lives in one browser, at one web address. Open the app in the same browser as before, or restore a backup |
| "There is no account with this address" | The site above takes no new accounts. Use it on your device, or make [your own copy](Setup-guide.md) |
| The email doesn't come | Look in your spam folder. In your own copy, it only goes to the address of your Supabase account |
| "Photos stay on this device" | Your database is from before there were photos. Run [`database.sql`](database.sql) once more |
| The link opens another app | See [Setup guide](Setup-guide.md#a-database-you-share-with-another-app) |
| "No connection to the database" | Free Supabase projects sleep after a week without visits. Open yours at [supabase.com](https://supabase.com) and choose **Restore project** |
