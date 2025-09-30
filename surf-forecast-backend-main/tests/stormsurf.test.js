import { createTimestamp } from '../stormsurf.js'

describe('createTimestamp', () => {
  test('it creates a timestamp for a date in this year', () => {
    const htmlTimestamp = '18Z Sun 31DEC'
    const timestamp = createTimestamp(htmlTimestamp)

    const jsTimestamp = new Date(timestamp)

    const today = new Date()
    const currentYear = today.getFullYear()

    expect(jsTimestamp.getFullYear()).toEqual(currentYear)
  })

  test('it creates a timestamp for a date in the new year', () => {
    const htmlTimestamp = '00Z Mon 01JAN'
    const timestamp = createTimestamp(htmlTimestamp)

    const jsTimestamp = new Date(timestamp)

    const today = new Date()
    const currentYear = today.getFullYear()

    expect(jsTimestamp.getFullYear()).toEqual(currentYear + 1)
  })
})
