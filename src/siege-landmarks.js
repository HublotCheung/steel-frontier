// © 2026 Hublot Cheung · Original v2 expedition scenery, isolated for the Field Atlas renderer.
'use strict';
function drawFieldLandmark(g,id,v){
  const TAU=Math.PI*2;
      const ellipse=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();};
      const line=(p,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();};
      const poly=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
      const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      const ring=(x,y,r,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();};
      const rock=(x,y,s,c)=>{poly([[x-s,y],[x-s*.6,y-s*.7],[x+s*.4,y-s],[x+s,y-s*.3],[x+s*.7,y+s*.4],[x-s*.3,y+s*.5]],c);line([[x-s*.6,y-s*.7],[x,y-s*.3],[x+s*.4,y-s]],'#ffffff35',1);};
      const leaf=(x,y,a,s,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-s*.48,-s*.6,0,-s);g.quadraticCurveTo(s*.48,-s*.6,0,0);g.fill();line([[0,0],[0,-s*.87]],'#d4e8a65c',.65);g.restore();};
      const flower=(x,y,c)=>{for(let k=0;k<5;k++)ellipse(x+Math.cos(k*TAU/5)*3,y+Math.sin(k*TAU/5)*3,2.5,2,c);ellipse(x,y,1.5,1.5,'#ffe29b');};
      const bone=(p,w=3)=>{line(p,'#6d604d',w+2);line(p,'#e6d8b4',w);p.forEach(([x,y])=>ellipse(x,y,w*.58,w*.58,'#f3e6c7'));};
      g.lineJoin='round';g.lineCap='round';
      if(id==='jurassic'){
        if(v===0){
          // Side-on theropod excavation: massive skull, S-neck, pelvis, short arms,
          // weight-bearing bent hindlimbs and a long, progressively tapering tail.
          ellipse(-3,8,90,45,'#55624255');ellipse(4,8,79,38,'#cab99024');
          const spine=[[-81,19],[-68,15],[-53,8],[-38,-1],[-22,-10],[-6,-13],[9,-11],[23,-6],[33,-13],[36,-25],[48,-31]];
          bone(spine,3);
          for(let i=0;i<spine.length-1;i++){const [x,y]=spine[i];bone([[x-1,y-3],[x+2,y+3]],1.3+i*.12);}
          for(let k=0;k<7;k++){
            const x=-19+k*6,y=-11+Math.abs(k-3)*1.2;
            g.strokeStyle='#71624d';g.lineWidth=3.5;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-9,y+10,x-8,20,x+2,20);g.stroke();
            g.strokeStyle='#e8d9b5';g.lineWidth=2;g.stroke();
          }
          bone([[-22,-9],[-29,0],[-19,11],[-12,0],[-22,-9]],4);
          bone([[-22,5],[-9,26],[-23,41],[-7,43]],4.8);
          bone([[-16,4],[0,24],[-8,39],[6,41]],3.6);
          for(let k=0;k<3;k++){bone([[-7,43],[-1+k*4,46+k]],1.5);bone([[6,41],[13+k*3,43+k]],1.3);}
          bone([[20,-1],[25,10],[33,8]],2.2);bone([[24,-3],[31,6],[36,3]],1.8);
          bone([[33,8],[36,12]],1);bone([[33,8],[39,9]],1);
          poly([[39,-38],[53,-43],[74,-38],[80,-30],[77,-23],[57,-22],[48,-26],[39,-25]],'#786a51');
          poly([[40,-39],[53,-42],[74,-37],[79,-30],[74,-26],[56,-26],[48,-29],[41,-27]],'#ecdfbd');
          poly([[48,-34],[55,-38],[59,-33],[54,-28],[49,-29]],'#596047');
          poly([[62,-34],[69,-35],[72,-30],[64,-29]],'#7a765a');
          ellipse(75,-33,1.3,1.2,'#646048');
          bone([[43,-24],[54,-18],[73,-20],[78,-24]],2.4);
          for(let x=57;x<76;x+=4)poly([[x,-26],[x+2,-26],[x+1,-22]],'#fff0ce');
          for(let k=0;k<5;k++)rock(-55+k*25,48+(k%2)*4,2,'#a29872');
        }else if(v===1){
          // Ceratopsian skull: scalloped neck frill, two brow horns and nasal horn.
          ellipse(0,0,34,25,'#5f674840');
          poly([[-22,-12],[-14,-23],[-5,-20],[4,-24],[14,-15],[12,0],[4,12],[-14,12],[-25,0]],'#d5c69f');
          for(let k=0;k<7;k++){const a=Math.PI+k*Math.PI/6;ellipse(-5+Math.cos(a)*18,-2+Math.sin(a)*17,3,3,'#eadcba');}
          poly([[-11,-8],[5,-10],[26,1],[23,13],[8,17],[-9,9]],'#efe0b9');
          poly([[1,-8],[15,-29],[8,-5]],'#fff0d0');poly([[-6,-5],[-1,-28],[1,-3]],'#fff0d0');
          poly([[21,2],[33,-9],[26,8]],'#f6e8c6');
          ellipse(7,0,4,3,'#697052');ellipse(20,9,2,2,'#847956');line([[4,12],[21,14]],'#8c795c',1.5);
        }else if(v===2){
          for(let i=0;i<3;i++){g.save();g.translate(-12+i*13,-15+i*15);ellipse(0,2,4,5,'#52654680');for(let j=-1;j<=1;j++)poly([[j*2,-1],[j*6,-12+Math.abs(j)*3],[j*2+2,1]],'#52654680');g.restore();}
        }else if(v===3){
          ellipse(0,3,23,15,'#596346');for(let k=0;k<14;k++){const a=k*TAU/14;line([[Math.cos(a)*23,Math.sin(a)*14+3],[Math.cos(a+.3)*19,Math.sin(a+.3)*12+3]],'#a28f61',2);}
          for(const [x,y] of [[-9,1],[3,5],[7,-6]]){ellipse(x,y,6,8,'#e5d2a5');ellipse(x-2,y-2,2,3,'#f7e7c4');line([[x-2,y+2],[x+1,y],[x+3,y+3]],'#af9d77',.7);}
        }else if(v===4){
          rock(0,0,16,'#c18534');poly([[-9,-8],[1,-15],[8,-3],[3,8],[-8,4]],'#eec16b');line([[-4,-2],[3,1],[5,5]],'#6e602f',1);line([[1,0],[-2,6],[5,-5]],'#6e602f',1);
        }else{for(let k=0;k<10;k++)leaf(0,7,k*TAU/10,23+k%3*4,k%2?'#577c49':'#789853');ellipse(0,6,4,5,'#9c8057');}
      }else if(id==='industrial'){
        if(v===0){line([[-48,13],[-22,13],[-22,-10],[44,-10]],'#425d62',13);line([[-48,10],[-25,10],[-25,-13],[44,-13]],'#abc3bc',4);for(let x=-10;x<40;x+=15){box(x,-20,4,18,'#627e80');box(x,-20,4,2,'#d5d9bd');}ring(-24,8,10,'#ad7655',3);line([[-31,8],[-17,8]],'#e4b379',2);}
        else if(v===1){box(-30,-19,60,38,'#586b69');box(-27,-16,54,32,'#92a39a');for(let x=-24;x<28;x+=6)line([[x,-13],[x,13]],'#566b67',2);for(const x of [-28,25])for(const y of [-17,14])ellipse(x,y,1,1,'#e5dcad');}
        else if(v===2){ring(0,0,20,'#425e60',5);ring(0,0,13,'#a2b7aa',4);for(let k=0;k<4;k++){g.rotate(Math.PI/2);line([[0,0],[17,0]],'#667c70',2);}ellipse(0,0,4,4,'#ba8754');}
        else if(v===3){box(-26,-6,52,12,'#e0bf6b');for(let x=-25;x<20;x+=11)poly([[x,-6],[x+6,-6],[x+13,6],[x+7,6]],'#576863');}
        else if(v===4){for(let r=5;r<22;r+=4)ring(0,0,r,'#495f67',2);box(-4,-4,8,8,'#b09b77');line([[18,0],[29,6],[34,18]],'#475b61',3);}
        else{box(-20,-13,40,26,'#596c71');box(-17,-10,34,20,'#859a97');for(let x=-12;x<14;x+=7)box(x,-7,3,14,'#465f66');}
      }else if(id==='desert'){
        if(v===0){g.fillStyle='#dfc38d';g.beginPath();g.moveTo(-57,20);g.bezierCurveTo(-35,-40,29,-34,59,9);g.bezierCurveTo(11,-9,-12,0,-57,20);g.fill();line([[-47,13],[-22,-7],[4,-13],[30,-7]],'#f6ddb1',2);line([[-34,26],[-7,13],[24,15],[46,23]],'#b39469',1);}
        else if(v===1){for(let k=0;k<4;k++){poly([[-30+k*3,10-k*7],[-16+k,-4-k*7],[16-k,-7-k*7],[29-k*3,8-k*7]],['#af8660','#c69b6c','#d9b684','#eed0a0'][k]);}}
        else if(v===2){line([[-27,22],[-6,-26],[7,-26],[28,22]],'#8e8068',4);line([[-20,10],[19,10],[-10,-13],[12,-13],[-20,10]],'#bda67c',2);line([[-6,-26],[23,-32],[32,-24]],'#6e7260',4);ellipse(29,-26,6,4,'#b49a6e');}
        else if(v===3){for(let k=0;k<3;k++){ellipse(-12+k*13,k%2*9,7,10,'#a78e64');ring(-12+k*13,k%2*9,5,'#d6bc8c',1.5);}}
        else if(v===4){line([[-26,-10],[-8,-4],[0,8],[20,14]],'#a48862',1);line([[-8,-4],[2,-14],[23,-18]],'#a48862',1);line([[0,8],[-9,22]],'#a48862',1);}
        else for(let k=0;k<5;k++)rock(-18+k*9,Math.sin(k*2)*8,3+k%3,'#aa8c67');
      }else if(id==='snow'){
        if(v===0){ellipse(0,0,55,29,'#f3fbfd');ellipse(0,1,49,24,'#a6cadb');ellipse(-5,-3,35,17,'#bedee7');line([[-40,5],[-12,0],[0,-17],[7,4],[29,13],[39,8]],'#e9faff',1.8);line([[7,4],[-3,17]],'#7ca9c0',1);}
        else if(v===1){for(let k=0;k<4;k++){const x=k*10-17;poly([[x-8,10],[x-3,-21+k*5],[x+8,8]],'#8ebdd5');poly([[x-3,-21+k*5],[x+1,9],[x+8,8]],'#edfaff');}}
        else if(v===2){for(let k=0;k<6;k++){g.rotate(TAU/6);line([[0,0],[12,4],[30,1]],'#88b2ca',1);line([[12,4],[17,13]],'#a0c7d8',.7);}}
        else if(v===3){poly([[-28,4],[-18,-12],[9,-16],[28,0],[19,13],[-13,15]],'#accfdf');poly([[-28,1],[-17,-14],[9,-18],[28,-3],[16,9],[-13,11]],'#f3fbfa');}
        else if(v===4){ellipse(0,1,30,12,'#c4dce5');ellipse(-4,-2,25,10,'#eff9fa');}
        else{rock(-9,3,13,'#88a9b8');rock(11,-2,9,'#94b5c4');line([[-17,-3],[-11,-8],[-4,-9]],'#f6ffff',4);}
      }else if(id==='blizzard'){
        if(v===0){poly([[-54,17],[-18,-5],[3,-9],[40,-28],[52,-23],[18,0],[-2,5],[-43,27]],'#6e9ab7');line([[-55,16],[-18,-7],[1,-11],[40,-30]],'#f5fdff',5);line([[-41,23],[-3,4],[17,-1],[45,-23]],'#a7d4e7',2);}
        else if(v===1){box(-22,-16,44,30,'#718da4');box(-18,-13,36,24,'#a6bfcd');line([[-25,-16],[0,-20],[24,-16]],'#f5fcff',6);line([[0,-18],[0,-41],[12,-47]],'#688ba4',2);ring(13,-48,7,'#d4ecf6',2);box(-12,-7,10,6,'#7194af');box(4,-7,10,6,'#7194af');}
        else if(v===2){line([[0,20],[0,-21]],'#7b9caf',3);poly([[0,-21],[23,-17],[16,-9],[0,-13]],'#e9eff0');line([[0,-21],[23,-17]],'#aabfcb',1);}
        else if(v===3){for(let k=0;k<4;k++){g.strokeStyle=k%2?'#f2fbff':'#a4c7da';g.lineWidth=2;g.beginPath();g.moveTo(-35,k*6);g.quadraticCurveTo(-5,-14+k*5,35,-5+k*5);g.stroke();}}
        else if(v===4){poly([[-24,8],[-12,-12],[14,-10],[25,11]],'#88a7ba');line([[-22,4],[-10,-15],[13,-13],[23,7]],'#eefaff',5);line([[-6,-6],[2,7],[12,-3]],'#688eaa',2);}
        else for(let k=0;k<6;k++)line([[-28+k*8,8-k*2],[-14+k*8,2-k*2]],'#f5ffff99',1);
      }else if(id==='volcano'){
        if(v===0){const p=[[-52,-24],[-28,-18],[-15,1],[9,6],[22,25],[52,31]];line(p,'#483e49',16);line(p,'#c87860',9);line(p,'#edab73',4);line(p,'#ffe1a0',1);line([[-15,1],[-25,24],[-45,31]],'#d99769',3);}
        else if(v===1){ellipse(0,0,34,25,'#554b55');ellipse(0,-2,25,18,'#ac735f');ellipse(0,-2,18,12,'#e6a26d');ellipse(-2,-3,11,7,'#ffd196');for(let k=0;k<6;k++){const a=k*TAU/6;rock(Math.cos(a)*28,Math.sin(a)*19,6,'#64535a');}}
        else if(v===2){for(let k=0;k<5;k++){const x=k*10-20,y=k%2*8;poly([[x-7,y+5],[x-7,y-10],[x,y-15],[x+7,y-11],[x+7,y+5],[x,y+9]],'#574d59');poly([[x-7,y-10],[x,y-15],[x+7,y-11],[x,y-6]],'#8a747a');line([[x,y-6],[x,y+8]],'#9b7d7e',1);}}
        else if(v===3){box(-26,-13,52,26,'#544a52');for(let x=-21;x<23;x+=7){box(x,-10,3,20,'#ae8475');box(x,-8,2,16,'#db9e76');}}
        else if(v===4){for(let k=0;k<5;k++)rock(-18+k*9,Math.sin(k)*9,4+k%2*3,k%2?'#a97663':'#5e5059');}
        else{ellipse(0,0,24,13,'#9a807033');for(let k=0;k<8;k++)ellipse(Math.cos(k*2)*20,Math.sin(k*3)*10,1.5,1,'#e6c4a566');}
      }else if(id==='neon'){
        if(v===0){box(-48,-29,96,58,'#3c435b');for(let x=-42;x<44;x+=12)box(x,-25,6,50,'#bec6cb80');line([[-49,-32],[49,-32]],'#e9b1d5',2);line([[-49,32],[49,32]],'#82c8d5',2);}
        else if(v===1){box(-30,-18,60,36,'#39465c');box(-27,-15,54,30,'#785681');line([[-27,15],[-27,-15],[27,-15]],'#dfb4dc',2);for(let k=0;k<3;k++)box(-19+k*14,-8,7,16,['#eeaccb','#95d5e7','#b6b0e9'][k]);}
        else if(v===2){box(-25,-17,50,34,'#68718a');for(let x of [-12,12]){ring(x,0,9,'#343f58',3);for(let k=0;k<3;k++){g.save();g.translate(x,0);g.rotate(k*TAU/3);poly([[0,0],[7,-4],[6,3]],'#a9b5c5');g.restore();}}}
        else if(v===3){line([[-25,0],[23,0]],'#b3c9d1',3);poly([[23,0],[12,-9],[12,9]],'#b3c9d1');}
        else if(v===4){box(-20,-11,40,22,'#39465e');for(let x=-15;x<17;x+=6)box(x,-8,2,16,'#818fab');}
        else{box(-25,-15,50,30,'#50617b');line([[-20,9],[-20,-9],[20,-9],[20,9]],'#82c9dd',2);box(-12,4,24,2,'#ccb7df');}
      }else if(id==='cyberpunk'){
        if(v===0){for(let k=0;k<7;k++){const y=k*9-27;line([[-54,y],[-34,y],[-24,y-8],[20,y-8],[32,y+3],[52,y+3]],k%2?'#72c4ce88':'#b6a1d588',1.5);ellipse(52,y+3,2,2,'#c2e9e1');}box(-19,-26,38,40,'#293b53');box(-14,-21,28,30,'#678c9b');box(-10,-17,20,22,'#8bbcc0');}
        else if(v===1){poly([[0,-24],[22,-12],[22,12],[0,24],[-22,12],[-22,-12]],'#526680');ring(0,0,13,'#a3e7e2',2);ring(0,0,6,'#b4a4de',3);for(let k=0;k<6;k++){g.rotate(TAU/6);line([[17,0],[25,0]],'#a0d8d8',2);}}
        else if(v===2){for(let k=0;k<3;k++){box(-24+k*17,-22,13,44,'#263e55');for(let j=0;j<5;j++){box(-22+k*17,-18+j*8,9,4,'#7893b0');box(-22+k*17,-18+j*8,2,2,'#b2e9d5');}}}
        else if(v===3){for(let k=0;k<4;k++){ellipse(-16+k*11,4-k%2*10,5,9,'#708fac');ellipse(-16+k*11,-2-k%2*10,5,3,'#bfbbdc');}}
        else if(v===4){box(-24,-20,48,40,'#4e637775');for(let k=-18;k<21;k+=6){line([[k,-17],[k,17]],'#82a9b455',.6);line([[-21,k],[21,k]],'#82a9b455',.6);}line([[-22,4],[22,4]],'#a9dadb',2);}
        else{for(let k=0;k<3;k++)line([[-30,k*7],[-4,k*7],[8,-14+k*7],[30,-14+k*7]],['#829fd0','#90c7c7','#b9a2ce'][k],1.5);}
      }else if(id==='wasteland'){
        if(v===0){poly([[-42,9],[-28,-23],[21,-27],[42,-4],[29,23],[-20,26]],'#817767');line([[-35,7],[-12,0],[-1,-19],[3,8],[30,17]],'#bbaa87',2);line([[-12,0],[-22,19]],'#514e48',2);}
        else if(v===1){g.rotate(-.15);box(-32,-21,64,42,'#7e7665');box(-27,-17,54,34,'#a18f6e');box(-17,-12,25,23,'#756e5e');poly([[10,-12],[24,-8],[24,10],[10,12]],'#5f6960');line([[-23,-16],[17,15]],'#c3a77c',2);for(const x of [-26,21])for(const y of [-22,18])box(x,y,9,5,'#5f645b');}
        else if(v===2){for(let k=0;k<3;k++){ring(-12+k*13,-3+k%2*12,9,'#66685a',5);ring(-12+k*13,-3+k%2*12,5,'#ab9d7c',1);}}
        else if(v===3){ellipse(0,0,30,21,'#a4906d');ellipse(2,2,21,14,'#857d65');ellipse(4,4,12,8,'#75735f');line([[-24,-8],[-10,-18],[10,-19],[25,-9]],'#dcc8a1',2);}
        else if(v===4){for(let k=0;k<4;k++){g.save();g.translate(-18+k*11,k%2*10);g.rotate(k);poly([[-7,-8],[9,-5],[4,9],[-6,5]],k%2?'#a68163':'#808775');line([[-5,-5],[4,5]],'#ddbe93',1);g.restore();}}
        else{line([[-30,-10],[30,9]],'#837e66',3);line([[-26,5],[24,22]],'#958668',2);for(let x=-23;x<27;x+=10)line([[x,-14+x*.3],[x-3,12+x*.3]],'#b5a17c',2);}
      }else if(id==='rainforest'){
        if(v===0){ellipse(0,5,46,23,'#44685055');for(let k=0;k<7;k++){const a=k*TAU/7;g.strokeStyle='#9a956b';g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a+.3)*22,Math.sin(a+.3)*15,Math.cos(a)*44,Math.sin(a)*26);g.stroke();}ellipse(0,0,13,11,'#687653');ring(0,0,8,'#b7a879',1);}
        else if(v===1){for(let k=0;k<9;k++)leaf(0,0,k*TAU/9,34+k%3*4,k%2?'#537e59':'#799362');ellipse(0,1,4,4,'#b2a073');}
        else if(v===2){line([[-30,9],[29,-9]],'#526c52',16);line([[-31,4],[27,-14]],'#9b9d71',6);for(let k=0;k<5;k++)leaf(-22+k*11,3-k*3,k%2?1:-1,12,'#8eaa68');ellipse(30,-8,6,8,'#bcab7d');ring(30,-8,3,'#7f8760',1);}
        else if(v===3){ellipse(0,0,30,19,'#628f8266');for(const [x,y] of [[-12,0],[10,7],[7,-9]]){g.fillStyle='#92b77d';g.beginPath();g.moveTo(x,y);g.arc(x,y,9,.3,TAU-.3);g.closePath();g.fill();}flower(9,-10,'#eed0b7');}
        else if(v===4){for(let k=0;k<7;k++){leaf(-18+k*6,8,Math.sin(k),13,'#658955');flower(-18+k*6,-k%3*7,k%2?'#efc9ad':'#c1d5a0');}}
        else{for(let k=0;k<5;k++){g.save();g.rotate((k-2)*.5);line([[0,12],[0,-24]],'#b1bf8a',1);for(let j=0;j<6;j++){leaf(0,-18+j*5,-.9,8+j*.5,'#89a770');leaf(0,-18+j*5,.9,8+j*.5,'#a3bb7d');}g.restore();}}
      }else if(id==='mushroom'){
        if(v===0){for(const [x,y,r,c] of [[-28,10,18,'#d78375'],[4,-2,25,'#ba7988'],[31,15,13,'#d6ae68']]){ellipse(x,y+12,r*.8,5,'#537b6566');box(x-4,y-4,8,17,'#efddb0');ellipse(x,y-3,r,r*.5,c);ellipse(x-5,y-5,4,2.5,'#fff0ce');ellipse(x+7,y-2,3,2,'#fff0ce');line([[x-r+3,y+2],[x+r-3,y+2]],'#f7cbb0',1);}}
        else if(v===1){g.strokeStyle='#507e5c';g.lineWidth=8;g.beginPath();g.arc(0,10,29,Math.PI,TAU);g.stroke();for(let k=0;k<9;k++){const a=Math.PI+k*Math.PI/8;leaf(Math.cos(a)*29,10+Math.sin(a)*29,a,12,'#94b67c');}flower(-22,-8,'#eeb2b2');flower(24,-5,'#eadca7');}
        else if(v===2){for(let k=0;k<4;k++){box(-28+k*17,4-k*5,15,11,['#d5aa79','#b6be8a','#a6bac8','#c1a0b5'][k]);box(-28+k*17,4-k*5,15,3,'#f0dcaf');}}
        else if(v===3){ellipse(0,0,23,16,'#4e856c');ellipse(0,-3,23,14,'#98bd89');ellipse(0,-3,16,9,'#386b60');line([[-18,-9],[-10,-14],[6,-15]],'#cfdfad',2);}
        else if(v===4){ellipse(0,0,30,17,'#719e7555');for(let k=0;k<8;k++)flower(Math.cos(k*2)*23,Math.sin(k*2)*11,k%2?'#f0d8aa':'#e8afb5');}
        else{box(-20,13,40,6,'#a8896a');line([[-12,10],[12,5],[-12,0],[12,-5],[-12,-10]],'#d5c19a',3);box(-21,-16,42,7,'#ce8e7c');box(-18,-16,36,2,'#f7c7aa');}
      }else if(id==='heroes'){
        if(v===0){for(let k=0;k<6;k++){g.save();g.rotate(k*TAU/6);poly([[27,-13],[44,-18],[52,0],[44,18],[27,13]],'#6d819c');line([[32,-10],[44,-13],[48,0]],'#b2c8d8',2);g.restore();}ring(0,0,28,'#364c6b',8);ring(0,0,23,'#a9d3e1',3);poly([[0,-16],[15,9],[-15,9]],'#c2e4ea');poly([[0,-9],[8,5],[-8,5]],'#779db7');}
        else if(v===1){for(const [x,y] of [[-13,0],[13,0],[0,-22]]){poly([[x,y-15],[x+13,y-7],[x+13,y+7],[x,y+15],[x-13,y+7],[x-13,y-7]],'#788caa');line([[x-10,y-6],[x,y-12],[x+10,y-6]],'#c0d6e1',2);}}
        else if(v===2){line([[-22,-15],[22,15]],'#8fabc3',5);line([[-22,15],[22,-15]],'#8fabc3',5);for(let x of [-23,23])for(let y of [-16,16])ring(x,y,8,'#526b88',3);poly([[0,-13],[11,0],[0,15],[-11,0]],'#afc5d3');ellipse(0,-3,3,4,'#6996bd');}
        else if(v===3){poly([[-20,-18],[20,-18],[18,7],[0,25],[-18,7]],'#6e8fab');poly([[-14,-12],[14,-12],[12,5],[0,17],[-12,5]],'#b3d6dc');line([[0,-8],[0,10]],'#718ca4',3);}
        else if(v===4){for(let y of [-9,9]){line([[-34,y],[34,y]],'#6b8fab',5);line([[-29,y],[29,y]],'#b5dde2',1);}for(let x=-25;x<30;x+=12)box(x,-6,3,12,'#8eabc1');}
        else{ring(0,0,22,'#abc6d3',2);box(-5,-14,10,28,'#d4dde0');box(-14,-5,28,10,'#d4dde0');}
      }
}
