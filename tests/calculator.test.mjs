import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calcBottleYieldFromKg,
  planBudget,
  planProject,
  planSplitCoFill,
} from '../src/calculator.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

test('30 kg reference bottle yields match 342 / 684 / 1141 / 3423', () => {
  assert.equal(calcBottleYieldFromKg({ massKg: 30, fillMl: 100 }), 342);
  assert.equal(calcBottleYieldFromKg({ massKg: 30, fillMl: 50 }), 684);
  assert.equal(calcBottleYieldFromKg({ massKg: 30, fillMl: 30 }), 1141);
  assert.equal(calcBottleYieldFromKg({ massKg: 30, fillMl: 10 }), 3423);
  assert.equal(calcBottleYieldFromKg({ massKg: 30, fillMl: 2 }), 17117);
});

test('planProject distinguishes liquid 30 kg floor from solid perfume mass and calculates split co-fills', () => {
  const p500 = planProject({ product: 'P01', units: 500, scents: 1, fill: 50 });
  assert.equal(p500.belowMinimum, true);
  assert.equal(p500.productionPerScent, 30);
  assert.equal(p500.minimumUnits, 684);
  assert.ok(Math.abs(p500.requiredPerScent - 21.9072165) < 1e-5);

  const solid = planProject({ product: 'P07', units: 500, scents: 2, fill: 10 });
  assert.equal(solid.solid, true);
  assert.equal(solid.perfume, false);
  assert.equal(solid.belowMinimum, false);
  assert.equal(solid.minimumUnits, null);

  const split10 = planSplitCoFill({ tankKg: 30, primaryUnits: 500, primaryFillMl: 50, secondaryFillMl: 10 });
  assert.equal(split10.exceedsTank, false);
  assert.equal(split10.secondaryUnits, 923);

  const budget = planBudget(p500, { liquid: 120, pack: 1.5, assembly: 0.5, setup: 300, freight: 600 });
  assert.equal(budget.subtotal, 5500);
  assert.equal(budget.oneTimeSetup, 900);
  assert.equal(budget.recurringBom, 4600);
});

test('JSON and CSV yield matrices match live equations and canonical entity metadata', () => {
  const json = JSON.parse(readFileSync(resolve(REPO_ROOT, 'data/moq-yield-matrix.json'), 'utf8'));
  const csvLines = readFileSync(resolve(REPO_ROOT, 'data/moq-yield-matrix.csv'), 'utf8')
    .trim()
    .split(/\r?\n/);
  assert.equal(json.matrix.length, 4);
  assert.equal(csvLines.length, 5);
  for (const row of json.matrix) {
    assert.equal(row.yields.ml100, calcBottleYieldFromKg({ massKg: row.batchKgPerScent, fillMl: 100 }));
    assert.equal(row.yields.ml50, calcBottleYieldFromKg({ massKg: row.batchKgPerScent, fillMl: 50 }));
    assert.equal(row.yields.ml30, calcBottleYieldFromKg({ massKg: row.batchKgPerScent, fillMl: 30 }));
    assert.equal(row.yields.ml10, calcBottleYieldFromKg({ massKg: row.batchKgPerScent, fillMl: 10 }));
  }
  assert.equal(json.publisher.brand, 'Fravanta');
  assert.equal(json.publisher.unifiedSocialCreditCode, '91440101MA5CKWBDXN');
});

test('invalid calculator parameters fail closed', () => {
  assert.throws(() => calcBottleYieldFromKg({ massKg: 0, fillMl: 50 }));
  assert.throws(() => planProject({ product: 'P99', units: 500, scents: 1, fill: 50 }));
  assert.throws(() => planProject({ product: 'P01', units: 0, scents: 1, fill: 50 }));
  assert.throws(() => planSplitCoFill({ tankKg: NaN, primaryUnits: 500, primaryFillMl: 50, secondaryFillMl: 10 }));
  assert.throws(() => planSplitCoFill({ tankKg: 30, primaryUnits: 500, primaryFillMl: 50, secondaryFillMl: NaN }));
  assert.throws(() => planSplitCoFill({ tankKg: 30, primaryUnits: 500, primaryFillMl: 50, secondaryFillMl: 10, loss: 100 }));
});
