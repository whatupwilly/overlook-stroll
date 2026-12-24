// Materials, drainage and verge details for the local streets.
import {H,along,total,end} from './trail.js'
import {paint} from './garden.js'
import {streetTree} from './streettrees.js'
export function asphaltMap(T,r){
 const map=paint(768,(c,n)=>{
  c.fillStyle='#565658';c.fillRect(0,0,n,n)
  for(let j=0;j<280000;j++){
    const s=r()
    c.fillStyle=s<.36?'#28232126':s<.6?'#dadacd24':'#91897e34'
    c.fillRect(r()*n,r()*n,.62+1.8*r(),.82+1.4*r())
  }
  for(let j=0;j<250;j++){
    const x=r()*n,y=r()*n,k=4+r()*77
    const g=c.createRadialGradient(x,y,1,x,y,k)
    g.addColorStop(0,r()<.5?'rgba(228,221,195,.053)':'rgba(27,28,31,.103)');g.addColorStop(1,'rgba(76,78,76,0)')
    c.fillStyle=g;c.fillRect(x-k,y-k,k*2,k*2)
  }
  for(let k=0;k<7;k++){
    let x=r()*n,y=r()*n
    const a=r()*6.28
    c.lineWidth=r()*1.1+.43;c.strokeStyle='#2427286b';c.beginPath();c.moveTo(x,y)
    for(let j=0;j<20;j++){
      x+=Math.sin(a)*4+r()*8-4;y+=Math.cos(a)*4+r()*8-4;c.lineTo(x,y)
    }
    c.stroke()
  }
 })
 return new T.MeshStandardMaterial({map,roughness:.981})
}
export function pavementDetails(K,road){
 const {T,cyl,mesh,box}=K
 // Match the asphalt on the circle to the straight portions, including grain.
 const disk=new T.CircleGeometry(10.058,92)
 const u=disk.attributes.uv
 for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2.2,u.getY(i)*2.2)
 mesh(disk,road,end.x,H+.021,end.z).rotation.x=-Math.PI/2
 for(let i=0;i<88;i++){
    const a=i*2*Math.PI/88
    if(Math.cos(a)<-.899)continue
    const p=along(total+10.19*Math.cos(a),10.19*Math.sin(a))
    const angle=Math.atan2(Math.sin(a),Math.cos(a))
    const cut=angle>-1.52&&angle<-.98||angle>-.80&&angle<-.42||angle>-.38&&angle<.09||angle>.35&&angle<1.05
    const y=cut?.020:.065
    box(p.x,H+y-.063,p.z,.728,.131,.391,i%7?0xbab5a4:0xafa99a,p.yaw*-1-a)
 }
 const lidMap=paint(256,(c,n)=>{
   c.fillStyle='#5c5146';c.fillRect(0,0,n,n)
   c.lineWidth=2;c.strokeStyle='#322d2b'
   for(let i=-12;i<15;i++)for(let j=-12;j<14;j++){
     const x=128+i*13,y=128+j*13
     c.fillStyle='#998576';c.fillRect(x,y,10,10)
     c.strokeRect(x,y,10,10)
   }
   for(let r of [122,110,42]){
     c.beginPath();c.arc(128,128,r,0,6.29);c.strokeStyle='#463d37';c.lineWidth=7;c.stroke()
   }
 })
 const cap=new T.MeshStandardMaterial({map:lidMap})
 for(let d of [11,78,153,215,302,370,485,533,609,681,741,800,total-3]){
   let p=along(d,Math.sin(d)*.719)
   cyl(p.x,H+.012,p.z,.406,.411,.031,0x38393c,20)
   mesh(new T.CircleGeometry(.37,32),cap,p.x,H+.03,p.z).rotation.x=-Math.PI/2
 }
 // Warm California grass on the surrounding slopes.
}
export function ridge(K,x,z,w,h,depth,key){
 const {T,mesh}=K
 const g=new T.PlaneGeometry(w*2,depth*2,16,12),p=g.attributes.position
 g.rotateX(-Math.PI/2)
 const col=[]
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/w,v=p.getZ(i)/depth,t=Math.max(0,1-u*u-v*v)
  const a=key+u*4.92+v*7.22
  p.setY(i,h*(t**1.48)*(.96+.12*Math.cos(a)+.05*Math.cos(23*u+9*v))-.4)
  const dark= .58+.34*t+.095*Math.sin(a*5)+.045*Math.cos(v*11)
  const c=new T.Color(Math.sin(a*.95+key)>.15?0xd3b57c:0xc3ad70).multiplyScalar(dark)
  col.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 const a=mesh(g,new T.MeshLambertMaterial({vertexColors:true}),x,H,z)
 a.userData.floor=true
 if(key>=101){
   // Sparse clusters of oaks along the dry ridge, rooted at terrain vertices.
   for(let [u,v] of [[-3,0],[1,2],[2,2],[3,-1]]){
     const i=(v+6)*17+u+8+(key%3-1)
     streetTree(K,x+p.getX(i),H+p.getY(i)-.21,z+p.getZ(i),4.2+1.29*Math.cos(i*key),i*31+key)
   }
 }
}
