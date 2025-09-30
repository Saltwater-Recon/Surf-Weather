import got from 'got'
import { appendFileSync } from 'fs'

// spot id: 5842041f4e65fad6a7708b8b
async function getSurflineData(spot, filename) {
  const ratingData = await getRatingData(spot)
  const waveData = await getWaveData(spot)

  // columns
  // timestamp ratingHuman ratingValue min max optimal human power s1height s1period s1impact s1power s1dir s1dirmin (...s2, s3 etc)
  const rows = ratingData.map((row, i) =>
    [...row, ...waveData[i].slice(1)].join(',')
  )

  const content = rows.join('\n')
  appendFileSync(filename, content + '\n', (err) => {
    if (err) console.error(err)
  })
}

async function getRatingData(spot) {
  const url = `https://services.surfline.com/kbyg/spots/forecasts/rating?spotId=${spot}&days=5&intervalHours=1`
  const { data } = await got(url).json()

  // cols
  // timestamp ratingHuman ratingValue
  return data.rating.map(({ timestamp, rating }) => [
    timestamp,
    rating.key,
    rating.value,
  ])
}

async function getWaveData(spot) {
  const url = `https://services.surfline.com/kbyg/spots/forecasts/wave?spotId=${spot}&days=5&intervalHours=1`
  const { data } = await got(url).json()

  // columns
  // timestamp min max optimal human power s1height s1period s1impact s1power s1dir s1dirmin

  return data.wave.map(({ timestamp, surf, power, swells }) => [
    timestamp,
    surf.raw.min,
    surf.raw.max,
    surf.optimalScore,
    surf.humanRelation,
    power,
    swells[0].height,
    swells[0].period,
    swells[0].impact,
    swells[0].power,
    swells[0].direction,
    swells[0].directionMin,
    swells[1].height,
    swells[1].period,
    swells[1].impact,
    swells[1].power,
    swells[1].direction,
    swells[1].directionMin,
    swells[2].height,
    swells[2].period,
    swells[2].impact,
    swells[2].power,
    swells[2].direction,
    swells[2].directionMin,
  ])
}

getSurflineData('5842041f4e65fad6a7708b8b', 'data/surfline.csv')
