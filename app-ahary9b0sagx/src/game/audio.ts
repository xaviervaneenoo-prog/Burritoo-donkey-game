import * as Tone from 'tone';

class AudioService {
  private throwSynth: Tone.MembraneSynth | null = null;
  private hitSynth: Tone.NoiseSynth | null = null;
  private coinSynth: Tone.PolySynth | null = null;
  private victorySynth: Tone.Synth | null = null;
  private initialized = false;

  async init() {
    if (this.initialized) return;
    
    await Tone.start();
    
    // Setup synthesizers
    this.throwSynth = new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 10,
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 }
    }).toDestination();
    this.throwSynth.volume.value = -15;

    this.hitSynth = new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0 }
    }).toDestination();
    this.hitSynth.volume.value = -10;

    this.coinSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.5 }
    }).toDestination();
    this.coinSynth.volume.value = -15;

    this.victorySynth = new Tone.Synth({
      oscillator: { type: 'square' },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.5, release: 1 }
    }).toDestination();
    this.victorySynth.volume.value = -10;

    this.initialized = true;
  }

  playThrow() {
    if (!this.initialized || !this.throwSynth) return;
    this.throwSynth.triggerAttackRelease('C3', '8n');
  }

  playHit() {
    if (!this.initialized || !this.hitSynth) return;
    this.hitSynth.triggerAttackRelease('16n');
  }

  playCoin() {
    if (!this.initialized || !this.coinSynth) return;
    this.coinSynth.triggerAttackRelease(['E5', 'G5', 'C6'], '8n');
  }

  playVictory() {
    if (!this.initialized || !this.victorySynth) return;
    const now = Tone.now();
    this.victorySynth.triggerAttackRelease('C4', '8n', now);
    this.victorySynth.triggerAttackRelease('E4', '8n', now + 0.2);
    this.victorySynth.triggerAttackRelease('G4', '8n', now + 0.4);
    this.victorySynth.triggerAttackRelease('C5', '2n', now + 0.6);
  }

  playDefeat() {
    if (!this.initialized || !this.victorySynth) return;
    const now = Tone.now();
    this.victorySynth.triggerAttackRelease('C4', '8n', now);
    this.victorySynth.triggerAttackRelease('A3', '8n', now + 0.15);
    this.victorySynth.triggerAttackRelease('F3', '4n', now + 0.3);
  }
}

export const audioService = new AudioService();
