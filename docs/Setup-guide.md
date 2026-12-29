# Setup guide

With a copy of your own, your dives are on all your devices, in a database that only you manage. It takes about twenty minutes, it is free, and you don't write any code. Is one device enough? Then you don't need this page: open [deepdive](https://deepdive-olive.vercel.app) and start.

You need the code in your own GitHub account first: make a free account at [GitHub](https://github.com/signup), open [deepdive](https://github.com/HoltropAF/deepdive) and choose **Fork**.

## 1. Make a database

1. Sign in at [supabase.com](https://supabase.com) and choose **New project**.
2. Open the **SQL Editor**, paste everything from [`database.sql`](database.sql) and click **Run**. It makes one table, and the rule that an account only reaches its own rows. You can run it again without losing anything.
3. Keep two things at hand, from **Project Settings**, **API**: the project's address and its publishable key.

## 2. Put the app online

1. In [Vercel](https://vercel.com), choose **Add New**, **Project** and import your repository.
2. Add two environment variables: `VITE_SUPABASE_URL` with the address, and `VITE_SUPABASE_PUBLISHABLE_KEY` with the key.
3. Click **Deploy**. After a minute you have your own web address.

Without the two variables the app works too, on one device and without **Sync**.

## 3. Sign in

1. In Supabase, open **Authentication**, **URL Configuration**. Fill in your new address as **Site URL**, and add it with `/**` behind it under **Redirect URLs**.
2. Open your address, go to **Settings**, **Data**, **Sync**, and tap **Email me a link instead**. Use the email address of your Supabase account: the built-in mail only writes to that one.
3. Signed in? Then choose a password in the same place, if you like.
4. **Close the door behind you**: in Supabase, under **Authentication**, **Sign In / Providers**, switch off **Allow new users to sign up**.

Did you already have dives on another address? **Download backup** there, and **Restore a backup** here.

## A database you share with another app

The free plan has room for a few projects only, so one project can hold more than one app. DeepDive has its own table, `deepdive_log`, and leaves the rest alone. Two things to know:

- The apps share one account, so also one password.
- **Site URL** can hold one app only. Add the address of every other app under **Redirect URLs**, with `/**` behind it. Without that, the link in the email opens the wrong app.

## Later

- **Keep it awake.** A free project sleeps after a week without visits. Your dives are safe: they are on your device, and **Restore project** in Supabase wakes it.
- **The author's site** is the one exception in the code: a build from the author's repository knows the author's database, and takes no new accounts (`ownerBuild` in [`vite.config.ts`](../vite.config.ts)). A copy never connects to it.
