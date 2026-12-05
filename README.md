# Fare Share

[Try the live demo](https://anagha-chithra.github.io/fare-share/)

![Fare Share showing a three-traveller trip with a single ₹60 repayment](docs/settlement-preview.jpg)

An offline React Native fare splitter for a shared trip. Enter each traveller’s name and how much they paid in rupees. The app calculates equal shares and lists the transfers needed to settle up. You can edit payments and recalculate. Trip details stay in memory and clear when the app restarts.

Choose **Try an example** on the empty form to load a three-person trip. The summary updates while you type, including the per-person range when a split leaves a remainder.

For example, if Asha pays ₹120, Dev pays ₹60 and Jo pays nothing, each traveller owes ₹60. Jo pays Asha ₹60. The calculator uses integer paise. When the total cannot be divided evenly, it allocates the extra paise in traveller entry order.

## Run locally

Install Node.js and the dependencies with `npm ci`, then run `npm start`. Open the project with Expo Go compatible with SDK 57, or press `a` with an Android emulator running or `i` with an iOS simulator on macOS.

## Verify

Run `npm test` for the settlement logic and validation tests. Run `npx expo export --platform android` to generate an Android JavaScript bundle locally.

## Web deployment

Run `npm run build:web` to export the same app for browsers. GitHub Pages serves the contents of `dist/` from the root of the `gh-pages` branch. Include an empty `.nojekyll` file there so Pages serves Expo’s `_expo/` assets.
