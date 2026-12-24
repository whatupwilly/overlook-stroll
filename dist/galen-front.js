// Galen is the high side of the lot. The same upstairs floor meets the street
// here and the elevated deck at the back. +X is left when looking at the door.
import {paint} from './garden.js'
import {streetTree} from './streettrees.js'
const {PI,cos,sin,hypot,abs,min,max}=Math

export function buildFront(K){
 const {T,box,beam,cyl,mesh}=K
 let seed=874201
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const ivory=0xf2f1e9,stone=0xb9bcb8,shadow=0x777d7e,white=0xfffdf7,slate=0x34393e,bronze=0x302d29
 const left=6.81,right=3.99
 const mat=(map,col=0xffffff)=>new T.MeshStandardMaterial({map,color:col,roughness:.86,side:T.DoubleSide})
 function tile(color,draw,n=384){
   return mat(paint(n,(c,n)=>{
     c.fillStyle=color;c.fillRect(0,0,n,n)
     draw(c,n)
   }))
 }
 function speckle(c,n,count=25500){
   for(let i=0;i<count;i++){
     c.fillStyle=rand()<.5?'#1f191331':'#fffcdf36'
     c.fillRect(rand()*n,rand()*n,rand()*2+.3,rand()*1.8+.67)
   }
 }
 function surface(pts,m,tile=2){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
   g.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(([x,y,z])=>[x/tile,z/tile]),2))
   g.setIndex(pts.length===3?[0,1,2]:[0,1,2,2,3,0]);g.computeVertexNormals()
   mesh(g,m)
 }
 const panes=tile('#45525e',(c,n)=>{
   let g=c.createLinearGradient(0,0,0,n)
   g.addColorStop(0,'#638188');g.addColorStop(.54,'#a1b6ae');g.addColorStop(1,'#232f2b')
   c.fillStyle=g;c.fillRect(0,0,n,n)
   for(let i=0;i<740;i++){
     let x=n*rand(),y=n*(.27+rand()*.64)+37*sin(x*.042)+40*sin(x*.012)
     c.beginPath();c.arc(x,y,5+rand()*20,0,PI*2);c.fillStyle=pick(['#29332681','#42533b66','#68704a49']);c.fill()
   }
   for(let i=0;i<n;i+=2){
     const a=.32+.106*sin(i*.195)+.072*cos(i*.141)
     c.fillStyle='rgba(238,227,207,'+a+')';c.fillRect(i,0,2,n)
   }
   c.fillStyle='#10263345';c.fillRect(0,0,n,n*.16)
 })
 const woodMap=paint(256,(c,n)=>{
   c.fillStyle='#e8e8e7';c.fillRect(0,0,n,n)
   for(let i=0;i<370;i++){
     c.fillStyle=rand()<.5?'#38332b1a':'#fffde562'
     c.fillRect(rand()*n,rand()*n-140,rand()*3,rand()*330)
   }
 })
 const whitewash=mat(woodMap,0xdde1df)
 function facade(x1,x2,z){
   box((x1+x2)/2,4.174,(z-9.8)*.5,x2-x1,2.734,-9.8-z,whitewash)
   for(let x=x1+.09;x<x2;x+=.157)box(x,4.178,z-.013,.014,2.637,.023,0xabaeaa)
   for(let x of [x1+.052,x2-.052])box(x,4.174,z-.028,.099,2.674,.067,ivory)
   box((x1+x2)/2,2.975,z-.016,x2-x1,.115,.086,ivory)
 }
 facade(-5.02,-.18,-12.73);facade(-.18,right,-11.979)
 facade(right,left,-10.94);facade(left,11,-13.039)
 for(let x of [right,left]){
   for(let z=-11;z>(x===left?-13.02:-11.98);z-=.152)
     box(x+(x===left?-.013:.013),4.23,z,.027,2.44,.015,0xb5b9b7)
 }
 function windowAt(x,y,z,w,h,split=1,a=0){
   const place=(u,v,d,b,c,e,m)=>box(x+cos(a)*u-sin(a)*d,y+v,z-sin(a)*u-cos(a)*d,b,c,e,m,a)
   place(0,0,.044,w+.224,h+.229,.071,white)
   place(0,0,.085,w+.028,h+.019,.065,bronze)
   for(let i=0;i<split;i++){
     const u=w*((i+.5)/split-.5)
     place(u,0,.122,w/split-.079,h-.111,.019,panes)
     if(i>0&&split===4)place(u-w/(split*2),0,.132,.055,h+.115,.071,white)
   }
   place(0,-h/2-.086,.098,w+.265,.062,.156,ivory)
 }
 windowAt(2.052,4.604,-11.986,2.36,1.243,2)
 windowAt(-2.311,4.566,-12.734,2.41,1.196,2)
 windowAt(8.925,4.544,-13.047,3.244,1.086,4)
 windowAt(left,4.54,-12.13,.885,1.095,1,PI/2)
 // Pale metal sheets descending to the front gutter.
 const roof=mat(woodMap,0xadb1ae),hip=mat(woodMap,0x696d6b)
 function pitched(x1,x2,front,back,low,high){
   const m=(x1+x2)/2,a=-Math.atan2(high-low,back-front)
   const place=(x,dy,w,h,m)=>{box(x,(high+low)/2+dy,(front+back)/2,w,h,hypot(high-low,back-front),m).rotation.x=a}
   place(m,0,x2-x1,.136,roof)
   for(let x=x1+.135;x<x2;x+=.32)place(x,.089,.034,.055,0xbfc0b9)
   box(m,low-.066,front-.043,x2-x1+.026,.192,.122,ivory)
   box(m,low+.042,front-.086,x2-x1+.057,.044,.085,white)
   box(m,low-.127,front+.29,x2-x1-.08,.062,.59,0xc7c9c2)
 }
 pitched(-5.47,-.23,-13.358,-8.85,5.894,7.22)
 pitched(-.36,11.32,-12.538,-7.48,5.612,6.613)
 for(let [l,r,z,t] of [[-.31,11,-12.517,-7.535],[-5.25,-.32,-13.322,-8.882]]){
   const y=l< -3?7.155:6.534
   for(let x of [l,r])surface([[x,5.469,z],[x,5.469,t],[x,y,t]],whitewash)
   box((l+r)*.5,(5.446+y)*.5,t,r-l,y-5.446,.09,stone)
 }
 box(5.39,5.539,-11.452,2.754,.121,2.026,0xd9dcd7)
 box(5.39,5.417,-12.378,2.779,.148,.158,ivory)
 cyl(5,5.457,-11.715,.148,.14,.092,slate)
 cyl(5,5.406,-11.715,.118,.11,.048,0xffdc8e)
 const cX=8.928,eave=5.57,peak=6.51,z1=-13.653,z2=-11.701,z3=-9.055
 const A=[6.391,eave,z1],B=[11.465,eave,z1],C=[11.465,eave,z3],D=[6.391,eave,z3],M=[cX,peak,z2],N=[cX,peak,z3]
 surface([A,M,B],hip);surface([B,M,N,C],hip);surface([A,D,N,M],hip)
 for(const pair of [[A,M],[B,M],[M,N]])beam(...pair,.057,0x515456)
 for(let i=-8;i<=8;i++){
   let x=cX+i*.296,amount=1-abs(i*.296)/2.537
   beam([x,eave+.012,z1],[x,eave+.009+(peak-eave)*amount,z1+(z2-z1)*amount],.021,0x8b908f,6)
 }
 for(let i=0;i<12;i++)for(let d of [-1,1]){
   let z=z2+.223*i,run=min(2.537,(z-z1)/(z2-z1)*2.537)
   beam([cX+2.537*d,eave+.012,z],[cX+d*(2.537-run),eave+.012+.94*run/2.537,z],.021,0x797c7b,6)
 }
 box(cX,5.502,-11.486,5.061,.123,4.346,stone)
 box(cX,5.489,z1-.035,5.123,.186,.103,ivory)
 box(cX,5.585,z1-.054,5.143,.035,.12,white)
 for(let x of [6.393,11.462])box(x,5.486,-11.427,.104,.184,4.47,ivory)
 for(let x of [-.37,10.86]){
   cyl(x,4.277,-12.437,.049,.052,2.65,ivory)
 }
 for(let [x,z] of [[1,-8.35],[2.7,-8.63],[3.89,-9.24]]){
   cyl(x,6.526,z,.086,.106,.625,0x646564)
   cyl(x,6.863,z,.087,.182,.087,0x989b9a)
 }
 // Recessed white entry with an arched leaded-glass light.
 box(5,4.119,-10.982,1.315,2.253,.106,white)
 box(5,4.101,-11.05,1.144,2.192,.052,shadow)
 box(5,4.104,-11.092,1.105,2.148,.052,ivory)
 const glass=tile('#abada6',(c,n)=>{
   speckle(c,n,54000)
   for(let i=0;i<22;i++)for(let j=0;j<8;j++){
     const x=i*n/21,y=j*n/7
     c.strokeStyle='#807e7394';c.lineWidth=2;c.beginPath();c.arc(x,y,n/35,0,PI*2);c.stroke()
   }
 },256)
 box(5,4.364,-11.139,.243,1.018,.053,0x818176)
 box(5,4.364,-11.158,.202,.982,.035,glass)
 for(let [r,m,z] of [[.122,shadow,-11.124],[.101,glass,-11.143]])cyl(5,4.87,z,r,r,.06,m,24).rotation.x=PI/2
 for(let y of [4.189,4.502]) for(let dx of [-1,1]) for(let dy of [-1,1])
   beam([5+dx*.096,y,-11.182],[5,y+dy*.149,-11.182],.006,0x757569,5)
 for(let y of [3.99,4.18])box(5.397,y,-11.157,.092,.147,.082,slate)
 box(5.397,3.854,-11.211,.039,.285,.049,bronze)
 box(5.397,3.725,-11.172,.051,.047,.074,bronze)
 box(5,3.036,-11.215,1.212,.024,.207,0xc9c8bf)
 box(5,3.039,-11.657,.912,.033,.548,slate)
 box(6.027,4.383,-11.017,.057,.138,.097,bronze)
 // Wood landing and pale green loveseat.
 box(3.191,2.902,-12.134,7.252,.183,2.717,0x51463e)
 for(let i=0;i<20;i++)box(3.191,2.99,-10.991-.125*i,7.257,.059,.116,mat(woodMap,pick([0x715a4b,0x756455,0x70645c])))
 box(3.191,2.939,-13.491,7.273,.149,.061,0x755e50)
 const couch=0xabc6b5
 for(let x of [1.065,2.927]){
   for(let z of [-12.28,-12.932])box(x,3.174,z,.067,.319,.07,0x625744)
   box(x,3.496,-12.29,.067,.714,.07,0x6c6255).rotation.x=.148
 }
 for(let x of [1.509,2.482]){
   box(x,3.316,-12.657,.966,.118,.841,0x8b8173)
   box(x,3.437,-12.728,.948,.133,.706,couch)
   box(x,3.788,-12.327,.948,.587,.177,0xa6c0b2).rotation.x=.19
   box(x,3.447,-13.081,.935,.022,.014,0xc0d3bf)
 }
 for(let [x,m] of [[.686,0xb5a350],[3.346,0x628074]]){
   cyl(x,3.41,-12.688,.239,.242,.05,m)
   for(let i=0;i<3;i++)cyl(x+.18*cos(i*2.094),3.207,-12.688+.18*sin(i*2.094),.016,.019,.384,0x44453f)
 }
 // Slim slatted shoe bench to the left of the door.
 for(let x of [5.753,6.686])for(let z of [-11.218,-11.632])box(x,3.331,z,.048,.589,.04,slate)
 for(let y of [3.108,3.333,3.57]){
   box(6.22,y,-11.427,1.013,.049,.469,0x795739)
   for(let i=0;i<4;i++){
     const x=5.909+.203*i
     box(x,y+.063,-11.476,.126,.087,.276,i%2===0?0x454443:0x926f53)
     box(x,y+.046,-11.473,.136,.035,.284,0xcfc5af)
   }
 }
 // Street-level front garden, with a lower stairwell alongside the bay.
 const soil=tile('#92775d',(c,n)=>{
   for(let i=0;i<19000;i++){
     c.fillStyle=pick(['#f9cf9a71','#502f1c58','#49372e60','#8865439d'])
     c.fillRect(rand()*n,rand()*n,rand()*7+.8,rand()*3+.5)
   }
 })
 const pebbles=tile('#968777',(c,n)=>{
   for(let i=0;i<820;i++){
     let x=n*rand(),y=n*rand(),r=4+rand()*11
     c.fillStyle='#392e29ab';c.beginPath();c.ellipse(x+2,y+4,r,r*.75,0,0,PI*2);c.fill()
     c.fillStyle=pick(['#b0aaa3','#a08f7e','#c3bbae','#79746d','#987c71','#dad7c8'])
     c.beginPath();c.ellipse(x,y,r,r*.71,rand(),0,PI*2);c.fill()
   }
   speckle(c,n,10000)
 })
 const paving=tile('#c5b599',(c,n)=>{
   for(let j=0;j<12;j++)for(let i=-1;i<7;i++){
     const x=i*64+j%2*32,y=j*32
     c.fillStyle=pick(['#b6a98e','#baac94','#c1b19b','#ad9f8c','#b6a493']);c.fillRect(x,y,64,32)
     c.strokeStyle='#796e60';c.lineWidth=1.45;c.strokeRect(x+.4,y+.4,63,31)
   }
   speckle(c,n,34000)
 })
 const groundY=2.88
 function patch(x1,x2,z1,z2,y,m,size){
   surface([[x1,y,z1],[x1,y,z2],[x2,y,z2],[x2,y,z1]],m,size)
 }
 box(-.9,2.024,-15.401,14.2,1.684,10.799,0x685347)
 patch(-8,6.2,-20.8,-10,groundY,soil,2.2)
 patch(6.2,18,-20.8,-17.233,groundY,soil,2.3)
 patch(11.52,18,-17.24,-10,groundY,soil,2.3)
 box(12.098,1.42,-15.39,11.74,.56,10.794,0x6f5943)
 box(12.098,2.269,-18.995,11.74,1.188,3.583,0x6f5943)
 box(14.76,2.269,-13.596,6.482,1.188,7.272,0x6f5943)
 box(8.853,2.262,-16.483,5.34,1.186,1.519,0x6f5943)
 box(8.853,2.269,-11.923,5.34,1.188,3.826,0x6f5943)
 box(11.104,2.254,-14.775,.832,1.17,1.925,0x6f5943)
 patch(6.2,11.55,-17.26,-15.73,groundY,soil,2.3)
 patch(6.2,11.55,-13.794,-10.01,groundY,soil,2.3)
 // Stair opening at the edge of the walk.
 const center=z=>5+.297*sin((z+20.72)*PI/7.34)
 const line=z=>center(z)-1.194
 for(let i=0;i<24;i++){
   const z=-20.817+i*.311,t=z+.3111
   surface([[line(z),2.903,z],[line(t),2.903,t],[center(t)+1.136,2.903,t],[center(z)+1.136,2.903,z]],paving,2.106)
   surface([[line(z)-.021,2.887,z],[line(t)-.021,2.887,t],[-6,2.887,t],[-6,2.887,z]],pebbles,2.078)
   const dx=line(t)-line(z)
   box((line(z)+line(t))*.5-.042,2.915,(z+t)*.5,.118,.094,.307,0xaf9f89,Math.atan2(dx,t-z))
 }
 const rock=new T.IcosahedronGeometry(1,0)
 for(let i=0;i<386;i++){
   let x=.3+rand()*3.496,z=-20.745+rand()*7.1,r=.047+.105*rand()
   if(x>line(z)-r-.11)continue
   let o=mesh(rock,pick([0xdfd6c2,0x938b80,0x756e63,0x9d8870,0xafa69b,0xbbb8a9]),x,2.896,z)
   o.scale.set(r,r*(.42+.3*rand()),r*(.6+.52*rand()));o.rotation.y=rand()*PI
 }
 // Hinged mailbox with sloping metal lid.
 box(3.266,3.429,-20.162,.127,1.105,.129,mat(woodMap,0x9d6a47))
 box(3.266,4.061,-20.154,.377,.343,.516,0x272a29)
 box(3.266,4.25,-20.154,.42,.048,.577,0x3c4140).rotation.x=-.098
 box(3.266,4.112,-20.422,.317,.033,.029,0x111411)
 cyl(3.266,4.014,-20.427,.018,.018,.021,0xcab693,10).rotation.x=PI/2
 // Stepped grey rail, with a return and a low timber gate.
 function rail(x,z,X,Z,y=2.878,Y=y){
   const a=Math.atan2(X-x,Z-z),count=Math.ceil(hypot(x-X,z-Z)/.135)
   for(let [px,pz,py] of [[x,z,y],[X,Z,Y]]){
     box(px,py+.522,pz,.108,1.102,.108,0x717879)
     box(px,py+1.083,pz,.156,.044,.156,0x838987)
   }
   for(let i=1;i<count;i++){
     const t=i/count
     box(x+(X-x)*t,y+.543+(Y-y)*t,z+(Z-z)*t,.044,.823,.043,i%3===0?0x949593:0x858b8b,a)
   }
   for(let h of [.132,.95,1.013]){
     const p=new T.Vector3(x,y+h,z),q=new T.Vector3(X,Y+h,Z),d=q.clone().sub(p)
     const o=box((x+X)/2,(y+Y)/2+h,(z+Z)/2,d.length(),h===1.013?.048:.081,h===1.013?.142:.078,h===1.013?0x9da3a1:0x767e80)
     o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize())
   }
 }
 rail(6.391,-17.214,6.507,-15.70);rail(6.507,-15.70,6.395,-13.69)
 rail(6.391,-17.214,8.111,-18.027)
 rail(8.111,-18.027,9.95,-17.864)
 rail(6.395,-13.69,8.68,-13.69);rail(8.68,-13.69,10.97,-13.69)
 rail(8.111,-18.027,8.301,-15.806)
 for(let i=0;i<11;i++)box(6.269+.291*i,2.855-i*.115,-14.778,.309,.138,1.949,0xa79177)
 box(10.015,1.636,-14.779,1.343,.145,1.947,0x9e886f)
 rail(8.301,-15.806,10.794,-15.768,2.29,1.424)
 const lamp=(x,z,y)=>{
   cyl(x,y-.08,z,.065,.067,.156,shadow)
   cyl(x,y+.16,z,.114,.094,.407,0xffefca)
   cyl(x,y+.42,z,.031,.194,.136,ivory)
   for(let i=0;i<5;i++)cyl(x+.109*cos(i*PI*.4),y+.18,z+.109*sin(i*PI*.4),.011,.012,.406,stone,5)
 }
 lamp(8.111,-18.027,3.99)
 for(let i=0;i<5;i++){
   let x=8.02+i*2.1,z=-19.19+rand()*.36
   cyl(x,3.112,z,.018,.019,.472,bronze)
   cyl(x,3.36,z,.069,.053,.106,0xf8dea1)
   cyl(x,3.447,z,.017,.123,.078,bronze)
 }
 // Dense broadleaf screen with burgundy new growth above block edging.
 const bushGeo=new T.IcosahedronGeometry(1,1)
 const leaves=paint(256,(c,n)=>{
   for(let i=0;i<249;i++){
     let a=rand()*PI*2,r=Math.sqrt(rand())*100
     c.beginPath();c.fillStyle=pick(['#bfc8ba','#e1dcc2','#828c74','#c7d2aa','#f6fffb'])
     c.ellipse(n*.5+r*cos(a),n*.5+r*sin(a),5+rand()*3,11+rand()*6,rand()*PI,0,PI*2);c.fill()
   }
 })
 const sprays=[0x434f2d,0x4a582e,0x525e3e,0x3b532e,0x6f5131,0xa53d20,0x874228,0x6c3523,0x83a349,0x577f37].map(color=>new T.MeshLambertMaterial({map:leaves,color,alphaTest:.417,side:T.DoubleSide}))
 const card=new T.PlaneGeometry(1,1)
 function puff(x,y,z,r,base,n,tip){
   const o=mesh(bushGeo,base,x,y,z);o.scale.set(r*.83,r*.95,r*.81)
   for(let i=0;i<n;i++){
     const t=rand()*2-1,a=i*2.394,d=Math.sqrt(1-t*t)*r*.766
     const k=tip===true?(t>.18||rand()<.15?4+~~(rand()*4):~~(rand()*4)):tip===false?~~(rand()*4):8+~~(rand()*2)
     const q=mesh(card,sprays[k],x+d*cos(a),y+t*r*.774,z+d*sin(a))
     q.rotation.set((rand()-.5)*2.93,a+1.571,rand()*1.4)
     q.scale.setScalar(r*(.781+.426*rand()))
   }
 }
 for(let j=0;j<10;j++){
   const x=.145-j*.847
   box(x,3.01,-19.986,.841,.256,1.565,0x8c826e)
   puff(x,3.844,-19.401,.867,0x455137,18,false)
   puff(x,4.722+rand()*.19,-19.468,.843,0x4b4f32,32,true)
 }
 for(let j=0;j<7;j++)puff(12.92+j*.833,3.314+rand()*.48,-16.66+rand()*.9,1.224,0x718f3c,16,null)
 streetTree(K,15.507,2.81,-13.229,7.281,432)
 // Wide split trunk and tiered boughs. The tree shares the street canopy atlas.
 const branchMaterials=[]
 streetTree({T,mesh:(g,m)=>{branchMaterials.push(m);return {scale:{setScalar(){}}}}},0,0,0,9,167)
 const bark=branchMaterials[0].clone();bark.color.setHex(0x694f3e)
 const leafTones=branchMaterials.slice(1).map((m,i)=>{const n=m.clone();n.color.setHex([0x4e6038,0x667946,0x829256][i]);return n})
 function limb(pts,rad,n=9){
   const line=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
   const count=(pts.length-1)*3,g=new T.TubeGeometry(line,count,1,n,false)
   const p=g.attributes.position,uv=g.attributes.uv
   for(let i=0;i<=count;i++){
     let a=i/count,center=line.getPointAt(a),j=min(rad.length-2,Math.floor(i/3))
     let r=rad[j]+(rad[j+1]-rad[j])*(i/3-j)
     for(let k=0;k<=n;k++){
       let index=i*(n+1)+k,q=new T.Vector3().fromBufferAttribute(p,index)
       q.sub(center).multiplyScalar(r*(1+.044*sin((k%n)*8.11+i*.21)+rand()*.024)).add(center)
       p.setXYZ(index,q.x,q.y,q.z);uv.setXY(index,k/n*max(1,r*3.2),a*2)
     }
   }
   g.computeVertexNormals();mesh(g,bark)
 }
 const X=8.907,Z=-17.063
 limb([[X,2.53,Z],[X-.071,3.324,Z+.025],[X+.038,5.043,Z],[X,6.362,Z-.12],[X-.14,7.71,Z+.083],[X+.019,9.764,Z+.133],[X+.35,12.092,Z-.114]],[.76,.58,.478,.432,.341,.24,.063],15)
 for(let i=0;i<7;i++){
   let a=i*2.44
   limb([[X,3.592,Z],[X+.485*cos(a),3.01,Z+.485*sin(a)],[X+1.341*cos(a),2.826,Z+1.341*sin(a)]],[.25,.173,.031],6)
 }
 function crown(x,y,z,r){
   for(let i=0;i<14;i++){
     let a=i*2.392,v=.4+rand()*.49,u=rand()*.45+.252,tile=~~(rand()*3)
     let g=new T.PlaneGeometry(1,1),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setXY(j,(tile&1)*.5+.01+uv.getX(j)*.48,(tile>>1)*.5+.01+uv.getY(j)*.48)
     const o=mesh(g,leafTones[i%3],x+r*cos(a)*u,y+r*(rand()-.5)*.412,z+r*sin(a)*u)
     o.scale.set(r*v*1.517,r*v,1)
     o.rotation.set(.22+rand()*1.34,a,rand()*.84-.41)
   }
 }
 for(let i=0;i<16;i++){
   const a=i*2.399+.129,y=5.83+i*.338,r=(7.801-i*.274)*(.903+rand()*.147),rise=1.236+rand()*2.473
   const at=(d,h,b=0)=>[X-.1+r*d*cos(a+b),y+rise*h,Z+r*d*sin(a+b)]
   limb([at(0,0),at(.22,.29),at(.53,.68,-.103),at(.812,.739,.083),at(1,1)],[.233-i*.006,.175-i*.004,.121-i*.003,.046,.013],8)
   for(let d of [-1,1]){
     const p=at(.836,.963,.331*d)
     limb([at(.53,.68,-.103),at(.65,.729,d*.203),p],[.093,.049,.012],6)
     crown(...p,1.532+rand()*.566)
   }
   crown(...at(1,1),1.56+rand()*.934)
 }
 crown(X,12.121,Z,2.103)
}
