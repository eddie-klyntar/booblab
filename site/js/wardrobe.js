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
  {id:"cotton",name:"Cotton",roughness:0.94,sheen:0.04,sheenRoughness:0.92,opacity:1,metalness:0,bumpScale:0.00062,textureRepeat:9,roughnessScale:1.04,surface:"cotton",pattern:"cotton"},
  {id:"satin",name:"Satin",roughness:0.30,sheen:0.58,sheenRoughness:0.26,opacity:1,metalness:0,bumpScale:0.00013,textureRepeat:13,roughnessScale:0.82,clearcoat:0.10,clearcoatRoughness:0.42,surface:"satin",pattern:"satin"},
  {id:"silk",name:"Silk",roughness:0.39,sheen:0.68,sheenRoughness:0.22,opacity:1,metalness:0,bumpScale:0.00009,textureRepeat:18,roughnessScale:0.92,clearcoat:0.035,clearcoatRoughness:0.48,surface:"silk",pattern:"silk"},
  {id:"velvet",name:"Velvet",roughness:0.96,sheen:0.72,sheenRoughness:0.88,opacity:1,metalness:0,bumpScale:0.00048,textureRepeat:7,roughnessScale:1.08,surface:"velvet",pattern:"velvet"},
  {id:"lace",name:"Lace",roughness:0.86,sheen:0.16,sheenRoughness:0.86,opacity:0.96,metalness:0,bumpScale:0.00072,textureRepeat:16,roughnessScale:1.06,surface:"lace",pattern:"lace"},
  {id:"mesh",name:"Mesh",roughness:0.77,sheen:0.10,sheenRoughness:0.82,opacity:0.76,metalness:0,bumpScale:0.00042,textureRepeat:24,roughnessScale:1.02,surface:"mesh",pattern:"mesh"},
  {id:"sheer",name:"Sheer / transparent",roughness:0.72,sheen:0.34,sheenRoughness:0.56,opacity:0.68,metalness:0,bumpScale:0.00011,textureRepeat:22,roughnessScale:0.94,transparent:true,adjustableOpacity:true,surface:"sheer",pattern:"sheer"},
  {id:"metallic",name:"Metallic",roughness:0.28,sheen:0.12,sheenRoughness:0.34,opacity:1,metalness:0.92,bumpScale:0.000045,textureRepeat:30,roughnessScale:0.72,clearcoat:0.08,clearcoatRoughness:0.38,surface:"metallic",pattern:"metallic"},
  {id:"ribbed",name:"Ribbed knit",roughness:0.92,sheen:0.08,sheenRoughness:0.9,opacity:1,metalness:0,bumpScale:0.00105,textureRepeat:6,roughnessScale:1.08,surface:"ribbed",pattern:"ribbed"},
  {id:"glitter",name:"Glitter",roughness:0.46,sheen:0.42,sheenRoughness:0.3,opacity:1,metalness:0.32,bumpScale:0.00024,textureRepeat:20,roughnessScale:0.9,clearcoat:0.24,clearcoatRoughness:0.28,surface:"glitter",pattern:"glitter"},
  {id:"denim",name:"Denim",roughness:0.97,sheen:0.025,sheenRoughness:0.98,opacity:1,metalness:0,bumpScale:0.00088,textureRepeat:15,roughnessScale:1.12,surface:"denim",pattern:"denim"},
  {id:"leather",name:"Leather",roughness:0.44,sheen:0.22,sheenRoughness:0.42,opacity:1,metalness:0,bumpScale:0.00032,textureRepeat:10,roughnessScale:0.92,clearcoat:0.18,clearcoatRoughness:0.5,surface:"leather",pattern:"leather"},
  {id:"chiffon",name:"Chiffon",roughness:0.79,sheen:0.28,sheenRoughness:0.7,opacity:0.84,metalness:0,bumpScale:0.000085,textureRepeat:26,roughnessScale:0.96,transparent:true,adjustableOpacity:true,surface:"chiffon",pattern:"chiffon"},
  {id:"jersey",name:"Jersey knit",roughness:0.9,sheen:0.08,sheenRoughness:0.9,opacity:1,metalness:0,bumpScale:0.00058,textureRepeat:18,roughnessScale:1.05,surface:"jersey",pattern:"jersey"},
  {id:"wool",name:"Wool knit",roughness:0.99,sheen:0.025,sheenRoughness:0.98,opacity:1,metalness:0,bumpScale:0.0012,textureRepeat:9,roughnessScale:1.12,surface:"wool",pattern:"wool"},
  {id:"organza",name:"Organza",roughness:0.54,sheen:0.62,sheenRoughness:0.34,opacity:0.82,metalness:0,bumpScale:0.00014,textureRepeat:22,roughnessScale:0.82,transparent:true,adjustableOpacity:true,surface:"organza",pattern:"organza"},
  {id:"suede",name:"Suede",roughness:0.99,sheen:0.02,sheenRoughness:0.98,opacity:1,metalness:0,bumpScale:0.0005,textureRepeat:12,roughnessScale:1.12,surface:"suede",pattern:"suede"},
  {id:"embroidered",name:"Embroidery",roughness:0.82,sheen:0.24,sheenRoughness:0.72,opacity:1,metalness:0,bumpScale:0.00095,textureRepeat:9,roughnessScale:1.02,surface:"embroidered",pattern:"embroidered"},
];

export const CLOTHING_STYLES = [
  {id:"sports-bra",name:"Sports bra · full coverage",description:"High-coverage compression panel with a defined support band; torso-only, no sleeves."},
  {id:"crop-top",name:"Fitted crop top",description:"Close-fitting short torso panel; sleeveless and fitted to the available body surface."},
  {id:"tank-top",name:"Sleeveless tank top",description:"Longer torso coverage with a simple high front neckline."},
];
const CLOTHING_COVERAGE = {
  "sports-bra": {lower:0.22,upper:0.84,sideLift:0.07,neckDrop:0.10,offset:0.0032,neckCurve:1.0,hemSide:0.006},
  "crop-top": {lower:0.09,upper:0.90,sideLift:0.03,neckDrop:0.075,offset:0.0030,neckCurve:0.9},
  "tank-top": {lower:0.035,upper:0.92,sideLift:0.025,neckDrop:0.075,offset:0.0028,neckCurve:0.9},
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

function patternTexture(kind, channel="alpha", repeatOverride=null) {
  const size=256,canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,size,size);
  if(kind==="cotton"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    const pitch=10;
    for(let y=0;y<size;y+=pitch)for(let x=0;x<size;x+=pitch){
      const offset=(Math.floor(y/pitch)%2)*pitch*.5;
      ctx.strokeStyle="rgba(255,255,255,.24)";ctx.lineWidth=2.2;
      ctx.beginPath();ctx.moveTo(x+offset,y+pitch*.5);ctx.lineTo(x+offset+pitch*.62,y+pitch*.5);ctx.stroke();
      ctx.strokeStyle="rgba(0,0,0,.20)";ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(x+pitch*.5,y);ctx.lineTo(x+pitch*.5,y+pitch*.58);ctx.stroke();
    }
    ctx.strokeStyle="rgba(255,255,255,.10)";ctx.lineWidth=1;
    for(let y=3;y<size;y+=29){ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(size*.45,y+1.2,size,y-.8);ctx.stroke();}
  } else if(kind==="satin"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    for(let x=0;x<size;x+=8){
      const highlight=0.12+(Math.sin(x*.11)*.5+.5)*.16;
      ctx.strokeStyle=`rgba(255,255,255,${highlight})`;ctx.lineWidth=3.2;
      ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+4,80,x-3,176,x+2,size);ctx.stroke();
      ctx.strokeStyle="rgba(0,0,0,.10)";ctx.lineWidth=1.3;
      ctx.beginPath();ctx.moveTo(x+3,0);ctx.lineTo(x+5,size);ctx.stroke();
    }
    ctx.strokeStyle="rgba(255,255,255,.08)";ctx.lineWidth=1;
    for(let y=16;y<size;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y+5);ctx.stroke();}
  } else if(kind==="silk"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=1;
    for(let i=-size;i<size*2;i+=5){ctx.beginPath();ctx.moveTo(i,0);ctx.bezierCurveTo(i+7,80,i-5,170,i+3,size);ctx.stroke();}
    ctx.strokeStyle="rgba(0,0,0,.09)";ctx.lineWidth=1;
    for(let i=-size;i<size*2;i+=11){ctx.beginPath();ctx.moveTo(i+3,0);ctx.lineTo(i-2,size);ctx.stroke();}
    ctx.fillStyle="rgba(255,255,255,.08)";
    for(let i=0;i<70;i++){const x=(i*73)%size,y=(i*139)%size;ctx.beginPath();ctx.ellipse(x,y,3.5,.7,.3,0,Math.PI*2);ctx.fill();}
  } else if(kind==="velvet"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    for(let y=-12;y<size+12;y+=3){ctx.strokeStyle=y%2?"rgba(255,255,255,.10)":"rgba(0,0,0,.08)";ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y+5);ctx.stroke();}
    let seed=9173;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<3600;i++){const x=rand()*size,y=rand()*size;ctx.strokeStyle=rand()>.5?"rgba(255,255,255,.10)":"rgba(0,0,0,.11)";ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*2-1,y+1+rand()*3);ctx.stroke();}
  } else if(kind==="lace"){
    ctx.strokeStyle="rgba(255,255,255,.92)";ctx.fillStyle="rgba(255,255,255,.46)";ctx.lineWidth=3;
    for(let y=0;y<size;y+=32)for(let x=0;x<size;x+=32){
      ctx.beginPath();ctx.arc(x+16,y+16,10,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+16,y+2);ctx.lineTo(x+30,y+16);ctx.lineTo(x+16,y+30);ctx.lineTo(x+2,y+16);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(x+16,y+16,3,0,Math.PI*2);ctx.fill();
    }
  } else if(kind==="mesh"){
    ctx.strokeStyle="rgba(255,255,255,.94)";ctx.lineWidth=1.8;
    for(let x=-size;x<size*2;x+=14){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+size,size);ctx.stroke();ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-size,size);ctx.stroke();}
  } else if(kind==="sheer"){
    ctx.strokeStyle="rgba(255,255,255,.70)";ctx.lineWidth=.8;
    for(let i=-size;i<size*2;i+=9){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+size,size);ctx.stroke();ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-size,size);ctx.stroke();}
    ctx.strokeStyle="rgba(255,255,255,.34)";ctx.lineWidth=.8;
    for(let x=0;x<size;x+=18){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,size);ctx.stroke();}
  } else if(kind==="metallic"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    for(let y=0;y<size;y+=3){const a=.06+((Math.sin(y*.17)*.5+.5)*.13);ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y+((y%7)-3)*.08);ctx.stroke();}
    ctx.strokeStyle="rgba(0,0,0,.14)";ctx.lineWidth=1;
    for(let y=4;y<size;y+=13){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y);ctx.stroke();}
  } else if(kind==="ribbed"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    for(let x=0;x<size;x+=7){ctx.fillStyle="rgba(255,255,255,.22)";ctx.fillRect(x,0,2.4,size);ctx.fillStyle="rgba(0,0,0,.22)";ctx.fillRect(x+3.4,0,2.1,size);}
  } else if(kind==="glitter"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    let seed=8123;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<1300;i++){
      const radius=.35+Math.pow(rand(),3)*2.2,x=rand()*size,y=rand()*size;
      ctx.fillStyle=rand()>.45?"rgba(255,255,255,.95)":"rgba(0,0,0,.48)";
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
      if(radius>1.8){ctx.strokeStyle="rgba(255,255,255,.52)";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x-radius*2,y);ctx.lineTo(x+radius*2,y);ctx.moveTo(x,y-radius*2);ctx.lineTo(x,y+radius*2);ctx.stroke();}
    }
  } else if(kind==="denim"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    for(let y=-size;y<size*2;y+=6){
      ctx.strokeStyle="rgba(255,255,255,.27)";ctx.lineWidth=2.1;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y-size*.58);ctx.stroke();
      ctx.strokeStyle="rgba(0,0,0,.24)";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,y+2);ctx.lineTo(size,y-size*.58+2);ctx.stroke();
    }
    ctx.strokeStyle="rgba(255,255,255,.10)";ctx.lineWidth=1;
    for(let x=0;x<size;x+=19){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+2,size);ctx.stroke();}
  } else if(kind==="leather"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    let seed=31991;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<2600;i++){
      const alpha=.05+rand()*.22;ctx.fillStyle=(rand()>.5?"rgba(255,255,255,":"rgba(0,0,0,")+alpha+")";
      ctx.beginPath();ctx.ellipse(rand()*size,rand()*size,.35+rand()*2.4,.25+rand()*1.7,rand()*Math.PI,0,Math.PI*2);ctx.fill();
    }
    ctx.strokeStyle="rgba(255,255,255,.12)";ctx.lineWidth=1;
    for(let y=12;y<size;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.quadraticCurveTo(size*.5,y+5,size,y-3);ctx.stroke();}
  } else if(kind==="chiffon" || kind==="organza"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    ctx.strokeStyle=kind==="organza"?"rgba(255,255,255,.66)":"rgba(255,255,255,.38)";ctx.lineWidth=kind==="organza"?1.8:.8;
    const spacing=kind==="organza"?9:15;
    for(let i=-size;i<size*2;i+=spacing){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+size,size);ctx.stroke();ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i-size,size);ctx.stroke();}
  } else if(kind==="jersey"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    const spacing=10;
    for(let y=0;y<size;y+=spacing)for(let x=0;x<size;x+=spacing){
      ctx.strokeStyle="rgba(255,255,255,.22)";ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x+5,y+5,3.8,Math.PI*.1,Math.PI*1.15);ctx.stroke();
      ctx.strokeStyle="rgba(0,0,0,.12)";ctx.beginPath();ctx.arc(x+5,y+5,3.8,Math.PI*1.15,Math.PI*2.1);ctx.stroke();
    }
  } else if(kind==="wool"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    let seed=22117;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<1800;i++){const x=rand()*size,y=rand()*size,r=1.2+rand()*2.8;ctx.strokeStyle=rand()>.5?"rgba(255,255,255,.22)":"rgba(0,0,0,.17)";ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,r,rand()*Math.PI,rand()*Math.PI*2);ctx.stroke();}
  } else if(kind==="suede"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    let seed=8129;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<3400;i++){const x=rand()*size,y=rand()*size;ctx.strokeStyle=rand()>.5?"rgba(255,255,255,.10)":"rgba(0,0,0,.10)";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*4-2,y+rand()*5+1);ctx.stroke();}
  } else if(kind==="embroidered"){
    ctx.fillStyle="rgb(128,128,128)";ctx.fillRect(0,0,size,size);
    ctx.strokeStyle="rgba(255,255,255,.72)";ctx.lineWidth=3;ctx.fillStyle="rgba(255,255,255,.26)";
    for(let y=16;y<size;y+=48)for(let x=16;x<size;x+=48){
      ctx.beginPath();ctx.moveTo(x,y-13);ctx.bezierCurveTo(x+24,y-10,x+23,y+12,x,y+15);ctx.bezierCurveTo(x-23,y+12,x-24,y-10,x,y-13);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.stroke();ctx.strokeStyle="rgba(255,255,255,.72)";
    }
  }
  if(channel==="height"||channel==="roughness"){
    const image=ctx.getImageData(0,0,size,size),pixels=image.data;
    for(let i=0;i<pixels.length;i+=4){
      const luminance=(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255,alpha=pixels[i+3]/255;
      const heightTone=.5+(luminance-.5)*alpha;
      const value=channel==="height"?THREE.MathUtils.clamp(.5+(heightTone-.5)*1.25,0,1):THREE.MathUtils.clamp(.84+(luminance-.5)*.28*alpha,.62,1);
      const grey=Math.round(value*255);pixels[i]=pixels[i+1]=pixels[i+2]=grey;pixels[i+3]=255;
    }
    ctx.putImageData(image,0,0);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  const repeat=repeatOverride??({lace:16,mesh:24,sheer:22,chiffon:26,organza:22,denim:15,metallic:30,embroidered:9}[kind]??18);
  texture.repeat.set(repeat,repeat);
  texture.generateMipmaps=true;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  return texture;
}

const originalGeometry = new WeakMap();
const originalCordGeometry = new WeakMap();

// Classic authored cup dimensions in local GLB space (metres). Normalize absolute fit
// offsets against these dimensions so the same bra profile stays proportionate across frames.
const CUP_REFERENCE = { width:0.117757, height:0.131787, depth:0.070562 };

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
  const dimensions=box.getSize(new THREE.Vector3());
  const fitScale={
    width:THREE.MathUtils.clamp(dimensions.x/CUP_REFERENCE.width,0.72,1.35),
    height:THREE.MathUtils.clamp(dimensions.y/CUP_REFERENCE.height,0.72,1.35),
    depth:THREE.MathUtils.clamp(dimensions.z/CUP_REFERENCE.depth,0.72,1.35),
  };
  const surfaceScale=Math.cbrt(fitScale.width*fitScale.height*fitScale.depth);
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
    ny += Number(profile.topLift??0)*upperCup*fitScale.height;
    ny -= Number(profile.centerDip??0)*upperCup*centreLine*fitScale.height;
    ny -= Number(profile.lowerDrop??0)*lowerCup*fitScale.height;
    ny += Number(profile.supportLift??0)*lowerCup*fitScale.height;
    ny += fit.lift*.026*lowerCup*fitScale.height;
    ny += (fit.coverage-.5)*.052*upperCup*fitScale.height;
    const normalBulge = surfaceScale*(
      Number(profile.lowerBulge??0)*lowerCup +
      Number(profile.innerPush??0)*innerLower +
      Number(profile.outerSupport??0)*outerLower +
      Number(profile.upperFullness??0)*upperCup
    ) + fit.padding*.014*paddingMask*fitScale.depth;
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
  geometry.userData={...geometry.userData,braFitScale:{...fitScale,surface:surfaceScale}};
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
  const span=Math.max(1e-5,maxY-minY);
  const radiusAt=(x,z)=>Math.max(1e-6,Math.hypot(x,z));
  const lowerAt=(x,z)=>{
    const radius=radiusAt(x,z),side=Math.abs(x)/radius,frontBack=Math.abs(z)/radius;
    const fraction=coverage.lower+(coverage.hemSide??0)*side+(coverage.hemFront??0)*frontBack;
    return minY+span*THREE.MathUtils.clamp(fraction,0,0.88);
  };
  const upperAt=(x,z)=>{
    const radius=radiusAt(x,z),side=Math.abs(x)/radius,frontBack=Math.abs(z)/radius;
    const frontCut=Math.pow(frontBack,coverage.neckCurve??1);
    const sideRise=Math.pow(side,coverage.sideCurve??1);
    const asymmetric=(coverage.wrapTilt??0)*(x/radius);
    const fraction=coverage.upper+(coverage.sideLift??0)*sideRise-(coverage.neckDrop??0)*frontCut+asymmetric;
    return minY+span*THREE.MathUtils.clamp(fraction,coverage.lower+0.06,0.965);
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
    const lower=lowerAt(x,z),upper=upperAt(x,z);
    uvs.push(Math.atan2(x,z)/(Math.PI*2)+0.5,
      THREE.MathUtils.clamp((y-lower)/Math.max(1e-5,upper-lower),0,1));
    boneIndices.push(...vertex.bones);
    boneWeights.push(...vertex.weights);
  };
  for(let i=0;i+2<indexCount;i+=3){
    const a=sourceIndex?sourceIndex.getX(i):i;
    const b=sourceIndex?sourceIndex.getX(i+1):i+1;
    const c=sourceIndex?sourceIndex.getX(i+2):i+2;
    let polygon=[readVertex(a),readVertex(b),readVertex(c)];
    polygon=clipPolygon(polygon,vertex=>vertex.p[1]-lowerAt(vertex.p[0],vertex.p[2]));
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

function ensureClothingMeshes(model,garmentId) {
  const style=CLOTHING_STYLES.find(item=>item.id===garmentId);
  if(!style||model.getObjectByName?.("garment_"+style.id))return;
  const body=model.getObjectByName?.("body");
  if(!body?.geometry||!body.parent)return;
  const geometry=garmentPanelGeometry(body,CLOTHING_COVERAGE[style.id]);
  if(!geometry)return;
  const garment=body.clone(false);
  garment.name="garment_"+style.id;
  garment.geometry=geometry;
  garment.material=Array.isArray(body.material)?body.material.map(item=>item.clone()):body.material?.clone();
  garment.frustumCulled=false;garment.castShadow=false;garment.receiveShadow=true;
  garment.userData={...garment.userData,wardrobeGenerated:true,garmentId:style.id};
  body.parent.add(garment);
}

function clampFinite(value, fallback, min, max) {
  const number = Number(value);
  return Math.min(max, Math.max(min, Number.isFinite(number) ? number : fallback));
}

// Normalize persisted or externally supplied wardrobe snapshots before they touch
// mesh visibility, material construction, or geometry deformation.
export function normalizeWardrobeConfig(source = {}, adultDetailsEnabled = false) {
  const input = source && typeof source === "object" && !Array.isArray(source) ? source : {};
  const config = { ...DEFAULT_WARDROBE, ...input };
  config.category = config.category === "clothing" ? "clothing" : "bras";

  let style = BRA_STYLES.find(item => item.id === config.style) ?? BRA_STYLES[0];
  if (style.adultOnly && (!adultDetailsEnabled || config.category !== "bras")) style = BRA_STYLES[0];
  config.style = style.id;
  if (!CLOTHING_STYLES.some(item => item.id === config.garment)) config.garment = DEFAULT_WARDROBE.garment;
  if (!FABRICS.some(item => item.id === config.fabric)) config.fabric = DEFAULT_WARDROBE.fabric;
  if (!/^#[0-9a-f]{6}$/i.test(config.colour ?? "")) config.colour = DEFAULT_WARDROBE.colour;
  if (!/^#[0-9a-f]{6}$/i.test(config.trim ?? "")) config.trim = DEFAULT_WARDROBE.trim;

  const fitDefaults = { ...FIT_DEFAULTS, ...(style.fit ?? {}) };
  config.opacity = clampFinite(config.opacity, DEFAULT_WARDROBE.opacity, 0.42, 0.92);
  config.padding = clampFinite(input.padding ?? fitDefaults.padding, fitDefaults.padding, 0, 1);
  config.lift = clampFinite(input.lift ?? fitDefaults.lift, fitDefaults.lift, 0, 1);
  config.coverage = clampFinite(input.coverage ?? fitDefaults.coverage, fitDefaults.coverage, 0, 1);
  config.strapWidth = clampFinite(input.strapWidth ?? fitDefaults.strapWidth, fitDefaults.strapWidth, 0.7, 1.7);
  config.bandWidth = clampFinite(input.bandWidth ?? fitDefaults.bandWidth, fitDefaults.bandWidth, 0.7, 1.7);
  config.underwire = Boolean(input.underwire ?? fitDefaults.underwire);
  return config;
}

export function applyWardrobe(model, config, appearance, materialFor, adultDetailsEnabled=false) {
  config = normalizeWardrobeConfig(config, adultDetailsEnabled);
  const category=config.category==="clothing"?"clothing":"bras";
  const garmentId=CLOTHING_STYLES.some(item=>item.id===config.garment)?config.garment:CLOTHING_STYLES[0].id;
  if(category==="clothing")ensureClothingMeshes(model,garmentId);
  const requestedStyle=BRA_STYLES.find(item=>item.id===config.style)??BRA_STYLES[0];
  const style=requestedStyle.adultOnly&&!adultDetailsEnabled?BRA_STYLES[0]:requestedStyle;
  const bare=Boolean(category==="bras"&&style.bare&&adultDetailsEnabled);
  const fabric=FABRICS.find(item=>item.id===config.fabric)??FABRICS[0];
  const fit={
    padding:config.padding,
    lift:config.lift,
    coverage:config.coverage,
    strapWidth:config.strapWidth,
    bandWidth:config.bandWidth,
    underwire:config.underwire,
  };
  const garmentActive=category==="clothing"||!bare;
  const fabricMaps=garmentActive&&fabric.pattern?{
    alphaMap:["lace","mesh","sheer"].includes(fabric.pattern)?patternTexture(fabric.pattern,"alpha",fabric.textureRepeat):null,
    bumpMap:patternTexture(fabric.pattern,"height",fabric.textureRepeat),
    roughnessMap:patternTexture(fabric.pattern,"roughness",fabric.textureRepeat),
  }:{alphaMap:null,bumpMap:null,roughnessMap:null};
  const disposedTextures=new Set();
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
      alphaMap:isCloth&&mesh.visible?fabricMaps.alphaMap:null,
      bumpMap:isCloth&&mesh.visible?fabricMaps.bumpMap:null,
      roughnessMap:isCloth&&mesh.visible?fabricMaps.roughnessMap:null,
      opacity:fabric.adjustableOpacity?config.opacity:fabric.opacity,
    });
    if(previousMaterial && previousMaterial!==mesh.material) {
      for(const texture of [previousMaterial.alphaMap,previousMaterial.bumpMap,previousMaterial.roughnessMap]){
        if(texture&&!disposedTextures.has(texture)){texture.dispose();disposedTextures.add(texture);}
      }
      previousMaterial.dispose();
    }
  });
}

const SAVED_LOOKS_KEY = "booblab.savedLooks.v1";
const SAVED_LOOKS_LIMIT = 40;
const SAVED_LOOKS_IMPORT_LIMIT = 2 * 1024 * 1024;
const SAVED_LOOK_SNAPSHOT_FIELDS = ["modelId", "appearanceId", "appearance", "wardrobe", "themeId", "geometry", "adultDetails"];

function createSavedLookId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch { /* Secure-context crypto may be unavailable. */ }
  return "look-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
}

function cloneSavedLookValue(value) {
  return JSON.parse(JSON.stringify(value));
}

export function normalizeSavedLooks(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  const ids = new Set();
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) continue;
    if (!candidate.snapshot || typeof candidate.snapshot !== "object" || Array.isArray(candidate.snapshot)) continue;
    if (!SAVED_LOOK_SNAPSHOT_FIELDS.some(key => Object.prototype.hasOwnProperty.call(candidate.snapshot, key))) continue;
    let snapshot;
    try { snapshot = cloneSavedLookValue(candidate.snapshot); }
    catch { continue; }
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) continue;
    const name = String(candidate.name ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 32);
    if (!name) continue;
    let id = String(candidate.id ?? "").trim();
    if (!/^[a-zA-Z0-9._:-]{1,96}$/.test(id) || ids.has(id)) id = createSavedLookId();
    while (ids.has(id)) id = createSavedLookId();
    ids.add(id);
    result.push({ id, name, snapshot });
    if (result.length >= SAVED_LOOKS_LIMIT) break;
  }
  return result;
}

export function serializeSavedLooks(value, exportedAt = new Date().toISOString()) {
  return JSON.stringify({
    format: "booblab-saved-looks",
    version: 1,
    exportedAt,
    looks: normalizeSavedLooks(value),
  }, null, 2);
}

export function parseSavedLooksImport(contents) {
  if (typeof contents !== "string" || contents.length > SAVED_LOOKS_IMPORT_LIMIT) {
    throw new Error("The saved-look file is empty or larger than 2 MB.");
  }
  let payload;
  try { payload = JSON.parse(contents); }
  catch { throw new Error("The selected file is not valid JSON."); }
  let items;
  if (Array.isArray(payload)) {
    items = payload;
  } else if (payload && payload.format === "booblab-saved-looks" && payload.version === 1 && Array.isArray(payload.looks)) {
    items = payload.looks;
  } else {
    throw new Error("This is not a supported BoobLab saved-look export (version 1).");
  }
  const looks = normalizeSavedLooks(items);
  if (!looks.length) throw new Error("The file contains no valid saved looks.");
  return looks;
}

let savedLooksStorage = null;
let savedLooksStorageChecked = false;
let savedLooksMemory = [];

function getSavedLooksStorage() {
  if (savedLooksStorageChecked) return savedLooksStorage;
  savedLooksStorageChecked = true;
  for (const [key, mode] of [["localStorage", "device"], ["sessionStorage", "tab"]]) {
    try {
      const storage = window[key];
      const probe = SAVED_LOOKS_KEY + ".probe";
      storage.setItem(probe, "ok");
      storage.removeItem(probe);
      savedLooksStorage = { storage, mode };
      return savedLooksStorage;
    } catch { /* Try the next browser storage layer. */ }
  }
  savedLooksStorage = { storage: null, mode: "memory" };
  return savedLooksStorage;
}

function readSaved() {
  const backend = getSavedLooksStorage();
  if (!backend.storage) return [...savedLooksMemory];
  try {
    const raw = backend.storage.getItem(SAVED_LOOKS_KEY);
    savedLooksMemory = normalizeSavedLooks(raw ? JSON.parse(raw) : []);
    return [...savedLooksMemory];
  } catch {
    savedLooksStorage = { storage: null, mode: "memory" };
    savedLooksStorageChecked = true;
    return [...savedLooksMemory];
  }
}

function writeSaved(items) {
  savedLooksMemory = normalizeSavedLooks(items);
  const serialized = JSON.stringify(savedLooksMemory);
  const backend = getSavedLooksStorage();
  if (backend.storage) {
    try {
      backend.storage.setItem(SAVED_LOOKS_KEY, serialized);
      return backend.mode;
    } catch {
      if (backend.mode === "device") {
        try {
          const storage = window.sessionStorage;
          storage.setItem(SAVED_LOOKS_KEY, serialized);
          savedLooksStorage = { storage, mode: "tab" };
          savedLooksStorageChecked = true;
          return "tab";
        } catch { /* Use memory storage as the final fallback. */ }
      }
    }
  }
  savedLooksStorage = { storage: null, mode: "memory" };
  savedLooksStorageChecked = true;
  return "memory";
}

function savedStorageDescription(mode) {
  if (mode === "device") return "Saved in this browser on this device.";
  if (mode === "tab") return "Saved for this tab only because persistent storage is unavailable.";
  return "Saved in memory for this page only. Export a JSON backup before closing the tab.";
}

function downloadSavedLooksFile(filename, contents) {
  const blob = new Blob([contents], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function mountWardrobe({onChange,getSnapshot,onLoadSnapshot,isAdultMode=()=>false}){
  const dialog=document.getElementById("wardrobe-card"),open=document.getElementById("wardrobe-open"),close=document.getElementById("wardrobe-close");
  const styleList=document.getElementById("bra-style-list"),clothingList=document.getElementById("clothing-style-list");
  const categoryList=document.getElementById("wardrobe-category-list"),colourList=document.getElementById("colour-list"),fabricList=document.getElementById("fabric-list");
  const colourInput=document.getElementById("custom-colour"),opacityInput=document.getElementById("sheer-opacity"),opacityRow=document.getElementById("sheer-opacity-row");
  const fitControls=document.getElementById("fit-controls"),trimInput=document.getElementById("trim-colour"),savedSelect=document.getElementById("saved-look-list");
  const savedName=document.getElementById("saved-look-name"),saveButton=document.getElementById("save-look");
  const loadButton=document.getElementById("load-look"),duplicateButton=document.getElementById("duplicate-look");
  const updateButton=document.getElementById("update-saved-look"),renameButton=document.getElementById("rename-saved-look");
  const deleteButton=document.getElementById("delete-look"),exportButton=document.getElementById("export-saved-looks");
  const importButton=document.getElementById("import-saved-looks"),importInput=document.getElementById("saved-look-file");
  const savedStatus=document.getElementById("saved-look-status");
  let config={...DEFAULT_WARDROBE},adultMode=Boolean(isAdultMode()),saved=readSaved();
  const changed=()=>onChange({...config});
  const setSavedStatus=message=>{if(savedStatus)savedStatus.textContent=message;};
  const getCurrentSnapshot=()=>{
    const snapshot=getSnapshot?.();
    if(!snapshot||typeof snapshot!=="object"||Array.isArray(snapshot))throw new Error("There is no complete Studio configuration to save yet.");
    return cloneSavedLookValue(snapshot);
  };
  const commitSaved=(items,selectedId,message)=>{
    const mode=writeSaved(items);
    refreshSaved(selectedId);
    setSavedStatus(message+" "+savedStorageDescription(mode));
    return mode;
  };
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
      :"Choose a sleeveless upper-torso style. Necklines, hems and front details adapt to the existing cropped torso; no shoulders, sleeves or lower-body garments are generated.";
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
  function updateSavedActions(){
    const has=saved.some(item=>item.id===savedSelect.value);
    deleteButton.disabled=!has;loadButton.disabled=!has;duplicateButton.disabled=!has;
    updateButton.disabled=!has;renameButton.disabled=!has;exportButton.disabled=!saved.length;
  }
  function refreshSaved(selectedId=""){
    saved=readSaved();savedSelect.replaceChildren();
    const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Choose a saved look";savedSelect.append(placeholder);
    for(const item of saved){const option=document.createElement("option");option.value=item.id;option.textContent=item.name;savedSelect.append(option);}
    savedSelect.value=selectedId;updateSavedActions();
  }
  function selectedSavedLook(){return saved.find(item=>item.id===savedSelect.value)??null;}
  function saveNewLook(){
    const name=savedName.value.trim();
    if(!name){setSavedStatus("Enter a name before saving a look.");savedName.focus();return;}
    try{
      const item={id:createSavedLookId(),name:name.slice(0,32),snapshot:getCurrentSnapshot()};
      const trimmed=saved.length>=SAVED_LOOKS_LIMIT;
      saved=[item,...saved].slice(0,SAVED_LOOKS_LIMIT);
      commitSaved(saved,item.id,'Saved "'+item.name+'".'+(trimmed?" The oldest saved look was removed to stay within the 40-look limit.":""));
      savedName.value=item.name;
    }catch(error){setSavedStatus("Could not save this look: "+(error?.message||"unknown error"));}
  }
  function updateSelectedLook(){
    const item=selectedSavedLook();
    if(!item)return;
    try{
      item.snapshot=getCurrentSnapshot();
      commitSaved(saved,item.id,'Updated "'+item.name+'".');
    }catch(error){setSavedStatus("Could not update this look: "+(error?.message||"unknown error"));}
  }
  function renameSelectedLook(){
    const item=selectedSavedLook();
    if(!item)return;
    const name=savedName.value.replace(/[ -]/g,"").trim().slice(0,32);
    if(!name){setSavedStatus("Enter a name before renaming this look.");savedName.focus();return;}
    item.name=name;
    commitSaved(saved,item.id,'Renamed saved look to "'+name+'".');
  }
  function duplicateSelectedLook(){
    const item=selectedSavedLook();
    if(!item)return;
    const entered=savedName.value.trim();
    const name=(entered&&entered!==item.name?entered:item.name+" copy").slice(0,32);
    try{
      const copy={id:createSavedLookId(),name,snapshot:cloneSavedLookValue(item.snapshot)};
      saved=[copy,...saved].slice(0,SAVED_LOOKS_LIMIT);
      commitSaved(saved,copy.id,'Duplicated "'+item.name+'".');
      savedName.value=copy.name;
    }catch(error){setSavedStatus("Could not duplicate this look: "+(error?.message||"unknown error"));}
  }
  async function loadSelectedLook(){
    const item=selectedSavedLook();
    if(!item)return;
    loadButton.disabled=true;
    try{
      const restored=await onLoadSnapshot(item.snapshot);
      if(restored===false){setSavedStatus('Could not restore "'+item.name+'". The Studio panel is still open.');return;}
      dialog.close();
      setSavedStatus('Restored "'+item.name+'".');
    }catch(error){setSavedStatus("Could not restore this look: "+(error?.message||"unknown error"));}
    finally{updateSavedActions();}
  }
  function deleteSelectedLook(){
    const item=selectedSavedLook();
    if(!item)return;
    saved=saved.filter(value=>value.id!==item.id);
    commitSaved(saved,"",'Deleted "'+item.name+'".');
    savedName.value="";
  }
  function exportSavedLooks(){
    if(!saved.length)return;
    try{
      const date=new Date().toISOString().slice(0,10);
      downloadSavedLooksFile("booblab-saved-looks-"+date+".json",serializeSavedLooks(saved));
      setSavedStatus("Exported "+saved.length+" saved look"+(saved.length===1?"":"s")+". Keep the JSON file somewhere safe.");
    }catch(error){setSavedStatus("Could not export saved looks: "+(error?.message||"unknown error"));}
  }
  async function importSavedLooks(file){
    if(!file)return;
    try{
      if(file.size>SAVED_LOOKS_IMPORT_LIMIT)throw new Error("The saved-look file is larger than 2 MB.");
      const imported=parseSavedLooksImport(await file.text());
      const beforeCount=saved.length;
      const merged=normalizeSavedLooks([...imported,...saved]);
      const trimmed=Math.max(0,beforeCount+imported.length-merged.length);
      saved=merged;
      commitSaved(saved,saved[0]?.id||"","Imported "+imported.length+" saved look"+(imported.length===1?"":"s")+(trimmed?" ("+trimmed+" older entr"+(trimmed===1?"y":"ies")+" trimmed to keep the 40-look limit)":"")+".");
      savedName.value=saved[0]?.name||"";
    }catch(error){setSavedStatus("Import failed: "+(error?.message||"unknown file error"));}
    finally{importInput.value="";}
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
  saveButton.addEventListener("click",saveNewLook);
  updateButton.addEventListener("click",updateSelectedLook);
  renameButton.addEventListener("click",renameSelectedLook);
  duplicateButton.addEventListener("click",duplicateSelectedLook);
  loadButton.addEventListener("click",loadSelectedLook);
  deleteButton.addEventListener("click",deleteSelectedLook);
  exportButton.addEventListener("click",exportSavedLooks);
  importButton.addEventListener("click",()=>importInput.click());
  importInput.addEventListener("change",event=>importSavedLooks(event.currentTarget.files?.[0]));
  savedSelect.addEventListener("change",()=>{
    const item=selectedSavedLook();
    savedName.value=item?.name||"";
    updateSavedActions();
    setSavedStatus(item?'Selected "'+item.name+'". Update it from the current Studio state or rename it.':"");
  });
  renderStyles();renderColours();renderFabrics();syncFitControls();refreshSaved();updateStatus();
  const storage=getSavedLooksStorage();
  setSavedStatus(saved.length
    ? saved.length+" saved look"+(saved.length===1?"":"s")+" available. "+savedStorageDescription(storage.mode)
    : "Save a look to capture the model, appearance, shape, wardrobe, theme and 18+ detail setting.");
  return {
    getConfig:()=>({...config}),
    setAdultMode(enabled){adultMode=Boolean(enabled);let reset=false;if(!adultMode&&config.style==="no-bra"){config.style=DEFAULT_WARDROBE.style;reset=true;}renderStyles();if(reset)changed();},
    setConfig(next){
      config=normalizeWardrobeConfig(next,adultMode);
      colourInput.value=config.colour;renderStyles();renderColours();renderFabrics();syncFitControls();updateStatus();changed();
    },
  };
}
