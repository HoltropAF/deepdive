# Setup guide

<p align="center"><img src="images/header-setup.png" width="100%" alt="Setup guide: a deepdive of your own"></p>

You can use deepdive without setting anything up. Open [the app](https://deepdive-olive.vercel.app), tap **Log a dive**, and you're done. Your log then lives on that one device.

Would you like the same log on your phone and your computer? Then you make your own copy, with its own web address and its own database. It takes about twenty minutes, it's free, and you only click, copy and paste. Nobody else is in between: other copies can't reach your dives, and you can't reach theirs.

It's easiest on a computer.

> Already have dives in the app? Take them along. **Download backup** in the old place, **Restore a backup** in the new one.

## 1. Copy the code

Make a free account at [GitHub](https://github.com/signup), open [deepdive](https://github.com/HoltropAF/deepdive) there and choose **Fork**, **Create fork**. That is your copy. For Supabase and Vercel you can then choose **Continue with GitHub**, so there are no extra passwords.

## 2. Make your database

1. Go to [supabase.com](https://supabase.com), sign in and choose **New project**. Pick a name, a password and a region near you. It takes a minute or two.
2. Open [database.sql](../../docs/database.sql), copy all of it, paste it into Supabase's **SQL Editor** and press **Run**. You should see "Success".
3. Open **Project Settings**. Under **Data API** is the **Project URL**, under **API Keys** the **publishable key**. Keep both at hand. Never use the secret or `service_role` key: that one opens everything.

The script makes one table, `deepdive_log`, and the rule that an account reaches only its own rows. You can run it again; it removes nothing.

## 3. Put it online

Go to [vercel.com](https://vercel.com), sign in with GitHub, choose your copy of deepdive and press **Import**. Before you deploy, open **Environment Variables** and add these two:

| Name | Value |
| --- | --- |
| `VITE_SUPABASE_URL` | the Project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | the publishable key |

Press **Deploy**. After a minute you get an address such as `my-deepdive.vercel.app`. That's your app. Without the two variables it works too, but on one device and without **Sync**.

## 4. Connect sign-in

The first sign-in works by emailing you a link, and Supabase needs to know where that link should lead. In Supabase, open **Authentication**, **URL Configuration**. Put your new address, with `https://`, in **Site URL**, and add it under **Redirect URLs** with `/**` behind it.

## 5. Sign in

<p align="center">
  <img src="images/settings-data.png" align="top" width="32%" alt="Settings, Data, with Sync at the top">
  <img src="images/sync.png" align="top" width="32%" alt="Sync: your email with a password, or a link">
  <br><i>Data, and signing in</i>
</p>

Open your address and go to **Settings**, **Data**, **Sync**. Fill in the email address of your Supabase account, because the built-in mail of Supabase only writes to that one. Then tap **Email me a link instead**.

The link signs you in. In the same place you can now choose a password, so you don't need the email next time. Do the same on your other devices.

## 6. Close the door behind you

You have your account, so nobody else needs to be able to make one. In Supabase, open **Authentication**, **Sign In / Providers** and switch off **Allow new users to sign up**. You can still sign in as always.

## Later

**A new version.** When deepdive gets something new, open your copy on GitHub and choose **Sync fork**, **Update branch**. Vercel puts it online by itself. If the notes in **What's new** mention the database, run `database.sql` again.

**Keep it awake.** A free Supabase project goes to sleep after a week without visits. Open it and choose **Restore project** to wake it. Your dives are on your device as well, so nothing is lost.

## A database you share with another app

The free plan has room for a few projects only, so one project can hold more than one app. deepdive has its own table and leaves the rest alone. Two things to know:

- The apps share one account, so also one password.
- **Site URL** can hold only one app. Add the address of every other app under **Redirect URLs**, with `/**` behind it. Without that, the link in the email opens the wrong app.
