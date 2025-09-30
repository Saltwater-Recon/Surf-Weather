import { asyncFormatMissingData } from '../buoy.js'

describe('asyncFormatMissingData', () => {
  describe('buoy_wave_summary table', () => {
    test('it works with good data', async () => {
      const rowObj = {
        timestamp: '1/1/1',
        wave_height: '1',
        swell_height: '1',
        swell_period: '1',
        wind_wave_height: '1',
        wind_wave_period: '1',
        swell_direction: '1',
        wind_wave_direction: '1',
        steepness: '1',
        avg_wave_period: '1',
        mean_wave_direction: '1',
      }
      const row = await asyncFormatMissingData('buoy_wave_summary', rowObj)

      expect(row).toEqual(rowObj)
    })

    test.skip('it works with bad data', async () => {
      const rowObj = {
        timestamp: '1/1/1',
        wave_height: 'N/A',
        swell_height: 'N/A',
        swell_period: '1',
        wind_wave_height: '1',
        wind_wave_period: '1',
        swell_direction: '1',
        wind_wave_direction: '1',
        steepness: '1',
        avg_wave_period: '1',
        mean_wave_direction: '1',
      }
      const row = await asyncFormatMissingData('buoy_wave_summary', rowObj)

      // TODO: have to get data from supabase
      // maybe thats silly
      const formattedRowObj = {
        timestamp: '1/1/1',
        wave_height: 0,
        swell_height: 0,
        swell_period: '1',
        wind_wave_height: '1',
        wind_wave_period: '1',
        swell_direction: '1',
        wind_wave_direction: '1',
        steepness: '1',
        avg_wave_period: '1',
        mean_wave_direction: '1',
      }
      expect(row).toEqual(formattedRowObj)
    })
  })
})
