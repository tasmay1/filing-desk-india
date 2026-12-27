import * as T from 'three';
import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import{SVGLoader}from'three/addons/loaders/SVGLoader.js';
export{T};
export const C={navy:0x141a30,ink:0x0c1122,gold:0xf0a836,cream:0xf3e8d0,red:0xc4182c,green:0x17a563,mint:0x5fe3b4,blue:0x3f6bd8,steel:0x8e98ab,wood:0x5a2c17,dark:0x181c2a,white:0xf7f3ea};
export const cl=v=>Math.max(0,Math.min(1,v)),E3=v=>1-Math.pow(1-cl(v),3),EB=v=>{v=cl(v);return v<=0?0:1+2.2*Math.pow(v-1,3)+1.2*Math.pow(v-1,2)},EIO=v=>{v=cl(v);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
export const mt=(c,r=.45,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
export const em=(c,i=1.6)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.4});
export const gold=()=>mt(C.gold,.24,1),steel=()=>mt(C.steel,.3,1);
export const glass=(c,o=.62)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35,roughness:.12,metalness:.1,transparent:true,opacity:o});
const sh=o=>{o.castShadow=o.receiveShadow=true;return o};
export const at=(o,x=0,y=0,z=0,p)=>{o.position.set(x,y,z);p&&p.add(o);return o};
export const bx=(w,h,d,m,r=.05)=>sh(new T.Mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2.01,h/2.01,d/2.01)),m));
export const cy=(r1,r2,h,m,s=36)=>sh(new T.Mesh(new T.CylinderGeometry(r1,r2,h,s),m));
export const sp=(r,m)=>sh(new T.Mesh(new T.SphereGeometry(r,32,22),m));
export const tor=(R,r,m,a=6.2832)=>sh(new T.Mesh(new T.TorusGeometry(R,r,14,48,a),m));
export const lathe=(p,m)=>sh(new T.Mesh(new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),40),m));
export const grp=(...a)=>{const g=new T.Group();a.forEach(o=>g.add(o));return g};
// canvas textures
export const F=(s,w=900)=>`${w} ${s}px Fig,FigX`;
export const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.c=c;t.x=x;t.re=d=>{x.clearRect(0,0,w,h);d(x,w,h);t.needsUpdate=true};return t};
export const face=(w,h,draw,o={})=>{const k=o.k||200,t=canvas(Math.round(w*k),Math.round(h*k),(x,W,H)=>{x.save();x.scale(k,k);draw(x,w,h);x.restore()});
 const m=new T.Mesh(new T.PlaneGeometry(w,h),o.lit?new T.MeshStandardMaterial({map:t,roughness:.55,transparent:true}):new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:o.e??.25,roughness:.5,transparent:true}));m.receiveShadow=true;m.re=d=>t.re((x)=>{x.save();x.scale(k,k);d(x,w,h);x.restore()});return m};
export const T2=(x,s,X,Y,z,c='#f3e8d0',o={})=>{x.font=F(z,o.w||900);x.fillStyle=c;x.textAlign=o.a||'center';x.textBaseline='middle';x.letterSpacing=(o.ls||0)*.02+'px';let q=1;if(o.max){const w=x.measureText(s).width;if(w>o.max){q=o.max/w;x.font=F(z*q,o.w||900);x.letterSpacing=(o.ls||0)*.02*q+'px'}}x.fillText(s,X,Y);x.letterSpacing='0px'};
export const rr=(x,X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
// extruded text
let fa,fb;export const loadF=async()=>{const p=u=>fetch(u).then(r=>r.arrayBuffer()).then(b=>opentype.parse(b));[fa,fb]=[await p('fig-latin.ttf'),await p('fig-latin-ext.ttf')]};
export const t3=(s,z,m,d=.16)=>{let X=0,P='';for(const c of s){const f=fa.charToGlyphIndex(c)?fa:fb,g=f.charToGlyph(c);P+=g.getPath(X,0,100).toPathData(2);X+=g.advanceWidth/f.unitsPerEm*100}
 const sh2=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${P}"/></svg>`).paths.flatMap(p=>SVGLoader.createShapes(p));
 const g=new T.ExtrudeGeometry(sh2,{depth:d/z*100,bevelEnabled:true,bevelThickness:1.2,bevelSize:.9,bevelSegments:2,curveSegments:6});g.translate(-X/2,0,0);g.scale(z/100,-z/100,z/100);
 const i=g.index;const p=g.attributes.position;for(let a=0;a<p.count;a+=3){for(const at of [g.attributes.position,g.attributes.uv]){const k=at.itemSize;for(let q=0;q<k;q++){const v=at.array[(a+1)*k+q];at.array[(a+1)*k+q]=at.array[(a+2)*k+q];at.array[(a+2)*k+q]=v}}}g.computeVertexNormals();
 const o=sh(new T.Mesh(g,m));o.w=X*z/100;return o};
// soft contact shadow
let bl;export const blob=(w,d,o=.55)=>{bl=bl||canvas(128,128,(x)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:bl,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.012;m.renderOrder=1;return m};
let gl;export const glow=(c,s,o=.8)=>{gl=gl||canvas(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.5)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});const p=new T.Sprite(new T.SpriteMaterial({map:gl,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));p.scale.set(s,s,1);return p};
export const inst=(g,m,n,f)=>{const o=sh(new T.InstancedMesh(g,m,n)),d=new T.Object3D(),c=new T.Color();for(let i=0;i<n;i++){d.position.set(0,0,0);d.rotation.set(0,0,0);d.scale.set(1,1,1);const k=f(i,d);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(k!==undefined)o.setColorAt(i,c.set(k))}return o};
