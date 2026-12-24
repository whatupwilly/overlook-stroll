// On iPhone the visual viewport can be a magnified and panned subsection of
// the layout viewport, even when the game has opted out of page zoom.
export function measureView(vv,w,h){
 const scale=vv?.scale>0&&Number.isFinite(vv.scale)?vv.scale:1
 const valid=vv?.width>0&&vv.height>0
 return {
   width:valid?Math.round(vv.width*scale):w,
   height:valid?Math.round(vv.height*scale):h,
   left:valid?vv.offsetLeft||0:0,top:valid?vv.offsetTop||0:0,
   scale:valid?scale:1
 }
}

export function gameViewport(stage,panel,onChange){
 const vv=window.visualViewport
 const root=document.documentElement
 let prev,frame=0
 function fit(force=false){
   const v=measureView(vv,window.innerWidth,window.innerHeight)
   if(!v.width||!v.height)return
   if(!force&&prev&&Object.keys(v).every(k=>prev[k]===v[k]))return
   const {width,height,left,top,scale}=v
   const style=root.style
   style.setProperty('--screen-width',width+'px')
   style.setProperty('--screen-height',height+'px')
   style.setProperty('--fit',1/scale)
   style.setProperty('--screen-x',left+'px')
   style.setProperty('--screen-y',top+'px')
   // A modal dialog is in the browser top layer, outside the transformed stage.
   panel.style.left=(left+width/(2*scale))+'px'
   panel.style.top=(top+height/(2*scale))+'px'
   onChange(prev&&(prev.scale!==scale||Math.abs(prev.width-width)>30))
   prev=v
 }
 function schedule(){
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;fit()})
 }
 for(const type of ['resize','scroll','scrollend'])vv?.addEventListener(type,schedule,{passive:true})
 for(const type of ['pageshow','resize','orientationchange','focus'])window.addEventListener(type,schedule)
 document.addEventListener('visibilitychange',schedule)
 document.addEventListener('touchend',schedule,{passive:true})
 // Avoid native pinch on the play surface. Pointer events remain independent,
 // so a thumb on the joystick can be combined with look, run and jump.
 const prevent=e=>{if(e.cancelable)e.preventDefault()}
 for(const type of ['gesturestart','gesturechange','gestureend']){
   document.addEventListener(type,prevent,{capture:true,passive:false})
 }
 stage.addEventListener('touchmove',e=>{if(e.touches.length>1)prevent(e)},{passive:false})
 stage.addEventListener('wheel',e=>{if(e.ctrlKey)prevent(e)},{passive:false})
 fit()
 return {refresh:()=>fit(true),get scale(){return prev?.scale||1}}
}
