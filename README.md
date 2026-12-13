Roblox Studio-style editor (standalone, no build step)

Run: unzip and open index.html in a browser (or `python3 -m http.server`).

Controls (edit): right-mouse drag = look, WASD/QE = fly, wheel = zoom, Shift = slow,
click = select, F = zoom to, Del = delete, Ctrl+C/X/V/D, F2 = rename, 1-4 = Select/Move/Scale/Rotate.
Play: WASD move, Space jump, right-drag camera, Esc menu, / or Enter chat.
Touch: drag = look, pinch = zoom, tap = select; Play shows joystick + jump.

SIGN IN WITH ROBLOX / PUBLISH
1. Create an OAuth 2.0 app in the Roblox Creator Dashboard. Scopes: openid, profile.
   Redirect URL: https://YOUR-HOST/auth/callback  (local test: http://localhost:3000/auth/callback)
2. Run the server (Node 18+):
   ROBLOX_CLIENT_ID=... ROBLOX_CLIENT_SECRET=... REDIRECT_URI=https://YOUR-HOST/auth/callback node server.js
3. Open the server address. Click Publish to Roblox (HOME tab or FILE menu) or the name at the top right.
Never put the client secret in the app or the APK. For an APK, make it load your hosted server URL.
