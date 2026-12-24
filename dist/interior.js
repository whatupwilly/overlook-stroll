// A storybook interior, independent of the real property's floor plan.
// Coordinates below are metres measured from the front left, facing in.
export function buildInterior(K){
 const {T}=K,half=Math.PI/2,pi=Math.PI,turn=2*pi,ox=30,oz=-5
 const cream=0xfff3d7, milk=0xfff9ef, shell=0xf5e8d5, brass=0xcb9043, wood=0xae693f,
       oak=0xd9955a, walnut=0x79422e, blue=0x336867, jade=0x43877d, mint=0x99bba3,
       sun=0xf7b848, clay=0xd15d37, berry=0xb73f47, sky=0x72acc7, ink=0x343034
 const shades=[clay,sun,blue,cream,mint,berry,sky,walnut,oak]
 let seed=4739
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pt=(x,y,z)=>[ox+x,y,oz-z]
 const box=(x,y,z,w,h,d,col,a=0)=>K.box(...pt(x,y,z),w,h,d,col,a)
 const block=(x,z,w,d,h=3,lo=0)=>K.block(ox+x-w/2,oz-z-d/2,ox+x+w/2,oz-z+d/2,lo,h)
 const tube=(a,b,r,col,t=r)=>K.beam(pt(...a),pt(...b),r,col,8,t)
 const cyl=(x,y,z,r,h,col,t=r,n=20)=>K.cyl(...pt(x,y,z),t,r,h,col,n)
 const ballGeo=new T.SphereGeometry(1,12,8)
 function ball(x,y,z,w,h,d,col){
   const o=K.mesh(ballGeo,col,...pt(x,y,z))
   o.scale.set(w/2,h/2,d/2)
   return o
 }
 function puff(x,y,z,w,h,d,col,r=.056,rz=0){
  let g=new T.BoxGeometry(w,h,d,4,4,4),attr=g.attributes.position
  let q=new T.Vector3(),p=new T.Vector3(),u=new T.Vector3(w/2-r,h/2-r,d/2-r)
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i)
   q.copy(p).clamp(u.clone().negate(),u)
   p.sub(q).normalize().multiplyScalar(r).add(q)
   attr.setXYZ(i,p.x,p.y,p.z)
  }
  g.computeVertexNormals()
  const o=K.mesh(g,col,...pt(x,y,z));o.rotation.z=rz;return o
 }
 function fabric(w,h,draw,lit=false){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const c=canvas.getContext('2d')
  draw(c,w,h)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.94})
 }
 function plane(x,y,z,w,h,col,angle=0,horizontal=false){
  let o=K.mesh(new T.PlaneGeometry(w,h),col,...pt(x,y,z))
  if(horizontal)o.rotation.x=-half
  else o.rotation.y=angle
  return o
 }
 const shade=(a,b,t)=>a+(b-a)*t
 // A single texture holds floorboards, woodgrain, contact darkening and daylight.
 let floor=fabric(1536,1152,(c,w,h)=>{
  c.save();c.scale(w/13,h/10);c.translate(0,10);c.scale(1,-1)
  c.fillStyle='#815336';c.fillRect(0,0,13,10)
  const board=['#d49760','#ce8f57','#dda069','#e0ac7e','#d89863','#db9e6b','#ca8754']
  for(let i=0;i<68;i++){
   let x=i*.196
   for(let z=-2*rng();z<10;){
    let len=1.62+rng()*1.1
    c.fillStyle=board[~~(rng()*board.length)];c.fillRect(x,z,.189,len-.008)
    c.fillStyle='#fcebd528';c.fillRect(x,z,.009,len)
    for(let j=0;j<18;j++){
     let u=x+.184*rng()
     c.beginPath();c.moveTo(u,z);c.quadraticCurveTo(u-.016+rng()*.032,z+len*.45,u+.012*rng(),z+len)
     c.lineWidth=.002+rng()*.005;c.strokeStyle=rng()>.46?'#ffeecc39':'#542f211c';c.stroke()
    }
    z+=len
   }
  }
  function pool(x,z,a,b,col,amt){
   c.save();c.translate(x,z);c.scale(a,b)
   const g=c.createRadialGradient(0,0,.03,0,0,1)
   g.addColorStop(0,col);g.addColorStop(.65,col.slice(0,7)+amt);g.addColorStop(1,col.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  pool(6.9,9.8,3.3,4.0,'#ffe7acb0','58');pool(12.4,1.8,3.9,2.0,'#ffdf97b5','4e')
  pool(10,2.68,2.55,1.92,'#401e139c','55');pool(9.97,6.27,2.23,1.31,'#5724139a','66')
  pool(2.65,1.28,2.35,1.05,'#42160b9b','63');pool(2.62,5.63,2.02,.58,'#67392291','31')
  pool(1.31,8.65,1.43,1.2,'#42160b9b','63');pool(11,9.45,3.82,1.0,'#42160b9b','63')
  pool(7.15,9.22,.63,.66,'#42160b9b','63');pool(12.23,6.2,.85,3.9,'#42160b8e','63')
  for(let [x,z,u,v] of [[0,0,.55,0],[13,0,12.45,0],[0,10,0,9.45],[0,0,0,.55]]){
   let g=c.createLinearGradient(x,z,u,v);g.addColorStop(0,'#38161093');g.addColorStop(1,'#41171200')
   c.fillStyle=g;c.fillRect(0,0,13,10)
  }
  c.restore()
 })
 plane(6.5,0,5,13,10,floor,0,true)
 box(6.5,3.05,5,13,.1,10,milk)
 block(6.5,5,13,10,3.1,2.965)
 for(const z of [.05,9.95]){
  box(6.5,1.5,z,13,3,.1,shell)
  block(6.5,z,13,.11)
  for(let y of [.074,2.9])box(6.5,y,z,13,.148,.22,cream)
 }
 for(const x of [.05,12.95]){
  box(x,1.5,5,.1,3,10,x<1?0xe5dac9:shell)
  block(x,5,.11,10)
  for(let y of [.074,2.9])box(x,y,5,.22,.148,10,cream)
 }
 for(const z of [.32,3.06,5.87,8.62])box(6.5,2.94,z,12.78,.155,.155,oak)
 for(const x of [5.44,7.63])box(x,2.845,5,.138,.20,9.72,wood)

 // Panoramic windows with hand-drawn layers of rolling hills and oak canopies.
 const view=fabric(768,448,(c,w,h)=>{
  const horizon=c.createLinearGradient(0,0,0,h)
  horizon.addColorStop(0,'#64b4d9');horizon.addColorStop(.53,'#fff1bd');horizon.addColorStop(1,'#edc477')
  c.fillStyle=horizon;c.fillRect(0,0,w,h)
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,turn);c.fill()}
  dot(515,93,69,'#fff6be4d');dot(515,93,53,'#fff6be70');dot(515,93,40,'#fffad6')
  for(let i=0;i<12;i++){
   let x=rng()*w,y=20+108*rng()
   for(let a=0;a<4;a++){c.fillStyle='#ffffff5c';c.beginPath();c.ellipse(x+rng()*56,y+rng()*13,24,6,0,0,turn);c.fill()}
  }
  for(let [i,col] of ['#88a9af','#9eb991','#dab768','#81a268','#5e844c'].entries()){
   c.beginPath();c.moveTo(0,h)
   for(let x=0;x<=w;x+=6){
    let y=175+i*43+Math.sin(x*.013+i*3)*34+Math.cos(x*.029+i*2)*14
    c.lineTo(x,y)
   }
   c.lineTo(w,h);c.fillStyle=col;c.fill()
  }
  for(let [x,y,s] of [[80,279,1.15],[704,340,1.25],[433,325,.48],[242,350,.42],[601,365,.61],[340,395,.78]]){
   c.strokeStyle='#664832';c.lineWidth=16*s
   c.beginPath();c.moveTo(x,y-100*s);c.lineTo(x+8*s,y-50*s);c.lineTo(x,y+42*s);c.stroke()
   for(let i=0;i<70;i++){
    let u=2*rng()-1,v=rng()
    dot(x+u*86*s,y-92*s-70*s*v*Math.sqrt(1-u*u)+18*s*Math.abs(u),s*(15+23*rng()),['#487343','#527c40','#7a9c4a','#678842','#7a944e'][~~(rng()*5)])
   }
  }
  for(let i=0;i<245;i++)dot(rng()*w,425+rng()*62,10+rng()*29,['#225441','#3f6d3d','#7d953f','#4c823d'][i%4])
 },true)
 function windowUnit(x,z,w,h,angle=0,sill=.60,curtain=false){
  const cx=Math.cos(angle),sx=Math.sin(angle),y=sill+h*.5
  const B=(u,v,f,a,b,d,m)=>box(x+u*cx+f*sx,v,z+u*sx-f*cx,a,b,d,m,angle)
  B(0,y,.04,w+.21,h+.16,.08,cream)
  plane(x+sx*.091,y,z-cx*.091,w,h,view,angle)
  for(let j of [-1,1]){
   B(j*w/2,y,.114,.06,h+.04,.04,oak);B(0,y+j*h/2,.114,w,.054,.04,oak)
   B(j*w*.205,y,.11,.035,h,.025,cream)
   if(curtain)for(let l=0;l<6;l++)
     B(j*(w/2+.075-.086*l),1.48,.22+.033*(l%2),.09,2.68-.025*(l%2),.085,l%2?0xdaa569:0xefbe83)
  }
  B(0,y+h*.24,.112,w,.044,.03,cream)
  B(0,sill-.038,.09,w+.3,.08,.305,cream)
  if(curtain)B(0,2.81,.221,w+.70,.045,.05,walnut)
 }
 windowUnit(6.56,9.9,2.02,2.06,0,.56,true)
 windowUnit(.1,3.3,3.37,1.91,half,.62,true)
 windowUnit(.1,7.67,1.82,1.43,half,.94)
 windowUnit(12.90,2.61,3.62,1.90,-half,.63,true)
 windowUnit(12.90,6.96,2.08,1.27,-half,1.22)
 windowUnit(3.6,.10,2.3,1.43,pi,.94)
 windowUnit(9.94,.10,2.27,1.44,pi,.94)
 const art=fabric(512,320,(c,w,h)=>{
  c.fillStyle='#f9eacf';c.fillRect(0,0,w,h)
  c.beginPath();c.arc(366,88,49,0,turn);c.fillStyle='#f89b46';c.fill()
  for(let [i,col] of ['#e1ac74','#b66c4a','#557d6f','#23515a'].entries()){
   c.beginPath();c.moveTo(0,h)
   for(let x=0;x<=w;x++)c.lineTo(x,125+i*47+Math.sin(x*.013+2*i)*32+Math.sin(x*.022+2*i)*29)
   c.lineTo(w,h);c.fillStyle=col;c.fill()
  }
  c.strokeStyle='#55311e';c.lineWidth=4
  for(let [x,y] of [[94,67],[140,101],[209,47]]){
   c.beginPath();c.moveTo(x-12,y);c.quadraticCurveTo(x-5,y-3,x,y+8);c.quadraticCurveTo(x+5,y-3,x+12,y);c.stroke()
  }
 })
 function painting(x,y,z,w,angle=0){
  const h=w*.625,s=Math.sin(angle),c=Math.cos(angle)
  box(x,y,z,w+.18,h+.18,.055,walnut,angle)
  box(x+s*.031,y,z-c*.031,w+.12,h+.12,.015,cream,angle)
  plane(x+s*.041,y,z-c*.041,w,h,art,angle)
 }
 function lamp(x,z,len,r){
  cyl(x,2.975,z,.112,.05,walnut)
  cyl(x,3-len/2,z,.013,len,ink)
  cyl(x,3-len,z,r,.24,oak,r*.47,25)
  cyl(x,2.886-len,z,r*.99,.018,new T.Color(2.1,1.43,.64),r*.96,25)
  for(let j=0;j<20;j++){
   const a=turn*j/20,u=Math.sin(a)*r,v=Math.cos(a)*r
   tube([x+u,2.88-len,z+v],[x+u*.47,3.12-len,z+v*.47],.012,brass)
  }
 }
 function pot(x,y,z,s=1,col=cream){
  cyl(x,y+.17*s,z,.138*s,.34*s,col,.212*s,12)
  cyl(x,y+.32*s,z,.221*s,.067*s,col,.218*s,12)
  cyl(x,y+.356*s,z,.191*s,.016*s,walnut,.192*s,12)
  for(let i=0;i<12;i++){
   const a=i*2.4,top=.52+.46*i/12,u=Math.cos(a)*s,v=Math.sin(a)*s,t=.31-.17*i/12
   tube([x,y+.325*s,z],[x+u*t,y+top*s,z+v*t],s*.008,0x336535)
   const leaf=ball(x+u*t,y+top*s,z+v*t,.134*s,.334*s,.051*s,[0x64874a,0x437646,0x275f45,0x739555][i%4])
   leaf.rotation.order='YXZ';leaf.rotation.y=a+half;leaf.rotation.x=1.2-i*.075
  }
  if(!y)block(x,z,.37*s,.37*s,1.04*s)
 }
 function bookRow(x,y,z,w,h){
  let u=x-w/2,j=0
  while(u<x+w/2-.06){
   const a=.027+.041*rng(),b=h*(.66+.32*rng()),k=shades[~~(rng()*shades.length)]
   box(u+a/2,y+b/2,z,a-.003,b,.19,k)
   if(j%3)box(u+a/2,y+b*.77,z-.099,a*.79,.014,.006,cream)
   u+=a;j++
  }
 }
 // Entry door with sidelights, transom and woven runner.
 box(6.5,1.21,.128,2.53,2.42,.063,oak)
 for(let i of [-1,1]){
  box(6.5+i*.925,1.17,.178,.496,2.27,.073,cream)
  plane(6.5+i*.925,1.26,.223,.39,1.92,view,pi)
  for(let j=0;j<4;j++)box(6.5+i*.925,.48+j*.51,.242,.411,.037,.023,cream)
  box(6.5+i*.65,1.15,.18,.088,2.3,.094,walnut)
 }
 box(6.5,1.15,.18,1.204,2.30,.104,blue)
 for(let j=0;j<3;j++)for(let k=0;k<2;k++){
  let x=6.244+k*.512,y=.415+j*.699
  box(x,y,.246,.449,.606,.035,j===2?cream:0x295b58)
  box(x,y,.271,.391,.529,.039,j===2?0xb9d7d3:0x40726c)
 }
 box(6.05,1.05,.303,.09,.22,.051,brass)
 ball(6.05,1.076,.367,.125,.125,.118,brass)
 box(6.5,.009,1.56,1.48,.019,2.42,0xa94735)
 box(6.5,.019,1.56,1.36,.006,2.30,0xedc785)
 box(6.5,.024,1.56,1.29,.007,2.23,0x9d4229)
 for(let i=0;i<3;i++)for(let j=0;j<5;j++){
  let x=6.07+i*.43,z=.706+j*.434
  box(x,.029,z,.261,.004,.261,0xefc06e,.7854)
  box(x,.032,z,.178,.004,.178,i===1?blue:clay,.7854)
 }
 pot(7.16,0,9.31,1.45,clay)
 pot(5.9,0,9.39,.9,blue)
 lamp(6.54,3.07,.53,.293)
 // Living room hearth, reading sofa and rugs.
 box(1.71,1.5,5.9,3.24,3,.17,0xa4baaa);block(1.71,5.9,3.24,.17)
 box(5.02,1.5,5.90,.82,3,.17,0xa4baaa);block(5.02,5.90,.82,.17)
 box(5.42,1.5,7.88,.15,3,4.09,0xf6e3c8);block(5.42,7.88,.15,4.09)
 box(3.97,2.66,5.9,1.32,.68,.17,0xa4baaa);block(3.97,5.9,1.32,.2,3,2.32)
 for(let s of [-1,1])box(3.97+s*.684,1.19,5.9,.1,2.38,.224,oak)
 box(3.97,2.35,5.90,1.46,.104,.224,oak)
 box(1.71,.069,5.9,3.24,.14,.228,milk)
 box(1.97,1.5,5.71,1.92,3,.31,cream)
 for(let j=0;j<9;j++){
  let n=j%2?5:6
  for(let i=0;i<n;i++)box(.995+(i+.5)*1.95/n,.063+j*.122,5.532,1.95/n-.01,.115,.052,
   [0xd6a779,0xd19162,0xc08359,0xc99569][~~(rng()*4)])
 }
 box(1.97,.09,5.304,2.35,.18,.74,0xc57d4c)
 box(1.97,1.16,5.42,2.24,.148,.48,walnut)
 box(1.97,.594,5.499,1.26,.83,.095,ink)
 box(1.97,.56,5.437,1.13,.72,.056,0x20191b)
 block(1.97,5.4,2.34,.89,1.27)
 for(let i=0;i<9;i++){
  let x=1.52+i*.113,h=.16+rng()*.3
  ball(x,.29+h*.5,5.365,.164,h,.127,new T.Color(2,.38,.031)).rotation.z=.29*Math.cos(i*1.3)
  ball(x,.26+h*.32,5.304,.085,h*.61,.095,new T.Color(2.36,1.18,.14))
 }
 for(let j=0;j<3;j++)tube([1.49,.248+j*.01,5.23+j*.097],[2.46,.272+j*.01,5.23+j*.097],.057,walnut)
 painting(1.97,1.987,5.504,1.45)
 pot(1.075,1.232,5.34,.417,blue)
 for(let i of [0,1])cyl(2.8+i*.155,1.343-.027*i,5.39,.054,.219-.054*i,milk)
 lamp(2.52,3.06,.575,.45)
 box(2.64,.012,3.18,3.94,.024,3.21,blue)
 for(let [a,col] of [[.12,cream],[.20,blue],[.37,cream],[.52,0x759e93]]){
  box(2.64,.024+a*.01,3.18,3.94-a,.005,3.21-a,col)
 }
 for(let j=0;j<6;j++)for(let i=0;i<8;i++){
  let x=1.24+i*.4,z=2.16+j*.4
  box(x,.034,z,.244,.007,.244,i%2===j%2?cream:blue,.785)
  box(x,.039,z,.154,.006,.154,i%2===j%2?sun:0x92b6a3,.785)
 }
 const sofa=0x286764,cushion=0x438176
 block(2.34,1.256,2.98,1.00,1.03)
 for(let s of [-1,1])for(let k of [-1,1])tube([2.34+s*1.32,.019,1.25+k*.4],[2.34+s*1.27,.24,1.25+k*.37],.042,walnut)
 puff(2.34,.268,1.256,2.98,.234,1.0,sofa)
 puff(2.34,.651,.876,2.98,.779,.245,sofa)
 for(let i=0;i<3;i++){
  puff(1.466+.873*i,.443,1.365,.859,.176,.805,cushion)
  puff(1.466+.873*i,.773,1.068,.859,.555,.199,cushion).rotation.x=-.16
 }
 for(let s of [-1,1]){
  puff(2.34+s*1.407,.5,1.282,.198,.623,.944,sofa)
  puff(2.34+s*1.054,.726,1.309,.447,.45,.207,s<0?sun:clay,.098,-s*.35).rotation.x=-.227
 }
 puff(2.34,.703,1.279,.586,.335,.2,milk,.076)
 for(let i of [-1,0,1])ball(2.34+i*.169,.708,1.38,.082,.082,.024,[jade,sun,clay][i+1])
 puff(2.204,.442,3.04,1.43,.085,.805,oak,.039)
 block(2.204,3.04,1.43,.805,.53)
 for(let i of [-1,1])for(let j of [-1,1])tube([2.204+i*.61,.028,3.04+j*.31],[2.204+i*.55,.424,3.04+j*.25],.032,walnut,.045)
 for(let k=0;k<3;k++){
  box(1.947,.504+.042*k,3.043,.35,.039,.246,[blue,cream,clay][k],k*.12)
  box(1.947,.504+.042*k,3.043,.353,.023,.227,milk,k*.12)
 }
 pot(2.541,.486,3.145,.42,cream)
 pot(.584,0,4.639,1.62,clay)
 pot(.584,0,.668,.98,sun)
 cyl(4.305,.68,.929,.039,1.36,walnut)
 cyl(4.305,.042,.929,.22,.082,walnut)
 cyl(4.305,1.44,.929,.31,.423,new T.Color(1.84,1.24,.59),.18)
 block(4.305,.929,.39,.39,1.68)
 // Playroom. A striped reading fort, a bear, toy railway, books and colorful bunting.
 box(2.722,1.443,9.882,5.25,2.87,.051,0xebbc94)
 box(4.305,.76,9.659,1.75,1.506,.421,wood)
 box(4.305,.773,9.44,1.636,1.401,.03,walnut)
 for(let j=0;j<5;j++)box(4.305,.095+j*.352,9.58,1.725,.042,.495,oak)
 for(let j=0;j<4;j++){
  const y=.117+j*.352
  if(j===0){
   for(let i=0;i<3;i++){
    box(3.78+i*.528,y+.135,9.449,.485,.267,.312,[sky,cream,clay][i])
    box(3.78+i*.528,y+.183,9.29,.143,.043,.012,walnut)
   }
  }else{
   bookRow(4.026,y,9.361,.91,.306)
   if(j!==2)bookRow(4.824,y,9.36,.586,.232)
   else ball(4.865,y+.135,9.381,.25,.26,.25,sun)
  }
 }
 block(4.305,9.573,1.75,.605,1.56)
 pot(3.746,1.523,9.54,.62,jade)
 const teddy=(x,y,z,s)=>{
  const a=(u,v,f,w,h,d,col)=>ball(x+u*s,y+v*s,z+f*s,w*s,h*s,d*s,col)
  a(0,.207,0,.305,.353,.268,wood);a(0,.444,0,.394,.334,.299,oak)
  for(const i of [-1,1]){
   a(i*.144,.571,0,.128,.129,.083,wood);a(i*.138,.572,-.03,.079,.082,.047,cream)
   a(.078*i,.477,-.142,.029,.034,.032,ink);a(.137*i,.076,-.059,.183,.15,.18,oak)
   a(.165*i,.253,-.031,.116,.211,.152,oak)
  }
  a(0,.403,-.13,.199,.129,.099,cream);a(0,.427,-.188,.063,.044,.041,ink)
  a(0,.313,-.044,.294,.073,.281,berry)
 }
 teddy(4.833,1.526,9.55,.889)
 for(let j=0;j<13;j++){
  const pos=t=>[.31+t*.375,2.75-.436*Math.sin(t*pi/13),9.52]
  tube(pos(j),pos(j+1),.009,walnut)
  cyl(...pos(j+.5),.024,.281,shades[j%7],.162,3).position.y-=.124
 }
 for(let j=0;j<2;j++){
  const z=7.776+j*1.422
  for(let s of [-1,1])tube([1.45+s*.99,.01,z],[1.45-s*.139,2.093,z],.036,oak)
 }
 tube([1.45,1.881,7.692],[1.45,1.881,9.29],.039,wood)
 for(let i=0;i<8;i++)for(let s of [-1,1])
   box(1.45+s*.49,.916,7.873+i*.178,2.016,.026,.179,i%2?cream:0xd0684f).rotation.z=-s*1.066
 puff(1.45,.091,8.403,1.957,.163,1.521,0xdd885d)
 puff(1.45,.35,8.836,.715,.398,.4,milk,.111)
 teddy(1.384,.168,8.107,1.165)
 block(1.45,8.458,1.992,1.52,2)
 lamp(3.43,8.62,.521,.247)
 for(let i=0;i<5;i++)cyl(2.303,.012+i*.003,7.065,1.02-.115*i,.015,[jade,cream,sun,cream,0x77abb6][i],1.02-.115*i,44)
 for(let i=0;i<26;i++){
  let a=i*turn/26,b=(i+1)*turn/26
  for(let r of [.574,.675])tube([2.303+Math.sin(a)*r,.056,7.065+Math.cos(a)*r],[2.303+Math.sin(b)*r,.056,7.065+Math.cos(b)*r],.016,walnut)
 }
 for(let j=0;j<4;j++){
  let a=-.93+j*.52,x=2.303+.625*Math.sin(a),z=7.065+.625*Math.cos(a)
  box(x,.132,z,.235,.136,.15,shades[j],-a)
  if(j===0)cyl(x,.225,z,.045,.13,ink)
 }
 block(2.303,7.065,1.42,1.363,.25)
 for(let i=0;i<7;i++)box(2.32+.166*(i%3),.082+.15*Math.floor(i/3),8.913,.145,.145,.145,shades[i],.2*i)
 block(2.48,8.91,.51,.169,.52)
 // The kitchen window overlooks the hills. The range, open shelves, fruit,
 // and island stools use the same brass and jade palette as the front hall.
 function cabinet(x,z,w,d,h){
  box(x,h/2,z,w,h,d,0x2b6156)
  box(x,h-.024,z,w+.044,.063,d+.06,cream)
  block(x,z,w,d,h)
 }
 function face(x,z,w,n,h=.9){
  let v=w/n
  for(let i=0;i<n;i++){
   const u=x-w*.5+v*(i+.5)
   box(u,h*.52,z,v-.018,h*.87,.036,jade)
   box(u,h*.52,z-.024,v-.102,h*.73,.022,0x3b7b6c)
   box(u,h*.833,z-.055,.151,.023,.026,brass)
  }
 }
 cabinet(9.914,9.533,3.141,.711,.936)
 face(9.914,9.175,3.141,6)
 cabinet(12.48,7.492,.779,3.966,.936)
 for(let j=0;j<7;j++){
  box(12.083,.481,5.838+j*.544,.043,.799,.528,jade)
  box(12.021,.764,5.838+j*.544,.038,.023,.169,brass)
 }
 box(9.952,1.53,9.86,3.203,1.24,.094,0xedded0)
 for(let j=0;j<9;j++)box(9.952,.989+j*.127,9.809,3.203,.004,.01,0xcdbca4)
 for(let j=0;j<13;j++)box(8.403+j*.255,1.512,9.812,.004,1.154,.009,0xcdbca4)
 puff(11.941,1.078,9.422,.914,2.155,.893,0xb1bfbd)
 box(11.941,.713,8.959,.886,1.263,.072,0xd9ded5)
 box(11.941,1.748,8.959,.886,.763,.072,0xd9ded5)
 for(let y of [1.04,1.657])box(11.59,y,8.895,.033,.412,.074,ink)
 for(let i=0;i<4;i++)box(11.866+.111*i,1.785-.086*(i%3),8.913,.062,.085,.028,shades[i],i*.45)
 block(11.941,9.421,.913,.98,2.155)
 box(9.923,.534,9.092,1.014,.811,.084,ink)
 box(9.923,.481,9.046,.814,.492,.032,0x4b5557)
 box(9.923,.754,9.007,.821,.049,.05,0xbfc4be)
 box(9.923,.965,9.502,1.03,.035,.658,ink)
 for(let i=0;i<4;i++){
  cyl(9.684+.471*(i%2),.996,9.349+.295*Math.floor(i/2),.112,.028,0x515960)
  tube([9.668+.17*i,.869,9.045],[9.668+.17*i,.869,8.988],.035,brass)
 }
 cyl(9.686,1.111,9.64,.149,.199,clay,.159)
 cyl(9.686,1.225,9.64,.16,.041,clay,.081);ball(9.686,1.272,9.64,.08,.044,.08,ink)
 box(9.934,1.927,9.575,1.166,.142,.634,0x384842)
 box(9.934,2.443,9.682,.506,.923,.342,0x5a6562)
 box(9.934,1.851,9.407,.944,.025,.205,new T.Color(1.91,1.46,.71))
 for(let x of [8.85,10.988]){
  for(let y of [1.499,1.992]){
   box(x,y,9.686,.883,.061,.327,oak)
   for(let j=0;j<3;j++){
    cyl(x-.221+j*.223,y+.137,9.652,.079,.213,cream,.08)
    cyl(x-.221+j*.223,y+.253,9.652,.082,.027,wood)
   }
  }
 }
 pot(8.669,.947,9.474,.554,clay)
 box(12.431,.954,6.997,.493,.025,.848,0x838c89)
 box(12.431,.966,6.997,.443,.018,.752,0x4a5f64)
 tube([12.766,.945,6.996],[12.766,1.232,6.996],.028,ink)
 tube([12.766,1.232,6.996],[12.505,1.232,6.996],.024,ink)
 tube([12.505,1.232,6.996],[12.505,1.148,6.996],.024,ink)
 pot(12.53,.944,5.939,.479,milk)
 cabinet(9.817,6.565,2.792,.895,.943)
 face(9.817,6.099,2.792,6)
 box(9.817,.951,6.465,2.925,.074,1.163,cream)
 block(9.817,6.465,2.925,1.163,.993)
 for(let i=0;i<3;i++){
  const x=8.913+.904*i
  lamp(x,6.494,.751,.206)
  cyl(x,.679,5.593,.222,.075,oak)
  for(let s of [-1,1])for(let t of [-1,1])tube([x+s*.181,.01,5.593+t*.181],[x+s*.116,.673,5.593+t*.116],.023,ink)
  block(x,5.593,.436,.436,.715)
 }
 cyl(9.705,1.068,6.338,.124,.161,blue,.257)
 for(let i=0;i<8;i++)ball(9.705+.14*Math.sin(i*2.4),1.157+.027*Math.sin(i*81),6.338+.14*Math.cos(i*2.4),.137,.141,.135,[berry,sun,clay][i%3])
 pot(10.905,.99,6.512,.562,berry)
 // Round breakfast table with slatted chairs and a bright blue vase.
 lamp(9.921,2.682,.788,.435)
 cyl(9.921,.062,2.682,.465,.12,walnut,.362)
 cyl(9.921,.412,2.682,.276,.599,wood,.105)
 cyl(9.921,.754,2.682,1.075,.084,oak,1.075,42)
 block(9.921,2.682,1.971,1.971,.822)
 for(let i=0;i<6;i++){
  const a=i*pi/3,dx=Math.sin(a),dz=Math.cos(a),x=9.921+dx*1.248,z=2.682+dz*1.248
  const P=(u,y,v)=>[x+u*dz+dx*v,y,z+v*dz-u*dx]
  box(...P(0,.462,0),.488,.081,.456,oak,-a)
  for(let s of [-1,1])for(let t of [-1,1])tube(P(s*.215,.01,t*.209),P(s*.195,.456,t*.18),.026,walnut)
  for(let j=-2;j<=2;j++)tube(P(.095*j,.463,.205),P(.095*j,.927,.286),.021,wood)
  box(...P(0,.92,.286),.49,.139,.055,i%2?jade:wood,-a)
  block(x,z,.476,.502,.99)
  cyl(9.921+dx*.806,.802,2.682+dz*.806,.171,.026,milk,.192)
 }
 pot(9.921,.806,2.682,.773,blue)
 pot(12.389,0,4.982,1.28,cream)
 painting(5.56,1.684,7.926,1.967,half)
}
