export type Channel = "rain" | "rumble" | "vinyl";
/** Procedural audio: no external tracks, requests, or autoplay. */
export class Ambience {
  private context: AudioContext;
  private master: GainNode;
  private channels = new Map<Channel, GainNode>();
  constructor() {
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.context.destination);
    for (const name of ["rain", "rumble", "vinyl"] as Channel[]) {
      const gain = this.context.createGain(); gain.gain.value = 0;
      gain.connect(this.master); this.channels.set(name, gain);
      const buffer = this.context.createBuffer(1, this.context.sampleRate * 8, this.context.sampleRate);
      const samples = buffer.getChannelData(0);
      let brown = 0;
      // Seeded pseudo-random noise produces reproducible, seamless-length beds.
      let seed = name === "rain" ? 52 : name === "rumble" ? 127 : 390;
      for (let i = 0; i < samples.length; i++) {
        seed = (seed * 16807) % 2147483647;
        const white = (seed / 2147483647) * 2 - 1;
        brown = (brown + 0.02 * white) / 1.02;
        samples[i] = name === "rumble" ? brown * 5 : name === "vinyl" ? white * 0.19 + (seed % 6000 < 2 ? white * 2 : 0) : white * 0.5;
      }
      const source = this.context.createBufferSource(); source.buffer = buffer; source.loop = true;
      const filter = this.context.createBiquadFilter(); filter.type = "lowpass";
      filter.frequency.value = name === "rain" ? 3300 : name === "rumble" ? 160 : 1200;
      source.connect(filter); filter.connect(gain); source.start();
    }
  }
  async setEnabled(enabled: boolean) {
    if (enabled) await this.context.resume();
    this.master.gain.setTargetAtTime(enabled ? 0.6 : 0, this.context.currentTime, 0.15);
    if (!enabled) await new Promise<void>(resolve => setTimeout(resolve, 650));
    if (!enabled && this.master.gain.value < 0.02) await this.context.suspend();
  }
  setVolume(channel: Channel, value: number) { this.channels.get(channel)?.gain.setTargetAtTime(value / 100, this.context.currentTime, 0.12); }
  close() { void this.context.close(); }
}
