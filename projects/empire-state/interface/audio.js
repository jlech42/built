import {score, soundtrack} from '../../../engine/audio/soundtrack.js'
import {day, clock, opening} from '../construction/timeline.js'
import {bearing} from '../construction/rigging.js'

const at = code => clock.onScreen(day(code))

export const tower = score(({layer, bed, cue}) => {
  const rail = at(609), splice = clock.onScreen(day(726)+.84)
  const relay = at(806), flag = at(919), eagle = at(1027), flight = at(1216)
  const street = at(305), lights = clock.onScreen(opening)

  // Street noise falls away on the bare steel. Return to sidewalk level
  // twice, for the carving over the doors and the finished entrance.
  layer('traffic', [
    [0,.56],[at(326),.43],[at(401),.15],[at(407),.41],[at(521),.36],
    [rail,.18],[at(625),.41],[at(724),.09],[at(806),.13],[at(827),.06],
    [flag,.03],[at(1016),.35],[eagle,.29],[at(1028),.35],[at(1111),.04],
    [street-1,.04],[street,.44],[lights-2.5,.32],[lights,.18],[clock.duration,0]
  ], {side:-.23, cutoff:2200})
  layer('air', [
    [0,.19],[at(401),.08],[rail,.14],[at(708),.24],[at(726),.33],
    [splice,.19],[relay,.21],[at(827),.41],[flag,.47],[at(1016),.13],
    [at(1111),.38],[flight,.32],[at(113),.49],[street,.13],[lights,.27],[clock.duration,0]
  ], {side:.3, cutoff:475})
  bed('air', at(724), at(1016), .11, {side:-.46, cutoff:1040, band:2.4, offset:1.3, fade:3})
  bed('air', at(1111), street, .14, {side:-.57, cutoff:1270, band:2.2, offset:3.3, fade:2})

  // The derrick returns to the very same pit for the basement column.
  const grillage = clock.onScreen(bearing.bed), column = clock.onScreen(bearing.col)
  bed('pit', -.4, at(401), .47, {side:.41, offset:1.93, cutoff:4800})
  bed('drill', .8, at(326)-.32, .33, {side:-.5, cutoff:2350})
  bed('drill', at(326)+.72, at(401)-.19, .4, {side:.15, rate:.86})
  for (const [start, end, rate] of [
    [grillage-2.5,grillage,.91],[column-2.8,column,.82],
    [at(724)+1.47,at(726)+.48,1.08],[at(726)+4.95,splice,.72],
    [relay+.61,relay+7.35,1.19],[eagle,eagle+3.24,.89]
  ]) {
    bed('motor', start, end, .37, {side:-.32, rate, close:true, fade:.35})
    bed('chain', start+.13, end, .22, {side:.26, rate:rate*.82, cutoff:2800, close:true})
  }
  cue('grillage', grillage, .87, {rate:.89, cutoff:3500, close:true})
  cue('ratchet', grillage+1.05, .42, {side:-.43, close:true})
  cue('land', column, .85, {rate:1.09, side:.12, close:true})
  bed('pit', at(407), at(426), .31, {rate:.92, side:.4, cutoff:2400})

  bed('yard', at(407), rail, .35, {side:.41, cutoff:3100})
  bed('mallets', at(416), rail, .24, {side:-.22, offset:5.6, cutoff:2900})
  bed('yard', at(618), at(724), .38, {side:-.36, offset:5.87, rate:.91, cutoff:3200})
  bed('mallets', at(727), relay, .29, {side:.24, offset:4.85, rate:1.09})
  bed('yard', at(827), 121.7, .22, {side:.39, offset:8.4, rate:1.12, cutoff:2100})
  bed('mallets', at(1016), eagle, .21, {side:-.41, offset:2.11, cutoff:2400})
  bed('yard', at(1111), at(1210), .21, {side:.41, rate:.83, cutoff:2800})
  bed('mallets', at(1217), street, .16, {rate:.85, offset:8, side:.4, cutoff:1500})

  // Separated, differently paced crews. Leave a gap around each handoff.
  for (const [date, offset, side, length] of [
    [407,2.3,-.48,1.41],[416,.61,.37,.78],[416,4.9,.46,1.51],
    [426,1.3,-.47,1.24],[426,4.83,-.36,.73],[521,3.28,.6,1.57],
    [618,.8,.47,1.42],[625,1.6,-.41,1.67],[625,5.1,.31,.66],
    [708,2.42,.51,1.31],[724,.13,-.48,.58],[727,1.8,.37,1.4],
    [827,.94,-.36,1.5],[827,5.5,-.23,1.03],
    [1111,2.42,.38,1.52],[1111,5.36,.28,.93]
  ]) {
    cue('riveter', at(date)+offset, .34, {side, length, rate:.97+side*.23, cutoff:3150+side*1450})
  }
  for (const [date, delay, side] of [
    [407,5.5,.37],[426,3.06,-.21],[521,1.31,.43],[521,6.59,.22],
    [618,5.91,-.55],[708,6.12,-.38],[727,4.12,.25],[827,4.12,-.28],
    [1119,.41,-.16],[1119,5.18,.43],[1210,.25,.21]
  ]) {
    cue('iron', at(date)+delay, .46, {side, rate:1.01+side*.46, cutoff:3300})
  }

  // The camera follows the little flatcar, then pulls away from the track.
  bed('rail', rail-.17, at(618)+.24, .57, {side:-.31, to:.36, rate:.88, close:true})
  cue('links', rail+.56, .31, {side:.28, close:true})
  cue('stone', rail+6.75, .27, {side:-.27, cutoff:2900, close:true})
  // The work recedes as Hine's subjects hold still against the sky.
  bed('air', 120.45, flag, .23, {side:-.32,cutoff:760,fade:1.38})
  cue('strain',121.4,.18,{side:.2,rate:.82,cutoff:1950,close:true})
  cue('links',86.19,.21,{side:-.21,rate:.79,cutoff:2400,close:true})
  cue('chisel', at(618)+2.97, .35, {side:-.31, cutoff:3000})
  cue('chisel', at(1016)+1.37, .33, {side:.38, rate:.89, cutoff:2600})

  // July splice, August transfer from floor 25 to 52, and topping out.
  cue('strain', at(726)+1.16, .26, {side:.29, rate:.87, close:true})
  cue('iron', at(726)+4.85, .31, {side:-.21, rate:.79, close:true})
  cue('splice', splice, .95, {side:.04, close:true})
  cue('iron', clock.onScreen(day(726)+.88), .4, {side:.16, rate:1.28, close:true})
  cue('links', relay+.23, .43, {side:.37, close:true})
  cue('platform', relay+8.57, .85, {side:-.18, close:true})
  bed('cloth', flag, at(920)+.43, .38, {side:.28, close:true, offset:.71})

  // Stone on masonry has a much shorter decay than the exposed frame.
  cue('tackle', eagle+3.29, .31, {side:.19, rate:.83, close:true})
  cue('stone', clock.onScreen(day(1027)+.92), .62, {side:.14, close:true})
  bed('propeller', flight-.31, at(1217)+.47, .61, {side:.69, to:-.68, fade:2, cutoff:1700})
  bed('passing', street-.3, lights-2.4, .32, {side:.69, to:-.48, offset:1.43})
  bed('steps', street, lights-2.5, .36, {side:.17, close:true})
  bed('crowd', street-.12, lights+1, .38, {side:.23})
  bed('applause', lights, clock.duration, .29, {cutoff:3200, fade:.91})
})

export const sound = soundtrack(tower)
