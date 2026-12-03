# Portal — a three.js portal provider

A window into another app, presented in a three.js scene with real iframe input,
HTTP transport negotiation, and a WebSocket lifecycle channel.

## End-to-end interaction tests

From the workspace root, `pnpm --filter @layerdynamics/portal test:e2e` starts the
real provider and Vite demo, then verifies mouse clicks, keyboard typing, resize,
and phone touch input. Install Playwright Chromium first if it is not present.

To use an already-installed Google Chrome instead:

```sh
PLAYWRIGHT_CHANNEL=chrome pnpm --filter @layerdynamics/portal test:e2e
```

Use Playwright's `--output /absolute/path` option when diagnostic files belong
outside the checkout. The tests keep their assertions on the real guest counter
and input output; their pointer helper maps guest CSS pixels through the iframe's
projected screen rectangle because locator coordinates can omit CSS scaling.
