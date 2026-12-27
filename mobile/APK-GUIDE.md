# How to make the Ticket2Sabarimala phone app (APK)

This guide turns the `mobile` folder into an Android app file (`.apk`) that you can install on any Android phone.
You do this once on a computer (Windows, Mac or Linux). The build itself happens on Expo's free cloud computers,
so you do **not** need Android Studio.

---

## Easiest way: a direct download link from GitHub (no computer setup)

Current download link (always the newest version):

```
https://github.com/Gokul812k6/sabari-private-browser/releases/latest/download/ticket2sabarimala.apk
```

The project builds its own APK on GitHub for free, and publishes it at a fixed link.

1. In Bolt, connect the project to GitHub (the GitHub button at the top) and create a new **public** repository.
2. On github.com, open the repository and tap the **Actions** tab. If asked, tap **Enable workflows**.
3. Wait for **Build Android APK** to show a green tick (about 15 to 25 minutes the first time).
   If it does not start by itself, open it and tap **Run workflow**.
4. Your direct download link is then:

   ```
   https://github.com/YOUR-NAME/YOUR-REPO/releases/latest/download/ticket2sabarimala.apk
   ```

   Replace `YOUR-NAME` and `YOUR-REPO` with your GitHub name and repository name.
   Open it on the phone, or share it with family. Then follow **Step 7** below to install.

Every time you change the phone app in Bolt, GitHub builds a fresh APK at the same link.
This APK uses a shared test signature: fine for installing on phones, but for the Google Play Store
use the Expo method below.

If the repository is **private**, the link only works for people signed in to GitHub with access.

---

## Other way: build with a free Expo account

### What you need

1. A computer with internet.
2. An Android phone (Android 7 or newer).
3. A free Expo account. Create one at https://expo.dev/signup.

---

## Step 1: Download the project

1. In Bolt, use **Download** (or export to GitHub) to get the project as a ZIP file.
2. Unzip it. You will see a folder named `mobile` inside.

## Step 2: Install Node.js (one time only)

1. Go to https://nodejs.org and download the **LTS** version.
2. Install it with the default options.
3. Open a terminal:
   - Windows: press Start, type **cmd**, press Enter.
   - Mac: open **Terminal**.

## Step 3: Open the mobile folder in the terminal

Type `cd ` (with a space), then drag the `mobile` folder into the terminal window, and press Enter.

```
cd path/to/project/mobile
```

## Step 4: Install the app's parts

```
npm install
```

Wait until it finishes. This can take a few minutes.

## Step 5: Sign in to Expo

```
npx eas-cli@latest login
```

Type the email and password of your Expo account.

## Step 6: Build the APK

```
npm run build:apk
```

The first time, it asks a few questions. Answer like this:

| Question | Answer |
| --- | --- |
| Create an EAS project? | **Y** (yes) |
| Generate a new Android Keystore? | **Y** (yes). Expo keeps this safely for you. |

Then the build starts in the cloud. It usually takes 10 to 20 minutes.
You can close the terminal; the build keeps running. You can watch it at https://expo.dev under **Builds**.

## Step 7: Get the APK on your phone

When the build is done you get a link and a QR code.

1. Open the link (or scan the QR code) **on the phone**.
2. Tap **Download**. The file `.apk` goes to the phone's Downloads.
3. Open the file. Android asks to **allow installing unknown apps** for your browser or file manager. Allow it.
4. Tap **Install**, then **Open**.

To share the app with family, send them the same `.apk` file (for example over WhatsApp as a document).

---

## First time using the app

1. Open the app. The official website starts loading straight away, with nothing else in the way.
2. Sign in there as usual. You stay signed in the next time you open the app.
3. If the site shows "checking your browser" or a picture puzzle, **wait or solve it yourself**. The app never skips these checks.
4. A thin bar at the top shows loading. If the site is slow or busy, the app says so in plain words. Please wait instead of tapping Refresh again and again.
5. If the internet drops, turn on data or Wi-Fi and come back to the app. It reloads the page once by itself, or you can tap **Try again**.
6. The app shows the phone's language when it is English, Malayalam, Tamil, Telugu, Kannada or Hindi, and English otherwise.

---

## Making a new version

1. Raise `versionCode` (for example 1 to 2) and `version` in `app.json`.
2. If the languages or site-safety rules in the main project changed, run:
   ```
   npm run sync-shared
   ```
3. Run `npm run build:apk` again and install the new APK over the old one. Saved bookings stay.

## Optional: Play Store file

For Google Play you need an `.aab` file instead:

```
npx eas-cli@latest build --platform android --profile production
```

## Optional: build on your own computer (advanced)

Needs Android Studio and Java 17.

```
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

The APK will be in `android/app/build/outputs/apk/release/`.

---

## Privacy

- Your sign-in, passwords and payment details stay on the official website. The app never saves them.
- The app saves nothing of its own and sends nothing anywhere. Only the website's own sign-in is remembered, like any browser.
- No auto-booking, no auto-refresh, and no tricks to get around the website's checks.

## Something went wrong?

| Problem | What to do |
| --- | --- |
| `npm` is not recognised | Install Node.js (Step 2), then close and reopen the terminal. |
| Build failed on expo.dev | Open the build page, read the red error at the bottom, and run `npm run build:apk` again. |
| Phone says "App not installed" | Uninstall any older copy that was built with a different account, then install again. |
| Site keeps loading | The official site is busy. Wait a minute, then tap Refresh once. |
