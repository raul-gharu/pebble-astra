# Hosting

The GitHub README links to [Pebble the Penguin](https://pebble-astra.wellmap28.chatgpt.site). The game is published separately from the private source repository. Build with Node 24, run `npm run check` and deploy the fresh production `dist/` to the existing static Site. Keep the project ID, audience, URL and static directory. Exclude archives, screenshots, the lab and other development files. A GitHub push alone does not change the hosted version. Check the deployed HTML references the tested bundle after publication.

## Private hosting

Build with `npm ci` and `npm run build`. Serve the contents of `dist/` together, including the notices and assets. The relative Vite base supports a directory under an existing site when its URL ends in a slash. Use the local preview command for testing only.

For future private sharing, choose an HTTPS host with authentication enforced before **every** asset request. Restrict access to approved users, then verify that a signed-out session cannot fetch the HTML, bundles or textures directly. An obscure URL and a client-side password both leave game files accessible. Keep credentials outside the static build. This milestone does not publish anything.

## Running privately

For a local copy without a build tool, open `portable/Pebble-the-Penguin.html` after extraction. JavaScript must be enabled. If the device opens a document preview or reports blocked storage, use the static build in a full browser. Save data belongs to that browser and origin. Opening a different copy, moving to a web address or switching between localhost and an IP address can start a separate save.

For a local server run the following from the extracted project folder and visit http://127.0.0.1:4173/ on that computer. Ctrl+C stops the server.

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

## Before sharing privately

1. Serve only `dist/`. Keep the development server, lab, source, logs and ZIP private. Serve JS modules as JavaScript, CSS as text/css, PNG as image/png and WAV as audio/wav. Redirect directory URLs to a trailing slash.
2. Require authentication and HTTPS. Deny directory listing. Check the main page and a copied asset URL in a separate signed-out session. Each should require authentication.
3. Replace the folder as one release. Revalidate the HTML and named files under assets on updates. Only hashed bundles are safe to cache indefinitely. Retain the notices. Keep the origin stable for Continue.
4. Test a cold start, enable audio through a user action and reload after Save & quit. Verify Continue and test orientation changes on the target phones before inviting players. No remote hosting or account configuration was performed here.
