import {createMixer} from './mixer.js'

// Envelopes and contacts are in story seconds. The recordings keep their
// natural pitch and tempo, even when the visitor speeds up the calendar.
export function score(arrange) {
  const layers = [], cues = []
  function layer(name, points, options = {}) {
    layers.push({name, points, start: points[0][0], end: points.at(-1)[0], ...options})
  }
  function bed(name, start, end, gain, {fade = .55, ...options} = {}) {
    const edge = Math.min(fade, (end - start) / 3)
    layer(name, [[start, 0], [start + edge, gain], [end - edge, gain], [end, 0]], options)
  }
  function cue(name, start, gain, options = {}) {
    cues.push({name, start, gain, ...options})
  }
  arrange({layer, bed, cue})
  cues.sort((a, b) => a.start - b.start)
  return {layers, cues}
}

export function levelAt(points, time) {
  const i = points.findIndex(([t]) => time < t)
  if (i < 1) return i === 0 ? points[0][1] : points.at(-1)[1]
  const [a, from] = points[i - 1], [b, to] = points[i]
  const u = (time - a) / (b - a)
  return from + (to - from) * u * u * (3 - 2 * u)
}

// A short, seeded noise source is available immediately while recordings
// load. Each site shapes its own gusts with the same filters as the samples.
function air(sample) {
  let seed = 1737
  return sample(4.7, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  })
}

export function createTrack(context, {layers, cues}) {
  const {bus, pan, sample} = createMixer(context)
  const master = bus(context.destination, .83)
  const buffers = new Map([['air', air(sample)]])
  const requests = new Map(), failed = new Set(), lastHit = new Map()
  const loops = new Map(), voices = new Set()
  let cursor, prepared

  async function decode(name) {
    const response = await fetch(new URL('../../audio/' + name + '.mp3', import.meta.url))
    if (!response.ok) throw Error(response.status)
    buffers.set(name, await context.decodeAudioData(await response.arrayBuffer()))
  }

  // The offline exporter needs to know about missing files. Live playback
  // can continue without a clip and retry when the visitor enables sound.
  function load(name) {
    if (buffers.has(name)) return
    if (!requests.has(name)) requests.set(name, decode(name).finally(() => requests.delete(name)))
    return requests.get(name)
  }
  function warm(name) {
    if (failed.has(name) || requests.has(name)) return
    load(name)?.catch(error => {
      failed.add(name)
      console.warn('Unavailable sound', name, error)
    })
  }

  // Loading can complete after a rewind or a mute. Only update() starts
  // voices, so a late response can never play an old impact.
  function prepare(time, retry = false) {
    if (retry) failed.clear()
    const until = time + 15
    for (const part of layers) if (part.start <= until && time < part.end) warm(part.name)
    for (const part of cues) if (part.start >= time && part.start <= until) warm(part.name)
    prepared = time
  }

  function start(part, now, loop, elapsed, gain) {
    const {name, rate = 1, side = 0, cutoff, offset = 0, length, gap} = part
    const buffer = buffers.get(name)
    if (!buffer) return
    // Give a hand tool time to recoil even at 4×. Only repeated strokes
    // opt into this spacing. Structural contacts always play.
    if (gap) {
      if (now - (lastHit.get(name) ?? -Infinity) < gap) return
      lastHit.set(name, now)
    }
    const source = context.createBufferSource()
    source.buffer = buffer
    source.loop = loop
    source.playbackRate.value = rate
    const position = pan(master, side)
    const volume = bus(position, loop ? 0 : gain)
    if (cutoff) {
      const filter = context.createBiquadFilter()
      filter.type = part.band ? 'bandpass' : 'lowpass'
      filter.frequency.value = cutoff
      filter.Q.value = part.band || 0
      source.connect(filter).connect(volume)
    } else source.connect(volume)
    const voice = {source, volume: volume.gain, position: position.pan}
    voices.add(voice)
    source.onended = () => voices.delete(voice)
    source.start(now, (offset + elapsed * rate) % buffer.duration)
    if (length) voice.until = part.start + length
    return voice
  }

  function release(voice, now) {
    voice.volume.cancelScheduledValues(now)
    voice.volume.setTargetAtTime(0, now, .014)
    voice.source.stop(now + .09)
    voices.delete(voice)
  }

  function stop(now = context.currentTime) {
    for (const voice of voices) release(voice, now)
    loops.clear()
    lastHit.clear()
    cursor = undefined
  }

  function update(time, perspective = 1, now = context.currentTime) {
    // The player caps a frame at .1 seconds and playback at 4×.
    if (cursor !== undefined && (time < cursor || time - cursor > .41)) stop(now)
    if (prepared === undefined || Math.abs(time - prepared) >= 1 || time < prepared) prepare(time)

    // Cut tool bursts on the story clock so a faster playback speed
    // cannot carry a machine into a quiet shot.
    for (const voice of voices) if (voice.until !== undefined && time >= voice.until) release(voice, now)
    for (const part of layers) {
      let voice = loops.get(part)
      if (time < part.start || time >= part.end) {
        if (voice) {
          release(voice, now)
          loops.delete(part)
        }
        continue
      }
      const elapsed = time - part.start
      if (!voice) {
        voice = start(part, now, true, elapsed)
        if (!voice) continue
        loops.set(part, voice)
      }
      const gain = levelAt(part.points, time) * (part.close ? perspective : 1)
      if (voice.gain !== gain) {
        voice.volume.setTargetAtTime(gain, now, .055)
        voice.gain = gain
      }
      if (part.to !== undefined && voice.position) {
        const u = elapsed / (part.end - part.start)
        voice.position.setTargetAtTime(part.side + (part.to - part.side) * u, now, .045)
      }
    }
    if (cursor !== undefined) for (const part of cues) {
      if (part.start > time) break
      if (part.start > cursor) start(part, now, false, 0, part.gain * (part.close ? perspective : 1))
    }
    cursor = time
  }
  return {prepare, update, stop, load}
}

// Keep the context behind a user gesture. Suspend after fading, including
// when a tab is hidden in the middle of a shot.
export function soundtrack(plan) {
  let context, track, suspendTimer, seekTimer, active
  let enabled = false
  let seconds = 0, playing = false, perspective = 1
  function sync() {
    const on = enabled && playing && !document.hidden
    if (on !== active) {
      active = on
      clearTimeout(suspendTimer)
      if (on) context.resume().catch(() => {})
      else {
        track.stop()
        suspendTimer = setTimeout(() => context.suspend().catch(() => {}), 160)
      }
    }
    if (on) track.update(seconds, perspective)
  }
  return {
    toggle() {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext
        if (!Audio) return false
        context = new Audio()
        track = createTrack(context, plan)
        document.addEventListener('visibilitychange', sync)
      }
      enabled = !enabled
      if (enabled) track.prepare(seconds, true)
      sync()
      return enabled
    },
    update(time, running, distance = 1) {
      // While scrubbing, wait until the playhead settles before fetching
      // the new scene. Preparing it never advances the sound cursor.
      if (enabled && !running && time !== seconds) {
        clearTimeout(seekTimer)
        seekTimer = setTimeout(() => {
          if (enabled && !playing && !document.hidden) track.prepare(seconds)
        }, 140)
      }
      seconds = time
      playing = running
      perspective = distance
      if (context) sync()
    }
  }
}
