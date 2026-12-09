# Automated tests

Run `node --test tests/*.test.mjs` with Node.js 22 or newer. No npm dependencies.

These tests execute the actual inline application script with a minimal simulated DOM and synthetic storage. They check syntax, initialization, and backup validation. They do not simulate real browser form operations or iPhone behavior. Initially, regression tests intentionally fail until the corresponding defects are fixed; do not merge a failing suite into the release branch.
