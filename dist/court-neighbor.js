// Local +Z points out to the court. The curved walk meets the near side
// of the three-car apron, leaving the view of the entry open from the curb.
import {skin,fin,houseMesh} from './house-finishes.js'
import {streetTree} from './streettrees.js'

export function buildNeighbor(K){
 const {face,finish}=houseMesh(K,0,0,0,1,1,1,0)
 const {sin,cos,PI}=Math
 let seed=72633
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stucco=skin(0xc2c6b7,fin.stucco),eaves=0xfffcf2,trim=0xeae8d7,cream=0xffefc9
 const roof=skin(0x736e66,fin.shingle),brick=skin(0x9a5844,fin.brick),deep=skin(0x814637,fin.brick)
 const pane=skin(0x819298,fin.window),ink=0x343234,bronze=0x524339,wood=skin(0x553d32,fin.wood)
 const walk=skin(0xe3d8bf,fin.pavement),drive=skin(0xdcd6c8,fin.pavement)
 const lawn=skin(0x8f9b55,fin.grass),soil=skin(0x775642,fin.gravel)
 function front(a,b,l,h,z,m){face(m,[a,l,z],[b,l,z],[b,h,z],[a,h,z])}
 function top(a,b,c,d,h,m){face(m,[a,h,d],[b,h,d],[b,h,c],[a,h,c])}
 function box(a,b,l,h,c,d,m){
  front(a,b,l,h,d,m);front(b,a,l,h,c,m)
  face(m,[a,l,c],[a,l,d],[a,h,d],[a,h,c])
  face(m,[b,l,d],[b,l,c],[b,h,c],[b,h,d])
  top(a,b,c,d,h,m)
 }
 function stripe(x,y,X,Y,z,w,m){
  const r=w*.5/Math.hypot(X-x,Y-y),u=(y-Y)*r,v=(X-x)*r
  face(m,[x-u,y-v,z],[X-u,Y-v,z],[X+u,Y+v,z],[x+u,y+v,z])
 }
 function hip(a,b,c,d,lo,hi,t){
  const z=(c+d)/2,A=[a+t,hi,z],B=[b-t,hi,z]
  const p=[a,lo,d],q=[b,lo,d],r=[b,lo,c],s=[a,lo,c]
  face(roof,p,q,B,A);face(roof,q,r,B);face(roof,r,s,A,B);face(roof,s,p,A)
  box(a,b,lo-.164,lo-.028,c,d,eaves)
  box(a-.025,b+.025,lo-.038,lo+.006,c-.025,d+.025,0x625d55)
  box(a+t-.04,b-t+.04,hi-.06,hi+.04,z-.072,z+.072,0x6c675e)
 }
 // Lawn, shallow planting beds, scored concrete and an arcing path.
 box(-12,12,-.19,.012,-23,0,lawn)
 top(-11.75,2.6,-12,-9.37,.018,soil)
 top(-5.95,-2.05,-9.4,-8.95,.019,soil)
 top(10.95,11.85,-11.6,-6.22,.018,soil)
 const apron=(t,f)=>[1.7+.62*t+(7.7+1.11*t)*f,.035,-8.62*t]
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  const t=j/4+(j?.0015:0),u=(j+1)/4-.0015,a=k/3+.0015,b=(k+1)/3-.0015
  face(drive,apron(t,a),apron(t,b),apron(u,b),apron(u,a))
 }
 function path(t,s){
  const x=-4+6.25*(1-cos(t*PI/2)),z=-9.54+6.18*sin(t*PI/2)
  return [x+s*.615*cos(t*PI/2),.049,z-s*.615*sin(t*PI/2)]
 }
 for(let j=0;j<20;j++){
  const u=j/20,v=(j+1)/20-(j%4===3?.002:0)
  face(walk,path(u,-1),path(v,-1),path(v,1),path(u,1))
  for(let s of [-1,1])face(0xaf8872,path(u,s-.07),path(v,s-.07),path(v,s+.07),path(u,s+.07))
 }
 // Long stucco ranch and a projecting garage with separate hipped roofs.
 const F=-11.65,G=-8.5
 box(-11.31,3.3,0,3.23,-20.96,F,stucco)
 box(-11.34,2.32,0,.32,-20.98,F+.052,0xafaa9c)
 hip(-11.79,3.78,-21.44,-11.14,3.31,5.06,4.08)
 box(2.26,11.23,0,3.06,-16.32,G,stucco)
 hip(1.82,11.69,-16.78,-8.04,3.16,4.55,3.92)
 box(-10.36,-9.43,3.48,5.56,-16.87,-16.01,deep)
 box(-10.44,-9.35,5.46,5.59,-16.95,-15.93,trim)
 box(-10.33,-9.48,5.58,5.77,-16.83,-16.05,ink)
 // Four photovoltaic modules follow the front roof pitch.
 function module(a,b,l,h,y,m){
  const pt=(x,t)=>[x,3.16+1.39*t+y,-8.04-4.37*t]
  face(m,pt(a,l),pt(b,l),pt(b,h),pt(a,h))
 }
 for(let k=0;k<4;k++){
  const a=4.09+1.34*k
  module(a,a+1.30,.136,.604,.071,0x9b9e97)
  module(a+.026,a+1.274,.144,.596,.081,0x263746)
  for(let j=1;j<4;j++)module(a+.32*j,a+.32*j+.012,.144,.596,.09,0x687382)
  for(let j=1;j<7;j++)module(a+.026,a+1.274,.144+.064*j,.1465+.064*j,.091,0x556470)
 }
 // Recessed divided lights, deep sill and folded side trim.
 function windowBank(a,b){
  const d=b-a
  box(a-.086,b+.086,.73,2.61,F,F+.12,trim)
  front(a,b,.821,2.528,F+.126,ink)
  const bounds=[a,a+d*.262,b-d*.262,b]
  for(let i=0;i<3;i++){
   const L=bounds[i],R=bounds[i+1]
   front(L+.038,R-.038,.865,2.487,F+.132,pane)
   front(L,R,1.99,2.032,F+.142,eaves)
   if(i)box(L-.039,L+.039,.8,2.56,F+.12,F+.181,eaves)
   const sections=i===1?4:2
   for(let k=1;k<sections;k++){
    let x=L+(R-L)*k/sections
    front(x-.014,x+.014,2.01,2.49,F+.144,eaves)
   }
  }
  box(a-.13,b+.13,.683,.77,F,F+.204,eaves)
  box(a-.11,b+.11,2.596,2.682,F,F+.171,eaves)
 }
 windowBank(-10.42,-6.51);windowBank(-1.51,1.65)
 // Brick portico. Open arch reveals a second, darker plane with the door.
 box(-5.42,-2.58,.02,.15,-11.69,-9.45,walk)
 box(-5.37,-2.63,.15,.306,-11.69,-9.79,walk)
 const P=-9.96
 front(-5.26,-2.74,.31,3.05,F+.04,skin(0x6e6153,fin.stucco))
 box(-4.68,-3.32,.31,2.69,F+.042,F+.17,0xb3a58d)
 box(-4.59,-3.41,.31,2.6,F+.17,F+.212,wood)
 for(let k=0;k<2;k++){
  const a=-4.493+k*.53
  front(a,a+.45,.49,1.422,F+.228,0x362921)
  front(a+.034,a+.416,.527,1.382,F+.236,wood)
  front(a,a+.45,1.55,2.478,F+.228,skin(0xc4aa7f,fin.warm))
  front(a,a+.45,1.993,2.024,F+.24,bronze)
 }
 box(-3.565,-3.51,1.044,1.276,F+.22,F+.31,0xbb9055)
 for(const side of [-1,1]){
  const x=-4+side*1.16
  box(x-.282,x+.282,.13,3.13,F+.04,P,brick)
  box(x-.31,x+.31,.18,.43,F+.04,P+.045,deep)
  box(x-.31,x+.31,2.06,2.158,F+.04,P+.042,cream)
  front(-4+.88*side-.046,-4+.88*side+.046,.37,2.115,P+.039,cream)
  box(x-.077,x+.077,1.49,1.84,P,P+.134,bronze)
  box(x-.094,x+.094,1.546,1.806,P+.109,P+.254,0xffdf9c)
  for(let y of [1.515,1.806])box(x-.122,x+.122,y,y+.047,P+.07,P+.28,ink)
 }
 const arch=(k,r,z)=>[-4-r*cos(k*PI/16),2.11+.81*r*sin(k*PI/16),z]
 for(let k=0;k<16;k++){
  const l=arch(k,.88,P),r=arch(k+1,.88,P)
  face(brick,l,r,[r[0],3.13,P],[l[0],3.13,P])
  face(cream,arch(k,.833,P+.041),arch(k+1,.833,P+.041),arch(k+1,.957,P+.041),arch(k,.957,P+.041))
  face(0xa89078,l,arch(k,.88,F+.1),arch(k+1,.88,F+.1),r)
 }
 face(brick,[-5.44,3.13,P],[-2.56,3.13,P],[-4,3.914,P])
 for(let s of [-1,1]){
  const x=-4+1.69*s
  const p=[[x,3.076,P+.31],[-4,4.012,P+.31],[-4,4.012,-13.03],[x,3.076,-13.03]]
  face(roof,...(s<0?p:p.reverse()))
  stripe(x,3.02,-4,3.97,P+.317,.141,eaves)
 }
 for(let i=0;i<3;i++)front(-4.206,-3.794,3.34+i*.077,3.378+i*.077,P+.03,bronze)
 // Brick piers separate the two carriage doors. Diamond glass transoms.
 for(let x of [2.44,5.42,11.042]){
  box(x-.21,x+.21,.01,2.99,G,G+.192,brick)
  box(x-.244,x+.244,.08,.46,G+.07,G+.23,deep)
  box(x-.24,x+.24,2.7,2.79,G+.066,G+.24,trim)
  box(x-.1,x+.1,1.856,2.223,G+.192,G+.39,bronze)
  front(x-.073,x+.073,1.923,2.154,G+.393,0xf8d18e)
 }
 function garage(a,b,count){
  box(a,b,.059,2.704,G,G+.064,eaves)
  front(a+.071,b-.071,.05,2.615,G+.073,0x776e62)
  const w=(b-a-.17)/count
  for(let i=0;i<count;i++){
   const x=a+.085+i*w
   front(x+.006,x+w-.006,.083,2.58,G+.085,0xcabfad)
   for(let j=0;j<3;j++){
    const low=.115+.605*j
    front(x+.034,x+w-.034,low,low+.542,G+.094,0x988b7b)
    front(x+.055,x+w-.055,low+.023,low+.509,G+.099,0xd5cdbd)
    front(x+.09,x+w-.09,low+.058,low+.483,G+.106,0xbeb29e)
   }
   front(x+.024,x+w-.024,1.985,2.488,G+.112,eaves)
   const L=x+.055,R=x+w-.055
   front(L,R,2.021,2.447,G+.117,pane)
   stripe(L,2.021,R,2.447,G+.122,.03,eaves)
   stripe(L,2.447,R,2.021,G+.122,.03,eaves)
  }
  box(a-.028,b+.028,2.68,2.766,G+.04,G+.157,trim)
 }
 garage(2.646,5.214,4);garage(5.626,10.837,8)
 // Short masonry mailbox with a metal slot and a stepped cap.
 box(.46,1.065,0,1.067,-.958,-.441,brick)
 box(.419,1.106,.143,.226,-1.01,-.41,deep)
 box(.398,1.127,1.063,1.146,-1.018,-.382,trim)
 box(.438,1.087,1.146,1.21,-.981,-.419,deep)
 box(.537,.988,.703,.997,-.47,-.423,ink)
 front(.591,.934,.841,.881,-.419,0x0e1314)
 // Varied silhouettes on a line of clipped shrubs. Deeper leaves below.
 function bush(x,z,w,h,rich=false){
  const n=rich?10:7,rings=rich?5:3
  const tiers=[]
  for(let i=0;i<=rings;i++){
   const a=(i/rings-.5)*PI,r=(.09+.92*cos(a))*w,row=[]
   for(let j=0;j<n;j++){
    const q=j*2*PI/n+.36*i,l=r*(.89+.2*rand())
    row.push([x+l*cos(q),.05+h*(.51+.47*sin(a)+.033*rand()),z-l*sin(q)])
   }
   tiers.push(row)
  }
  const colors=rich?[0x243822,0x384f2b,0x466234,0x627a40,0x6b874a,0x85994e]:[0x3c512b,0x526733,0x698344,0x839951]
  for(let i=0;i<rings;i++)for(let j=0;j<n;j++){
   const k=(j+1)%n
   face(colors[i+(rand()<.47?1:0)],tiers[i][j],tiers[i][k],tiers[i+1][k],tiers[i+1][j])
  }
  face(colors.at(-1),...tiers.at(-1))
 }
 for(let x of [-5.814,-2.139])bush(x,-9.977,.626,2.54+.18*rand(),true)
 for(let x of [-10.76,-9.81,-8.62,-7.49,-6.52,-1.235,-.19,.911,1.83])bush(x,-10.661,.52+rand()*.22,.61+.22*rand())
 for(let x of [-10.28,-8.67,-7.23,-.682,.635,1.626]){
  bush(x,-9.81,.413,.398)
  for(let j=0;j<8;j++){
   const a=2.4*j,u=x+.244*cos(a),v=-9.81+.244*sin(a),t=.412+rand()*.089
   face(j%2?0xcd8c9e:0xffde96,[u-.064,t,v],[u,t-.092,v+.09],[u+.078,t,v],[u,t+.053,v-.07])
  }
 }
 finish()
 streetTree(K,-7.88,0,-19.93,9.32,5)
 streetTree(K,8.98,0,-20.18,8.26,17)
}
