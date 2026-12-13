# Roblox Studio-style editor

Run `npm start` and open http://localhost:3000 (Node.js 18+). Opening `index.html`
directly still allows offline editing and `.studio.json` export, but sign-in, cloud
saves, and Roblox publishing require the Node server.

## Controls

Edit: right-mouse drag to look, WASD/QE to fly, wheel to zoom, Shift to move slowly,
click to select, F to zoom to selection, Del to delete, Ctrl+C/X/V/D, F2 to rename,
and 1-4 to select/move/scale/rotate. Play: WASD to move, Space to jump, Esc for the
menu, and `/` or Enter to chat. Touch uses drag/pinch/tap; play mode adds a joystick
and jump button.

## Host the app and enable Roblox sign-in

GitHub Pages is static hosting and cannot run the OAuth server. Deploy the Render
Blueprint from this repository, then:

1. Create a Roblox OAuth 2.0 app in the Roblox Creator Dashboard. Add
   `https://YOUR-SERVICE.onrender.com/auth/callback` as its exact redirect URL and
   request the `openid` and `profile` scopes.
2. Set `ROBLOX_CLIENT_ID`, `ROBLOX_CLIENT_SECRET`, and `REDIRECT_URI` in Render.
   `REDIRECT_URI` must exactly match the callback URL. Redeploy.
3. Open the Render service URL, not the GitHub Pages URL.

## Enable private cloud saves

Cloud saves are separated by the Roblox account subject returned by OAuth. Set up
Supabase's free tier, then:

1. Open the Supabase SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
2. Copy the project URL and the **service-role** key into the Render environment
   variables `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Keep the service-role
   key secret; it is only used by the Node server and must never be placed in browser
   code.
3. Redeploy and sign in to the app. The start page lists projects saved to that
   Roblox account. Save, open, and delete actions are account-scoped by the server.

## Publish a place

Roblox OAuth identifies the user but does not grant publishing access. Each creator
must create an Open Cloud API key in the Roblox Creator Dashboard with
`universe:publish` permission for their own experience, and use that experience's
Place ID. After Roblox accepts the first upload, the editor remembers the Place ID
and key for that editor experience in that browser. Keys are stored per Place ID in
that device's local browser storage, are not synced or sent to Supabase, and are sent
over HTTPS to the server only for publishing. Browser storage is not encrypted, so
use only a device and browser profile you trust. Use **Forget saved key** to remove
a key, and never share an API key with another user.

Publishing updates an existing place; create the experience/place in the Creator
Dashboard first. The current `.rbxlx` exporter supports the editor's services,
parts (including wedges), models, folders, and scripts. Unsupported instance
classes are rejected instead of being silently dropped. Roblox processes uploads
asynchronously, so the editor checks the operation status after upload. The custom
`.studio.json` download is a separate offline backup format, not a Roblox place file.

The app does not provide network voice chat; the microphone settings are local
device controls only. For an APK, load the hosted server URL and never package the
OAuth client secret or Supabase service-role key in the app.
