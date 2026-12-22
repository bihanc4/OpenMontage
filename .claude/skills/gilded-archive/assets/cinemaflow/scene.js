import * as T from './three.module.js'
const W=Number(new URLSearchParams(location.search).get('w'))||540,H=W*16/9
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(44,9/16,.03,60)
r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
scene.background=new T.Color(0x513044);scene.fog=new T.FogExp2(0x552c47,.048)
let seed=317
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
let pat=canvas(12),p=pat.getContext('2d')
for(let i=0;i<144;i++){let g=rand()*46+208;p.fillStyle='rgb('+[g,g,g]+')';p.fillRect(i%12,i/12|0,1,1)}
const tex=new T.CanvasTexture(pat);tex.magFilter=tex.minFilter=T.NearestFilter
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
const polished=new RoundedBoxGeometry(1,1,1,1,.028)
let fine=false
let mats={},cube=new T.BoxGeometry()
function mat(c){return mats[c]??=new T.MeshPhongMaterial({color:c,map:tex,shininess:16,specular:0x0a0909})}
function add(parent,o,x,y,z){parent.add(o);o.position.set(x,y,z);return o}
function group(parent,x=0,y=0,z=0){return add(parent,new T.Group(),x,y,z)}
function box(a,x,y,z,w,h,d,c){
 let o=add(a,new T.Mesh(fine?polished:cube,c.isMaterial?c:mat(c)),x,y,z)
 o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;return o
}
const lit=color=>new T.MeshBasicMaterial({color}),gold=new T.MeshPhongMaterial({color:0xffba2c,specular:0xffec9c,shininess:22,map:tex}),edge=0xffdc66,dark=0x260f16,skin=0xf69b61,hair=0x602519,robe=0x126e81,ruby=0xd31735
let halo=canvas(128),ctx=halo.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
;[1,.43,.16,.045,0].forEach((a,i)=>grad.addColorStop(i/4,'rgba(255,255,255,'+a+')'));ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const glowTex=new T.CanvasTexture(halo)
function glow(a,x,y,z,size,c){let o=add(a,new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.setScalar(size);return o}
scene.add(new T.HemisphereLight(0xd7dcff,0xffc0a0,.74))
function sun(x,y,z,c,k){let l=add(scene,new T.DirectionalLight(c,k),x,y,z);return l}
let key=sun(-6,4,4,0xffdeb2,2.05);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.012;key.shadow.bias=-.0002
sun(3,3,-4,0xffb24a,6.8);sun(4,1,3,0x91cfff,.84)
const flash=add(scene,new T.PointLight(0xffbc38,0,5),.12,1.54,2.14)
const hall=group(scene)
const skyStrip=canvas(256,128),sc=skyStrip.getContext('2d'),lightBand=sc.createLinearGradient(0,0,0,128)
;['#482009','#ffbc31','#fffbbe','#7b3608','#ffe790','#501e06','#ffde68'].forEach((c,i)=>lightBand.addColorStop(i/6,c))
sc.fillStyle=lightBand;sc.fillRect(0,0,256,128)
for(let j=0;j<12;j++){sc.fillStyle=j%2?'#fff4a2':'#6e3408';sc.fillRect(19*j,42,9,52)}
gold.envMap=new T.CanvasTexture(skyStrip);gold.envMap.mapping=T.EquirectangularReflectionMapping;gold.envMap.colorSpace=T.SRGBColorSpace
gold.combine=T.MixOperation;gold.reflectivity=.26
const rt=new T.WebGLRenderTarget(W,H,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture(W,H)})
const post=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const alt=rt.clone()
const uniforms={second:{value:alt.texture},blend:{value:0},move:{value:new T.Vector4()},src:{value:rt.texture},dep:{value:rt.depthTexture},focus:{value:4}}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 q;uniform sampler2D src,dep;uniform float focus;uniform vec4 move;uniform float blend;uniform sampler2D second;
void main(){
 float z=1.8/(60.-texture2D(dep,q).r*59.97);
 float rad=min(.022,.035*abs(1.-focus/z));
 vec3 col=texture2D(src,q).rgb, bloom=vec3(0.);
 vec2 a=vec2(1.,0.);
 float occ=0.;
 vec2 slope=vec2(dFdx(z),dFdy(z))*vec2(textureSize(dep,0));
 for(int i=1;i<=24;i++){
 a=mat2(-.7374,.6755,-.6755,-.7374)*a;
 vec2 off=a*vec2(1.,.5625)*sqrt(float(i)/24.);
 vec2 delta=off*min(.047,.19/z)*sqrt(float(i)/24.);
 float nearZ=1.8/(60.-texture2D(dep,q+delta).r*59.97);
 float gap=z-nearZ+clamp(dot(slope,delta),-.08,.08)*(1.-smoothstep(2.,15.,length(slope)));
 occ+=smoothstep(.002,.033,gap)*(1.-smoothstep(.06,.33,gap));
 col+=texture2D(src,q+off*rad).rgb;
 bloom+=max(vec3(0.),texture2D(src,q+off*.044).rgb-.71);
 }
 col=col/25.*exp(-occ*.088)+bloom*.019;
 if(length(move.xyz)>.001){
 vec3 rush=vec3(0.);
 vec2 travel=move.xy*vec2(.63,.51)+move.z*(q-.5)*1.51;
 for(int j=0;j<32;j++){
 float s=(float(j)-15.5)/31.;
  vec3 c=texture2D(src,q+travel*s).rgb;
 if(blend>0.)c=mix(c,texture2D(second,q+travel*s).rgb,blend);
 rush+=c;
 }
 col=mix(col,rush/32.,smoothstep(.0,.16,length(move.xyz)));
 col=mix(col,vec3(1.,.83,.53),smoothstep(.52,.99,move.w)*.42);
 }
 col*=vec3(1.08,1.02,1.);
 col=pow(max(vec3(.0),col),vec3(1.14,1.13,1.085));
 col=col*(2.1*col+.19)/(col*(2.03*col+.68)+.115);
 col+=vec3(.002,.003,.006);
 col*=1.05-1.44*dot(q-.5,q-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
}` })))
let sin=Math.sin, S=T.MathUtils.smoothstep
import {OBB} from './OBB.js'
const B=box,G=group,V=(...x)=>new T.Vector3(...x),white=0xfff4da,teal=0x11797d,navy=0x132746,coral=0xed6758,ice=lit(0xa3faff),ember=lit(0xffe088),sides=[-1,1]
Object.assign(key.shadow.camera,{left:-7,right:7,bottom:-4,top:10});key.shadow.camera.updateProjectionMatrix()
key.position.multiplyScalar(2)
const rim=scene.children.filter(o=>o.isDirectionalLight)[1]
function batch(g){
 g.updateWorldMatrix(true,true)
 let buckets=new Map(),inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{if(o.isMesh){if(!buckets.has(o.material))buckets.set(o.material,[]);buckets.get(o.material).push(inv.clone().multiply(o.matrixWorld))}})
 g.clear()
 for(let [mat,arr] of buckets){let m=new T.InstancedMesh(cube,mat,arr.length);arr.forEach((a,i)=>m.setMatrixAt(i,a));m.castShadow=m.receiveShadow=true;g.add(m)}
}
const sea=G(scene),castle=G(hall),fires=[],throne=G(hall,-1.6,0,-1.23)
for(let i=-10;i<=10;i++)for(let j=-9;j<=12;j++)B(castle,i*1.35,-.12,j*1.35,1.343,.24,1.343,Math.abs(i)==3?gold:[0xa28b78,0xcbb69f,0xbda995][rand()*3|0])
for(let s of sides)for(let i=-3;i<5;i++){
 let x=(i<1?8.4:7.2)*s,z=3.6*i
 B(castle,x,6,z,1.23,12,1.23,0xb8ac9e)
 for(let j=-3;j<=3;j++)B(castle,x-.62*s,6,z+j*.16,.11,11,.085,white)
 for(let [y,w,h,c] of [[.25,2,.5,0x746a62],[.68,1.76,.36,0xbca594],[.95,1.51,.2,gold],[5.8,1.33,.19,gold],[10,1.6,.35,gold],[10.4,2,.45,white]])B(castle,x,y,z,w,h,w,c)
 B(castle,x,11,z,2.1,1,3.6,0x796658)
 B(castle,x*.78,1,z,.65,2,.65,0x3c3437)
 B(castle,x*.78,2,z,.94,.25,.94,gold)
 let f=G(hall,x*.78,2.13,z);fires.push(f)
 for(let k=0;k<5;k++)B(f,(rand()-.5)*.44,.21,rand()*.4-.2,.27,.3+rand()*.6,.27,k%2?ember:lit(0xff922d))
 glow(f,0,.36,.34,3,0xff7d17)
}
for(let s of sides){
 for(let j=0;j<4;j++)B(castle,s*(3.1+j*.53),6,-8, .5,14,.9,j%2?0xa49388:white)
 B(castle,s*2.79,6,-7.25,1.6,9,.18,navy)
 for(let x of [-.72,.72])B(castle,s*2.79+x,6,-7.11,.07,9,.09,gold)
 for(let i=0;i<2;i++)B(castle,s*2.79,4.2,-7.08+i*.06,.9-.31*i,.9-.31*i,.07,i?navy:gold).rotation.z=.785
}
B(castle,0,6,-9,5.8,14,1,0x493f43)
for(let j=0;j<4;j++)B(throne,0,j*.22,-.4,4-j*.31,.44,2.2-j*.22,j%2?gold:white)
B(throne,0,2.75,-.45,2.65,4.7,.5,gold);B(throne,0,2.8,-.15,2.25,4.2,.18,navy)
for(let s of sides)for(let j=0;j<5;j++)B(throne,s*(1.23-j*.3),5.04+j*.22,-.33,.36,.53,.54,gold)
for(let s of sides){
 for(let j=0;j<7;j++){
 let x=s*(2.83+j*.68)
 B(castle,x,5,-6.19,.44,10,.64,j%2?0x4d4750:0x72666a)
 for(let y of [.46,3.13,8.2])B(castle,x,y,-6.19,.53,.16,.76,gold)
 }
 for(let j=0;j<4;j++){
 let x=s*(3.26+j*.84)
 B(castle,x,.59,-3,.68,1.18,.68,0x61515b)
 B(castle,x,1.2,-3,.81,.17,.82,gold)
 let f=G(hall,x,1.31,-3);fires.push(f)
 for(let k=0;k<6;k++)B(f,.17*sin(k),.18,.18*Math.cos(k),.21,.32+rand()*.5,.22,k%2?ember:lit(0xff8218))
 glow(f,0,.24,.29,2.66,0xff8822)
 }
 for(let j=0;j<7;j++)B(throne,s*(1.23-j*.137),3,-.03,.04,4,.08,j%2?0x344169:gold)
 B(throne,s*1.29,3,-.16,.21,4.86,.39,gold)
 for(let j=0;j<4;j++)B(throne,s*1.32,1.24+j*.12,.14,.39,.12,.86,j%2?gold:navy)
}
for(let j=0;j<3;j++)B(throne,0,4.31,.063+j*.052,1.16-.35*j,1.16-.35*j,.085,j%2?navy:gold).rotation.z=.785
batch(castle)
for(let i=0;i<11;i++)B(sea,0,i*.38-2,-6,19-i*1.45,.4,12-i*.91,i%2?0x116071:0x134358)
for(let s of sides)for(let i=0;i<6;i++){
 let x=s*(3+i*.73)
 B(sea,x,1,-i*1.36,1,5,1,0x155164)
 B(sea,x,3.42,-i*1.36,.84,.35,1.1,ice)
 for(let k=0;k<6;k++)B(sea,x+rand(),k*.33,1-i,.13,.47,.12,teal).rotation.z=sin(k)*.4
}
for(let j=-3;j<=3;j++){B(sea,j*.6,2.5,-6,.37,2,.42,teal);B(sea,j*.6,3.41,-6,.43,.28,.45,ice)}
batch(sea)
const dust=Array.from({length:320},()=>[B(scene,rand()*14-7,0,rand()*12-6,.015,.015,.015,ember),rand()*11])
function bolt(g,x,y,z,scale){
 let a=G(g,x,y,z);a.scale.setScalar(scale)
 for(let i=-4;i<=4;i++)B(a,i%2*.035,i*.23,0,.058,.3,.066,ice).rotation.z=i%2?.51:-.51
 glow(a,0,0,0,1.72,0x54adff);return a
}
fine=true

const cast=[]
function god(id,cloth,hc,iris){
 let z=id==0,h=id==1,p=id==2,a=id==3,w=id==4,m=z||p
 const root=G(scene),body=G(root,0,1.22),face=G(body,0,1.64,.185),eyes=[],arms=[],legs=[],outfit=G(body),hairback=G(face),tone=m?0xde915d:0xffb689
 B(outfit,0,.43,0,.95,1.02,.59,cloth);B(outfit,0,0,0,1,.15,.66,gold)
 for(let i=-4;i<=4;i++){
 let l=a||p?.45:.98
 B(outfit,i*.116,-l*.5,0,.125,l,.7+Math.abs(i%2)*.06,cloth)
 B(outfit,i*.116,-l+.056,.012,.127,.063,.79,gold)
 if(h||w)B(outfit,i*.116,-l+.21,.41,.089,.13,.04,w?coral:teal).rotation.z=.78
 B(outfit,i*.102,.53+i*.081,.309,.123,.14,.054,z?gold:w?white:p?0x309fa3:a?white:0xb565be)
 }
 B(outfit,0,0,.37,.215,.215,.1,w?coral:p?white:gold).rotation.z=.785
 const cape=G(body,0,.85,-.34)
 for(let i=-5;i<=5;i++){B(cape,i*.11,-.91,0,.115,1.82,.08,h?0x49206e:z?white:cloth);B(cape,i*.11,-1.8,0,.116,.075,.095,gold)}
 B(body,0,1.03,0,.45,.42,.44,tone)
 B(face,0,0,0,1.22,1.08,1.02,tone)
 B(hairback,0,.463,-.03,1.33,.33,1.128,hc);B(hairback,0,.02,-.44,1.34,1.21,.48,hc)
  if(w||h)for(let s of sides)for(let j=0;j<5;j++){
 B(hairback,s*(.595-.055*j),.197+j*.071,.539,.172,.189,.15,w?0x27b5c2:0x562e22)
 if(w)B(hairback,s*(.59+.029*sin(j)),.12-j*.161,.453,.115,.212,.132,j%2?0x35bfc9:0x158da8)}
 if(h)B(hairback,0,.34,-.83,.89,.84,.55,hc)
 for(let s of sides){
 let leg=G(root,s*.268,1.18,0);legs.push(leg)
 let thigh=G(leg),calf=G(leg),shoe=G(leg)
 B(thigh,0,-.26,0,.372,.55,.398,tone)
 B(calf,0,-.24,0,.374,.52,.39,tone)
 B(calf,0,-.251,0,.408,.38,.44,a?0x85858c:cloth)
 B(calf,0,-.079,0,.42,.066,.459,gold)
 B(shoe,0,-.09,.085,.423,.22,.63,p?teal:0x61351e)
 B(shoe,0,.03,.085,.43,.057,.64,gold)
 leg.userData={thigh,calf,shoe}
 for(let j=0;j<4;j++)B(hairback,s*(.6-j*.094),.275+j*.068,.46,.175,.22,.22,hc)
 for(let j=0;j<4;j++)B(hairback,s*(.624+.023*sin(j)),.04-j*.066,.26-j*.2,.152,w?1.24+j*.26:.58+j*.124,.26,hc)
 if(h||w)B(face,s*.653,-.29,.32,.13,.21,.15,w?coral:gold)
 let e=G(face,s*.283,.003,.526)
 B(e,0,0,0,.31,.153,.032,0xfffcf1)
 let pupil=G(e,0,0,.02)
 B(pupil,0,0,0,.135,.155,.024,iris);B(pupil,0,.013,.019,.073,.12,.013,z?ice:0x17212c)
 B(pupil,-.03,.041,.034,.043,.047,.02,lit(0xffffff))
 if(z)glow(pupil,0,0,.04,.44,0x48bdff)
 let brow=B(face,s*.274,.158,.56,.356,m?.083:.054,.055,w?navy:hc)
 eyes.push({e,pupil,brow,s})
 if(m){
 for(let i=0;i<3;i++)B(face,s*(.511-i*.065),-.266-i*.074,.535,.132,.246,.17,hc)
 B(face,s*.147,-.203,.582,.285,.085,.106,hc).rotation.z=-s*.17
 }
 let u=G(body,s*.672,.723,-.016),f=G(u,0,-.57,0),hand=G(f,0,-.53,0),prop=G(hand)
 B(u,0,-.266,0,.305,.58,.346,tone)
 B(u,0,0,0,.404,.226,.463,cloth);B(u,0,-.116,0,.411,.062,.475,gold)
 for(let j=0;j<2;j++)B(u,0,.108+j*.064,0,.41-j*.1,.078,.46-j*.12,m?gold:cloth)
 B(f,0,-.225,0,.29,.5,.308,w?cloth:tone)
 B(f,0,-.337,0,.335,.218,.36,p?teal:a?0x838995:gold)
 for(let j of [-.43,-.22])B(f,0,j,0,.348,.046,.376,gold)
 B(hand,0,-.031,0,.302,.268,.323,tone);B(hand,-s*.127,0,.128,.113,.14,.137,tone)
 arms.push({u,f,hand,prop,s})
 if(s<0&&z)bolt(prop,0,0,.08,1.12)
 if(s<0&&(p||a)){
 B(prop,0,.18,.022,.083,3.36,.083,p?gold:0x703b21)
 B(prop,0,1.51,.022,p?.73:.23,.104,.117,gold)
 for(let j of p?[-1,0,1]:[0]){
 B(prop,j*.315,1.802,0,.093,.55,.11,p?gold:white)
 B(prop,j*.315,2.09+(j?0:.086),0,.167,.167,.132,p?edge:white).rotation.z=.785}
 }
 if(s>0&&a){
 for(let i=-5;i<=5;i++){let width=.119*(11-2*Math.floor(i*i/8));B(prop,0,i*.115,.226,width,.118,.18,gold);if(Math.abs(i)<5)B(prop,0,i*.115,.33,width-.21,.118,.068,navy)}
 for(let j of sides)B(prop,j*.134,.087,.396,.18,.18,.095,gold).rotation.z=.785
 B(prop,0,-.13,.387,.24,.23,.08,gold)
 }
 }
 if(m)for(let j=-4;j<=4;j++){
 let l=.395-.042*Math.abs(j)+rand()*.04
 B(face,j*.108,-.34-l/2,.568,.111,l,.173,hc)
 B(face,j*.108,-.37-l/2,.657,.072,l*.72,.041,z?white:0x43968b)
 }
 let mouth=B(face,0,-.292,.54,.241,.044,.048,m?dark:0xa74342)
 if(!w){
 B(face,0,.483,0,1.414,.174,1.19,p?coral:gold)
 for(let j=-2;j<=2;j++){
 let d=.18+(j===0?.162:Math.abs(j)==2?.082:0)
 B(face,j*.292,.53+d/2,.527,.153,d,.16,p?coral:gold)
 B(face,j*.292,.523,.619,.111,.111,.072,h||p?teal:edge).rotation.z=.785}
 }else for(let j=-2;j<=2;j++)B(face,.124*j,.268+.043*Math.abs(j),.57,.071,.093,.071,ice)
 if(a){
 B(face,0,.52,0,1.446,.356,1.25,gold);B(face,0,.259,.636,.113,.48,.116,gold)
 for(let s of sides)B(face,s*.58,-.19,.51,.166,.613,.23,gold)
 for(let i=0;i<12;i++)B(face,0,.53+.39*Math.cos(i*.206),.4-i*.116,.186,.38,.163,edge).rotation.x=-i*.206
 }
 // Separate layers for cloth, jewelry and armor.
 const trim=G(outfit),detail=G(hairback),locks=[]
 function shell(parent,x,y,z,size){
 let g=G(parent,x,y,z);g.scale.setScalar(size)
 for(let j=-2;j<=2;j++)B(g,j*.047,.017,.01,.058,.23-.028*Math.abs(j),.059,j%2?0xff9972:0xffdab5).rotation.z=-j*.24
 B(g,0,-.117,0,.113,.068,.084,coral)
 }
 for(let s of sides){
 let arm=arms[s>0?1:0],{u,f,hand,prop}=arm
 B(detail,s*.39,-.131,.513,.157,.046,.014,m?0xcb7746:0xf59879)
 if(!m)B(detail,s*.298,.09,.551,.319,.028,.045,w?navy:dark)
 for(let j=0;j<3;j++)B(hand,0,.05-j*.086,.154,.226,.076,.047,tone)
 B(f,0,-.333,.194,.129,.129,.036,w?coral:h?teal:edge).rotation.z=.785
 for(let j=0;j<3;j++){
 B(u,s*.037*j,.116-j*.063,.232+j*.014,.368-j*.024,.073,.064,h?0x833799:p?0x21999d:a?0xabb4cc:z?gold:coral)
 B(u,s*.133,-.038+j*.067,.29,.036,.036,.024,edge)}
 if(w||p)shell(f,0,-.33,.247,.79)
 if(z||p){
 for(let j=0;j<4;j++)B(detail,s*(.645+.014*j),-.121-j*.038,.239-j*.178,.126,.61+.15*sin(j*2),.212,j%2?hc:z?white:0x378e83)
 for(let j=0;j<3;j++)B(detail,s*(.422-j*.102),.331+j*.04,.527,.123,.213,.146,j%2?hc:z?white:0x389786)
 }
 if(h||w){
 let lock=G(face,s*.59,.25,.41);locks.push(lock)
 for(let j=0;j<(w?10:4);j++)B(lock,s*(.022*sin(j*1.3)+j*.008),-j*.119,.113,.137,.157,.138,w?(j%2?0x46d7d4:0x27afc9):0x49231b)
 if(w)shell(detail,s*.682,.269,.316,1.11)
 else B(detail,s*.63,-.343,.431,.093,.146,.08,gold).rotation.z=.785
 }
 if(!a&&!w){
 B(detail,0,.407,.594,1.406,.038,.061,p?0xff9274:edge)
 for(let j=0;j<3;j++){
 let x=s*(.103+.208*j),d=.097+.051*j
 B(detail,x,.573,.582,.113,d,.082,p?coral:gold)
 B(detail,x,.562+d/2,.604,.065,.055,.066,p?0xff9771:edge)
 }}
 if(a){
 for(let j=0;j<4;j++)B(detail,s*(.473+.046*j),-.279+j*.11,.556,.126,.242,.107,j%2?gold:edge)
 B(detail,s*.328,.344,.608,.612,.064,.091,edge)
 for(let j=0;j<3;j++)B(arms[1].prop,s*(.153+j*.045),-.102,.415,.054,.267-j*.037,.043,edge).rotation.z=-s*.23
 B(arms[1].prop,s*.135,.1,.45,.099,.099,.045,navy)
 }
 for(let j=0;j<4;j++){
 let x=s*(.13+.091*j)
 B(trim,x,.599+.055*j,.343,.086,.076,.068,w?teal:gold)
 B(trim,x,.009,.365,.074,.081,.049,j%2?edge:gold)
 }
 }
 if(!a&&!p)for(let leg of legs){
 leg.userData.thigh.visible=leg.userData.calf.visible=false
 leg.userData.shoe.children[1].visible=false
}
 if(m)B(face,0,-.097,.548,.124,.134,.132,tone)
 if(h||z||p){B(detail,0,.464,.662,.203,.203,.068,gold).rotation.z=.785
 B(detail,0,.467,.71,.132,.132,.04,z?edge:teal).rotation.z=.785}
 if(w||p)shell(trim,0,.019,.468,1.32)
 for(let j=-4;j<=4;j++){
 let x=j*.105,l=.46+.064*j
 if(z||h||w){
 B(trim,x,-l/2,.397,.106,l,.054,j%2?cloth:z?0xdcd6c6:h?0x59287f:0x91eee6)
 B(trim,x,-l,.431,.113,.05,.039,w?coral:gold)
 }
 if(h&&j%2===0)for(let k=0;k<3;k++)B(trim,x,-.779,.462+.023*k,.141-.046*k,.164-.045*k,.032,[teal,gold,navy][k]).rotation.z=.785
 if(p||a)for(let k=0;k<3;k++)B(trim,x,.19+k*.144,.352,.106,.116,.064,(j+k)%2?cloth:p?0x23929b:0xe5decf)
 if(z)B(trim,x,.375+j*.064,.374,.115,.17,.056,white)
 }
 if(p){let tr=arms[0].prop;B(tr,0,1.51,.113,.218,.218,.075,gold).rotation.z=.785;B(tr,0,1.51,.169,.133,.133,.064,teal).rotation.z=.785}
 if(w)for(let j=0;j<7;j++)B(detail,(j-3)*.14,.47,-.566,.168,.27,.141,0x45d7dd)
 const skirt=G(root,0,1.22,0)
 for(let parent of [outfit,trim])for(let panel of [...parent.children])if(panel.position.y<-.06)skirt.add(panel)
 let actor={skirt,locks,root,face,body,eyes,mouth,arms,legs,cape,outfit,id};cast.push(actor);return actor
}
const zeus=god(0,white,0xdcd7d0,ice),hera=god(1,0x662691,0x41212a,0x7a3318),poseidon=god(2,0x17667a,0x125952,0x359de3),athena=god(3,0xadb4c0,0x43231e,0x84452d),thetis=god(4,0x62d3cb,0x1a99b2,0x15ccea)
fine=false

const giant=G(scene,1.9,0,-.24),chest=G(giant,0,2.82),faces=G(chest,0,2.39),bronze=0x985738,patina=0x38716a,brass=0xbc8441,rock=0x653727
B(chest,0,1,0,2.29,2.5,1.46,rock)
B(chest,0,.05,0,2.48,.47,1.61,brass)
for(let s of sides){
 B(chest,s*.69,1.87,.25,1.34,1.04,1.59,patina).rotation.z=s*.16
 for(let j=0;j<3;j++)B(chest,s*.469,.54+j*.344,.702,.859,.31,.34,bronze)
 for(let i=0;i<3;i++)B(chest,s*(1.41+i*.24),2.19-i*.169,0,.54,1.06,1.99,i==1?brass:patina).rotation.z=s*-.51
 for(let j=0;j<4;j++)B(chest,s*(.16+j*.312),-.37,.785,.282,.72,.15,j%2?rock:brass)
}
B(chest,0,.129,.927,.62,.62,.18,patina).rotation.z=.785
for(let s of sides){
 for(let j=0;j<3;j++){
 let x=s*(1.429+j*.24),y=2.19-j*.169
 B(chest,x,y,1.008,.244,.927,.09,j%2?0x976733:patina).rotation.z=-s*.51
 for(let n of [-1,1])B(chest,x+n*s*.142,y+n*.319,1.073,.089,.089,.074,brass)
 }
 for(let j=0;j<7;j++){
 B(chest,s*(.132+j*.177),1.48+j*.026,1.064,.171,.109,.094,brass)
 B(chest,s*(.132+j*.177),2.244+j*.026,1.076,.151,.069,.087,brass)
 }}
const knees=[]
for(let s of sides){
 let thigh=G(chest,s*.729,-.01,0),shin=G(thigh,0,-1.38,0)
 B(thigh,0,-.69,0,.98,1.39,1,bronze);B(shin,0,-.61,0,.89,1.33,.87,rock)
 B(shin,0,-.36,.108,1.01,.93,1.18,patina)
 B(shin,0,-.84,.078,1.03,.14,1.12,brass)
 B(shin,0,-1.217,.245,1.13,.447,1.65,bronze);knees.push({thigh,shin})
}
let count=0
for(let [i,n] of [5,7,9,9,7,5,5,3].entries())for(let j=0;j<n;j++){
 let x=j-(n-1)/2,o=G(faces,x*.472,i*.48,1.015-Math.abs(x)*.14-i*.093)
 o.rotation.y=x*.1
 B(o,0,0,0,.451,.446,.64,rock)
 B(o,0,.186,0,.47,.098,.685,brass)
 for(let k=-1;k<=1;k++)B(o,k*.179,.25,.31,.084,.138,.094,brass)
 B(o,0,.178,.357,.084,.09,.05,patina)
 B(o,0,-.111,.329,.272,.114,.033,dark)
 for(let s of sides){
 B(o,s*.102,.041,.341,.093,.064,.04,ember)
 B(o,s*.099,.098,.357,.155,.035,.045,bronze).rotation.z=s*.21
 B(o,s*.091,-.077,.35,.052,.037,.048,white)}
 for(let s of sides){
 B(o,s*.148,.019,.354,.042,.11,.052,bronze)
 B(o,s*.132,-.154,.355,.041,.079,.039,white)}
 B(o,0,-.012,.375,.072,.065,.068,bronze)
 count++
}
batch(faces)
const fists=[]
for(let s of sides)for(let layer=0;layer<5;layer++)for(let i=0;i<10;i++){
 let ang=-.48+i*.18+layer*.058,l=1.38+layer*.266
 let arm=G(chest,s*1.08,1.51,-layer*.47-.26),el=G(arm,s*l,0,0),fist=G(el,s*l,0,0)
 let hero=layer===0&&i===0
 let size=hero?.82:layer===0?.46:.34
 if(hero){
 arm.position.z=.74;arm.position.y=1.81
 for(let j=0;j<3;j++){
 B(arm,s*(.52+.19*j),0,0,.19,1.16-j*.11,1.21-j*.08,j===1?brass:patina)
 B(el,s*(.59+.16*j),0,0,.16,.952,.96,j===0?brass:patina)
 }
 B(fist,s*.09,-.42,.211,.46,.221,.35,bronze)
 }
 B(arm,s*l/2,0,0,l+.12,size,size,bronze)
 B(el,s*l/2,0,0,l+.08,size*.93,size*.94,rock)
 B(el,s*(l-.332),0,0,.324,size*1.14,size*1.14,patina)
 B(el,s*(l-.195),0,0,.088,size*1.17,size*1.17,brass)
 B(fist,s*.151,0,0,size,size,size,bronze)
 for(let k=-1;k<=1;k++)B(fist,s*.176,k*size*.317,size*.483,size*.84,size*.277,.129,0xb5714c)
 fists.push({arm,el,fist,s,i,ang,layer})
}
if(count!==50||fists.length!==100)throw Error('Giant rig')
const seat=B(scene,1.9,.71,-.41,3.72,1.42,1.89,0x887264)
const chain=G(scene),links=[]
for(let i=0;i<19;i++){
 let l=G(chain);links.push(l)
 for(let s of sides){B(l,0,s*.069,0,.227,.043,.046,gold);B(l,s*.104,0,0,.045,.164,.046,gold)}
}
const rings=Array.from({length:3},(_,i)=>{let g=G(sea,0,1,0);for(let j=0;j<38;j++){let a=j*.16535;B(g,Math.cos(a),0,sin(a),.072,.032,.046,ice)}return g})
let beam=glow(sea,0,3,-.9,7,0x39ffff)
const go=G(scene),bolts=Array.from({length:6},(_,i)=>bolt(go,(i-2.5)*1.1,3,-1,2.7))
const surf=[]
for(let hand of thetis.arms){
 for(let i=0;i<37;i++){
 let cube=B(sea,0,0,0,.074,.074,.074,i%3===1?ice:0x57e7eb)
 surf.push({hand,cube,i})}
 glow(hand.hand,0,0,.22,.93,0x32dfef)
}
const debris=Array.from({length:88},()=>[B(hall,0,0,0,.07,.07,.07,0xdabb97),rand()*6.28,rand()])
const after=add(scene,new T.PointLight(0xffa537,0,8),2,2,3)
function pose(o,t,scare,glance,act,alert){
 let {root,body,face,eyes,mouth,arms,legs,cape,id}=o
 let q=t*3.65+id*1.9,breath=sin(q),b=sin(q*.71)
 let blink=Math.pow(Math.max(0,Math.cos(t*2.87+1.18+id*2.35)),165)
 body.position.y=1.22+.021*breath+.056*scare
 body.rotation.set(.034*b-.117*scare+.062*act,.06*b+.126*glance,.03*breath)
 face.rotation.set(.06*breath-.193*scare-.14*alert+.07*act,glance*.32+.05*b,.049*b-.059*scare)
 cape.rotation.x=.14+.056*b+.16*act
 for(let {e,pupil,brow,s} of eyes){
 pupil.position.y=.021*scare+.012*alert;e.scale.y=Math.max(.036,.87+.41*scare+.19*alert-.13*act-blink*1.32)
 pupil.position.x=.051*glance-.016*s+.009*sin(7*t)
 brow.rotation.z=s*(.21+.13*act-.41*scare-.14*alert)
 brow.position.y=.145+.085*scare+.043*alert+.013*s*breath
 }
 mouth.scale.y=.04+.106*scare+.026*alert;mouth.scale.x=.218-.063*scare
 for(let {u,f,prop,hand,s} of arms){
 let weapon=(s<0&&(id===0||id===2||id===3))
 let swing=weapon?.38+.28*act:.17+.31*act
 if(id===1)swing=.34+act*.46-.21*scare
 if(id===4)swing=.19+act*1.81
 u.rotation.x=-swing-.044*b+.06*s*breath
 u.rotation.z=s*(.209+.059*b+scare*.22+(id===4?.54*act:0))
 f.rotation.x=-.22-(weapon?.46:.22)*act-.056*breath
 hand.rotation.x=.083*sin(q*1.6)
 if(weapon||id===3){hand.getWorldQuaternion(prop.quaternion);prop.quaternion.invert();prop.rotation.z+=-s*(.145+.046*scare+.044*b)}
 }
}
// Each step has a stationary support foot, a swinging foot and a hip transfer.
function perform(o,t){
 let {id,root,body,legs,arms,face,cape,locks}=o
 const m=(a,b)=>S(t,a,b),P=(a,b,c,d=c)=>m(a,b)-m(c,d),beat=(a,b,c)=>m(a,b)-m(b,c)
 let z=id===0,h=id===1,p=id===2,a=id===3,w=id===4
 let dx=0,dip=0,turn=0,lean=0,tilt=0,step=0,travel=0,steps=1
 let scheme=beat(8.08,8.93,9.96),shock=beat(38.15,38.57,39.38)
 let rally=P(.31,1.14,1.53,2.59),block=P(11.48,12.47,13.58,14.8),sag=P(13.68,14.8,15.29,16.55)
 let signal=P(4.21,4.77,5.23,6.4)+P(8.34,9.22,9.81,10.74),pull=P(9.82,10.64,11.23,11.56)
 let slam=P(5.36,5.88,5.94,6.19),brace=P(6.69,7.41,9.33,10.8)
 let dive=P(18.33,19.49,19.78,20.89),lift=m(20.44,22.22),snap=beat(21.78,22.17,23.28)
 let back=m(38.53+id*.096,40.62),flinch=beat(28.99,29.41,30.48)+beat(35.47+id*.13,35.87+id*.18,37.74+id*.22)
 if(z){
  step=m(.02,1.32)+m(11.36,12.31)-m(14,15.07);travel=.59;steps=2
  turn=-.32*beat(0,.38,.94)+.37*rally-.36*block+.41*m(15.44,17.34)-.4*m(23,24)+.05*m(32.55,34.05)
  dip=.18*beat(0,.32,.86)+.17*beat(11.3,11.79,12.55)+.18*sag
  lean=.17*beat(0,.34,.94)-.092*rally-.16*block+.14*sag
  dx=.14*rally-.13*block
  face.rotation.y+=.225*beat(2.22,2.67,3.59)+.08*m(31.72,33.3)
  face.rotation.x+=.104*sag-.18*m(15.58,16.43)+.056*m(23,24)
 }else if(w){
  turn=-.58*dive+.37*lift;lean=.247*dive-.144*snap
  tilt=-.14*dive+.092*lift
  face.rotation.x+=.135*dive-.17*lift
  root.position.z=.78*m(17.56,20.67)-.61*lift
  root.position.y+=.5-.4*dive+.3*snap
 }else{
  let approach=h?m(4.12,5.34):p?m(5.4,6.28):m(6.71,7.71)
  travel=back>0?-2.3:.72;steps=back>0?5:2;step=back>0?back:approach
  root.position.z=-Math.abs(Math.sign(root.position.x))*.88+(back>0?.72:0)
  root.position.x=[0,0,-2.53,2.53][id]
  turn=h?.38*signal-.29*pull:p?-.38*slam+.27*beat(5.93,6.22,6.96):-.18*brace
  turn+=.35*scheme*(a?-1:1)+.29*flinch*(p?-1:1)
  dip=.12*flinch+(p?.24*beat(5.94,6.21,6.76):a?.17*brace:.093*pull)
  lean=.144*scheme-.185*shock+(p?.19*beat(5.97,6.2,6.92):a?.082*brace:.1*signal)-.126*flinch
  face.rotation.y-=turn*.54;face.rotation.x+=.19*scheme
  face.rotation.x-=.14*flinch
 }
 let phase=steps*step,c=Math.min(steps-1,Math.floor(phase)),u=phase-c,arc=sin(Math.PI*u)**2
 let offsets=legs.map((_,i)=>{
 let prior=c===0?0:(c-(i===c%2?1:0))/steps
 let next=i===c%2?(c+1)/steps:prior
 if(c===steps-1&&i!==c%2)next=1
 return travel*(prior+(next-prior)*S(u,0,1))
 })
 let center=(offsets[0]+offsets[1])*.5
 root.translateZ(center)
 let sway=.087*arc*(c%2?-1:1)
 body.position.x=dx+sway;body.position.y-=dip+.047*arc
 body.rotation.y+=turn+.106*sin(phase*Math.PI)
 body.rotation.z+=tilt-.68*sway-.34*dx
 body.rotation.x+=lean
 cape.rotation.x+=.28*arc+.37*lift;cape.rotation.y=-.41*turn
 for(let [i,lock] of locks.entries())lock.rotation.x=-.11-.092*sin(4*t+i)-.26*lift
 legs.forEach((leg,i)=>{
 let {thigh,calf,shoe}=leg.userData,dy=.98-dip-.047*arc-(i===c%2?.18*arc:0),dz=offsets[i]-center
 o.skirt.position.set(.55*sway+.48*dx,1.22-dip-.047*arc,0)
 o.skirt.rotation.set(-.066*arc,body.rotation.y*.26,.023*arc)
 o.skirt.scale.set(1+.06*arc,1-.86*dip,1+.2*arc)
 leg.position.set((i?1:-1)*.268+dx*.62+sway,1.18-dip-.047*arc,0)
 let bend=Math.acos(Math.min(1,Math.hypot(dy,dz)/1.005)),slope=-Math.atan2(dz,dy)
 thigh.rotation.x=slope-bend;calf.rotation.x=slope+bend
 calf.position.set(0,-.5025*Math.cos(thigh.rotation.x),-.5025*sin(thigh.rotation.x))
 shoe.position.set(-dx*.62-sway,-dy,dz)
 shoe.rotation.x=i===c%2?.19*arc:0
 })
 for(let {u,f,s,prop,hand} of arms){
 let left=s<0
 if(z){
 u.rotation.x-=left?1.22*rally+.32*block:.95*block+.77*sag
 u.rotation.z+=s*(left?.47*rally+.31*block:.53*rally+.22*sag)
 f.rotation.x-=left?.31*rally:.63*block+.4*sag
 if(left)prop.scale.setScalar(1-.86*sag+.13*beat(.58,.98,1.34))
 }else if(h){
 u.rotation.x-=.84*pull+(left?.34:.97)*signal+.42*flinch
 u.rotation.z+=s*(.38*pull+.19*signal+.2*flinch)
 f.rotation.x-=.49*signal+.24*pull
 }else if(p){
 u.rotation.x-=left?.87*slam+.22*flinch:.68*slam+.55*flinch
 u.rotation.z+=s*(.26+.2*slam+.14*flinch)
 }else if(a){
 u.rotation.x-=left?.53*brace:.76*brace+.47*flinch
 f.rotation.x-=left?.16*brace:.45*brace
 u.rotation.z+=s*(left?.26*brace:.11*brace)
 }else{
 u.rotation.x+=.24*dive-.32*snap+s*.23*sin(4*t)
 u.rotation.z+=s*(.53*dive+.39*snap)
 f.rotation.x-=.68*dive+.19*lift
 hand.rotation.z=s*.47*lift
 }
 if((p&&!left)||(a&&left)){
 u.rotation.x-=.9*scheme
 f.rotation.x-=.38*scheme
 }
 if((p||a||h)&&t>38.7){u.rotation.x+=s*.42*sin(phase*Math.PI);u.rotation.z+=s*.27*arc}
 if((left&&(z||p))||a){
 hand.getWorldQuaternion(prop.quaternion);prop.quaternion.invert()
 prop.rotation.z+=-s*(.36+.039*sin(4*t)+(z?.31*rally:p?.16*slam:.07*brace))
 if(a&&!left)prop.rotateY(-.27*brace)
 if(p&&left)prop.rotateX(.19*slam)
 }
 }
}

function frame(t,check=false,other=false){
 let m=(a,b)=>S(t,a,b),P=(a,b,c)=>m(a,b)-m(b,c),ocean=t>=17.56&&t<23.8,rebels=t>=4.16&&t<11.3||t>=29&&t<30.57||t>=35.51
 let show=t>=23.8&&!rebels,panic=m(29,29.43),summon=m(19.61,22.48),sit=m(32.55,33.91),retreat=m(38.29,40.41)
 hall.visible=!ocean;sea.visible=ocean;throne.visible=!rebels;giant.visible=seat.visible=show
 scene.background.set(ocean?0x033047:t<15?0xf8b377:0x536384);scene.fog.color.set(ocean?0x07506a:t<15?0xd48a55:0x524859);scene.fog.density=ocean?.068:.023
 key.color.set(ocean?0x92edff:0xffdeb2);rim.color.set(ocean?0x53faff:t<15?0xffbe61:0x789fff)
 let strike=P(.36,.45,.79)+P(2.11,2.2,2.37)+P(14.75,15.1,15.45)+P(23.66,23.85,24.27)+P(33.77,33.91,34.21)
 go.visible=strike>.34
 flash.position.set(ocean?0:-2.53,ocean?3.8:2.05,1.42)
 flash.color.set(0x62ddff);flash.intensity=ocean?summon*2.13:1.5+strike*9
 key.intensity=3.12+strike*2.5
 for(let [i,o] of cast.entries()){
 o.root.visible=i===4?ocean:i===0?!ocean&&!rebels:rebels
 if(!o.root.visible)continue
 let rebel=i>0&&i<4,x=[-1.6,0,-2.53,2.53,0][i],side=Math.sign(x),a=t+i
 o.root.position.set(x+side*retreat*.61,0,rebel?-Math.abs(side)*.88-retreat*2.17:0)
 o.root.rotation.y=rebel?-side*.37*(1-retreat)+.056*sin(a*2):i===0?.13:.18*sin(t*2)
 let fear=rebel?panic*(.86+.14*sin(a*6)):i===0?.77*P(1.25,2.24,4)+.64*P(11.4,14.1,17.62):0
 let look=rebel?-side*.76+.26*sin(a*3.8):i===0?Math.min(1,.68*sin(3*t)+.87*m(23,24)):sin(t*3)*.49
 let act=rebel?(1-panic)*(.56+.36*sin(3*a)):i===4?summon:.24+.66*P(.2,1.44,3)+.68*P(11.2,12.75,14.99)
 pose(o,t,fear,look,act,i===4?summon:i===0?m(23,25):0)
 if(rebel){
 o.cape.rotation.x+=.2*retreat
 }else if(ocean)o.root.position.y=.18*sin(t*2)+summon*.53
 perform(o,t)
 }
 if(check)return
 chain.visible=rebels||t>=11.3&&t<14.9
 if(chain.visible){
 let [l,r]=hera.arms.map(x=>x.hand.getWorldPosition(V())),drop=m(38.85,39.29)
 if(!rebels){l.set(-3.7,2.39,1.65);r.set(.5,2.39,1.65)}
 let backShift=m(38.626,40.62)-S(38.85,38.626,40.62);let path=new T.CatmullRomCurve3([l,V((l.x+r.x)/2,rebels?(l.y+r.y)*.5-.51+.39*P(9.89,10.56,11.52):.89+.79*m(11.58,12.8),(l.z+r.z)/2+.44),r])
 links.forEach((o,i)=>{let u=i/18,b=path.getPointAt(u),dir=path.getTangentAt(u)
 o.scale.x=rebels?Math.max(.88,path.getLength()*.37):1.74;o.position.copy(b);o.position.y=T.MathUtils.lerp(b.y,.112+.025*sin(i),drop)+.14*P(39.29,39.39,39.53)
 o.position.z+=drop*(1.29+.19*sin(i)+2.3*backShift);o.position.x+=drop*(2*u-1)*.62
 if(rebels&&t>38.85){
 o.position.z=T.MathUtils.lerp(b.z,1.91+.11*sin(i*.68),drop)
 o.position.x=T.MathUtils.lerp(b.x,(u-.5)*2.94,drop)
 o.scale.x=T.MathUtils.lerp(o.scale.x,1,drop)
 }
 o.rotation.set(i%2?1.22:.13,0,Math.atan2(dir.y,dir.x)*(1-drop),'ZYX')})
 }
 let h=1.38*sit
 chest.position.z=1.38*(1-Math.sqrt(Math.max(0,1-(1-sit)**2)))
 chest.rotation.x=.094*P(32.48,33.14,33.97)
 seat.position.z=-.5

 chest.position.y=2.82-h+.015*sin(t*3)-.044*P(33.8,33.96,34.34)
 faces.rotation.y=.083*sin(t*2)-.263*m(31.4,33.6);faces.rotation.x=.042*sin(t*3)+.151*sit
 for(let {thigh,shin} of knees){thigh.rotation.x=-Math.acos(1-sit);shin.rotation.x=-thigh.rotation.x}
 for(let {arm,el,fist,s,i,ang,layer} of fists){
 let power=m(24.2+i*.075,27.1+i*.071)-m(31.75,33.94)
 if(layer===0&&i===0){
 let clench=m(30.51,31.47),rest=m(31.76,33.93)
 arm.rotation.z=s*(-.95+.53*power+.54*clench-1.13*rest)
 el.rotation.z=s*(.43+.55*power+.15*clench-.61*rest)
 el.rotation.y=-s*(.79+.86*clench-.13*rest)
 fist.rotation.z=s*(.34*power-.51*rest);fist.rotation.x=-.45*clench+.66*rest
 continue
 }
 arm.rotation.z=s*(ang*(.72+.28*power)+.048*sin(t*1.7+i*.42+layer*.38)+.23*sit+.13*P(30.62+layer*.08,31.34,32.34))
 el.rotation.z=s*(.13+.29*power+.071*sin(2.34*t+i*.58));el.rotation.y=-s*(.12+.142*sin(t*2+layer)+.23*power)
 fist.rotation.z=s*.14*sin(3*t+i)}
 rings.forEach((a,i)=>{let u=(t*.77+i/3)%1;a.position.y=1.49+u*3.9;a.scale.setScalar(.43+1.45*u);a.rotation.y=t;a.visible=summon>0})
 if(ocean){
 for(let {hand,cube,i} of surf){
 let u=i/37,v=t*6-u*6,a=hand.hand.getWorldPosition(V())
 cube.position.set(a.x+.27*sin(v)+hand.s*u*(.5+summon*.57),a.y+.31*Math.cos(v)+u*(2*summon-.81),a.z+.3*sin(v*1.26))
 cube.rotation.set(v,t,i);cube.scale.setScalar((.069+.061*sin(2*v)**2)*(1-u*.75))
 }}
 let land=t<8?6.07:33.79
 after.intensity=show?6+8*P(30.5,31.22,32.91):0
 for(let [chip,a,n] of debris){
 let f=(t-land)/(.51+.48*n);chip.visible=f>0&&f<1
 if(chip.visible){
 let d=.18+f*(1+2*n)
 chip.position.set((land<7?-3.1:1.9)+d*sin(a),.05+f*(1-f)*(1.4+n),.63+d*Math.cos(a))
 chip.rotation.set(a,f*9,t);chip.scale.setScalar((.041+n*.071)*(1-f))
 }}
 beam.material.opacity=.16+.84*summon
 dust.forEach(([o,u])=>{o.position.y=(u+t*(ocean?1.03:.19))%10;o.material=ocean?ice:ember;o.scale.setScalar(ocean?.038:.013)})
 fires.forEach((o,i)=>o.scale.y=1+.22*sin(t*19+i)+.124*sin(t*29+i))
 // Keyframes specify world camera and gaze. Hold a pose through contact.
 const keys=[
 [0,-3.15,1.03,8.14,-1.67,1.94,.7],
 [1.18,-1.96,1.97,6.97,-1.71,2.16,.86],
 [1.52,-1.89,2.05,6.88,-1.68,2.24,.97],
 [2.36,-1.14,2.92,4.91,-1.49,2.87,1.23],
 [2.93,-1.09,2.93,4.84,-1.49,2.87,1.23],
 [4.16,.33,4.58,9.14,-1.46,2.05,.74],
 [4.16,1.16,3.24,8.23,0,2.04,.9],
 [4.85,.18,2.37,5.6,0,2.46,1.08],
 [5.10,.13,2.35,5.57,0,2.46,1.08],
 [5.66,-3.28,1.93,6.06,-2.65,2.11,0],
 [6.32,-3.31,1.71,6.42,-2.68,1.96,0],
 [7.09,1.26,1.87,6.62,2.28,2.18,.31],
 [7.69,1.56,2.06,6.28,2.28,2.23,.31],
 [8.81,-1.38,6.15,14.92,0,1.63,.29],
 [9.46,-1.65,6.19,14.67,0,1.65,.31],
 [10.51,-.51,2.01,5.68,0,2.01,1.81],
 [10.86,-.46,2,5.63,0,2,1.82],
 [11.30,.02,2.02,3.63,0,2.05,1.9],
 [11.30,-1.72,1.39,4.2,-1.61,1.16,2.14],
 [12.23,-2.66,1.76,8.23,-1.62,1.98,1.52],
 [13.38,-2.54,1.88,8.04,-1.62,2.01,1.51],
 [14.63,-.46,2.28,7.42,-1.62,2.13,1.34],
 [15.21,-.44,2.29,7.4,-1.62,2.14,1.34],
 [16.19,-1.24,2.68,4.78,-1.54,2.84,1.22],
 [17.56,-1.66,2.74,4.59,-1.55,2.86,1.26],
 [17.56,-3.6,5.7,12.65,0,2.47,.35],
 [18.06,-3.42,5.44,12.28,0,2.49,.35],
 [19.28,.63,3.32,6.22,0,2.73,1.32],
 [20.39,.81,3.38,6.23,0,2.99,1.23],
 [21.76,-1.41,1.65,8.82,0,3.4,1.23],
 [22.82,-1.66,1.54,8.96,0,3.47,1.23],
 [23.8,-1.73,1.4,8.72,0,3.82,1.23],
 [23.8,.34,1.26,13.69,1.84,4.57,1.2],
 [25.26,2.62,6.37,8.2,1.9,6.85,1.37],
 [26.37,2.71,6.47,8.13,1.9,6.86,1.37],
 [27.85,.25,3.72,25.47,1.64,5.23,0],
 [29,-.26,3.51,25.12,1.61,5.16,0],
 [29,1.22,3.9,7.56,0,2.41,1.14],
 [29.84,.23,3.44,5.49,0,2.69,1.14],
 [30.57,.15,3.43,5.4,0,2.7,1.14],
 [30.57,6.15,3.44,8.94,4.34,5.28,2.2],
 [31.52,5.38,4.27,7.7,4.19,5.48,2.64],
 [31.92,5.33,4.28,7.75,4.18,5.47,2.64],
 [33.02,-1.31,1.88,18.06,.68,3.84,.55],
 [34.31,-1.31,1.88,18.06,.68,3.84,.55],
 [35.51,-1.61,1.71,17.21,.58,3.28,.46],
 [35.51,-3.21,3.31,6.24,-2.41,2.51,.16],
 [36.42,-2.98,3.23,5.53,-2.44,2.6,.31],
 [36.98,1.66,3.32,5.88,2.31,2.54,.35],
 [37.57,1.71,3.26,5.72,2.32,2.53,.35],
 [38.08,.31,3.26,6.09,0,2.52,1.18],
 [38.57,.29,3.23,6.12,0,2.49,1.19],
 [39.69,.12,1.22,14.65,0,1.39,.34],
 [40.84,.06,1.11,14.85,0,1.38,.32]]
 let index=keys.findIndex(k=>k[0]>t)
 let A=keys[index-1],D=keys[index],f=S(t,A[0],D[0])
 let [x,y,z,tx,ty,tz]=A.slice(1).map((n,j)=>T.MathUtils.lerp(n,D[j+1],f))
 let aim=V(tx,ty,tz)
 cam.position.set(x,y,z)
 cam.lookAt(aim)
 cam.rotateZ(.042*P(6.04,6.14,6.34)-.028*P(33.8,33.93,34.18))
 const whips=[[4.16,.34,-1,0],[11.30,.39,0,2],[17.56,.39,0,-1],[23.8,.41,0,1],[29,.32,1,0],[30.57,.31,1,0],[35.51,.31,-1,0]]
 let speed=0,rx=0,ry=0,zoom=0
 for(let [at,half,h,v] of whips){
 let phase=(t-at)/half
 if(Math.abs(phase)>=1)continue
 let k=(1-Math.abs(phase))**2
 let signed=k*(phase<0?1:-1)
 if(v==2){zoom=k;cam.translateZ(k*1.1)}
 else {cam.rotateY(-signed*h*.51);cam.rotateX(signed*v*.69);rx=k*h;ry=k*v}
 speed=k
 }
 for(let [from,to,direction] of [[5.1,5.66,-1],[6.32,7.09,1],[36.42,36.98,1],[37.57,38.08,-1]]){
 if(t>from&&t<to)rx=direction*.16*sin(Math.PI*f)**4
 }
 uniforms.move.value.set(rx,ry,zoom,speed)
 uniforms.focus.value=cam.position.distanceTo(aim)
 if(other){r.setRenderTarget(alt);r.render(scene,cam);return}
 r.setRenderTarget(rt);r.render(scene,cam)
 r.setRenderTarget(null);r.render(post,quadCam)
}
window.frame=t=>{
 uniforms.blend.value=0
 for(let at of [4.16,11.30,17.56,23.8,29,30.57,35.51]){
 let delta=t-at
 if(Math.abs(delta)<.104){
  frame(at-(Math.abs(delta)<.0001?.0001:delta),false,true)
  uniforms.blend.value=.5*(1-S(Math.abs(delta),0,.104))
 }}
 frame(t);return r.domElement.toDataURL('image/jpeg',.958)}



function bounds(o){
 let b=new OBB()
 o.getWorldPosition(b.center)
 o.getWorldScale(b.halfSize).multiplyScalar(.5).addScalar(.003)
 b.rotation.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(o.getWorldQuaternion(new T.Quaternion())))
 return b
}
window.checkFit=(frames=1225)=>{
 const hits=[]
 for(let i=0;i<frames;i++){
  frame(i/30,true)
  for(let o of [zeus,poseidon]){
   if(!o.root.visible)continue
   o.root.updateMatrixWorld(true)
   let clothes=[]
   for(let x of [o.outfit,...o.arms.map(a=>a.u)])x.traverse(y=>{if(y.isMesh)clothes.push(bounds(y))})
   for(let y of o.face.children)if(y.isMesh&&y.position.z>=.49&&y.position.y<-.17){
    let b=bounds(y),j=clothes.findIndex(c=>c.intersectsOBB(b))
    if(j>=0)hits.push([i,o.id,j,y.position.toArray()])
   }
  }
 }
 return hits
}







