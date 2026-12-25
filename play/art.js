/* Original vector scenery. The playfield is 1000×550 logical pixels. */
(function(){
'use strict';
const E=window.Windpost,{W,H,levels,pos,clamp}=E, TAU=Math.PI*2;
const ink='#163744',cream='#fff5cf',gold='#ffcc58';
const themes=[
 ['#3c98bd','#96dbdf','#ffeeae','#b8d8c7','#6baab1','#3e8190','#307368','#78ad66','#cbdb73','#ac6542'],
 ['#336aa6','#6ab7da','#ffdbb1','#acbfd0','#6397ba','#456996','#285673','#40a7a6','#a6deac','#965a4d'],
 ['#6b5792','#e28382','#ffce86','#e69e8f','#946c89','#624e79','#484363','#997762','#ffbf6a','#915046']
];
const rand=n=>{let k=Math.sin(n*8.9167+12.512)*45721.57;return k-Math.floor(k);};
const mix=(x,y,k)=>x+(y-x)*k;
function illustrator(canvas){
const main=canvas.getContext('2d',{alpha:false});let c=main;let pal,stage,route,anim;
function fill(col){c.fillStyle=col;c.fill();}
function line(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function ed(f,st,w){if(f)fill(f);if(st)line(st,w||1);}
function poly(a,f,st,w){
  c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  if(f)c.closePath();ed(f,st,w);
}
function rr(x,y,w,h,r,f,st,sw){c.beginPath();c.roundRect(x,y,w,h,r);ed(f,st,sw);}
function oval(x,y,w,h,f,st,sw){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);ed(f,st,sw);}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function grad(y,y2,colors){
  let g=c.createLinearGradient(0,y,0,y2);
  colors.forEach((q,i)=>g.addColorStop(i/(colors.length-1),q));return g;
}
function words(t,x,y,size,col,weight=700,align='center'){
  c.fillStyle=col;c.font=weight+' '+size+'px "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y);
}
function local(x,y,angle=0,sc=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(sc,sc);
}
function end(){c.restore();}
function stamp(x,y,r,lit=true){
  local(x,y,Math.PI/12,r/16);
  let a=[];
  for(let i=0;i<24;i++){let t=i*TAU/24,d=i%2===0?16.7:14;a.push(Math.cos(t)*d,Math.sin(t)*d);}
  poly(a,lit?'#ffd75b':'#214453',lit?'#7b4826':'#95b8ba',1.8);
  oval(0,0,11.3,11.3,lit?'#ee8e30':'#456575',lit?'#fff0a0':'#8cadac',1.4);
  c.rotate(-Math.PI/12);poly([-7,-.8,-.3,-7.3,7.8,-.9,3,-.5,1.6,6,-1.6,6,-3,-.5],lit?cream:'#8caaac');
  end();
}
function cloud(x,y,w,alpha){
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale(w/185,w/185);
  c.beginPath();c.moveTo(-98,0);c.bezierCurveTo(-92,-14,-67,-15,-49,-14);c.bezierCurveTo(-56,-33,-34,-48,-20,-41);
  c.bezierCurveTo(-12,-79,40,-70,45,-32);c.bezierCurveTo(63,-37,70,-22,71,-15);
  c.bezierCurveTo(87,-16,94,-7,99,-1);c.lineTo(76,3);c.lineTo(-65,3);c.closePath();
  fill('#fff8dc');rr(-78,8,48,4,2,'#fff8dc');rr(-19,7,76,3,1,'#fff8dc');end();
}
function peak(x,top,w,h,a,col,lite){
 local(x,top);c.globalAlpha=a;
 poly([-w,h,-.48*w,.43*h,-.41*w,.45*h,-.18*w,.13*h,0,0,.08*w,.14*h,.12*w,.10*h,.42*w,.45*h,.56*w,.42*h,w,h],col);
 poly([0,0,.08*w,.14*h,.12*w,.10*h,.42*w,.45*h,.56*w,.42*h,w,h,.24*w,h,.1*w,.62*h,.19*w,.6*h,-.05*w,.3*h],lite);
 poly([-.18*w,.13*h,0,0,.08*w,.14*h,.12*w,.10*h,.22*w,.224*h,.13*w,.2*h,.068*w,.23*h,-.01*w,.14*h,-.09*w,.205*h,-.07*w,.12*h,-.285*w,.267*h],'#fff2cb80');
 end();
}
function pine(x,y,h,col,shadow){
 local(x,y,0,h/70);box(-2,-24,4,25,col);
 poly([0,-75,-13,-46,-8,-47,-18,-28,-11,-30,-24,-8,22,-9,12,-28,19,-26,9,-46,13,-45],col);
 if(shadow)poly([0,-75,13,-45,9,-46,19,-26,12,-28,22,-9,4,-9,2,-43],shadow);
 end();
}
function tower(x,y,h,col,accent){
 local(x,y,0,h/120);
 poly([-16,0,-10,-88,10,-88,16,0],col);
 box(-14,-88,28,5,col);box(-12,-108,24,20,accent);
 for(let j=-11;j<12;j+=10)box(j,-108,2,20,col);
 poly([-19,-108,0,-124,19,-108],col);box(-1,-134,2,13,col);oval(0,-135,3,3,accent);
 for(let i=0;i<3;i++){rr(-4,-71+i*21,6,11,2,accent);}
 end();
}
function balloon(x,y,s,col){
 local(x,y,.05,s);
 poly([-14,18,-6,37,6,37,14,18],null,'#654b42',1.1);rr(-7,35,14,9,2,'#8a573b');
 c.beginPath();c.moveTo(-6,26);c.bezierCurveTo(-40,-9,-20,-33,0,-33);c.bezierCurveTo(20,-33,40,-9,6,26);c.closePath();fill(col);
 c.beginPath();c.moveTo(-2,26);c.bezierCurveTo(-18,-11,-9,-33,0,-33);c.bezierCurveTo(9,-33,18,-11,2,26);c.closePath();fill(cream);
 poly([-22,-6,-12,0,0,-5,12,0,22,-6],null,gold,2.2);rr(-8,23,16,5,2,'#8a573b');end();
}
const skyCache=[],vistaCache=[];
function buffer(w,h,paint){
 let b=document.createElement('canvas');b.width=Math.round(w*1.25);b.height=Math.round(h*1.25);
 const last=c;c=b.getContext('2d');c.scale(1.25,1.25);c.lineJoin='round';c.lineCap='round';paint();c=last;return b;
}
function skyline(cam){
  let u=stage;
  if(!skyCache[u])skyCache[u]=buffer(1340,H,()=>{
    box(0,0,1340,H,grad(0,404,[pal[0],pal[1],pal[2]]));
    let sx=775,sy=[144,123,173][u];
    let g=c.createRadialGradient(sx,sy,25,sx,sy,202);
    g.addColorStop(0,'#ffedadaf');g.addColorStop(1,'#ffddaa00');box(sx-205,sy-205,410,410,g);
    oval(sx,sy,49,49,'#fff4bf');oval(sx,sy,58,58,null,'#fff6cf88',1.6);
    for(let i=0;i<12;i++)cloud(i*134-65,150+rand(961+i)*125,88+rand(59+i)*170,.39);
    for(let i=0;i<12;i++)peak(140*i-32,147+rand(25*i+u+10)*152,140+rand(122+i)*105,321,.54,pal[4],pal[3]);
    for(let i=0;i<11;i++)cloud(i*148,268+rand(21+i)*128,200+rand(66+i)*134,.38);
  });
  c.drawImage(skyCache[u],-cam*.11,0,1340,H);
  for(let i=0;i<5;i++)cloud((i*357+70+anim*.045-cam*.092+343)%1785-286,105+rand(i+528)*98,117+rand(260+i)*81,.68);
  for(let i=0;i<4;i++)balloon(276+i*356-cam*.24,124+rand(718+i)*79+Math.sin(anim/68+i)*5,.5+rand(i+119)*.53,i%2?'#b55b46':'#c65336');
  if(!vistaCache[u])vistaCache[u]=buffer(2060,H,()=>{
    for(let i=0;i<15;i++){
      let x=i*160,y=253+rand(i+u*32)*116;
      peak(x,y,110+rand(237+i)*64,310,.72,pal[5],pal[4]);
      if(i%3===0){tower(x-4,y+27,55+rand(i)*38,pal[5],pal[2]);}
    }
    c.globalAlpha=.82;
    for(let i=0;i<18;i++){
      let x=i*128-22,y=366;
      box(x,y,132,8,pal[4]);box(x+3,y-6,130,3,pal[5]);
      for(let n=0;n<10;n++)box(x+13*n,y-6,2,7,pal[5]);
      c.beginPath();c.moveTo(x,y+8);c.lineTo(x+129,y+8);c.lineTo(x+129,H);c.lineTo(x+115,H);
      c.lineTo(x+115,y+70);c.bezierCurveTo(x+115,y+8,x+15,y+8,x+15,y+70);
      c.lineTo(x+15,H);c.lineTo(x,H);c.closePath();fill(pal[5]);
    }
    c.globalAlpha=1;
    for(let i=0;i<11;i++){
      let x=i*244-90,y=401+rand(i+7)*90;
      peak(x,y,135,190,.94,pal[6],pal[5]);
      for(let j=-5;j<6;j++)pine(x+j*14,y+18+Math.abs(j*14),25+rand(i*31+j)*57,pal[6],pal[5]);
    }
    box(0,346,2060,204,grad(346,550,['#fce9c200','#e6f2e560']));
  });
  c.drawImage(vistaCache[u],-cam*.39,0,2060,H);
  for(let i=0;i<8;i++)cloud(260*i-105-cam*.4+Math.sin(i+anim/130)*8,470+rand(i+53)*126,290+rand(i+52)*242,.71);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
    let x=1176-(j*264+i*20+anim*.42+cam*.2)%1340,y=102+rand(j+14)*95-i*7;
    const f=Math.sin(anim*.134+i*.7)*4;poly([x-7,y-f,x,y,x+6,y-3-f],null,'#224454ad',1.65);
  }
}
function pennant(x,y,active){
  local(x,y);poly([0,0,0,-76],null,ink,4);poly([-1,-74,-1,0],null,'#fde1a1',1);
  const f=Math.sin(anim*.12)*3;
  poly([1,-73,26,-72+f,45,-63,34,-55,43,-46,19,-50+f,1,-48],active?'#e14b3c':'#ece4c7',ink,1.7);
  if(active)poly([9,-61,14,-56,23,-66],null,cream,3);else oval(15,-61,4.4,4.4,'#748283');
  oval(0,-78,4.2,4.2,gold,ink,1.6);end();
}
function mailbox(x,y,open){
 local(x,y);box(-15,-19,30,17,'#1c4a50');rr(-23,-6,46,6,2,ink);
 rr(-21,-62,42,47,7,'#bc3637',ink,2.5);rr(-23,-69,46,19,8,'#ef5945',ink,2.5);rr(-12,-59,24,5,2,ink);
 rr(-11,-43,22,14,2,cream);poly([-11,-43,0,-35,11,-43],null,'#9a4227',1.5);
 poly([17,-63,17,-88],null,ink,3);poly([17,-85,34,-85,34,-75,17,-75],open?'#ffce5b':'#ef433a',ink,1.6);
 if(open){let d=Math.sin(anim/11)*4;poly([-7,d-97,0,d-89,7,d-97],null,cream,4);}
 end();
}
function slab(p,i,state){
 const x=pos(p,state.time),w=p.w,y=p.y,kind=p.type,cr=state.broken[i];
 if(kind==='rail'){
   poly([p.x+w/2,y+14,p.to+w/2,y+14],null,'#203f47cc',4);
   for(const t of [p.x,p.to]){oval(t+w/2,y+14,8,8,cream,ink,2.5);oval(t+w/2,y+14,3,3,ink);}
 }
 local(x,y);
 if(cr<0){
   c.setLineDash([7,7]);rr(1,2,w-2,16,4,null,'#fff4cece',2);c.setLineDash([]);
   rr(1,7,(1+cr/138)*(w-2),4,2,'#fff3abbc');end();return;
 }
 if(kind==='rail'||kind==='shard'){
   let base=kind==='rail'?'#227c89':'#a45a33';
   if(cr>0)c.translate(Math.sin(anim*1.92)*1.8,0);
   rr(0,0,w,23,6,base,ink,2);
   for(let n=0;n<3;n++)rr(7+n*(w-14)/3,4,(w-14)/3-2,9,2,kind==='rail'?'#e9d8a8':'#efab5f');
   rr(2,0,w-4,5,2,'#ffe5a6');
   if(kind==='rail'){
     for(let n of [16,w-16]){oval(n,19,8,8,ink);oval(n,19,3,3,gold);}
     poly([w/2-11,11,w/2+10,11],null,ink,2);poly([w/2-7,7,w/2-12,11,w/2-7,15],null,ink,2);poly([w/2+7,7,w/2+12,11,w/2+7,15],null,ink,2);
   }else{
     for(let n of [w*.34,w*.65])poly([n,0,n-5,8,n+3,13,n-2,23],null,'#603329',3.6);
     if(cr>0){rr(0,-7,w,4,2,ink);rr(0,-7,w*cr/36,4,2,'#ff6046');}
   }
 }else{
   const seed=i*17+stage;
   const height=48+w*.28;
   if(i%2===0){
     for(let n=0;n<3;n++){let dx=n*17+14;pine(dx,-2,29+rand(seed+n)*46,pal[6],pal[7]);}
   }
   const shape=[1,5,w-1,5,w-7,32,.83*w,height*.59,.73*w,height*.58,.59*w,height*.95,.47*w,height,.38*w,height*.7,.25*w,height*.8,.21*w,height*.52,.09*w,height*.5];
   poly(shape,pal[5],ink,2);
   c.save();c.clip();
   for(let j=0;j<7;j++){
     let a=j*w/6,b=(j+1)*w/6;
     poly([a-13,10,b-5,12,b+12,height,a+6,height],['#244352','#38616b','#48747d','#2f525e','#38606e','#496f71'][j%6]);
     poly([a-10,22,b-5,21,a+8,51+rand(6+j)*43],'#142f3e65');
   }
   end();
   rr(0,1,w,21,6,pal[9],ink,2);
   for(let j=6;j<w-10;j+=21)rr(j,5,15,11,2,'#ea9a54');
   rr(0,-2,w,12,5,pal[7],ink,2.5);rr(2,-2,w-4,5,3,pal[8]);
   for(let j=7;j<w-5;j+=13){
     let size=rand(j+seed)*11;
     if(j%3)poly([j,-1,j-5,-size,j,-size*.67,j+4,-size-1,j+3,-1],pal[7]);
     if(j%4===0){box(j,-7-size,2,size+6,pal[6]);oval(j+1,-7-size,3.4,3.2,j%5===0?'#f17347':'#ffe7ac');}
     if(j%6===0)poly([j,10,j+1,28,j+6,34,j+8,47],null,pal[6],2.5);
   }
 }
 end();
}
function pilot(x,y,face,t,air,running,flying,dead){
 local(x,y,dead?(23-dead)*.24:0,1);
 c.scale(face,1);if(dead)c.globalAlpha=clamp(dead/14,0,1);
 let kick=air?4:running?Math.sin(t*.52)*5:0;
 let bob=air?0:running?-Math.abs(Math.sin(t*.52))*2.2:Math.sin(t*.105);
 for(const a of [-1,1]){
   local(a*5,-5+Math.min(0,a*kick),kick*a*.08);
   rr(-4,-4,10,9,4,'#6c4328',ink,1.7);rr(-4,1,10,3,1,'#d58d45');end();
 }
 c.translate(0,bob);
 const tail=Math.sin(t*.28)*3;
 poly([-4,-18,-20,-18+tail,-32,-22+tail,-29,-17,-35,-14,-24,-10+tail,-6,-12],'#d74432',ink,1.4);
 rr(-16,-22,13,14,3,'#ab6737',ink,2);rr(-15,-22,11,5,2,gold);
 oval(0,-15,11,10,'#ef9f31',ink,2.1);
 poly([-6,-9,0,-20,7,-9],cream);
 rr(-11,-24,21,8,3,'#d54135',ink,1.7);
 oval(0,-32,15,14,'#fff2ce',ink,2);
 poly([10,-34,22,-30,10,-27],'#ffb43f',ink,1.6);
 c.beginPath();c.moveTo(-15,-31);c.bezierCurveTo(-18,-53,13,-55,15,-35);c.lineTo(3,-35);c.lineTo(-9,-27);c.closePath();ed('#9b4f27',ink,1.9);
 poly([-7,-44,1,-40,7,-44],null,'#fed17c',2);
 rr(-14,-36,23,5,1,ink);
 oval(-11,-31,5.7,6.1,'#eeb968',ink,1.8);
 oval(7,-34,7,7,'#b9e9df',ink,2);
 if(Math.round(t)%216<6)poly([5,-34,10,-34],null,ink,1.5);
 else {oval(8,-33,2.3,3.5,ink);oval(9,-35,1,1,'white');}
 const flap=flying?-1:air?Math.sin(t*.27)*.7:0;
 local(-4,-16,.12+flap);oval(-2,0,7.4,4.9,cream,ink,1.5);end();end();
}
function upwind(b){
 const [x,y,w,h]=b;
 let v=grad(y,h,['#6fffe200','#68ffe876','#51cbc9ab','#afffec00']);
 box(x,y,w,h-y,v);
 for(let i=0;i<18;i++){
  const frac=(rand(i+6)+anim/112)%1;
  const dx=x+8+(w-16)*rand(i+33)+Math.sin(frac*4)*10;
  const y2=mix(h,y,frac);
  local(dx,y2);c.globalAlpha=.67*Math.sin(frac*Math.PI);
  poly([0,0,0,24+rand(53+i)*52],null,cream,1.85);
  if(i%3===0)poly([-5,7,0,0,5,7],null,cream,2.5);end();
 }
 for(let i=0;i<3;i++){
   local(x+w*.5,y+(h-y)*.62-i*16-anim%20*.2);
   poly([-16,6,0,-3,16,6],null,'#1b726e',6);poly([-16,6,0,-3,16,6],null,'#fffae4',3.25);end();
 }
}
function render(s,t,fx,flags){
  stage=s.level;pal=themes[stage];route=levels[stage];anim=t;
  const cam=clamp(s.x-315,0,route.width-W);
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineJoin='round';c.lineCap='round';
  skyline(cam);
  local(-cam,0);
  for(const b of route.breezes)upwind(b);
  route.places.forEach((p,i)=>{
    if(p.x+p.w<cam-180||p.x>cam+W+50)return;
    slab(p,i,s);
    if(i===route.flag)pennant(p.x+36,p.y,s.flag);
    if(i===route.places.length-1)mailbox(route.end,p.y,s.stamps===7);
  });
  for(const [x,y,w] of route.brambles){
    let n=Math.round(w/14);let d=w/n;
    for(let j=0;j<n;j++){
      let a=x+j*d;
      poly([a-1,y,a+d*.5,y-24,a+d+1,y],'#ee564d',ink,2);
      poly([a+3,y-4,a+d*.5,y-20,a+d*.5,y-4],'#ffbf87');
    }
    rr(x-2,y-4,w+4,6,2,'#8e302b',ink,1.7);
  }
  route.marks.forEach(([x,y],i)=>{
    if(s.stamps&(1<<i))return;
    let lift=Math.sin(t*.095+i)*3;
    const l=c.createRadialGradient(x,y,4,x,y,37);l.addColorStop(0,'#fed960c2');l.addColorStop(1,'#ffce4f00');
    box(x-38,y-38,76,76,l);
    stamp(x,y+lift,16);
    let a=(t*.04+i*4)%TAU;let j=x+Math.cos(a)*22,h=y+Math.sin(a)*22+lift;
    poly([j-4,h,j-1,h-1,j,h-5,j+1,h-1,j+4,h,j+1,h+1,j,h+5,j-1,h+1],cream);
  });
  if(flags.aim&&!s.dead&&s.ground>=0&&s.phase==='play'){
    const g=E.snap(s);g.prev&=~E.J;
    const k=g.facing>0?E.R:E.L;
    for(let i=0;i<63;i++){
      E.step(g,k|E.J);
      if(i%3===1)oval(g.x,g.y-5,2.8,2.8,cream,'#163c4c',1.15);
      if(g.dead||g.ground>=0||g.phase!=='play'){
        oval(g.x,g.y-3,10,4,g.dead?'#eb4c3e':gold,ink,1.6);break;
      }
    }
  }
  const {x,y}=s;
  if(s.ground>=0&&!s.dead)oval(x,y-1,16,3.5,'#202d365e');
  if(s.dash>0)for(let j=0;j<4;j++){
    let ox=x-s.facing*(21+rand(t+j)*36),oy=y-16-j*5;
    poly([ox,oy,ox-s.facing*(17+j*8),oy],null,j%2?cream:'#79ebdc',2.5);
  }
  pilot(x,y,s.facing,t,s.ground<0,Math.abs(s.vx)>.6,s.dash>0,s.dead);
  for(const f of fx){
    local(f.x,f.y);c.globalAlpha=clamp(f.life/11,0,1);
    if(f.label){
      const w=f.label.length*15+26;
      rr(-w/2,-14,w,27,9,'#163947f2');words(f.label,0,0,14,cream);
    }else{c.rotate(f.life*.22);rr(-3,-2,f.size,3.4,1,f.color);}
    end();
  }
  end();
  // Postmarks, station and time remain independent of the world camera.
  rr(20,19,171,46,23,'#103341eb');
  oval(44,42,17,17,gold);
  words('0'+(stage+1),44,42,14,ink,900);
  words(route.name,72,41,19,cream,800,'left');
  rr(203,19,122,46,23,'#103341eb');
  for(let i=0;i<3;i++)stamp(227+i*37,42,13,!!(s.stamps&(1<<i)));
  let mins=Math.floor(s.ticks/3600),secs=Math.floor(s.ticks/60)%60;
  rr(802,19,115,45,23,'#103341eb');
  oval(824,42,9,9,null,'#c6dfda',1.6);poly([824,36,824,42,828,44],null,'#c6dfda',1.6);
  words(String(mins).padStart(2,'0')+' : '+String(secs).padStart(2,'0'),872,41.7,17,cream,700);
  rr(20,487,108,39,19,'#103341e6');
  for(let i=0;i<2;i++)poly([35+i*9,501,40+i*9,506.5,35+i*9,512],null,s.ready?gold:'#83a3a7',3.25);
  words(s.ready?'冲刺就绪':'落地充能',87,507,14,s.ready?cream:'#c4dadd');
  let tip=flags.msg;
  if(s.phase==='sent')tip='投递成功  ·  下一站 '+levels[s.level+1].name;
  else if(s.locked)tip='还差 '+(3-E.count(s.stamps))+' 枚邮戳，回头寻找或从本关起点再跑';
  else if(s.dead)tip='准备重新出发';
  else if(!tip){
    const tipSpot=route.tips.find(([tx])=>Math.abs(s.x-tx)<136);
    if(tipSpot)tip=tipSpot[1];
    else if(s.time<240&&stage===0)tip='收齐三枚金色邮戳，送往红邮筒';
  }
  if(tip){
    let w=tip.length*16+48;
    rr(500-w*.5,487,w,39,19,'#103341ed');words(tip,500,506.3,15,cream,650);
  }
  if(flags.demo){
    const keys=['←','→','跳','冲'];
    rr(791,487,190,39,19,'#103341ef');words('回放',818,506,14,gold);
    for(let i=0;i<4;i++){
      const down=s.prev&(1<<i);rr(842+i*33,494,29,25,6,down?gold:'#315266');words(keys[i],856+i*33,506,14,down?ink:cream);
    }
  }else{
    rr(815,501,161,11,5,'#143d4eab');
    rr(820,504,151*clamp(s.x/route.end,.01,1),5,3,gold);
    oval(820+151*clamp(s.x/route.end,.01,1),506.5,5.8,5.8,cream,ink,1.8);
    poly([971,511,971,488,985,492,971,497],null,ink,2);poly([972,489,982,492,972,495],'#ef5145');
  }
}
return render;
}
window.Illustrator=illustrator;
})();
