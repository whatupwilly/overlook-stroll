// Orbit distance follows the selected view, never the gap to a wall.
// A cutaway hides scenery between the lens and the walker in tight spaces.
import {clamp,ground,left,right} from './garden.js'
import {stairHeight} from './stair-asset.js'
import {onFront,onWalk,frontYard} from './trail.js'

export function followCamera(s,eye,y,floor,dist,dt,snap,solid){
 const {x,z,third,yaw,pitch,deck,outside,inside}=s
 const hot=s.spa==='tub',steamy=s.spa==='sauna'
 const front=outside&&onFront(x,z),porch=outside&&onWalk(x,z)
 const pivot=y+eye+(third?.02-s.lift*.58:0)-(steamy?.04*s.sit:0)
 if(!third)return {x,y:pivot,z,dist:0,look:pitch,cut:null}
 const target=inside?2.85:steamy?2.53:hot?3.3:deck?2.85:outside?(front?3.25:porch?3.7:4.6):3.67
 dist=snap||!dist?target:dist+(target-dist)*(1-Math.exp(-dt*5.5))
 const advance=Math.sin(yaw),back=Math.cos(yaw)
 const tilt=(steamy?.069:deck?.095:inside?.15:hot?.22:.273)-pitch*.69
 // Orbit around the walker even at the ceiling. Clamping only the camera's
 // height would shorten the orbit and leave the character out of frame.
 const base=pivot-.07
 const minTilt=Math.asin(clamp((floor+.29-base)/dist,-.36,0))
 const maxTilt=inside?Math.asin(clamp((2.68-base)/dist,0,1)):1.13
 const angle=clamp(tilt,minTilt,maxTilt)
 const cosine=Math.cos(angle),sine=Math.sin(angle)
 const dx=-advance*cosine,dz=back*cosine
 const look=pitch*.78-(steamy?.151:deck?.155:.17)+(tilt-angle)
 let cut=null
 if(!s.spa){
   for(let d=.10;d<=dist+.09;d+=.085){
     const X=x+dx*d,Z=z+dz*d,Y=base+sine*d
     const nearGate=Z>14.5&&Math.abs(X-12.23)<2.23
     const hit=inside?solid(X,Y,Z,.18,true):
       outside?(front&&Z>-11.57)||(porch&&frontYard(X,Z).z<1.03)||
         Z<20.55&&z>=20.55&&!nearGate&&X<18.6&&X> -8.45:
       solid(X,Y,Z,.18)||(stairHeight(X,Z)??-1)>Y-.17||X<left+.16||X< -7&&Z>9&&Z<14||
       X>right-.17||Z>20.4&&!nearGate||X<0&&Z<-.68||Y<ground(X,Z)+.17
     if(hit){
       // Continue to draw the floor and everything on the far side of the player.
       // The near face of a diagonal wall can project across the center line.
       const pad=Math.max(.08,(d-.26)*.77)
       const down=Math.max(0,sine)
       cut={nx:-dx,ny:-down,nz:-dz,c:dx*x+down*base+dz*z+pad}
       break
     }
   }
 }
 return {x:x+dx*dist,y:base+dist*sine,z:z+dz*dist,dist,look,cut}
}
