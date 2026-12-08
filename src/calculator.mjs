export const DEFAULT_EDP_DENSITY_G_PER_ML = 0.85;
export const DEFAULT_FILLING_LOSS_PERCENT = 3;
export const PERFUME_LIQUID_MOQ_KG_PER_SCENT = 30;
export const LIQUID_PERFUME_CODES = new Set(['P01', 'P02', 'P03']);
export const SUPPORTED_PRODUCT_CODES = new Set(['P01', 'P02', 'P03', 'P04', 'P05', 'P07']);

/**
 * Exact bottle yield math aligned with Fravanta's live project planner:
 * floor((massKg * 1000 * (1 - lossPercent / 100)) / (fillMl * densityGPerMl) + 1e-9)
 */
export function calcBottleYieldFromKg({
  massKg = PERFUME_LIQUID_MOQ_KG_PER_SCENT,
  fillMl,
  density = DEFAULT_EDP_DENSITY_G_PER_ML,
  loss = DEFAULT_FILLING_LOSS_PERCENT,
}) {
  if (
    ![massKg, fillMl, density, loss].every(Number.isFinite) ||
    massKg <= 0 ||
    fillMl <= 0 ||
    fillMl > 1000 ||
    density <= 0 ||
    density > 3 ||
    loss < 0 ||
    loss > 30
  ) {
    throw new RangeError('Invalid bottle yield inputs');
  }
  return Math.floor((massKg * 1000 * (1 - loss / 100)) / (fillMl * density) + 1e-9);
}

/**
 * Exact project mass & 30 kg MOQ evaluation matching site/src/lib/project-planner.ts.
 */
export function planProject({
  product = 'P01',
  units,
  scents = 1,
  fill,
  density = DEFAULT_EDP_DENSITY_G_PER_ML,
  loss = DEFAULT_FILLING_LOSS_PERCENT,
}) {
  if (
    ![units, scents, fill, density, loss].every(Number.isFinite) ||
    !Number.isInteger(units) ||
    units < 1 ||
    units > 1e6 ||
    !Number.isInteger(scents) ||
    scents < 1 ||
    scents > 100 ||
    fill <= 0 ||
    fill > 1000 ||
    density <= 0 ||
    density > 3 ||
    loss < 0 ||
    loss > 30 ||
    !SUPPORTED_PRODUCT_CODES.has(product)
  ) {
    throw new RangeError('Invalid planning inputs');
  }

  const solid = product === 'P07';
  const perfume = LIQUID_PERFUME_CODES.has(product);
  const effectiveDensity = solid ? 1 : density;
  const requiredPerScent = (units * fill * effectiveDensity) / (1000 * (1 - loss / 100));
  const productionPerScent = perfume ? Math.max(PERFUME_LIQUID_MOQ_KG_PER_SCENT, requiredPerScent) : requiredPerScent;
  const minimumUnits = perfume
    ? calcBottleYieldFromKg({
        massKg: PERFUME_LIQUID_MOQ_KG_PER_SCENT,
        fillMl: fill,
        density,
        loss,
      })
    : null;

  return {
    product,
    solid,
    perfume,
    requiredPerScent,
    productionPerScent,
    totalMass: productionPerScent * scents,
    totalUnits: units * scents,
    minimumUnits,
    belowMinimum: perfume && requiredPerScent < PERFUME_LIQUID_MOQ_KG_PER_SCENT,
  };
}

/**
 * Separate variable/fixed unit cost model matching site/src/lib/project-planner.ts.
 */
export function planBudget(plan, budget = {}) {
  const values = Object.values(budget).filter((v) => v !== undefined);
  if (values.some((v) => !Number.isFinite(v) || v < 0 || v > 1e9)) {
    throw new RangeError('Invalid budget inputs');
  }
  if (!values.length) return null;
  const subtotal =
    (budget.liquid ?? 0) * plan.totalMass +
    ((budget.pack ?? 0) + (budget.assembly ?? 0)) * plan.totalUnits +
    (budget.setup ?? 0) +
    (budget.freight ?? 0);
  const oneTimeSetup = (budget.setup ?? 0) + (budget.freight ?? 0);
  const recurringBom = subtotal - oneTimeSetup;
  return {
    subtotal,
    perUnit: subtotal / plan.totalUnits,
    oneTimeSetup,
    recurringBom,
    completed: values.length,
    totalItems: 5,
  };
}

/**
 * Co-fill helper: calculate remaining liquid kg and secondary travel-size / vial yield
 * from a single 30 kg (or larger) tank after allocating a hero bottle run.
 */
export function planSplitCoFill({
  tankKg = PERFUME_LIQUID_MOQ_KG_PER_SCENT,
  primaryUnits,
  primaryFillMl,
  secondaryFillMl = 10,
  density = DEFAULT_EDP_DENSITY_G_PER_ML,
  loss = DEFAULT_FILLING_LOSS_PERCENT,
}) {
  if (
    ![tankKg, primaryUnits, primaryFillMl, secondaryFillMl, density, loss].every(Number.isFinite) ||
    !Number.isInteger(primaryUnits) ||
    primaryUnits < 1 ||
    primaryUnits > 1e6 ||
    tankKg <= 0 ||
    primaryFillMl <= 0 ||
    primaryFillMl > 1000 ||
    secondaryFillMl <= 0 ||
    secondaryFillMl > 1000 ||
    density <= 0 ||
    density > 3 ||
    loss < 0 ||
    loss > 30
  ) {
    throw new RangeError('Invalid split co-fill inputs');
  }
  const primaryMassKg = (primaryUnits * primaryFillMl * density) / (1000 * (1 - loss / 100));
  const remainingMassKg = tankKg - primaryMassKg;
  if (remainingMassKg < -1e-9) {
    return {
      tankKg,
      primaryMassKg,
      remainingMassKg: 0,
      secondaryFillMl,
      secondaryUnits: 0,
      exceedsTank: true,
    };
  }
  const safeRemaining = Math.max(0, remainingMassKg);
  const secondaryUnits =
    safeRemaining > 0
      ? Math.floor((safeRemaining * 1000 * (1 - loss / 100)) / (secondaryFillMl * density) + 1e-9)
      : 0;
  return {
    tankKg,
    primaryMassKg,
    remainingMassKg: safeRemaining,
    secondaryFillMl,
    secondaryUnits,
    exceedsTank: false,
  };
}
