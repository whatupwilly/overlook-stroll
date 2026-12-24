import * as T from './three.js'
let seed=1287
export const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const H=1.62, left=-8.45, right=18.6
export function rim(x){return 12.2+.013*(x+1)**2 + 1.65*Math.exp(-((9.7-x)**2)/6)}
export function grade(x,z){return clamp((z-8.6)/11.4,0,1)*1.62}
export function level(x,z){
 let v=grade(x,z)
 if(x>=9.7) return v
 let gap=rim(x)-z
 if(gap<=0)return H
 let run=2.92
 return v+(H-v)*clamp(1-gap/run,0,1)
}
export function stair(x){return Math.abs(x+6.5)<.82||Math.abs(x-6.1)<.86}
export function ground(x,z){
 if(x>=9.7)return grade(x,z)
 if(z>=rim(x))return H
 if(stair(x))return level(x,z)
 return grade(x,z)+(H-grade(x,z))*.45*clamp(1-(rim(x)-z)/2.92,0,1)
}
const tau=2*Math.PI,V=T.Vector3
export function kit(scene){
 let mats=new Map(),blocks=[]
 function mat(col){if(col?.isMaterial)return col;if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.85}));return mats.get(col)}
 function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,mat(m)); o.position.set(x,y,z);scene.add(o);return o}
 const unit=new T.BoxGeometry(1,1,1)
 function box(x,y,z,w,h,d,m,ry=0){let o=mesh(unit,m,x,y,z);o.scale.set(w,h,d);o.rotation.y=ry;return o}
 function cyl(x,y,z,r,t,h,m,n=16){return mesh(new T.CylinderGeometry(r,t,h,n),m,x,y,z)}
 function beam(a,b,r,m,n=8,top=r){let v=new V(...a),e=new V(...b),c=v.clone().lerp(e,.5),d=e.sub(v),o=cyl(...c,top,r,d.length(),m,n);o.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return o}
 function block(x,z,X,Z,y=0,Y=8){blocks.push({x,z,X,Z,y,Y})}
 return {scene,T,mesh,block,blocks,box,cyl,beam,mat}
}
export function paint(n,draw){
 const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function texture(base,kind){
 const tex=paint(512,(c,n)=>{
 c.fillStyle=base;c.fillRect(0,0,n,n)
 for(let s of [64,16,4,1]){
 let a=s===1?.14:.042
 for(let i=0;i<n;i+=s)for(let j=0;j<n;j+=s){c.globalAlpha=rnd()*a;c.fillStyle=rnd()>.5?'#431903':'white';c.fillRect(i,j,s,s)}}
 c.globalAlpha=1
 if(kind==='turf'||kind==='mulch'||kind==='gravel'){
 let rock=kind==='gravel',brown=kind==='mulch'
 let col=rock?['#e5ded0','#ada191','#e0d6c3','#9a8c7c','#f6eee2']:brown?['#986e4b','#583e27','#774e33','#bb8d5d','#c6a177']:['#738037','#b6bb55','#7b983c','#45661f','#a7aa54']
 for(let i=0;i<(rock?22000:41000);i++){let x=n*rnd(),y=n*rnd()
 c.fillStyle=col[~~(rnd()*5)];c.globalAlpha=rock?.88:brown?.65:.45
 if(rock){c.beginPath();c.ellipse(x,y,1+rnd()*3,1+rnd()*1.8,rnd()*3,0,tau);c.fill()}else{c.strokeStyle=c.fillStyle;c.lineWidth=brown?1+rnd()*2:1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.5)*(brown?22:6),y+(rnd()-.6)*(brown?16:10));c.stroke()}}
 }else if(kind==='wood'){for(let i=0;i<280;i++){c.globalAlpha=rnd()*.19;c.fillStyle=rnd()>.5?'#432115':'#d4ad8b';c.fillRect(n*rnd(),n*rnd()-100,rnd()*5,rnd()*500)}}
 else {c.globalAlpha=.52;c.fillStyle='#67503b';c.fillRect(0,0,n,kind==='brick'?9:2);c.fillRect(0,0,kind==='brick'?9:2,n);c.fillStyle='#fff5da';c.fillRect(0,kind==='brick'?9:2,n,2)}
 })
 return new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:1,bumpMap:tex,bumpScale:.018})
}
function foliage(){
 return paint(256,(c,n)=>{
 let cols=['#b8bd76','#c5ce8b','#738a47','#819f52','#566d34','#899d4b']
 for(let j=0;j<40;j++){
 let a=rnd()*tau,r=Math.sqrt(rnd())*105,x=128+r*Math.cos(a),y=128+r*Math.sin(a)
 for(let i=0;i<23;i++){
 let X=x+(rnd()-.5)*38,Y=y+(rnd()-.5)*38
 c.fillStyle=cols[Math.floor(rnd()*6)]
 c.beginPath();c.ellipse(X,Y,2+rnd()*3,4+rnd()*7,rnd()*3.14,0,tau);c.fill()
 }}
 })
}
export function yard(K){
 const {box,mesh,cyl,beam,block,mat,scene}=K
 const turf=texture('#788e3c','turf'),soil=texture('#6b4e35','mulch'),rock=texture('#b4a895','gravel'),concrete=texture('#d5c5aa','paving'),brick=texture('#aa8970','brick'),wood=texture('#954b3d','wood')
 const black=0x282c30,brown=0x704333
 function patch(a,b,f,g,h,m,sz=2,steps=50,N=30){
 let geom=new T.PlaneGeometry(1,1,steps,N),p=geom.attributes.position,u=geom.attributes.uv
 for(let j=0,i=0;j<=N;j++)for(let k=0;k<=steps;k++,i++){
 let x=a+(b-a)*k/steps,z=f(x)+(g(x)-f(x))*j/N
 p.setXYZ(i,x,h(x,z),z);u.setXY(i,x/sz,z/sz)
 }
 geom.computeVertexNormals();let obj=mesh(geom,m);obj.userData.floor=true
 }
 patch(-19,21,()=>-22,()=>22,(x,z)=>grade(x,z)-.035,soil,3,20,70)
 patch(-8.46,19,()=>-4,x=>x>9.7?21:rim(x),(x,z)=>grade(x,z)-.009,concrete,2.55,60,60)
 patch(left,-.78,()=>-.9,x=>10.15,()=>.002,rock,2.2)
 patch(-4.59,.81,()=>2.2,()=>7.6,()=>.021,brick,.45,5,5)
 // Stones crossing gravel
 for(let i=0;i<6;i++)for(let j=0;j<2;j++)if(i>1||j>0)box(-4.35+i*.67,.021,8.02+j*.56,.42,.033,.42,0xb1937e)
 // Curving terrace, soil bank and steps
 patch(left,9.7,x=>rim(x)-2.97,x=>rim(x),(x,z)=>grade(x,z)+.011+(H-grade(x,z))*.46*clamp(1-(rim(x)-z)/2.92,0,1),soil,2.2,130,12)
 patch(left,9.7,rim,()=>20.7,()=>H,turf,2.87,128,5)
 for(let i=0;i<52;i++){
 let x=left+(9.7-left)*(i+.5)/52,z=rim(x),ang=-Math.atan((rim(x+.1)-rim(x-.1))/.2),w=.358/Math.cos(ang)
 if(stair(x))continue
 for(let j=0;j<5;j++)box(x,H-.21-j*.235,z+.09,w,.23,.29,[0x8d7058,0x9c8067,0x947661][~~(rnd()*3)],ang)
 box(x,H-.045,z+.08,w,.11,.39,0xc4a07f,ang)
 }
 for(let xx of [-6.5,6.1]){
 for(let i=0;i<9;i++){
 let x=xx,z=rim(x)-(i+.5)*.328,y=level(x,z+.15)
 box(x,y-.095,z,1.76,.188,.344,0xc6aa8b)
 box(x,y-.34,z,1.69,.39,.265,0x806b55)
 }}
 box(9.68,1.19,17.55,.22,.94,5.65,0x9c8264)
 // Lawn planter
 function edging(x1,z1,x2,z2){
 let d=Math.hypot(x2-x1,z2-z1),angle=-Math.atan2(z2-z1,x2-x1)
 for(let i=0;i<3;i++)box((x1+x2)/2,H+.098+i*.188,(z1+z2)/2,d,.177,.095,[0x96543a,0xa75c40,0x9e553a][i],angle)
 box((x1+x2)/2,H+.562,(z1+z2)/2,d+.04,.045,.17,0x73391f,angle)
 }
 edging(left,18.96,7.75,18.96);edging(-8.27,13.6,-8.27,19)
 patch(left,7.8,()=>19,()=>20.76,(x,z)=>H+.49+.1*(z-19),soil,2)
 block(left,18.9,7.78,21)
 patch(-8.24,-4.31,()=>13.52,()=>18.91,()=>H+.014,brick,.42)
 for(let x=-8;x<8;x+=3.72){box(x,H+1.58,18.95,.097,3.16,.097,brown);box(x,H+3.12,18.34,.087,.098,1.42,brown);beam([x,H+2.49,18.95],[x,H+3.09,18.4],.043,brown,4)}
 // Fences
 const woodVariants=[wood,...[0xe0d2ce,0xeae1cf,0xf4e4d8,0xfff4f1].map(c=>{let a=wood.clone();a.color.set(c);return a})]
 function fence(x,z,X,Z,y,Y,lattice=false,color=wood,h=2.1){
 let len=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x),n=Math.ceil(len/.17)
 for(let i=0;i<n;i++){let s=(i+.5)/n,u=x+s*(X-x),v=z+s*(Z-z),b=y+s*(Y-y),high=h+.03*rnd()
 box(u,b+high*.5-.085,v,len/n-.004,high+.17,.072,color===wood?woodVariants[(i*7+i*i)%5]:color,a)
 }
 let p=Math.ceil(len/2)
 for(let i=0;i<=p;i++){
 let s=i/p,u=x+s*(X-x),v=z+s*(Z-z),b=y+s*(Y-y)
 box(u,b+h*.5+.04,v,.115,h+.22,.12,0x76382b,a);box(u,b+h+.166,v,.157,.06,.149,0x814032,a)
 if(!i)continue
 let d=len/p,mid=(i-.5)/p,l=x+(X-x)*mid,t=z+(Z-z)*mid,B=y+(Y-y)*mid
 for(let j of (lattice?[.19,h-.28,h]:[.15,h-.15])){
 let ob=box(l,B+j,t,d+.01,.093,.121,0x883b2c,a);ob.rotateZ(Math.atan2(Y-y,len))}
 if(lattice)for(let k=0;k<d-.2;k+=.142)for(let j of [-1,1]){
 let dist=(k+.1)/d-.5,ob=box(l+(X-x)*dist/p,B+h-.14+(Y-y)*dist/p,t+(Z-z)*dist/p,.04,.335,.137,0x7c352c,a);ob.rotateZ(j*.7)}
 }
 }
 fence(left,-.85,left,9.96,0,0,false,wood,1.92);fence(left,9.96,left,14.02,.14,H)
 fence(left,14,left,20.7,H,H+.3);fence(left,20.7,9.76,20.7,H+.35,H,true)
 fence(left,-.85,-5,-.85,0,0,true,0x874727)
 for(let i=0;i<3;i++)box(-7.28+i*1.12,1.08,-.8,.09,2.16,.12,0x653a26)
 fence(16,-1.6,right,-1.6,0,0,true)
 for(let i=0;i<5;i++){
 let z=-1.6+i*2.25
 box(right,.55+i*.073,z+1.125,.19,1.16+i*.146,2.25,0xdacfc0)
 box(right,1.145+i*.146,z+1.125,.25,.08,2.26,0x9c5638)}
 fence(right,9.65,right,20.7,.2,H,true);fence(right,20.7,14.7,20.7,H,H,true)
 for(let x of [9.77,14.7])box(x,H+1.02,20.59,.17,2.13,.17,black)
 cyl(8.37,H+5.5,21.02,.155,.2,11,0x836348)
 for(let i=0;i<4;i++)beam([8.4,10+i*.68,21],[36,8+i*.5,17],.014,black,5)
 for(let j of [0,1]){beam([8.42,10+j*1.1,21],[9.25-j*.8,H,17.35],.014,black);beam([8.97-j*.7,H+2.24,18.25],[9.25-j*.8,H,17.35],.044,j?0xc3c9ce:0xf3c65e)}
 // Island under oak
 let disc=cyl(5,0,5,2.55,2.55,.072,soil,72);disc.scale.x=.92
 let ring=mesh(new T.TorusGeometry(2.56,.053,6,90),0xb4a389,5,0,5);ring.rotation.x=Math.PI/2;ring.scale.x=.92
 // Garden seating
 function chair(x,z,a,chaise=false){
 let pieces=[],start=scene.children.length,col=0x515e63
 for(let i=-3;i<=3;i++){let b=box(i*.106,.8,.39,.094,.85-.009*i*i,.061,col);b.rotation.x=.27}
 for(let i=0;i<(chaise?15:7);i++)box(0,.398,.28-.09*i,.74,.046,.076,col)
 for(let d of [-1,1]){for(let s of [-.28,.28])box(d*.307,.195,s,.059,.39,.073,col)
 if(!chaise){box(d*.38,.635,0,.12,.06,.85,col);box(d*.35,.45,-.28,.065,.378,.067,col)}
 else box(d*.33,.355,-.38,.057,.08,1.48,col)}
 const group=new T.Group();group.add(...scene.children.slice(start));scene.add(group);group.position.set(x,H,z);group.rotation.y=a;block(x-.38,z-(chaise?1.03:.39),x+.38,z+.41,H,H+1.2)
 }
 chair(6.92,17.01,.87);chair(5.28,17.8,.12);chair(4.06,17.94,.05,true)
 box(6.04,H+.455,17.48,.51,.057,.53,0x455256)
 for(let i of [-.2,.2])for(let j of [-.2,.2])box(6.04+i,H+.215,17.48+j,.04,.43,.04,0x455256)
 block(5.8,17.25,6.29,17.71,H,H+.49)
 box(-2.34,H+.4,17.6,2.6,.115,.24,0xb9a180)
 for(let d of [-1,1])box(-2.34+d,H+.19,17.6,.074,.38,.135,black)
 block(-3.64,17.49,-1.04,17.71,H,H+.47)
 function chest(x,y,z,w,h,d,col){
 box(x,y+h/2,z,w,h,d,col);box(x,y+h,z,w+.056,.093,d+.046,0x383632)
 for(let i=0;i<12;i++)box(x-w/2+w*(i+.5)/12,y+h*.5,z+d/2,w/12-.009,h-.13,.026,col)
 box(x,y+h*.8,z+d/2+.012,.21,.044,.03,black)
 block(x-w/2,z-d/2,x+w/2,z+d/2,y,y+h)
 }
 chest(-7.31,H+.01,18.37,1.35,.81,.72,0x504846)
 // shed
 box(17.33,1.02,1.02,2.36,2.04,3.21,0xb0a699);block(16.12,-.62,18.53,2.65)
 for(let i of [-1,1]){let b=box(17.33+i*.615,2.31,1.02,1.45,.12,3.52,0x514943);b.rotation.z=-i*.48
 box(17.33+i*.411,.99,2.65,.809,1.91,.075,0x5f544b)
 for(let j=0;j<3;j++)box(17.33+i*.411,.378+j*.578,2.71,.674,.475,.05,0x4b423b)
 }
 for(let i=0;i<14;i++)box(17.33,2.03+.044*i,1.02,2.37-i*.161,.05,3.21,0xb9afa1)
 chest(17.34,0,3.18,1.82,.76,.75,0x76675b)
 block(-7.54,9.24,-7.15,13.65,0,4)
 const playStart=scene.children.length,playIndex=K.blocks.length
 for(let i=0;i<2;i++)box(-4.35+i*.67,.021,8.02,.42,.033,.42,0xb1937e)
 for(let i=0;i<5;i++)box(-6.3+i*.32,.024,.46+i*.47,.4,.042,.37,0xb9a08a,-.4)
 for(let i=0;i<34;i++){box(-7.86,.09,1.55+i*.16,1,.15,.145,0x73553c)}
 for(let j=0;j<2;j++)box(-7.95+j*1.15,.125,4.25,.07,.18,6.1,0x75563f)
 chest(-7.35,0,-.3,1.76,1.19,.91,0x928277)
 // Hoop with woven net, rebound target and mobile base
 const hx=-3.44,hz=2.64
 box(hx,.136,hz,1.02,.22,.9,black)
 block(hx-.5,hz-.46,hx+.5,hz+.45,0,3.52)
 cyl(hx,1.7,hz,.046,.061,3.3,black)
 for(let i of [-1,1])beam([hx+i*.37,.18,hz+.28],[hx,1.3,hz],.019,black)
 let acrylic=new T.MeshStandardMaterial({color:0xb4c2cb,transparent:true,opacity:.23,depthWrite:false})
 box(hx,3.32,hz+.145,1.4,.85,.045,acrylic)
 for(let side of [-1,1])for(let [w,h,y] of [[1.43,.87,3.32],[.58,.415,3.26]]){
 box(hx+side*w/2,y,hz+.19,.042,h,.046,0xf5f2ec);box(hx,y+side*h/2,hz+.19,w,.042,.046,0xf7f5e7)}
 box(hx,3.05,hz+.25,.165,.06,.14,0xb3371b)
 mesh(new T.TorusGeometry(.232,.014,7,32),0xd1491d,hx,3.05,hz+.539).rotation.x=Math.PI/2
 for(let i=0;i<12;i++)for(let j of [-1,1]){
 let a=tau*i/12;beam([hx+.23*Math.cos(a),3.05,hz+.539+.23*Math.sin(a)],[hx+.138*Math.cos(a+j*.95),2.63,hz+.539+.138*Math.sin(a+j*.95)],.006,0xe8e8e6,4)}
 // Net swing
 function loop(x,y,z,r,t,m){let o=mesh(new T.TorusGeometry(r,t,6,40),m,x,y,z);o.rotation.x=Math.PI/2;return o}
 loop(-3.6,.55,8.6,.65,.043,black);block(-4.2,8,-3,9.2,0,2.15)
 for(let i=0;i<4;i++){let a=i*tau/4+.78;beam([-3.6,2.24,8.6],[-3.6+.65*Math.cos(a),.55,8.6+.65*Math.sin(a)],.014,black)}
 for(let i of [-1,1])beam([-3.6,2.24,8.6],[-3.6+i*.14,7.12,8.6],.016,black)
 for(let j=1;j<5;j++)loop(-3.6,.417+.027*j,8.6,j*.13,.011,black)
 for(let j=0;j<16;j++)beam([-3.6,.417,8.6],[-3.6+.65*Math.cos(j*tau/16),.55,8.6+.65*Math.sin(j*tau/16)],.009,black,4)
 // Outdoor equipment
 let green=0x137659
 for(let i of [-1,1]){
 let x=-1.31+i*.34
 box(x,1.02,1.05,.066,2,.068,green);box(x,.073,1.01,.082,.07,1.26,green)
 beam([x,1.18,1.05],[x,1.18,1.56],.041,green)
 }
 beam([-1.72,2,1.05],[-.91,2,1.05],.038,green)
 block(-1.67,.51,-.92,1.57,0,2)
 for(let i=0;i<4;i++)cyl(-4.6+i*.59,.173,.28,.225,.17,.34,[0x56382e,0xb7aca0,0x4c3429,0x373731][i])
 const play=new T.Group()
 play.add(...scene.children.slice(playStart))
 const playBlocks=K.blocks.splice(playIndex)
 // Neighbouring buildings and tree line
 box(-14.65,3.06,2,6.8,6.12,9.3,0xddd1b6)
 box(-14.65,6.15,2,7.45,.21,9.98,0x675647)
 for(let z of [-1.4,2.6,5.33]){
 box(-11.22,4.79,z,.06,1.46,1.84,0xf8f1df)
 box(-11.17,4.79,z,.05,1.29,1.65,0x4b5655)
 for(let i of [-1,1])box(-11.19,4.79,z+i*1.12,.07,1.41,.417,0x85664e)
 box(-11.09,4.79,z,.04,1.37,.05,0xffebd2)}
 // Sunlit woodland
 const leaves=foliage(),leafMats=[0x748458,0x98ac75,0xd9d392,0xb0bf84,0x93aa72,0xa6b997].map(color=>new T.MeshLambertMaterial({map:leaves,color,alphaTest:.46,side:T.DoubleSide}))
 let leafPlane=new T.PlaneGeometry(1,1)
 function spray(x,y,z,r,ct,shade){
 for(let j=0;j<ct;j++){
 let a=rnd()*tau,rad=Math.sqrt(rnd()),d=r*(.72+.46*rnd()),v=rnd()-.45
 let o=mesh(leafPlane,leafMats[clamp(~~(shade+v*4+rnd()*2),0,5)],x+Math.sin(a)*r*rad*.77,y+v*r,z+Math.cos(a)*r*rad*.77)
 o.scale.set(d,d*.95,1);o.rotation.set(rnd()*1.44-.86,a,rnd()*2)
 }}
 function tree(x,y,z,h,r){
 let X=x+(rnd()-.5)*.22*h,Z=z+(rnd()-.5)*h*.18
 let start=[X,y+h*.47,Z],bark=0x524538
 beam([x,y-.25,z],start,h*.027,bark,8,.016*h)
 for(let j=0;j<7;j++){
 let a=j*2.4,d=r*(.45+rnd()*.45),Y=y+h*(.67+.33*rnd())
 let end=[X+Math.sin(a)*d,Y,Z+Math.cos(a)*d]
 let mid=[X+Math.sin(a-.15)*.5*d,(Y+start[1])/2,Z+Math.cos(a)*.56*d]
 beam(start,mid,h*.012,bark,6,h*.009);beam(mid,end,h*.009,bark,6,.018)
 spray(...end,r*.73,5,1+j%3)
 }}

 for(let i=0;i<10;i++){tree(-10-rnd()*3,-.12,-8+i*3.54,7+rnd()*8,4)}
 for(let x of [-6,-1.1,3,5.3])tree(x,H+.3,19.91,5+rnd()*3,2.68)
 for(let i=0;i<14;i++)spray(-8.26+rnd()*.16,.86+rnd()*2.6,9.65+rnd()*3.7,.64,11,1)
 for(let i=0;i<26;i++)spray(19.6,1.3+rnd()*2.1,-1+rnd()*19,1.5,10,2)
 for(let i=0;i<32;i++)spray(left+rnd()*17,H+2.16+rnd()*1.56,21.91,1.53,7,1)
 // Fallen oak leaves
 for(let i=0;i<28;i++)spray(-11.55,2.65+rnd()*2.85,-14+i*1.36,2.85,7,2)
 for(let i=0;i<7;i++)spray(-8.5+i*.59,1.53+rnd()*1.42,-3.8-rnd(),1.7,7,1)
 for(let i=0;i<11;i++)spray(17.4+rnd()*3.8,2+rnd()*2.84,-4.1-rnd()*3,3.2,6,2)
 let lp=[],lc=[]
 for(let j=0;j<3400;j++){
 let x=left+rnd()*26,z=rnd()*20,dx=x-5,dz=z-5
 let y=ground(x,z)+.025
 if(x> -4.59&&x<.81&&z>2.2&&z<7.6)y=.034
 if(dx*dx+dz*dz<6.61)y=.045
 if(x>-.5&&x<17&&z<10&&dx*dx+dz*dz>7&&rnd()<.85)continue
 let r=.029+rnd()*.043,a=rnd()*tau,u=Math.cos(a)*r,v=Math.sin(a)*r
 let c=new T.Color([0xc9944d,0xe3b775,0x915836,0x8a6528,0xb1783c][~~(rnd()*5)])
 lp.push(x+u,y,z+v,x-v*.54,y+.01,z+u*.54,x-u,y,z-v,x+v*.48,y,z-u*.48,x+u,y,z+v,x-u,y,z-v)
 for(let i=0;i<6;i++)lc.push(c.r,c.g,c.b)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(lp,3));geo.setAttribute('color',new T.Float32BufferAttribute(lc,3));geo.computeVertexNormals()
 mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 return {play,playBlocks}
}

export function ironGate({box,beam}){const black=0x282c30
 for(let i=0;i<34;i++){let x=9.86+i*.144,h=1.62+.35*Math.sin(i/33*Math.PI)
 box(x,H+h*.5,20.61,.034,h,.04,black)
 if(i)beam([x-.144,H+1.55+.35*Math.sin((i-1)/33*Math.PI),20.61],[x,H+h-.07,20.61],.037,black)}
 for(let y of [.09,.85])box(12.22,H+y,20.61,4.99,.055,.068,black)
}