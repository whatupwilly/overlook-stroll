// Mature forked valley oak. World-space survey landmarks in metres.
export function buildOak({T,scene}) {
  let seed=198471
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {cos,sin,PI,max,min,floor}=Math, tau=2*PI, V=T.Vector3, vec=(x,y,z)=>new V(x,y,z)
  const smooth=x=>x*x*(3-2*x), clamp=(v,a=0,b=1)=>min(b,max(a,v))
  function canvas(size){
    const c=document.createElement('canvas');c.width=c.height=size
    return c.getContext('2d')
  }
  function tex(g) {
    const t=new T.CanvasTexture(g.canvas)
    t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=2
    return t
  }
  function barkTexture(){
    const n=512, ctx=canvas(n), img=ctx.createImageData(n,n)
    const a=Float32Array.from({length:65536},rand)
    function noise(u,v,s,t){
      const x=u*s, y=v*t, i=floor(x), j=floor(y), f=smooth(x-i), g=smooth(y-j)
      const l=i&(s-1), r=(i+1)&(s-1), h=(j&(t-1))*256, k=((j+1)&(t-1))*256
      return ((1-f)*a[h+l]+f*a[h+r])*(1-g)+((1-f)*a[k+l]+f*a[k+r])*g
    }
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=i/n,v=j/n, s=u+.048*noise(u,v,8,8)+.011*noise(u,v,64,32)+.004*rand()
      const p=noise(s,v,32,8), q=noise(s,v,64,32), r=noise(s,v,128,64)
      const v0=.52*p+.33*q+.15*r
      const t=clamp((v0-.34)*5)
      const b=(.32*t+.53*v0+.15*r)*106+rand()*37+noise(u,v,8,4)*29-9
      const i0=(j*n+i)*4
      img.data[i0]=b*1.03+8;img.data[i0+1]=b*.99+5;img.data[i0+2]=b*.91+2;img.data[i0+3]=255
    }
    ctx.putImageData(img,0,0);return tex(ctx)
  }
  function leafTexture(){
    const g=canvas(512)
    for(let k=0;k<4;k++){
      g.save();g.translate(256*(k%2)+128,256*floor(k/2)+245)
      const stem=(x,y)=>{
        g.strokeStyle='#6a5534';g.lineWidth=2;g.beginPath();g.moveTo(0,-4);g.quadraticCurveTo(x*.25,y*.62,x,y);g.stroke()
      }
      for(let i=-2;i<=2;i++){
        const x=i*(36+rand()*9),y=-188+Math.abs(i)*34-rand()*18
        stem(x,y)
        for(let m=0;m<13;m++){
          const f=.15+m*.068
          const l=x*(f*.54+f*f*.46)+(m%2?1:-1)*(12+rand()*12)
          const h=y*f
          const shade=111+72*rand()+f*48
          g.save();g.translate(l,h);g.rotate((rand()-.5)*2);g.scale(.7+rand()*.5,.8+rand()*.8)
          g.fillStyle='rgb('+shade+','+shade+','+shade+')'
          g.beginPath();g.moveTo(0,14)
          for(const side of [1,-1]){
            if(side<0)g.moveTo(0,14)
            g.bezierCurveTo(11*side,8,5*side,6,4*side,6)
            g.bezierCurveTo(12*side,6,10*side,0,6*side,0)
            g.bezierCurveTo(12*side,-4,7*side,-9,4*side,-7)
            g.bezierCurveTo(6*side,-17,2*side,-18,0,-18)
            g.lineTo(0,14)
          }
          g.fill();g.restore()
        }
      }
      g.restore()
    }
    return tex(g)
  }
  const bark=barkTexture(), foliage=leafTexture()
  function batch(mat,name){
    const pos=[],nor=[],col=[],uv=[]
    return {
      push(p,n,c,u,v){pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(c.r,c.g,c.b);uv.push(u,v)},
      finish(){
        const geo=new T.BufferGeometry()
        for(const [key,arr] of Object.entries({position:pos,normal:nor,color:col,uv})) geo.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
        const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.name=name;scene.add(m)
      }
    }
  }
  const wood=batch(new T.MeshStandardMaterial({map:bark,roughness:1,vertexColors:true,bumpMap:bark,bumpScale:.013}),'Oak trunk and branches')
  const green=batch(new T.MeshStandardMaterial({map:foliage,roughness:1,vertexColors:true,alphaTest:.42,side:T.DoubleSide}),'Oak leaf sprays')
  const palette=[0x799348,0x738944,0x708249,0x647746,0x8a974c,0x889747,0x57723d,0x647f3f,0xaf923f,0x718543,0x7e8d40,0x5c783f].map(v=>new T.Color(v))
  function spray(o,d,s){
    const right=vec(rand()-.5,rand()-.5,rand()-.5).cross(d).normalize()
    let n=right.clone().cross(d).normalize()
    if(n.y<0){ n.negate(); right.negate() }
    const width=s*(.42+rand()*.22),center=o.clone().addScaledVector(d,s)
    const L=o.clone().addScaledVector(right,-.31*width), R=o.clone().addScaledVector(right,.31*width)
    const W=center.clone().addScaledVector(right,-width), E=center.clone().addScaledVector(right,width)
    const color=palette[floor(rand()*palette.length)].clone().multiplyScalar(clamp(.78+(o.y-8)*.09,.55,1.28))
    const shade=color.clone().multiplyScalar(.68)
    const u0=(rand()>.5?.5:0)+.01,v0=(rand()>.5?.5:0)+.01,u1=u0+.48,v1=v0+.48
    n.y+=.35;n.normalize()
    green.push(L,n,shade,u0,v0);green.push(R,n,shade,u1,v0);green.push(E,n,color,u1,v1)
    green.push(L,n,shade,u0,v0);green.push(E,n,color,u1,v1);green.push(W,n,color,u0,v1)
  }
  // Parallel transport keeps the longitudinal bark grain continuous through elbows.
  function limb(points,sides,steps=1){
    const curve=steps>1?new T.CatmullRomCurve3(points.map(p=>p[0])):null
    const count=(points.length-1)*steps, path=[]
    for(let k=0;k<=count;k++){
      const i=min(floor(k/steps),points.length-2), t=k/steps-i
      path.push({p:curve?curve.getPoint(k/count):points[k][0],r:points[i][1]*(1-t)+points[i+1][1]*t})
    }
    let prior,N,v=rand()*2
    const startR=path[0].r, phase=rand()*tau, repeats=max(1,Math.round(tau*startR/1.46))
    for(let i=0;i<=count;i++){
      const {p,r}=path[i]
      const d=path[min(count,i+1)].p.clone().sub(path[max(0,i-1)].p).normalize()
      if(!N)N=Math.abs(d.x)>.8?vec(0,0,1):vec(1,0,0)
      N.addScaledVector(d,-N.dot(d)).normalize()
      const B=d.clone().cross(N)
      if(i)v+=p.distanceTo(path[i-1].p)/1.6
      const ring=[]
      for(let h=0;h<=sides;h++){
        const u=h/sides,a=tau*u+.056*v
        const normal=N.clone().multiplyScalar(cos(a)).addScaledVector(B,sin(a))
        const ridge=.041*cos(5*a+phase+v*.9)+.049*cos(3*a+phase+v*.68)+.022*sin(11*a+phase+v*3)
        const offset=r*(1+ridge+max(0,1-p.y)*.12*sin(a*7))
        const pt=p.clone().addScaledVector(normal,offset)
        const moss=clamp((normal.y-.28)*1.8+.34*sin(4*pt.x+pt.y+pt.z)+.16*sin(8*pt.y+14*pt.z)) * clamp(r*6)
        const light=(.83+ridge*1.6)*clamp(.41+pt.y*1.1,.38,1)*(.78+.22*clamp(i*.48))
        const c=new T.Color(1-.43*moss,1+.02*moss,1-.76*moss).multiplyScalar(light)
        ring.push([pt,normal,c,u*repeats,v])
      }
      if(prior)for(let h=0;h<sides;h++){
        wood.push(...prior[h]);wood.push(...prior[h+1]);wood.push(...ring[h+1])
        wood.push(...prior[h]);wood.push(...ring[h+1]);wood.push(...ring[h])
      }
      prior=ring
    }
    return path
  }
  function shoot(start,dir,len,depth){
    const steps=[3,5,7][depth], rad=len*[.016,.026,.039][depth]
    const path=[[start,rad]]
    let tip=start.clone(),d=dir.clone(),fork
    for(let i=1;i<=steps;i++){
      const dv=vec(rand()-.5,rand()-.45,rand()-.5)
      d.addScaledVector(dv,.81);d.y+=.02;d.normalize()
      tip=tip.clone().addScaledVector(d,len/steps*(.83+rand()*.34))
      if(tip.z<.9 && tip.y<8) {tip.z=max(tip.z,.9); d.z=Math.abs(d.z)}
      if(tip.y<3.7){d.y=Math.abs(d.y);tip.y=max(3.7,tip.y)}
      path.push([tip,rad*(1-i/steps*.93)])
      if(i===steps-1)fork=d.clone()
    }
    limb(path,[4,5,7][depth])
    if(depth>0){
      const count=depth===2?3:2, phase=rand()*tau
      for(let j=0;j<count;j++){
        const az=phase+j*2.39
        const D=fork.clone().multiplyScalar(.95).add(vec(cos(az),rand()*1.6-.65,sin(az))).normalize()
        const at=path[steps-j*(depth===2?2:3)][0]
        shoot(at,D,len*(.48+.31*rand()),depth-1)
      }
    }else if(rand()>.05){
      const n=9+floor(rand()*10),phase=rand()*tau
      for(let j=0;j<n;j++){
        const a=phase+j*2.39996
        const base=path[1+floor(rand()*3)][0].clone().add(vec(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(.4))
        const dir=vec(cos(a),rand()*1.5-.95,sin(a)).addScaledVector(d,.35).normalize()
        spray(base,dir,.6+rand()*.83)
      }
    }
  }
  function b(rows,side,shoots=0,scale=1){
    const path=limb(rows.map(([x,y,z,r])=>[vec(x,y,z),r]),side,side>15?4:3)
    const phase=rand()*tau
    for(let i=0;i<shoots;i++){
      const a=phase+2.4*i
      const idx=floor((path.length-1)*(1-.73*i/shoots))
      const {p}=path[idx]
      const D=p.clone().sub(path[idx-1].p).normalize().multiplyScalar(.45).add(vec(cos(a),rand()*1.15-.1,sin(a))).normalize()
      shoot(p,D,scale*(1.7+rand()*1.8),2)
    }
  }
  // Trunk flare and the off-centre split above the mulch bed.
  b([[5,-.25,5,1.12],[5,.2,5,1],[5.13,1.18,5.01,.86],[5.54,2.32,5.05,.82],[5.87,3.1,5.1,.74],[5.63,4.09,5.31,.67],[5.84,5.53,5.11,.59],[5.51,6.7,5.08,.44],[5.86,8.45,4.82,.34],[5.75,9.6,5.32,.21],[6.13,10.78,4.69,.09],[6.01,11.73,4.95,.024]],32,5)
  b([[4.9,.1,5,.76],[4.51,1.38,4.95,.61],[3.88,2.63,4.85,.51],[3.58,3.84,4.76,.48],[3.16,4.91,4.72,.5],[2.55,5.75,4.36,.38],[2.18,7.28,3.8,.33],[2.44,8.1,3.39,.2],[2.13,9.6,2.34,.15],[1.82,10.3,2.6,.07],[1.39,11.3,2.45,.02]],24,5)
  for(let j=0;j<8;j++){
    const a=2.4*j,r=1.38+.61*rand(),x=cos(a),z=sin(a)
    b([[5+.59*x,.84,5+.59*z,.34],[5+.96*x,.2,5+.96*z,.24],[5+1.28*x,.02,5+1.28*z,.14],[5+r*x,-.1,5+r*z,.04]],10)
  }
  // The swing point is an actual knot along the main left limb.
  b([[5.83,3.1,5.05,.54],[5.3,4.19,5.63,.54],[4.04,5.08,6.02,.56],[2.76,5.87,6.36,.48],[.93,6.18,7.17,.43],[-1.16,6.6,7.85,.39],[-2.57,6.98,8.02,.36],[-3.6,7.12,8.6,.32],[-5.8,6.79,8.55,.29],[-6.5,6.8,8.6,.265],[-7.9,6.7,8.86,.23],[-9.41,6.97,8.51,.19],[-10.38,6.7,8.78,.13],[-11.7,7.08,9.15,.08],[-12.8,6.98,9.85,.02]],22,7,.86)
  b([[-3.6,7.12,8.6,.24],[-4.48,7.8,7.34,.22],[-4.7,8.88,6.59,.15],[-5.9,9.8,6.06,.12],[-6.25,10.89,5.9,.07],[-6.92,11.18,5.24,.02]],13,5)
  b([[-7.8,6.72,8.9,.17],[-8.7,7.25,9.85,.16],[-9.55,8.35,10.16,.12],[-10.18,8.57,11.05,.08],[-10.25,9.4,12.69,.025]],12,4)
  b([[1.39,6,7,.31],[.59,6.83,8.4,.24],[-.52,7.39,9.1,.21],[-.49,8.42,10.25,.18],[-1.17,9.04,11.23,.126],[-1.82,9.01,12.14,.08],[-2.6,9.52,12.8,.02]],14,6)
  b([[3.27,4.72,4.75,.34],[2.44,5.32,4.32,.32],[1.3,5.42,4.28,.26],[.47,6.23,3.8,.22],[-1.07,6.6,3.55,.21],[-1.53,7.74,3.31,.185],[-3.33,8.2,2.33,.124],[-4.09,8.87,1.98,.072],[-5.3,9.74,1.5,.022]],15,6)
  b([[5.63,4.29,5.25,.43],[6.53,5.74,4.75,.4],[7.85,6.58,4.3,.35],[8.31,7.68,4.42,.32],[9.45,8.71,4.64,.25],[10.86,9.02,4.24,.155],[11.53,9.48,3.81,.12],[11.95,10.57,4,.062],[13,11.15,3.86,.012]],17,6)
  b([[5.81,2.71,5.12,.32],[6.5,3.54,5.64,.295],[7.32,4.61,6.23,.24],[8.28,5.44,6.32,.224],[9.25,6.49,6.61,.186],[10.6,6.94,7.4,.147],[11.47,6.87,8.56,.118],[12.4,7.23,9.16,.076],[13.45,7.48,9.56,.019]],16,7,.88)
  b([[5.71,5.14,5,.39],[6.38,6.68,6.15,.37],[6.37,7.4,7.43,.24],[7.07,8.03,8.19,.21],[7.21,8.33,9.57,.18],[7.25,9.11,11.43,.141],[8.08,9.06,12.28,.1],[9.08,10.19,12.45,.04],[9.63,10.45,12.89,.013]],16,6)
  b([[5.74,6.23,5.06,.34],[4.66,6.75,6.08,.33],[3.74,7.83,6.6,.24],[3.1,7.96,8.12,.21],[3.28,8.35,9.93,.159],[2.67,8.23,11.33,.125],[2.99,8.38,12.6,.104],[2.58,8.73,13.78,.065],[2.84,8.63,14.61,.014]],15,6)
  b([[5.66,5.96,5,.32],[5.29,6.42,3.7,.29],[5.66,7.21,2.66,.25],[5.36,8.38,1.97,.19],[5.62,9.02,.61,.144],[5.13,9.63,-.6,.09],[5.8,10.47,-1.91,.03]],15,6)
  wood.finish();green.finish()
}
