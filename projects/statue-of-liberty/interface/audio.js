import {score, soundtrack} from '../../../engine/audio/soundtrack.js'
import {chapters, clock, picks, stage, stoneSeat, unveil, usingDerrick} from '../construction/sequence.js'

const at = (i, u = 0) => clock.onScreen(chapters[i][0]) + chapters[i][1] * u

export const liberty = score(({layer, bed, cue}) => {
  const yard = at(3), gift = at(5), cases = at(6), sea = at(7), island = at(8)
  const block = at(10,stoneSeat), iron = at(11), copper = at(13), canvas = at(17)
  const reveal = at(18,unveil), end = clock.duration

  // Hand forming has an uneven rhythm and a short, woody attack. Return
  // to the sound of the sheet when it goes back onto the frame in New York.
  function taps(start, side, rate, offsets) {
    offsets.forEach((dt, i) => cue('copper', start+dt, [.63,.4,.52,.35,.48][i], {
      side, rate:rate*[1,.96,1.025,1.06,.98][i], close:true, gap:.18
    }))
  }
  layer('air', [
    [0,.12],[at(1),.17],[yard,.11],[cases,.14],[sea+.8,.49],
    [island,.17],[iron,.23],[at(12),.34],[copper,.21],[canvas,.42],[reveal,.24],[end,0]
  ], {cutoff:420, side:-.32})
  bed('shop', -.4, at(1)+2.1, .44)
  taps(1.29,-.24,.81,[0,.47,.86])
  taps(4.16,.21,.94,[0,.38,.73,1.19,1.48])
  taps(at(1)+.26,-.14,1.1,[0,.3,.71])
  bed('crowd', at(1)-.37, yard+.18, .41, {offset:1.4})
  bed('steps', at(1)+1.9, at(2)+1.34, .24, {side:.48, to:-.42, rate:.87})
  bed('steps', at(2)+2, yard, .2, {side:-.35, rate:1.08, offset:2.21})
  bed('shop', yard-.26, gift, .49, {offset:7.3})
  cue('forge', yard+.31, .46, {side:-.37, cutoff:4600})
  cue('tackle', yard+2.82, .28, {side:.52})
  cue('iron', yard+7.37, .49, {side:.24, rate:.87})
  taps(at(4)+.65,.31,.91,[0,.54,.87,1.18])
  cue('tackle', at(4)+2.26, .31, {side:-.52, rate:.87})
  taps(at(4)+5.12,-.21,1.12,[0,.29,.69,1.27,1.59])

  bed('crowd', gift-.22, cases, .34, {offset:8.15})
  bed('applause', gift+.37, cases-1.08, .37, {side:.27, rate:1.07})
  bed('shop', cases-.29, sea+.11, .31, {offset:3.3})
  cue('ratchet', cases+.11, .4, {side:-.22})
  cue('hull', cases+1, .23, {rate:1.33, side:.28})
  for (const [i, dt] of [.86,1.39,3.59,4.04,4.43,5.65].entries()) {
    cue('wood', cases+dt, i%2 ? .47 : .66, {side:i<2 ? .34 : -.25, rate:.77+i*.06, gap:.2})
  }

  // Leave the workshop behind. The Isère's wake gives way to small waves
  // and rigging alongside the pier as the camera finds Fort Wood.
  bed('breakers', sea-.73, island+1.05, .58, {offset:4.81, rate:1.11})
  bed('wash', sea-.4, island+2, .33, {side:.28, offset:6.3})
  cue('hull', sea+.4, .37, {side:-.27})
  cue('bell', sea+3.8, .18, {side:.37})
  cue('bell', sea+4.47, .15, {side:.37, rate:1.016})
  bed('harbor', island-.21, at(9)+.49, .37, {side:.12})
  cue('gulls', island+3.9, .16, {side:.32})
  cue('gulls', at(15)+1.5, .11, {side:-.41, rate:1.09})
  cue('whistle', island+.63, .2, {side:-.53, rate:.83})
  layer('wash', [
    [island,0],[island+1.5,.28],[at(9),.23],[block,.13],[at(12),.09],
    [copper,.18],[canvas,.09],[reveal,.14],[reveal+4,.34],[end,0]
  ], {cutoff:2400, offset:2.72, rate:.89, side:.18})

  // Silver goes into the mortar before the block reaches its course.
  cue('chisel', at(9)+.34, .56, {side:-.38})
  cue('stone', at(9)+4.41, .39, {side:.24, rate:.82})
  cue('links', at(9)+5, .36, {side:.33})
  bed('chain', at(10), block, .28, {side:-.26, cutoff:1800, rate:.62, close:true})
  cue('ratchet', at(10)+.35, .33, {rate:.74, close:true})
  cue('scatter', block-1.68, .27, {rate:.83, side:.16, cutoff:5300, close:true})
  cue('stone', block, .74, {side:.06, rate:.88, close:true})
  bed('piston', iron, at(12), .27, {side:-.4, rate:.84})
  cue('tackle', iron+.77, .29, {side:.24, rate:1.05})
  cue('forge', iron+3.29, .34, {side:.31, rate:.91})
  for (const [dt, side] of [[1.72,.21],[6.11,-.43],[9.12,.24],[12.94,-.21],[16.27,.34]]) {
    cue('iron', iron+dt, .52, {side, rate:.89+side*.42})
  }
  cue('valve', at(12)+.23, .28, {side:-.35, rate:.88})
  cue('bell', at(12)+4.65, .08, {side:.51, rate:.68})

  // Match the rising sling and the swing of each visible plate. The
  // derrick disappears partway through the final hand-and-torch shot.
  for (let i=13; i<=16; i++) {
    const count = picks(i)
    for (let j=0; j<count; j++) {
      const start = at(i,j/count), finish = at(i,(j+1)/count)
      if (!usingDerrick(stage((start+finish)/2/end))) break
      const side = j%2 ? .29 : -.36
      bed('piston', start, at(i,(j+.76)/count), .34, {side, rate:.82+.08*j, close:true})
      if (!j) cue(i%2 ? 'tackle' : 'links', start+.31, .24, {side:-side, rate:1.12-(i-13)*.16, close:true})
      else cue('valve', at(i,(j+.6)/count), .22, {side, rate:1.19, length:.91})
      const strokes = [[0,.24,.63],[0,.37],[0,.48,.72,.97],[0,.31,.53]]
      taps(finish-.23,-side,.79+.084*(i-13)+.06*j,strokes[(j+i)%4])
    }
  }
  cue('bell', at(14)+2, .09, {rate:.81, side:-.5})
  taps(at(16,.78),.16,1.27,[0,.33,.58])

  // Cloth close to the lens, then rain, the crowd and answering steam
  // whistles across the harbor as the camera retreats from the face.
  bed('cloth', canvas-.16, reveal+.35, .39, {side:.3, close:true})
  bed('rain', canvas+3, end, .34, {fade:1.74})
  bed('crowd', at(18)-.46, end, .24, {cutoff:2300})
  bed('applause', reveal-.42, end, .57, {fade:1.07})
  cue('whistle', reveal+.18, .29, {side:-.49, rate:.96})
  cue('bell', reveal+1.55, .13, {side:.36, rate:.81})
  cue('whistle', reveal+2.11, .19, {side:.57, rate:1.19})
})

export const sound = soundtrack(liberty)
