import 'dotenv/config'

import { calculateCleanChop } from './routes/buoy.js'

function feetToMeters(x) {
  return x / 3.28084
}

const windDirection = 140
const meanWaveDirection = 141
const wind_speed = 6.2
const period = 8

const cleanchop = calculateCleanChop(
  windDirection,
  meanWaveDirection,
  wind_speed
)

console.log(cleanchop)
