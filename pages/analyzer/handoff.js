(function (root) {
  'use strict';

  const PIANO_LOW = 24, PIANO_HIGH = 84;
  const DRUM_KEYS = ['kick', 'snare', 'hihat', 'ohat', 'clap', 'tom', 'perc'];

  function audioBufferToWav(buffer, padSec) {
    const ch = Math.min(2, buffer.numberOfChannels);
    const sr = buffer.sampleRate;
    const pad = Math.max(0, Math.round((padSec || 0) * sr));
    const n = buffer.length + pad;
    const bytes = n * ch * 2;
    const out = new ArrayBuffer(44 + bytes);
    const v = new DataView(out);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); v.setUint32(4, 36 + bytes, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true);
    v.setUint16(34, 16, true); wr(36, 'data'); v.setUint32(40, bytes, true);
    const data = []; for (let c = 0; c < ch; c++) data.push(buffer.getChannelData(c));
    let o = 44 + pad * ch * 2;
    for (let i = 0; i < buffer.length; i++) {
      for (let c = 0; c < ch; c++) {
        const s = Math.max(-1, Math.min(1, data[c][i]));
        v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2;
      }
    }
    return out;
  }

  function tile(bits, len) {
    const out = new Array(64).fill(false);
    for (let i = 0; i < 64; i++) out[i] = !!bits[i % len];
    return out;
  }

  function isEn() {
    try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; }
  }

  function buildPayload(ctx) {
    const { G, options: o } = ctx;
    const bpm = Math.max(40, Math.min(240, +G.bpm.toFixed(3)));

    const padSec = G.d < 0 ? -G.d : 0;
    const trimStart = G.d > 0 ? G.d : 0;

    const pattern = {};
    DRUM_KEYS.forEach(k => { pattern[k] = new Array(64).fill(false); });
    let seqBars = 2;
    if (o.drums && ctx.drums && ctx.drums.pattern) {
      seqBars = ctx.drums.bars;
      const L = seqBars * 16;
      ['kick', 'snare', 'hihat', 'ohat', 'clap', 'tom'].forEach(k => {
        if (ctx.drums.pattern[k] && o.rows[k] !== false) pattern[k] = tile(ctx.drums.pattern[k], L);
      });
    }

    const emptyMap = () => { const m = {}; for (let n = PIANO_HIGH; n >= PIANO_LOW; n--) m[n] = new Array(256).fill(false); return m; };
    const putNote = (map, midi, s0, len) => {
      if (!map[midi]) return;
      for (let i = s0; i < Math.min(256, s0 + len); i++) map[midi][i] = true;
    };
    const noteLayer = (notes, bars, instrument) => {
      const map = emptyMap();
      (notes || []).forEach((e, i) => {
        const nx = notes[i + 1];
        let len = e.len;
        if (nx && nx.midi === e.midi && nx.s === e.s + len && len > 1) len -= 1;
        putNote(map, e.midi, e.s, len);
      });
      return { melody: map, bars, instrument, legato: true };
    };

    const chordsLayer = { melody: emptyMap(), bars: 2, instrument: o.instrumentId ? 'plugin:' + o.instrumentId : 'pad', legato: true };
    if (o.chords && ctx.chords && ctx.chords.loop.length) {
      const loopBars = ctx.chords.loopBars;
      const comp = o.comp && ctx.comp && ctx.comp.bars && ctx.comp.style === 'pluck' ? ctx.comp : null;
      const bars = comp ? Math.max(loopBars, comp.bars) : loopBars;
      chordsLayer.bars = bars;
      if (comp) chordsLayer.instrument = 'pluck';
      for (let b = 0; b < bars; b++) {
        const c = ctx.chords.loop[b % loopBars];
        if (!c) continue;
        let steps = comp ? comp.steps.filter(x => Math.floor(x / 16) === b % comp.bars).map(x => x % 16) : [0];
        if (!steps.length) steps = [0];
        steps.sort((p, q) => p - q);
        const onsets = [];
        steps.forEach(x => { if (!onsets.length || x - onsets[onsets.length - 1] > 1) onsets.push(x); });
        const r = PIANO_LOW + 24 + c.root;
        const voicing = comp ? [r, r + (c.minor ? 3 : 4), r + 7, r + 12] : [r, r + (c.minor ? 3 : 4), r + 7];
        onsets.forEach((x, k) => {
          const next = k + 1 < onsets.length ? onsets[k + 1] : 16;
          const len = comp ? Math.max(1, next - x - 1) : 16;
          voicing.forEach(m => putNote(chordsLayer.melody, m, b * 16 + x, len));
        });
      }
    }
    const bassLayer = o.bass && ctx.bass && ctx.bass.notes.length ? noteLayer(ctx.bass.notes, ctx.bass.bars, 'bass') : { melody: emptyMap(), bars: 2, instrument: 'bass', legato: true };
    const leadLayer = o.lead && ctx.lead && ctx.lead.notes.length ? noteLayer(ctx.lead.notes, ctx.lead.bars, 'lead') : { melody: emptyMap(), bars: 2, instrument: 'lead', legato: true };
    const melody = chordsLayer.melody, melodyBars = chordsLayer.bars;

    const keyShort = ctx.key ? ctx.key.name.replace(' minor', 'm').replace(' major', '') : '';
    const name = `${ctx.baseName} · ${Math.round(bpm * 10) / 10} BPM · ${keyShort}`;

    const tracks = [];
    const stems = ctx.stemTracks && ctx.stemTracks.length ? ctx.stemTracks : null;
    const COLORS = ['#B8452C', '#8D84C4', '#4CA6A8', '#D6A23A', '#6FAE5B', '#C06A9A', '#5B8BD6', '#A8794C', '#7A7A7A'];
    if (stems) {
      stems.forEach((st, i) => {
        tracks.push({
          id: i + 1, name: st.name, color: COLORS[i % COLORS.length],
          volume: 0.85, pan: 0, mute: !!st.mute, solo: false, reverbSend: 0, eqTilt: 0,
          clips: [{
            id: i + 1, fileName: st.name, clipStart: 0, trimStart, trimDuration: null,
            fadeIn: 0, fadeOut: 0, gain: 1, playbackRate: 1,
            audio: audioBufferToWav(st.buffer, padSec)
          }]
        });
      });
    } else if (o.keepOriginal && ctx.audioBuffer) {
      tracks.push({
        id: 1, name: isEn() ? 'Original' : 'Оригінал', color: '#8D84C4',
        volume: 0.9, pan: 0, mute: !!o.muteOriginal, solo: false, reverbSend: 0, eqTilt: 0,
        clips: [{
          id: 1, fileName: ctx.baseName, clipStart: 0, trimStart, trimDuration: null,
          fadeIn: 0, fadeOut: 0, gain: 1, playbackRate: 1,
          audio: audioBufferToWav(ctx.audioBuffer, padSec)
        }]
      });
    }

    return {
      name, savedAt: new Date().toISOString(),
      bpm, seqBars, seqSwing: 0, kit: 'modern',
      pattern, melody, melodyBars,
      melodyInstrument: chordsLayer.instrument,
      melodyLegato: true,
      layers: { chords: chordsLayer, bass: bassLayer, lead: leadLayer },
      pluginFxChain: [], pluginInstrumentParams: {},
      markers: [], nextMarkerId: 1,
      tracks, nextTrackId: tracks.length + 1, nextClipId: tracks.length + 1,
      analysis: {
        source: ctx.baseName, bpm, key: ctx.key ? ctx.key.name : null,
        firstDownbeatSec: G.d, bars: G.totalBars
      }
    };
  }

  const GM_DRUMS = { kick: 36, snare: 38, hihat: 42, ohat: 46, clap: 39, tom: 45 };
  const PPQ = 480, STEP = PPQ / 4;

  function vlq(n) {
    const out = [n & 0x7f];
    while ((n >>= 7)) out.unshift((n & 0x7f) | 0x80);
    return out;
  }
  function str(s) {
    const b = new TextEncoder().encode(s);
    return [...vlq(b.length), ...b];
  }
  function chunk(type, data) {
    const n = data.length;
    return [...type.split('').map(c => c.charCodeAt(0)), (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...data];
  }
  function track(name, events, ch, program) {
    const ev = [];
    events.forEach(([t, len, note, vel]) => {
      ev.push([t, 1, [0x90 | ch, note, vel]]);
      ev.push([t + len, 0, [0x80 | ch, note, 0]]);
    });
    ev.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const d = [0, 0xff, 0x03, ...str(name)];
    if (program != null) d.push(0, 0xc0 | ch, program);
    let last = 0;
    ev.forEach(([t, , bytes]) => { d.push(...vlq(t - last), ...bytes); last = t; });
    d.push(0, 0xff, 0x2f, 0);
    return chunk('MTrk', d);
  }
  function runs(map, bars) {
    const notes = [];
    const L = bars * 16;
    Object.keys(map).forEach(k => {
      const row = map[k];
      let s = -1;
      for (let i = 0; i <= L; i++) {
        const on = i < L && row[i];
        if (on && s < 0) s = i;
        if (!on && s >= 0) { notes.push([s, i - s, +k]); s = -1; }
      }
    });
    return notes;
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function buildMidi(ctx) {
    const p = buildPayload(ctx);
    const o = ctx.options;
    const parts = [];
    if (o.drums) {
      const ev = [];
      Object.entries(GM_DRUMS).forEach(([k, note]) => {
        const row = p.pattern[k] || [];
        for (let i = 0; i < p.seqBars * 16; i++) if (row[i]) ev.push([i, 1, note, k === 'kick' || k === 'snare' ? 112 : 90]);
      });
      if (ev.length) parts.push({ name: 'Drums', bars: p.seqBars, ev, ch: 9, program: null });
    }
    const lay = [['chords', 'Chords', 0, p.layers.chords.instrument === 'pluck' ? 25 : 89, 80],
      ['bass', 'Bass', 1, 38, 100], ['lead', 'Lead', 2, 81, 96]];
    lay.forEach(([k, name, ch, prog, vel]) => {
      const L = p.layers[k];
      if (!L) return;
      const ev = runs(L.melody, L.bars).map(([s, len, n]) => [s, len, n, vel]);
      if (ev.length) parts.push({ name, bars: L.bars, ev, ch, program: prog });
    });
    if (!parts.length) throw new Error(isEn() ? 'nothing selected to export' : 'не вибрано жодної партії');
    let total = parts.reduce((a, x) => a * x.bars / gcd(a, x.bars), 1);
    if (total > 32) total = Math.max(...parts.map(x => x.bars));
    total = Math.max(total, 8);
    const usPerQ = Math.round(60000000 / p.bpm);
    const meta = [0, 0xff, 0x03, ...str('InkBeat ' + (Math.round(p.bpm * 10) / 10) + ' BPM'), 0, 0xff, 0x51, 0x03, (usPerQ >> 16) & 255, (usPerQ >> 8) & 255, usPerQ & 255,
      0, 0xff, 0x58, 0x04, 4, 2, 24, 8, 0, 0xff, 0x2f, 0];
    const chunks = [chunk('MTrk', meta)];
    parts.forEach(part => {
      const ev = [];
      for (let r = 0; r * part.bars < total; r++) {
        part.ev.forEach(([s, len, n, v]) => {
          const t = (r * part.bars * 16 + s) * STEP;
          if (t < total * 16 * STEP) ev.push([t, Math.max(1, len * STEP - 10), n, v]);
        });
      }
      chunks.push(track(part.name, ev, part.ch, part.program));
    });
    const head = chunk('MThd', [0, 1, 0, chunks.length, (PPQ >> 8) & 255, PPQ & 255]);
    const bytes = new Uint8Array(head.length + chunks.reduce((a, c) => a + c.length, 0));
    let off = 0;
    [head, ...chunks].forEach(c => { bytes.set(c, off); off += c.length; });
    return { bytes, name: p.name, bars: total, parts: parts.map(x => x.name) };
  }

  root.InkBeatHandoff = { buildPayload, buildMidi, audioBufferToWav };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.InkBeatHandoff;
})(typeof window !== 'undefined' ? window : globalThis);
