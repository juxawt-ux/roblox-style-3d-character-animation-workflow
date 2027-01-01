// Step 4 - Remotion. Takes the Three.js frames, lays the word-by-word captions on
// top, mixes voice, music and effects, and renders the finished video.
import React from 'react';
import { AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const font = delayRender('font');
new FontFace('Poppins', `url(${staticFile('Poppins-ExtraBold.ttf')})`, { weight: '800' }).load()
  .then(f => { document.fonts.add(f); continueRender(font); });

const clean = s => s.replace(/[^\p{L}\p{N}$']/gu, '').toLowerCase();

const Caption = ({ words, strong }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const first = w => Math.round(w.start * fps);                 // the frame this word is spoken on
  const i = words.findLastIndex(w => first(w) <= frame);
  if (i < 0 || frame > first(words[i]) && frame / fps > words[i].end + .45) return null;
  const word = clean(words[i].text), hot = strong.includes(word), age = frame - first(words[i]);
  const pop = [1.32, .84, 1.05, .98][age] ?? 1, size = (hot ? 128 : 100) * Math.min(1, 9.5 / word.length);
  const style = { position: 'absolute', whiteSpace: 'nowrap', lineHeight: 1 };
  return (
    <AbsoluteFill style={{ top: '70%', height: 0, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: size, display: 'grid', placeItems: 'center', transform: `scale(${pop}) rotate(${hot && age < 4 ? [-5, 3, -1, 0][age] : 0}deg)`, filter: 'drop-shadow(5px 6px 3px rgba(0,0,0,.5))' }}>
        <span style={{ ...style, WebkitTextStroke: `${size * .25}px #000`, strokeLinejoin: 'round' }}>{word}</span>
        <span style={{ ...style, color: hot ? '#ff5a3c' : '#e6ff1f' }}>{word}</span>
      </div>
    </AbsoluteFill>
  );
};

export const Short = ({ id, words, strong, seconds }) => {
  const frame = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  // music dips under each spoken word
  const duck = f => {
    const t = f / fps, near = Math.min(...words.map(w => Math.max(w.start - t, t - w.end, 0)));
    return interpolate(near, [0, .25], [.2, .42], { extrapolateRight: 'clamp' });
  };
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile(`${id}-frames/${String(Math.min(frame, durationInFrames - 1)).padStart(4, '0')}.png`)} style={{ width: '100%', height: '100%' }} />
      <Caption words={words} strong={strong} />
      <Audio src={staticFile(`${id}-voice.wav`)} volume={1} />
      <Audio src={staticFile(`${id}-music.wav`)} volume={duck} />
      <Audio src={staticFile(`${id}-sfx.wav`)} volume={.42} />
    </AbsoluteFill>
  );
};
