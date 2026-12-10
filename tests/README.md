# Automated tests

Run `node --test tests/*.test.mjs` with Node.js 22 or newer. No npm dependencies.

- backup.test.mjs: application syntax, initialization and backup validation (16 tests).
- recovery.test.mjs: startup, overwrite protection, export, restore and storage failures (11 tests).

Tests execute the actual inline script with a minimal simulated DOM and synthetic storage. No real user records are used. Real browser form operations, iPhone behavior and PWA updates remain manual or future browser tests. GitHub Actions is intended to run the same command on push and pull request; see the Actions tab for actual results.
