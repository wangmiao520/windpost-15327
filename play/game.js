/* Browser adapter. Replay positions are derived from the same fixed-step engine. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const E=window.Windpost,draw=window.Illustrator(document.querySelector('canvas'));
const clock=E.frameClock();
let masks=E.expand(window.MailRun),frames=[E.fresh()],failure=false;
const held=new Map(),fingers=new Map(),buttons=Array.from(document.querySelectorAll('[data-m]'));
const bindings={ArrowLeft:E.L,KeyA:E.L,ArrowRight:E.R,KeyD:E.R,ArrowUp:E.J,KeyW:E.J,Space:E.J,ShiftLeft:E.D,ShiftRight:E.D,KeyX:E.D};
let game=E.fresh(),fx=[],started=false,demo=false,playing=false,aim=false,rate=1,index=0;
let last=null,pending=0,mode='',beforeHelp=false,anim=0;
const state=()=>demo?frames[index]:game;
const delivered=s=>s.level+Number(s.phase!=='play');
const total=s=>s.level*3+E.count(s.stamps);
function setText(id,text){
  const el=$(id);if(el.textContent!==text)el.textContent=text;
}
function resetTime(){last=null;clock.reset();}
function mask(){
  let bits=0;
  for(const k of held.values())bits|=k;
  for(const k of fingers.values())bits|=k;
  return bits;
}
function highlight(){
  const bits=mask();
  for(const b of buttons)b.classList.toggle('active',!!(bits&Number(b.dataset.m)));
}
function clear(){
  held.clear();fingers.clear();pending=0;highlight();resetTime();
}
function focus(){ $('screen').focus({preventScroll:true}); }
function update(){
  const s=state(),stop=demo?!playing:!!mode;
  $('manual').hidden=demo;$('touch').hidden=demo;$('review').hidden=!demo;
  const icon=stop?'#go':'#pause';
  const use=$('pauseBtn').querySelector('use');
  if(use.getAttribute('href')!==icon)use.setAttribute('href',icon);
  $('pauseBtn').setAttribute('aria-label',stop?'继续':'暂停');
  $('demoBtn').querySelector('span').textContent=demo?'返回实玩':'通关回放';
  $('back').disabled=index===0;$('fwd').disabled=index===masks.length;
  setText('run',playing?'暂停':index===masks.length?'重播':'播放');
  $('scrub').value=index;
  setText('tick',index+' / '+masks.length);
  setText('stats','已投递 '+delivered(s)+' / 3 · 邮戳 '+total(s)+' / 9 · 失误 '+s.deaths);
  const replayTip=failure?(index===masks.length?'回到旗旁 · 保留了第一枚邮戳':'失误示范 · 第 220 步跌落，第 243 步回旗。'):
    (index===masks.length?'全程投递成功 · '+(index/60).toFixed(2)+' 秒':'拖动回放条定位，右下角显示本步按键。');
  setText('tip',demo?replayTip:
     aim?'虚线预测朝面向方向长按跳跃、不冲刺的轨迹。':'每站收齐三枚邮戳，送到红邮筒。长按跳得更高。');
}
function close(){
  mode='';$('overlay').hidden=true;clear();update();focus();
}
function sheet(kind,caption,title,lines,actions){
  clear();mode=kind;$('overlay').hidden=false;
  setText('caption',caption);setText('headline',title);
  $('copy').replaceChildren();$('actions').replaceChildren();
  for(const line of lines){const p=document.createElement('p');p.textContent=line;$('copy').append(p);}
  for(const [text,fn] of actions){
    const b=document.createElement('button');b.textContent=text;
    b.onclick=fn;$('actions').append(b);
  }
  $('actions').firstChild.focus({preventScroll:true});update();
}
function restart(){
  demo=false;playing=false;game=E.fresh();fx=[];started=false;anim=0;index=0;close();
}
function again(){
  const old=game;
  game=Object.assign(E.fresh(old.level),{stamps:old.stamps,ticks:old.ticks,deaths:old.deaths});
  fx=[];started=false;close();
}
function finish(){
  sheet('won','03 / 03　送达','最后一班，准时抵达',[
    '三封信全部送达，邮戳 '+total(game)+' / 9。',
    '模拟用时 '+(game.ticks/60).toFixed(2)+' 秒，失误 '+game.deaths+' 次。'
  ],[['重新出发',restart],['看通关回放',review]]);
}
function pause(){
  if(game.phase==='won'){finish();return;}
  const actions=[['继续',close]];
  if(game.phase==='play'&&!game.dead)actions.push(['回到本站起点',again]);
  actions.push(['从头开始',restart]);
  sheet('paused','休息站　/　0'+(game.level+1),E.levels[game.level].name,[
    '本站已收 '+E.count(game.stamps)+' / 3 枚邮戳。回本站起点会保留邮戳、用时和失误，重新激活沿途的旗。'
  ],actions);
}
function leaveHelp(){
  if(demo){playing=beforeHelp;close();}
  else if(game.phase==='won')finish();
  else if(beforeHelp)pause();else close();
}
function help(){
  if(mode==='guide'){leaveHelp();return;}
  beforeHelp=demo?playing:mode==='paused';playing=false;
  sheet('guide','飞行手册','三枚邮戳，一封信',[
    '用 ← → 或 A D 移动，空格或 ↑ 跳跃。轻点跳矮，按住跳高。X 或 Shift 向前冲刺，落地后恢复。',
    '风柱能把你托高。裂台踩上后只有 0.6 秒。避开尖刺，收齐金色邮戳，跑到红邮筒旁自动投递。',
    'R 回到最近的旗并记一次失误。漏戳可按 P，再选回到本站起点。H 预测落点，1× 可切换慢速。'
  ],[['知道了',leaveHelp]]);
}
function seek(n){
  index=E.clamp(n,0,masks.length);
  while(frames.length<=index){
    const k=frames.length-1;
    frames.push(E.step(E.snap(frames[k]),masks[k]));
  }
  if(index===masks.length)playing=false;
}
function loadExample(isFailure){
  failure=isFailure;masks=E.expand(failure?window.MailRetry:window.MailRun);frames=[E.fresh()];
  $('scrub').max=masks.length;setText('route',failure?'看通关':'看失误');
  seek(0);playing=true;clear();update();focus();
}
function review(){
  if(demo){demo=false;playing=false;close();if(game.phase==='won')finish();else pause();return;}
  demo=true;loadExample(false);close();
}
function toggle(){
  if(mode==='guide')leaveHelp();
  else if(demo){
    if(index===masks.length)seek(0);
    playing=!playing;clear();update();
  }else if(mode==='paused')close();else if(!mode)pause();
}
function single(n){
  if(mode)return;
  playing=false;seek(n);clear();update();
}
function speed(){
  rate=rate===1?.65:1;setText('speed',rate+'×');resetTime();focus();
}
function predict(){
  aim=!aim;$('aim').setAttribute('aria-pressed',String(aim));update();focus();
}
$('scrub').max=masks.length;$('scrub').oninput=e=>single(Number(e.target.value));
$('route').onclick=()=>{if(demo&&!mode)loadExample(!failure);};
$('back').onclick=()=>single(index-1);$('fwd').onclick=()=>single(index+1);
$('run').onclick=toggle;$('pauseBtn').onclick=toggle;
$('restart').onclick=restart;$('demoBtn').onclick=review;
$('guide').onclick=help;$('aim').onclick=predict;$('speed').onclick=speed;
function action(group,id,bit){
  if(!bit||demo||mode)return;
  if(!(mask()&bit))pending|=bit;
  group.set(id,bit);started=true;highlight();
}
// Some input methods expose virtual keys with no physical scan code.
function keyName(e){
  if(e.code && e.code!=='Unidentified')return e.code;
  const key=e.key||'';
  if(key===' '||key==='Spacebar')return 'Space';
  if(key==='Shift')return 'ShiftLeft';
  if(/^[a-z]$/i.test(key))return 'Key'+key.toUpperCase();
  const legacy={16:'ShiftLeft',27:'Escape',32:'Space',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight'};
  return legacy[e.keyCode]||(e.keyCode>=65&&e.keyCode<=90?'Key'+String.fromCharCode(e.keyCode):key);
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const k=keyName(e);
  if(k==='KeyP'||k==='Escape'){e.preventDefault();if(!e.repeat)toggle();return;}
  if(mode)return;
  if(e.target.tagName==='BUTTON'&&k==='Space')return;
  if(k==='KeyH'){if(!e.repeat)predict();return;}
  if(demo){
    if(e.target.tagName==='INPUT')return;
    if(k==='Space'||k==='ArrowLeft'||k==='ArrowRight'){
      e.preventDefault();if(k==='Space'){if(!e.repeat)toggle();}else single(index+(k==='ArrowRight'?1:-1));
    }
    return;
  }
  if(k==='KeyR'&&!e.repeat){E.retry(game);started=true;return;}
  if(!bindings[k])return;
  e.preventDefault();if(!e.repeat){focus();action(held,k,bindings[k]);}
});
window.addEventListener('keyup',e=>{held.delete(keyName(e));highlight();});
for(const b of buttons){
  b.onpointerdown=e=>{
    e.preventDefault();if(demo||mode)return;
    b.setPointerCapture(e.pointerId);focus();action(fingers,e.pointerId,Number(b.dataset.m));
  };
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{fingers.delete(e.pointerId);highlight();};
  b.oncontextmenu=e=>e.preventDefault();
}
function away(){
  clear();
  if(mode==='guide'){beforeHelp=!demo;return;}
  if(demo){playing=false;update();}
  else if(started&&!mode)pause();
}
window.addEventListener('blur',away);
document.addEventListener('visibilitychange',()=>{if(document.hidden)away();});
const tags={stamp:'邮戳 +1',flag:'已存档',spikes:'碰到尖刺',fall:'落入云海',next:'新一站',shard:'快跳！',sent:'信件送达'};
function effects(){
  for(const f of fx){
    f.x+=f.vx;f.y+=f.vy;f.life--;if(!f.label)f.vy+=.13;
  }
  fx=fx.filter(f=>f.life>0);
  for(const ev of game.events){
    if(ev==='next')fx=[];
    const label=tags[ev];
    if(label){
      setText('announce',label);
      fx.push({label,x:game.x,y:Math.max(98,Math.min(453,game.y-75)),vx:0,vy:-.55,life:44});
    }
    if(!['land','jump','dash','flag','stamp','sent','spikes','won'].includes(ev))continue;
    const big=['stamp','flag','sent','won'].includes(ev);
    for(let j=0;j<(big?18:7);j++){
      fx.push({x:game.x,y:game.y-(big?34:1),vx:Math.sin(j*2.4)*3,vy:-1.5-(j%4)*.64,
        life:big?30:14,size:4+j%4,color:big?['#fb9b46','#fff6c0','#fddb57'][j%3]:'#fff7de'});
    }
  }
}
function tick(){
  if(mode)return;
  if(demo){if(playing)seek(index+1);return;}
  anim++;
  if(!started)return;
  const input=mask()|pending;pending=0;
  E.step(game,input);effects();
  if(game.phase==='won')finish();
}
let lastDraw='';
function paint(ms){
  const seconds=last===null?0:(ms-last)/1000;last=ms;
  if(!mode&&(!demo||playing))clock.frame(seconds*rate,tick);
  const s=state(),t=demo?index:anim;
  const tag=[t,demo,aim,mode,playing,game.ticks,s.level,started,failure].join('/');
  if(lastDraw!==tag){
    draw(s,t,demo?[]:fx,{aim,demo,msg:s.phase==='won'?'三封信全部送达':''});
    if(demo||s.events.length||!lastDraw)update();
    lastDraw=tag;
  }
  requestAnimationFrame(paint);
}
update();requestAnimationFrame(paint);
})();
