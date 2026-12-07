# Africa Civic Commons mobile

Expo (SDK 58) app using Expo Router, Clerk and TanStack Query. It talks to the Nest API in `apps/api`.

## Run

```sh
npm install                       # from the repo root
cp apps/mobile/.env.example apps/mobile/.env   # then fill in the Clerk key
npm run dev                       # API on :3001
npm run dev:mobile                # Expo dev server; press i, a or w
```

On a physical device, set `EXPO_PUBLIC_API_URL` to your machine's LAN address (for example `http://192.168.1.20:3001`), because `localhost` points at the phone.

## Checks

```sh
npm run typecheck -w mobile
npm run lint -w mobile
npx expo-doctor                   # from apps/mobile
```

## Builds

`eas.json` has `development`, `preview` and `production` profiles: `npx eas-cli build --profile preview`.
