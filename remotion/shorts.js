import gravity from '../web/film/gravity.words.json';
import hammer from '../web/film/hammer.words.json';
import dungeon from '../web/film/dungeon.words.json';
import shadow from '../web/film/shadow.words.json';
import flood from '../web/film/flood.words.json';
import huss from '../web/film/huss.words.json';
import octo from '../web/film/octo.words.json';
// captions: 'small' = small white words, only strong ones big
// strong: words that get a bigger pop; a list uses the accent colour, an object sets one per word
const lastD = dungeon.at(-1).end, last = hammer.at(-1).end;
export const shorts = [
  { id: 'gravity', seconds: 4, words: gravity, strong: ['off', 'noon'] },
  { id: 'hammer', seconds: Math.ceil((last + 1.5) * 30) / 30, words: hammer, end: { text: 'PART 2?', at: last + .35 }, strong: {
    water: '#4fc3ff', fire: '#ff8a2a', lava: '#ff5a1f', squeaky: '#ff7ab8', nothing: '#ffffff', wooden: '#d9a066', laughed: '#ff7ab8', volcano: '#ff5a1f', giant: '#ff5a1f',
    steam: '#e8f2ff', bigger: '#ff3b2f', bonk: '#ffffff', gold: '#ffd23a', legendary: '#ffd23a', stone: '#c8ccd6', shaking: '#c77bff', "that's": '#c77bff', mine: '#c77bff' } },
  { id: 'dungeon', seconds: Math.ceil((lastD + 1.5) * 30) / 30, words: dungeon, end: { text: 'PART 2?', at: lastD + .35 }, strong: {
    water: '#4fc3ff', fire: '#ff8a2a', lava: '#ff5a1f', wooden: '#d9a066', laughed: '#ff7ab8', sixteen: '#c77bff', dungeon: '#c77bff', monsters: '#ff4a5a', twelve: '#ffffff', years: '#ffd23a', secret: '#ffd23a', steals: '#ffd23a',
    bonk: '#ffffff', bonked: '#ffffff', storm: '#8fb4ff', lightning: '#ffe14a', swamp: '#9fce5a', mud: '#d08a4a', moon: '#9fbaff', shadow: '#c77bff', tornado: '#dff2ff', wind: '#dff2ff', magnet: '#ff5a5a', metal: '#d5dbe8', cactus: '#7be05a', spikes: '#7be05a',
    clock: '#7be8ff', time: '#7be8ff', snoring: '#ff8fd0', sonic: '#ff8fd0', boom: '#ff8fd0', slimes: '#4fc3ff', imps: '#ff8a2a', ice: '#bfeaff', frost: '#bfeaff', king: '#ffd23a', froze: '#bfeaff', everything: '#ffd23a', thunder: '#ffe14a', legendary: '#ffd23a',
    shattered: '#bfeaff', slammed: '#ff4a5a', cried: '#8fdcff', six: '#c77bff', earth: '#ffc14a', golems: '#ffc14a', stuck: '#d08a4a', poison: '#a6ff3a', spider: '#c77bff', popped: '#a6ff3a', fried: '#ffe14a', gone: '#dff2ff' } },
  { id: 'shadow', seconds: Math.ceil((shadow.at(-1).end + 3.4) * 30) / 30, words: shadow, strong: {
    shadow: '#c77bff', legendary: '#ffd23a', six: '#c77bff', wooden: '#d9a066', evil: '#ff4ae0', upside: '#c77bff', moon: '#9fbaff', powers: '#ffd23a', fire: '#ff8a2a', ice: '#bfeaff', lightning: '#ffe14a', steals: '#ffd23a', bonk: '#ffffff', bonked: '#ffffff',
    ghost: '#bff4ff', invisible: '#bff4ff', skeleton: '#f3ead2', bone: '#8dffb0', army: '#8dffb0', dragon: '#ff7a1a', black: '#c8a0ff', hole: '#c8a0ff', gravity: '#c8a0ff', boom: '#ffd23a', bigger: '#ff4a5a', light: '#ffe14a', sun: '#ffd23a', power: '#ffd23a',
    play: '#d8b0ff', lonely: '#d8b0ff', hammers: '#ffd23a', team: '#ff8fd0', hugged: '#ff8fd0' } },
  { id: 'huss', seconds: Math.ceil((huss.at(-1).end + 1.4) * 30) / 30, words: huss, strong: {
    huss: '#3ddc5a', dollar: '#3ddc5a', gold: '#ffd23a', broke: '#ff5a4a', shy: '#ff7ab8', raining: '#3ddc5a', money: '#3ddc5a', bank: '#8fb8ff',
    costs: '#ff3b2f', richest: '#ffd23a', pizza: '#ffb02e', oh: '#ff3b2f', no: '#ff3b2f' } },
  { id: 'flood', seconds: Math.ceil((flood.at(-1).end + 1.4) * 30) / 30, words: flood, strong: {
    huss: '#3ddc5a', ssuh: '#c77bff', backwards: '#c77bff', dollar: '#3ddc5a', gold: '#ffd23a', biggest: '#ffd23a', money: '#3ddc5a', dollars: '#3ddc5a', streets: '#3ddc5a', floated: '#ff7ab8', drowning: '#ff5a4a',
    thousand: '#ff5a4a', million: '#ff3b2f', sky: '#8fdcff', saved: '#7be04a', cheered: '#ffd23a', lost: '#ff5a4a', oh: '#ff3b2f', no: '#ff3b2f' } },
  { id: 'octo', seconds: Math.ceil((octo.at(-1).end + 2.6) * 30) / 30, words: octo, captions: 'small', strong: { mom: '#ff7fd0', monster: '#ffc21a', country: '#7ff0ff' } },
];
