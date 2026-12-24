# Build PoseFit as an Android APK (offline SPA)

The project is now a plain React + Vite SPA. `bun run build` emits a fully
static `dist/` folder that Capacitor bundles inside the APK — no live
Lovable URL needed. Supabase (auth, database) is still reached over HTTPS
at runtime; only the app shell is offline.

## One-time setup

1. Install [Android Studio](https://developer.android.com/studio) — includes
   Android SDK + Java 17.
2. Install [Node.js 20+](https://nodejs.org) and Bun: `npm i -g bun`.
3. Open a terminal in this project folder.

## Build the APK

```bash
bun install
bun run build                    # emits dist/ (static)
bunx cap add android             # first time only
bunx cap sync android            # copies dist/ into the Android project
cd android
./gradlew assembleDebug          # produces the APK
```

The installable file lands at:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

Copy it to your phone (USB, email, or `adb install app-debug.apk`) and
install. Enable "Install from unknown sources" if prompted.

## Rebuilding after code changes

```bash
bun run build
bunx cap sync android
cd android && ./gradlew assembleDebug
```

## Notes

- **Auth & data are live** — sign-in, sessions and progress require internet.
- **Pose detection** currently loads the MediaPipe model from a CDN on first
  use; internet is needed the first time each device runs a workout.
- **Camera permission** — the Android build asks on first workout. If
  denied, re-enable in Android Settings → Apps → PoseFit → Permissions.
- **Release build** — swap `assembleDebug` for `assembleRelease` and sign
  the APK with a keystore before uploading to Play Store.
