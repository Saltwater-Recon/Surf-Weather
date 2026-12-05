import { jest } from '@jest/globals'

// Every NOAA download fails
jest.unstable_mockModule('got', () => ({
  default: () => ({ text: () => Promise.reject(new Error('NOAA is down')) }),
}))

let getBuoyData

beforeAll(async () => {
  // buoy.js makes a Supabase client when it loads; this test never reaches it
  process.env.SUPABASE_URL ||= 'http://127.0.0.1:9'
  process.env.SUPABASE_SERVICE_ROLE ||= 'placeholder'
  ;({ default: getBuoyData } = await import('../buoy.js'))
})

describe('getBuoyData', () => {
  test('a failed update is logged instead of crashing the service', async () => {
    jest.spyOn(console, 'log').mockImplementation(() => {})
    const logError = jest.spyOn(console, 'error').mockImplementation(() => {})

    await expect(getBuoyData()).resolves.toBeUndefined()
    expect(logError).toHaveBeenCalledWith(
      'Buoy update failed:',
      expect.objectContaining({ message: 'NOAA is down' })
    )
  })
})
