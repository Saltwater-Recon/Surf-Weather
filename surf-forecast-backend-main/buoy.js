import got from 'got'
import { createClient } from '@supabase/supabase-js'
import { DateTime } from 'luxon'

import waveAlgo, { calculateCleanChop } from './algorithm.js'

import 'dotenv/config'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE,
  {
    auth: {
      persistSession: false,
    },
  }
)

function createTimestamp(year, month, day, hour, minute) {
  return DateTime.fromObject(
    { year, month, day, hour, minute },
    { zone: 'UTC' }
  ).toISO()
}

function formatMissingData(row) {
  return row.map((datum) => (datum === 'MM' || datum === `N/A` ? null : datum))
}

/**
 *
 * @param {*} rowObj
 * @returns promise that resolves to a rowObj
 */
export async function asyncFormatMissingData(table, rowObj) {
  return Promise.all(
    Object.entries(rowObj).map(async ([key, value]) => {
      if (!value || value === 'MM' || value === `N/A`) {
        // fetch it
        const { data, error } = await supabase
          .from(table)
          .select(key)
          .order('timestamp', { ascending: false })
          .limit(1)
        if (!error) return [key, data[0][key]]
      }

      return [key, value]
    })
  ).then(
    // convert back to obj
    (entries) => Object.fromEntries(entries)
  )
}

const CARDINAL_TO_DEGREE = {
  N: 0,
  NNE: 22.5,
  NE: 45,
  ENE: 67.5,
  E: 90,
  ESE: 112.5,
  SE: 135,
  SSE: 157.5,
  S: 180,
  SSW: 202.5,
  SW: 225,
  WSW: 247.5,
  W: 270,
  WNW: 292.5,
  NW: 315,
  NNW: 337.5,
}

function convertDirection(direction) {
  return CARDINAL_TO_DEGREE[direction]
}

/**
 * Picks buoy 42035 (Galveston, TX) out of one of NOAA's hourly .spec files and
 * turns each of its lines into a surf_conditions row. Returns null when the
 * buoy isn't in the file.
 */
export function parseWaveSummary(specText) {
  const array = specText.match(/^42035\s.*$/gm) // buoy 42035 - Galveston, TX
  if (!array) return null

  // column headers
  // STN, YY, MM, DD, hh, mm, WVHT, SwH, SwP, WWH, WWP, SwD, WWD, STEEPNESS, APD, MWD

  // map string into array, dumping STN
  return array
    .map((row) => row.split(/ +/).slice(1))
    .map(
      ([
        year,
        month,
        day,
        hour,
        minute,
        wave_height,
        swell_height,
        swell_period,
        wind_wave_height,
        wind_wave_period,
        swell_direction,
        wind_wave_direction,
        steepness,
        avg_wave_period,
        mean_wave_direction,
      ]) => ({
        timestamp: createTimestamp(year, month, day, hour, minute),
        wave_height,
        swell_height,
        swell_period,
        wind_wave_height,
        wind_wave_period,
        swell_direction: convertDirection(swell_direction),
        wind_wave_direction: convertDirection(wind_wave_direction),
        steepness,
        avg_wave_period,
        mean_wave_direction,
      })
    )
}

async function getDetailedWaveSummary() {
  const now = DateTime.now().toUTC().minus({ minutes: 30 }) // subtract delay
  const currentHour = now.hour.toString().padStart(2, '0')
  console.log(`Fetching NOAA buoy 42035 data at ${currentHour}:00 UTC`)

  const url = `https://www.ndbc.noaa.gov/data/hourly2/hour_${currentHour}.spec`
  const data = await got(url).text()
  const parsed = parseWaveSummary(data)

  // if we dont find it, say so and move on
  if (!parsed) {
    console.log(`No buoy 42035 lines in ${url}`)
    return
  }

  // get wind_direction and wind_speed from buoy_conditions
  const {
    data: [{ wind_direction, wind_speed, air_temp, water_temp }],
  } = await supabase
    .from('buoy_conditions')
    .select()
    .order('timestamp', { ascending: false })
    .limit(1)

  const rows = (
    await Promise.all(
      parsed.map((row) => asyncFormatMissingData('surf_conditions', row))
    )
  ).map((row) => ({
    ...row,
    wind_direction,
    wind_speed,
    water_temp,
    air_temp,
    wave_height_algorithm: waveAlgo({
      ...row,
      wind_direction,
      wind_speed,
    }),
    clean_chop: calculateCleanChop({ ...row, wind_direction, wind_speed }),
  }))

  console.log('buoy wave summary', rows)

  const { error } = await supabase.from('surf_conditions').upsert(rows)

  if (error) console.error(error)
  else console.log('All done!')
}

async function getConditions() {
  const now = DateTime.now().toUTC().minus({ minutes: 30 }) // delayed
  const currentHour = now.hour.toString().padStart(2, '0')
  console.log(`Fetching weather data at ${currentHour}:00`)

  const url = `https://www.ndbc.noaa.gov/data/hourly2/hour_${currentHour}.txt`
  const data = await got(url).text()
  const regexp = /(gnjt2.*)/gim
  const array = data.match(regexp) //[...data.match(regexp)]

  // if we dont find it, move on
  if (!array) return

  // #STN  YY   MM DD hh mm WDIR WSPD GST  WVHT   DPD   APD MWD   PRES  ATMP  WTMP  DEWP  VIS PTDY  TIDE
  const rows = await Promise.all(
    array
      .map((row) => row.split(/ +/).slice(1)) // remove STN
      .map(
        ([
          year,
          month,
          day,
          hour,
          minute,
          wind_direction,
          wind_speed,
          _gust,
          wave_height,
          dominant_period,
          average_period,
          mean_wave_direction,
          _pres,
          air_temp,
          water_temp,
        ]) => ({
          timestamp: createTimestamp(year, month, day, hour, minute),
          wind_direction,
          wind_speed,
          air_temp,
          water_temp,
        })
      )
      .map((row) => asyncFormatMissingData('buoy_conditions', row))
  )

  console.log('conditions:', rows)

  const { error } = await supabase.from('buoy_conditions').upsert(rows)

  if (error) console.error(error)
  else console.log('All done!')
}

/**
 * Gets current wave and condition data from Station 42035. Upserts into database, replacing existing records
 */
export default async function () {
  // Callers (node-cron, /pull/buoy, cli.js) don't await this, so an error
  // here would be an unhandled rejection that stops the whole service.
  try {
    await getConditions()
    await getDetailedWaveSummary()
  } catch (error) {
    console.error('Buoy update failed:', error)
  }
}
