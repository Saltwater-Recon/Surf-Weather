import { msToMPH } from './lib.js'

export default function ({
  wind_direction,
  swell_height,
  swell_period,
  wind_wave_period,
  avg_wave_period,
  mean_wave_direction,
  wind_speed,
  wind_wave_height,
}) {
  const windDirWaveDirOffset = calculateWindWaveOffset(
    wind_direction,
    mean_wave_direction
  )

  const baseHeight = calculateBaseHeight(wind_wave_height, swell_height)

  const periodMulitplier = calculatePeriodMultiplier(
    swell_period,
    wind_wave_period,
    avg_wave_period
  )

  const waveDirMultiplier = calculateWaveDirMultiplier(mean_wave_direction)

  const maxPossibleWaveHeight =
    baseHeight *
    periodMulitplier *
    waveDirMultiplier *
    calculateDomPerMultiplier(Math.max(swell_period, wind_wave_period))

  return (
    maxPossibleWaveHeight *
    calculateWindAdjustment(windDirWaveDirOffset, msToMPH(wind_speed))
  )
}

export function calculateCleanChop({ wind_direction, wind_speed, wave_period }) {
  // if wind_speed for past hour > 20mph ---> chop

  if (wind_direction > 275 || wind_direction < 30) {
    // if wind is north
    return 'clean'
  } else if (wave_period > 7.5 && wind_speed < 5) {
    // if long period low wind
    return 'clean'
  } else return 'chop'
}

export function calculatePeriodMultiplier(
  swellPeriod,
  windWavePeriod,
  avgPeriod
) {
  const domPeriod = Math.max(swellPeriod, windWavePeriod)
  const periodOffset = Math.abs(domPeriod - avgPeriod)
  return Math.min(0.025 * periodOffset + 0.975, 1.15)

  // TODO: old
  // if (periodOffset < 1) return 1
  // if (periodOffset < 3) return 1.05
  // if (periodOffset < 5) return 1.1
  // return 1.15
}

export function calculateWaveDirMultiplier(waveDir) {
  // TODO: smoother numbers (using trig?)
  if (waveDir <= 45) return 0.2
  if (waveDir <= 90) return 0.4
  if (waveDir <= 110) return 0.8
  if (waveDir <= 140) return 1.1
  if (waveDir <= 200) return 1.15
  if (waveDir <= 220) return 1
  if (waveDir < 240) return 0.8
  if (waveDir >= 240 && waveDir < 270) return 0.4
  return 0.2
}

export function calculateDomPerMultiplier(domPeriod) {
  return domPeriod < 4.5
    ? 1
    : domPeriod < 5.5
    ? 1.05
    : domPeriod < 6.5
    ? 1.1
    : domPeriod < 7.5
    ? 1.15
    : domPeriod < 8.5
    ? 1.175
    : domPeriod < 9.5
    ? 1.18
    : domPeriod < 10.5
    ? 1.2
    : domPeriod < 11.5
    ? 1.22
    : 1.4
}

/**
 *
 * @param {*} offset
 * @param {*} speed in mph
 * @returns
 */
export function calculateWindAdjustment(offset, speed) {
  return offset < 90 && speed < 10
    ? 1
    : offset < 90 && speed > 10
    ? 1.1
    : offset <= 150 && speed < 10
    ? 1
    : offset <= 150 && speed > 10
    ? 0.95
    : offset > 150 && speed < 10
    ? 1
    : 0.95
}

export function calculateWindWaveOffset(windDir, waveDir) {
  return Math.abs(windDir - waveDir)
}

export function calculateHeightFactor(height) {
  return 0.03679 * height + 0.46991

  // OLD WAY TODO: remove
  // if (height <= 0.9144) return 0.5
  // if (height <= 1.524) return 0.53
  // if (height <= 2.1336) return 0.55
  // if (height <= 3.048) return 0.58
  // return 0.6
}

export function calculateBaseHeight(windWaveHeight, swellHeight) {
  const height = Math.max(windWaveHeight, swellHeight)
  return height * calculateHeightFactor(height)
}
