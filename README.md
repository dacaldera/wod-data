# wod-data

An anonymized JSON feed of completed workout days and estimated muscle-group load. The files in this repository do not include a person's name, a gym or program name, class times, or a source portal.

[`workouts.json`](./workouts.json) is regenerated on weeknights (America/Chicago) when a new weekday workout has been posted. From 2026-12-03 on, that includes days with no check-in yet. Nights without a new posted day leave the file unchanged.

## Fetch

Raw file (sends `Access-Control-Allow-Origin: *`):

```
https://raw.githubusercontent.com/dacaldera/wod-data/main/workouts.json
```

If GitHub Pages is enabled, the same file is also at:

```
https://dacaldera.github.io/wod-data/workouts.json
```

A home-screen or web app can `fetch` either URL when it opens.

## Schema

Top-level keys:

| key | meaning |
| --- | --- |
| `generated_at` | ISO-8601 timestamp of the scoring snapshot that produced this file. Stable for a given source snapshot, so a no-op re-export does not change the file. |
| `scoring_version` | Integer taxonomy / scoring version. |
| `feed_schema` | Integer feed shape. `2` adds `attended` and includes unattended weekdays from 2026-12-03 on. |
| `muscles` | 30 muscles, each `{ "id", "name" }`. |
| `groups` | 21 rollup groups, each `{ "id", "name" }`. |
| `systems` | Training systems, each `{ "id", "name" }`. |
| `workouts` | One object per logged day, oldest first. From 2026-12-03 this includes weekdays with no check-in yet. |

Each workout object:

| key | meaning |
| --- | --- |
| `date` | `YYYY-MM-DD` |
| `attended` | `true` if a check-in exists for that date, otherwise `false`. Pre-2026-12-03 days are all `true`. A later check-in flips the flag to `true` on the next feed refresh. |
| `sections` | `{ "name", "tag", "text" }` as posted for that day |
| `movements` | Movement names listed for the day |
| `his_score` | Logged score, or `null` if none |
| `muscles` | `{ core, accessory }` × `{ worked, stretched }` maps of muscle id → load |
| `groups` | Same shape for the 21 rollup groups |
| `systems` | `{ core, accessory }` maps of system id → load |
| `recovery` | For dates on or after 2026-11-30: `{ basis, items }` with a few general recovery ideas for the muscles just worked, including unattended days. Earlier dates are `null`. These are optional wind-downs, not medical advice. |

`recovery.basis` is the day's top 4 muscles by core worked load (accessory work is left out, because those pieces are only done sometimes), each `{ "id", "name", "load" }`. `recovery.items` is 3-5 library entries, no duplicates, chosen to cover those muscles, with at least one stretch and one soft-tissue or easy-cardio option when possible. Each item is `{ "name", "type", "how", "dose", "targets" }`. `type` is one of `stretch`, `soft_tissue`, `light_cardio`, `mobility`.

Every muscle, group, and system id is present on every day (unused ids are `0`). Load values are presence-weighted scores, not sets or pounds: a warm-up counts less than a main piece, and accessory work is stored separately from core work.

`scoring_version` 2 uses a warm-up weight of 0.3, an optional primer weight of 0.15, and a main / metcon / lettered-piece weight of 1.0. A muscle is treated as "hit" on a day when its main-piece load is at least 1.0.
