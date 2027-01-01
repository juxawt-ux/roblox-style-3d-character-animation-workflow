import gravity from '../web/film/gravity.words.json';
import hammer from '../web/film/hammer.words.json';
import huss from '../web/film/huss.words.json';
// strong: words that get a bigger pop; a list uses the accent colour, an object sets one per word
const last = hammer.at(-1).end;
export const shorts = [
  { id: 'gravity', seconds: 4, words: gravity, strong: ['off', 'noon'] },
  { id: 'hammer', seconds: Math.ceil((last + 1.5) * 30) / 30, words: hammer, end: { text: 'PART 2?', at: last + .35 }, strong: {
    water: '#4fc3ff', fire: '#ff8a2a', lava: '#ff5a1f', squeaky: '#ff7ab8', nothing: '#ffffff', wooden: '#d9a066', laughed: '#ff7ab8', volcano: '#ff5a1f', giant: '#ff5a1f',
    steam: '#e8f2ff', bigger: '#ff3b2f', bonk: '#ffffff', gold: '#ffd23a', legendary: '#ffd23a', stone: '#c8ccd6', shaking: '#c77bff', "that's": '#c77bff', mine: '#c77bff' } },
  { id: 'huss', seconds: Math.ceil((huss.at(-1).end + 1.4) * 30) / 30, words: huss, strong: {
    huss: '#3ddc5a', dollar: '#3ddc5a', gold: '#ffd23a', broke: '#ff5a4a', shy: '#ff7ab8', raining: '#3ddc5a', money: '#3ddc5a', bank: '#8fb8ff',
    costs: '#ff3b2f', richest: '#ffd23a', pizza: '#ffb02e', oh: '#ff3b2f', no: '#ff3b2f' } },
];
