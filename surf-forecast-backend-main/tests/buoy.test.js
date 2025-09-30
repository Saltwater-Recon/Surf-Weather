import {
  calculateCleanChop,
  calculateWindWaveOffset,
  calculateHeightFactor,
} from '../routes/buoy.controller.js'

describe('calculateCleanChop', () => {
  test('it is clean when offset is 180deg', () => {
    const data = {
      wind_direction: 0,
      mean_wave_direction: 180,
      wind_speed: 0,
    }
    const result = calculateCleanChop(data)
    expect(result).toEqual('clean')
  })

  test('it is choppy when offset is < 90deg and wind speed is > 4.5m/s', () => {
    const data = {
      wind_direction: 0,
      mean_wave_direction: 45,
      wind_speed: 5,
    }
    const result = calculateCleanChop(data)
    expect(result).toEqual('chop')
  })

  test('it is choppy when wind is East, wave is ESE, and wind speed is 20mph', () => {
    const data = {
      wind_direction: 90,
      mean_wave_direction: 112.5,
      wind_speed: 20 * 0.44704, // convert to m/s
    }
    const result = calculateCleanChop(data)
    expect(result).toEqual('chop')
  })
})

describe('calculateWindWaveOffset', () => {
  test('it always returns a positive number', () => {
    expect(calculateWindWaveOffset(10, 100)).toBeGreaterThanOrEqual(0)
    expect(calculateWindWaveOffset(0, 0)).toBeGreaterThanOrEqual(0)
    expect(calculateWindWaveOffset(100, 10)).toBeGreaterThanOrEqual(0)
  })

  test('it returns the difference between the numbers', () => {
    expect(calculateWindWaveOffset(10, 20)).toBe(10)
  })
})

describe('calculateHeightFactor', () => {
  test('it matches my spread of numbers', () => {
    const data = [
      [0.5, 0.5],
      [0.9, 0.5],
      [1.5, 0.53],
      [2.1, 0.55],
      [3.0, 0.58],
      [4, 0.61],
    ]

    const tolerance = 0.05

    data.forEach(([val, result]) =>
      expect(calculateHeightFactor(val)).toBeWithin(
        result - tolerance,
        result + tolerance
      )
    )
  })

  describe('calculateBaseHeight', () => {
    test('it works', () => {
      // TODO:
    })
  })
})
