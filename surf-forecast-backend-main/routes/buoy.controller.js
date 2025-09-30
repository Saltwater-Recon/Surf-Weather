import express from 'express'
import { createClient } from '@supabase/supabase-js'
import { Parser } from '@json2csv/plainjs'

import { msToMPH, metersToFeet, localizeTimestamp } from '../lib.js'
import calculateConditions, {
  calculateCleanChop,
  calculateWindWaveOffset,
  calculateBaseHeight,
  calculatePeriodMultiplier,
  calculateWaveDirMultiplier,
  calculateDomPerMultiplier,
} from '../algorithm.js'

const router = express.Router()

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE,
  {
    auth: {
      persistSession: false,
    },
  }
)

router.get('/data-check', async (req, res) => {
  const { data, error } = await supabase
    .from('buoy_view')
    .select()
    .order('timestamp', { ascending: false })
    .limit(7 * 24 * 2) // a week twice an hour

  const body = data
    .map((row) => ({
      ...row,
      timestamp: localizeTimestamp(row.timestamp),
      clean_chop: calculateCleanChop(row),
      wave_height_algorithm: calculateConditions(row),
      windDirWaveDirOffset: calculateWindWaveOffset(
        row.wind_direction,
        row.mean_wave_direction
      ),
      baseHeight: calculateBaseHeight(row.wind_wave_height, row.swell_height),
      periodMultiplier: calculatePeriodMultiplier(
        row.swell_period,
        row.wind_wave_period,
        row.avg_wave_period
      ),
      waveDirMultiplier: calculateWaveDirMultiplier(row.mean_wave_direction),
      domPeriodMultiplier: calculateDomPerMultiplier(
        Math.max(row.swell_period, row.wind_wave_period)
      ),
    }))
    .map((row) => {
      return {
        // convert
        ...row,
        wind_speed: msToMPH(row.wind_speed),
        wave_height: metersToFeet(row.wave_height),
        swell_height: metersToFeet(row.swell_height),
        wind_wave_height: metersToFeet(row.wind_wave_height),
        wave_height_algorithm: metersToFeet(row.wave_height_algorithm),
        baseHeight: metersToFeet(row.baseHeight),
        units: 'imperial',
      }
    })

  if (req.query.format === 'csv') {
    const parser = new Parser()
    const csv = parser.parse(body)
    return res.attachment('buoy42035-data-check.csv').send(csv)
  } else {
    return res.json(body)
  }
})

router.get('/latest', async (req, res) => {
  const { data } = await supabase
    .from('surf_conditions')
    .select()
    .order('timestamp', { ascending: false })
    .limit(1)

  const body = data.map((row) => ({
    ...row,
    timestamp: localizeTimestamp(row.timestamp),
  }))

  if (req.query.format === 'csv') {
    const parser = new Parser()
    const csv = parser.parse(body)
    return res.attachment('buoy42035.csv').send(csv)
  } else {
    return res.json(body)
  }
})

router.get('/larry', async (req, res) => {
  const { data } = await supabase
    .from('surf_conditions')
    .select()
    .order('timestamp', { ascending: false })
    .limit(96)

  const body = data
    .map((row) => ({
      ...row,
      timestamp: localizeTimestamp(row.timestamp),
    }))
    .map((row) => {
      return {
        // convert
        ...row,
        wind_speed: msToMPH(row.wind_speed),
        wave_height: metersToFeet(row.wave_height),
        swell_height: metersToFeet(row.swell_height),
        wind_wave_height: metersToFeet(row.wind_wave_height),
        wave_height_algorithm: metersToFeet(row.wave_height_algorithm),
        units: 'imperial',
      }
    })

  if (req.query.format === 'csv') {
    const parser = new Parser()
    const csv = parser.parse(body)
    return res.attachment('buoy42035.csv').send(csv)
  } else {
    return res.json(body)
  }
})

router.get('/conditions', async (req, res) => {
  const { data, error } = await supabase
    .from('buoy_conditions')
    .select()
    .order('timestamp', { ascending: false })
    .limit(1)

  res.json(data)
})

router.get('/detailed-wave-summary', async (req, res) => {
  const { data, error } = await supabase
    .from('buoy_wave_summary')
    .select()
    .order('timestamp', { ascending: false })
    .limit(1)

  res.json(data)
})

export default router
