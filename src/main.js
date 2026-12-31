{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function rail(el,prev,next){let x0,s0,on=0;const step=()=>el.children[1].offsetLeft-el.children[0].offsetLeft;const go=n=>el.scrollBy({left:n*step(),behavior:still?'auto':'smooth'});
prev.onclick=()=>go(-1);next.onclick=()=>go(1);
el.addEventListener('keydown',e=>{if(e.key=='ArrowRight'){e.preventDefault();go(1)}if(e.key=='ArrowLeft'){e.preventDefault();go(-1)}});
el.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse')return;on=1;x0=e.clientX;s0=el.scrollLeft});
addEventListener('pointermove',e=>{if(!on)return;el.style.scrollSnapType='none';el.classList.add('drag');el.scrollLeft=s0-(e.clientX-x0)});
addEventListener('pointerup',()=>{if(!on)return;on=0;el.classList.remove('drag');el.style.scrollSnapType=''});
const upd=()=>{prev.disabled=el.scrollLeft<4;next.disabled=el.scrollLeft>el.scrollWidth-el.clientWidth-4};el.addEventListener('scroll',upd);new ResizeObserver(upd).observe(el)}
document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>$('.menu').open=false));
addEventListener('keydown',e=>{if(e.key=='Escape')$('.menu').open=false});
let left=0;// left edge of the visible scene; phones show a narrower slice of the road
const fit=new ResizeObserver(()=>{const w=$('#scene').clientWidth,k=585*w/350;left=w<800?682-k/2:Math.max(0,720-230*w/$('#scene').clientHeight);$('#scene').setAttribute('viewBox',w<800?`${left} -107 ${k} 585`:'0 0 1440 460')});fit.observe($('#scene'));
// The road scene loops: something is in the way, the truck senses it, warns the driver, brakes, then drives on.
// Rounds alternate between a stopped SUV and a pedestrian or cyclist crossing.
// Positions are in drawing units and times in seconds. K is the truck's size next to the SUV.
const me=$('#me'),lead=$('#lead'),walker=$('#walker'),cyclist=$('#cyclist'),cone=$('#cone'),beep=$('#beep'),waves=beep.querySelectorAll('.wave'),glass=me.querySelector('.glass'),pause=$('#pause'),K=1.2;
const body=me.querySelector('.body');
const SUV=0,WALK=1,BIKE=2,rounds=[SUV,WALK,SUV,BIKE];
const TRUCK=2.3,GO=6.5,LOOP=10.2,WARN=.9,V=420,D=120,X0=-260,END=540,HIT=TRUCK+(END-D-X0)/V,STOP=HIT+2*D/V;
// Hard braking pitches the nose down, then the truck rocks back as it stops
const dive=t=>t<HIT?0:t<STOP?3.4*clamp((t-HIT)/.12):3.4*Math.exp(-5*(t-STOP))*Math.cos(10*(t-STOP));
const set=(el,a)=>{for(const k in a)el.setAttribute(k,a[k])};
const vis=(el,on)=>el.setAttribute('visibility',on?'visible':'hidden'),clamp=n=>Math.min(1,Math.max(0,n));
// Drive from a to b at speed v, braking over the last d units
const stopAt=(t,a,b,v,d)=>{const t1=(b-d-a)/v,t2=2*d/v;if(t<t1)return a+v*Math.max(t,0);const u=Math.min(t-t1,t2);return b-d+v*u-v*u*u/(2*t2)};
const away=t=>130*Math.max(t,0)**2,brake=(el,on)=>el.querySelector('.brake').setAttribute('fill',on?'#ff4a32':'#b5392c');
// Sensor color: 0 green, 1 amber, 2 red
const GAR=[[79,191,122],[255,176,46],[238,68,48]];
const heat=h=>{const i=Math.min(1,Math.floor(h)),f=h-i;return`rgb(${GAR[i].map((c,n)=>Math.round(c+(GAR[i+1][n]-c)*f))})`};
function show(t,kind){
const leave=GO+(kind?0:.5),x=stopAt(t-TRUCK,X0,END,V,D)+away(t-leave),p=t>leave?3:t>HIT?2:t>HIT-WARN?1:0;
let ahead=Infinity;
vis(lead,kind==SUV);vis(walker,kind==WALK);vis(cyclist,kind==BIKE);
if(kind==SUV){ahead=stopAt(t,-230,790,380,240)+away(t-GO);set(lead,{transform:`translate(${ahead} 318)`});brake(lead,t>2&&t<GO)}
else{// Cross from the center line to the grass
const el=kind==WALK?walker:cyclist,u=clamp((t-1.6)/4.9),px=800+u*(kind==WALK?18:70),swing=Math.sin(t*7)*24*(u>0&&u<1);
if(t<leave)ahead=px-(kind==WALK?12:40);
set(el,{transform:`translate(${px} ${412-u*84}) scale(${1.05-u*.12})`,opacity:clamp((t-1.2)/.5)*clamp((8.6-t)/.8)});
if(kind==WALK){const[a,b]=el.querySelectorAll('.leg');set(a,{transform:`rotate(${swing} 0 -31)`});set(b,{transform:`rotate(${-swing} 0 -31)`});set(el.querySelector('.arm'),{transform:`rotate(${swing} 0 -52)`})}
else set(el.querySelector('.leg'),{transform:`rotate(${swing/3} -9 -43)`})}
const c=heat(p==3?2-2*clamp((t-leave)/.8):clamp((t-HIT+WARN+.5)/.5)+clamp((t-HIT+.4)/.4));
set(me,{transform:`translate(${x+200-200*K} ${318+67*(1-K)}) scale(${K})`});brake(me,p==2);set(body,{transform:`rotate(${dive(t)} 102 51)`});
set(cone,{d:`M198 36L${198+Math.min(Math.max(20,ahead-x-200)/K,230)} 8V60Z`,fill:c});
vis(beep,t>HIT-WARN&&t<HIT+.9);set(beep,{transform:`translate(${Math.max(0,(left+10-x)/K-47)})`});
// The chime: sound waves ripple outward and the cabin windows pulse with them
const beat=(t-HIT+WARN)%.45/.45;waves.forEach((w,i)=>set(w,{opacity:beat>i*.2&&beat<.8?1:.12}));set(glass,{fill:t>HIT-WARN&&t<HIT+.9&&beat<.6?'#ffd27a':'#e4f3fa'})}
if(still){show(GO-.1,SUV);pause.hidden=true}
else{let t=TRUCK,n=0,last=0,paused=false,onscreen=true;
const tick=now=>{if(!paused&&onscreen){t+=Math.min((now-last)/1e3,.1);if(t>LOOP){t-=LOOP;n=(n+1)%rounds.length}show(t,rounds[n])}last=now;requestAnimationFrame(tick)};
new IntersectionObserver(e=>onscreen=e[0].isIntersecting).observe($('#scene'));
pause.onclick=()=>{paused=!paused;document.body.classList.toggle('hold',paused);pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');pause.querySelector('path').setAttribute('d',paused?'M6 3.5l11 6.500-11 6.500z':'M5 4h3.500v12H5zM11.500 4H15v12h-3.500z')};
show(t,SUV);requestAnimationFrame(tick)}
// Project drawings only move while their card is on screen
const cards=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)));document.querySelectorAll('.card').forEach(c=>cards.observe(c));
rail($('#wr'),$('#wp'),$('#wn'));rail($('#pr'),$('#pp'),$('#pn'));
// The career car stays put while the road scrolls under it, so its wheels turn with the distance covered
const road=$('#pr'),spokes=document.querySelectorAll('.car .spokes');
road.addEventListener('scroll',()=>spokes.forEach(w=>w.setAttribute('transform',`rotate(${road.scrollLeft/8.7*57.3%360})`)));
}
