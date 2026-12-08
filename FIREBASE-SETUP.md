# Turning on Phone Party's connection (one-time, ~3 minutes)

Phone Party now connects phones to the big screen through **Firebase Realtime
Database** — the same free Firebase project your Watch Tracker already uses. It's
reliable on any wifi or mobile data. You just need to switch the database on once.

Everything here is free. You never type a card or a password into the app.

## What to do

1. Go to **console.firebase.google.com** and open the project
   **watched-trackewatch-trackerr** (the same one the Watch Tracker uses).
2. In the left menu: **Build → Realtime Database**, then click **Create Database**.
3. For the location, pick **Belgium (europe-west1)** — it's the closest to the UAE —
   then choose **Start in locked mode** and finish.
4. At the top of the database's **Data** tab you'll see its address. It looks like
   `https://watched-trackewatch-trackerr-default-rtdb.europe-west1.firebasedatabase.app`
   (or `...firebaseio.com`). **Copy that whole address.**
5. Open the **Rules** tab, delete what's there, paste in the text from
   `database.rules.json` (in this folder), and click **Publish**.

## Then tell me the address

Send me the address you copied in step 4 and I'll put it in the app's settings
(the `databaseURL` line in `firebase-config.js`) and push it live. After that,
reload the big screen and your phone, and joining a room will just work.

## What the rules do

Only the `rooms` area can be read or written, and only with a real 5-letter room
code. Rooms vanish the moment the big screen closes. No names, lists, or anything
personal are stored — just the current game inputs while you play.
