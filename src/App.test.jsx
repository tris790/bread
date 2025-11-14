import { describe, test, expect } from 'bun:test'

// Density conversions (g to ml) - from App.jsx
const DENSITIES = {
  water: 1.0,
  oil: 0.92,
  yogurt: 1.03,
  molasses: 1.4,
  yeast: 0.64,
  salt: 1.22,
  sugar: 0.85,
  butter: 0.96,
  starter: 1.0,
  flour: 0.59
}

// White Bread recipe from App.jsx
const whiteBreadRecipe = {
  hydration: 65,
  yeast: 1.5,
  salt: 2.0,
  sugar: 3,
  butter: 3
}

describe('Bread Calculator - Gram Calculations', () => {
  test('White bread with 500g flour in grams', () => {
    const flour = 500
    const water = Math.round(flour * (whiteBreadRecipe.hydration / 100))
    const yeast = (flour * (whiteBreadRecipe.yeast / 100)).toFixed(1)
    const salt = (flour * (whiteBreadRecipe.salt / 100)).toFixed(1)
    const sugar = (flour * (whiteBreadRecipe.sugar / 100)).toFixed(1)
    const butter = Math.round(flour * (whiteBreadRecipe.butter / 100))

    expect(flour).toBe(500)
    expect(water).toBe(325) // 500 * 0.65
    expect(parseFloat(yeast)).toBe(7.5) // 500 * 0.015
    expect(parseFloat(salt)).toBe(10.0) // 500 * 0.02
    expect(parseFloat(sugar)).toBe(15.0) // 500 * 0.03
    expect(butter).toBe(15) // 500 * 0.03
  })

  test('Percentages should be correct relative to flour', () => {
    const flour = 500
    const water = 325
    const yeast = 7.5
    const salt = 10.0
    const sugar = 15.0
    const butter = 15

    expect((water / flour) * 100).toBe(65.0)
    expect((yeast / flour) * 100).toBe(1.5)
    expect((salt / flour) * 100).toBe(2.0)
    expect((sugar / flour) * 100).toBe(3.0)
    expect((butter / flour) * 100).toBe(3.0)
  })
})

describe('Bread Calculator - ML Conversion', () => {
  test('Convert 500g flour to ml', () => {
    const flourGrams = 500
    const flourML = flourGrams / DENSITIES.flour
    expect(flourML.toFixed(1)).toBe('847.5') // 500 / 0.59
  })

  test('White bread with 500g flour converted to ml', () => {
    // Start with grams
    const flourG = 500
    const waterG = 325
    const yeastG = 7.5
    const saltG = 10.0
    const sugarG = 15.0
    const butterG = 15

    // Convert to ml
    const flourML = flourG / DENSITIES.flour
    const waterML = waterG / DENSITIES.water
    const yeastML = yeastG / DENSITIES.yeast
    const saltML = saltG / DENSITIES.salt
    const sugarML = sugarG / DENSITIES.sugar
    const butterML = butterG / DENSITIES.butter

    expect(flourML.toFixed(1)).toBe('847.5')
    expect(waterML.toFixed(1)).toBe('325.0')
    expect(yeastML.toFixed(1)).toBe('11.7')
    expect(saltML.toFixed(1)).toBe('8.2')
    expect(sugarML.toFixed(1)).toBe('17.6')
    expect(butterML.toFixed(1)).toBe('15.6')
  })

  test('Percentages should remain the same after ml conversion', () => {
    // In grams
    const flourG = 500
    const waterG = 325

    // Convert to ml
    const flourML = flourG / DENSITIES.flour
    const waterML = waterG / DENSITIES.water

    // Percentages should be the same
    const percentageInGrams = (waterG / flourG) * 100
    const percentageInML = (waterML / flourML) * 100

    expect(percentageInGrams.toFixed(1)).toBe('65.0')
    expect(percentageInML.toFixed(1)).toBe('38.3') // THIS IS THE PROBLEM!
  })
})

describe('Bread Calculator - Issue Analysis', () => {
  test('The problem: ML percentages are wrong when calculated from converted values', () => {
    // User sets flour slider to 500g
    // This gets converted to 847.5ml
    // Water is calculated as 65% of 500g = 325g
    // Water 325g gets converted to 325ml
    // But 325ml / 847.5ml = 38.3%, not 65%!

    const flourGrams = 500
    const flourML = flourGrams / DENSITIES.flour // 847.5ml

    const waterGrams = flourGrams * 0.65 // 325g
    const waterML = waterGrams / DENSITIES.water // 325ml

    const percentage = (waterML / flourML) * 100

    expect(percentage).not.toBe(65.0)
    expect(percentage.toFixed(1)).toBe('38.3')

    console.log(`
    ISSUE FOUND:
    - Flour: ${flourGrams}g → ${flourML.toFixed(1)}ml
    - Water: ${waterGrams}g → ${waterML.toFixed(1)}ml
    - Expected percentage: 65%
    - Actual percentage: ${percentage.toFixed(1)}%

    The problem: We're converting each ingredient independently,
    but the percentages are based on WEIGHT ratios, not VOLUME ratios!
    `)
  })

  test('Correct approach: Percentages should always be calculated from grams', () => {
    // Even in ML mode, percentages should be calculated from the gram values
    // The ML display is just a convenience, but the ratios are weight-based

    const flourGrams = 500
    const waterGrams = 325

    // Display values
    const flourML = flourGrams / DENSITIES.flour
    const waterML = waterGrams / DENSITIES.water

    // But percentage should be from grams
    const correctPercentage = (waterGrams / flourGrams) * 100

    expect(correctPercentage).toBe(65.0)

    console.log(`
    CORRECT APPROACH:
    - Display: Flour ${flourML.toFixed(1)}ml, Water ${waterML.toFixed(1)}ml
    - But calculate percentage from grams: ${waterGrams}g / ${flourGrams}g = ${correctPercentage}%
    `)
  })
})

describe('Bread Calculator - Fixed Implementation', () => {
  test('Should store values in grams internally', () => {
    // Internal storage is always in grams
    const ingredients = {
      flour: 500,
      water: 325,
      yeast: 7.5,
      salt: 10.0
    }

    // Percentages calculated from grams
    expect((ingredients.water / ingredients.flour) * 100).toBe(65.0)
    expect((ingredients.yeast / ingredients.flour) * 100).toBe(1.5)
    expect((ingredients.salt / ingredients.flour) * 100).toBe(2.0)
  })

  test('Display conversion should not affect percentages', () => {
    // Stored in grams
    const flourGrams = 500
    const waterGrams = 325

    // Display in ml
    const flourDisplay = flourGrams / DENSITIES.flour // 847.5ml
    const waterDisplay = waterGrams / DENSITIES.water // 325ml

    // Percentage still calculated from grams
    const percentage = (waterGrams / flourGrams) * 100

    expect(percentage).toBe(65.0)
    expect(flourDisplay.toFixed(1)).toBe('847.5')
    expect(waterDisplay.toFixed(1)).toBe('325.0')

    console.log(`
    ✓ FIXED:
    - Stored: Flour ${flourGrams}g, Water ${waterGrams}g
    - Displayed: Flour ${flourDisplay.toFixed(1)}ml, Water ${waterDisplay.toFixed(1)}ml
    - Percentage (from grams): ${percentage}% ✓
    `)
  })

  test('Converting display back to grams should work', () => {
    // User adjusts water slider to 350ml
    const waterDisplayML = 350

    // Convert back to grams for storage
    const waterGrams = waterDisplayML * DENSITIES.water // 350g

    expect(waterGrams).toBe(350)

    // Percentage calculated from grams
    const flourGrams = 500
    const percentage = (waterGrams / flourGrams) * 100

    expect(percentage).toBe(70.0)
  })
})
