import {ground,rim,stair,left,right,H} from './garden.js'
import {stairHeight,stairBounds} from './stair-asset.js'
import {Dk,onDeck,floorHeight} from './deck.js'
import {permitted,outsideHeight} from './trail.js'
export function physics(K,I){
 function solid(x,y,z,r,inside=false,body=false){
  if(!inside&&Math.hypot(x-5,z-5)<1.12+r&&y<4.6)return true
  for(let b of (inside?I:K).blocks){
   if(y>=b.Y-.01||y+(body?1.76:.045)<=b.y+.015)continue
   if(x>b.x-r&&x<b.X+r&&z>b.z-r&&z<b.Z+r)return true
  }
  return false
 }
 function height(s){
  return s.inside?0:s.outside?outsideHeight(s.x,s.z):stairHeight(s.x,s.z)??(s.deck?floorHeight(s.x):ground(s.x,s.z))
 }
 function can(x,z,s){
  let r=.21
  if(s.inside)return x>30.12&&x<42.88&&z> -14.9&&z< -5.22&&!solid(x,0,z,r,true,true)
  if(s.outside)return permitted(x,z)
  if(z>20.34)return Math.abs(x-12.23)<2.18
  const prev=height(s),y=stairHeight(x,z)
  if(y!==null){
    if(Math.abs(y-prev)>.21)return false
    if(z<.1&&z>-.35&&(x<stairBounds.left+.27||x>stairBounds.right-.27))return false
    return !solid(x,y,z,r,false,true)
  }
  if(s.deck){if(!onDeck(x,z))return false}
  else{
   if(x<left+.31||x>right-.32||z<(x<0?-.56:x>Dk.right?Dk.returnZ-.18:Dk.back+.36))return false
   if(!stair(x)&&x<9.7&&Math.abs(z-rim(x))<.25)return false
   if(Math.abs(x-9.7)<.24&&z>14.7&&z<18.92)return false
   if(Math.abs(ground(x,z)-prev)>.16)return false
   if(z>10&&z<13.48&&x<-7.45)return false
  }
  return !solid(x,s.deck?floorHeight(x):ground(x,z),z,r,false,true)
 }
 function walk(s,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.055))
  function move(x,z){
   if(!can(x,z,s))return
   s.x=x;s.z=z
   if(s.inside)return
   if(Math.abs(x-12.23)<2.18&&Math.abs(z-20.5)<.11)s.outside=z>=20.5
   if(!s.outside&&stairHeight(x,z)!==null)s.deck=z<=stairBounds.top
  }
  for(let i=0;i<n;i++){move(s.x+dx/n,s.z);move(s.x,s.z+dz/n)}
 }
 return {walk,can,solid,height}
}
