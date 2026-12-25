// Deterministic puzzle rules shared by the game and its tests.
export const RUNE_ORDER=['moon','leaf','sun','star'];
export const WATER_TARGET=[true,false,true];
export function createPuzzles(){
 let water=[false,false,false],runes=[],toy=false,gate=false;
 return {
  get water(){return [...water]},get runes(){return [...runes]},get toy(){return toy},get gate(){return gate},
  get waterSolved(){return water.every((v,i)=>v===WATER_TARGET[i])},
  get runesSolved(){return runes.length===RUNE_ORDER.length},
  flip(i){if(Number.isInteger(i)&&i>=0&&i<3)water[i]=!water[i];return this.waterSolved},
  lure(fries){if(!fries)return false;gate=true;return true},
  claimToy(){if(!gate)return false;toy=true;return true},
  light(rune,torch){
   if(!torch)return 'no-torch';
   if(this.runesSolved)return 'solved';
   if(rune!==RUNE_ORDER[runes.length]){runes=[];return 'wrong'}
   runes.push(rune);return this.runesSolved?'solved':'correct';
  },
  recover(){water=[...WATER_TARGET];runes=[...RUNE_ORDER];gate=true;toy=true}
 };
}
