Roblox Studio-style editor (no build step)

Run `npm start` and open http://localhost:3000. Opening index.html directly still allows
offline editing and project export, but Roblox sign-in requires server.js.

Controls (edit): right-mouse drag = look, WASD/QE = fly, wheel = zoom, Shift = slow,
click = select, F = zoom to, Del = delete, Ctrl+C/X/V/D, F2 = rename, 1-4 = Select/Move/Scale/Rotate.
Play: WASD move, Space jump, right-drag camera, Esc menu, / or Enter chat.
Touch: drag = look, pinch = zoom, tap = select; Play shows joystick + jump.

ROBLOX SIGN-IN AND PROJECT EXPORT
1. Create an OAuth 2.0 app in the Roblox Creator Dashboard. Scopes: openid, profile.
   Redirect URL: https://YOUR-HOST/auth/callback  (local test: http://localhost:3000/auth/callback)
2. Run the server (Node 18+):
   ROBLOX_CLIENT_ID=... ROBLOX_CLIENT_SECRET=... REDIRECT_URI=https://YOUR-HOST/auth/callback node server.js
3. Open the server address (for local testing: http://localhost:3000). Do not open index.html
   directly or host only the static files; OAuth requires server.js and its environment variables.

The current editor exports its custom .studio.json project format. Roblox sign-in identifies the
account, but this project format is not a Roblox place file and the app does not upload/publish an
experience to Roblox yet. Never put OAuth secrets or Open Cloud API keys in browser code.
For an APK, load the hosted server URL; do not package the OAuth client secret in the app.
