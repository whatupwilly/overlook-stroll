// The four walkers face -Z. Root placement, facing and vertical motion belong to the world.
// All ornaments, straps, hair and embroidery are baked into the appropriate moving limb.
export function makeWalker(THREE,index=0) {
  const T=THREE, PI=Math.PI, tau=PI*2;
  const id=Number.isInteger(index)&&index>=0&&index<4?index:0;
  const child=id<2;
  const root=new T.Group();
  root.name=['Explorer 7','Explorer 9','Explorer in violet','Explorer in orange'][id];
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
  const [skin,blush,hair,hair2,jacket,light,trim,welt,chinos,shade,edge,strap,pack,accent]=[
    [0xf3ba87,0xee876a,0x21191c,0x413037,0x0ca7a1,0x56dfce,0x047577,0x124950,0x2c395e,0x1e244b,0x53628c,0xee9335,0xffc54e,0xffe486],
    [0xeeb081,0xe7866c,0x281924,0x493039,0xe95572,0xff8f95,0xad355e,0x713155,0x343a60,0x302a54,0x726ca5,0x7064c3,0xac8af7,0xf9c47a],
    [0xe6a876,0xd68066,0x20171a,0x422b2b,0x7654b4,0xb699ee,0x453270,0x392451,0x282335,0x171928,0x514662,0x35326d,0x59488e,0xe9ad55],
    [0xb97855,0xac6452,0x211c1b,0x302523,0xc45932,0xd57141,0x913d26,0x733021,0x303c48,0x25303b,0x43505c,0x233344,0x3e5366,0xd48a43]
  ][id];
  const white=0xfff3dd,sole=child?0xf3d9b4:0xc7b9a5,leather=id===3?0x55463d:trim;
  const parts=[];
  function joint(parent, x=0, y=0, z=0) {
    const part = new T.Group();
    part.position.set(x,y,z);
    part.data={pos:[],norm:[],col:[],idx:[]};
    parent.add(part); parts.push(part);
    return part;
  }
  function add(part,geometry,color) {
    const {pos,norm,col,idx}=part.data;
    const {position,normal}=geometry.attributes;
    const start=pos.length / 3, c=new T.Color(color);
    pos.push(...position.array); norm.push(...normal.array);
    for(let i=0; i<position.count; i++) col.push(c.r,c.g,c.b);
    for(const i of geometry.index.array) idx.push(start+i);
    geometry.dispose();
  }
  function oval(part,col,x,y,z,rx,ry,rz,tilt=0,n=10) {
    add(part, new T.SphereGeometry(1,n,Math.max(5,n/2|0))
      .scale(rx,ry,rz).rotateZ(tilt).translate(x,y,z),col);
  }
  function seam(part,col,r,points) {
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    add(part,new T.TubeGeometry(path,points.length*2,r,5,false),col);
  }
  // A stack of elliptical profiles, ordered from bottom to top.
  // Row = [height, half width, half depth, offset z, offset x].
  function form(part,col,rows,exp=.9,n=16) {
    const p=[], f=[], pow=x=>Math.sign(x)*Math.pow(Math.abs(x),exp);
    for(const [y,w,d,z=0,x=0] of rows) {
      const k=p.length/3;
      for(let i=0;i<n;i++) {
        const t=i*tau/n, a=k+i, b=k+(i+1)%n;
        p.push(x+w*pow(Math.sin(t)),y,z+d*pow(Math.cos(t)));
        if(k) f.push(a-n,b-n,a,b-n,b,a);
      }
    }
    const last=p.length/3-n;
    for(let i=1;i<n-1;i++) f.push(0,i+1,i,last,last+i,last+i+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(f); g.computeVertexNormals(); add(part,g,col);
  }
  const body=joint(root), hips=joint(body), chest=joint(body,0,.077), head=joint(chest,0,.545,-.019);
  form(hips,chinos,[[-.084,.11,.072,.012],[-.064,.17,.103,.012],[-.004,.191,.128,.012],[.098,.162,.11]],.78);
  // Windbreaker with a ribbed waistband, storm flap, collar, zipper and welt pockets.
  form(chest,trim,[[-.071,.181,.126,.007],[-.065,.193,.135,.007],[-.029,.194,.136,.005]],.81);
  form(chest,jacket,[[-.04,.19,.133,.006],[-.024,.208,.148,.007],[.009,.209,.148,.007],
    [.033,.205,.141,.006],[.091,.192,.137,.001],[.169,.189,.135,-.002],
    [.269,.205,.14,-.006],[.339,.221,.147,-.006],[.409,.222,.122],
    [.45,.208,.10],[.482,.144,.081],[.5,.077,.068]],.85,24);
  form(chest,light,[[.363,.232,.144,-.003],[.37,.232,.143,-.003],[.425,.233,.128],
    [.451,.223,.111],[.486,.155,.092],[.502,.083,.078]],.85,24);
  seam(chest,trim,.0035,[[-.218,.362,.054],[-.155,.361,.116],[0,.36,.141],[.155,.361,.116],[.218,.362,.054]]);
  form(chest,skin,[[.462,.067,.069],[.549,.056,.064,-.019],[.598,.061,.064,-.018]]);
  form(chest,trim,[[.461,.119,.103],[.497,.111,.101],[.545,.099,.091,-.007],[.547,.076,.07,-.005]]);
  form(chest,jacket,[[.47,.124,.107],[.486,.123,.109],[.531,.107,.102,-.006],[.538,.099,.092,-.006]]);
  seam(chest,welt,.005,[[0,-.069,-.13],[0,0,-.142],[0,.15,-.139],[0,.33,-.153],[0,.365,-.15],[0,.424,-.131],[0,.453,-.112],[0,.533,-.108]]);
  oval(chest,sole,0,.462,-.123,.008,.018,.005);
  for(const s of [-1,1]) {
    const pocket=[[s*.15,.026,-.105],[s*.127,.094,-.111],[s*.094,.18,-.126]];
    seam(chest,trim,.01,pocket);
    seam(chest,welt,.0037,pocket.map(([x,y,z])=>[x,y,z-.007]));
  }
  // Piped shoulder straps, zippered top and a little enamel patch that reads from a distance.
  if(id!==3){
    const p=chest
    for(const s of [-1,1]){
      seam(p,strap,.021,[[s*.176,.062,.104],[s*.186,.14,-.038],[s*.144,.274,-.114],
        [s*.125,.415,-.118],[s*.142,.477,-.05],[s*.142,.474,.058],[s*.109,.38,.161]])
      seam(p,accent,.009,[[s*.103,.4,-.13],[s*.127,.395,-.133],[s*.144,.389,-.124]])
    }
    seam(p,strap,.014,[[-.052,.396,.173],[-.046,.46,.171],[0,.466,.17],[.046,.46,.171],[.052,.396,.173]])
    form(p,strap,[[.01,.126,.054,.187],[.025,.167,.083,.188],[.069,.174,.089,.188],
      [.284,.164,.085,.189],[.368,.149,.077,.183],[.4,.117,.058,.179],[.411,.08,.037,.178]],.54)
    form(p,pack,[[.042,.162,.062,.214],[.085,.171,.07,.218],[.279,.168,.071,.211],
      [.351,.152,.067,.208],[.388,.118,.052,.198],[.401,.082,.042,.196]],.54)
    seam(p,strap,.005,[[-.17,.142,.219],[-.163,.31,.213],[-.121,.38,.226],[0,.393,.229],[.125,.38,.226],[.165,.311,.213],[.17,.142,.219]])
    form(p,id===0?strap:trim,[[.035,.095,.024,.281],[.049,.131,.044,.278],[.141,.134,.035,.278],[.161,.115,.026,.278]],.45)
    seam(p,accent,.005,[[-.121,.129,.305],[0,.129,.314],[.121,.129,.305]])
    oval(p,white,-.08,.115,.317,.011,.02,.005,-.23)
    if(id===0){
      // Duckling face with a raised orange beak.
      for(const s of [-1,1]){
        oval(p,hair,s*.052,.267,.285,.014,.018,.011)
        oval(p,white,s*.052-.004,.273,.294,.0045,.005,.003)
        oval(p,0xff8763,s*.085,.226,.282,.021,.012,.007)
      }
      oval(p,0xf66828,0,.226,.299,.055,.024,.023,0,16)
      seam(p,0xbb4c2a,.0032,[[-.042,.226,.31],[0,.219,.321],[.042,.226,.31]])
    }else if(id===1){
      // Embroidered white daisy.
      for(let i=0;i<8;i++){
        const a=i/8*tau
        oval(p,white,Math.sin(a)*.051,.25+Math.cos(a)*.051,.283,.018,.03,.01,-a)
      }
      oval(p,accent,0,.25,.295,.036,.036,.013,0,14)
    }else{
      oval(p,strap,0,.254,.282,.076,.076,.009,0,20)
      oval(p,accent,-.024,.279,.291,.019,.019,.006)
      seam(p,white,.0064,[[-.06,.23,.292],[-.031,.251,.292],[.012,.212,.292]])
      seam(p,white,.0064,[[-.011,.232,.292],[.018,.275,.292],[.058,.228,.292]])
    }
  }
  // A softly tapered jaw, round cheeks and a full swept hairline. Local eye level is .092 m.
  const headWidth=[1.58,1.46,1.17,1.08][id],headHeight=[1.37,1.29,1.10,1.04][id]
  head.scale.set(headWidth,headHeight,headHeight*1.035)
  head.position.y=.545+(child?.011:0)
  form(head,skin,[[-.013,.028,.033,-.052],[0,.054,.063,-.039],[.032,.076,.084,-.019],
    [.057,.084,.095,-.011],[.092,.085,.101,-.006],[.125,.085,.098,-.002],[.175,.078,.092],[.21,.052,.058]],.81,24)
  form(head,hair,[[.012,.047,.016,.07],[.037,.071,.038,.060],[.08,.087,.067,.049],
    [.115,.092,.081,.037],[.15,.093,.103,.014],[.172,.092,.111,.002],[.195,.089,.104,.002],
    [.218,.075,.091,.003],[.236,.052,.068,-.002],[.245,.026,.037,-.002]],.98,24)
  for(const s of [-1,1]){
    oval(head,skin,.082*s,.079,.001,.017,.028,.019,-.12*s)
    oval(head,blush,.095*s,.079,-.004,.005,.016,.01)
    oval(head,hair,.083*s,.114,-.036,.011,.043,.026,-.18*s)
    // Dark irises, distinct catchlights and individually arced brows.
    const x=.036*s,ey=.092,r=child?.011:.009
    oval(head,0x2b1c24,x,ey,-.103,r,r*1.21,.006,0,14)
    oval(head,0x1b1318,x,ey+.002,-.107,r*.73,r*.87,.003)
    oval(head,0xfff9df,x-.0025,ey+.005,-.110,.0033,.0034,.0016)
    seam(head,hair2,.003,[[s*.019,.118,-.103],[s*.037,.124,-.099],[s*.054,.12,-.093]])
    if(id!==3){
      seam(head,hair,.0021,[[x-.008*s,ey+.006,-.108],[x+.005*s,ey+.01,-.106],[x+.015*s,ey+.008,-.101]])
      oval(head,blush,.054*s,.066,-.092,.011,.0048,.0028,0,12)
    }
  }
  oval(head,skin,0,.07,-.105,.008,.012,.008,0,12)
  seam(head,id===3?0x743e31:0xa54845,.0024,[[-.019,.046,-.103],[0,.039,-.106],[.019,.046,-.103]])
  if(id===3){
    for(let i=0;i<6;i++){
      const a=(i-2.5)/2.5;
      oval(head,i%3===0?hair2:hair,.061*a,.201-.018*a*a,-.049,.031,.039,.066,.42)
    }
  }else{
    // Overlapping fringe sections, swept to either side of the part.
    const part=id===0?0:id===1?-.032:.027
    for(const s of [-1,1]){
      const span=.082-s*part
      for(let i=0;i<5;i++){
        const t=i/4
        oval(head,i===2?hair2:hair,part+s*span*(t*.82+.105),.192-.037*t*t,-.091+.046*t*t,.024,.047,.029,.53*s,12)
      }
      seam(head,hair,.009,[[.068*s,.164,-.067],[.082*s,.107,-.043],[.078*s,.061,-.049]])
      seam(head,hair2,.0025,[[.013*s,.242,.012],[.052*s,.21,.083],[.082*s,.139,.078],[.075*s,.09,.073]])
    }
  }
  // Tie the hair near the scalp, with flexible tails on the young walkers.
  const tails=[]
  if(id===0){
    for(const s of [-1,1]){
      oval(head,hair,s*.081,.14,.06,.034,.036,.041,-s*.42,14)
      oval(head,accent,s*.101,.134,.076,.025,.03,.026,-s*.42,12)
      oval(head,pack,s*.112,.155,.085,.018,.017,.017)
      const tail=joint(head,.107*s,.135,.08)
      tails.push({tail,s})
      form(tail,hair,[[-.148,.014,.014,.023,s*.041],[-.133,.032,.032,.027,s*.031],
        [-.087,.042,.044,.032,s*.029],[-.028,.039,.041,.019,s*.025],[.001,.022,.022,.002,s*.014],
        [.009,.013,.012,.002,s*.012]],.96)
      seam(tail,hair2,.0031,[[s*.028,-.015,.046],[s*.047,-.068,.071],[s*.043,-.124,.06]])
      // Crocus-yellow ribbons.
      for(const k of [-1,1])oval(head,pack,s*.106+k*.016,.135+k*.012,.108,.015,.022,.009,-.5,12)
      oval(head,accent,s*.107,.135,.117,.011,.012,.009)
    }
  }else if(id===1){
    oval(head,hair,0,.181,.095,.053,.044,.043,0,16)
    for(let i=0;i<9;i++)oval(head,i%2?light:accent,.039*Math.cos(i*tau/9),.185+.038*Math.sin(i*tau/9),.121,.017,.017,.016)
    const tail=joint(head,0,.186,.124)
    tails.push({tail,s:0})
    form(tail,hair,[[-.234,.014,.014,.074,-.018],[-.219,.035,.029,.056,-.007],
      [-.175,.047,.034,.057],[-.133,.052,.043,.056],[-.078,.055,.047,.052],
      [-.025,.051,.041,.034],[.009,.043,.028,.012],[.019,.015,.011,.016]],.98,18)
    for(const s of [-1,1])seam(tail,hair2,.0036,[[s*.018,.005,.035],[s*.038,-.055,.08],[s*.029,-.156,.09],[-.01,-.219,.084]])
    for(let i=0;i<2;i++)seam(head,i?accent:pack,.004,[[.053,.17+i*.016,-.089],[.075,.154+i*.016,-.074]])
  }else if(id===2){
    oval(head,trim,0,.212,.082,.058,.034,.05,0,16)
    oval(head,hair,0,.243,.09,.069,.062,.069,0,18)
    seam(head,hair2,.004,[[.028,.295,.064],[-.048,.282,.104],[-.059,.238,.119],[-.031,.195,.112]])
    seam(head,hair2,.004,[[.056,.253,.103],[.027,.23,.151],[-.035,.226,.147]])
    seam(head,accent,.006,[[-.051,.209,.096],[0,.202,.136],[.052,.208,.099]])
  }
  const upper=.438, lower=.43, ankle=.094;
  const sides=[-1,1].map(s=>{
    const arm=joint(chest,s*.219,.411,.004), fore=joint(arm,0,-.297), hand=joint(fore,0,-.267);
    // Relaxed sleeves and double cuffs.
    form(arm,jacket,[[-.339,.039,.046],[-.313,.065,.073],[-.281,.07,.08],
      [-.23,.067,.078],[-.137,.076,.088],[-.049,.081,.094],[.004,.076,.088],[.038,.063,.071],[.055,.038,.053,0,-s*.019]]);
    seam(arm,trim,.0027,[[s*.059,.036,.008],[s*.079,-.038,.023],[s*.072,-.134,.026],[s*.065,-.26,.018]]);
    form(fore,jacket,[[-.241,.049,.052],[-.226,.061,.061],[-.196,.062,.065],[-.154,.063,.07],
      [-.116,.065,.075],[-.072,.072,.079],[-.045,.068,.077],[.008,.064,.072],[.034,.049,.058]]);
    form(fore,trim,[[-.264,.045,.048],[-.256,.049,.052],[-.226,.054,.055]]);
    if(s===1) {
      form(hand,shade,[[-.018,.046,.047],[.009,.046,.047]]);
      oval(hand,edge,.045,-.009,0,.006,.019,.019);
    }
    form(hand,skin,[[-.151,.012,.016,.019,-s*.014],[-.135,.025,.034,.019,-s*.009],
      [-.092,.031,.044,.008],[-.048,.029,.044],[-.019,.028,.034],[.028,.034,.038]],.89,12);
    oval(hand,skin,-s*.013,-.075,-.038,.016,.038,.018,-.21*s);
    const thigh=joint(body,s*.093,0), shin=joint(thigh,0,-upper), shoe=joint(shin,0,-lower);
    form(thigh,chinos,[[-.484,.04,.05],[-.452,.066,.071],[-.429,.07,.076],[-.394,.068,.079],
      [-.351,.073,.084],[-.21,.085,.104,.004],[-.108,.094,.117,.004],[-.035,.098,.12,.006],[.032,.085,.104]]);
    form(shin,chinos,[[-.37,.057,.063,.004],[-.353,.061,.067,.004],[-.317,.058,.064,.004],
      [-.251,.061,.067,.01],[-.139,.072,.083,.017],[-.094,.068,.079,.014],
      [-.062,.069,.075,.008],[-.022,.071,.076],[.016,.065,.069],[.046,.04,.05]]);
    form(shin,shade,[[-.387,.057,.063],[-.379,.061,.065],[-.357,.062,.067]]);
    form(shin,edge,[[-.42,.045,.048],[-.37,.046,.048]]);
    // Leather court sneaker, heel patch and laces.
    form(shoe,sole,[[-ankle,.052,.137,-.063],[-.09,.059,.142,-.063],[-.079,.06,.143,-.063]],.63);
    form(shoe,white,[[-.081,.059,.143,-.063],[-.063,.06,.143,-.063],[-.044,.06,.139,-.063],
      [-.025,.057,.118,-.047],[.007,.053,.079,-.008],[.022,.052,.066,.004]],.67);
    form(shoe,leather,[[-.04,.049,.042,.037],[.022,.047,.042,.031],[.026,.041,.04,.03]],.8);
    seam(shoe,white,.004,[[-.022,-.013,.078],[0,-.013,.079],[.022,-.013,.078]]);
    for(let i=0;i<3;i++) {
      const z=-.129+i*.024,y=-.011+.012*i;
      seam(shoe,sole,.004,[[-.034,y-.008,z],[0,y,z],[.034,y-.008,z]]);
    }
    if(id!==3){
      for(let j=0;j<2;j++){
        const h=-.093-j*.031
        seam(arm,j===0?accent:white,.007,[[s*.025,h,-.081],[s*.067,h,-.044],[s*.08,h,.001],[s*.067,h,.044],[s*.025,h,.081]])
      }
      seam(shoe,strap,.009,[[s*.057,-.025,.012],[s*.061,-.045,-.062],[s*.054,-.034,-.121]])
    }
    return {s,arm,fore,hand,thigh,shin,shoe};
  });
  for(const part of parts) {
    const g=new T.BufferGeometry(), {pos,norm,col,idx}=part.data;
    delete part.data;
    for(const [name,data] of [['position',pos],['normal',norm],['color',col]]) {
      g.setAttribute(name,new T.Float32BufferAttribute(data,3));
    }
    g.setIndex(idx);
    const mesh=new T.Mesh(g,material);
    mesh.castShadow=false;mesh.receiveShadow=true;
    part.add(mesh);
  }
  // Anatomical variation comes from changing the head and shoulder proportions and
  // from scaling the stride in metres. Feet stay at ground zero in the reference pose.
  const height=[1.23,1.36,1.66,1.82][id]
  const scalp=.959+.077+head.position.y+.245*headHeight
  const scale=height/scalp
  const eye=scale*(.959+.077+head.position.y+.092*headHeight)
  root.scale.set(scale*[.935,.93,.898,1][id],scale,scale*[.98,.965,.94,1][id])
  let cycle=0,time=0,v=0;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  function update(dt,speed=0,jump=0,sit=0) {
    const step=Math.min(Math.max(dt,0),.12)
    time+=step
    const air=smooth(jump),rest=(1-air)*smooth(sit),grounded=1-air-rest
    // Shorter legs use a quicker cadence at the same ground speed.
    const rate=Math.sqrt(1/scale)
    v+=(Math.min(3.7,Math.abs(speed)/(rate*scale))-v)*(1-Math.exp(-14*step))
    const motion=smooth(v/.82)*grounded,jog=smooth((v-1.61)/1.38)*grounded
    const hz=.74+.16*v+.24*jog,duty=.62-.06*motion-.14*jog;
    const stride=v/hz,range=stride*duty/2
    cycle=(cycle+step*hz*rate)%1;
    const phase=tau*cycle, swing=Math.sin(phase),shift=Math.cos(phase)
    const yaw=motion*swing*(.109+.024*jog),breath=Math.sin(time*2.1)*(1-motion)
    body.position.set(.03*motion*shift,.959+motion*((.027-.044*jog)*Math.cos(phase*2)-.041)-.032*jog-.038*rest,0)
    hips.rotation.y=-yaw
    chest.rotation.set(-.023-.051*motion-.113*jog+.055*air+.065*rest,yaw*.94,-.024*motion*shift+.007*breath,'YXZ')
    chest.position.y=.077+.003*breath
    head.rotation.set(.014+.034*motion+.093*jog+.011*motion*Math.cos(phase*2+.2)+air*.18-.089*rest,
      -yaw*.73+(.044+rest*.142)*Math.sin(time*.86),.019*motion*shift+.028*air)
    for(const {tail,s} of tails){
      tail.rotation.x=-.035+motion*(.102*Math.sin(phase*2-.53)-.137)-air*.37-.014*breath
      tail.rotation.z=s*(.073+.149*motion+.21*air)+motion*.119*Math.sin(phase-.62)+.027*Math.sin(time*1.15)
    }
    for(const {s,arm,fore,hand,thigh,shin,shoe} of sides){
      const u=(cycle+(s>0?0:.5)+duty/2)%1;
      const stance=u<duty,a=clamp(u/duty),b=clamp((u-duty)/(1-duty));
      const z=stance ? range*(2*a-1) : range*(1-2*smooth(b))+stride*(1-duty)*b*(1-b)*(1-2*b);
      const pitch=motion*(stance ? .17*(1-smooth(a/.18))-.4*smooth((a-.68)/.32)
        : -.4-(.28+.44*jog)*Math.sin(PI*b)+.57*smooth((b-.13)/.78));
      const pivot=pitch>0?.072:-.20;
      const lift=motion*(.04+.13*jog)*Math.sin(PI*b)**2;
      const footY=ankle*Math.cos(pitch)+pivot*Math.sin(pitch)+lift;
      const dz=z+(.052-.033*motion)*s+pivot*(1-Math.cos(pitch))-ankle*Math.sin(pitch);
      thigh.position.z=s*.093*Math.sin(yaw);
      const y=body.position.y-footY,offset=dz-thigh.position.z
      const d=Math.min(upper+lower-.0001,Math.hypot(y,offset))
      const bend=Math.acos((d*d-upper*upper-lower*lower)/(2*upper*lower))
      const angle=Math.atan2(-offset,y)+Math.atan2(lower*Math.sin(bend),upper+lower*Math.cos(bend))
      // Bend one knee higher on takeoff. On landing, ground IK takes over continuously.
      thigh.rotation.x=angle*grounded+air*(.592+.419*s)+rest*1.485
      shin.rotation.x=-bend*grounded-air*(1.186+.094*s)-rest*1.47
      shoe.rotation.set((pitch-angle+bend)*grounded-air*.213+rest*.09,-.085*s,0,'XYZ')
      const pump=s*motion*Math.sin(phase-.1)
      arm.rotation.set((-.114-.14*jog+pump*(.342+.151*jog))*grounded+rest*.256+air*.16,0,
        s*((.123+.035*motion)*grounded+air*(2.34+.113*s+.062*Math.sin(time*13))+.215*rest),'ZXY')
      fore.rotation.set((.249+.19*motion+.771*jog+.087*pump)*grounded+air*.28+rest*.84,0,
        s*(-.128*grounded+air*(.107+.17*Math.cos(time*14))-.48*rest))
      hand.rotation.set(-.15-.076*pump+air*.23,-s*.21,s*(-.07+.256*air*Math.sin(time*14)))
    }
  }
  update(0,0)
  return {root,eye,height,update}
}
