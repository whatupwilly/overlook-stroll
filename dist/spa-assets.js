// Local +Z is the entrance. Planner footprints are expressed in metres.
export function buildSpaPiece(K,{type,x,z,w,d,angle=0,timber=false,chiller=null}){
 const {T,scene,mat}=K, root=new T.Group()
 root.position.set(x,.05,z); root.rotation.y=angle; root.name=type; scene.add(root)
 const X=w/2,Z=d/2,unit=new T.BoxGeometry(), charcoal=0x252124,graphite=0x373638,pewter=0x55565a,steel=0xacb7b9,cream=0xf6eee5
 function mesh(g,m,u,v,t){
   const o=new T.Mesh(g,mat(m));o.position.set(u,v,t);root.add(o);return o
 }
 function box(u,v,t,a,b,c,m,ry=0){
   const o=mesh(unit,m,u,v,t);o.scale.set(a,b,c);o.rotation.y=ry;return o
 }
 function cyl(u,v,t,r,h,m,n=16){
   return mesh(new T.CylinderGeometry(r,r,h,n),m,u,v,t)
 }
 function rounded(a,b,r,ctor=T.Shape){
   r=Math.min(r,a/2-.0001,b/2-.0001)
   const p=new ctor(),i=a/2,j=b/2
   p.moveTo(-i+r,-j);p.lineTo(i-r,-j);p.quadraticCurveTo(i,-j,i,-j+r)
   p.lineTo(i,j-r);p.quadraticCurveTo(i,j,i-r,j);p.lineTo(-i+r,j)
   p.quadraticCurveTo(-i,j,-i,j-r);p.lineTo(-i,-j+r);p.quadraticCurveTo(-i,-j,-i+r,-j)
   p.closePath();return p
 }
 function frame(a,b,r,h,m,u,v,t,inset=0,bevel=.004,vertical=false){
   const p=rounded(a-2*bevel,b-2*bevel,r-bevel)
   if(inset)p.holes.push(rounded(a-2*inset+2*bevel,b-2*inset+2*bevel,Math.max(.008,r-inset+bevel),T.Path))
   const g=new T.ExtrudeGeometry(p,{depth:h-2*bevel,steps:1,curveSegments:5,bevelEnabled:!!bevel,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel})
   g.translate(0,0,-h/2+bevel);if(!vertical)g.rotateX(-Math.PI/2)
   return mesh(g,m,u,v,t)
 }
 function cord(points,r,m){
   const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   mesh(new T.TubeGeometry(c,16,r,7,false),m,0,0,0)
 }
 const lamp=new T.MeshBasicMaterial({color:0xffc77e}), glow=new T.MeshBasicMaterial({color:0x7bdeff})
 // A translucent rippled surface shows the shell below the waterline.
 function water(a,b,r,v,round=false){
   let g=round?new T.CircleGeometry(a/2,48):new T.ShapeGeometry(rounded(a,b,r),8)
   g.rotateX(-Math.PI/2)
   const m=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{tick:K.tick??={value:0}},
     vertexShader:`varying vec3 wp; varying vec2 p;
       void main(){p=position.xz;vec4 world=modelMatrix*vec4(position,1.0);
       wp=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
     fragmentShader:`uniform float tick; varying vec3 wp; varying vec2 p;
       void main(){
         vec2 q=p*19.+vec2(sin(tick+p.y*5.)*.64,cos(tick*.88+p.x*4.)*.71);
         float t=sin(q.y+.57*sin(q.x*.53))+.35*sin(1.7*q.x-q.y*2.3)+.43*sin(2.4*q.y+q.x+.8*sin(q.y*2.2));
         float c=sin(q.x*.9+t*.8)+.7*sin(q.y*.9+.6*t)+.55*cos(dot(q,vec2(.89,-.83))+t);
         float f=pow(1.-max(0.,normalize(cameraPosition-wp).y),2.);
         vec3 blue=mix(vec3(.018,.34,.41),vec3(.12,.655,.72),clamp(.57+c*.15,0.,1.));
         blue=mix(blue,vec3(.77,.97,1.),f*.63+.35*smoothstep(1.4,1.95,t)+.22*smoothstep(1.74,2.08,c));
         gl_FragColor=vec4(blue,.76+.18*f);
         #include <colorspace_fragment>
       }`
   })
   mesh(g,m,0,v,0).renderOrder=1
 }
 function sauna(){
   const h=2.03,y=1.095,r=.392
   const cedar=[0xd79354,0xd28e51,0xc38046,0xb67138,0xc98444], warm=[0xffb464,0xe59a4b,0xe79543,0xf7ab55]
   for(const s of [-1,1])box(.56*s,.046,0,.152,.092,d-.114,0x54382b)
   // Continuous bent roof and shell with recessed cedar linings.
   frame(w,h,r,d,0x493021,0,y,0,.09,.005,true)
   frame(w+.006,h+.006,r,d-.051,charcoal,0,y,0,.024,.004,true)
   frame(w-.135,h-.135,r-.069,d-.089,0xb97740,0,y,0,.034,.003,true)
   frame(w-.125,h-.125,r-.058,.056,0x9f6232,0,y,-Z+.059,0,.004,true)
   for(let j=0;j<20;j++){
     const dy=(j-9.5)*.091,shorten=Math.max(0,Math.abs(dy)-.598)
     const width=w-.206-.6+2*Math.sqrt(Math.max(0,.09-shorten*shorten))
     box(0,y+dy,-Z+.093,width,.088,.019,warm[j%4])
   }
   for(let s of [-1,1]){
     for(let j=0;j<10;j++){
       const yy=y-.677+.097*j
       box(s*(X+.006),yy,0,.026,.093,d-.095,cedar[(j+2)%5])
     }
     for(let i=0;i<6;i++)box(s*(X+.018),y+.328+i*.061,0,.026,.052,d-.063,graphite)
     for(let i=0;i<8;i++){
       const a=(i+.5)*Math.PI/16
       const o=box(s*(X-r+Math.cos(a)*(r+.014)),y+h/2-r+Math.sin(a)*(r+.014),0,.022,.078,d-.057,i%2?graphite:0x312f31)
       o.rotation.z=s*a
     }
   }
   const flat=w-2*r
   for(let i=0;i<11;i++)box((i-5)*flat/11,y+h/2+.007,0,flat/11-.003,.024,d-.062,i%2?graphite:0x312f31)
   for(let s of [-1,1])frame(w+.063,h+.063,r+.028,.079,charcoal,0,y,s*(Z-.006),.132,.005,true)
   // Door, dark mullions, hinges, double-sided oak pull and tinted glass.
   for(let s of [-1,1])box(s*.362,y,Z-.009,.048,h-.201,.068,0x262324)
   const off=root.children.length
   for(let yy of [.394,1.783])box(-.363,yy,Z+.035,.077,.1,.028,pewter)
   for(let s of [-1,1]){
     for(let yy of [.869,1.197])box(.26,yy,Z+s*.047,.039,.05,.094,graphite)
     box(.26,1.032,Z+s*.102,.04,.454,.048,0xc09561)
   }
   const glass=new T.MeshStandardMaterial({color:0x976741,roughness:.14,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false})
   mesh(new T.PlaneGeometry(.68,1.78),glass,0,y,Z-.021)
   const slider=K.slider=new T.Group()
   slider.add(...root.children.slice(off))
   slider.position.copy(root.position);slider.rotation.copy(root.rotation)
   for(let side of [-1,1])mesh(new T.PlaneGeometry(.535,1.67),glass,.635*side,y,Z-.008)
   // Slatted seats, footrest and heater basket visible through the glass.
   for(let i=0;i<11;i++)box(0,.19,(i-5)*(d-.18)/11,w-.45,.053,(d-.18)/11-.006,cedar[i%5])
   for(let j=1;j<2;j++){
     const u=.09,v=.42+.32*j,t=-Z+.366+(1-j)*.295,a=w-.668
     for(let k=0;k<5;k++)box(u,v,t+(k-2)*.096,a,.047,.09,warm[k%4])
     for(let s of [-1,1])box(u+s*(a/2-.07),(v+.188)/2,t,.061,v-.187,.357,0x91562b)
     box(u,v-.053,t+.199,a-.087,.017,.018,lamp)
   }
   for(let k=0;k<4;k++)box(.09,.26,.21+k*.084,w-.668,.052,.079,warm[k%4])
   for(let j=0;j<4;j++)box(.095,.919+j*.079,-Z+.14,w-.616,.068,.059,cedar[j])
   box(.08,.881,-Z+.128,w-.61,.019,.032,lamp)
   box(-X+.293,.515,.05,.307,.572,.331,0x292828)
   for(let i=0;i<6;i++)box(-X+.293,.366+i*.065,.224,.302,.016,.014,0x4c4a49)
   for(let j=0;j<12;j++){
     const o=mesh(new T.DodecahedronGeometry(.061),j%3?pewter:graphite,-X+.194+(j%3)*.09,.808+(j%4)*.008,-.077+~~(j/3)*.079)
     o.rotation.y=j*2.45;o.scale.y=.73
   }
   for(let s of [-1,1])box(s*(X-.155),y,-Z+.124,.019,1.24,.016,lamp)
 }
 function tub(){
   const H=.897,r=.237
   frame(w-.08,d-.08,r-.035,.094,charcoal,0,.047,0)
   frame(w-.033,d-.033,r,.699,graphite,0,.43,0)
   for(let s of [-1,1]){
     const panel=i=>i*.202
     for(let i=-4;i<=4;i++){
       box(panel(i),.428,s*(Z-.015),.008,.671,.01,charcoal)
       box(s*(X-.015),.428,panel(i),.01,.671,.008,charcoal)
     }
   }
   frame(w-.024,d-.024,r,.048,charcoal,0,.749,0)
   frame(w,d,r,.127,cream,0,H-.062,0,.139,.019)
   frame(w-.19,d-.19,.219,.21,0xbdd6da,0,H-.17,0,.073,.013)
   frame(w-.283,d-.283,.19,.042,0x449ea8,0,H-.248,0)
   frame(w-.393,d-.393,.288,.047,0x84c4c5,0,H-.216,0,.228,.012)
   for(const s of [-1,1]){
     for(let j of [-1,1]){
       const u=s*(X-.167),t=j*(Z-.616)
       frame(.116,.293,.056,.129,0x48494b,u,H-.028,t,0,.021)
       for(let y of [H-.097,H-.167]){
         const cap=cyl(u-s*.009,y,t,.039,.014,steel);cap.rotation.z=Math.PI/2
         const jet=cyl(u-s*.017,y,t,.025,.015,charcoal);jet.rotation.z=Math.PI/2
       }
       cyl(s*(X-.27),H+.004,j*(Z-.079),.046,.014,steel)
       cyl(s*(X-.27),H+.014,j*(Z-.079),.035,.009,graphite)
     }
   }
   for(let j of [-1,0,1]){
     const u=j*(X-.541)
     frame(.301,.119,.057,.134,0x4b4d4f,u,H-.028,-Z+.173,0,.022)
     for(const k of [-1,1]){
       const disk=cyl(u+.135*k,H-.095,-Z+.177,.039,.021,steel);disk.rotation.x=Math.PI/2
       const jet=cyl(u+.135*k,H-.095,-Z+.191,.025,.019,charcoal);jet.rotation.x=Math.PI/2
     }
   }
   frame(.349,.108,.049,.023,graphite,0,H+.006,Z-.072)
   box(-.045,H+.019,Z-.072,.13,.006,.067,glow)
   for(let j=0;j<3;j++)cyl(.05+j*.039,H+.021,Z-.072,.013,.009,steel,8)
   water(w-.327,d-.327,.153,H-.105)
   if(timber){
     for(let j=0;j<5;j++)box(0,.072+j*.132,0,w+.805,.128,d+.802,[0x945434,0x995d39,0x9a5c32][j%3])
     for(let j=0;j<3;j++){
       const gap=.407-.135*j
       frame(w+gap*2,d+gap*2,.044,.036,[0xbd8150,0xb77745,0xbf814b][j],0,.682,0,.13,.004)
     }
     for(let j=0;j<2;j++){
       let y=.203+j*.214,t=Z+.702-j*.204
       box(0,y/2,t,1.75-.227*j,y,.212,0x93532e)
       box(0,y,t,1.772-.224*j,.041,.221,0xc08049)
       for(let s of [-1,1])box(s*.633,y-.049,t+.109,.066,.025,.015,lamp)
     }
   }else{
     box(0,.53,Z-.006,w-.579,.074,.027,charcoal)
     box(0,.533,Z+.008,w-.964,.012,.005,glow)
     for(let i=0;i<2;i++){
       let y=.177+.187*i,t=Z+.382-.244*i,a=.899-.062*i
       for(let s of [-1,1])box(s*(a/2-.072),y/2,t,.071,y,.205,charcoal)
       frame(a,.246,.049,.058,pewter,0,y,t)
       for(let k=-2;k<=2;k++)box(0,y+.029,t+k*.042,a-.047,.004,.005,graphite)
     }
   }
 }
 function plunge(){
   const r=Math.min(X,Z),h=.78
   cyl(0,.34,0,r-.012,.657,graphite,48)
   cyl(0,.056,0,r,.055,charcoal,48)
   for(let i=0;i<14;i++){
     const t=i*Math.PI/7
     box(Math.sin(t)*(r-.01),.385,Math.cos(t)*(r-.01),.019,.617,.018,charcoal,t)
   }
   cyl(0,h-.156,0,r-.006,.099,0x457887,48)
   mesh(new T.CylinderGeometry(r,r,.148,48,1,true),new T.MeshStandardMaterial({color:graphite,side:T.DoubleSide}),0,h-.079,0)
   for(const [y,t] of [[h-.061,.012],[h,.034]])mesh(new T.TorusGeometry(r-.009,t,8,48),charcoal,0,y,0).rotation.x=Math.PI/2
   water(2*r,2*r,0,h-.074,true)
   const dx=chiller?chiller.x-x:0,dz=chiller?chiller.z-z:0
   const u=chiller?dx*Math.cos(angle)-dz*Math.sin(angle):-r+.014
   const t=chiller?dz*Math.cos(angle)+dx*Math.sin(angle):r+.109
   const theta=Math.atan2(u,t)
   box(u,.228,t,.331,.454,.358,0x343536)
   box(u,.294,t+.18,.15,.055,.012,charcoal)
   box(u,.294,t+.187,.065,.028,.004,glow)
   for(let j=0;j<7;j++)box(u,.063+j*.021,t+.18,.224,.011,.006,charcoal)
   for(let s of [-1,1]){
     const xx=Math.sin(theta+s*.1)*r,zz=Math.cos(theta+s*.1)*r
     cord([[xx,.201+s*.079,zz],[xx*1.12,.284,zz*1.12],[(u+xx)/2,.562,(t+zz)/2],[u+s*.063,.544,t-.03],[u+s*.063,.45,t-.03]],.014,charcoal)
   }
 }
 if(type==='plunge'){
   cyl(0,-.009,0,Math.min(X,Z)+.112,.075,0xbeac98,48);plunge()
 }else{
   frame(w+.197,d+.197,.083,.079,0xcab9a5,0,-.0395,0)
   if(type==='cl4g')sauna()
   else tub()
 }
 return root
}
