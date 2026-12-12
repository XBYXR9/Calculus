// Generates the two short UI sounds as 16-bit mono WAV files (no external assets needed).
import { writeFileSync } from 'node:fs';

function wav(samples, rate = 22050) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.max(-1, Math.min(1, s)) * 32767 * 0.6, i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}
function tone(notes, rate = 22050) {
  const out = [];
  for (const [f, dur] of notes) {
    const n = Math.floor(rate * dur);
    for (let i = 0; i < n; i++) {
      const env = Math.min(1, i / 200) * Math.exp((-4 * i) / n);
      out.push(env * (Math.sin((2 * Math.PI * f * i) / rate) + 0.3 * Math.sin((4 * Math.PI * f * i) / rate)));
    }
  }
  return out;
}
writeFileSync('assets/sounds/correct.wav', wav(tone([[660, 0.09], [880, 0.16]])));
writeFileSync('assets/sounds/wrong.wav', wav(tone([[220, 0.12], [196, 0.18]])));
console.log('sounds written');
