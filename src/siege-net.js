// © 2026 Hublot Cheung · Host-authoritative WebRTC room transport.
(function(){
  'use strict';
  const PROTOCOL=12; // Portrait battlefield, free tower sites and expanded chassis set.
  class SiegeNet{
    constructor(onEvent){this.onEvent=onEvent;this.peer=null;this.peers=new Map();this.slot=0;this.host=false;this.closed=false;this.started=false;this.seq=0;this.lastState=-1;}
    emit(type,data={}){if(!this.closed)this.onEvent(type,data);}
    open(options={}){
      return new Promise((resolve,reject)=>{
        if(typeof Peer==='undefined'){reject(new Error('PeerJS unavailable'));return;}
        this.peer=new Peer(undefined,{debug:0,...options});
        const timeout=setTimeout(()=>{reject(new Error('Signaling timeout'));this.close();},15000);
        this.peer.on('open',id=>{clearTimeout(timeout);resolve(id);});
        this.peer.on('error',err=>{clearTimeout(timeout);this.emit('error',{message:err.type||err.message});reject(err);});
        this.peer.on('disconnected',()=>this.emit('signalLost'));
        this.peer.on('connection',c=>this.accept(c));
      });
    }
    async create(options={}){
      this.host=true;
      // Full random PeerJS ID avoids code collisions and does not require a directory service.
      this.code=await this.open(options);this.emit('room',{code:this.code,slots:[0],config:this.config});return this.code;
    }
    async join(code,options={}){
      this.host=false;await this.open(options);
      // PeerJS JSON rejects packets >=16,300 bytes. Organic worlds exceed that.
      // Binary serialization supplies bounded chunking/reassembly for full snapshots.
      const c=this.peer.connect(code,{reliable:true,serialization:'binary'});
      this.upstream=c;
      this.joinTimer=setTimeout(()=>{this.emit('error',{message:'Room timeout'});this.close();},15000);
      c.on('open',()=>c.send({type:'hello',version:PROTOCOL,loadout:this.loadout}));
      c.on('data',data=>{
        if(!this.valid(data,180000))return;
        if(data.type==='welcome'){clearTimeout(this.joinTimer);this.slot=data.slot;this.config=data.config;this.emit('room',{code,slots:data.slots,config:data.config});}
        else if(data.type==='lobby')this.emit('room',{code,slots:data.slots,config:data.config});
        else if(data.type==='state'&&Number.isInteger(data.seq)&&data.seq>this.lastState&&data.state?.version===Ironclash.VERSION){
          this.lastState=data.seq;this.started=true;this.emit('state',{state:data.state,slot:this.slot});
        }else if(data.type==='reject'){clearTimeout(this.joinTimer);this.emit('error',{message:data.reason});this.close();}
        else if(data.type==='result')this.emit('result',data);
      });
      c.on('close',()=>{clearTimeout(this.joinTimer);this.emit('hostLeft');});
      c.on('error',()=>this.emit('error',{message:'Connection failed'}));
    }
    valid(data,max=2048){try{return data&&typeof data==='object'&&JSON.stringify(data).length<=max;}catch{return false;}}
    accept(c){
      if(!this.host){c.on('open',()=>c.close());return;}
      let slot=null,ready=false,windowStart=0,count=0,lastInputSeq=-1;
      const timer=setTimeout(()=>{if(!ready)c.close();},8000);
      c.on('data',data=>{
        if(!this.valid(data))return;
        const now=performance.now();if(now-windowStart>1000){windowStart=now;count=0;}if(++count>100)return;
        if(!ready){
          if(data.type!=='hello')return;
          const reason=data.version!==PROTOCOL?'Version mismatch':this.started?'Match already started':this.peers.has(c.peer)?'Already connected':this.peers.size>=3?'Room full':null;
          if(reason){c.send({type:'reject',reason});setTimeout(()=>c.close(),300);return;}
          slot=[1,2,3].find(i=>![...this.peers.values()].some(p=>p.slot===i));
          if(slot===undefined)return;
          const loadout={chassis:Object.hasOwn(Ironclash.CHASSIS,data.loadout?.chassis)?data.loadout.chassis:'assault',support:['strike','repair','emp'].includes(data.loadout?.support)?data.loadout.support:'strike',autoFire:data.loadout?.autoFire!==false};
          ready=true;clearTimeout(timer);this.peers.set(c.peer,{conn:c,slot,last:now,loadout});
          c.send({type:'welcome',slot,slots:this.slots(),config:this.config});this.lobby();
        }else if(data.type==='input'&&Number.isInteger(data.seq)&&data.seq>lastInputSeq){
          lastInputSeq=data.seq;const p=this.peers.get(c.peer);if(p)p.last=now;
          this.emit('input',{slot,input:data.input});
        }else if(data.type==='action'&&['build','cycle','tower','dash','choose','support','autofire','ultimate'].includes(data.kind)){
          this.emit('action',{slot,kind:data.kind,value:data.value});
        }
      });
      c.on('close',()=>{
        clearTimeout(timer);if(slot!==null){this.peers.delete(c.peer);this.emit('left',{slot});this.lobby();}
      });
      c.on('error',()=>c.close());
    }
    slots(){return [0,...[...this.peers.values()].map(p=>p.slot)].sort();}
    loadouts(){return {0:this.loadout,...Object.fromEntries([...this.peers.values()].map(p=>[p.slot,p.loadout]))};}
    lobby(){const slots=this.slots();this.broadcast({type:'lobby',slots,config:this.config});this.emit('room',{code:this.code,slots,config:this.config});}
    broadcast(data){for(const {conn} of this.peers.values())if(conn.open)conn.send(data);}
    snapshot(state){this.started=true;this.broadcast({type:'state',seq:this.seq++,state});}
    input(input){if(this.upstream?.open)this.upstream.send({type:'input',seq:this.seq++,input});}
    action(kind,value){if(this.upstream?.open)this.upstream.send({type:'action',kind,value});}
    result(slot,result){const p=[...this.peers.values()].find(p=>p.slot===slot);if(p?.conn.open)p.conn.send({type:'result',...result});}
    clearStale(sim){
      const now=performance.now();for(const p of this.peers.values())if(now-p.last>750)sim.setInput(p.slot,{});
    }
    close(){this.closed=true;clearTimeout(this.joinTimer);for(const p of this.peers.values())p.conn.close();this.peers.clear();this.upstream?.close();this.peer?.destroy();}
  }
  window.SiegeNet=SiegeNet;
})();
