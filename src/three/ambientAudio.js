export class EngineeringSoundscape {
  ctx = null;
  nodes = null;
  active = false;
  currentModel = 'solar-grid';

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  buildGraph(ctx) {
    if (this.nodes) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);
    filter.connect(master);

    // Subtle warm dual harmonic oscillators
    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    const oscAGain = ctx.createGain();
    oscAGain.gain.setValueAtTime(0.45, ctx.currentTime);
    oscA.connect(oscAGain);
    oscAGain.connect(filter);

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    const oscBGain = ctx.createGain();
    oscBGain.gain.setValueAtTime(0.18, ctx.currentTime);
    oscB.connect(oscBGain);
    oscBGain.connect(filter);

    // Subtle procedural filtered airflow / room tone buffer
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(320, ctx.currentTime);
    noiseFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.28, ctx.currentTime);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);

    // Slow breathing LFO modulating filter cutoff
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(45, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    oscA.start();
    oscB.start();
    noiseSource.start();
    lfo.start();

    this.nodes = {
      master,
      oscA,
      oscB,
      lfo,
      lfoGain,
      noiseGain,
      filter,
    };
  }

  applyModelProfile(modelId) {
    if (!this.ctx || !this.nodes) return;
    const now = this.ctx.currentTime;
    const { oscA, oscB, filter, noiseGain, lfo } = this.nodes;

    switch (modelId) {
      case 'solar-grid':
        oscA.frequency.setTargetAtTime(110, now, 0.25);
        oscB.frequency.setTargetAtTime(165, now, 0.25);
        filter.frequency.setTargetAtTime(240, now, 0.25);
        noiseGain.gain.setTargetAtTime(0.14, now, 0.25);
        lfo.frequency.setTargetAtTime(0.14, now, 0.25);
        break;
      case 'hvac-core':
        oscA.frequency.setTargetAtTime(86, now, 0.25);
        oscB.frequency.setTargetAtTime(129, now, 0.25);
        filter.frequency.setTargetAtTime(290, now, 0.25);
        noiseGain.gain.setTargetAtTime(0.42, now, 0.25);
        lfo.frequency.setTargetAtTime(0.26, now, 0.25);
        break;
      case 'hydro-array':
        oscA.frequency.setTargetAtTime(130.8, now, 0.25);
        oscB.frequency.setTargetAtTime(196, now, 0.25);
        filter.frequency.setTargetAtTime(360, now, 0.25);
        noiseGain.gain.setTargetAtTime(0.36, now, 0.25);
        lfo.frequency.setTargetAtTime(0.32, now, 0.25);
        break;
      case 'smart-pavilion':
        oscA.frequency.setTargetAtTime(98, now, 0.25);
        oscB.frequency.setTargetAtTime(147, now, 0.25);
        filter.frequency.setTargetAtTime(260, now, 0.25);
        noiseGain.gain.setTargetAtTime(0.18, now, 0.25);
        lfo.frequency.setTargetAtTime(0.12, now, 0.25);
        break;
    }
  }

  setModel(modelId) {
    this.currentModel = modelId;
    if (this.active) {
      this.applyModelProfile(modelId);
    }
  }

  start(modelId) {
    this.currentModel = modelId;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.buildGraph(ctx);
    this.applyModelProfile(modelId);
    if (this.nodes) {
      this.nodes.master.gain.setTargetAtTime(0.065, ctx.currentTime, 0.22);
      this.active = true;
    }
    return true;
  }

  stop() {
    this.active = false;
    if (this.ctx && this.nodes) {
      this.nodes.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.14);
    }
  }

  dispose() {
    this.active = false;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.nodes = null;
    }
  }
}
