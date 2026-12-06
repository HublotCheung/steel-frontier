// © 2026 Hublot Cheung · United Front local preferences and offline saves.
'use strict';
const SiegeProfile={
  read(key,fallback){try{return JSON.parse(Store.get(key,'null'))??fallback;}catch{return fallback;}},
  saveKey:'sf.siege.save.v8',
  save(app){
    if(!app.sim||!['solo','local'].includes(app.mode)||app.state.phase==='over')return;
    Store.set('sf.v7.imported','1');Store.set(this.saveKey,JSON.stringify({mode:app.mode,matchId:app.matchId,sim:app.sim.save()}));
  },
  load(){const data=this.read(this.saveKey,null)??(Store.get('sf.v7.imported','')?null:this.read('sf.siege.save.v7',null));if(!data||!['solo','local'].includes(data.mode))return null;try{Ironclash.SiegeSim.restore(data.sim);return data;}catch{return null;}},
  settle(id,winner,team){
    const rank=this.read('sf.rank.v1',{rp:0,wins:0,losses:0,bestRp:0,season:1});
    const settled=Array.isArray(rank.settledV5)?rank.settledV5:[];
    if(settled.includes(id))return 0;
    const delta=winner<0?0:winner===team?22:-14;
    rank.rp=Math.max(0,(Number(rank.rp)||0)+delta);rank.wins=(Number(rank.wins)||0)+(delta>0?1:0);
    rank.losses=(Number(rank.losses)||0)+(delta<0?1:0);rank.bestRp=Math.max(Number(rank.bestRp)||0,rank.rp);
    rank.settledV5=[...settled,id];Store.set('sf.rank.v1',JSON.stringify(rank));return delta;
  }
};
const Controls={data:{quality:SiegeProfile.read('sf.controls.v1',{}).quality==='low'?'low':'high'},save(){
  Store.set('sf.controls.v1',JSON.stringify({...SiegeProfile.read('sf.controls.v1',{}),...this.data}));
}};
