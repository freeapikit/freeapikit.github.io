# FreeAPIKit
A tested list of free APIs. Plain HTML, CSS and JavaScript, no server.

The list opens after three steps (`gate.js`): follow, paste a link to a post, repost it. Add a launch post per person under `posts` in `apis.js` to accept only that post. Set `gate: false` in `apis.js` to turn this off.

- `ideas.js` holds the six live apps and their prompts.
- `json.js` is the JSON view, `app.js` the playground.
- Edit the list in `apis.js`, then run `node build.js`.
- `node --test` checks the data and pages. `node check.mjs` calls every open API and checks every docs link.
