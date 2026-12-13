import {score, soundtrack} from '../../../engine/audio/soundtrack.js'
import {onScreen as at, duration, liftStart, liftEnd} from '../construction/timeline.js'
import {gathering, approach, fracture, replaced, clear} from '../construction/ceremony.js'
import {hoist} from '../lift/sound.js'

export const bridge = score(({layer, bed, cue}) => {
  const lift = at(liftStart), deck = at(41.55), pick = at(46.458), joint = at(46.568)
  const ceremony = at(gathering), broken = at(fracture), walkers = at(clear), cars = at(52.87)

  // The surf recedes below the traveler. Leave just the strait under the
  // two accounts of lives lost, with no machinery or literal accident effects.
  layer('breakers', [
    [0,.51],[at(7.42),.44],[at(9.96),.73],[at(14.22),.37],[at(18.11),.59],
    [at(24.22),.31],[lift,.14],[at(liftEnd),.12],[at(31.04),.4],[at(33),.17],
    [deck,.29],[at(45.65),.36],[pick,.48],[joint,.15],[at(49.52),.31],
    [ceremony,.16],[cars,.26],[duration-1.8,.37],[duration,0]
  ])
  layer('air', [
    [0,.23],[at(9.96),.48],[at(15.05),.33],[at(21.74),.17],
    [lift,.32],[lift+13,.47],[lift+24,.37],[lift+35,.19],[at(32.84),.48],
    [at(36.44),.23],[at(40.68),.36],[deck,.29],[joint,.22],
    [at(49.52),.35],[ceremony,.16],[cars,.28],[duration,0]
  ], {cutoff:430, side:-.12})
  bed('air', lift-8, deck+5, .124, {cutoff:1050, band:2, offset:1.83, side:.53, fade:4})
  bed('wash', -.6, at(7.42), .24, {side:.27, cutoff:3900})
  cue('fog', 1.25, .34, {side:-.38})
  cue('gulls', 3.85, .21, {side:.53})
  for (const [month, rate, side] of [[7.15,.86,.34],[17.71,1.16,-.45],[30.06,.94,.38],[39.6,.87,-.6],[47.42,1.06,.56]]) {
    cue('fog', at(month), .19, {side, rate, cutoff:1550})
  }

  // Trestle, storm damage, then the pumps inside the south enclosure.
  for (const month of [2.58,3.87,5.31,6.54,8.58,14.41,18.65,20.27]) {
    cue('pile', at(month), .32, {side:.3, rate:.94, cutoff:2450})
  }
  cue('gulls', at(18.67), .12, {side:-.48, rate:.91})
  cue('gulls', at(31.13), .15, {side:.52, rate:1.13})
  cue('hull', at(7.42), .4, {side:-.12, rate:1.29})
  bed('wash', at(7.42)-.42, at(14.22), .33, {offset:5, rate:.85, side:.27, cutoff:5200})
  bed('engine', at(18.11), at(21.74), .16, {side:-.45, cutoff:930})
  bed('motor', at(21.74)-.34, at(22.84), .41, {side:-.31, rate:.78})
  bed('wash', at(21.74), at(22.84)+.38, .4, {offset:3.5, rate:1.21, side:.36})
  cue('valve', at(22.84)-.54, .22, {side:-.21, rate:.87})

  // Separate crews, with a change of depth as the camera approaches the steel.
  for (const [month, side, length] of [
    [10.34,-.5,1.28],[11.04,.34,.62],[15.51,.26,1.4],[16.42,-.54,.82],
    [24.92,.37,1.41],[26.38,-.32,1.66],[26.97,-.29,.67],[27.64,.51,1.61],[29.03,-.25,.69],
    [41.89,.27,1.2],[43.19,-.42,1.52],[43.71,.25,.68],[44.49,-.31,1.12],[45.03,.45,1.31],
    [46.85,.31,1.15],[47.9,-.36,1.62]
  ]) {
    cue('riveter', at(month), .33, {side, length, rate:1+side*.27, cutoff:3100-side*1800})
  }
  bed('mallets', at(24.22), lift, .21, {side:.32, cutoff:3000})
  bed('yard', deck, at(45.65), .22, {side:-.32, cutoff:1900})
  bed('mallets', at(46.57)+1, at(48.58), .19, {offset:4, side:.4, rate:.93, cutoff:2700})
  for (const [i,month] of [15.24,24.64,25.81,28.26,42.68,43.56,44.73,47.12].entries()) {
    cue(i%3 === 1 ? 'links' : 'iron', at(month), .38, {side:i%2 ? -.25 : .4, rate:.77+.11*(i%4), cutoff:3300})
  }

  hoist({layer, bed, cue}, lift)

  // Footfalls on the catwalk, the passing shuttle and the hydraulic press.
  bed('wire', at(31.04), at(32.84), .19, {side:.4, rate:.68})
  bed('steps', at(32.84), at(33), .21, {rate:.83, cutoff:2600, close:true})
  cue('hull', at(32.84)+.25, .14, {side:-.4, rate:1.27, close:true})
  const wheel = at(36.44), press = at(41.264)
  layer('wire', [
    [at(33),0],[at(33)+1,.24],[wheel-1,.17],[wheel+2.5,.57],
    [at(36.86),.21],[at(38.58),.14],[at(39.42),.22],[at(40.68),0]
  ], {side:.25, rate:1.07, close:true})
  bed('chain', wheel, at(36.86), .29, {rate:1.06, side:.62, to:-.58, close:true})
  cue('ratchet', wheel+2.4, .3, {side:-.18, rate:1.17, close:true})
  bed('motor', at(40.68), deck, .28, {side:-.46, rate:1.34})
  bed('clamp', press-.1, at(41.298)+.18, .59, {side:.27, close:true, fade:.27})
  cue('valve', at(41.298)-.39, .26, {side:.28, close:true})

  // Hold back the crew until the final beam has landed. The paver starts
  // again only when the story returns to the deck.
  bed('motor', at(46.34), joint, .38, {rate:.92, side:-.29, close:true})
  bed('chain', pick, joint-.28, .19, {side:.21, rate:.84, close:true, cutoff:2400, fade:1.23})
  cue('links', pick, .47, {side:.26, rate:.8, close:true})
  cue('strain', joint-2.8, .2, {side:.18, rate:1.1, close:true})
  cue('land', joint, .97, {rate:.86, close:true})
  bed('engine', at(48.58), at(49.52), .29, {side:.32, cutoff:1700})
  bed('engine', at(50.48), at(51.58), .45, {side:.58, to:-.49, rate:1.18, close:true})
  bed('clamp', at(50.48), at(50.516), .27, {rate:.82, side:-.14, close:true})

  // The pneumatic hammer stops when the gold breaks. A few small
  // fragments land before the steel replacement and the public opening.
  layer('crowd', [
    [ceremony-.4,0],[ceremony+.8,.4],[at(approach),.23],[broken,.12],
    [broken+.6,.41],[at(replaced),.32],[walkers,.52],[cars,.49],[cars+1,0]
  ])
  bed('riveter', at(52.218), broken, .56, {close:true, side:.13, fade:.12})
  cue('iron', broken, .79, {rate:1.21, close:true})
  cue('scatter', broken+.084, .32, {side:-.12, cutoff:6000, close:true})
  cue('riveter', at(replaced)+.16, .29, {length:.68, side:.15, cutoff:3600})
  bed('steps', walkers-.2, cars+.15, .44, {side:-.2, to:.35})
  bed('applause', walkers, cars+.6, .26, {side:.38, rate:.96})
  bed('passing', cars, duration, .47, {side:-.38, to:.49, fade:1.42})
  bed('engine', cars+.83, duration-1, .28, {side:.54, to:-.53, rate:1.26})
  cue('whistle', cars+.12, .28, {rate:1.1, side:.37})
  cue('fog', cars+2.35, .39, {rate:.95, side:-.54})
})

export const sound = soundtrack(bridge)
