# BaziFate 65-Case True Solar Time & Historical DST BaZi Benchmark (`v1.0.0`)

**BaziFate 65 例真太陽時與歷史夏令時間八字公開基準測試數據集（CC BY 4.0）**

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC_BY_4.0-lightgrey.svg)](https://creativecommons.org/licenses/by/4.0/)
[![Cases: 65](https://img.shields.io/badge/Benchmark_Cases-65-blue.svg)](https://bazifate.org/verify)
[![Pillars Matched: 257/259](https://img.shields.io/badge/Pillars_Matched-257%2F259_(99.23%25)-brightgreen.svg)](https://bazifate.org/verify)

An open, reproducible, zero-proprietary-code astronomical benchmark for evaluating **Four Pillars of Destiny (BaZi / 四柱八字)** calculators across **True Solar Time**, **Spencer (1971) Equation of Time**, **IANA tzdb historical Daylight Saving Time (DST)**, **exact UTC+8 JieQi (二十四節氣) solar-term cutoffs**, **Early/Late Rat Hour (早晚子時) conventions**, and the **3-Pillar Unknown-Hour Standard**.

- **Interactive Verification Hub**: https://bazifate.org/verify
- **Astronomical Methodology Whitepaper**: https://bazifate.org/methodology
- **BaziFate True Solar Time Calculator**: https://bazifate.org/
- **Official GitHub Repository**: https://github.com/bazifate/bazi-true-solar-time-benchmark

---

## Executive Summary / 基準摘要

| Metric | Value | Notes |
| --- | ---: | --- |
| Total benchmark cases | **65** | 30 WuWay (global IANA/DST) + 35 Bazi Atlas Engine (China/overseas edge cases) |
| 4-pillar known-hour cases | **64** | Full Year, Month, Day, and Hour pillars |
| 3-pillar unknown-hour cases | **1** | `atlas-unknown-hour` — strictly omits Hour Pillar (no fabricated 12:00 noon) |
| Evaluated pillar slots | **259** | `64 × 4 + 1 × 3` |
| Pillar-level matches | **257 / 259** (99.23%) | 100% Year, Month, and Day agreement across all 65 cases |
| Case-level exact matches | **63 / 65** (96.92%) | 30/30 WuWay + 33/35 Atlas |
| Explained convention diffs | **2 / 65** | `atlas-jieqi-before` & `atlas-overseas-nyc` (longitude-only vs Spencer 1971 EoT) |
| Unexplained discrepancies | **0 / 65** | Zero unreviewed differences |

> **Scope note**: These figures verify calendrical and astronomical reproducibility of the Four Pillars only. They do not measure interpretive quality or predictive accuracy.

---

## Why Civil Clock Time & Fake `12:00` Noon Fail

### 為什麼未校時的鐘錶時間與「假設中午 12:00」會排出錯盤

1. **Civil clocks follow political meridians and Daylight Saving Time, not local solar noon.**
   A birth recorded as `21:15` or `00:30` on a local wristwatch can sit more than **60 to 120 minutes away from True Solar Time** once historical DST (`-60 min`), longitude offset from the timezone's standard meridian (`4 min/degree`), and the astronomical Equation of Time (`-14.2 min` to `+16.4 min`) combine.
2. **Omitting the Equation of Time shifts boundary births across two-hour branches.**
   Even when a calculator removes DST and applies longitude correction, skipping the Spencer (1971) Equation of Time introduces up to ±16.4 minutes of drift — enough to flip the Hour Pillar in `atlas-jieqi-before` (`15:00` vs `14:57`, `庚申 -> 己未`) and `atlas-overseas-nyc` (`11:03` vs `10:56`, `丙午 -> 乙巳`).
3. **Fabricating `12:00` noon for unknown birth hours corrupts the chart.**
   Many legacy calculators silently fill an unknown birth time with `12:00` (Wu Hour / 午時), inventing a fake Hour Pillar (25% of the chart), injecting phantom Hidden Stems and Ten Gods, and hiding whether a solar-term boundary crossed on that calendar date.

---

## Technical Case Studies / 核心案例解析

### Case Study #1: 1990 New York Historical EDT (`-59.2 min` True Solar Shift, `乙亥 -> 甲戌`) & DST Midnight Rollovers

- **Reference Calibration (`1990-08-22 21:15`, New York, `America/New_York`, `-74.006° W`)** — documented in the [BaziFate Methodology Whitepaper](https://bazifate.org/methodology):
  - On August 22, 1990, New York observed **Eastern Daylight Time (`UTC-04:00`, standard meridian `-60°`)**, NOT standard EST (`-75°`).
  - Longitude offset from the active `-60°` meridian: `(-74.006 - (-60)) × 4 = -56.0 min`.
  - Spencer (1971) Equation of Time: `-3.2 min`.
  - **Total True Solar correction: `-59.2 min`**, shifting `21:15` civil time to **`20:15` True Solar Time**.
  - Result: The Hour Pillar flips from **`乙亥` (Yi Hai, 21:00–23:00)** to **`甲戌` (Jia Xu, 19:00–21:00)**.
- **Benchmark DST Midnight & Late-Rat Rollovers in This Dataset**:
  - `wuway-3` (`2023-07-01 23:30`, New York City, `America/New_York`, EDT `UTC-04:00`): `-56.02 min` longitude + `-3.55 min` EoT = **`-59.58 min` total shift** -> `2023-07-01 22:30` True Solar Time. A naive clock-time calculator sees `23:30` (Late Rat Hour) and wrongly advances the **Day Pillar**; True Solar Time pulls it back into `22:30` (`丁亥`, Pig Hour), keeping the **`庚申` Day Pillar** intact.
  - `atlas-dst-midnight-1988` (`1988-07-11 00:30`, `114.06° E`, China 1988 DST `UTC+09:00`): `-83.76 min` longitude + `-5.32 min` EoT = **`-89.08 min` total shift** -> **`1988-07-10 23:00` True Solar Time**, rolling the solar calendar date back across midnight (`1988-07-11 -> 1988-07-10`).
  - `wuway-5` (`2023-11-05 01:30`, New York City, EDT/EST fall-back overlap): Tests explicit disambiguation of repeated civil wall-clock hours during DST fall-back transitions.

### Case Study #2: Exact LiChun (立春) Astronomical Solar-Term Minute Cutoff

In ZiPing BaZi, the **Year Pillar** and **Month Pillar** change at the exact astronomical instant when apparent solar longitude reaches **315° (Start of Spring / 立春, LiChun)** — NOT on January 1 and NOT on Lunar New Year (正月初一).

- **Benchmark cases**:
  - `atlas-lichun-before` (`2024-02-04 10:00`, `116.40° E`, `UTC+08:00`) vs `atlas-lichun-after` (`2024-02-04 18:00`, `116.40° E`, `UTC+08:00`): Straddles 2024 LiChun (`2024-02-04 16:26:53 UTC+8`). The 10:00 birth stays in **`癸卯` year / `乙丑` month**, while the 18:00 birth transitions to **`甲辰` year / `丙寅` month**.
  - `atlas-cny-2020` (`2020-01-24 13:00`, `114.06° E`): Lunar New Year's Eve — well before 2020 LiChun (`2020-02-04 17:03:12 UTC+8`), confirming Year Pillar stays **`己亥`**.
  - **2027 Interactive Cutoff**: On [https://bazifate.org/verify](https://bazifate.org/verify), BaziFate also exposes the minute-level 2027 LiChun boundary (`2027-02-04 09:46:18 UTC+8`), showing `09:46` (`丙午` / `辛丑`) vs `09:47` (`丁未` / `壬寅`).

### Case Study #3: 3-Pillar Unknown-Hour Standard (未知時辰三柱標準)

- **Benchmark case**: `atlas-unknown-hour` (`1992-09-09`, `118.78° E`, `UTC+08:00`, `unknown_hour: true`).
- **Standard contract**:
  - `civil_birth_time`, `true_solar_datetime`, `expected_hour_pillar`, and `bazifate_hour_pillar` MUST remain `null` (empty string in CSV) — **never silently defaulted to `12:00`**.
  - Only the three determinate pillars (**Year `壬申`**, **Month `己酉`**, **Day `戊子`**) are evaluated.
  - Evaluators scoring candidate calculators check that unknown-hour predictions emit `null` / empty string for the Hour Pillar rather than hallucinating a pillar.

---

## Dataset Files & Schema Reference

- `dataset/bazi-true-solar-time-benchmark-v1.json` — Structured JSON with metadata, SHA-256 integrity hashes, aggregate metrics, upstream provenance, and all 65 cases.
- `dataset/bazi-true-solar-time-benchmark-v1.csv` — RFC 4180 CSV with 65 rows and 33 columns (`null` values serialized as empty fields `""`).
- `datapackage.json` — Frictionless Data Package descriptor (`https://specs.frictionlessdata.io/data-package/`).
- `CITATION.cff` — GitHub-native citation metadata.
- `scripts/validate-dataset.mjs` — Zero-dependency Node.js validator & third-party calculator evaluator.

### Case Schema (33 Fields)

| Column | Type | Description |
| --- | --- | --- |
| `case_id` | `string` | Unique stable case identifier (`wuway-1`..`wuway-30`, `atlas-*`) |
| `source_dataset` | `string` | Upstream reference collection (`wuway` or `atlas`) |
| `source_case_id` | `string` | Original ID within the upstream snapshot |
| `category` | `string` | Factual test category (`historical_dst`, `dst_fall_back_ambiguity`, `dst_midnight_rollover`, `solar_term_lichun`, `solar_term_jieqi`, `late_rat_hour`, `midnight_boundary`, `unknown_hour_three_pillar`, `extreme_longitude`, `non_integer_utc_offset`, `leap_day_calendar`, `lunar_new_year_vs_lichun`, `cross_timezone_overseas`, `baseline_calibration`) |
| `civil_birth_date` | `string` | Gregorian civil birth date (`YYYY-MM-DD`) |
| `civil_birth_time` | `string \| null` | Local civil clock time (`HH:MM`), or `null` when `unknown_hour` is `true` |
| `civil_birth_datetime` | `string` | `YYYY-MM-DD HH:MM` (or `YYYY-MM-DD` when `unknown_hour` is `true`) |
| `birth_city` | `string \| null` | City name when supplied by upstream (`null` for coordinate-only cases) |
| `latitude` | `number \| null` | Latitude in decimal degrees (`null` when not supplied by upstream) |
| `longitude` | `number` | Longitude in decimal degrees (East positive, West negative) |
| `iana_timezone` | `string \| null` | IANA tzdb identifier (e.g. `America/New_York`), or `null` for fixed-offset cases |
| `utc_offset_minutes` | `integer` | Effective historical UTC offset in minutes including DST (e.g. `-240` for EDT) |
| `dst_active` | `boolean` | Whether historical Daylight Saving Time was active at birth |
| `dst_offset_minutes` | `integer` | DST shift in minutes (`60` if active, `0` otherwise) |
| `rat_hour_rule` | `string` | Rat Hour day-boundary convention (`next_day` = Sect 1 at 23:00; `split` = LunarSect2 at 00:00) |
| `unknown_hour` | `boolean` | `true` for 3-pillar unknown-hour cases (no Hour Pillar) |
| `longitude_offset_minutes` | `number \| null` | `(longitude - activeStandardMeridian) × 4`, or `null` if `unknown_hour` |
| `equation_of_time_minutes` | `number \| null` | Spencer (1971) Equation of Time in minutes, or `null` if `unknown_hour` |
| `true_solar_correction_minutes` | `number \| null` | Total True Solar correction (`longitude + EoT`) in minutes |
| `true_solar_datetime` | `string \| null` | BaziFate True Solar local timestamp (`YYYY-MM-DD HH:MM`), or `null` if `unknown_hour` |
| `upstream_reference_true_solar_datetime` | `string \| null` | Upstream reference solar timestamp (`null` if `unknown_hour`) |
| `expected_year_pillar` | `string` | Upstream reference Year Pillar GanZhi |
| `expected_month_pillar` | `string` | Upstream reference Month Pillar GanZhi |
| `expected_day_pillar` | `string` | Upstream reference Day Pillar GanZhi |
| `expected_hour_pillar` | `string \| null` | Upstream reference Hour Pillar GanZhi (`null` if `unknown_hour`) |
| `bazifate_year_pillar` | `string` | BaziFate astronomical Year Pillar GanZhi |
| `bazifate_month_pillar` | `string` | BaziFate astronomical Month Pillar GanZhi |
| `bazifate_day_pillar` | `string` | BaziFate astronomical Day Pillar GanZhi |
| `bazifate_hour_pillar` | `string \| null` | BaziFate astronomical Hour Pillar GanZhi (`null` if `unknown_hour`) |
| `verification_status` | `string` | `match` or `explained_convention_diff` |
| `governing_solar_term` | `string` | Governing JieQi solar term name |
| `governing_solar_term_utc8` | `string` | Exact UTC+8 astronomical timestamp (`YYYY-MM-DD HH:MM:SS`) of governing solar term |
| `verification_note` | `string` | Original technical verification note explaining the calibration and outcome |

---

## How to Validate the Dataset & Evaluate Any BaZi Calculator

Requires Node.js 18+ (zero external npm packages).

### 1. Verify Dataset Integrity (65/65 Rows, CSV/JSON Parity, SHA-256)

```bash
node scripts/validate-dataset.mjs
```

### 2. Score Any Candidate BaZi Calculator

Export your calculator's predictions for the 65 cases as a JSON array (or object keyed by `case_id`):

```json
[
  {
    "case_id": "wuway-1",
    "year": "庚午",
    "month": "辛巳",
    "day": "乙酉",
    "hour": "癸未"
  },
  {
    "case_id": "atlas-unknown-hour",
    "year": "壬申",
    "month": "己酉",
    "day": "戊子",
    "hour": null
  }
]
```

Run the evaluator against either the upstream reference baseline or the full astronomical True Solar (Spencer 1971 EoT) baseline:

```bash
# Evaluate against full astronomical True Solar Time (Spencer 1971 EoT) pillars:
node scripts/validate-dataset.mjs --evaluate path/to/predictions.json --reference bazifate

# Evaluate against raw upstream reference pillars:
node scripts/validate-dataset.mjs --evaluate path/to/predictions.json --reference upstream
```

---

## Upstream Provenance & Licensing

This compiled benchmark dataset, schema, technical verification notes, and validation harness are licensed under **CC BY 4.0** by **BaziFate** (`https://bazifate.org/verify`).

Underlying birth inputs and reference pillars are compiled from two pinned public open-source benchmark collections with full attribution preserved:

1. **WuWay** — *WuWay, "BaZi reference charts"* (`https://getwuway.com/reference-charts`)
   - Commit: `dc9cef3fa0b2f7edaac440f722c8595a9cb1ce2a`
   - SHA-256: `58167a77042d36018e4508363655fa0a179547b142eb2f05a73b1b9845fcaefa`
   - License: **CC BY 4.0** (`https://creativecommons.org/licenses/by/4.0/`)
2. **Bazi Atlas Engine** — *Copyright (c) 2026 雷志锋 (Lei Zhifeng / hawkinglei)* (`https://github.com/bazi-atlas/bazi-engine`)
   - Commit: `d494d532cf2f71eb716571956b10255021c24b33`
   - SHA-256: `6a2383c0a4e7128652252b00b69a845a25e2ad557c62391b9b1cbb5a4a68c6e9`
   - License: **MIT**

---

## Citation

If you use this benchmark dataset in a calculator evaluation, paper, or article, please cite:

```text
BaziFate Research (2026). BaziFate 65-Case True Solar Time & Historical DST BaZi Benchmark Dataset (v1.0.0) [Dataset]. CC BY 4.0. https://bazifate.org/verify
```

See [`CITATION.cff`](./CITATION.cff) for BibTeX / CFF metadata.
