# Cinnabar Studio v3.2.1 — Autonomous Run Log

- **04:48** — Audited `docs/prompts/` (13 files) and probed `opencode-cli.exe models` for `openrouter`. Zero OpenRouter models configured -> immediate failover to **Agy (`Gemini Helium`)** per `v3_1_8_00` §3.1.
- **04:49** — Audited native dialogs across `src/`: found **14** `window.prompt`/`window.confirm` calls across 8 files. Starting themed modal kit + Home-first launch + all `v3_2_1_11`/`v3_2_1_12` video bug fixes.
