// Two maps are shared by every block. The street batch bakes each tint into
// its vertices, so a whole block of mixed trees takes two draw calls.
const assets = new WeakMap()
const {sin,cos,sqrt,PI,floor,min,max}=Math
const TAU=2*PI
function random(key){
 let seed=2166136261
 for(const c of String(key))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 return ()=>{
  let u=seed=seed+0x9e3779b9|0
  u=Math.imul(u^u>>>16,0x21f0aaad)
  u=Math.imul(u^u>>>15,0x735a2d97)
  return ((u^u>>>15)>>>0)/4294967296
 }
}
function texture(T,pixels,size){
 const t=new T.DataTexture(pixels,size,size)
 t.colorSpace=T.SRGBColorSpace
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
function bark(T){
 const n=128,p=new Uint8ClampedArray(n*n*4),rand=random('ridges')
 const noise=Float32Array.from({length:4096},rand)
 const field=(u,v,cols,rows)=>{
  let x=u*cols,y=v*rows,i=floor(x),j=floor(y)
  const r=j&(rows-1),s=(j+1)&(rows-1),l=i&(cols-1),m=(i+1)&(cols-1)
  const a=x-i,b=y-j
  return (noise[r*64+l]*(1-a)+noise[r*64+m]*a)*(1-b)+(noise[s*64+l]*(1-a)+noise[s*64+m]*a)*b
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=i/n,v=j/n,src=u+.046*field(u,v,8,4)+.011*field(u,v,16,16),k=(j*n+i)*4
  const g=field(src,v,32,4)*.55+field(src,v,64,16)*.24+field(src,v,16,8)*.21
  const light=94+g*148+(g<.39?-28:16)+rand()*29
  p[k]=light*1.04;p[k+1]=light;p[k+2]=light*.95;p[k+3]=255
 }
 return texture(T,new Uint8Array(p.buffer),n)
}
// Foliage atlas. Three broadleaf silhouettes and one conifer bough.
// Keep colour in transparent texels for clean filtered edges at a distance.
function leaves(T){
 const n=512,p=new Uint8ClampedArray(n*n*4),rand=random('foliage')
 for(let k=0;k<p.length;k+=4){p[k]=174;p[k+1]=183;p[k+2]=169}
 for(let tile=0;tile<4;tile++){
  const ox=(tile&1)*256,oy=(tile>>1)*256,pine=tile===3
  function paint(x,y,w,h,a,value,twig=false){
   const r=max(w,h),c=cos(a),s=sin(a)
   const l=max(3,floor(x-r)),R=min(252,x+r),b=max(3,floor(y-r)),t=min(252,y+r)
   for(let j=b;j<=t;j++)for(let i=l;i<=R;i++){
    const dx=i-x,dy=j-y
    const u=(c*dx+s*dy)/w,v=(c*dy-s*dx)/h
    if(u*u+v*v>1)continue
    const k=((j+oy)*n+ox+i)*4,light=value+(v>0?10:-7)+u*8
    p[k]=light*(twig?1.21:1);p[k+1]=light;p[k+2]=light*(twig?.7:.90);p[k+3]=255
   }
  }
  function stroke(x,y,X,Y,w,v){
   const len=Math.hypot(X-x,Y-y)
   for(let j=0;j<=len;j+=.95){
    const u=j/len
    paint(x+(X-x)*u,y+(Y-y)*u,w*(1-.44*u),w*(1-.44*u),0,v,true)
   }
  }
  const count=pine?20:32
  for(let j=0;j<count;j++){
   const a=j*2.4+tile*.7,s=sqrt((count-j)/count)
   const u=(j+.5)/count,side=j%2?1:-1
   const x=pine?128+side*(92-u*86):128+cos(a)*87*s
   const y=pine?62+146*u:131+sin(a)*86*s+(tile===1?cos(a)*12*s:0)
   const kx=pine?127:128+(x-128)*.33+rand()*17-9,ky=pine?25+160*u:24+(y-24)*.61
   stroke(128,18,kx,ky,1.92,104);stroke(kx,ky,x,y,1.32,134)
   // Build the small twig fans back to front, and gild their upper tips.
   for(let f=0;f<6;f++){
    const b=f*2.4+a,v=rand()*13+9,X=x+cos(b)*v,Y=y+sin(b)*v
    stroke(x,y,X,Y,1.1,124)
    const base=126+Y*.26+(1-s)*17+rand()*42
    for(let l=0;l<(pine?28:18);l++){
     const ang=rand()*TAU,r=sqrt(rand())*(tile===1?16:22)
     const xx=X+cos(ang)*r,yy=Y+sin(ang)*r
     if((xx-128)**2+(yy-128)**2>119**2 && !pine)continue
     const direction=pine?1.57-side*.77+(rand()-.5)*.88:ang+(rand()-.5)*1.64
     const len=pine?6+rand()*6:3.2+rand()*4
     paint(xx,yy,len,pine?1.35:len*(.38+rand()*.21),direction,base+rand()*53-20)
    }
   }
  }
 }
 return texture(T,new Uint8Array(p.buffer),n)
}
function palette(T){
 if(assets.has(T))return assets.get(T)
 const barkMap=bark(T),leafMap=leaves(T)
 const timber=[0x705c4c,0x66584d,0x796148,0x5f554b,0x775745].map(color=>
  new T.MeshLambertMaterial({color,map:barkMap}))
 const hues=[
  [0x9faf66,0x90aa57,0x869d53,0xa8aa54,0x7f9f5d,0xc1a453],
  [0x698b55,0x5f8450,0x5a7751,0x6d864e,0x7b924f],
  [0x617f63,0x52745a,0x507756,0x466f54]
 ]
 const sprays=hues.map(row=>row.map(hex=>[.81,1.12,1.46].map(v=>
  new T.MeshLambertMaterial({color:new T.Color(hex).multiplyScalar(v),map:leafMap,side:T.DoubleSide,alphaTest:.37}))))
 const bank={timber,sprays};assets.set(T,bank);return bank
}
export function streetTree(K,x,y,z,h,seed){
 const {T}=K,rand=random(seed??(x*137+z*71)),pick=arr=>arr[floor(rand()*arr.length)]
 const {timber,sprays}=palette(T),species=rand()
 const pine=species<.225,coast=species>=.225&&species<.61
 const tint=pick(sprays[pine?2:coast?1:0])
 const vec=(a,b,c)=>new T.Vector3(a,b,c)
 const bin=()=>({p:[],n:[],uv:[],i:[]})
 const wood=bin(),tops=[bin(),bin(),bin()]
 const phase=rand()*TAU
 function emit({p,n,uv,i},mat){
  if(!i.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(i)
  const mesh=K.mesh(g,mat,x,y,z)
  mesh.scale.setScalar(h)
 }
 // Rings follow the bends, rather than meeting end-to-end as cylinders.
 function limb(path,radii,sides){
  const {p,n,uv,i}=wood
  let normal=null,v=rand()
  for(let j=0;j<path.length;j++){
   const q=path[j],axis=path[min(j+1,path.length-1)].clone().sub(path[max(0,j-1)]).normalize()
   if(!normal)normal=Math.abs(axis.x)>.8?vec(0,0,1):vec(1,0,0)
   normal.addScaledVector(axis,-normal.dot(axis)).normalize()
   const binormal=axis.clone().cross(normal)
   if(j)v+=q.distanceTo(path[j-1])*h/1.62
   for(let k=0;k<=sides;k++){
    const a=k*TAU/sides+phase+j*.097,c=cos(a),s=sin(a)
    const nx=normal.x*c+binormal.x*s,ny=normal.y*c+binormal.y*s,nz=normal.z*c+binormal.z*s
    const r=radii[j]*(1+.076*sin(3*a+v))
    const base=p.length/3
    p.push(q.x+r*nx,q.y+r*ny,q.z+r*nz);n.push(nx,ny,nz);uv.push(k/sides,v)
    if(j&&k){const o=base-sides-1;i.push(o-1,o,base,base,base-1,o-1)}
   }
  }
 }
 function card(center,width,height,az,tilt,tile,tone){
  const {p,n,uv,i}=tops[tone],b=p.length/3
  const dx=cos(az),dz=sin(az),s=sin(tilt),c=cos(tilt),flip=rand()<.5
  const cy=min(center.y,1-c*height*.5)
  for(const [l,m] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const u=l*width*.5,v=m*height*.5
   p.push(center.x+dx*u+dz*s*v,cy+c*v,center.z+dz*u-dx*s*v)
   // Soft normals mimic a volumetric crown even when a card is nearly edge-on.
   const N=vec(-dz*.7+dx*.51*l,s*.5+m*.56,dx*.7+dz*.51*l).normalize()
   n.push(N.x,N.y,N.z)
   uv.push((tile&1)*.5+.25+(flip?-l:l)*.244,(tile>>1)*.5+.25+m*.244)
  }
  i.push(b,b+1,b+2,b,b+2,b+3)
 }
 const base=vec(0,-.017,0)
 const lean=(pine?.013:.05)*rand(),sx=lean*cos(phase),sz=lean*sin(phase)
 const at=v=>vec(sx*v,v,sz*v)
 if(pine){
  const width=.215+rand()*.135
  limb([base,at(.049),at(.285),at(.52),at(.76),at(.98)],[.035,.024,.020,.016,.011,.002],6)
  for(let j=0;j<13;j++){
   const az=phase+j*2.4+rand()*.23,f=j/13,y=.25+f*.654+rand()*.035
   const r=width*(1-.71*f)*(.73+.25*rand())
   const tip=vec(sx*y+r*cos(az),y+.051+rand()*.045,sz*y+r*sin(az))
   const start=at(y),mid=start.clone().lerp(tip,.72)
   limb([start,tip],[.008*(1-.65*f),.001],3)
   const tone=f>.72?2:j%2
   card(mid,r*1.55,.27-.095*f,az+1.57,-.22-rand()*.38,3,tone)
   card(mid,r*1.28,.238-.11*f,az-.17,.65,3,1)
  }
  for(let j=0;j<3;j++)card(at(.855),.21,.29,phase+j*PI/3,0,3,2)
 }else{
  const trunk=(coast?.044:.035)*(.88+rand()*.28),radius=(coast?.352:.306)*(.88+rand()*.23)
  const split=(coast?.236:.303)+rand()*.084
  const fork=vec(sx,split,sz),leader=vec(sx*.77,.523+rand()*.042,sz*1.41)
  limb([base,at(.052),fork,leader],[1.47*trunk,trunk,.81*trunk,.43*trunk],7)
  for(let j=0;j<5;j++){
   const az=phase+j*2.4+.37*rand(),rise=j/5
   const start=j<3?fork:leader
   const r=radius*(1-rise*.32)*(.85+.23*rand())
   const extend=(a,d,y)=>vec(start.x+cos(a)*d,y,start.z+sin(a)*d)
   const tip=extend(az,r,.542+rise*.245+rand()*.064)
   const knee=extend(az+(rand()-.5)*.83,r*.52,start.y+(tip.y-start.y)*(.28+rand()*.33))
   const aux=extend(az+(j%2?1:-1)*(.46+rand()*.42),r*.8,tip.y+.051+rand()*.032)
   limb([start,knee,tip],[trunk*.57,trunk*.39,.0036],4)
   limb([knee,aux],[trunk*.28,.0021],3)
   const w=(coast?.488:.439)*(.89+.18*rand())
   for(let k=0;k<3;k++)card(tip,w,w*.84,az+k*1.047,[-.62,.35,1.10][k],floor(rand()*3),j<2?0:1)
   for(let k=0;k<2;k++)card(aux,w*.82,w*.76,az+1.57*k,k?.66:-.44,floor(rand()*3),j<3?1:2)
  }
  const cap=vec(sx,.797,sz)
  limb([leader,cap],[.016,.002],3)
  for(let k=0;k<5;k++){
   const a=phase+k*2.4
   const q=vec(cap.x+.07*cos(a),cap.y,cap.z+.07*sin(a))
   card(q,.49,.406,a,k<2?0:(rand()-.5)*1.9,floor(rand()*3),k<3?2:1)
  }
 }
 emit(wood,pick(timber));tops.forEach((g,i)=>emit(g,tint[i]))
}
