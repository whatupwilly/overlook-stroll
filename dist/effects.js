// World-space spa effects. Three batched passes, no texture downloads or real-time lights.
export function makeEffects(T,scene){
  const tx=-6.469,tz=4.287,water=.842,origin=water+.011
  const {sin,cos,PI}=Math,tau=2*PI
  const clamp=t=>Math.max(0,Math.min(1,t))
  const fraction=t=>t-Math.floor(t)
  // Keep this random stream independent from the procedural garden.
  let seed=7593
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const clockUniform={value:0}
  const quad=new T.PlaneGeometry(2,2)
  // Drop geometry faces the camera, so even very small bubbles retain a catchlight.
  const billboard=`
    attribute vec4 centerSize;
    attribute vec4 detail;
    varying vec2 q;
    varying vec4 style;
    void main(){
      vec4 p=modelViewMatrix*vec4(centerSize.xyz,1.);
      float fade=smoothstep(.16,.52,-p.z);
      q=position.xy;
      vec2 corner=q*vec2(1.,detail.x);
      float c=cos(detail.y),s=sin(detail.y);
      p.xy+=mat2(c,s,-s,c)*corner*centerSize.w;
      style=vec4(detail.xyz,detail.w*fade);
      gl_Position=projectionMatrix*p;
    }`
  function pool(label,base,limit,vertexShader,fragmentShader,order){
    const g=new T.InstancedBufferGeometry()
    g.index=base.index
    g.setAttribute('position',base.attributes.position)
    const attr=()=>new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
    const a=attr(),b=attr()
    g.setAttribute('centerSize',a);g.setAttribute('detail',b)
    const m=new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:{time:clockUniform},
      transparent:true,depthWrite:false,depthTest:true
    })
    const mesh=new T.Mesh(g,m)
    // Bounding volume must include displaced instances, rather than only the unit quad.
    g.boundingSphere=new T.Sphere(new T.Vector3(-6.77,1.25,2.57),3.94)
    mesh.name=label;mesh.visible=false;mesh.renderOrder=order
    scene.add(mesh)
    let count=0
    return {
      put(x,y,z,r,h,roll,tint,opacity){
        if(opacity<.001||r<.0001||count>=limit)return
        a.setXYZW(count,x,y,z,r)
        b.setXYZW(count++,h,roll,tint,opacity)
      },
      commit(){
        mesh.visible=count>0;g.instanceCount=count
        if(count>0){a.needsUpdate=true;b.needsUpdate=true}
        count=0
      }
    }
  }
  const beads=pool('Splash and aeration',quad,160,billboard,`
    varying vec2 q;
    varying vec4 style;
    void main(){
      float r2=dot(q,q);
      if(r2>1.)discard;
      float rim=smoothstep(.25,.93,r2);
      float glint=1.-smoothstep(.035,.26,length(q-vec2(-.31,.39)));
      float shine=clamp(rim*.84+glint+.12+.12*q.y,0.,1.);
      vec3 hue=mix(vec3(.056,.52,.68),vec3(.29,.85,.95),style.z);
      vec3 col=mix(hue,vec3(.97,1.,1.),shine);
      gl_FragColor=vec4(col,(.43+.57*shine)*style.w*(1.-smoothstep(.8,1.,r2)));
      #include <colorspace_fragment>
    }`,4)
  // Use an actual annulus instead of shading a large overlapping stack of transparent discs.
  const annulus=new T.RingGeometry(.86,1.,56,1)
  const waves=pool('Concentric water ripples',annulus,48,`
    attribute vec4 centerSize;
    attribute vec4 detail;
    varying vec2 p;
    varying float alpha;
    varying float band;
    void main(){
      vec2 unitDir=normalize(vec2(position.x,-position.y));
      float theta=atan(unitDir.y,unitDir.x);
      float wobble=sin(theta*7.+detail.y)*.019+cos(theta*4.-detail.y)*.012;
      band=clamp((length(position.xy)-.86)/.14,0.,1.);
      vec3 center=centerSize.xyz;
      center.xz+=unitDir*(centerSize.w*(1.+wobble)+(band-.5)*detail.x);
      center.z+=detail.z;
      p=center.xz-vec2(-6.469,4.287);
      alpha=detail.w*(.76+.24*sin(3.*theta+detail.y));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(center,1.);
    }`,`
    varying vec2 p;
    varying float alpha;
    varying float band;
    void main(){
      float lip=length(max(abs(p)-vec2(.86),vec2(0.)));
      float fade=1.-smoothstep(.086,.147,lip);
      float line=1.-abs(2.*band-1.);
      gl_FragColor=vec4(mix(vec3(.12,.66,.74),vec3(.96,1.,1.),line),fade*alpha*line);
      #include <colorspace_fragment>
    }`,2)
  // Each rising wisp unfolds and thins. The darker wood makes the warmer sauna haze visible.
  const mist=pool('Warm vapor',quad,40,billboard,`
    uniform float time;
    varying vec2 q;
    varying vec4 style;
    void main(){
      float phase=time*.86+style.y*13.;
      vec2 p=q;
      p.x+=.25*sin(p.y*4.7+phase)*(1.-p.x*p.x);
      p.x+=.105*cos(p.y*7.4-phase*.7)*(1.-p.x*p.x);
      float envelope=max(0.,1.-dot(p,p));
      float veil=.7+.3*sin(p.x*7.-phase+1.9*sin(p.y*4.-phase));
      vec3 tint=mix(vec3(.83,.96,1.),vec3(1.,.88,.66),style.z);
      gl_FragColor=vec4(tint,style.w*envelope*envelope*veil);
      #include <colorspace_fragment>
    }`,5)
  const jets=Array.from({length:48},(_,i)=>{
    const theta=tau*((i%8)+.5)/8,r=.76+rand()*.09
    return {x:tx+r*sin(theta),z:tz+r*cos(theta),a:rand()*tau,phase:rand(),speed:.63+rand()*.9,size:.012+rand()*.023}
  })
  const plumes=Array.from({length:34},(_,i)=>{
    const heat=i>=22,a=rand()*tau,r=.17+rand()*.66
    // Relative to the glass front, the heater is on the far left.
    const u=i<31?-.71+rand()*.14:rand()*.65-.41,v=rand()*.22-.065
    return {
      heat,a,phase:rand(),speed:.16+rand()*.17,
      x:heat?-7.23+(u+v)*Math.SQRT1_2:tx+sin(a)*r,
      z:heat?.553+(v-u)*Math.SQRT1_2:tz+cos(a)*r
    }
  })
  const drops=Array.from({length:88},()=>({}))
  let elapsed=10,cx=tx,cz=tz
  function splash(x=tx,z=tz){
    elapsed=0;cx=x;cz=z
    for(let i=0;i<drops.length;i++){
      const p=drops[i],angle=i*2.39996+rand()*.2
      p.delay=rand()*.095
      p.v=1.1+rand()*2.98;p.life=2*p.v/9.81
      p.speed=.47+rand()*.52
      p.dx=sin(angle);p.dz=cos(angle)
      p.r=.011+.031*rand()
      p.tone=rand();p.start=.114+.117*rand()
    }
  }
  function update(dt,clock,spa,sauna){
    const t=clockUniform.value=clock
    elapsed+=Math.max(0,dt)
    if(elapsed<1.64){
      for(let i=0;i<3;i++){
        const age=(elapsed-i*.149)/1.08
        if(age>0&&age<1)waves.put(cx,origin,cz,.142+1.19*age,.046-.021*age,age*7,0,.89*(1-age))
      }
      for(let i=0;i<drops.length;i++){
        const p=drops[i],age=elapsed-p.delay
        if(age<0)continue
        const dist=p.start+Math.min(p.life,age)*p.speed
        const x=cx+dist*p.dx,z=cz+dist*p.dz
        if(age<p.life){
          const f=age/p.life,h=age*(p.v-4.905*age)
          const r=p.r*(1-.45*f),slope=1-2*f
          beads.put(x,origin+h,z,r,1.11+1.67*Math.abs(slope),-.38*slope*p.dx,p.tone,.94*clamp((1-f)*6))
          if(i%4===0&&f<.38)beads.put(x,origin+.73*h,z,r*.74,1.78,-.32*p.dx,1,.75*(1-f/.38))
        }else if(i%4===0){
          const f=(age-p.life)/.43
          if(f<1)waves.put(x,origin-.002,z,.02+f*.174,.016-f*.007,p.start*14,0,.71*(1-f))
        }
      }
    }
    if(spa){
      for(const p of jets){
        const f=fraction(t*p.speed+p.phase)
        const x=p.x+.066*sin(p.a+f*2),z=p.z+.061*cos(p.a+f*3)
        if(f<.73){
          const radius=p.size*(.28+f)
          beads.put(x,water+.004+radius*.45,z,radius,.88,p.a*.3,.87,.77*clamp(f*4))
        }else{
          const u=(f-.73)/.27
          waves.put(x,water+.007,z,p.size+.064*u,.014-.006*u,p.a+t,0,.51*(1-u))
        }
      }
    }
    if(spa||sauna){
      for(const p of plumes){
        const hot=p.heat
        if(hot?!sauna:!spa)continue
        const f=fraction(t*p.speed+p.phase),drift=sin(p.a+f*6.1+t*.34)
        const r=hot?.055+f*.134:.07+f*.167
        const x=p.x+(hot?.11:.142)*f*drift+(hot?.17:.11)*f
        const z=p.z+.063*f*cos(p.a+5.4*f)
        const y=hot?.943+f*.898:water+.085+f*(.615+.113*sin(p.a))
        mist.put(x,y,z,r,1.59+.38*cos(p.a),.378*drift,+hot,(hot?.188:.152)*sin(f*PI))
      }
    }
    beads.commit();waves.commit();mist.commit()
  }
  return {splash,update}
}
