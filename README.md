# Calculus Gym

An offline training app for the Analysis / Calculus exam (TUM Campus Heilbronn, Information Engineering, WS 2026).
It teaches you to compute, sketch, define and prove on paper. There is no account and no server: everything stays on your device.

## Run it

```bash
npm install
npx expo start
```

- **Phone (Expo Go):** install "Expo Go" from the App Store or Play Store and scan the QR code in the terminal. Use the iPhone camera on iOS and the Expo Go app on Android. Phone and computer must be on the same Wi-Fi; if they are not, run `npx expo start --tunnel`.
- **iOS simulator (Mac with Xcode):** press `i` in the terminal.
- **Android emulator (Android Studio):** start an emulator, then press `a`.
- **Browser (quick look):** press `w`.

Review reminders use local notifications. They work in a development build (`npx expo run:ios` / `npx expo run:android`). Expo Go limits notifications on Android, but everything else works there.

## Windows app

A real Windows app (own window, Start menu and desktop shortcut, works fully offline):

```bash
cd desktop
npm install
npm run dist
```

This writes `desktop/dist/Calculus-Gym-Setup-1.0.0.exe`. Run it to install. Windows may show a SmartScreen warning because the installer is not code signed: click "More info", then "Run anyway". Progress is stored inside the app, separate from the browser version. `npm start` in `desktop/` runs it without installing.

## What is inside

| Area | Where |
| --- | --- |
| 19 modules: lessons (analogy, formal, example, your turn), challenges, lecture proofs, flashcards, formulas | `content/modules/` |
| Math engine: parser, simplifier, derivatives, numeric limits and integrals, answer checker, mistake diagnosis, series tests, epsilon games, counterexamples, sketch checker, ODE checker, SRS | `lib/` (plain TypeScript, no UI) |
| Screens (Expo Router) | `src/app/` |
| Plotter, math keyboard, proof builder, widgets, scratch pad | `src/components/` |
| Course map: lecture chapters to modules, theorem names and numbers | `COURSE_MAP.md` |

## Checks

```bash
npx vitest run      # engine and content tests (309 tests)
npx tsc --noEmit    # typecheck
npx expo lint       # lint
```

The content tests check that every reference answer passes its own grader, every proof is consistent, every formula parses, and that no em or en dash appears in any text.

## Theorem numbering

The 2026 lecture notes only go up to chapter 6 so far. Chapters 1 to 6 use the 2026 numbers. Everything after that uses the 2024/25 script, marked "24/25" (limits = 8, continuity = 9, derivatives = 10, several variables = 11, integration = 12, ODEs = 13). Fourier series (module 19) is a placeholder until that chapter is released.

## Privacy

The course PDFs (`course/`, the zip) are for personal study and stay out of git (see `.gitignore`). No graded exam or other student data is used in the app.
