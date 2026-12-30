# FreeAPIKit
A tested list of free APIs. Plain HTML, CSS and JavaScript, no server.

The list opens after two steps (`gate.js`): follow, then paste a link to a post. Set `gate: false` in `apis.js` to turn this off.

- `ideas.js` holds the six live apps and their prompts.
- `json.js` is the JSON view, `app.js` the playground.
- Edit the list in `apis.js`, then run `node build.js`.
- `node --test` checks the data and pages. `node check.mjs` calls every open API and checks every docs link.
