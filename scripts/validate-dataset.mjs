#!/usr/bin/env node
/**
 * Zero-dependency validator & calculator evaluator for the
 * BaziFate 65-Case True Solar Time & Historical DST BaZi Benchmark Dataset.
 *
 * Usage:
 *   node scripts/validate-dataset.mjs
 *   node scripts/validate-dataset.mjs --evaluate predictions.json [--reference bazifate|upstream]
 */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const JSON_PATH = resolve(
  ROOT,
  'dataset/bazi-true-solar-time-benchmark-v1.json'
);
const CSV_PATH = resolve(ROOT, 'dataset/bazi-true-solar-time-benchmark-v1.csv');
const DATAPACKAGE_PATH = resolve(ROOT, 'datapackage.json');

const EXPECTED_COLUMNS = [
  'case_id',
  'source_dataset',
  'source_case_id',
  'category',
  'civil_birth_date',
  'civil_birth_time',
  'civil_birth_datetime',
  'birth_city',
  'latitude',
  'longitude',
  'iana_timezone',
  'utc_offset_minutes',
  'dst_active',
  'dst_offset_minutes',
  'rat_hour_rule',
  'unknown_hour',
  'longitude_offset_minutes',
  'equation_of_time_minutes',
  'true_solar_correction_minutes',
  'true_solar_datetime',
  'upstream_reference_true_solar_datetime',
  'expected_year_pillar',
  'expected_month_pillar',
  'expected_day_pillar',
  'expected_hour_pillar',
  'bazifate_year_pillar',
  'bazifate_month_pillar',
  'bazifate_day_pillar',
  'bazifate_hour_pillar',
  'verification_status',
  'governing_solar_term',
  'governing_solar_term_utc8',
  'verification_note',
];

function sha256(input) {
  return createHash('sha256').update(input).digest('hex');
}

/**
 * Strict RFC 4180 CSV parser (handles quoted fields, escaped quotes, embedded commas).
 */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  assert.equal(inQuotes, false, 'Unclosed quote in CSV');
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function serializeForCsvComparison(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

function validateDataset() {
  const jsonBytes = readFileSync(JSON_PATH);
  const csvBytes = readFileSync(CSV_PATH);
  const dataset = JSON.parse(jsonBytes.toString('utf8'));
  const datapackage = JSON.parse(readFileSync(DATAPACKAGE_PATH, 'utf8'));

  assert.equal(dataset.dataset_id, 'bazi-true-solar-time-benchmark-v1');
  assert.equal(dataset.version, '1.0.0');
  assert.equal(dataset.license, 'CC-BY-4.0');
  assert.equal(dataset.canonical_url, 'https://bazifate.org/verify');
  assert.equal(dataset.methodology_url, 'https://bazifate.org/methodology');
  assert.ok(Array.isArray(dataset.cases), 'dataset.cases must be an array');
  assert.equal(dataset.cases.length, 65, 'Dataset must contain exactly 65 cases');

  // Unique case IDs
  const ids = new Set(dataset.cases.map((c) => c.case_id));
  assert.equal(ids.size, 65, 'All 65 case_id values must be unique');

  // Integrity hashes
  const actualCasesHash = sha256(Buffer.from(JSON.stringify(dataset.cases), 'utf8'));
  const actualCsvHash = sha256(csvBytes);
  const actualJsonHash = sha256(jsonBytes);

  assert.equal(
    dataset.integrity.cases_sha256,
    actualCasesHash,
    'cases_sha256 mismatch'
  );
  assert.equal(
    dataset.integrity.csv_sha256,
    actualCsvHash,
    'csv_sha256 mismatch'
  );

  // Verify datapackage.json profiles, hashes and byte sizes (Frictionless Data v1)
  assert.equal(datapackage.profile, 'data-package', 'datapackage root profile must be data-package');
  const csvRes = datapackage.resources.find((r) => r.format === 'csv');
  const jsonRes = datapackage.resources.find((r) => r.format === 'json');
  assert.ok(csvRes && jsonRes, 'datapackage.json must list CSV and JSON resources');
  assert.equal(csvRes.profile, 'tabular-data-resource', 'CSV resource profile must be tabular-data-resource');
  assert.equal(jsonRes.profile, 'data-resource', 'JSON resource profile must be data-resource');
  assert.equal(csvRes.hash, `sha256:${actualCsvHash}`, 'datapackage CSV hash mismatch');
  assert.equal(csvRes.bytes, csvBytes.byteLength, 'datapackage CSV byte length mismatch');
  assert.equal(jsonRes.hash, `sha256:${actualJsonHash}`, 'datapackage JSON hash mismatch');
  assert.equal(jsonRes.bytes, jsonBytes.byteLength, 'datapackage JSON byte length mismatch');

  // CSV parsing & 100% cell-by-cell parity with JSON
  const parsedRows = parseCsv(csvBytes.toString('utf8'));
  assert.equal(parsedRows.length, 66, 'CSV must have 1 header row + 65 data rows');
  const [header, ...dataRows] = parsedRows;
  assert.deepEqual(header, EXPECTED_COLUMNS, 'CSV header columns mismatch');

  for (let i = 0; i < dataset.cases.length; i += 1) {
    const jsonRow = dataset.cases[i];
    const csvRow = dataRows[i];
    assert.equal(
      csvRow.length,
      EXPECTED_COLUMNS.length,
      `Row ${i + 1} (${jsonRow.case_id}) column count mismatch`
    );
    for (let colIdx = 0; colIdx < EXPECTED_COLUMNS.length; colIdx += 1) {
      const col = EXPECTED_COLUMNS[colIdx];
      assert.equal(
        csvRow[colIdx],
        serializeForCsvComparison(jsonRow[col]),
        `CSV/JSON mismatch at row ${jsonRow.case_id}, column ${col}`
      );
    }

    // 3-pillar unknown-hour invariant: never fabricate 12:00 noon
    if (jsonRow.unknown_hour) {
      assert.equal(jsonRow.civil_birth_time, null, `${jsonRow.case_id} must not fabricate civil_birth_time`);
      assert.equal(jsonRow.true_solar_datetime, null, `${jsonRow.case_id} must not fabricate true_solar_datetime`);
      assert.equal(jsonRow.expected_hour_pillar, null, `${jsonRow.case_id} must have null expected_hour_pillar`);
      assert.equal(jsonRow.bazifate_hour_pillar, null, `${jsonRow.case_id} must have null bazifate_hour_pillar`);
    } else {
      assert.match(jsonRow.civil_birth_time, /^\d{2}:\d{2}$/, `${jsonRow.case_id} civil_birth_time format`);
      assert.match(jsonRow.true_solar_datetime, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/, `${jsonRow.case_id} true_solar_datetime format`);
      assert.equal(typeof jsonRow.expected_hour_pillar, 'string');
      assert.equal(typeof jsonRow.bazifate_hour_pillar, 'string');
    }
  }

  // Recompute summary metrics independently
  let pillarEval = 0;
  let pillarMatch = 0;
  let exactCases = 0;
  let explainedCases = 0;
  for (const c of dataset.cases) {
    const slots = [
      [c.expected_year_pillar, c.bazifate_year_pillar],
      [c.expected_month_pillar, c.bazifate_month_pillar],
      [c.expected_day_pillar, c.bazifate_day_pillar],
      ...(c.unknown_hour ? [] : [[c.expected_hour_pillar, c.bazifate_hour_pillar]]),
    ];
    for (const [exp, act] of slots) {
      pillarEval += 1;
      if (exp === act) pillarMatch += 1;
    }
    if (c.verification_status === 'match') exactCases += 1;
    if (c.verification_status === 'explained_convention_diff') explainedCases += 1;
  }

  assert.equal(dataset.summary.total_cases, 65);
  assert.equal(dataset.summary.pillar_evaluations, pillarEval);
  assert.equal(dataset.summary.pillar_matches, pillarMatch);
  assert.equal(dataset.summary.case_exact_matches, exactCases);
  assert.equal(dataset.summary.explained_convention_differences, explainedCases);
  assert.equal(dataset.summary.unexplained_discrepancies, 0);

  return {
    dataset,
    actualJsonHash,
    actualCsvHash,
    actualCasesHash,
    pillarEval,
    pillarMatch,
    exactCases,
    explainedCases,
  };
}

function normalizePrediction(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const pillars = entry.pillars && typeof entry.pillars === 'object' ? entry.pillars : entry;
  const norm = (v) => (v === undefined || v === null || v === '' ? null : String(v).trim());
  return {
    year: norm(pillars.year),
    month: norm(pillars.month),
    day: norm(pillars.day),
    hour: norm(pillars.hour),
  };
}

function evaluateCandidate(dataset, candidatePath, referenceMode) {
  const raw = JSON.parse(readFileSync(resolve(process.cwd(), candidatePath), 'utf8'));
  const byId = new Map();
  if (Array.isArray(raw)) {
    for (const row of raw) {
      if (row && typeof row.case_id === 'string') {
        byId.set(row.case_id, normalizePrediction(row));
      }
    }
  } else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      byId.set(k, normalizePrediction(v));
    }
  } else {
    throw new Error('Candidate predictions must be a JSON array or object keyed by case_id');
  }

  const useBazifate = referenceMode === 'bazifate';
  let casesMatched = 0;
  let pillarsEvaluated = 0;
  let pillarsMatched = 0;
  const failures = [];

  for (const c of dataset.cases) {
    const pred = byId.get(c.case_id);
    const ref = {
      year: useBazifate ? c.bazifate_year_pillar : c.expected_year_pillar,
      month: useBazifate ? c.bazifate_month_pillar : c.expected_month_pillar,
      day: useBazifate ? c.bazifate_day_pillar : c.expected_day_pillar,
      hour: useBazifate ? c.bazifate_hour_pillar : c.expected_hour_pillar,
    };
    const keys = c.unknown_hour ? ['year', 'month', 'day'] : ['year', 'month', 'day', 'hour'];
    let allOk = Boolean(pred);
    const diffs = [];

    for (const k of keys) {
      pillarsEvaluated += 1;
      if (pred && pred[k] === ref[k]) {
        pillarsMatched += 1;
      } else {
        allOk = false;
        diffs.push(`${k}: expected ${ref[k]}, got ${pred ? pred[k] : 'MISSING'}`);
      }
    }
    if (c.unknown_hour && pred && pred.hour !== null) {
      allOk = false;
      diffs.push(`hour: unknown_hour case must emit null, got ${pred.hour}`);
    }

    if (allOk) {
      casesMatched += 1;
    } else {
      failures.push({ case_id: c.case_id, category: c.category, diffs });
    }
  }

  console.log(
    JSON.stringify(
      {
        reference_mode: referenceMode,
        cases_matched: `${casesMatched}/${dataset.cases.length}`,
        case_accuracy: Number((casesMatched / dataset.cases.length).toFixed(4)),
        pillars_matched: `${pillarsMatched}/${pillarsEvaluated}`,
        pillar_accuracy: Number((pillarsMatched / pillarsEvaluated).toFixed(4)),
        failures,
      },
      null,
      2
    )
  );
  if (failures.length > 0) process.exitCode = 1;
}

const args = process.argv.slice(2);
const evalIdx = args.indexOf('--evaluate');
const refIdx = args.indexOf('--reference');
const referenceMode = refIdx >= 0 && args[refIdx + 1] ? args[refIdx + 1] : 'bazifate';

const result = validateDataset();

if (evalIdx >= 0) {
  const candidatePath = args[evalIdx + 1];
  assert.ok(candidatePath, 'Missing path after --evaluate');
  assert.ok(
    referenceMode === 'bazifate' || referenceMode === 'upstream',
    '--reference must be "bazifate" or "upstream"'
  );
  evaluateCandidate(result.dataset, candidatePath, referenceMode);
} else {
  console.log(
    `OK: Validated 65/65 benchmark cases (JSON/CSV 100% parity, ${result.pillarMatch}/${result.pillarEval} pillars matched, ${result.exactCases}/65 exact cases, ${result.explainedCases} explained convention diffs, 0 unexplained).`
  );
  console.log(`JSON SHA-256:  ${result.actualJsonHash}`);
  console.log(`CSV SHA-256:   ${result.actualCsvHash}`);
  console.log(`Cases SHA-256: ${result.actualCasesHash}`);
}
