/**
 * utils/conversionEngine.js
 * ─────────────────────────────────────────────────────────────
 * Pure conversion logic for all supported categories.
 * All conversions go through a "base unit" intermediary:
 *   input → base unit → output
 * This keeps the factor table small (N factors instead of N²).
 *
 * Returns: { result, formula } or throws an Error.
 */

// ── Conversion Tables ────────────────────────────────────────
// Each key maps a unit to its multiplier TO the base unit.
// Base unit has factor 1.

const CONVERSIONS = {

  // ── LENGTH (base: meter) ─────────────────────────────────
  length: {
    base  : 'meter',
    units : {
      millimeter  : 0.001,
      centimeter  : 0.01,
      meter       : 1,
      kilometer   : 1000,
      inch        : 0.0254,
      foot        : 0.3048,
      yard        : 0.9144,
      mile        : 1609.344,
      nautical_mile: 1852,
      micrometer  : 0.000001,
    },
  },

  // ── WEIGHT / MASS (base: kilogram) ───────────────────────
  weight: {
    base  : 'kilogram',
    units : {
      microgram  : 0.000000001,
      milligram  : 0.000001,
      gram       : 0.001,
      kilogram   : 1,
      metric_ton : 1000,
      ounce      : 0.0283495,
      pound      : 0.453592,
      stone      : 6.35029,
      us_ton     : 907.185,
      uk_ton     : 1016.05,
    },
  },

  // ── AREA (base: square_meter) ────────────────────────────
  area: {
    base  : 'square_meter',
    units : {
      square_millimeter : 0.000001,
      square_centimeter : 0.0001,
      square_meter      : 1,
      square_kilometer  : 1000000,
      square_inch       : 0.00064516,
      square_foot       : 0.092903,
      square_yard       : 0.836127,
      acre              : 4046.86,
      hectare           : 10000,
      square_mile       : 2589988.11,
    },
  },

  // ── VOLUME (base: liter) ─────────────────────────────────
  volume: {
    base  : 'liter',
    units : {
      milliliter    : 0.001,
      centiliter    : 0.01,
      deciliter     : 0.1,
      liter         : 1,
      cubic_meter   : 1000,
      cubic_inch    : 0.0163871,
      cubic_foot    : 28.3168,
      us_gallon     : 3.78541,
      uk_gallon     : 4.54609,
      us_quart      : 0.946353,
      us_pint       : 0.473176,
      us_cup        : 0.236588,
      us_tablespoon : 0.0147868,
      us_teaspoon   : 0.00492892,
      fluid_ounce   : 0.0295735,
    },
  },

  // ── SPEED (base: meter_per_second) ──────────────────────
  speed: {
    base  : 'meter_per_second',
    units : {
      meter_per_second  : 1,
      kilometer_per_hour: 0.277778,
      mile_per_hour     : 0.44704,
      foot_per_second   : 0.3048,
      knot              : 0.514444,
      mach              : 343,   // at sea level, 20°C
    },
  },

  // ── TIME (base: second) ──────────────────────────────────
  time: {
    base  : 'second',
    units : {
      nanosecond  : 0.000000001,
      microsecond : 0.000001,
      millisecond : 0.001,
      second      : 1,
      minute      : 60,
      hour        : 3600,
      day         : 86400,
      week        : 604800,
      month       : 2629800,   // average month (365.25/12 days)
      year        : 31557600,  // Julian year
      decade      : 315576000,
      century     : 3155760000,
    },
  },

  // ── DATA STORAGE (base: byte) ────────────────────────────
  data: {
    base  : 'byte',
    units : {
      bit       : 0.125,
      byte      : 1,
      kilobyte  : 1024,
      megabyte  : 1048576,
      gigabyte  : 1073741824,
      terabyte  : 1099511627776,
      petabyte  : 1125899906842624,
      // SI (decimal) variants
      kilobyte_si : 1000,
      megabyte_si : 1000000,
      gigabyte_si : 1000000000,
      terabyte_si : 1000000000000,
    },
  },

  // ── CURRENCY (mock / static rates, base: USD) ───────────
  // Convention: factor = how many USD does 1 unit of this currency equal?
  //   i.e. factor = 1 / exchange_rate_vs_usd
  //
  // Example: 1 INR = 0.01203 USD  →  factor = 0.01203
  //   convert 100 USD → INR:
  //     inBase  = 100 USD × 1 = 100 USD
  //     result  = 100 / 0.01203 ≈ 8312 INR  ✅
  currency: {
    base  : 'usd',
    units : {
      usd : 1,                          // 1 USD = 1 USD
      eur : 1 / 0.92,                   // 1 EUR ≈ 1.087 USD
      gbp : 1 / 0.79,                   // 1 GBP ≈ 1.266 USD
      inr : 1 / 83.12,                  // 1 INR ≈ 0.01203 USD
      jpy : 1 / 149.50,                 // 1 JPY ≈ 0.00669 USD
      cad : 1 / 1.36,                   // 1 CAD ≈ 0.735 USD
      aud : 1 / 1.53,                   // 1 AUD ≈ 0.654 USD
      chf : 1 / 0.90,                   // 1 CHF ≈ 1.111 USD
      cny : 1 / 7.24,                   // 1 CNY ≈ 0.138 USD
      sgd : 1 / 1.34,                   // 1 SGD ≈ 0.746 USD
      aed : 1 / 3.67,                   // 1 AED ≈ 0.272 USD
      mxn : 1 / 17.15,                  // 1 MXN ≈ 0.0583 USD
      brl : 1 / 4.97,                   // 1 BRL ≈ 0.201 USD
      krw : 1 / 1325,                   // 1 KRW ≈ 0.000755 USD
      rub : 1 / 90.50,                  // 1 RUB ≈ 0.01105 USD
    },
  },
};

// ── Temperature: special case (non-linear) ───────────────────
const convertTemperature = (value, from, to) => {
  let celsius;

  // Step 1: convert FROM unit → Celsius
  switch (from) {
    case 'celsius'    : celsius = value;                          break;
    case 'fahrenheit' : celsius = (value - 32) * (5 / 9);        break;
    case 'kelvin'     : celsius = value - 273.15;                 break;
    case 'rankine'    : celsius = (value - 491.67) * (5 / 9);    break;
    default: throw new Error(`Unknown temperature unit: ${from}`);
  }

  // Step 2: convert Celsius → TO unit
  let result;
  switch (to) {
    case 'celsius'    : result = celsius;                          break;
    case 'fahrenheit' : result = celsius * (9 / 5) + 32;          break;
    case 'kelvin'     : result = celsius + 273.15;                 break;
    case 'rankine'    : result = (celsius + 273.15) * (9 / 5);    break;
    default: throw new Error(`Unknown temperature unit: ${to}`);
  }

  const formula = `${value} ${from} = ${round(result)} ${to}`;
  return { result: round(result), formula };
};

// ── Generic Linear Conversion ─────────────────────────────────
const convertLinear = (category, value, from, to) => {
  const table = CONVERSIONS[category];
  if (!table) throw new Error(`Unknown category: ${category}`);

  const fromFactor = table.units[from];
  const toFactor   = table.units[to];

  if (fromFactor === undefined) throw new Error(`Unknown unit "${from}" in category "${category}"`);
  if (toFactor   === undefined) throw new Error(`Unknown unit "${to}" in category "${category}"`);

  // Convert: value → base unit → target unit
  const inBase = value * fromFactor;
  const result = inBase / toFactor;

  const formula = `${value} ${from} = ${round(result)} ${to}`;
  return { result: round(result), formula };
};

// ── Main Export ───────────────────────────────────────────────
/**
 * convert(category, value, fromUnit, toUnit)
 * @returns {{ result: number, formula: string }}
 */
const convert = (category, value, fromUnit, toUnit) => {
  const num = parseFloat(value);
  if (isNaN(num)) throw new Error('Input value must be a number');

  const cat  = category.toLowerCase().trim();
  const from = fromUnit.toLowerCase().trim();
  const to   = toUnit.toLowerCase().trim();

  if (from === to) {
    return { result: num, formula: `${num} ${from} = ${num} ${to}` };
  }

  if (cat === 'temperature') {
    return convertTemperature(num, from, to);
  }

  return convertLinear(cat, num, from, to);
};

// ── Helper: round to 8 significant figures ───────────────────
const round = (n) => parseFloat(n.toPrecision(8));

// ── Export unit lists for frontend dropdowns ─────────────────
const getUnitsForCategory = (category) => {
  if (category === 'temperature') {
    return ['celsius', 'fahrenheit', 'kelvin', 'rankine'];
  }
  const table = CONVERSIONS[category.toLowerCase()];
  if (!table) return [];
  return Object.keys(table.units);
};

const getAllCategories = () => [
  'length', 'weight', 'temperature', 'area',
  'volume', 'speed', 'time', 'currency', 'data',
];

module.exports = { convert, getUnitsForCategory, getAllCategories, CONVERSIONS };
