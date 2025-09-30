import { Router } from 'express'
import { DateTime } from 'luxon'

import supabase from '../supabase.js'

const router = Router()

const LIMIT = 4 * 7 // 4 times/day, 7 days/week

router.get('/', async (req, res) => {
  // TODO units
  const { data, error } = await supabase
    .from('stormsurf')
    .select()
    .gt('timestamp', DateTime.now().startOf('day').toISO())
    .order('timestamp', { ascending: true })
    .limit(LIMIT) // TODO add to query
  res.json(data)
})

export default router
