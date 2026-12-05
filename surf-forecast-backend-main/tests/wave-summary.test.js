// Lines copied from NOAA's hourly2/hour_17.spec on Dec 5, 2026
const HEADER = `#STN    YY   MM DD hh mm WVHT  SwH  SwP  WWH  WWP SwD WWD  STEEPNESS  APD MWD
#txt    yr   mo dy hr mn    m    m  sec    m  sec  -  degT     -      sec degT`
const OTHER_BUOYS = `41004   2026 12 05 17 40  0.9  0.8  5.9  0.5  4.2  SE SSE      STEEP  4.7 128
42001   2026 12 05 17 40  0.8  0.8  5.9  0.3  3.6   E ESE      STEEP  5.0  80`
const GALVESTON = `42035   2026 12 05 17 40  0.7  0.5  6.2  0.6  5.6 SSE SSE        N/A  4.4 157
42035   2026 12 05 17 10  0.7  0.5  6.2  0.5  5.3 SSE  SE        N/A  4.4 168`

let parseWaveSummary

beforeAll(async () => {
  // buoy.js makes a Supabase client when it loads; these tests never use it
  process.env.SUPABASE_URL ||= 'http://127.0.0.1:9'
  process.env.SUPABASE_SERVICE_ROLE ||= 'placeholder'
  ;({ parseWaveSummary } = await import('../buoy.js'))
})

describe('parseWaveSummary', () => {
  test('it reads only buoy 42035 (Galveston)', () => {
    const rows = parseWaveSummary(
      [HEADER, OTHER_BUOYS, GALVESTON].join('\n')
    )

    expect(rows).toHaveLength(2)
    expect(rows[0]).toMatchObject({
      timestamp: '2026-12-05T17:40:00.000Z',
      wave_height: '0.7',
      swell_period: '6.2',
      wind_wave_height: '0.6',
      wind_wave_period: '5.6',
      swell_direction: 157.5,
      wind_wave_direction: 157.5,
      avg_wave_period: '4.4',
      mean_wave_direction: '157',
    })
    expect(rows[1]).toMatchObject({
      timestamp: '2026-12-05T17:10:00.000Z',
      wind_wave_direction: 135,
    })
  })

  test('it keeps swell height exactly as NOAA reports it', () => {
    const [row] = parseWaveSummary([HEADER, GALVESTON].join('\n'))

    expect(row.swell_height).toBe('0.5')
  })

  test('it returns null when 42035 is not in the file', () => {
    expect(parseWaveSummary([HEADER, OTHER_BUOYS].join('\n'))).toBeNull()
  })

  test('it only matches 42035 as the station ID at the start of a line', () => {
    // made-up station whose ID contains 42035
    const lookalike =
      'X42035  2026 12 05 17 40  0.9  0.8  5.9  0.5  4.2  SE SSE      STEEP  4.7 128'

    expect(parseWaveSummary([HEADER, lookalike].join('\n'))).toBeNull()
    expect(
      parseWaveSummary([HEADER, lookalike, GALVESTON].join('\n'))
    ).toHaveLength(2)
  })
})
