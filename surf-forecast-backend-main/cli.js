import getStormSurfData from './stormsurf.js'
import getBuoyData from './buoy.js'

function cli([_bin, _file, action, target]) {
  if (!action) return

  if (action === 'pull') {
    switch (target) {
      case 'stormsurf':
        console.log('stormsurf')
        getStormSurfData()
        break

      case 'buoy':
        console.log('buoy')
        getBuoyData()
        break

      default:
        console.log('no valid target')
        break
    }
  }
}

cli(process.argv)
