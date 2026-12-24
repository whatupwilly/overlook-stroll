import {Dk,edge,pavilion,table,bowl} from './deck.js'
// Exterior model. Dimensions are estimated from the garden and deck photographs.
export function buildHouse({T,scene,box,beam,cyl,mat,block},config={}) {
  let n=1824;
  function rand(){n=Math.imul(n,1664525)+1013904223>>>0;return n/4294967296}
  function texture(w,h,draw) {
    const el=document.createElement('canvas');el.width=w;el.height=h;
    const c=el.getContext('2d');draw(c,w,h);
    const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
  }
  function finish(map,color=0xffffff,props={}){return new T.MeshStandardMaterial({map,color,roughness:.88,...props})}
  const grain=texture(128,512,(c,w,h)=>{
    c.fillStyle='#e3dacf'; c.fillRect(0,0,w,h);
    for(let i=0;i<1700;i++){
      const x=rand()*w,y=rand()*(h+180)-180,l=rand()*185+15;
      c.strokeStyle=rand()>.5?'rgba(255,248,230,.25)':'rgba(39,20,12,.085)';
      c.lineWidth=.15+rand()*1.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rand()*3,y+l*.65,x,y+l);c.stroke();
    }
    for(let i=0;i<1600;i++){c.fillStyle='rgba(32,15,6,.16)';c.fillRect(rand()*w,rand()*h,1,1)}
  });
  const shingles=texture(512,512,(c,w,h)=>{
    c.fillStyle='#3d3431'; c.fillRect(0,0,w,h);
    for(let i=0;i<16;i++) for(let j=-1;j<9;j++){
      let k=74+rand()*24,x=j*64+i%2*32,y=i*32;
      c.fillStyle='rgb('+k+','+(k-6)+','+(k-10)+')';c.fillRect(x,y,63,30);
      c.fillStyle='#26242366';c.fillRect(x,y+28,64,3);
    }
    for(let i=0;i<18000;i++){c.fillStyle=i%2?'#fff2':'#0003';c.fillRect(rand()*w,rand()*h,2,1)}
  });
  const wood=finish(grain,0x9b613b), darkWood=finish(grain,0x815034), rail=0x704129,
     siding=0xb9bab4, stucco=0xc5c6be, bevel=0xa8a8a0, white=0xf6f3e8, trim=0xe3e3d9, slate=0x35373a, roofing=finish(shingles);
  const glass=finish(texture(256,256,(c,w,h)=>{
    let g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#61717a');g.addColorStop(.58,'#253333');g.addColorStop(1,'#192124');
    c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#19282755';
    for(let i=0;i<125;i++){
      const x=rand()*w,y=90+Math.sin(x/35)*35+rand()*75;
      c.beginPath();c.arc(x,y,6+rand()*16,0,7);c.fill()
    }
    c.fillStyle='#fff1';c.beginPath();c.moveTo(70,0);c.lineTo(150,0);c.lineTo(10,h);c.lineTo(-70,h);c.fill();
  }),0xffffff,{roughness:.28,metalness:.25});
  const amber=texture(256,256,(c,w,h)=>{
    let g=c.createRadialGradient(196,206,14,172,185,198);
    g.addColorStop(0,'#ffdb83');g.addColorStop(.6,'#f3a647');g.addColorStop(1,'#995a2a');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='#573c2c88';c.fillRect(0,171,72,85);c.fillRect(19,124,6,48);c.fillRect(17,124,38,8);
    c.beginPath();c.moveTo(0,0);c.lineTo(256,0);c.lineTo(256,20);c.lineTo(81,86);c.fill();
  });
  const warm=finish(amber,0xffdda9,{emissive:0xffffff,emissiveMap:amber,emissiveIntensity:.77});
  const bulb=new T.MeshBasicMaterial({color:0xffde89});
  function mesh(geo,m,x=0,y=0,z=0,ry=0){
    let obj=new T.Mesh(geo,m.isMaterial?m:mat(m));obj.position.set(x,y,z);obj.rotation.y=ry;scene.add(obj);return obj
  }
  function prism(pts,d,m,x,y,z,angle=0){
    const shape=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,v)));
    return mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),m,x,y,z,angle);
  }
  function rod(a,b,s,m) {
    let p=new T.Vector3(...a),q=new T.Vector3(...b),l=p.distanceTo(q),mid=p.clone().lerp(q,.5);
    let o=box(mid.x,mid.y,mid.z,s,l,s,m);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());return o;
  }
  function windowAt(x,y,z,w,h,cols,rows,pane=glass,ry=0){
    function part(u,v,t,a,b,d,m){box(x+Math.cos(ry)*u+Math.sin(ry)*t,y+v,z+Math.cos(ry)*t-Math.sin(ry)*u,a,b,d,m,ry)}
    part(0,0,.018,w+.18,h+.18,.053,bevel);part(0,0,.049,w,h,.04,pane);
    for(let j of [-1,1]){
      part(0,j*(h/2+.04),.08,w+.16,.08,.09,white);part(j*(w/2+.04),0,.08,.08,h,.09,white);
      part(0,j*(h/2-.012),.084,w,.022,.045,trim);part(j*(w/2-.012),0,.084,.022,h,.045,trim)
    }
    for(let i=1;i<cols;i++)part(w*(i/cols-.5),0,.087,i===cols/2?.058:.022,h,.04,white);
    for(let i=1;i<rows;i++)part(0,h*(i/rows-.5),.084,w,.023,.032,white);
    part(0,-h/2-.08,.092,w+.24,.04,.19,trim)
  }
  function corrugated(x1,x2,y,h,z){
    let ct=Math.ceil((x2-x1)/.16);for(let i=1;i<ct;i++)
      box(x1+(x2-x1)*i/ct,y,z,.014,h,.023,bevel)
  }
  // Front gable, white trim and warm divided-light upstairs window
  box(-2.5,1.46,-5,5,2.92,10,stucco);block(-5,-10,0,0);
  box(-2.5,4.465,-4.84,5,3.09,10.32,siding);
  prism([[-2.5,0],[2.5,0],[0,.99]],9.2,siding,-2.5,6,-8.88);
  box(-2.5,2.96,.18,5.07,.24,.35,trim);box(-2.5,.14,.007,5,.28,.027,bevel);
  for(let i=1;i<31;i++){
    let x=i*5/31-5,top=6.99-.396*Math.abs(x+2.5);
    box(x,(3.08+top)/2,.324,.014,top-3.08,.023,bevel)
  }
  for(let i=0;i<23;i++)box(.004,4.5,.25-i*.164,.023,2.98,.014,bevel);
  for(let s of [-1,1]){
    let x=-2.5+2.48*s;
    box(x,4.47,.346,.105,3.08,.071,trim);
    let angle=-s*Math.atan(.396),mid=-2.5+s*1.475;
    box(mid,6.46,-4.142,3.19,.15,9.544,roofing).rotation.z=angle;
    box(mid,6.395,.665,3.21,.195,.12,white).rotation.z=angle;
    box(mid,6.46,.736,3.21,.045,.035,trim).rotation.z=angle;
    box(-2.5+s*2.92,5.82,-4.85,.15,.18,10.96,trim);
    for(let i=0;i<9;i++)box(-2.5+s*2.68,5.86,.42-i*.58,.48,.12,.065,trim).rotation.z=angle;
  }
  windowAt(-2.59,1.49,0,2.09,1.49,2,1);
  windowAt(-2.5,4.96,.34,2.6,1.5,6,3,warm);
  windowAt(.01,4.145,-2.56,2.18,2.08,2,1,glass,Math.PI/2);
  const {back:B,landing:L,lip:F,notch:N,left:A,right:R,front:Z,cut:C,returnZ:J,end:E,level:Y,rise:S,gazeboBack:G}=Dk;
  const hi=Y+S, mid=(A+R)/2;
  // Rear facade across the deck, including the lounge above the garage
  box(E/2,4.09,(-10+B)/2,E,2.87,10+B,siding);block(0,-10,E,B,2.65,7);
  box(R/2,1.37,(-10+B)/2,R,2.74,10+B,stucco);block(0,-10,R,B,0,2.74);
  box(A/2,-.033,(B-3.95)/2,A,.05,-3.95-B,0xc5b5a3)
  corrugated(.03,E,4.2,2.55,B);
  box(E/2,5.56,(B-10)/2,E+.85,.19,11.49+B,roofing);
  box(E/2,5.49,B+.75,E+.91,.19,.15,white);
  box(E/2,5.59,B+.84,E+.94,.056,.06,trim);
  for(let x=.3;x<E+.3;x+=.55)box(x,5.394,B+.36,.065,.12,.74,trim);
  for(let [r,z,m] of [[.69,.07,trim],[.63,.09,white],[.588,.11,slate],[.545,.13,warm]])
    cyl(.99,4.24,B+z,r,r,.066,m,40).rotation.x=Math.PI/2;
  windowAt(2.27,4.14,B+.01,.67,2.02,1,1,warm);
  windowAt(5.7,4.08,B+.01,1.96,1.99,2,1,warm);
  windowAt(7.86,4.04,B+.01,1.85,2.08,2,1,glass);
  windowAt(9.9,4.37,B+.01,1.73,1.28,2,1,glass);
  box(7.98,3.9,B+.16,.036,.33,.042,trim)
  box(1.01,1.09,B+.05,1.09,2.18,.14,trim);
  box(1.01,1.04,B+.14,.96,2.08,.08,0x88847c);
  windowAt(1.01,1.38,B+.18,.58,.9,1,2);
  beam([1.36,.94,B+.17],[1.36,.94,B+.275],.043,rail);
  box(1.016,.014,B+.61,.91,.028,.64,slate);
  // Pale masonry around the cooking area, brick chimney with metal cap
  function brick(x,z,y,w,rows,step,palette){
    let hh=.113;box(x,y+rows*hh/2,z-.11,w-.02,rows*hh,.2,0xa59b8a);
    for(let j=0;j<rows;j++) for(let k=-1;k<w/step;k++){
      let start=Math.max(0,(k+j%2*.5)*step),end=Math.min(w,(k+1+j%2*.5)*step);
      if(end-start>.02)box(x-w/2+(start+end)/2,y+(j+.5)*hh,z,(end-start)-.009,hh-.011,.08,palette[Math.floor(rand()*palette.length)])
    }
  }
  brick(3.66,B+.31,Y,1.76,18,.3,[0xe2d6bc,0xeee3d0,0xd9d0c1]);
  box(3.66,6.29,B-.49,.95,1.4,.84,0x8a6852);brick(3.66,B-.02,5.64,.95,12,.26,[0xb98365,0x926b57,0xb0927e,0x856960]);
  for(let y of [7.03,7.11])box(3.66,y,B-.44,1.04,.065,1.005,0xa8947d);
  cyl(3.66,7.24,B-.44,.25,.25,.24,slate);cyl(3.66,7.4,B-.44,.17,.34,.14,trim);
  block(2.76,B,4.55,B+.35,Y,Y+2);
  // Door openings. Only the outside garage bay has an exposed metal roof.
  const gate=J-.56, far=15.38, bayWidth=(far-R)/2, divider=R+bayWidth;
  box(divider,1.327,(-10+gate)/2,bayWidth*2,2.654,10+gate,stucco);
  block(R,-10,far,gate+.12,0,Y-.22);
  const run=10.44+gate,roofZ=gate+.36-run/2;
  box((E+far)/2+.12,2.967,roofZ,far-E+.44,.13,run,trim).rotation.x=.051;
  for(let i=0;i<12;i++)box(E+.015+i*(far-E+.27)/11,3.04,roofZ,.024,.037,run,0xbec0bc).rotation.x=.051;
  box((E+far)/2+.12,2.714,gate+.36,far-E+.52,.17,.16,white);
  box(far+.35,2.95,roofZ,.14,.18,run,white).rotation.x=.051;
  for(let x of [R+.12,divider,far-.12])box(x,1.304,gate+.03,.18,2.61,.16,white);
  for(let x of [divider-bayWidth/2,divider+bayWidth/2]){
    box(x,1.23,gate+.025,bayWidth-.35,2.46,.096,0xa6a698);
    for(let j=0;j<5;j++){
      const y=.24+.488*j;
      box(x,y,gate+.08,bayWidth-.43,.479,.049,white);
      for(let k=0;k<4;k++){
        const u=x+(bayWidth-.56)/4*(k-1.5);
        if(j===4){box(u,y,gate+.11,.644,.265,.028,glass);box(u,y+.044,gate+.138,.652,.024,.032,white);
          for(let s of [-1,1])box(u+s*.216,y,gate+.135,.022,.29,.032,white)}
        else {box(u,y,gate+.115,.65,.32,.026,trim);box(u,y,gate+.134,.597,.264,.023,white)}
      }
    }
  }
  box(divider,2.52,gate+.064,bayWidth*2,.14,.185,white);
  function line(a,b){
    let [x,z]=a,dx=b[0]-x,dz=b[1]-z,h=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx)
    const pt=(u,y,v=0)=>[x+(u*dx-v*dz)/h,y,z+(u*dz+v*dx)/h]
    const part=(u,y,v,w,t,d,m)=>box(...pt(u,y,v),w,t,d,m,angle)
    return {h,pt,part,angle}
  }
  function barrier(a,b,lo,high,thick=.063){
    let {h,pt}=line(a,b),n=a[0]==b[0]||a[1]==b[1]?1:Math.ceil(h/.09)
    for(let i=0;i<n;i++){
      let [x,,z]=pt(h*i/n,0),[u,,v]=pt(h*(i+1)/n,0)
      block(Math.min(x,u)-thick,Math.min(z,v)-thick,Math.max(x,u)+thick,Math.max(z,v)+thick,lo,high)
    }
  }
  // The room beneath follows the gazebo's front facets. The braced door
  // and the throw hanging over the upper railing share the same centreline.
  const room=[[A,B],...edge.slice(4,8),[R,gate]];
  for(let j=1;j<room.length;j++){
    let a=room[j-1],b=room[j],{part,h}=line(a,b)
    part(h/2,(Y-.19)/2,-.079,h,Y-.19,.13,siding)
    for(let k=0;k<14;k++)part(h/2,(k+.5)*.192,-.009,h,.183,.032,stucco)
    box(...[a[0],1.35,a[1]],.102,2.7,.102,white)
    barrier(a,b,0,Y-.13)
  }
  block(A,B,R,Z-C,0,Y-.15);block(A+C,Z-C,R-C,Z,0,Y-.15)
  windowAt(mid+.12,1.405,Z+.015,1.06,.91,2,1,glass);
  windowAt(R+.015,1.405,(Z-C+gate)/2,1.12,.89,2,1,glass,Math.PI/2)
  const doorZ=Z-C-.87
  box(A-.032,1.095,doorZ,.102,2.19,1.04,trim);box(A-.102,1.04,doorZ,.063,2.08,.96,0xb2adbc);
  for(let d of [-1,1])box(A-.14,1.04,doorZ+.46*d,.045,2.08,.062,white);
  for(let y of [.07,.995,2.01])box(A-.14,y,doorZ,.045,.076,.94,white);
  for(let s of [-1,1])box(A-.143,.53,doorZ,.043,1.23,.065,white).rotation.x=s*.777;
  windowAt(A-.135,1.54,doorZ,.71,.69,2,1,glass,-Math.PI/2);
  beam([A-.12,1,doorZ-.39],[A-.21,1,doorZ-.39],.036,slate)
  // Lay the main deck lengthwise, trimming individual planks at both
  // diagonals. The projecting landing is one step up, boards turned 90°.
  const timber=config.deckColor?[.94,1,1.09,.89,1.03].map(v=>finish(grain,new T.Color(config.deckColor).multiplyScalar(v))):[0xa67554,0xad8264,0xb08061,0x966047,0xaf7b5c].map(c=>finish(grain,c))
  function plank(a,b,c,d,z,w,y){
    const t=.053,geo=new T.BoxGeometry(1,t,1),p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
      const near=p.getZ(i)<0,right=p.getX(i)>0, x=near?(right?b:a):(right?d:c)
      p.setX(i,x);p.setZ(i,z+(near?-1:1)*w/2)
      if(Math.abs(geo.attributes.normal.getY(i))>.5)uv.setXY(i,near?0:1,x/3.2)
    }
    geo.computeVertexNormals()
    mesh(geo,timber[~~(rand()*timber.length)],0,y-t/2,0)
    if(b-a>1)for(let x of [a+.049,b-.049])if(Math.abs(c-a)<.02)cyl(x,y,z,.004,.004,.002,0x44352d,5)
  }
  function span(z0,z1,a,b,c=a,d=b){
    const ct=Math.round((z1-z0)/.141),w=(z1-z0)/ct
    for(let j=0;j<ct;j++)plank(a+(c-a)*j/ct,b+(d-b)*j/ct,a+(c-a)*(j+1)/ct,b+(d-b)*(j+1)/ct,z0+(j+.5)*w,w-.004,Y)
    const sh=new T.Shape([[a,-z0],[b,-z0],[d,-z1],[c,-z1]].map(p=>new T.Vector2(...p)))
    const base=new T.ExtrudeGeometry(sh,{depth:.156,bevelEnabled:false})
    base.rotateX(-Math.PI/2);mesh(base,0x6f5547,0,Y-.207,0)
  }
  span(B,N,L,E);span(N,J,A,E);span(J,Z-C,A,R);span(Z-C,Z,A,R,A+C,R-C)
  block(L,B,E,N,Y-.21,Y);block(A,N,E,J,Y-.21,Y);block(A,J,R,Z-C,Y-.21,Y)
  for(let i=0;i<15;i++)box(L*(i+.5)/15,hi-.027,(B+F)/2,L/15-.004,.054,F-B,timber[~~(rand()*timber.length)])
  box(L/2,hi-.14,(B+F)/2,L,.173,F-B,0x735746);block(0,B,L,F,hi-.22,Y)
  box(L-.021,Y+.065,(B+N)/2,.046,.177,N-B,wood)
  box(.51,hi+.009,-2.02,.82,.016,1.06,0x393937)
  for(let x=.11;x<A;x+=.43){
    let f=x<L?F:N,y=x<L?hi:Y
    box(x,y-.255,(f+B)/2,.078,.11,f-B,trim)
  }
  for(let i=0;i<edge.length-1;i++){
    let {part,h}=line(edge[i],edge[i+1]),y=i<=1?hi:Y
    part(h/2,y-.147,.005,h+.044,.204,.086,white);
    part(h/2,y-.051,.011,h+.047,.035,.093,trim)
  }
  box(1.39,hi-.344,(B+F)/2,.151,.173,F-B,white)
  box(A/2,Y-.313,N-.054,A,.2,.13,white)
  for(let [x,z,y] of [[1.39,F-.135,hi-.422],[1.39,-2.48,hi-.422],[E-.23,J-.23,Y-.205]]){
    box(x,y/2,z,.143,y,.143,white);box(x,y-.122,z,.19,.12,.19,trim);block(x-.081,z-.081,x+.081,z+.081,0,y)
  }
  // Each bay has its own rail length and pierced panels.
  const cutout=[[0,0],[.026,.076],[.012,.108],[.036,.119],[.036,.149],[.02,.175],[.032,.225],[.074,.27],[.07,.302],[.038,.316],[.04,.376],[.016,.416],[0,.442]];
  const hole=[...cutout,...cutout.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  for(let i=0;i<edge.length-1;i++){
    const a=edge[i],b=config.stairs&&i===0?[.60,F]:edge[i+1],{part,pt,h,angle}=line(a,b)
    const y=i<2?hi:Y,panel=i>2&&i<8,n=config.stairs&&i===0?1:[5,5,5,5,3,6,3,4,7,7][i]
    const tall=panel?1.016:1.06, infill=panel?.84:.542;
    if(config.cable){
      const count=Math.ceil(h/1.55),post=config.railColor??0x412e26
      for(let j=0;j<=count;j++){
        const u=j*h/count
        part(u,y+.532,0,.067,1.064,.067,post)
        part(u,y+.023,0,.12,.046,.12,post)
      }
      for(let j=1;j<=10;j++)part(h/2,y+j*.096,0,h,.012,.012,0xb8c1c4)
      part(h/2,y+1.048,0,h+.072,.061,.103,config.capColor??post)
      barrier(a,b,Y-.02,y+1.09)
      continue
    }
    part(h/2,y+.12,0,h+.04,.064,.1,rail)
    part(h/2,y+tall,0,h+.06,.068,.126,darkWood)
    if(!panel)for(let k of [.684,.868])part(h/2,y+k,0,h+.031,.052,.086,rail)
    for(let u of n>5?[0,h*4/n,h]:[0,h])part(u,y+tall*.5,0,.086,tall,.095,darkWood)
    for(let k=0;k<n;k++){
      const half=h/n/2-.002,shape=new T.Shape([[-half,0],[half,0],[half,infill],[-half,infill]].map(p=>new T.Vector2(...p)));
      shape.holes.push(new T.Path(hole.map(([x,v])=>new T.Vector2(x,v*(infill-.09)/.442+.045))));
      mesh(new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false}),k%3?wood:darkWood,...pt((k+.5)*h/n,y+.147,-.0175),angle)
    }
    barrier(a,b,Y-.02,y+tall+.045)
  }
  // The covered grill sits against the brick wall opposite the recessed rail.
  const grill=(A+L)/2+.1,gz=B+.784
  box(grill,Y+.455,gz,1.01,.819,.584,slate)
  box(grill,Y+.811,gz,1.46,.07,.646,0x414143)
  cyl(grill,Y+.952,gz,.275,.275,1.026,0x45484c,16).rotation.z=Math.PI/2;
  box(grill,Y+.757,gz+.331,.985,.145,.049,0xc2bdaf)
  for(let i=0;i<5;i++)beam([grill-.36+.18*i,Y+.757,gz+.364],[grill-.36+.18*i,Y+.757,gz+.415],.039,slate)
  beam([grill-.38,Y+1.032,gz+.315],[grill+.38,Y+1.032,gz+.315],.022,trim)
  block(grill-.736,gz-.34,grill+.736,gz+.418,Y,Y+1.26)
  if(!config.open){
  // Gazebo. Keep both house-side openings clear. Each hip runs from an
  // eave corner to the ridge, with independent shingle UVs and a timber soffit.
  const pz=(G+Z)/2,top=Y+2.37,peak=top+.996
  const posts=pavilion.map(([x,z])=>[mid+(x-mid)*.974,pz+(z-pz)*.97])
  const eaves=pavilion.map(([x,z])=>[mid+(x-mid)*1.118,pz+(z-pz)*1.135])
  const cap=[mid,peak,pz]
  const faceMaterial=finish(shingles,0xa79a89,{side:T.DoubleSide});
  const inner=finish(grain,0x714326,{side:T.DoubleSide});
  function facet(a,b,m,dy){
    const {h}=line(a,b),geom=new T.BufferGeometry()
    const dist=Math.hypot(mid-(a[0]+b[0])*.5,pz-(a[1]+b[1])*.5,peak-top)
    const pts=[[a[0],top,a[1]],[b[0],top,b[1]],cap]
    geom.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
    geom.setAttribute('uv',new T.Float32BufferAttribute([.5-h/5,0,.5+h/5,0,.5,dist/2.24],2))
    geom.computeVertexNormals();mesh(geom,m,0,dy)
  }
  function lattice(a,b,y,depth){
    let {h,part,pt}=line(a,b),n=Math.max(3,Math.round(h/.2))
    for(let i=0;i<n;i++){
      let lo=i*h/n,hi=(i+1)*h/n
      rod(pt(lo,y),pt(hi,y+depth),.037,rail)
      rod(pt(hi,y),pt(lo,y+depth),.037,rail)
    }
    part(h/2,y,0,h,.055,.067,rail)
    part(h/2,y+depth,0,h,.055,.067,rail)
  }
  for(let j=0;j<8;j++){
    const k=(j+1)%8,[x,z]=posts[j],a=eaves[j],b=eaves[k]
    let {part,h,pt}=line(posts[j],posts[k])
    box(x,Y+1.137,z,.124,2.274,.124,wood);
    box(x,Y+.047,z,.141,.094,.141,0x65605b)
    block(x-.063,z-.063,x+.063,z+.063,Y,top)
    part(h/2,top-.165,0,h+.045,.181,.139,darkWood)
    for(let s of [0,h])rod(pt(s,top-.56),pt(s===0?.343:h-.343,top-.229),.073,wood);
    if(j<=3||j===7)lattice(posts[j],posts[k],top-.475,.213)
    let lip=line(a,b);
    lip.part(lip.h/2,top-.037,0,lip.h+.034,.146,.111,0x914f37)
    lip.part(lip.h/2,top+.05,0,lip.h+.043,.04,.115,0x463f39)
    facet(a,b,faceMaterial,.033);facet(a,b,inner,-.06);
    rod([a[0],top+.033,a[1]],cap,.063,0x504742)
    rod([a[0],top-.12,a[1]],[mid,peak-.13,pz],.093,darkWood)
    rod(lip.pt(lip.h/2,top-.116),[mid,peak-.13,pz],.059,wood)
    let prev=pt(0,top-.25,-.17)
    for(let i=1;i<=6;i++){
      const next=pt(h*i/6,top-.25-.147*Math.sin(i*Math.PI/6),-.17)
      beam(prev,next,.008,slate,5);prev=next
      if(i%3===2){
        let [u,v,w]=next
        cyl(u,v-.036,w,.023,.024,.071,slate,7)
        mesh(new T.SphereGeometry(.043,8,6),bulb,u,v-.096,w)
      }
    }
  }
  lattice(pavilion[1],pavilion[2],Y+1.047,.235)
  // Prevent the trailing camera from passing through roof beams.
  block(A-.24,G-.27,R+.24,Z+.27,top-.47,peak+.16)
  }
  block(0,B,E,B+.86,5.31,5.72)
  // Woven rug and pale picnic table
  const rug=finish(texture(512,512,(c,w,h)=>{
    c.fillStyle='#4b6270'; c.fillRect(0,0,w,h);c.strokeStyle='#e1cfb7';c.lineWidth=4;
    for(let i=0;i<=5;i++)for(let j=0;j<=5;j++){
      c.beginPath();
      for(let a=0;a<16;a++){
        let t=a*Math.PI/8,r=a%2?38:53;
        c.lineTo(i*102+r*Math.cos(t),j*102+r*Math.sin(t))
      }
      c.closePath();c.stroke()
    }
    c.strokeRect(3,3,506,506)
  }));
  const [tx,tz]=table, ash=finish(grain,0xd4c3a7)
  box(tx,Y+.008,tz-.155,2.49,.016,2.26,rug)
  for(let j of [-1,0,1]){
    const h=j===0?.767:.45,ct=j===0?18:16,z=tz+j*.651,d=j===0?.811:.336
    for(let i=0;i<ct;i++)box(tx+(i-ct*.5+.5)*.113,Y+h,z,.109,.059,d,ash);
    for(let s of [-1,1])box(tx+s*.717,Y+h/2,z,.118,h,d*.77,ash);
    box(tx,Y+h-.12,z,1.47,.083,.081,ash);
    block(tx-ct*.0565,z-d/2,tx+ct*.0565,z+d/2,Y,Y+h+.03)
  }
  if(!config.open){
  // Covered round bin and nesting metal tables to the left of the bench
  cyl(A+.635,Y+.43,Z-.879,.367,.354,.856,0x222834,32)
  cyl(A+.635,Y+.859,Z-.879,.38,.381,.059,0x34393e,32)
  block(A+.26,Z-1.26,A+1.01,Z-.49,Y,Y+.89)
  for(let [x,z,h,col] of [[A+.35,doorZ-.06,.492,0xd9b55c],[A+.43,doorZ-.39,.397,0x4f9185]]){
    cyl(x,Y+h,z,.226,.226,.029,col,24);
    for(let i=0;i<3;i++)cyl(x+Math.cos(i*2.09)*.17,Y+h/2,z+Math.sin(i*2.09)*.17,.012,.012,h,slate,6)
    block(x-.212,z-.212,x+.212,z+.212,Y,Y+h)
  }
  }
  if(!config.open&&!config.cable){
  let blanket=finish(texture(192,256,(c,w,h)=>{
    c.fillStyle='#e1dece';c.fillRect(0,0,w,h);
    for(let j=0;j<7;j++){
      c.strokeStyle=j===3?'#c48378':j===2||j===4?'#c4cac3':'#91a6ad';
      for(let i=0;i<=6;i++)for(let r of [7,13,16,20]){
        let x=i*32,y=32*j+32;
        c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y+r);c.lineTo(x+r,y);c.lineTo(x,y-r);c.closePath();c.stroke()
      }
    }
  }));
  box(A-.081,Y+.656,doorZ,.036,.93,1.22,blanket)
  box(A,Y+1.069,doorZ,.218,.041,1.22,blanket)
  box(A+.092,Y+.594,doorZ,.037,.914,1.22,blanket)
  for(let i=0;i<39;i++)box(A-.086,Y+.158,doorZ-.573+i*.03,.012,.087,.012,white)
  }
  // The sectional wraps the house and outside rail above the garage.
  function softBox(x,y,z,w,h,d,r,m,angle=0,lean=0){
    const g=new T.BoxGeometry(w,h,d,7,6,6),p=g.attributes.position;
    let v=new T.Vector3(),u=new T.Vector3()
    const hi=new T.Vector3(w/2-r,h/2-r,d/2-r),lo=hi.clone().negate()
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);u.copy(v).clamp(lo,hi)
      v.sub(u).normalize().multiplyScalar(r).add(u)
      p.setXYZ(i,v.x,v.y,v.z)
    }
    g.computeVertexNormals();const o=mesh(g,m,x,y,z,angle);o.rotateX(lean)
  }
  const linen=0xe5dfcd,loden=0x5c6f61,teak=finish(grain,0xb49879)
  function sofa(a,b,count){
    const {h,pt,part,angle}=line(a,b)
    for(let z of [.045,.665])part(h/2,Y+.246,z,h,.105,.061,teak)
    for(let i=0;i<=count;i++){
      const x=.034+i*(h-.068)/count
      for(let z of [.045,.671])part(x,Y+.154,z,.072,.308,.076,teak)
      part(x,Y+.487,.057,.058,.669,.067,teak)
      part(x,Y+.275,.363,.059,.069,.656,teak)
    }
    for(let k=0;k<5;k++)part(h/2,Y+.338+.11*k,.051,h,.065,.064,teak)
    for(let i=0;i<count;i++){
      const x=h*(i+.5)/count
      softBox(...pt(x,Y+.379,.405),h/count-.018,.144,.644,.049,linen,angle)
      softBox(...pt(x,Y+.611,.187),h/count-.018,.438,.189,.067,linen,angle,-.15)
    }
    barrier(pt(0,0,.356).filter((_,i)=>i!==1),pt(h,0,.356).filter((_,i)=>i!==1),Y,Y+.838,.36)
  }
  sofa([E-2.275,B+.133],[E-.145,B+.133],3)
  sofa([E-.143,B+.887],[E-.143,J-.18],2)
  for(let [x,z,r] of [[E-1.745,B+.52,.14],[E-.592,B+.474,-.52],[E-.554,J-.677,-1.32]])
    softBox(x,Y+.637,z,.399,.409,.151,.07,loden,r,-.32)
  for(let t of [.298,.53])box(E-2.262,Y+t,B+.508,.06,.06,.745,teak)
  box(E-2.26,Y+.264,B+.837,.067,.537,.067,teak)
  const [bx,bz]=bowl
  cyl(bx,Y+.18,bz,.509,.438,.346,0x958d7d,48)
  cyl(bx,Y+.371,bz,.565,.557,.081,0xc9beab,56)
  cyl(bx,Y+.416,bz,.26,.262,.018,0x433d34,40)
  const ring=mesh(new T.TorusGeometry(.265,.013,7,48),0xe1e0d1,bx,Y+.425,bz);ring.rotation.x=Math.PI/2
  for(let i=0;i<60;i++){
    const t=i*2.39996,r=.231*Math.sqrt(i/60)
    const pebble=mesh(new T.DodecahedronGeometry(.032+rand()*.014),[0x534f47,0x655447,0x48413d][i%3],bx+r*Math.sin(t),Y+.431+rand()*.009,bz+r*Math.cos(t))
    pebble.scale.y=.72;pebble.rotation.y=t
  }
  for(let i=-5;i<=5;i++){
    const width=Math.sqrt(.558**2-(i*.098)**2)
    block(bx-width,bz+i*.098-.05,bx+width,bz+i*.098+.05,Y,Y+.456)
  }
}
