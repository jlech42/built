export function createMixer(context) {
  function bus(output, volume) {
    const g = context.createGain();
    g.gain.value = volume;
    g.connect(output);
    return g;
  }

  function pan(output, position) {
    if (!context.createStereoPanner) return output;
    const p = context.createStereoPanner();
    p.pan.value = position;
    p.connect(output);
    return p;
  }

  function sample(duration, synth) {
    const hz = context.sampleRate;
    const buffer = context.createBuffer(1, Math.floor(hz * duration), hz);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = synth(i / hz);
    return buffer;
  }

  return {bus, pan, sample}
}
