# Surf Forecasting

## Factors of Surf Conditions

**Refraction**: bending of a wave as it propagates over different depths
concave/focusing or convex/defocusing

**Diffraction:** change in the intensity and direction of the waves after passing by an obstacle like a big rock, small islet, or landmark

**Wave height:** significant wave height reveals the average wave height - from trough to crest - of the highest one-third (1/3) of all waves during a 20-minute period

**Wave period:** Groundswells associated with long wave periods, typically 10-to-20 seconds, are known for bringing better and more powerful waves for surfing

wind swells with periods of less than 10 seconds will deliver poor-quality surf conditions.

Long-period swells harness energy, travel faster, and easily cope with local winds and currents, resulting in larger beach waves

**Swell direction:** a coastline facing west will get bigger waves if the swell comes from W instead of NNW

**Depth of the beach:**
On a gently sloping beach, waves will arrive mushy and crumbling, breaking in water deeper than a depth of 1.3 multiplied by the wave height - A 10-foot wave should break in 13-foot of water,
A steep slope or reef will form hollow, pitching waves in shallower waters

**Wind speed and direction**
onshore winds will decrease the quality of the waves, while a gentle and steady offshore wind will hold the face of the wave for a little longer before breaking

## Glossary of Terms

**WVHT**: Significant Wave Height is the average height (meters) of the highest one-third of the waves during a 20 minute sampling period.
**SwH**: Swell height is the vertical distance (meters) between any swell crest and the succeeding swell wave trough.
**SwP**: Swell Period is the time (usually measured in seconds) that it takes successive swell wave crests or troughs pass a fixed point.
**WWH**: Wind Wave Height is the vertical distance (meters) between any wind wave crest and the succeeding wind wave trough (independent of swell waves).
**WWP**: Wind Wave Period is the time (in seconds) that it takes successive wind wave crests or troughs to pass a fixed point.
**SwD**: The direction from which the swell waves at the swell wave period (SWPD) are coming. The units are degrees from true North, increasing clockwise, with North as 0 (zero) degrees and East as 90 degrees.
**WWD**: The direction from which the wind waves at the wind wave period (WWPD) are coming. The units are degrees from true North, increasing clockwise, with North as 0 (zero) degrees and East as 90 degrees.
**STEEPNESS**: Wave steepness is the ratio of wave height to wave length and is an indicator of wave stability. When wave steepness exceeds a 1/7 ratio; the wave becomes unstable and begins to break.
**APD**: Average Wave Period is the average period (seconds) of the highest one-third of the wave observed during a 20 minute sampling period.
**MWD**: The direction from which the waves at the dominant period (DPD) are coming. The units are degrees from true North, increasing clockwise, with North as 0 (zero) degrees and East as 90 degrees. See the Wave Measurements section.

## Resources

- [National Buoy Center](https://www.ndbc.noaa.gov/)
  - [Station 42035 (Galveston)](https://www.ndbc.noaa.gov/station_page.php?station=42035)
    - [Historic Data](https://www.ndbc.noaa.gov/station_history.php?station=42035)
  - [Station 42020 (Corpus Christi)](https://www.ndbc.noaa.gov/station_page.php?station=42020)
  - [Glossary of Terms for Detailed Wave Information](https://www.ndbc.noaa.gov/waveobs.shtml)
  - [Measurement Descriptions and Units](https://www.ndbc.noaa.gov/faq/measdes.shtml)
  - [How are spectral wave data derived from buoy motion measurements?](https://www.ndbc.noaa.gov/faq/wave.shtml)
  - [Hourly data](https://www.ndbc.noaa.gov/data/hourly2/)
- [Stormsurf Forecast Graph - Galveston](http://www.stormsurfing.com/cgi/display2.cgi?a=t20;b=galveston_1&_gl=1*1gogym8*_ga*MTgzOTgwMjQ4My4xNjg5OTY3NjM0*_ga_9P9125K0M4*MTY4OTk3MjA4MS4yLjAuMTY4OTk3MjA4MS4wLjAuMA)
- [Stormsurf Forecast Graph alt - Galveston](http://www.stormsurfing.com/cgi/display2.cgi?a=t20;b=galveston&_gl=1*swdep7*_ga*MTgzOTgwMjQ4My4xNjg5OTY3NjM0*_ga_9P9125K0M4*MTY4OTk3MjA4MS4yLjEuMTY4OTk3Mjc3MS4wLjAuMA)
- [Stormsurf Forecast Graph chart - Galveston](http://www.stormsurfing.com/cgi/display2.cgi?a=t19;b=galveston_srf)
- [Stormsurf: Create Your Own Surf Forecast](http://www.stormsurf.com/page2/papers/papers.shtml)
- [Buoy Forecast - Frequently Asked Questions (FAQs)](http://www.stormsurf.com/4cast/mht/faqs.html)
- [WaveWatch III](https://github.com/NOAA-EMC/WW3)
  - [Graphic](https://polar.ncep.noaa.gov/waves/viewer.shtml?-gfswave-latest-hs-gmex-)
- [How to read a surf report](https://www.surfertoday.com/surfing/how-to-read-a-surf-report)

## TODOs

- [ ] cron job
  - [ ] hourly pull from noaa data
  - [ ] daily from stormsurf
- [ ] tides?
- [ ] range of wave heights
  - [ ]  For ex: if wave height calc produced a 3ft inshore wave, and if that wave is predominantly wind wave vs. swell then range would be 2-3ft, lower end of range during low tide and upper end during high tide.  After about 1.5m of swell height, the range shifts higher vs. lower.  For example if you have 3.5 feet inshore with swells driving height, then your inshore range goes from 3.0-4.0 feet.  Higher end during high tide.  We can have half-foot heights.  If you had a calc of 4.25 feet inshore, then range should be 3.75-4.75 feet.  This probably needs more thought...
- [ ]  graphical interface
  - [ ] a combo bar/line graph, x-axis = day/hour with y-axis showing wave height
  - [ ] translucent surfer dude to help users better understand wave height as it would correlate to the body
  - [ ] long board vs. short board scale
    - [ ] Generally <3feet is long board primarily.  3-5 feet is both, and >5 feet generally short board only.
- [ ] Gnarly scale would consist of clean vs. chop and wave height
  - [ ] If clean surf but small, maybe 3/5 on gnarly scale. If big surf but choppy same effect 3/5.  To get 5/5 you need 4-6 feet surf and clean clean!  Most days the Galveston/surfside surf will be 1-2 gnarlies on the scale