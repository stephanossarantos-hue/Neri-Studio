# Roblox Studio-style editor

Run `npm start` and open http://localhost:3000 (Node.js 18+). Experiences are saved
in the current browser on the current device; no database or Roblox sign-in is
needed to create, save, open, or delete them. Local browser saves do not sync across
devices and may be cleared with browser data.

## Controls

Edit: right-mouse drag to look, WASD/QE to fly, wheel to zoom, Shift to move slowly,
click to select, F to zoom to selection, Del to delete, Ctrl+C/X/V/D, F2 to rename,
and 1-4 to select/move/scale/rotate. Play: WASD to move, Space to jump, Esc for the
menu, and `/` or Enter to chat. Touch uses drag/pinch/tap; play mode adds a joystick
and jump button.

## Host the app and enable Roblox sign-in for publishing

The app's local saves work on static hosting such as GitHub Pages. Roblox sign-in
and publishing need the Node backend, so deploy the Render Blueprint from this
repository, then:

1. Create a Roblox OAuth 2.0 app in the Roblox Creator Dashboard. Add
   `https://YOUR-SERVICE.onrender.com/auth/callback` as its exact redirect URL and
   request the `openid` and `profile` scopes.
2. Set `ROBLOX_CLIENT_ID`, `ROBLOX_CLIENT_SECRET`, and `REDIRECT_URI` in Render.
   `REDIRECT_URI` must exactly match the callback URL. Redeploy.
3. Open the Render service URL, not the GitHub Pages URL.

## Add the API-key tutorial video

Put the MP4 file at the repository root with the exact name `tutvideo.mp4`, then
commit and push it. The Publish dialog's **How can I make an API key?** button plays
that video inline. GitHub's upload limit mentioned in the error is 32 MB; compress
or shorten the clip to below that size before adding it. The Node server supports
video byte-range requests so playback can seek.

## Publish a place

Roblox OAuth identifies the user but does not grant publishing access. Each creator
must create an Open Cloud API key in the Roblox Creator Dashboard with
`universe:publish` permission for their own experience, and use that experience's
Place ID. After Roblox accepts the first upload, the editor remembers the Place ID
and key for that editor experience in that browser. Keys are stored per Place ID in
that device's local browser storage, are not synced, and are sent over HTTPS to the
server only for publishing. Browser storage is not encrypted, so use only a device
and browser profile you trust. Use **Forget saved key** to remove a key, and never
share an API key with another user.

Publishing updates an existing place; create the experience/place in the Creator
Dashboard first. The current `.rbxlx` exporter supports the editor's services,
parts (including wedges), models, folders, and scripts. Unsupported instance
classes are rejected instead of being silently dropped. Roblox processes uploads
asynchronously, so the editor checks the operation status after upload. The custom
`.studio.json` download is a separate offline backup format, not a Roblox place file.

The app does not provide network voice chat; the microphone settings are local
device controls only. For an APK, load the hosted server URL and never package the
OAuth client secret in the app.
