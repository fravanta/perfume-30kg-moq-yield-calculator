# Perfume 30 kg MOQ to Bottle Yield & Cost Layer Calculator

Open-source B2B fragrance manufacturing reference formulas, **JSON/CSV yield matrices**, and zero-dependency **JavaScript utilities** for converting a **30 kg per-scent liquid MOQ** into real bottle counts, split-size co-fill plans, and transparent cost layers.

- **Interactive 6-Language Web Calculator:** [Fravanta Perfume Project & MOQ Calculator](https://fravanta.com/resources/perfume-project-calculator/)
- **Related Technical References:** [30 kg Low MOQ Guide](https://fravanta.com/low-moq-private-label-perfume/) | [Manufacturing Cost Breakdown](https://fravanta.com/resources/perfume-manufacturing-cost/) | [Stock Bottles vs. Custom Glass Mold](https://fravanta.com/packaging/) | [UN1266 & DDP Export Shipping](https://fravanta.com/manufacturing/shipping/)
- **Maintained By:** [Fravanta](https://fravanta.com/) — operated by **Guangzhou Baihushan Hehuang Pharmaceutical Co., Ltd.** (USCC: `91440101MA5CKWBDXN`), Jinhe Yunchuang Industrial Park, No. 9 Xianke 1st Road, Huadong Town, Huadu District, Guangzhou, Guangdong, China · Contact: `hello@fravanta.com`

---

## Core Manufacturing Equations

Perfume compounding, maceration, chilled filtration, and tank sanitation operate by **liquid mass (`kg`) per individual fragrance formula**, whereas bottles, pumps, caps, and folding cartons carry separate component unit counts.

1. **Required Liquid Mass per Scent (`kg`)**
   ```text
   required_kg = (units × fill_ml × density_g_per_ml) / (1000 × (1 - filling_loss_pct / 100))
   ```
   *(For wax-based solid perfume `P07`, mass is computed directly in net grams with `density = 1.0`, outside the 30 kg alcohol-liquid floor.)*

2. **Bottle Yield from a Batch Weight (`kg`)**
   ```text
   bottle_yield = floor((mass_kg × 1000 × (1 - filling_loss_pct / 100)) / (fill_ml × density_g_per_ml))
   ```

3. **30 kg per-Scent Rule**
   - Production mass for alcohol EDP/Extrait (`P01`), alcohol-free (`P02`), and oil-based (`P03`) fragrances equals `max(30, required_kg)` per individual scent formula.
   - Multi-size co-filling from one 30 kg scent tank is supported (e.g., filling `500 × 50 ml` flagship bottles uses `~21.91 kg`, leaving `~8.09 kg` for `~923 × 10 ml` travel atomizers or `~4,617 × 2 ml` discovery vials).

---

## Reference Yield Matrix (`0.85 g/ml` EDP Density · `3%` Filling Allowance)

| Batch per Scent | 100 ml Bottles | 50 ml Bottles | 30 ml Bottles | 15 ml Bottles | 10 ml Atomizers | 2 ml Vials | Typical Packaging Route |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **30 kg** | ~342 | ~684 | ~1,141 | ~2,282 | ~3,423 | ~17,117 | Stock glass / PET + custom logo & box (`25–35` business days) |
| **50 kg** | ~570 | ~1,141 | ~1,901 | ~3,803 | ~5,705 | ~28,529 | Stock glass + custom coating/cap & rigid box (`25–35` business days) |
| **100 kg** | ~1,141 | ~2,282 | ~3,803 | ~7,607 | ~11,411 | ~57,058 | Custom finish glass + retail & travel set (`30–40` business days) |
| **150 kg** | ~1,711 | ~3,423 | ~5,705 | ~11,411 | ~17,117 | ~85,588 | Repeat scale or bespoke glass mold program (`35–60` business days) |

> *Planning note: `0.85 g/ml` and `3%` filling allowance are standard planning defaults for cosmetic ethanol fragrance sprays. Exact yield is confirmed after measuring the approved formula's specific gravity and bottle headspace.*

---

## Repository Contents

1. **`src/calculator.mjs`** — Zero-dependency ESM module exporting `calcBottleYieldFromKg`, `planProject`, `planBudget`, and `planSplitCoFill`.
2. **`data/moq-yield-matrix.json` & `data/moq-yield-matrix.csv`** — Pre-computed bottle yield tables across `30 / 50 / 100 / 150 kg` and `100 / 50 / 30 / 15 / 10 / 2 ml` formats.
3. **`data/packaging-and-freight-boundaries.json`** — Stock packaging vs. custom glass mold MOQs (`5,000–10,000+` units) and UN1266 Class 3 dangerous-goods vs. non-DG shipping boundaries.
4. **`tests/calculator.test.mjs`** — Automated verification tests matching the live calculator equations and CSV/JSON integrity.

---

## Quick Usage

### JavaScript / Node.js
```js
import {
  calcBottleYieldFromKg,
  planProject,
  planSplitCoFill,
} from './src/calculator.mjs';

console.log(calcBottleYieldFromKg({ massKg: 30, fillMl: 50 }));
// -> 684

const launchPlan = planProject({
  product: 'P01',
  units: 500,
  scents: 1,
  fill: 50,
});
console.log(launchPlan);
// -> requiredPerScent: ~21.91 kg, productionPerScent: 30 kg, minimumUnits: 684

const splitPlan = planSplitCoFill({
  tankKg: 30,
  primaryUnits: 500,
  primaryFillMl: 50,
  secondaryFillMl: 10,
});
console.log(splitPlan);
// -> remainingMassKg: ~8.09 kg, secondaryUnits: 923
```

### Python
```python
import math

def bottle_yield(mass_kg=30, fill_ml=50, density=0.85, loss_pct=3.0):
    usable_ml = (mass_kg * 1000.0 * (1.0 - loss_pct / 100.0)) / density
    return math.floor(usable_ml / fill_ml + 1e-9)

print({size: bottle_yield(30, size) for size in (100, 50, 30, 10)})
# {100: 342, 50: 684, 30: 1141, 10: 3423}
```

---

## Multilingual Interactive Calculators & OEM Guides (6 Languages)

| Language | 30 kg MOQ & Cost Calculator | Manufacturing Cost Guide | UN1266 Shipping Guide | Private Label OEM Hub |
| --- | --- | --- | --- | --- |
| **English (`en`)** | [Perfume Project Calculator](https://fravanta.com/resources/perfume-project-calculator/) | [Cost Breakdown](https://fravanta.com/resources/perfume-manufacturing-cost/) | [UN1266 Shipping](https://fravanta.com/manufacturing/shipping/) | [Private Label Perfume](https://fravanta.com/private-label-perfume/) |
| **Deutsch (`de`)** | [30-kg-MOQ-Rechner](https://fravanta.com/de/resources/perfume-project-calculator/) | [Herstellungskosten](https://fravanta.com/de/resources/perfume-manufacturing-cost/) | [UN1266 Versand](https://fravanta.com/de/manufacturing/shipping/) | [Private Label Parfüm](https://fravanta.com/de/private-label-perfume/) |
| **Français (`fr`)** | [Calculateur MOQ 30 kg](https://fravanta.com/fr/resources/perfume-project-calculator/) | [Coût de Fabrication](https://fravanta.com/fr/resources/perfume-manufacturing-cost/) | [Expédition UN1266](https://fravanta.com/fr/manufacturing/shipping/) | [Parfum Marque Blanche](https://fravanta.com/fr/private-label-perfume/) |
| **Español (`es`)** | [Calculadora MOQ 30 kg](https://fravanta.com/es/resources/perfume-project-calculator/) | [Costos de Fabricación](https://fravanta.com/es/resources/perfume-manufacturing-cost/) | [Envío UN1266](https://fravanta.com/es/manufacturing/shipping/) | [Perfumes Marca Blanca](https://fravanta.com/es/private-label-perfume/) |
| **Português (`pt`)** | [Calculadora MOQ 30 kg](https://fravanta.com/pt/resources/perfume-project-calculator/) | [Custo de Fabricação](https://fravanta.com/pt/resources/perfume-manufacturing-cost/) | [Envio UN1266](https://fravanta.com/pt/manufacturing/shipping/) | [Perfume Private Label](https://fravanta.com/pt/private-label-perfume/) |
| **العربية (`ar`)** | [حاسبة 30 كغ للعطور](https://fravanta.com/ar/resources/perfume-project-calculator/) | [تكلفة تصنيع العطور](https://fravanta.com/ar/resources/perfume-manufacturing-cost/) | [شحن عطور UN1266](https://fravanta.com/ar/manufacturing/shipping/) | [تصنيع عطور بعلامة خاصة](https://fravanta.com/ar/private-label-perfume/) |

---

## Scope & Planning Disclaimer

All yield conversions and packaging lead-time ranges are operational planning references. Final batch yield, component minimums, and UN1266 Class 3 air/sea freight routing depend on the signed-off fragrance density, selected glass/pump supplier minimums, and destination compliance scope (EU 82 / IFRA 52nd / US FDA MoCRA / GCC).
