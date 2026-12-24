// A single 2 MiB mipmapped strip atlas for the entire neighborhood. Grain,
// laps, shingles, reflected trees and masonry are modelled at different scales.
// Side gutters let the rows minify without borrowing the next material.
const TILE=0x1000000
export const skin=(color,finish)=>finish*TILE+(color&0xffffff)
export const fin={plain:0,shingle:1,siding:2,wood:3,tile:4,brick:5,stone:6,cedar:7,
 grass:8,gravel:9,pavement:10,stucco:11,window:12,warm:13,panels:14,slat:15}
const span=[8,8,6,4.8,7,4,4,4.6,6,4.5,6,5,3.8,2.4,6,3.4]
let material
function createMaterial(T){
 const W=512,H=64,rows=16,data=new Uint8Array(W*H*rows*4)
 function hash(x,y){
  let n=(Math.imul(x,374761393)+Math.imul(y,668265263))|0
  n=Math.imul(n^(n>>>13),1274126177)
  return ((n^(n>>>16))>>>0)/4294967296
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const y=Math.max(0,Math.min(55,j-4)),noise=hash(i,y)-.5,band=hash(i>>2,y>>2)-.5
  const put=(layer,r,g=r,b=r)=>{
   let k=((layer*H+j)*W+i)*4
   data[k]=Math.min(255,Math.max(0,r));data[k+1]=Math.min(255,Math.max(0,g))
   data[k+2]=Math.min(255,Math.max(0,b));data[k+3]=255
  }
  put(0,255)
  let course=Math.floor(y/5),tile=Math.floor((i+course*13)/23)
  put(1,226+hash(tile,course)*27+noise*27-(y%5===4?49:y%5===3?16:0)-((i+course*13)%23===0?29:0))
  put(2,244+noise*5+band*3+(y%4)*3-(y%4===3?37:0))
  const grain=4*Math.sin(i*.14)+8*Math.sin(i*.73+Math.cos(i*.118+y*.092))
  put(3,238+grain+noise*10+hash(i,y>>5)*10)
  put(4,221+27*Math.cos(i*.792)+noise*10+hash(i>>3,y>>3)*14-(y%7===6?42:0))
  for(let k of [5,6]){
   const height=k===5?5:8,stripe=Math.floor(y/height),l=k===5?25:[33,46,37,26][stripe%4],s=i+stripe*15
   const seam=s%l<1.1||y%height===0
   const value=k===5?216+hash(Math.floor(s/l),stripe)*39:183+hash(Math.floor(s/l),stripe)*72
   put(k,(seam?(k===5?167:142):value)+noise*17+band*7+(y%height===height-1?11:0))
  }
  put(7,225+grain*.54+noise*9+hash(i>>4,9)*27-(i%16<1?59:0))
  const patch=hash(i>>4,y>>3)-.5
  const lawn=234+noise*34+band*18+patch*14+Math.sin(i*.118+y*.061)*5
  put(8,lawn+patch*11,lawn,lawn-5)
  put(9,231+noise*46+band*17+patch*8)
  put(10,244+noise*9+band*6+patch*7)
  put(11,246+noise*17+band*7)
  const horizon=22+Math.sin(i*.095)*3+Math.sin(i*.027)*8+Math.sin(i*.37)*2+hash(i,12)*3
  const drape=i%131<12||i%131>117
  const light=y>horizon?198+y*.86:145+30*band-6*Math.sin(i*.56)
  const reflection=Math.abs(((i-2*y+36)%245+245)%245-102)<11?13:0
  const shade=light+reflection+(drape?26:0)-(y>48?(y-48)*5:0)
  put(12,shade-14,shade,shade+(y>horizon?14:-26))
  const glow=237+Math.sin(i*.054)*9+Math.cos(y*.087)*11-(drape?38:0)-(y<10?23:0)
  put(13,glow,glow-3,glow-11)
  put(14,231+hash(i>>4,y>>2)*20+noise*5-(y%4===3?49:0)-(i%16===0?10:0))
  put(15,244+noise*6+grain*.44-(i%9<2?41:0))
 }
 const atlas=new T.DataTexture(data,W,rows*H)
 atlas.colorSpace=T.SRGBColorSpace;atlas.wrapS=T.RepeatWrapping
 atlas.generateMipmaps=true;atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipMapLinearFilter
 atlas.needsUpdate=true
 return new T.MeshStandardMaterial({map:atlas,roughness:.89,vertexColors:true})
}

// Local coordinates let a flipped lot keep the same grain direction. Creases
// use split normals and each face gets one continuous slice of the atlas.
export function houseMesh(K,x,y,z,sx,flip,C,S){
 const {T}=K
 const pos=[],uv=[],col=[],idx=[],colors=new Map()
 function face(m,...p){
  const kind=m>>>24,rgb=m&0xffffff,base=pos.length/3
  let color=colors.get(rgb)
  if(!color){color=new T.Color(rgb);colors.set(rgb,color)}
  let iMin=Infinity,iMax=-Infinity,jMin=Infinity,jMax=-Infinity,kMin=Infinity,kMax=-Infinity
  if(kind)for(let i=0;i<p.length;i++){
   const [a,b,c]=p[i]
   iMin=Math.min(iMin,a);iMax=Math.max(iMax,a)
   jMin=Math.min(jMin,b);jMax=Math.max(jMax,b)
   kMin=Math.min(kMin,c);kMax=Math.max(kMax,c)
  }
  const roof=kind===1||kind===4||kind===14,ground=kind>=8&&kind<=10
  const xAxis=ground||iMax-iMin>=kMax-kMin
  const horizontal=roof||ground
  const h=horizontal?(xAxis?kMax-kMin:iMax-iMin):jMax-jMin
  const falloff=kind===12?1.35:kind?1.13:1
  for(let i=0;i<p.length;i++){
   const [a,b,c]=p[i],u=a*sx*flip
   pos.push(x+u*C+c*S,y+b,z+c*C-u*S)
   const t=kind&&h>.001?(horizontal?(xAxis?kMax-c:a-iMin):b-jMin)/h:.5
   const scale=(kind===2||kind===7||kind===11)?(.74+.30*Math.sin(t*2.77)):kind===5||kind===6?.86+.16*t:1
   const intensity=falloff*scale
   col.push(color.r*intensity,color.g*intensity,color.b*intensity)
   uv.push(kind?(xAxis?a:c)/span[kind]:.5,(kind+.071+.858*t)/16)
  }
  for(let k=2;k<p.length;k++)if(flip>0)idx.push(base,base+k-1,base+k);else idx.push(base,base+k,base+k-1)
 }
 function finish(){
  const geo=new T.BufferGeometry()
  const attrib=(name,values,n)=>geo.setAttribute(name,new T.Float32BufferAttribute(values,n))
  attrib('position',pos,3);attrib('uv',uv,2);attrib('color',col,3)
  geo.setIndex(idx);geo.computeVertexNormals()
  if(!material)material=createMaterial(T)
  const house=K.mesh(geo,material)
  house.name='Neighborhood home'
  return house
 }
 return {face,finish}
}
