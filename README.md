# Nudger

Drop a pin, set a radius, get a reminder when you arrive. Location reminders, a truck maintenance log, and a trail back to where you parked.

Data stays on the phone. No account.

## What it does

- **Map** — real street map. Tap or long-press to drop a pin, or search an address. Name it, set a radius (default 1 mile), write a reminder, and optionally remind on leave.
- **Reminders** — every pin, with on/off, edit, and delete.
- **Maintenance Log** — dated shop notes, optionally tied to a pin. Arriving at that pin surfaces the open notes.
- **Quick-add** — one tap drops a pin at the current location and asks for the reminder.
- **Trail** — Start Trail marks the truck, records the walk, and lets you drop waypoints such as Stand or Feeder. Back to truck shows the path, distance, and direction. Saved trails can be reopened, renamed, and deleted.

Pin reminders use the OS geofence (`expo-location` `startGeofencingAsync`), not continuous GPS. Android allows about 100 geofences and iOS about 20; Nudger registers the nearest enabled pins and refreshes that set from your last known location.

Trail recording asks for a point about every 8 meters or 8 seconds while you are moving, and skips points while you are standing still. On Android a foreground-service notification stays up while a trail is recording, including with the screen off.

## Web limits

The web build is for iPhone friends who add it to the home screen from Safari. Browsers cannot run background geofencing or keep recording with the screen off. On the web, reminders and trail recording work only while the page is open. The app says so on screen.

## Android APK

```sh
npm install
npx expo prebuild --platform android
cd android
./gradlew :app:assembleRelease --no-configure-on-demand
```

APK: `android/app/build/outputs/apk/release/app-release.apk`

EAS profiles in `eas.json` match the preview APK flow used by nestor-assistant. iOS bundle id is set, but an Apple Developer account is not configured.

## Web

```sh
npx expo export -p web
```

The web export is on the `gh-pages` branch. GitHub Pages has to be turned on once for this repository: Settings → Pages → Deploy from branch `gh-pages` / root. After that the site is `https://shootngo.github.io/nudger/`.

## Pixel install

1. Copy the APK to the Pixel.
2. Open it and allow install from that source if Android asks.
3. Open Nudger. Allow notifications, then location while using the app, then location all the time.
4. Leave battery optimization off for Nudger if trail recording stops in the woods.
