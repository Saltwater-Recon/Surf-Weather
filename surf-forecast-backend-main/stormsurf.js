import got from 'got'
import jsdom from 'jsdom'
const { JSDOM } = jsdom
import { DateTime } from 'luxon'

import waveAlgo, { calculateCleanChop } from './algorithm.js'
import { convertDirection, ktsToMs } from './lib.js'
import supabase from './supabase.js'

const MONTH_MAP = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
}

/**
 * Returns standardized ISO string from StormSurf timestamp string
 * @param {string} timestamp ex: 06Z Thu 24AUG
 * @returns ISO string
 */
export function createTimestamp(timestamp) {
  const re = /(\d{2})Z \w+ (\d+)(\w+)/
  const [_, hour, day, month] = timestamp.match(re)

  const today = DateTime.now().setZone('America/Chicago')
  const currentMonth = today.get('month')
  const currentYear = today.get('year')

  // handle year wrap-around
  let year = currentYear
  if (currentMonth === 12 && month === 'JAN') year++
  if (currentMonth === 1 && month === 'DEC') year--

  const dt = DateTime.fromObject(
    {
      hour,
      day,
      month: MONTH_MAP[month],
      year,
    },
    {
      zone: 'America/Chicago',
    }
  )

  return dt.toISO()
}

function feetToMeters(x) {
  return x * 0.3048
}

/**
 *
 * @param {String} wind ex: SSW 4
 * @returns [direction (deg), magnitude (kts)]
 */
function parseWind(wind) {
  const [direction, magnitude] = wind.match(/(\w+)/g)
  return [convertDirection(direction), magnitude]
}

/**
 *
 * @param {String} str ex: 2.0 ft @ 3  secs
 * @returns [height (m), period (s)]
 */
function parseSignificantWaveHeight(str) {
  const [_, height, period] = str.match(/([\d.]+).*(\d+)/)
  return [feetToMeters(height), period]
}

export default async function getStormSurfData(filename) {
  console.log('Fetching Storm Surf Data')

  const url =
    'http://www.stormsurfing.com/cgi/display2.cgi?a=t20;b=galveston&_gl=1*swdep7*_ga*MTgzOTgwMjQ4My4xNjg5OTY3NjM0*_ga_9P9125K0M4*MTY4OTk3MjA4MS4yLjEuMTY4OTk3Mjc3MS4wLjAuMA'
  const { body } = await got(url)

  const {
    window: { document },
  } = new JSDOM(body)

  const table = document.querySelector('table b').closest('table') // find the title so we can get the parent

  const rows = table.querySelectorAll('tr')

  // column headers
  // Time(UTC)/Date, Surf Size (ft), Swell Hght (ft), Swll Per (secs), Swl Dir (deg), Wind (kts), Signif Wave Hgt

  const data = Array.from(rows.values()).map((row) =>
    Array.from(row.querySelectorAll('td').values())
      .map((cell) => cell.textContent.trim())
      .filter((txt) => !!txt)
  )

  data.shift() // don't need the first one its just the title
  data.shift() // don't need the second it's just column headers

  const formattedData = data.map(
    ([
      timestamp,
      surf_size,
      swell_height,
      swell_period,
      swell_direction,
      wind,
      significantWaveHeight,
    ]) => {
      const [wind_direction, wind_speed] = parseWind(wind)
      const [significant_wave_height, significant_wave_period] =
        parseSignificantWaveHeight(significantWaveHeight)
      return {
        timestamp: createTimestamp(timestamp),
        // surf_size: waveAlgo({
        //   wind_direction,
        //   swell_height: feetToMeters(swell_height),
        //   swell_period,
        //   wind_wave_period: significant_wave_period,
        //   avg_wave_period: significant_wave_period,
        //   mean_wave_direction: swell_direction,
        //   wind_speed: ktsToMs(wind_speed),
        //   wind_wave_height: significant_wave_height,
        // }),
        surf_size: feetToMeters(surf_size),
        swell_height: feetToMeters(swell_height),
        swell_period,
        swell_direction: swell_direction.split(' ')[0], // sometimes swell_dir has a random '*'
        wind_direction,
        wind_speed,
        significant_wave_height,
        significant_wave_period,
        clean_chop: calculateCleanChop({
          wind_direction,
          wind_speed,
          wave_period: swell_period,
        }),
      }
    }
  )

  console.log(formattedData)

  const { error } = await supabase.from('stormsurf').upsert(formattedData)

  if (error) console.error(error)

  console.log('All done!')
}
