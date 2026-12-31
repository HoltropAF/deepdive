# Troubleshooting

<p align="center"><img src="images/header-troubleshooting.png" width="100%" alt="Troubleshooting: for when you surface with a question"></p>

Something not doing what you expected? Tap the sentence that sounds like your problem.

One thing before you try anything big: download a backup first, under **Settings**, **Data**, **Backup**. And never clear the browser's site data without one, because that removes everything.

## In the app

<details>
<summary><b>My log is empty</b></summary>
<br>

Your dives are in one browser, at one web address. Open deepdive in the same browser as before, at the same address. On an iPhone, the app on your home screen and Safari each keep their own log.<br><br>Do you have a backup? Tap **Restore a backup** in **Settings**, **Data**.

</details>

<details>
<summary><b>There are dives in it that I never made</b></summary>
<br>

Those are the example dives. Switch them off in **Settings**, **Data**, **This device**. Your own dives stay.

</details>

<details>
<summary><b>I turned off a field, and now I can't find what I wrote</b></summary>
<br>

It's still there. A dive that has something in a field keeps showing it. In **Settings**, **Logs** you can switch the field on again for new dives.

</details>

<details>
<summary><b>The form doesn't ask what I want to write down</b></summary>
<br>

Open **Settings**, **Logs** and switch it on. Swell, start time, water temperature and visibility in metres are off at first.

</details>

<details>
<summary><b>My dive is not on the map</b></summary>
<br>

deepdive knows most countries and many well-known dive areas by name. Fill in **Country or area** at the dive or its trip, for example "Moalboal, Philippines". Places it doesn't know are listed below the map.

</details>

<details>
<summary><b>An animal is called something else, or is in it twice</b></summary>
<br>

Open the card of the one you typed yourself, go to **My records** and tap **Edit name or group**. Type the name it should have. If that one already exists, the two become one, with all their dives.

</details>

<details>
<summary><b>A photo can't be added</b></summary>
<br>

Some browsers can't open every kind of picture, such as HEIC from an iPhone on an Android phone. Make a screenshot of the photo, or save it as a JPEG, and add that. A dive has room for three.

</details>

<details>
<summary><b>"Not saved: the storage of this browser is full"</b></summary>
<br>

Nothing was changed. Browsers give each website limited room, and none in some private windows. Download a backup, make room on your phone, and try again.

</details>

<details>
<summary><b>Nothing moves</b></summary>
<br>

Look at **Movement** in **Settings**, **Look**. If your phone is set to less motion, deepdive keeps still too.

</details>

<details>
<summary><b>The app looks out of date</b></summary>
<br>

Tap **Check for updates** at the top of **Settings**. If there is a new version, it says **Update to** with its number. The app never updates by itself, so if you chose **Later** before, this is where you find it.<br><br>The icon on your home screen can stay the old one until you install the app again. Make a backup before you do.

</details>

<details>
<summary><b>An animal fact is wrong</b></summary>
<br>

Please [tell me](https://github.com/HoltropAF/deepdive/issues/new): which animal, what is wrong, and if you can, where I can read it.

</details>

## Bringing in dives with an AI

<details>
<summary><b>"There are no dives in that text"</b></summary>
<br>

Paste the whole answer, with the block of code in it. If the AI only chatted, ask it: "give me the code block as in the instructions".

</details>

<details>
<summary><b>"That answer is not complete"</b></summary>
<br>

Long answers are sometimes cut off. Ask the AI to continue, or give it fewer screenshots at a time. You can do it in rounds: dives you already have are skipped.

</details>

<details>
<summary><b>Some dives have the wrong date</b></summary>
<br>

Dates like 03/04 can be read in two ways. Tell the AI how your logbook writes them, or correct the dive with **Edit**.

</details>

## Signing in and sync

<details>
<summary><b>"There is no account with this address"</b></summary>
<br>

The site of the author takes no new accounts. Use deepdive on your device without one, or make [your own copy](Setup-guide.md).

</details>

<details>
<summary><b>The email doesn't come</b></summary>
<br>

Look in your spam folder. In your own copy, the built-in mail of Supabase only writes to the address of your Supabase account, and only a few times an hour. After the first time, choose a password and you don't need the email any more.

</details>

<details>
<summary><b>The link opens another app</b></summary>
<br>

You share one Supabase project between apps. Add the address of deepdive, with `/**` behind it, under **Redirect URLs**. See the [Setup guide](Setup-guide.md#a-database-you-share-with-another-app).

</details>

<details>
<summary><b>"No connection to the database"</b></summary>
<br>

Are you online? A free Supabase project also goes to sleep after a week without visits. Open it at [supabase.com](https://supabase.com) and choose **Restore project**. Your dives are on your device in the meantime.

</details>

<details>
<summary><b>"Photos stay on this device until you run database.sql again"</b></summary>
<br>

Your database is from before there were photos. Copy [database.sql](../../docs/database.sql) once more into the **SQL Editor** of Supabase and press **Run**. Nothing is removed.

</details>

<details>
<summary><b>"This device has the dives of another account"</b></summary>
<br>

Someone else signed in here before. Download a backup, use **Delete everything** under **Advanced**, and then sign in.

</details>

Still stuck? [Open an issue](https://github.com/HoltropAF/deepdive/issues/new) and tell what you did, what you saw, and on which phone or browser. The version is at the top of **Settings**.
