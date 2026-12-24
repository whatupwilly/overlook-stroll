// Photo-based plan in metres. +x points toward the garage, +z toward the yard.
// The outline drives planking, the plan, collision boundaries and fascia together.
export const Dk={
  back:-4.60, wall:0, landing:2.1, lip:-.08, notch:-2.16,
  left:3.98, right:8.18, front:.68, cut:.90, returnZ:-1.94, end:10.98,
  level:2.91, rise:.16, gazeboBack:-3.11
}
const {back,landing,lip,notch,left,right,front,cut,returnZ,end,level,rise,gazeboBack}=Dk
export const edge=[[0,lip],[landing,lip],[landing,notch],[left,notch],[left,front-cut],
  [left+cut,front],[right-cut,front],[right,front-cut],[right,returnZ],[end,returnZ],[end,back]]
export const outline=[[0,back],...edge]
export const pavilion=[[left,front-cut],[left+cut,front],[right-cut,front],[right,front-cut],
 [right,gazeboBack+cut],[right-cut,gazeboBack],[left+cut,gazeboBack],[left,gazeboBack+cut]]
export const table=[(left+right)/2,front-1.48]
export const bowl=[end-1.75,returnZ-.99]
export const floorHeight=x=>level+(x<landing?rise:0)
export function frontAt(x){
 if(x<landing)return lip
 if(x<left)return notch
 if(x>right)return returnZ
 return front-Math.max(0,left+cut-x,x-(right-cut))
}
export function onDeck(x,z){
 return x>=.29 && x<end-.28 && z>=back+.32 && z<frontAt(x)-.26
}
export function planPath(points){
 return 'M'+points.map(p=>p.join(' ')).join('L')+'Z'
}
