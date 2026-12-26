import * as THREE from "three";

export const BRA_STYLES = [
  {id:"triangle",name:"Triangle",description:"A light, open triangular cut with minimal shaping.",profile:{width:1,depth:1,height:1,topLift:0,centerDip:0,lowerDrop:0,lowerBulge:0,innerPush:0,outerSupport:0,upperFullness:0},straps:true},
  {id:"balconette",name:"Balconette",description:"A lower neckline with a broad, lifted cup and open upper edge.",profile:{width:1.10,depth:1.01,height:0.91,topLift:-0.004,centerDip:0,lowerDrop:0.002,lowerBulge:0.006,innerPush:0.002,outerSupport:0.008,upperFullness:0},straps:true},
  {id:"plunge",name:"Plunge",description:"A deep centre neckline with inward shaping and a supportive lower cup.",profile:{width:1.04,depth:1.05,height:0.96,topLift:0,centerDip:0.020,lowerDrop:0,lowerBulge:0.010,innerPush:0.010,outerSupport:0.004,upperFullness:0},straps:true},
  {id:"full-coverage",name:"Full coverage",description:"A taller, more enclosed cup with a broad upper panel.",profile:{width:1.06,depth:1.02,height:1.17,topLift:0.014,centerDip:0,lowerDrop:0.002,lowerBulge:0.008,innerPush:0.002,outerSupport:0.014,upperFullness:0.004},straps:true},
  {id:"bandeau",name:"Bandeau",description:"A wide, low, strapless silhouette.",profile:{width:1.13,depth:0.94,height:0.92,topLift:-0.006,centerDip:0,lowerDrop:0.003,lowerBulge:0.004,innerPush:0,outerSupport:0.006,upperFullness:0},straps:false},
  {id:"sports",name:"Sports",description:"A compact, high-coverage cup with a firmer lower and outer support profile.",profile:{width:1.00,depth:0.96,height:1.13,topLift:0.012,centerDip:0,lowerDrop:0.004,lowerBulge:0.010,innerPush:0.002,outerSupport:0.018,upperFullness:0.004},straps:true},
  {id:"bralette",name:"Bralette",description:"A soft, relaxed cup with gentle shaping and a shallow support profile.",profile:{width:1.05,depth:0.99,height:1.04,topLift:0.006,centerDip:0.004,lowerDrop:0.004,lowerBulge:0.004,innerPush:0,outerSupport:0.002,upperFullness:0},straps:true},
  {id:"sweetheart",name:"Sweetheart",description:"A rounded neckline with a visible centre dip and fuller upper cup.",profile:{width:1.05,depth:1.03,height:1.05,topLift:0.008,centerDip:0.012,lowerDrop:0,lowerBulge:0.008,innerPush:0.004,outerSupport:0.004,upperFullness:0.008},straps:true},
  {id:"longline",name:"Longline",description:"A broad lower support silhouette with a more substantial underband.",profile:{width:1.07,depth:1.00,height:1.03,topLift:0.004,centerDip:0,lowerDrop:0.010,lowerBulge:0.006,innerPush:0.002,outerSupport:0.012,upperFullness:0},straps:true,fit:{padding:0.16,lift:0.28,coverage:0.66,strapWidth:1.08,bandWidth:1.42,underwire:false}},
  {id:"halter",name:"Halter",description:"A higher, more enclosed cup profile; the current asset retains its original strap path.",profile:{width:1.02,depth:1.04,height:1.13,topLift:0.015,centerDip:0,lowerDrop:0.002,lowerBulge:0.008,innerPush:0.002,outerSupport:0.010,upperFullness:0.006},straps:true},
  {id:"racerback",name:"Racerback",description:"A high, athletic cup profile; the current asset retains its original strap path.",profile:{width:1.00,depth:0.97,height:1.15,topLift:0.016,centerDip:0,lowerDrop:0.004,lowerBulge:0.010,innerPush:0.002,outerSupport:0.016,upperFullness:0.004},straps:true},
  {id:"demi",name:"Demi cup",description:"A shorter cup with a wide, open upper line and rounded lower support.",profile:{width:1.10,depth:1.05,height:0.88,topLift:-0.006,centerDip:0.004,lowerDrop:0,lowerBulge:0.010,innerPush:0.002,outerSupport:0.004,upperFullness:0},straps:true},
  {id:"push-up",name:"Push-up",description:"Pronounced lower-cup padding, inward fullness and a lifted support shelf.",profile:{width:1.06,depth:1.18,height:1.02,topLift:0.006,centerDip:0.006,lowerDrop:0,lowerBulge:0.016,innerPush:0.009,outerSupport:0.008,upperFullness:0.010},straps:true,fit:{padding:0.90,lift:0.88,coverage:0.48,strapWidth:1.12,bandWidth:1.16,underwire:true}},
  {id:"padded-plunge",name:"Padded plunge",description:"A deep centre plunge with substantial lower-cup padding and inward fullness.",profile:{width:1.07,depth:1.15,height:0.94,topLift:0.002,centerDip:0.024,lowerDrop:0,lowerBulge:0.014,innerPush:0.008,outerSupport:0.006,upperFullness:0.004},straps:true,fit:{padding:0.78,lift:0.66,coverage:0.38,strapWidth:1.06,bandWidth:1.12,underwire:true}},
  {id:"underwire-full",name:"Underwire full cup",description:"A taller, fuller cup with firm outer support and underwire seam detailing.",profile:{width:1.08,depth:1.07,height:1.18,topLift:0.016,centerDip:0.002,lowerDrop:0.002,lowerBulge:0.009,innerPush:0.002,outerSupport:0.024,upperFullness:0.010},straps:true,fit:{padding:0.30,lift:0.46,coverage:0.90,strapWidth:1.18,bandWidth:1.24,underwire:true}},
  {id:"wireless",name:"Wireless seamless",description:"A softly rounded, flexible cup with no underwire seam and a gentler support profile.",profile:{width:1.08,depth:1.04,height:1.07,topLift:0.004,centerDip:0.004,lowerDrop:0.002,lowerBulge:0.005,innerPush:0,outerSupport:0.010,upperFullness:0.006},straps:true,fit:{padding:0.14,lift:0.24,coverage:0.72,strapWidth:0.94,bandWidth:1.14,underwire:false}},
  {id:"t-shirt",name:"T-shirt bra",description:"A smooth, rounded moulded cup with even fullness and everyday coverage.",profile:{width:1.06,depth:1.14,height:1.08,topLift:0.008,centerDip:0.002,lowerDrop:0,lowerBulge:0.010,innerPush:0.004,outerSupport:0.008,upperFullness:0.012},straps:true,fit:{padding:0.52,lift:0.48,coverage:0.74,strapWidth:1.02,bandWidth:1.10,underwire:false}},
  {id:"no-bra",name:"No Bra · 18+",description:"Hides all garment meshes and shows the optional adult body asset. Available only when 18+ Details is On.",profile:null,straps:false,adultOnly:true,bare:true},
];

export const FABRICS = [
  {id:"cotton",name:"Cotton",roughness:0.91,sheen:0.08,opacity:1,metalness:0,pattern:"cotton"},
  {id:"satin",name:"Satin",roughness:0.40,sheen:0.48,opacity:1,metalness:0,pattern:"satin"},
  {id:"silk",name:"Silk",roughness:0.46,sheen:0.46,opacity:1,metalness:0,pattern:"silk"},
  {id:"velvet",name:"Velvet",roughness:0.82,sheen:0.64,opacity:1,metalness:0,pattern:"velvet"},
  {id:"lace",name:"Lace",roughness:0.76,sheen:0.28,opacity:0.96,metalness:0,pattern:"lace"},
  {id:"mesh",name:"Mesh",roughness:0.58,sheen:0.18,opacity:0.76,metalness:0,pattern:"mesh"},
  {id:"sheer",name:"Sheer / transparent",roughness:0.42,sheen:0.78,opacity:0.68,metalness:0,transparent:true,adjustableOpacity:true,pattern:"sheer"},
  {id:"metallic",name:"Metallic",roughness:0.2,sheen:0.2,opacity:1,metalness:0.82},
  {id:"ribbed",name:"Ribbed knit",roughness:0.84,sheen:0.16,opacity:1,metalness:0,pattern:"ribbed"},
  {id:"glitter",name:"Glitter",roughness:0.32,sheen:0.9,opacity:1,metalness:0.24,pattern:"glitter"},
  {id:"denim",name:"Denim",roughness:0.86,sheen:0.08,opacity:1,metalness:0,pattern:"denim"},
  {id:"leather",name:"Leather",roughness:0.32,sheen:0.3,opacity:1,metalness:0,pattern:"leather"},
  {id:"chiffon",name:"Chiffon",roughness:0.48,sheen:0.4,opacity:0.84,metalness:0,transparent:true,adjustableOpacity:true,pattern:"chiffon"},
  {id:"jersey",name:"Jersey knit",roughness:0.82,sheen:0.12,opacity:1,metalness:0,pattern:"jersey"},
  {id:"wool",name:"Wool knit",roughness:0.94,sheen:0.05,opacity:1,metalness:0,pattern:"wool"},
  {id:"organza",name:"Organza",roughness:0.42,sheen:0.58,opacity:0.82,metalness:0,transparent:true,adjustableOpacity:true,pattern:"organza"},
  {id:"suede",name:"Suede",roughness:0.92,sheen:0.06,opacity:1,metalness:0,pattern:"suede"},
  {id:"embroidered",name:"Embroidery",roughness:0.68,sheen:0.38,opacity:1,metalness:0,pattern:"embroidery"},
];

export const CLOTHING_STYLES = [
  {id:"sports-bra",name:"Sports bra · full coverage",description:"A high-coverage compression panel with a broad underband."},
  {id:"crop-top",name:"Fitted crop top",description:"A close-fitting top with a longer torso panel."},
  {id:"tank-top",name:"Sleeveless tank top",description:"A higher, longer torso panel for everyday coverage."},
];
const CLOTHING_COVERAGE = {
  "sports-bra": {lower:0.22,upper:0.84,sideLift:0.07,neckDrop:0.10,offset:0.0032},
  "crop-top": {lower:0.09,upper:0.90,sideLift:0.03,neckDrop:0.075,offset:0.0030},
  "tank-top": {lower:0.035,upper:0.92,sideLift:0.025,neckDrop:0.075,offset:0.0028},
};

export const COLOURS = [
  ["Black","#17151a"],["Soft white","#f2eee9"],["Ivory","#e7d8c6"],["Sand","#c6a889"],
  ["Red","#bb1835"],["Burgundy","#641b35"],["Cherry","#e12b55"],["Coral","#ed7167"],
  ["Blush","#e7a5b6"],["Baby pink","#f4c2d2"],["Hot pink","#ed3d9b"],["Lavender","#b9a2df"],
  ["Lilac","#8d75c4"],["Plum","#633a70"],["Violet","#6944a3"],["Sky blue","#8bc5e8"],
  ["Teal","#278f91"],["Turquoise","#39c4be"],["Navy","#233a61"],["Royal blue","#315cbd"],
  ["Mint","#a9d8c2"],["Sage","#8eaa91"],["Emerald","#16765b"],["Olive","#77763c"],
  ["Mustard","#c79a35"],["Orange","#e67c34"],["Chocolate","#694638"],["Mocha","#98705b"],
  ["Gold","#c79c45"],["Silver","#aeb5c0"],["Rose gold","#b97978"],["Pearl","#e2dce4"],
];

const FIT_DEFAULTS = {padding:0,lift:0,coverage:0.5,strapWidth:1,bandWidth:1,underwire:false};
export const DEFAULT_WARDROBE = {
  category:"bras",style:"triangle",garment:"sports-bra",fabric:"cotton",colour:"#8c0019",opacity:0.68,trim:"#f4e8e8",
  ...FIT_DEFAULTS,
};

function patternTexture(kind) {
  const size=256, canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,size,size);
  if(kind==="cotton" || kind==="satin" || kind==="silk" || kind==="velvet"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    const spacing=kind==="cotton"?7:kind==="satin"?11:kind==="silk"?17:23;
    ctx.strokeStyle=kind==="velvet"?"rgba(255,255,255,.12)":"rgba(255,255,255,.22)";
    ctx.lineWidth=kind==="cotton"?1.5:1;
    for(let y=0;y<size;y+=spacing){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y);ctx.stroke();}
    ctx.strokeStyle="rgba(0,0,0,.16)";
    for(let x=0;x<size;x+=spacing){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size);ctx.stroke();}
    if(kind==="satin" || kind==="silk"){
      ctx.strokeStyle="rgba(255,255,255,.10)";ctx.lineWidth=3;
      for(let y=-size;y<size*2;y+=spacing*4){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y-size*.45);ctx.stroke();}
    }
    if(kind==="velvet"){
      ctx.strokeStyle="rgba(255,255,255,.15)";ctx.lineWidth=2;
      for(let x=0;x<size;x+=5){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+2,size);ctx.stroke();}
    }
  } else if(kind==="sheer"){
    ctx.fillStyle="rgb(255,255,255)";ctx.fillRect(0,0,size,size);
    ctx.strokeStyle="rgb(198,198,198)";ctx.lineWidth=1;
    for(let i=-size;i<size*2;i+=8){
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+size,size);ctx.stroke();
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-size,size);ctx.stroke();
    }
    ctx.strokeStyle="rgb(232,232,232)";ctx.lineWidth=1;
    for(let x=0;x<size;x+=16){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size);ctx.stroke();}
  } else if(kind==="lace"){
    ctx.strokeStyle="rgba(255,255,255,.92)";ctx.fillStyle="rgba(255,255,255,.46)";ctx.lineWidth=4;
    for(let y=0;y<size;y+=32)for(let x=0;x<size;x+=32){
      ctx.beginPath();ctx.arc(x+16,y+16,10,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+16,y+2);ctx.lineTo(x+30,y+16);ctx.lineTo(x+16,y+30);ctx.lineTo(x+2,y+16);ctx.closePath();ctx.fill();
    }
  } else if(kind==="mesh"){
    ctx.strokeStyle="rgba(255,255,255,.9)";ctx.lineWidth=2;
    for(let x=-size;x<size*2;x+=14){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+size,size);ctx.stroke();ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-size,size);ctx.stroke();}
  } else if(kind==="ribbed" || kind==="jersey" || kind==="wool"){
    ctx.strokeStyle=kind==="wool"?"rgba(255,255,255,.32)":"rgba(255,255,255,.25)";
    ctx.lineWidth=kind==="wool"?4:2;
    const spacing=kind==="wool"?12:8;
    for(let x=4;x<size;x+=spacing){
      ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size);ctx.stroke();
      if(kind!=="ribbed")for(let y=0;y<size;y+=spacing){
        ctx.beginPath();ctx.ellipse(x+spacing*.35,y+spacing*.5,spacing*.27,spacing*.38,0,0,Math.PI*2);ctx.stroke();
      }
    }
  } else if(kind==="denim"){
    ctx.fillStyle="rgb(148,148,148)";ctx.fillRect(0,0,size,size);
    ctx.strokeStyle="rgba(255,255,255,.32)";ctx.lineWidth=2;
    for(let y=-size;y<size*2;y+=7){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y-size*.55);ctx.stroke();}
    ctx.strokeStyle="rgba(0,0,0,.20)";
    for(let y=-size;y<size*2;y+=7){ctx.beginPath();ctx.moveTo(0,y+2);ctx.lineTo(size,y-size*.55+2);ctx.stroke();}
  } else if(kind==="leather" || kind==="suede"){
    let seed=31991;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<1800;i++){
      const alpha=kind==="leather"?.08+rand()*.16:.04+rand()*.12;
      ctx.fillStyle=(rand()>.5?"rgba(255,255,255,":"rgba(0,0,0,")+alpha+")";
      ctx.beginPath();ctx.ellipse(rand()*size,rand()*size,.5+rand()*2,.4+rand()*1.5,rand()*Math.PI,0,Math.PI*2);ctx.fill();
    }
    if(kind==="leather"){
      ctx.strokeStyle="rgba(255,255,255,.11)";ctx.lineWidth=1;
      for(let y=12;y<size;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(size*.5,y+5,size,y-3);ctx.stroke();}
    }
  } else if(kind==="chiffon" || kind==="organza"){
    ctx.fillStyle="rgb(145,145,145)";ctx.fillRect(0,0,size,size);
    ctx.strokeStyle=kind==="organza"?"rgba(255,255,255,.52)":"rgba(255,255,255,.34)";
    ctx.lineWidth=kind==="organza"?2:1;
    for(let i=-size;i<size*2;i+=kind==="organza"?10:16){
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+size,size);ctx.stroke();
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-size,size);ctx.stroke();
    }
  } else if(kind==="embroidery"){
    ctx.strokeStyle="rgba(255,255,255,.72)";ctx.lineWidth=3;ctx.fillStyle="rgba(255,255,255,.22)";
    for(let y=16;y<size;y+=48)for(let x=16;x<size;x+=48){
      ctx.beginPath();ctx.moveTo(x,y-13);ctx.bezierCurveTo(x+24,y-10,x+23,y+12,x,y+15);
      ctx.bezierCurveTo(x-23,y+12,x-24,y-10,x,y-13);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
    }
  } else {
    let seed=8123;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<800;i++){ctx.fillStyle=`rgba(255,255,255,${0.25+rand()*0.7})`;ctx.beginPath();ctx.arc(rand()*size,rand()*size,0.4+rand()*1.5,0,Math.PI*2);ctx.fill();}
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  const repeat=["chiffon","organza","embroidery"].includes(kind)?10:kind==="denim"?14:["cotton","satin","silk","velvet"].includes(kind)?6:20;
  texture.repeat.set(kind==="sheer"?8:repeat,kind==="sheer"?8:repeat);
  return texture;
}

const originalGeometry = new WeakMap();
const originalCordGeometry = new WeakMap();

function smoothRange(value, start, end) {
  const t=THREE.MathUtils.clamp((value-start)/Math.max(1e-6,end-start),0,1);
  return t*t*(3-2*t);
}

// Cup construction is shaped in UV space instead of simply scaling the same mesh.
// The top and lower hems are held in place so the bra does not pull away from its straps
// or develop a jagged, moving edge when a style or fit slider changes.
function deformCup(mesh, profile, fit) {
  if(!originalGeometry.has(mesh)) originalGeometry.set(mesh,mesh.geometry.clone());
  const source=originalGeometry.get(mesh), geometry=source.clone();
  const pos=geometry.getAttribute("position"), uv=geometry.getAttribute("uv");
  if(!uv){geometry.dispose();return;}
  const normal=source.getAttribute("normal");
  let minU=Infinity,maxU=-Infinity,minV=Infinity,maxV=-Infinity;
  for(let i=0;i<uv.count;i++){
    minU=Math.min(minU,uv.getX(i));maxU=Math.max(maxU,uv.getX(i));
    minV=Math.min(minV,uv.getY(i));maxV=Math.max(maxV,uv.getY(i));
  }
  const box=new THREE.Box3().setFromBufferAttribute(source.getAttribute("position"));
  const center=box.getCenter(new THREE.Vector3());
  const width=Number(profile.width??1), depth=Number(profile.depth??1), height=Number(profile.height??1);
  for(let i=0;i<pos.count;i++){
    const u=THREE.MathUtils.clamp((uv.getX(i)-minU)/Math.max(1e-6,maxU-minU),0,1);
    const v=THREE.MathUtils.clamp((uv.getY(i)-minV)/Math.max(1e-6,maxV-minV),0,1);
    const across=Math.max(0,Math.sin(Math.PI*u));
    const centreLine=Math.exp(-Math.pow((u-.5)/.22,2));
    const upperEdge=Math.pow(v,2)*across;
    const lowerEdge=Math.pow(1-v,1.25)*across;
    const hemSafe=smoothRange(v,.025,.14)*smoothRange(1-v,.025,.14);
    const lowerCup=lowerEdge*hemSafe;
    const upperCup=upperEdge*hemSafe;
    const innerLower=lowerCup*centreLine;
    const outerLower=lowerCup*Math.pow(Math.abs(u-.5)*2,1.35);
    const paddingMask=Math.pow(across,.85)*Math.pow(Math.max(0,Math.sin(Math.PI*v)),.9);
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    // Correct axis mapping: Y is vertical cup height; Z is forward projection/depth.
    let nx=center.x+(x-center.x)*(1+(width-1)*hemSafe);
    let ny=center.y+(y-center.y)*(1+(height-1)*hemSafe);
    let nz=center.z+(z-center.z)*(1+(depth-1)*hemSafe);
    ny += Number(profile.topLift??0)*upperCup;
    ny -= Number(profile.centerDip??0)*upperCup*centreLine;
    ny -= Number(profile.lowerDrop??0)*lowerCup;
    ny += Number(profile.supportLift??0)*lowerCup;
    ny += fit.lift*.026*lowerCup;
    ny += (fit.coverage-.5)*.052*upperCup;
    const normalBulge =
      Number(profile.lowerBulge??0)*lowerCup +
      Number(profile.innerPush??0)*innerLower +
      Number(profile.outerSupport??0)*outerLower +
      Number(profile.upperFullness??0)*upperCup +
      fit.padding*.014*paddingMask;
    if(normal && normal.count===pos.count){
      nx += normal.getX(i)*normalBulge;
      ny += normal.getY(i)*normalBulge;
      nz += normal.getZ(i)*normalBulge;
    } else {
      nz += normalBulge;
    }
    pos.setXYZ(i,nx,ny,nz);
  }
  pos.needsUpdate=true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const previous=mesh.geometry;
  mesh.geometry=geometry;
  if(previous!==source) previous.dispose();
}

// Strap/band width changes now taper to zero at each end. Moving an open tube's end
// vertices along their normals was the cause of visible gaps at cup attachments.
function deformCord(mesh, factor) {
  if(!originalCordGeometry.has(mesh)) originalCordGeometry.set(mesh,mesh.geometry.clone());
  const source=originalCordGeometry.get(mesh), geometry=source.clone();
  const position=geometry.getAttribute("position"), normal=source.getAttribute("normal");
  if(!normal){geometry.dispose();return;}
  const box=new THREE.Box3().setFromBufferAttribute(source.getAttribute("position"));
  const size=box.getSize(new THREE.Vector3());
  const axis=[0,1,2].reduce((best,candidate)=>size.getComponent(candidate)>size.getComponent(best)?candidate:best,0);
  const extent=Math.max(1e-6,size.getComponent(axis));
  const min=box.min.getComponent(axis);
  const radiusDelta=(THREE.MathUtils.clamp(factor,0.7,1.7)-1)*0.0030;
  const coordinate=i=>axis===0?position.getX(i):axis===1?position.getY(i):position.getZ(i);
  for(let i=0;i<position.count;i++){
    const t=THREE.MathUtils.clamp((coordinate(i)-min)/extent,0,1);
    const endFade=smoothRange(Math.min(t,1-t),.02,.20);
    const delta=radiusDelta*endFade;
    position.setXYZ(
      i,
      position.getX(i)+normal.getX(i)*delta,
      position.getY(i)+normal.getY(i)*delta,
      position.getZ(i)+normal.getZ(i)*delta
    );
  }
  position.needsUpdate=true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const previous=mesh.geometry;
  mesh.geometry=geometry;
  if(previous!==source)previous.dispose();
}


function garmentPanelGeometry(bodyMesh, coverage) {
  const source=bodyMesh.geometry;
  const position=source.getAttribute("position"),normal=source.getAttribute("normal");
  const skinIndex=source.getAttribute("skinIndex"),skinWeight=source.getAttribute("skinWeight");
  if(!position||!normal||!skinIndex||!skinWeight)return null;
  if(!source.boundingBox)source.computeBoundingBox();
  const bounds=source.boundingBox,minY=bounds.min.y,maxY=bounds.max.y;
  const span=Math.max(1e-5,maxY-minY),low=minY+span*coverage.lower;
  const upperAt=(x,z)=>{
    const radius=Math.max(1e-6,Math.hypot(x,z));
    const side=Math.abs(x)/radius,frontBack=Math.abs(z)/radius;
    return minY+span*THREE.MathUtils.clamp(
      coverage.upper+(coverage.sideLift??0)*side-(coverage.neckDrop??0)*frontBack,
      coverage.lower+0.04,0.94
    );
  };

  // Keep each source triangle's winding, but clip it against the actual lower hem
  // and curved neckline. Intersections are interpolated along triangle edges, so
  // no coarse source triangle can poke through the garment boundary.
  function readVertex(index){
    return {
      p:[position.getX(index),position.getY(index),position.getZ(index)],
      n:[normal.getX(index),normal.getY(index),normal.getZ(index)],
      bones:[0,1,2,3].map(i=>skinIndex.getComponent(index,i)),
      weights:[0,1,2,3].map(i=>skinWeight.getComponent(index,i)),
    };
  }
  function mixVertex(a,b,t){
    const p=a.p.map((v,i)=>v+(b.p[i]-v)*t);
    const n=a.n.map((v,i)=>v+(b.n[i]-v)*t);
    const length=Math.hypot(...n)||1;
    for(let i=0;i<3;i++)n[i]/=length;
    const merged=new Map();
    for(let i=0;i<4;i++){
      const wa=a.weights[i]*(1-t),wb=b.weights[i]*t;
      if(wa>1e-8)merged.set(a.bones[i],(merged.get(a.bones[i])??0)+wa);
      if(wb>1e-8)merged.set(b.bones[i],(merged.get(b.bones[i])??0)+wb);
    }
    const influences=[...merged.entries()].sort((x,y)=>y[1]-x[1]).slice(0,4);
    const total=influences.reduce((sum,item)=>sum+item[1],0)||1;
    const bones=[0,0,0,0],weights=[0,0,0,0];
    influences.forEach(([bone,weight],i)=>{bones[i]=bone;weights[i]=weight/total;});
    return {p,n,bones,weights};
  }
  function clipPolygon(poly,valueAt){
    if(!poly.length)return poly;
    const clipped=[];
    let previous=poly[poly.length-1],previousValue=valueAt(previous);
    let previousInside=previousValue>=-1e-9;
    for(const current of poly){
      const currentValue=valueAt(current),currentInside=currentValue>=-1e-9;
      if(currentInside!==previousInside){
        let lo=0,hi=1;
        for(let step=0;step<20;step++){
          const t=(lo+hi)*0.5;
          const point={p:previous.p.map((value,axis)=>value+(current.p[axis]-value)*t)};
          const middleInside=valueAt(point)>=0;
          if(middleInside===previousInside)lo=t;else hi=t;
        }
        clipped.push(mixVertex(previous,current,(lo+hi)*0.5));
      }
      if(currentInside)clipped.push(current);
      previous=current;previousValue=currentValue;previousInside=currentInside;
    }
    return clipped;
  }

  const sourceIndex=source.index,indexCount=sourceIndex?sourceIndex.count:position.count;
  const positions=[],normals=[],uvs=[],boneIndices=[],boneWeights=[];
  const pushVertex=vertex=>{
    const [x,y,z]=vertex.p,[nx,ny,nz]=vertex.n;
    positions.push(x+nx*coverage.offset,y+ny*coverage.offset,z+nz*coverage.offset);
    normals.push(nx,ny,nz);
    uvs.push(Math.atan2(x,z)/(Math.PI*2)+0.5,
      THREE.MathUtils.clamp((y-low)/Math.max(1e-5,upperAt(x,z)-low),0,1));
    boneIndices.push(...vertex.bones);
    boneWeights.push(...vertex.weights);
  };
  for(let i=0;i+2<indexCount;i+=3){
    const a=sourceIndex?sourceIndex.getX(i):i;
    const b=sourceIndex?sourceIndex.getX(i+1):i+1;
    const c=sourceIndex?sourceIndex.getX(i+2):i+2;
    let polygon=[readVertex(a),readVertex(b),readVertex(c)];
    polygon=clipPolygon(polygon,vertex=>vertex.p[1]-low);
    polygon=clipPolygon(polygon,vertex=>upperAt(vertex.p[0],vertex.p[2])-vertex.p[1]);
    if(polygon.length<3)continue;
    for(let k=1;k<polygon.length-1;k++){
      const tri=[polygon[0],polygon[k],polygon[k+1]];
      const ab=tri[1].p.map((v,j)=>v-tri[0].p[j]),ac=tri[2].p.map((v,j)=>v-tri[0].p[j]);
      const area=Math.hypot(
        ab[1]*ac[2]-ab[2]*ac[1],
        ab[2]*ac[0]-ab[0]*ac[2],
        ab[0]*ac[1]-ab[1]*ac[0]
      );
      if(area<1e-10)continue;
      tri.forEach(pushVertex);
    }
  }
  if(positions.length<9)return null;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute("normal",new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
  geometry.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(boneIndices,4));
  geometry.setAttribute("skinWeight",new THREE.Float32BufferAttribute(boneWeights,4));
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  geometry.userData={wardrobeGenerated:true,clippedAtPatternBoundary:true};
  return geometry;
}

function ensureClothingMeshes(model) {
  if(model.getObjectByName?.("garment_sports-bra"))return;
  const body=model.getObjectByName?.("body");
  if(!body?.geometry||!body.parent)return;
  for(const style of CLOTHING_STYLES){
    const geometry=garmentPanelGeometry(body,CLOTHING_COVERAGE[style.id]);
    if(!geometry)continue;
    const garment=body.clone(false);
    garment.name="garment_"+style.id;
    garment.geometry=geometry;
    garment.material=Array.isArray(body.material)?body.material.map(item=>item.clone()):body.material?.clone();
    garment.frustumCulled=false;garment.castShadow=false;garment.receiveShadow=true;
    garment.userData={...garment.userData,wardrobeGenerated:true,garmentId:style.id};
    body.parent.add(garment);
  }
}

export function applyWardrobe(model, config, appearance, materialFor, adultDetailsEnabled=false) {
  ensureClothingMeshes(model);
  const category=config.category==="clothing"?"clothing":"bras";
  const garmentId=CLOTHING_STYLES.some(item=>item.id===config.garment)?config.garment:CLOTHING_STYLES[0].id;
  const requestedStyle=BRA_STYLES.find(item=>item.id===config.style)??BRA_STYLES[0];
  const style=requestedStyle.adultOnly&&!adultDetailsEnabled?BRA_STYLES[0]:requestedStyle;
  const bare=Boolean(category==="bras"&&style.bare&&adultDetailsEnabled);
  const fabric=FABRICS.find(item=>item.id===config.fabric)??FABRICS[0];
  const fit={
    padding:THREE.MathUtils.clamp(Number(config.padding??style.fit?.padding??0),0,1),
    lift:THREE.MathUtils.clamp(Number(config.lift??style.fit?.lift??0),0,1),
    coverage:THREE.MathUtils.clamp(Number(config.coverage??style.fit?.coverage??0.5),0,1),
    strapWidth:THREE.MathUtils.clamp(Number(config.strapWidth??style.fit?.strapWidth??1),0.7,1.7),
    bandWidth:THREE.MathUtils.clamp(Number(config.bandWidth??style.fit?.bandWidth??1),0.7,1.7),
    underwire:Boolean(config.underwire??style.fit?.underwire??false),
  };
  model.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.frustumCulled=false;
    const isCup=mesh.name==="cup_left"||mesh.name==="cup_right";
    const isGarment=mesh.name.startsWith("garment_");
    const isBraCloth=["cup_left","cup_right","ties","bands"].includes(mesh.name);
    const isCloth=isBraCloth||isGarment;
    // No Bra must remove not only the garment draw calls but also their
    // contribution to the stage shadow map. This avoids cup-shaped ghost shadows.
    mesh.castShadow=isGarment?(category==="clothing"&&mesh.name==="garment_"+garmentId):!(bare&&isBraCloth||category==="clothing"&&isBraCloth);
    mesh.receiveShadow=true;
    const isAdultDetail=mesh.name.startsWith("adult_areola_")||mesh.name.startsWith("adult_nipple_");
    if(isCup&&!bare)deformCup(mesh,style.profile,fit);
    if(mesh.name==="ties"&&!bare)deformCord(mesh,fit.strapWidth);
    if(mesh.name==="bands"&&!bare)deformCord(mesh,fit.bandWidth);
    if(isBraCloth)mesh.visible=category==="bras"&&!bare&&(mesh.name!=="ties"||style.straps);
    if(isGarment)mesh.visible=category==="clothing"&&!bare&&mesh.name==="garment_"+garmentId;
    if(isAdultDetail)mesh.visible=adultDetailsEnabled&&(["sheer","mesh","lace"].includes(fabric.id)||bare);
    const previousMaterial=mesh.material;
    mesh.material=materialFor(mesh,appearance,{
      ...config,
      isCloth,
      panelType:isGarment?mesh.userData.garmentId:null,
      fabric,
      trimColor:config.trim,
      alphaMap:["lace","mesh","sheer"].includes(fabric.pattern)?patternTexture(fabric.pattern):null,
      bumpMap:["ribbed","glitter","sheer","denim","leather","chiffon","jersey","wool","organza","suede","embroidered","cotton","satin","silk","velvet"].includes(fabric.pattern)?patternTexture(fabric.pattern):null,
      opacity:fabric.adjustableOpacity?config.opacity:fabric.opacity,
    });
    if(previousMaterial && previousMaterial!==mesh.material) {
      previousMaterial.alphaMap?.dispose();
      previousMaterial.bumpMap?.dispose();
      previousMaterial.dispose();
    }
  });
}

function readSaved(){
  try{return JSON.parse(localStorage.getItem("booblab.savedLooks.v1")??"[]");}
  catch{return [];}
}
function writeSaved(items){localStorage.setItem("booblab.savedLooks.v1",JSON.stringify(items));}

export function mountWardrobe({onChange,getSnapshot,onLoadSnapshot,isAdultMode=()=>false}){
  const dialog=document.getElementById("wardrobe-card"),open=document.getElementById("wardrobe-open"),close=document.getElementById("wardrobe-close");
  const styleList=document.getElementById("bra-style-list"),clothingList=document.getElementById("clothing-style-list");
  const categoryList=document.getElementById("wardrobe-category-list"),colourList=document.getElementById("colour-list"),fabricList=document.getElementById("fabric-list");
  const colourInput=document.getElementById("custom-colour"),opacityInput=document.getElementById("sheer-opacity"),opacityRow=document.getElementById("sheer-opacity-row");
  const fitControls=document.getElementById("fit-controls"),trimInput=document.getElementById("trim-colour"),savedSelect=document.getElementById("saved-look-list");
  const savedName=document.getElementById("saved-look-name"),saveButton=document.getElementById("save-look"),duplicateButton=document.getElementById("duplicate-look");
  const loadButton=document.getElementById("load-look"),deleteButton=document.getElementById("delete-look");
  let config={...DEFAULT_WARDROBE},adultMode=Boolean(isAdultMode()),saved=readSaved();
  const changed=()=>onChange({...config});
  function fitForStyle(style){return {...FIT_DEFAULTS,...(style.fit??{})};}
  function selectedFabricName(){return (FABRICS.find(item=>item.id===config.fabric)??FABRICS[0]).name;}
  function selectedItemName(){return config.category==="clothing"?(CLOTHING_STYLES.find(item=>item.id===config.garment)??CLOTHING_STYLES[0]).name:(BRA_STYLES.find(item=>item.id===config.style)??BRA_STYLES[0]).name;}
  function updateStatus(prefix="Selected"){document.getElementById("wardrobe-status").textContent=prefix+": "+selectedItemName()+" · "+selectedFabricName();}
  function syncFitControls(){
    for(const [key,id] of [["padding","bra-padding"],["lift","bra-lift"],["coverage","bra-coverage"],["strapWidth","bra-strap-width"],["bandWidth","bra-band-width"]]){
      const input=document.getElementById(id),output=document.getElementById(id+"-value");input.value=String(config[key]);output.textContent=Math.round(config[key]*100)+"%";
    }
    document.getElementById("bra-underwire").checked=Boolean(config.underwire);trimInput.value=config.trim;
  }
  function renderCategory(){
    for(const button of categoryList.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.category===config.category));
    const bras=config.category==="bras";
    document.getElementById("bra-style-heading").textContent=bras?"Bra styles · "+BRA_STYLES.filter(item=>!item.adultOnly||adultMode).length+" options":"Clothing · "+CLOTHING_STYLES.length+" options";
    styleList.hidden=!bras;clothingList.hidden=bras;fitControls.hidden=!bras||config.style==="no-bra";
    document.getElementById("category-description").textContent=bras
      ?"Choose a bra construction, then tune its fit. No Bra appears only when 18+ Details is enabled."
      :"Choose a torso-covering garment. These garments are separate skinned meshes that follow the selected model.";
  }
  function renderStyles(){
    styleList.replaceChildren();
    for(const style of BRA_STYLES.filter(item=>!item.adultOnly||adultMode)){
      const button=document.createElement("button");button.type="button";button.className="wardrobe-option";button.textContent=style.name;
      button.dataset.styleId=style.id;button.setAttribute("aria-pressed",String(config.style===style.id));button.title=style.description;
      button.addEventListener("click",()=>{config.style=style.id;if(!style.adultOnly)Object.assign(config,fitForStyle(style));renderStyles();syncFitControls();renderFabrics();renderCategory();updateStatus();changed();});
      styleList.append(button);
    }
    clothingList.replaceChildren();
    for(const garment of CLOTHING_STYLES){
      const button=document.createElement("button");button.type="button";button.className="wardrobe-option";button.textContent=garment.name;
      button.dataset.garmentId=garment.id;button.setAttribute("aria-pressed",String(config.garment===garment.id));button.title=garment.description;
      button.addEventListener("click",()=>{config.garment=garment.id;renderStyles();updateStatus();changed();});
      clothingList.append(button);
    }
    const bare=config.category==="bras"&&config.style==="no-bra";
    colourList.previousElementSibling.hidden=bare;colourList.hidden=bare;document.getElementById("colour-tools").hidden=bare;
    fabricList.previousElementSibling.hidden=bare;fabricList.hidden=bare;
    opacityRow.hidden=bare||!Boolean(FABRICS.find(item=>item.id===config.fabric)?.adjustableOpacity);
    renderCategory();
  }
  function renderColours(){
    colourList.replaceChildren();
    for(const [name,value] of COLOURS){
      const button=document.createElement("button");button.type="button";button.className="colour-swatch";button.style.setProperty("--swatch",value);
      button.setAttribute("aria-label",name);button.title=name;button.dataset.colour=value;button.setAttribute("aria-pressed",String(config.colour.toLowerCase()===value.toLowerCase()));
      button.addEventListener("click",()=>{config.colour=value;colourInput.value=value;renderColours();changed();updateStatus("Colour");});colourList.append(button);
    }
  }
  function renderFabrics(){
    fabricList.replaceChildren();
    for(const fabric of FABRICS){
      const button=document.createElement("button");button.type="button";button.className="fabric-option";button.textContent=fabric.name;
      button.dataset.fabricId=fabric.id;button.title=fabric.name;button.setAttribute("aria-pressed",String(config.fabric===fabric.id));
      button.addEventListener("click",()=>{const previous=config.fabric;config.fabric=fabric.id;opacityRow.hidden=!fabric.adjustableOpacity;
        if(fabric.adjustableOpacity&&!FABRICS.find(item=>item.id===previous)?.adjustableOpacity)config.opacity=fabric.opacity;
        renderFabrics();changed();updateStatus("Fabric");});
      fabricList.append(button);
    }
    const selected=FABRICS.find(item=>item.id===config.fabric)??FABRICS[0];
    opacityRow.hidden=(config.category==="bras"&&config.style==="no-bra")||!selected.adjustableOpacity;
    opacityInput.value=String(config.opacity);document.getElementById("sheer-opacity-value").textContent=Math.round(config.opacity*100)+"%";
  }
  function updateSavedActions(){const has=saved.some(item=>item.id===savedSelect.value);deleteButton.disabled=!has;loadButton.disabled=!has;duplicateButton.disabled=!has;}
  function refreshSaved(selectedId=""){
    saved=readSaved();savedSelect.replaceChildren();const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Choose a saved look";savedSelect.append(placeholder);
    for(const item of saved){const option=document.createElement("option");option.value=item.id;option.textContent=item.name;savedSelect.append(option);}
    savedSelect.value=selectedId;updateSavedActions();
  }
  for(const button of categoryList.querySelectorAll("button"))button.addEventListener("click",()=>{
    const category=button.dataset.category;if(category!=="bras"&&category!=="clothing")return;
    config.category=category;if(category==="clothing"&&config.style==="no-bra")config.style=DEFAULT_WARDROBE.style;
    renderStyles();renderColours();renderFabrics();syncFitControls();updateStatus();changed();
  });
  open.addEventListener("click",()=>dialog.showModal());close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  trimInput.addEventListener("input",()=>{config.trim=trimInput.value;changed();});
  for(const [key,id] of [["padding","bra-padding"],["lift","bra-lift"],["coverage","bra-coverage"],["strapWidth","bra-strap-width"],["bandWidth","bra-band-width"]]){
    document.getElementById(id).addEventListener("input",event=>{config[key]=Number(event.currentTarget.value);document.getElementById(id+"-value").textContent=Math.round(config[key]*100)+"%";changed();});
  }
  document.getElementById("bra-underwire").addEventListener("change",event=>{config.underwire=event.currentTarget.checked;changed();});
  colourInput.addEventListener("input",()=>{config.colour=colourInput.value;renderColours();changed();});
  opacityInput.addEventListener("input",()=>{config.opacity=Number(opacityInput.value);document.getElementById("sheer-opacity-value").textContent=Math.round(config.opacity*100)+"%";changed();});
  saveButton.addEventListener("click",()=>{const name=savedName.value.trim();if(!name){savedName.focus();return;}saved.unshift({id:crypto.randomUUID(),name,snapshot:getSnapshot()});saved=saved.slice(0,40);writeSaved(saved);refreshSaved(saved[0].id);});
  duplicateButton.addEventListener("click",()=>{const item=saved.find(x=>x.id===savedSelect.value);if(!item)return;const name=savedName.value.trim()||item.name+" copy";saved.unshift({id:crypto.randomUUID(),name,snapshot:structuredClone(item.snapshot)});writeSaved(saved);refreshSaved(saved[0].id);});
  loadButton.addEventListener("click",async()=>{const item=saved.find(x=>x.id===savedSelect.value);if(!item)return;await onLoadSnapshot(item.snapshot);dialog.close();});
  deleteButton.addEventListener("click",()=>{saved=saved.filter(x=>x.id!==savedSelect.value);writeSaved(saved);refreshSaved();});
  savedSelect.addEventListener("change",updateSavedActions);
  renderStyles();renderColours();renderFabrics();syncFitControls();refreshSaved();updateStatus();
  return {
    getConfig:()=>({...config}),
    setAdultMode(enabled){adultMode=Boolean(enabled);let reset=false;if(!adultMode&&config.style==="no-bra"){config.style=DEFAULT_WARDROBE.style;reset=true;}renderStyles();if(reset)changed();},
    setConfig(next){
      config={...DEFAULT_WARDROBE,...next};config.category=config.category==="clothing"?"clothing":"bras";
      if(config.style==="no-bra"&&!adultMode)config.style=DEFAULT_WARDROBE.style;
      if(!CLOTHING_STYLES.some(item=>item.id===config.garment))config.garment=DEFAULT_WARDROBE.garment;
      const selectedStyle=BRA_STYLES.find(item=>item.id===config.style)??BRA_STYLES[0];
      for(const [key,value] of Object.entries(fitForStyle(selectedStyle)))if(next[key]===undefined)config[key]=value;
      config.opacity=THREE.MathUtils.clamp(Number(config.opacity??0.68),0.42,0.92);
      config.padding=THREE.MathUtils.clamp(Number(config.padding),0,1);config.lift=THREE.MathUtils.clamp(Number(config.lift),0,1);
      config.coverage=THREE.MathUtils.clamp(Number(config.coverage),0,1);config.strapWidth=THREE.MathUtils.clamp(Number(config.strapWidth),0.7,1.7);
      config.bandWidth=THREE.MathUtils.clamp(Number(config.bandWidth),0.7,1.7);
      config.trim=/^#[0-9a-f]{6}$/i.test(config.trim)?config.trim:DEFAULT_WARDROBE.trim;
      colourInput.value=config.colour;renderStyles();renderColours();renderFabrics();syncFitControls();updateStatus();changed();
    },
  };
}
