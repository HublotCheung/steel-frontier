// © 2026 Hublot Cheung · PolyForm Noncommercial 1.0.0
'use strict';
const isReserved = (x,y) => {
    if(y <= 3 && x >= 9 && x <= 14) return true;
    if(y >= 4 && y <= 6 && (x <= 3 || (x >= 10 && x <= 13) || x >= 20)) return true;
    if(y >= 20 && x >= 8 && x <= 15) return true;
    return false;
  };

  function paintMirror(map, x, y, w, h, type){
    for(let yy=y; yy<y+h; yy++){
      for(let xx=x; xx<x+w; xx++){
        const put = (x1,y1) => {
          if(x1 < 0 || x1 >= COLS || y1 < 0 || y1 >= ROWS) return;
          if(isReserved(x1,y1)) return;
          map[y1][x1] = type;
        };
        put(xx,yy);
        put(COLS-1-xx,yy);
      }
    }
  }

  function stampPlayerBase(map){
    for(const [x,y] of BASE_TILES) map[y][x] = BASE;
    for(const [x,y] of BASE_RING) map[y][x] = BRICK;
  }

  function stampEnemyBase(map){
    for(let y=0; y<=3; y++) for(let x=9; x<=14; x++) map[y][x] = EMPTY;
    for(const [x,y] of ENEMY_RING) map[y][x] = BRICK;
    for(const [x,y] of ENEMY_BASE_TILES) map[y][x] = ENEMY_BASE;
  }

  function mapPlayable(map){
    if(map[20][11] === STEEL || map[20][11] === WATER || map[20][11] === BASE || map[20][11] === ENEMY_BASE) return false;
    const seen = Array.from({length:ROWS}, () => new Array(COLS).fill(false));
    const stack = [[11,20]];
    seen[20][11] = true;
    while(stack.length){
      const [x,y] = stack.pop();
      for(const d of DIRS){
        const nx = x + d.x, ny = y + d.y;
        if(nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || seen[ny][nx]) continue;
        const t = map[ny][nx];
        if(t === STEEL || t === WATER || t === BASE || t === ENEMY_BASE) continue;
        seen[ny][nx] = true;
        stack.push([nx,ny]);
      }
    }
    const targets = [[1,5],[11,5],[22,5],[11,4],[9,22],[14,22],[10,21],[13,21],[11,20]];
    return targets.every(([x,y]) => seen[y][x]);
  }

  function makeBrickMask(map){
    return map.map(row => row.map(t => t === BRICK ? 15 : 0));
  }

  function fallbackMap(){
    const map = Array.from({length:ROWS}, () => new Array(COLS).fill(EMPTY));
    for(let y=4; y<=18; y+=4){
      for(let x=2; x<=9; x+=4){
        map[y][x] = BRICK; map[y][x+1] = BRICK;
        map[y][COLS-1-x] = BRICK; map[y][COLS-2-x] = BRICK;
      }
    }
    return map;
  }

  function generateScatterMap(seed, theme){
    const gen = (theme && theme.gen) || THEMES[0].gen;
    let result = null;
    for(let attempt=0; attempt<80 && !result; attempt++){
      const rng = mulberry32(seed + attempt * 7919);
      const map = Array.from({length:ROWS}, () => new Array(COLS).fill(EMPTY));

      const cells = [];
      for(let gy=3; gy<=19; gy+=4){
        for(let gx=1; gx<=9; gx+=4) cells.push([gx,gy]);
      }
      for(let gy=5; gy<=17; gy+=4){
        for(let gx=3; gx<=7; gx+=4) cells.push([gx,gy]);
      }
      for(const [gx,gy] of cells){
        const r = rng();
        const px = gx + ((rng()*2)|0);
        const py = gy + ((rng()*2)|0);
        if(px >= COLS-1) continue;

        if(r < gen.empty) continue;
        const r2 = r - gen.empty;
        if(r2 < gen.brick){
          const shape = rng();
          if(shape < 0.5) paintMirror(map, px, py, 2, 2, BRICK);
          else if(shape < 0.67) paintMirror(map, px, py, 3, 1, BRICK);
          else if(shape < 0.84) paintMirror(map, px, py, 1, 3, BRICK);
          else paintMirror(map, px, py, 2, 3, BRICK);
        }else if(r2 < gen.brick + gen.steel){
          paintMirror(map, px, py, rng() < 0.5 ? 2 : 1, rng() < 0.5 ? 2 : 1, STEEL);
        }else if(r2 < gen.brick + gen.steel + gen.tree){
          paintMirror(map, px, py, 2, 2, TREE);
        }else if(r2 < gen.brick + gen.steel + gen.tree + gen.water){
          paintMirror(map, px, py, 2, 2, WATER);
        }else{
          paintMirror(map, px, py, 2, 2, BRICK);
        }
      }

      for(let i=0;i<gen.trees;i++){
        paintMirror(map, 2 + ((rng()*7)|0), 4 + ((rng()*13)|0), 3, 2, TREE);
      }
      for(let i=0;i<gen.waters;i++){
        paintMirror(map, 2 + ((rng()*7)|0), 7 + ((rng()*8)|0), 3, 2, WATER);
      }
      for(let i=0;i<gen.steels;i++){
        paintMirror(map, 2 + ((rng()*7)|0), 5 + ((rng()*10)|0), 2, 2, STEEL);
      }

      for(let y=4; y<=6; y++){
        for(const baseX of [0,10,20]){
          for(let x=baseX; x<baseX+4; x++){
            if(x>=0 && x<COLS) map[y][x] = EMPTY;
          }
        }
      }
      for(let y=20; y<ROWS; y++){
        for(let x=8; x<=15; x++) map[y][x] = EMPTY;
      }
      stampEnemyBase(map);
      stampPlayerBase(map);

      if(mapPlayable(map)) result = map;
    }
    const map = result || (() => {
      const m = fallbackMap();
      for(let y=4; y<=6; y++) for(let x=0; x<=3; x++){ m[y][x]=EMPTY; m[y][COLS-1-x]=EMPTY; }
      for(let y=20; y<ROWS; y++) for(let x=8; x<=15; x++) m[y][x] = EMPTY;
      stampEnemyBase(m);
      stampPlayerBase(m);
      return m;
    })();

    return { map, mask: makeBrickMask(map) };
  }

  const SECTORS = [
    {id:'foundry',name:'铸造厂',code:'FT-01'},
    {id:'spillway',name:'分流河道',code:'SW-02'},
    {id:'citadel',name:'堡垒街区',code:'CT-03'}
  ];
  const RELAY_CELLS = [[6,12],[17,12]];
  function generateMap(seed, theme){
    const rng=mulberry32(seed),sector=SECTORS[(seed>>>0)%SECTORS.length];
    const map=Array.from({length:ROWS},()=>Array(COLS).fill(EMPTY));
    const rect=(x,y,w,h,t)=>{
      for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)
        if(row>=0&&row<ROWS&&col>=0&&col<COLS)map[row][col]=t;
    };
    if(sector.id==='foundry'){
      for(const y of [3,8,14,18])for(const x of [4,8,14,18]){
        rect(x,y,2,3,BRICK);
        if(y===8||y===14)rect(x,y,1,1,STEEL);
      }
      for(const x of [0,22]){rect(x,8,2,3,WATER);rect(x,14,2,3,TREE);}
    }else if(sector.id==='spillway'){
      rect(0,9,24,2,WATER);rect(0,15,24,2,WATER);
      for(const x of [4,8,14,18])for(const y of [3,7,13,18])rect(x,y,2,2,BRICK);
      for(const x of [0,22])rect(x,11,2,3,TREE);
    }else{
      for(const y of [3,8,14,18]){
        for(const x of [4,14]){rect(x,y,6,1,BRICK);rect(x,y,1,3,STEEL);rect(x+5,y,1,3,BRICK);}
      }
      for(const x of [0,22]){rect(x,9,2,2,TREE);rect(x,15,2,2,TREE);}
    }
    // Paired cover variations preserve the authored routes and both flanks.
    for(const [x,y] of [[5,4],[8,9],[4,15],[8,19]]){
      if(rng()<.5)for(const col of [x,COLS-1-x])map[y][col]=TREE;
    }
    for(const x of [1,11,21])rect(x,4,2,19,EMPTY);
    for(const y of [6,11,17,20])rect(0,y,24,2,EMPTY);
    for(const [x,y] of RELAY_CELLS)rect(x-1,y-1,3,3,EMPTY);
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(isReserved(x,y))map[y][x]=EMPTY;
    stampEnemyBase(map);stampPlayerBase(map);
    return {map,mask:makeBrickMask(map),sectorId:sector.id};
  }

  /* ============================================================
     5. 绘制工具（地形 / 基地 / 坦克 / 子弹 / 道具图标）
  ============================================================ */
