# Cinnabar Studio v3.2.1 — 150k+ Word Stress Benchmark Results

Executed via `node scripts/benchmark-150k.mjs` (temp vault written & cleaned on `E:\Tools\cinnabar-bench\` — zero `C:` drive usage):

| Metric | Value | Target | Status |
|---|---|---|---|
| Scenes generated | `120` | `120` | PASS |
| Lore cards generated | `80` | `80` | PASS |
| Total words | **`202,560`** | `>= 150,000` | PASS |
| `[[WikiLinks]]` scanned | **`14,400`** | dense cross-links | PASS |
| Generation time | `122 ms` | — | PASS |
| Full scan & link extract | **`30 ms`** | `< 250 ms` | **PASS (8× faster than budget)** |
