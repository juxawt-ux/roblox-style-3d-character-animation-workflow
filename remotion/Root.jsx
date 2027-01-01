import React from 'react';
import { Composition } from 'remotion';
import { Short } from './Short.jsx';
import { shorts } from './shorts.js';
// one composition per short; add new ones in shorts.js
export const Root = () => shorts.map(s => (
  <Composition key={s.id} id={s.id} component={Short} defaultProps={s} width={1080} height={1920} fps={30} durationInFrames={Math.round(s.seconds * 30)} />
));
