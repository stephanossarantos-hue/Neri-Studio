Roblox Studio-style editor (no build step)

Run `npm start` and open http://localhost:3000. Opening index.html directly still allows
offline editing and project export, but Roblox sign-in requires server.js.

Controls (edit): right-mouse drag = look, WASD/QE = fly, wheel = zoom, Shift = slow,
click = select, F = zoom to, Del = delete, Ctrl+C/X/V/D, F2 = rename, 1-4 = Select/Move/Scale/Rotate.
Play: WASD move, Space jump, right-drag camera, Esc menu, / or Enter chat.
Touch: drag = look, pinch = zoom, tap = select; Play shows joystick + jump.

ROBLOX SIGN-IN AND PROJECT EXPORT

GitHub Pages is static hosting; it cannot run the OAuth server. To host this app with its backend,
[create a Render Blueprint from this repository](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Fstephanossarantos-hue%2FNeri-Studio)
or select the repository from Render's dashboard:
1. Deploy the Blueprint using `render.yaml`.
2. After Render gives the service a URL, create an OAuth 2.0 app in the Roblox Creator Dashboard.
   Add `https://YOUR-SERVICE.onrender.com/auth/callback` as its redirect URL and request `openid`
   and `profile` scopes.
3. In the Render service's Environment settings, set `ROBLOX_CLIENT_ID`, `ROBLOX_CLIENT_SECRET`,
   and `REDIRECT_URI` to the values from the OAuth app and the exact callback URL. Redeploy.
4. Open the Render service URL, not the GitHub Pages URL.

For local testing (Node 18+), set those three environment variables and run `npm start`, then open
http://localhost:3000. Do not open index.html directly for Roblox sign-in.

The current editor exports its custom .studio.json project format. Roblox sign-in identifies the
account, but this project format is not a Roblox place file and the app does not upload/publish an
experience to Roblox yet. Never put OAuth secrets or Open Cloud API keys in browser code.
For an APK, load the hosted server URL; do not package the OAuth client secret in the app.
