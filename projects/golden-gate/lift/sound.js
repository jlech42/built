import {clock, duration} from './motion.js'
import {score} from '../../../engine/audio/soundtrack.js'

// One pick, whether the camera is on the main timeline or in the offline film.
// Leave the winch idle as the clearance closes, then let the joint ring.
export function hoist({layer, bed, cue}, start = 0) {
  const draw = start + clock.onScreen(1), lower = start + clock.onScreen(2)
  const seat = start + clock.onScreen(3)
  layer('motor', [
    [start,0],[start+1,.46],[draw-.8,.36],[draw,.1],[draw+1.2,.41],
    [lower-2,.23],[lower,.035],[lower+1,.27],[seat-1,.14],[seat,0]
  ], {side:-.36, close:true, cutoff:2200})
  for (const [from,end,rate] of [[start,draw,.91],[draw,lower,.69],[lower,seat,.53]]) {
    bed('chain', from, end-.25, .21, {side:.21, rate, close:true, cutoff:2400, fade:1.23})
  }
  cue('ratchet', start+.64, .36, {side:.27, rate:.76, close:true})
  cue('links', start+7.41, .31, {side:-.38, rate:.86, close:true})
  cue('strain', draw+.18, .26, {side:.27, rate:.93, close:true})
  cue('fog', start+15.6, .15, {side:.56, rate:1.05})
  bed('line', start+17.4, lower+.28, .27, {side:.3, close:true})
  cue('links', lower-.35, .34, {side:.1, rate:1.1, close:true})
  cue('tackle', seat-3.9, .21, {side:-.45, rate:.73, close:true})
  cue('land', seat, .96, {side:.04, close:true})
}

export const study = score(mix => {
  const {layer, bed} = mix
  bed('breakers', -.5, duration, .14)
  layer('air', [[0,.32],[13,.47],[24,.37],[35,.19],[duration,0]], {cutoff:430, side:-.16})
  bed('air', -.5, duration, .124, {cutoff:1050, band:2, offset:1.83, side:.53})
  hoist(mix)
})
