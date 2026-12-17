# Private hosting

Build with `npm ci` and `npm run build`. Serve the contents of `dist/` together, including the notices and assets. The relative Vite base supports a directory under an existing site when its URL ends in a slash. Use the local preview command for testing only.

For future private sharing, choose an HTTPS host with authentication enforced before **every** asset request. Restrict access to approved users, then verify that a signed-out session cannot fetch the HTML, bundles or textures directly. An obscure URL and a client-side password both leave game files accessible. Keep credentials outside the static build. This milestone does not publish anything.
