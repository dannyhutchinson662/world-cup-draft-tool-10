# Panini Fantasy World Cup Draft Tool

Final Netlify/GitHub-ready live draft tool.

## Features

- 20-manager classic snake draft
- 5 rounds by default
- Final 218-player ranked pool
- Position colour coding
- Category, country and position filters
- 2-minute pick clock
- Pause/resume clock
- Auto-pick best available player when the clock reaches zero
- Centred pick announcement pop-up
- CSV export
- Fullscreen board and player sections
- Firebase/Firestore live sync
- Admin link and read-only viewer link
- Mobile-friendly viewer layout
- Remaining players visible to viewers
- Competition logo included in `public/fantasy-cup-logo.png`

## Netlify settings

Use these settings:

- Branch to deploy: `main`
- Base directory: leave empty
- Build command: `npm run build`
- Publish directory: `dist`

## Firebase environment variables

Add these in Netlify under Site configuration > Environment variables:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

After adding or changing variables, redeploy the site.

## Links

Use the normal site URL as the admin link, for example:

`https://your-site.netlify.app/?room=draft-night`

Use the viewer link for everyone watching:

`https://your-site.netlify.app/?room=draft-night&view=1`

Viewer mode is read-only. Viewers can see the board, current pick, timer, announcements and remaining players, but cannot draft, pause, undo, reset or edit anything.

## Netlify redirects

The file `public/_redirects` is included so direct viewer links and refreshed URLs work correctly on Netlify.
