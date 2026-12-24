import {gameViewport} from './viewport.js'
import {createWorld} from './world.js'
import {directions,destinations} from './wayfinding.js'
import {nearest,along,total,street,end,doorYaw,onWalk,courtPosition,where,onFront,galenHome,galenDoor,lookout,length,closestLink} from './trail.js'
import {portrait} from './portraits.js'
import {svg,icon} from './icons.js'
import {routeMap} from './minimap.js'

const $=id=>document.getElementById(id), PI=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t), turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const panel=$('panel'),canvas=$('game')
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon))
let world,snap=true,dirty=true,running=false,drag=null,stick=null,jx=0,jy=0,keys={},toastTimer,shot=null
let auto=false,progress=null,arrived=false,selected=0,jumpT=0
const people=['Girl · 7','Girl · 9','Woman','Man']
let plan=null,goal=null
const s={third:true}
const stop=(id)=>{const d=destinations[id];return [d.point.x,d.point.z,d.yaw,d.pitch,false,false,true]}
const spawns={
 garden:[-4.28,5.68,-1.16,-.245],
 tub:[-4.07,4.29,-PI/2,-.21],sauna:[-5.94,1.85,-PI/4,-.10],
 lawn:[2,16,-.45,-.15], deck:[1.39,-2.77,PI/2,-.09,true],
 door:[1.01,-3.54,0,-.035],side:[2.94,-1.09,PI/2,-.05],slider:[7.86,-3.59,0,-.05,true],
 house:[36.5,-7.89,0,-.14,false,true],gate:[12.23,16.1,PI,-.115],
 galen:[galenHome.x,galenHome.z,PI,-.066,false,false,true],
 entrance:stop('galen'),trail:stop('trail'),ridge:stop('ridge'),tennis:stop('tennis'),
 finish:[end.x,end.z,doorYaw,-.018,false,false,true],
 porch:[courtPosition(0,10.65).x,courtPosition(0,10.65).z,doorYaw,.04,false,false,true]
}
const spots=[['galen','Galen frontage','house'],['trail','Galen trailhead','trail'],['ridge','Ridge overlook','peak'],['tennis','Tennis courts','ball'],['finish','247 Tiburon Ct','house'],['gate','Driveway gate'],['house','Inside the house'],['garden','Spa garden','lawn'],['tub','Hot tub'],['sauna','Sauna'],['deck','Upper deck'],['door','Courtyard door','door']]
function notify(msg,ico='check',ms=2800){
 clearTimeout(toastTimer)
 $('toast').innerHTML=icon(ico)+msg;$('toast').hidden=false
 toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
function place(id,away=false){
 const [x,z,a,pitch,deck=false,inside=false,outside=false]=spawns[id]
 const yaw=away?(id==='door'?2.28:a+PI):a
 Object.assign(s,{x,z,yaw,face:yaw,pitch,deck,inside,outside,air:0,lift:0,sit:0,door:0,spa:null,moving:false})
 shot=null;jumpT=0;progress=null;auto=false;plan=null;goal=null;arrived=id==='finish'||id==='porch'
 snap=dirty=true;release()
 if(!s.third&&arrived)s.pitch=id==='finish'?.051:.107
}
function enter(id){
 const veil=$('curtain')
 veil.hidden=false;veil.onanimationend=()=>veil.hidden=true
 if(id==='exit')place('entrance',true)
 else if(id==='yard')place('slider',true)
 else place('house')
}
function spot(){
 if(shot||jumpT||auto)return null
 const near=(x,z,r)=>Math.hypot(s.x-x,s.z-z)<r
 if(s.spa==='tub')return ['out','Hop out','tub']
 if(s.spa==='sauna')return ['out','Leave sauna','sauna']
 if(s.inside){
   if(near(36.5,-5.17,2.98))return ['exit','Exit to Galen','door']
   if(near(36.5,-14.88,1.97))return ['yard','Go to yard','lawn']
   return null
 }
 if(s.outside){
   if(onFront(s.x,s.z)&&s.z> -14.4)return ['entrance','Go inside','house']
   if(near(galenHome.x,galenHome.z,4.25))return ['toward','Front door','door']
   if(onWalk(s.x,s.z))return ['home','Go home','house']
   return near(end.x,end.z,10)?['porch','Front walk','door']:null
 }
 if(!s.deck){
   const tub=Math.hypot(s.x+6.47,s.z-4.287),sauna=Math.hypot(s.x+7.23,s.z-.553)
   if(sauna<2.62&&sauna<tub)return ['sauna','Enter sauna','sauna']
   if(tub<2.92)return ['tub','Jump in','tub']
   if(near(1.01,-4.42,1.46))return ['door','Go inside','house']
   if(near(3.84,-1.09,1.34))return ['side','Go inside','house']
 }else if(near(7.98,-4.44,1.48))return ['slider','Go inside','house']
 return null
}
function action(){
 const action=spot()?.[0]
 if(!action)return
 if(action==='home')return place('garden')
 if(action==='porch')return place('porch')
 if(action==='toward')return begin('galen')
 if(['exit','yard','door','side','slider','entrance'].includes(action))return enter(action)
 const leaving=action==='out',kind=leaving?s.spa:action,hot=kind==='tub'
 const target=leaving?spawns[kind]:hot?[-6.47,4.287]:[-7.25,.385]
 const face=hot?PI/2:3*PI/4
 shot={kind,leaving,t:0,duration:hot?1.05:1.62,x:s.x,z:s.z,u:target[0],v:target[1],yaw:s.yaw,pitch:s.pitch,face,
   to:leaving?spawns[kind][2]:s.third?(hot?-1.48:-PI/4):face,down:leaving?-.15:s.third?(hot?-.29:-.015):-.06}
 if(!leaving)s.spa=kind
 if(hot&&leaving)world.splash(s.x,s.z)
 s.face=leaving?face:hot?-PI/2:-PI/4
 release();dirty=true
}
function spaStep(dt){
 const a=shot,t=a.t=Math.min(1,a.t+dt/a.duration),hot=a.kind==='tub'
 const step=hot?t:clamp((t-.19)/.59,0,1),travel=smooth(step)
 s.x=mix(a.x,a.u,travel);s.z=mix(a.z,a.v,travel)
 s.yaw=turn(a.yaw,a.to,smooth(t));s.pitch=mix(a.pitch,a.down,smooth(t))
 s.sit=smooth(clamp(((a.leaving?1-t:t)-(hot?.69:.65))/.31,0,1))
 if(hot){
   s.air=Math.sin(PI*t);s.lift=6.35*t*(1-t)
   if(t>.64)s.face=a.face
   if(!a.leaving&&t>.839&&!a.splashed){world.splash(s.x,s.z);a.splashed=true}
 }else{
   s.door=Math.min(1,t*5,(1-t)*5)
   s.lift=.27*Math.sin(step*PI)
   if(t>.54)s.face=a.face
 }
 if(t>=1){shot=null;s.air=s.lift=s.door=0;s.sit=a.leaving?0:1;if(a.leaving){s.spa=null;s.face=s.yaw}if(a.recenter)resetView()}
}
function jump(){
 if(shot||jumpT)return
 if(spot()?.[0]==='tub'||s.spa)return action()
 jumpT=.001;dirty=true
}
function syncCamera(){
 $('view').textContent=s.third?'3rd person':'1st person'
 $('camera').setAttribute('data-mode',s.third?'3P':'1P')
 $('camera').setAttribute('aria-label',s.third?'Switch to first person':'Switch to third person')
}
function camera(){
 if(shot)return
 s.third=!s.third
 if(s.spa){
   s.yaw=s.third?(s.spa==='tub'?-1.48:-PI/4):s.face
   s.pitch=s.third?(s.spa==='tub'?-.29:-.015):-.05
 }
 syncCamera();snap=dirty=true
}
function defaultTarget(){
 if(!s.outside)return 'finish'
 const a=closestLink(s.x,s.z)
 if(length(s,lookout)<5||length(s,end)<14)return 'galen'
 return a.gap<nearest(s.x,s.z).gap?'ridge':'finish'
}
function begin(id,classic=false){
 if(!s.outside){
    if(id==='finish'||id==='gate'||id==='galen')place('gate')
    else place('entrance',true)
 }
 plan=directions(s,id,classic)
 goal=id;progress=0;auto=true;arrived=false;dirty=true
 shot=null;jumpT=0;s.air=s.lift=0;lastLook=-1e5
}
function toggleGuide(){
 if(auto){auto=false;dirty=true;return}
 if(plan&&progress!==null){auto=true;lastLook=-1e5;dirty=true;return}
 const id=defaultTarget()
 begin(id,id==='finish')
}
function guide(dt){
 const {target,total,at}=plan,dest=destinations[target]
 const speed=!s.outside?3.9:onFront(s.x,s.z)?2.57:running?12:5.8
 progress=Math.min(total,progress+dt*speed)
 const a=at(progress),b=at(Math.min(total,progress+4.7))
 s.x=a.x;s.z=a.z;s.outside=!(a.z<20.5&&a.z>12&&Math.abs(a.x-12.23)<2.18)
 s.face=turn(s.face,a.yaw,1-Math.exp(-dt*7.2))
 if(!drag&&performance.now()-lastLook>1800){
   const framing=smooth(clamp((progress-total+Math.min(total,16))/Math.min(total,14),0,1))
   const look=turn(Math.atan2(b.x-a.x,a.z-b.z),dest.yaw,framing)
   s.yaw=turn(s.yaw,look,1-Math.exp(-dt*4))
   s.pitch=mix(s.pitch,mix(target==='ridge'?-.054:-.105,dest.pitch,framing),1-Math.exp(-dt*4))
 }
 if(progress>=total)finish(target)
}
function finish(target='finish'){
 const dest=destinations[target]
 if(auto){s.face=dest.yaw;if(performance.now()-lastLook>1800){s.yaw=dest.yaw;s.pitch=dest.pitch}}
 auto=false;arrived=target==='finish';progress=goal=plan=null
 notify(target==='finish'?'You made it to 247 Tiburon Ct!':dest.title,dest.icon,2350)
 if(!['finish','ridge'].includes(target))return
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let j=0;j<42;j++){
  const leaf=document.createElement('span')
  leaf.className='confetti'
  leaf.style.cssText='left:'+Math.random()*100+'%;background:'+['#ffda64','#f77a69','#79d5a8','#f9ae56','#fef1b1'][j%5]+';animation-delay:'+Math.random()*.8+'s;animation-duration:'+(1.8+Math.random()*1.4)+'s'
  $('stage').appendChild(leaf)
  leaf.onanimationend=()=>leaf.remove()
 }
}
function location(){
 if(s.inside)return s.z< -10.6?s.x<36?'Playroom':'Kitchen':s.x<36.8?'Living room':'Dining room'
 if(s.outside)return where(s.x,s.z)
 if(s.deck)return 'Upper deck'
 if(s.spa)return s.spa==='sauna'?'Sauna':'Hot tub'
 if(s.z>14&&s.x>9.5)return 'Driveway gate'
 if(s.z>12)return 'Upper lawn'
 if(s.z<-.48)return 'At the house'
 if(s.x<-.4&&s.z<10.5)return 'Spa garden'
 return 'Oak courtyard'
}
function updateHUD(){
 const name=location()
 if(name!==$('location').textContent)$('location').textContent=name
 const prompt=spot()
 $('action').hidden=!prompt
 if(prompt&&$('verb').textContent!==prompt[1]){$('verb').textContent=prompt[1];$('actIcon').innerHTML=svg(prompt[2])}
 const next=defaultTarget()
 const name2=auto?'Pause stroll':plan?'Continue stroll':next==='ridge'?'Walk to ridge':next==='galen'?'Walk home':'Guided stroll'
 if(name2!==$('stroll').textContent){
  $('stroll').textContent=name2;$('play').innerHTML=svg(auto?'pause':plan?'play':next==='ridge'?'peak':'trail')
 }
 $('route').hidden=!plan
 if(plan){
   $('dest').textContent=destinations[goal].title
   $('distance').style.width=100*progress/plan.total+'%'
   const to=plan.at(Math.min(plan.total,progress+7))
   $('arrow').style.transform='rotate('+(Math.atan2(to.x-s.x,s.z-to.z)-s.yaw)+'rad)'
   const text=Math.ceil(plan.total-progress)+' m left'
   if($('left').textContent!==text)$('left').textContent=text
 }
 $('jump').hidden=!!s.spa||!!shot
 $('run').hidden=!!s.spa||!!shot
}
// Recover the whole play area without losing the current place or route.
const screenFit=gameViewport($('stage'),panel,changed=>{if(changed)release();dirty=true})
function resetView(){
 release()
 screenFit.refresh()
 if(shot){shot.recenter=true;return}
 s.third=true
 if(s.spa){
   s.yaw=s.spa==='tub'?-1.48:-PI/4
   s.pitch=s.spa==='tub'?-.29:-.015
 }else{
   s.yaw=s.face
   s.pitch=s.outside?-.105:-.15
 }
 lastLook=-1e5
 syncCamera()
 snap=dirty=true
 notify('View reset','reset',1300)
}
function show(title,html){
 release();$('heading').textContent=title;$('content').innerHTML=html
 panel.showModal();panel.scrollTop=0
}
function close(){panel.close();dirty=true}
function choose(){
 show('Choose a character','<div class="grid">'+people.map((n,i)=>'<button class="card" aria-pressed="'+(i===selected)+'"><span>'+portrait(i)+'</span>'+n+(i===selected?icon('check'):'')+'</button>').join('')+'</div>')
 document.querySelectorAll('.card').forEach((b,i)=>b.onclick=()=>{
   world.cast(i);selected=i;$('head').innerHTML=portrait(i);close();snap=true
 })
}
function places(){
 let preview=plan
 const map=()=>routeMap(s.outside?s:null,preview?preview.points:[])
 const jumpList=spots.map(([id,label,ico])=>'<button class="location" data-id="'+id+'">'+icon(ico||id)+label+'</button>').join('')
 const walks=['ridge','finish','trail','tennis','galen','gate']
 const choices=walks.map(id=>'<button class="location" data-walk="'+id+'">'+icon(destinations[id].icon)+destinations[id].title+'</button>').join('')
 show('Places','<div id="map">'+map()+'</div><div class="switch"><button id="jumpTab" aria-pressed="true">Jump to</button><button id="walkTab" aria-pressed="false">Walk to</button></div><div id="jumps" class="grid">'+jumpList+'</div><div hidden id="walks"><div class="grid">'+choices+'</div><button class="prime" id="take"></button></div>')
 function pick(id){
   const src=s.outside?s:['ridge','trail','tennis'].includes(id)?galenDoor:{x:12.23,z:16.1}
   preview=directions(src,id,id==='finish'&&(!s.outside||defaultTarget()==='finish'))
   $('map').innerHTML=map()
   document.querySelectorAll('[data-walk]').forEach(b=>b.setAttribute('aria-pressed',id===b.dataset.walk))
   $('take').innerHTML=icon('trail')+'Start walk · '+Math.round(preview.total)+' m'
   $('take').onclick=()=>{close();begin(id,id==='finish'&&defaultTarget()==='finish')}
 }
 function tab(walk){
   $('jumps').hidden=walk;$('walks').hidden=!walk
   $('jumpTab').setAttribute('aria-pressed',!walk);$('walkTab').setAttribute('aria-pressed',walk)
   if(walk)pick(goal||'ridge')
   else {preview=plan;$('map').innerHTML=map()}
 }
 $('jumpTab').onclick=()=>tab(false);$('walkTab').onclick=()=>tab(true)
 document.querySelectorAll('[data-walk]').forEach(b=>b.onclick=()=>pick(b.dataset.walk))
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{close();place(b.dataset.id)})
}
function help(){
 const rows=[['drag','Look','Drag the view or use arrow keys.'],['reset','Reset view','Tap the target or press R to return to third person.'],['run','Move','Use the joystick or W A S D. Tap Run or hold Shift.'],['jump','Jump','Tap Jump or press Space.'],['tub','Interact','Walk up to the spa or a door. Tap the prompt or press E.'],['user','Switch','C for characters, V for camera.'],['trail','Stroll','Follow the route or take over by moving. Use Places to choose a walk or jump to a spot.']]
 show('How to play',rows.map(([ic,title,body])=>'<div class="pair">'+icon(ic)+'<b>'+title+'</b><span>'+body+'</span></div>').join('')+'<p>Leave through the Galen front door or the driveway gate. Follow Galen to the white posts for the trails, tennis courts and ridge. The two paths back to Tiburon Court form a loop.</p><p>This game imagines the rooms and approximates the streets and trails. Use a trail map for real outings.</p>')
}
$('close').onclick=close;panel.onclick=e=>{
 if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}}
panel.onclose=()=>{release();dirty=true;document.activeElement.blur()}
$('choose').onclick=choose;$('places').onclick=places;$('help').onclick=help
$('camera').onclick=camera;$('reset').onclick=resetView;$('jump').onclick=jump;$('action').onclick=action
$('follow').onclick=toggleGuide
$('run').onclick=()=>{running=!running;$('run').setAttribute('aria-pressed',running)}
$('head').innerHTML=portrait(selected);syncCamera()
let lastLook=-1e5
function release(){keys={};drag=stick=null;jx=jy=0;$('knob').style.transform=''}
function look(u,v){
 s.yaw+=u;s.pitch=clamp(s.pitch+v,-1.04,.74)
 if(s.third&&s.spa){
  const sauna=s.spa==='sauna',a=sauna?-PI/4:-1.48,r=sauna?.29:1.12
  s.yaw=clamp(s.yaw,a-r,a+r);s.pitch=clamp(s.pitch,sauna?-.28:-.89,sauna?.24:.18)
 }
 lastLook=performance.now();dirty=true
}
canvas.onpointerdown=e=>{
 if(drag||shot)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
}
canvas.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return
 const scale=3.7*screenFit.scale/Math.min(875,Math.max(canvas.clientWidth*.8,canvas.clientHeight*.67))
 look((e.clientX-drag.x)*scale,(drag.y-e.clientY)*scale*.84)
 drag.x=e.clientX;drag.y=e.clientY
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
const pad=$('stick')
pad.onpointerdown=e=>{
 if(stick||shot)return
 pad.setPointerCapture(e.pointerId)
 let b=pad.getBoundingClientRect()
 stick={id:e.pointerId,x:b.x+b.width/2,y:b.y+b.height/2,r:b.width*.324}
 pad.onpointermove(e)
}
pad.onpointermove=e=>{
 if(e.pointerId!==stick?.id)return
 let x=e.clientX-stick.x,y=e.clientY-stick.y,r=Math.max(stick.r,Math.hypot(x,y))
 jx=x/r;jy=y/r
 $('knob').style.transform='translate('+jx*stick.r*screenFit.scale+'px,'+jy*stick.r*screenFit.scale+'px)'
}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
 if(stick?.id===e.pointerId){stick=null;jx=jy=0;$('knob').style.transform=''}
}
window.addEventListener('keydown',e=>{
 if(panel.open||!world||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 if(!e.repeat)({Space:jump,KeyE:action,KeyV:camera,KeyR:resetView,KeyC:choose,KeyM:places,KeyH:help,KeyG:toggleGuide})[e.code]?.()
 keys[e.code]=true
})
window.addEventListener('keyup',e=>keys[e.code]=false)
window.addEventListener('blur',release)
window.addEventListener('orientationchange',release)
window.addEventListener('pageshow',()=>{release();screenFit.refresh();prev=performance.now()})
document.addEventListener('visibilitychange',()=>{release();dirty=true;prev=performance.now()})
const key=k=>keys[k]?1:0
function movement(dt){
 const u=key('KeyD')-key('KeyA')+jx,v=key('KeyW')-key('KeyS')-jy,n=Math.hypot(u,v)
 const h=key('ArrowRight')-key('ArrowLeft'),p=key('ArrowUp')-key('ArrowDown')
 if(h||p)look(dt*2.34*h,dt*1.5*p)
 if(n>.08&&plan){auto=false;plan=goal=progress=null;dirty=true}
 if(auto)guide(dt)
 else if(n>.08&&!s.spa){
   const a=s.yaw,speed=(running||keys.ShiftLeft||keys.ShiftRight)?(s.outside?7.4:s.inside?3.25:4.55):s.outside?2.55:1.88
   const d=dt*speed/Math.max(1,n),x=Math.cos(a)*u+Math.sin(a)*v,z=Math.sin(a)*u-Math.cos(a)*v
   s.face=Math.atan2(x,-z)
   world.walk(s,d*x,d*z)
   if(s.inside&&Math.abs(s.x-36.5)<.79&&s.z>-5.63&&z>0)enter('exit')
   else if(s.outside&&onFront(s.x,s.z)&&s.z> -11.8&&z>0)enter('entrance')
   else if(!s.inside&&!s.outside){
      const door=spot()?.[0]
      if((door==='door'||door==='slider')&&s.z< -4.046&&z<0||door==='side'&&s.x>3.53&&x>0)enter(door)
   }
   if(s.outside&&!arrived&&Math.hypot(s.x-end.x,s.z-end.z)<4.2)finish()
   if(arrived&&!onWalk(s.x,s.z)&&Math.hypot(s.x-end.x,s.z-end.z)>10)arrived=false
   if(!s.outside&&s.z<15)progress=null
 }
 if(jumpT){
   jumpT=Math.min(1,jumpT+dt/.69)
   s.lift=(s.inside||s.deck||s.z<0?1.67:2.96)*jumpT*(1-jumpT)
   s.air=Math.sin(jumpT*PI)
   if(jumpT===1)jumpT=s.air=s.lift=0
 }
 return n>.08||h||p||auto||jumpT
}
let prev=performance.now(),drawn=0,drawnAt=0,tail=0,slow=0
function frame(now){
 requestAnimationFrame(frame)
 const raw=(now-prev)*.001,dt=clamp(raw,0,auto?.34:shot?.204:.126)
 prev=now
 if(panel.open||document.hidden)return
 const x=s.x,z=s.z
 const active=shot?(spaStep(dt),true):movement(dt)
 let speed=snap?0:Math.min(4.2,Math.hypot(s.x-x,s.z-z)/Math.max(dt,.0001))
 if(shot?.kind==='tub')speed=0
 if(raw>.064&&raw<2&&s.moving&&++slow%6===0)world.optimize()
 if(active||drag||dirty||snap)tail=.42
 else tail=Math.max(0,tail-dt)
 s.moving=!!(active||drag||tail>.29)
 if(tail<=0&&now-drawn<(world.soft?280:s.spa?33:65))return
 drawn=now
 updateHUD()
 world.render(s,Math.min(.26,(now-drawnAt)*.001),speed,snap);drawnAt=now
 dirty=snap=false
}
function locationHash(){
 const tag=window.location.hash
 const destinations={'#galen':'galen','#front':'entrance','#trail':'trail','#ridge':'ridge','#tennis':'tennis'}
 return destinations[tag]|| (tag==='#247'?'finish':tag==='#porch'?'porch':tag==='#gate'?'gate':'garden')
}
window.addEventListener('hashchange',()=>{if(world){if(panel.open)close();place(locationHash())}})
function start(){
 try{
  world=createWorld(canvas)
  place(locationHash())
  updateHUD();world.render(s,0,0,true)
  $('loading').hidden=true
  prev=performance.now();requestAnimationFrame(frame)
 }catch(e){
  console.error(e)
  $('message').textContent='The 3D view couldn’t start. '+e.message
  document.querySelector('.loadLine').hidden=true
 }
}
requestAnimationFrame(()=>requestAnimationFrame(start))
