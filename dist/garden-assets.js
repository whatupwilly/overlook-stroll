// Freestanding design studies. Local +Z is the sitting direction.
// Shared grain and botanical palettes let the scene batch all of the plants.
const styles = new WeakMap()
function materials(K){
  if(styles.has(K))return styles.get(K)
  const {T}=K
  let data=new Uint8Array(256*64*4)
  for(let j=0;j<64;j++)for(let i=0;i<256;i++){
    const n=j+.68*Math.sin(.04*i)+.67*Math.sin(.017*i+j*.2)
    const p=4*(j*256+i),v=228+7*Math.sin(n*1.9)+6*Math.sin(n*.71)+7*Math.sin(n*5.7)+6*Math.sin(i*11+j*21)
    data[p]=v;data[p+1]=v;data[p+2]=v;data[p+3]=255
  }
  function tex(bytes,w,h){
    const t=new T.DataTexture(bytes,w,h)
    t.colorSpace=T.SRGBColorSpace
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
    t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
    return t
  }
  let grain=tex(data,256,64)
  const timber=[0xd79051,0xe09d63,0xc58954,0xd49362].map(color=>new T.MeshStandardMaterial({map:grain,color,roughness:.8}))
  const green=[
    [0x273b16,0x65832d],[0x415d16,0xa2b449],[0x586e24,0xc3c966],
    [0x293a25,0x60835b],[0x324922,0x6a913c],[0x4f681e,0x86b535],
    [0x60582a,0xcdb572],[0x4b582e,0xa5b163],[0x374332,0x82956c],
    [0xb94227,0xf7975f],[0xb6ba7b,0xfff4dc],[0x691e22,0xc03e32],
    [0x8a231e,0xea643b],[0x641e23,0xb63529],[0x292e1a,0x4b6c2f],[0x455e27,0x789947]
  ]
  data=new Uint8Array(32*128*4)
  for(let j=0;j<128;j++)for(let i=0;i<32;i++){
    const [a,b]=green[j>>3],p=(j*32+i)*4,t=i/31
    for(let k=0;k<3;k++){
      const shift=16-k*8
      data[p+k]=((a>>shift)&255)*(1-t)+((b>>shift)&255)*t
    }
    data[p+3]=255
  }
  const botany=new T.MeshStandardMaterial({map:tex(data,32,128),side:T.DoubleSide,roughness:.94})
  const glow=new T.MeshBasicMaterial({color:0xffde8f})
  const o={timber,botany,glow}
  styles.set(K,o)
  return o
}
function rng(seed){
  let n=seed|0
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
const {sin,cos,PI}=Math
const tau=PI*2
// All botanical strokes for one clump share a mesh.
function foliage(K,x,y,z,size){
  const p=[],idx=[],uv=[],{T}=K
  function leaf(a,b,width,color,arch=.15,segments=3,turn=0){
    const [ax,ay,az]=a,dx=b[0]-ax,dy=b[1]-ay,dz=b[2]-az
    const azimuth=Math.atan2(dz,dx)+turn,j=p.length/3
    const sx=-sin(azimuth),sz=cos(azimuth)
    const v=(color+.5)/16
    for(let i=0;i<=segments;i++){
      const t=i/segments,h=4*t*(1-t),s=width*(.035+(.92*h+.30*(1-t))*(1-.24*t))
      const cx=ax+dx*t,cy=ay+dy*t+arch*h,cz=az+dz*t,q=j+3*i
      p.push(cx-s*sx,cy,cz-s*sz,cx,cy+s*.24,cz,cx+s*sx,cy-s*.12,cz+s*sz)
      uv.push(.08+.71*t,v,.25+.68*t,v,.06+.62*t,v)
      if(i)idx.push(q-3,q-2,q,q-2,q+1,q,q-2,q-1,q+1,q-1,q+2,q+1)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    K.mesh(g,materials(K).botany,x,y,z).scale.setScalar(size)
  }
  return {leaf,finish}
}
function maple(K,x,z){
  const r=rng(61),{leaf,finish}=foliage(K,x,.04,z,1)
  const trunk=[.07,.55,.01]
  const wood=(a,b,s,e)=>K.beam([x+a[0],.04+a[1],z+a[2]],[x+b[0],.04+b[1],z+b[2]],s,0x705449,7,e)
  wood([0,0,0],trunk,.062,.042)
  for(let j=0;j<7;j++){
    const a=j*2.4,t=.42+r()*.21
    const fork=[.07+cos(a)*t*.54,.84+r()*.2,sin(a)*t*.54]
    wood(trunk,fork,.027,.017)
    for(let k=0;k<4;k++){
      let b=a+(k-2)*.36,l=k===0?.16:t*(.76+r()*.35)
      let tip=[cos(b)*l,1.16+.56*(.75-l)+r()*.14,sin(b)*l]
      wood(fork,tip,.012,.004)
      for(let i=0;i<23;i++){
        const theta=i*2.4,q=r()*.235,ox=tip[0]+cos(theta)*q,oz=tip[2]+sin(theta)*q
        const oy=tip[1]+.085*r()-q*q
        leaf([ox,oy,oz],[ox+cos(theta)*.152,oy-.086*r(),oz+sin(theta)*.152],.051,11+(r()*3|0),.027,2)
      }
    }
  }
  finish()
}
export function plant(K,x,z,style='japanese',scale=1){
  const r=rng((Math.round(x*1151)^Math.round(z*9221)*65537)^13502)
  const {leaf,finish}=foliage(K,x,.016,z,scale)
  const n=r()
  function tuft(cx,cz,s,colors,blade=.012,count=54){
    for(let i=0;i<count;i++){
      let a=i*2.4,t=Math.sqrt(r()),radius=(.07+t*.33)*s,h=(.48-.43*t*t+r()*.095)*s
      let dx=cos(a),dz=sin(a)
      leaf([cx+dx*.038*s,-.025,cz+dz*.038*s],[cx+radius*dx,h,cz+radius*dz],s*blade*(.65+.46*r()),colors[r()*colors.length|0],s*(.065+.078*t),4)
    }
  }
  function shrub(cx,cz,s,colors){
    for(let i=0;i<126;i++){
      let t=r(),a=i*2.4,l=Math.sqrt(1-t*t)*.33*s,ox=cx+l*cos(a),oz=cz+l*sin(a),oy=(.06+.47*t)*s
      leaf([ox-.077*s*cos(a),oy-.148*s,oz-.077*s*sin(a)],[ox+.077*s*cos(a),oy+.004,oz+.077*s*sin(a)],s*.056,colors[r()*colors.length|0],.048*s,2)
    }
  }
  function fern(cx,cz,s){
    for(let i=0;i<11;i++){
      let a=i*2.4,dx=cos(a),dz=sin(a),l=s*(.33+r()*.13),h=s*(.08+r()*.24),arc=s*.144
      const pt=t=>[cx+l*dx*t,h*t+arc*4*t*(1-t),cz+l*dz*t]
      leaf(pt(0),pt(1),.006*s,2,arc,5)
      for(let j=1;j<=7;j++)for(let sign of [-1,1]){
        let t=j/8,u=pt(t),v=pt(t+.125),size=s*(.093-.072*t)
        v[0]+=dz*size*sign;v[2]-=dx*size*sign
        leaf(u,v,s*.016,4+(r()*2|0),.013*s,2)
      }
    }
  }
  function bloom(ox,oy,oz,color,scale){
    for(let j=0;j<13;j++){
      const a=j*2.4,l=scale*(.03+r()*.078)
      leaf([ox,oy,oz],[ox+cos(a)*l,oy+.132*scale-l,oz+sin(a)*l],scale*.029,color,.026*scale,2)
    }
  }
  if(style==='woodland'){
    tuft(-.055,.02,1.05,[6,7,8],.0095,83)
    tuft(.19,.078,.61,[6,7],.007,30)
    if(n<.67){
      for(let i=0;i<15;i++){
        let a=i*2.4,t=.13+.25*r(),ex=cos(a)*t,ez=sin(a)*t,h=.23+r()*.25
        leaf([0,0,0],[ex,h,ez],.005,8,.026,2)
        bloom(ex,h,ez,9,.39)
      }
    }
  }else if(style==='lush'){
    if(n<.46)fern(0,0,1.07)
    else{
      tuft(-.02,0,1.23,[3,4,5,14],.064,40)
      if(n<.83)for(let i=0;i<5;i++){
        let a=i*2.4,t=.185*r(),h=.56+r()*.155
        leaf([0,0,0],[cos(a)*t,h,sin(a)*t],.011,3,.014,2)
        bloom(cos(a)*t,h,sin(a)*t,10,1)
      }
    }
    tuft(.195,.179,.58,[0,1,4,5],.028,23)
  }else{
    if(n<.55)shrub(-.06,.015,.98,[14,15,4,0])
    else if(n<.77)fern(.01,0,.95)
    else {
      const stone=K.mesh(new K.T.DodecahedronGeometry(1,1),0x847b6b,x-.07*scale,.078*scale,z-.043*scale)
      stone.scale.set(.29*scale,.198*scale,.255*scale);stone.rotation.set(-.106,n*5,.15)
    }
    tuft(.212,.107,.62,[1,2,7],.013,40)
  }
  finish()
}
// Cushion cores and loose throws are radiused in model space so their foam
// edges stay rounded even on a narrow chair.
function cushionGeometry(T,w,h,d,r,loft=0){
  const g=new T.BoxGeometry(w,h,d,7,6,6),p=g.attributes.position
  const half=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=half.clone().negate(),v=new T.Vector3(),q=v.clone()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);q.copy(v).clamp(lo,half)
    v.sub(q).normalize().multiplyScalar(r).add(q)
    if(loft>0){
      let u=v.x*2/w,t=v.y*2/h
      v.z+=Math.sign(v.z)*loft*(1-u*u)*(1-t*t)
      v.x*=1-.051*(1-t*t)
      v.y*=1-.044*(1-u*u)
    }
    p.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeVertexNormals()
  return g
}
export function buildFurniture(K,{type,x,z,w,d,angle=0}){
  const {T}=K
  const {timber,glow}=materials(K)
  const pt=(u,h,v)=>[x+u*cos(angle)+v*sin(angle),.04+h,z+v*cos(angle)-u*sin(angle)]
  const box=(u,y,v,a,b,c,m=timber[0])=>K.box(...pt(u,y,v),a,b,c,m,angle)
  const cylinder=(u,y,v,top,bottom,height,m,n=20)=>K.cyl(...pt(u,y,v),top,bottom,height,m,n)
  const mesh=(g,m,u,y,v)=>{const obj=K.mesh(g,m,...pt(u,y,v));obj.rotation.y=angle;return obj}
  const bar=(u,y,v,a,b,c,m=timber[0])=>box(u,y,v,b,a,c,m).rotateZ(PI/2)
  const sides=[-1,1]
  if(type==='maple'){maple(K,x,z);return}
  if(type==='bollard'){
    cylinder(0,.183,0,.039,.042,.366,0x342d28)
    cylinder(0,.026,0,.065,.076,.052,0x302b23)
    cylinder(0,.397,0,.042,.042,.066,glow)
    cylinder(0,.443,0,.047,.081,.033,0x322f25)
    cylinder(0,.461,0,.023,.047,.014,0x55432f)
    return
  }
  if(type==='pergola'){
    w=w||4.24;d=d||3.9
    const H=2.49
    for(let a of sides)for(let b of sides){
      let px=a*(w/2-.1),pz=b*(d/2-.1)
      bar(px,H/2,pz,.141,H,.141,timber[1])
      box(px,.041,pz,.154,.082,.154,0x4f493e)
      for(let s of sides){
        const screw=cylinder(px,H+.077,pz+s*.101,.009,.009,.017,0x594337,8)
        screw.rotateX(PI/2)
      }
    }
    for(let s of sides){
      box(0,H+.09,s*(d/2-.1),w,.18,.197,timber[0])
      box(s*(w/2-.1),H+.09,0,d-.39,.18,.197,timber[1]).rotateY(PI/2)
    }
    let n=Math.max(3,Math.round((w-.38)/.205))
    // Parallel roof battens, mounted inside the deep fascia.
    for(let i=0;i<n;i++){
      const px=(i+.5)*(w-.396)/n-w/2+.198
      box(px,H+.103,0,d-.39,.144,.061,timber[i%4]).rotateY(PI/2)
    }
    for(let s of sides)for(let i=-1;i<=1;i++){
      const l=w*.36*i,q=s*(d/2-.1)
      cylinder(l,H-.007,q,.055,.054,.017,0x503b28)
      cylinder(l,H-.018,q,.042,.041,.009,glow)
    }
    return
  }
  if(type==='coffee'){
    w=w||1.22;d=d||.61
    const h=.404
    for(let s of sides){
      for(let t of sides)bar(s*(w/2-.049),h/2,t*(d/2-.049),.061,h,.061,timber[1])
      box(0,.271,s*(d/2-.051),w-.161,.211,.042,timber[2])
      box(s*(w/2-.049),.271,0,d-.161,.211,.042,timber[0]).rotateY(PI/2)
    }
    const n=Math.max(3,Math.floor(d/.096))
    for(let i=0;i<n;i++)box(0,h-.02,(i+.5)*d/n-d/2,w,.04,d/n-.003,timber[i%4])
    const px=-w*.165
    cylinder(px,h+.089,0,.119,.082,.178,0xa3977b,24)
    cylinder(px,h+.173,0,.123,.123,.018,0xbcb29a,24)
    cylinder(px,h+.184,0,.112,.112,.007,0x4d3924,24)
    const [ox,oy,oz]=pt(px,h+.18,0),{leaf,finish}=foliage(K,ox,oy,oz,1)
    for(let i=0;i<42;i++){
      let a=2.4*i,t=(i+.5)/42,l=.064+t*.142
      leaf([.02*cos(a),0,.02*sin(a)],[l*cos(a),.214-t*t*.236,l*sin(a)],.027,3+(i%3),.057,4)
    }
    finish()
    function lantern(cx,cz,height,r){
      const iron=0x423227
      cylinder(cx,h+.01,cz,r,r,.021,iron)
      cylinder(cx,h+height-.013,cz,.049,r,.04,iron)
      cylinder(cx,h+height+.013,cz,.044,.044,.021,iron)
      cylinder(cx,h+.062,cz,r*.57,r*.59,.103,0xffdda7)
      cylinder(cx,h+.114,cz,r*.565,r*.565,.012,glow)
      mesh(new T.SphereGeometry(.014,8,5),glow,cx,h+.137,cz).scale.y=1.6
      for(let i=0;i<4;i++){
        let a=tau*i/4
        cylinder(cx+r*.92*cos(a),h+height*.5,cz+r*.92*sin(a),.004,.004,height-.032,iron,6)
      }
      mesh(new T.TorusGeometry(.041,.004,5,16,PI),iron,cx,h+height+.02,cz)
    }
    lantern(w*.126,-.067,.298,.087)
    lantern(w*.232,.086,.234,.073)
    return
  }
  if(type!=='sofa'&&type!=='chair')return
  w=w||(type==='sofa'?2.134:.812);d=d||.912
  const n=type==='chair'?1:Math.max(2,Math.round(w/.76)),cw=(w-.134)/n
  for(let s of sides){
    for(let j of sides)bar(s*(w/2-.027),.329,j*(d/2-.027),.054,.658,.054,timber[1])
    box(0,.216,s*(d/2-.031),w-.105,.075,.052,timber[2])
    box(s*(w/2-.027),.216,0,d-.101,.073,.05,timber[2]).rotateY(PI/2)
    box(s*(w/2-.027),.646,0,d,.039,.061,timber[1]).rotateY(PI/2)
    const ns=Math.floor((d-.1)/.063)
    for(let j=0;j<ns;j++)bar(s*(w/2-.027),.438,(j+.5)*(d-.11)/ns-(d-.11)/2,.025,.382,.024,timber[j%4])
  }
  box(0,.676,-d/2+.027,w,.046,.056,timber[1])
  const slats=Math.max(5,Math.round((w-.11)/.069))
  for(let j=0;j<slats;j++){
    let u=(j+.5)*(w-.11)/slats-(w-.11)/2
    bar(u,.444,-d/2+.027,.027,.423,.025,timber[j%4])
    box(u,.244,0,.05,.03,d-.109,timber[2])
  }
  const linen=0xeee1ca
  const base=cushionGeometry(T,cw-.008,.153,d-.103,.041)
  const back=cushionGeometry(T,cw-.006,.449,.164,.067,.028)
  for(let i=0;i<n;i++){
    const u=(i+.5)*cw-(w-.134)/2
    mesh(base,linen,u,.333,.026)
    mesh(back,0xf1e5cf,u,.616,-d/2+.186).rotateX(-.161)
  }
  const pillow=cushionGeometry(T,.364,.386,.128,.055,.052)
  for(let s of (n===1?[1]:sides)){
    const part=mesh(pillow,n===1?0x65774b:0xdbb68f,s*(w/2-.268),.59,-d/2+.397)
    part.rotateY(-s*.34).rotateX(-.283).rotateZ(-s*.179)
  }
  if(n>1)mesh(pillow,0x697a47,w*.146,.597,-d/2+.412).rotateX(-.26).rotateZ(.101)
}
