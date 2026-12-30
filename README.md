# Nudger

Drop a pin, set a radius, get a reminder when you arrive. Location reminders plus a maintenance log for the truck.

This branch is the **visual mockup** for Frank to approve the look. Screens use sample data. Geofencing, the Android APK, and web deployment wait until that look is approved.

## Look at the mockup

```sh
npm install
npx expo start --web
```

Open the web preview, or jump to a screen:

- `?screen=home`
- `?screen=map`
- `?screen=quick`
- `?screen=reminders`
- `?screen=maintenance`
- `?screen=arrival`

Phone-size stills are in [docs/mockups](./docs/mockups).

## Stack

Same pattern as [nestor-assistant](https://github.com/shootngo/nestor-assistant): Expo, React Native, TypeScript, `app.json`, and EAS APK profiles in `eas.json`. Native Android folders stay generated, not committed.

## Not in this mockup

Background geofencing, permissions, local storage, the sideload APK, and GitHub Pages.
