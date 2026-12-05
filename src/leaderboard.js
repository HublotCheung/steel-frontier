// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const Leaderboard = {
    base(){
      const injected = window.SF_LEADERBOARD_API_BASE || window.SF_API_BASE || '';
      return String(injected || Store.get('sf.apiBase','') || '').trim().replace(/\/+$/,'');
    },
    setBase(v){
      Store.set('sf.apiBase', (v || '').trim());
    },
    isReady(){
      return !!this.base() || location.protocol !== 'file:';
    },
    api(path){
      const base = this.base();
      if(!base && location.protocol === 'file:'){
        throw new Error('NO_SERVER');
      }
      return (base || '') + path;
    },
    clientId(){
      let id = Store.get('sf.clientId','');
      if(!id){
        id = 'c_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2,10);
        Store.set('sf.clientId', id);
      }
      return id;
    },
    async fetchScores(opts){
      const q = new URLSearchParams();
      q.set('difficulty', opts.difficulty || 'all');
      q.set('mode', opts.mode || 'all');
      q.set('limit', String(opts.limit || 50));
      const r = await fetch(this.api('/api/leaderboard?' + q.toString()), { cache:'no-store' });
      if(!r.ok) throw new Error('HTTP_' + r.status);
      const data = await r.json();
      if(!data || !Array.isArray(data.entries)) throw new Error('BAD_RESPONSE');
      return data;
    },
    async submit(payload){
      const r = await fetch(this.api('/api/scores'), {
        method:'POST',
        headers:{ 'Content-Type':'application/json' },
        body:JSON.stringify(Object.assign({ clientId:this.clientId(), version:VERSION }, payload))
      });
      let data = null;
      try{ data = await r.json(); }catch(e){}
      if(!r.ok){
        const err = new Error((data && data.error) || ('HTTP_' + r.status));
        err.status = r.status;
        err.data = data;
        throw err;
      }
      return data;
    }
  };

  function escapeHtml(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => (
      { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch]
    ));
  }

  /* ============================================================
     10. 界面逻辑
  ============================================================ */
