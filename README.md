# Somani Realtors · Lake Como demo

A client presentation of the Velora Estates concept. The six listings use illustrative names and images. Open **Step inside** on the first slide to play Ardmere's guided tour. Use the mouse wheel, swipe vertically, or select a chapter to take control. The live 3D view also supports dragging to look around. A locally bundled render of the same route is available for browsers without WebGL 2.

## Publish on GitHub Pages

1. Open [Settings → Pages](https://github.com/Royboy52/Somani-Realtors./settings/pages).
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/docs**, then **Save**.
4. Wait for the deployment to succeed and use **Visit site**. Open that link in a private window to check the client experience.

The repository name ends in a period. Keep it when copying the link. The checked-in docs folder is ready to publish without a separate build service.

## What the demo saves

Favourites, request references, property choices, dates and cancellation status are local to each browser. The Pages form discards names, email addresses and messages. It sends no leads or appointment confirmations. Use fictional details when presenting it. Only Ardmere has a walkthrough.

## Edit and rebuild

Use Node.js 20 or newer. Run these commands from the repository root.

```sh
npm ci
npm run build
npm run preview
```

Open [the local demo](http://127.0.0.1:4182/Somani-Realtors./). Run the build again after editing the app and commit both the source changes and the regenerated docs/bundle folder. The build leaves docs/index.html and docs/media in place.

- app/page.tsx contains the property browser, comparison and form flows.
- app/homes.ts contains listing data and source links.
- app/house.ts, app/tour.tsx and app/folio.tsx implement the villa, camera path, controls and design sheets.
- docs/media contains the original media assets for the static site. Update journey.mp4 separately if the 3D geometry or route changes.
- docs/bundle/NOTICE.txt contains dependency and font notices.
- server contains the original database-backed page, layout, requests route, schema and migration for reference. These files are separate from the static build. The original host uses a Next-compatible runtime, a Cloudflare D1 binding named DB, Drizzle ORM and Zod. Its page shares the tour modules and homes data with app and expects the media at the public root. No hosted service configuration, credentials or user records are included.
