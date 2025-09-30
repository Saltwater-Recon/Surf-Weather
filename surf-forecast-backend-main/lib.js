import { DateTime } from 'luxon'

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

export function convertDirection(direction) {
  return CARDINAL_TO_DEGREE[direction]
}

export function msToMPH(speed) {
  return Math.round(speed * 2.23694 * 100) / 100
}

export function ktsToMs(speed) {
  return speed * 0.514444
}

export function metersToFeet(x) {
  return Math.round(x * 3.28084 * 100) / 100
}

export function localizeTimestamp(isoTimestamp, zone = 'America/Chicago') {
  return DateTime.fromISO(isoTimestamp).setZone(zone).toISO()
}
