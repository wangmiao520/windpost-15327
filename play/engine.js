/* Windpost. Simulation only. All distances in world px, time in ticks at 60 Hz. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.Windpost=api;
})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const W=1000,H=550,L=1,R=2,J=4,D=8;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const quant=x=>Math.round(x*10000)/10000;
const approach=(x,y,d)=>x<y?Math.min(x+d,y):Math.max(x-d,y);
const land=(x,y,w,type='fixed',extra={})=>({x,y,w,type,...extra});
const rail=(x,y,w,to,period)=>land(x,y,w,'rail',{to,period});
const shard=(x,y,w)=>land(x,y,w,'shard');
function world(name,tag,places,marks,flag,brambles,breezes,tips){
  const last=places[places.length-1];
  return {name,tag,places,marks,flag,brambles,breezes,tips,end:last.x+last.w-62,width:last.x+last.w+60};
}
const levels=[
  world('松针港','暖流始发',[
    land(-60,415,320),land(343,363,157),land(602,310,153),
    land(950,385,222),land(1304,310,151),land(1570,362,153),
    land(1929,323,200),land(2240,399,275)
  ],[[422,317],[1380,264],[2032,277]],3,[[1604,362,58]],[],
  [[115,'按住右移，空格起跳'],[632,'越过宽谷时按 X 冲刺'],[1320,'起跳躲开尖刺']]),
  world('鲸帆高架','顺风航道',[
    land(-60,420,305),land(330,376,140),land(600,201,163),
    rail(836,276,142,995,208),land(1160,318,218),
    shard(1480,272,132),land(1760,350,135),land(2035,189,182),
    land(2390,305,278)
  ],[[686,155],[1543,226],[2123,143]],4,[[1251,318,41]],[[455,150,176,472],[1885,143,178,464]],
  [[258,'进入风柱后继续向右'],[806,'随缆车靠岸'],[1370,'裂台停留 0.6 秒就会碎开']]),
  world('晚霞总局','最后一班',[
    land(-60,414,295),shard(349,362,117),rail(566,310,126,710,180),
    land(916,334,186),land(1265,170,146),land(1574,265,205),
    rail(1930,322,134,2105,206),shard(2320,248,133),
    land(2624,345,161),land(2955,186,153),land(3278,257,294)
  ],[[406,316],[1332,124],[2390,202]],5,[[983,334,50],[2681,345,51],[3370,257,48]],
  [[1091,110,190,426],[2772,133,196,431]],
  [[156,'踩到裂台立刻准备下一跳'],[727,'靠岸前留一次冲刺'],[1940,'看准裂台上的邮戳']])
];
function pos(p,t){
  if(p.type!=='rail')return p.x;
  const u=(t%p.period)/p.period;
  return quant(p.x+(p.to-p.x)*(1-Math.abs(2*u-1)));
}
function snap(s){
  return {...s,broken:s.broken.slice(),events:[]};
}
const count=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1);
function resetBody(s,checkpoint){
  const g=levels[s.level],i=checkpoint?g.flag:0,p=g.places[i];
  Object.assign(s,{x:checkpoint?p.x+40:86,y:p.y,vx:0,vy:0,facing:1,ground:i,
    dash:0,ready:true,late:6,buffer:0,wind:false,dead:0,broken:g.places.map(()=>0)});
}
function resetStage(s,i){
  s.level=i;s.time=0;s.stamps=0;s.flag=false;s.locked=0;s.phase='play';s.wait=0;
  resetBody(s,false);
}
function fresh(i=0){
  if(!Number.isInteger(i)||!levels[i])throw Error('Invalid route');
  const s={ticks:0,deaths:0,prev:0,events:[]};resetStage(s,i);return s;
}
function lose(s,why){
  s.deaths++;s.dead=23;s.ground=-1;s.dash=0;s.wind=false;
  s.vx=s.vy=0;s.events.push(why);
}
function retry(s){
  if(s.phase!=='play'||s.dead)return;
  s.events=[];lose(s,'retry');
}
function step(s,input=0){
  s.events=[];
  if(s.phase==='won')return s;
  const g=levels[s.level];
  const edge=(~s.prev)&input;
  s.prev=input;s.ticks++;
  if(s.phase==='sent'){
    if(--s.wait===0){resetStage(s,s.level+1);s.events.push('next');}
    return s;
  }
  const t=s.time++;
  if(s.locked)s.locked--;
  if(s.dead){
    if(--s.dead===0){resetBody(s,s.flag);s.events.push('respawn');}
    return s;
  }
  for(let n=0;n<s.broken.length;n++){
    if(s.broken[n]>0 && --s.broken[n]===0){
      s.broken[n]=-138;s.events.push('crack');
      if(s.ground===n)s.ground=-1;
    }else if(s.broken[n]<0)++s.broken[n];
  }
  if(s.ground>=0){
    const p=g.places[s.ground];
    s.x+=pos(p,s.time)-pos(p,t);s.late=6;
  }else if(s.late>0)s.late--;
  const dir=Number(!!(input&R))-Number(!!(input&L));
  if(dir&&!s.dash)s.facing=dir;
  s.buffer=(edge&J)?7:Math.max(0,s.buffer-1);
  if(!s.dash&&s.buffer&&(s.ground>=0||s.late>0)){
    s.vy=-13.7;s.late=0;s.ground=-1;s.buffer=0;s.events.push('jump');
  }
  if((edge&D)&&s.ready&&!s.dash){
    s.dash=10;s.ready=false;s.ground=-1;s.late=0;
    s.vy=0;s.vx=s.facing*13.5;s.events.push('dash');
  }
  s.wind=g.breezes.some(([x,y,w,h])=>s.x>x&&s.x<x+w&&s.y>y&&s.y<h);
  const oldY=s.y;
  if(s.dash){
    if(--s.dash===0)s.events.push('coast');
  }else{
    s.vx=approach(clamp(s.vx,-6,6),dir*5.65,dir?(s.ground>=0?1.42:.82):(s.ground>=0?1.46:.5));
    if(!(input&J) && s.vy< -5.6 && !s.wind)s.vy=-5.6;
    if(s.wind){s.vy=clamp(s.vy-1.58,-8.5,9);}
    else s.vy=Math.min(17,s.vy+.695);
  }
  s.x=quant(clamp(s.x+s.vx,13,g.width-35));
  s.y=quant(s.y+s.vy);
  if(s.y<34){s.y=34;s.vy=0;}
  let hit=-1;
  if(s.vy>=0 && !s.dash){
    for(let i=0;i<g.places.length;i++){
      if(s.broken[i]<0)continue;
      const p=g.places[i],left=pos(p,s.time);
      if(s.x+10>left&&s.x-10<left+p.w&&oldY<=p.y&&s.y>=p.y){
        if(hit<0||p.y<g.places[hit].y)hit=i;
      }
    }
  }
  if(hit>=0){
    const p=g.places[hit];
    if(s.ground!==hit && s.vy>2.1)s.events.push('land');
    s.y=p.y;s.vy=0;s.ready=true;s.late=6;
    if(p.type==='shard'&&s.broken[hit]===0){s.broken[hit]=36;s.events.push('shard');}
    if(hit===g.flag&&!s.flag){s.flag=true;s.events.push('flag');}
  }
  s.ground=hit;
  if(s.y>H+50){lose(s,'fall');return s;}
  if(g.brambles.some(([x,y,w])=>s.x+8>x&&s.x-8<x+w&&s.y>y-21&&s.y<y+27)){
    lose(s,'spikes');return s;
  }
  g.marks.forEach(([x,y],i)=>{
    if(!(s.stamps&(1<<i)) && (s.x-x)**2+(s.y-21-y)**2<=48**2){
      s.stamps|=1<<i;s.events.push('stamp');
    }
  });
  if(hit===g.places.length-1&&s.x>=g.end-20){
    if(s.stamps!==7){
      if(!s.locked){s.locked=104;s.events.push('locked');}
    }else{
      s.phase=s.level===2?'won':'sent';s.wait=45;
      s.events.push(s.phase);s.vx=0;
    }
  }
  return s;
}
function trace(s){return [s.level,s.ticks,s.time,s.x,s.y,s.ground,s.stamps,s.flag?1:0,s.deaths,s.phase].join('|');}
function expand(rle){
  if(!Array.isArray(rle)||rle.length>36000)throw Error('Replay format');
  const out=[];
  for(const row of rle){
    if(!Array.isArray(row)||row.length!==2||!row.every(Number.isInteger)||row[0]<0||row[0]>15||row[1]<1||out.length+row[1]>36000)throw Error('Replay input');
    for(let i=0;i<row[1];i++)out.push(row[0]);
  }
  return out;
}
function frameClock(){
  let accum=0;
  return {reset:()=>{accum=0;},frame(sec,fn){
    accum+=Math.max(0,Math.min(.15,sec))*60;
    let n=0;
    while(accum>=1-1e-8){accum-=1;fn();n++;}
    return n;
  }};
}
return {W,H,L,R,J,D,levels,fresh,pos,step,retry,trace,snap,count,expand,frameClock,clamp};
});
