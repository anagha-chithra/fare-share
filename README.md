# Fare Share

An offline React Native fare splitter for a shared trip. Enter each traveller’s name and how much they paid in rupees. The app calculates equal shares and lists the transfers needed to settle up. You can edit payments and recalculate. Trip details stay in memory and clear when the app restarts.

For example, if Asha pays ₹120, Dev pays ₹60 and Jo pays nothing, each traveller owes ₹60. Jo pays Asha ₹60. The calculator uses integer paise. When the total cannot be divided evenly, it allocates the extra paise in traveller entry order.

## Run locally

Install Node.js and the dependencies with `npm ci`, then run `npm start`. Open the project with Expo Go compatible with SDK 57, or press `a` with an Android emulator running or `i` with an iOS simulator on macOS.

## Verify

Run `npm test` for the settlement logic and validation tests. Run `npx expo export --platform android` to generate an Android JavaScript bundle locally.
