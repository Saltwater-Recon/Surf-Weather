import 'dotenv/config'

import express from 'express'
import cron from 'node-cron'
import cors from 'cors'

import buoyRouter from './routes/buoy.controller.js'
import forecastRouter from './routes/forecast.controller.js'

import getBuoyData from './buoy.js'
import getStormSurfData from './stormsurf.js'

const app = express()

app.use(express.json())
app.use(cors())

app.get('/', (req, res) => {
  res.send('Hello')
})

app.post('/pull/buoy', (req, res) => {
  console.log('pulling buoy data')
  getBuoyData()
  res.send('pulling buoy data')
})

app.post('/pull/stormsurf', (req, res) => {
  console.log('pulling storm surf data')
  getStormSurfData()
  res.send('pulling storm surf data')
})

app.use('/buoy', buoyRouter)
app.use('/forecast', forecastRouter)

const port = process.env.port || '3000'
app.listen(port, () => {
  console.log(`Surf Forecast listening on port ${port}`)
})

// ok so shit is 30 minutes delayed
// so at xx:40 -> xx:10
//    at xx:10 -> xx-1:40
cron.schedule('20,50 * * * *', getBuoyData)
cron.schedule('0 0 * * *', getStormSurfData)