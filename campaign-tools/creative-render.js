"use strict";
const W=1080,H=1350;
const campaigns={
  beauty:{
    files:["pink-ritual","cream-texture","serum-hands","serum-portrait"],
    brand:"DEWFORM", color:"#49243f", light:"#ead9ef", accent:"#bca0d7",
    titles:[["Meet","Dewform."],["Texture","first."],["A moment","of care."],["Your ritual,","your pace."]],
    notes:["The daily skincare edit","A closer look at the texture","A considered application ritual","Discover the collection"],
    poster:["The daily","glow ritual."]
  },
  hospitality:{
    files:["dusk-villa","hotel-room","dining","poolside"],
    brand:"Casa Solenne", color:"#103c43", light:"#d8bd87", accent:"#e9d5ac",
    titles:[["The arrival",""],["Room to","unwind."],["An evening","table."],["By the","water."]],
    notes:["A destination after dusk","A quiet room to return to","An intimate dining moment","The poolside perspective"],
    poster:["Stay a little","longer."]
  },
  branding:{
    files:["coffee-bag","identity-cards","coffee-cups","espresso-pour"],
    brand:"MORROW", color:"#2544e5", light:"#f2f55b", accent:"#131d56",
    titles:[["Meet","Morrow."],["The identity","system."],["Coffee","to go."],["The daily","pour."]],
    notes:["A bright coffee brand concept","A wordmark and graphic language","Cup applications","A coffee lifestyle image"],
    poster:["MORROW","COFFEE CO."]
  }
};
const images={};
function txt(c,s,x,y,size,color,font="Arial",weight="normal",align="left"){
  c.font=weight+" "+size+"px "+font;c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y);c.textAlign="left";
}
function fitText(c,s,x,y,size,maxWidth,color,font="Arial",weight="normal"){
  c.font=weight+" "+size+"px "+font;
  while(c.measureText(s).width>maxWidth && size>12){size--;c.font=weight+" "+size+"px "+font;}
  c.fillStyle=color;c.fillText(s,x,y);
}
function line(c,x,y,xx,yy,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function cover(c,img,x,y,w,h,fx=.5,fy=.5,zoom=1){
  let sw=img.width,sh=img.height;
  const ratio=w/h;
  let cw=sw, ch=sh;
  if(sw/sh>ratio)cw=sh*ratio;else ch=sw/ratio;
  cw/=zoom;ch/=zoom;
  const sx=Math.max(0,Math.min(sw-cw,sw*fx-cw/2));
  const sy=Math.max(0,Math.min(sh-ch,sh*fy-ch/2));
  c.drawImage(img,sx,sy,cw,ch,x,y,w,h);
}
function contain(c,img,x,y,w,h){
  const k=Math.min(w/img.width,h/img.height);
  c.drawImage(img,x+(w-img.width*k)/2,y+(h-img.height*k)/2,img.width*k,img.height*k);
}
function glowMark(c,x,y,r,color){
  c.strokeStyle=color;c.lineWidth=Math.max(2,r*.035);
  [1,.75,.5].forEach(k=>{c.beginPath();c.arc(x,y,r*k,0,Math.PI*2);c.stroke();});
  line(c,x-r*1.3,y,x+r*1.3,y,color,2);line(c,x,y-r*1.3,x,y+r*1.3,color,2);
}
function sun(c,x,y,r,color){
  c.strokeStyle=color;c.lineWidth=r*.075;
  for(let i=0;i<3;i++){c.beginPath();c.arc(x,y,r*(1-i*.23),Math.PI,Math.PI*2);c.stroke();}
  line(c,x-r*1.12,y,x+r*1.12,y,color,r*.07);
  for(let i=0;i<7;i++){
    const a=Math.PI+i*Math.PI/6;
    line(c,x+r*1.12*Math.cos(a),y+r*1.12*Math.sin(a),x+r*1.32*Math.cos(a),y+r*1.32*Math.sin(a),color,r*.045);
  }
}
function logo(c,x,y,k,color){
  c.save();c.translate(x,y);c.scale(k,k);
  sun(c,0,-52,58,color);
  txt(c,"MORROW",0,58,104,color,"Arial","900","center");
  txt(c,"C O F F E E  C O .",0,96,23,color,"Arial","bold","center");
  c.restore();
}
function brandedImage(name,img){
  const out=document.createElement("canvas");out.width=img.width;out.height=img.height;
  const c=out.getContext("2d");c.drawImage(img,0,0);
  const sx=out.width/1800,sy=out.height/(name==="coffee-bag"?2858:name==="identity-cards"?2700:1200);
  c.scale(sx,sy);
  if(name==="coffee-bag"){
    c.save();c.transform(.96,-.045,.08,1.22,455,650);
    c.globalCompositeOperation="multiply";rect(c,0,0,1000,1000,"#2544e5");
    c.globalCompositeOperation="source-over";logo(c,500,425,1.15,"#f2f55b");
    txt(c,"HOUSE BLEND  /  250 G",500,780,33,"#f2f55b","Arial","bold","center");
    c.restore();
  } else if(name==="identity-cards"){
    logo(c,770,920,1.35,"#2544e5");
    c.save();c.globalCompositeOperation="multiply";rect(c,260,1355,1030,585,"#2544e5");c.restore();
    sun(c,775,1650,105,"#f2f55b");
    txt(c,"MORROW COFFEE CO.",775,1795,44,"#f2f55b","Arial","bold","center");
  } else if(name==="coffee-cups"){
    logo(c,1100,630,.72,"#2544e5");
    logo(c,625,810,.47,"#2544e5");
  }
  return out;
}
function baseCanvas(w=W,h=H){const a=document.createElement("canvas");a.width=w;a.height=h;return a;}
function beauty(index,poster=false){
  const d=campaigns.beauty,a=baseCanvas(),c=a.getContext("2d");
  const img=images["beauty/"+d.files[index]], plum=d.color, lilac=d.light;
  if(poster){
    rect(c,0,0,W,H,plum);cover(c,img,0,100,W,820,.5,.52);
    rect(c,0,0,W,100,lilac);txt(c,"DEWFORM",60,65,40,plum,"Arial","bold");
    txt(c,"SKINCARE / 01",1020,63,19,plum,"Arial","bold","right");
    txt(c,d.poster[0],60,1060,100,lilac,"Arial","bold");
    txt(c,d.poster[1],60,1170,104,lilac,"Arial","normal");
    line(c,60,1240,1020,1240,lilac,2);
    txt(c,"THE SKIN EDIT  •  CONCEPT CAMPAIGN",60,1290,20,lilac,"Arial","bold");
    glowMark(c,965,1100,48,d.accent);
  } else if(index===1){
    rect(c,0,0,W,H,lilac);cover(c,img,455,0,625,H,.52,.5);
    txt(c,"DEWFORM",45,80,33,plum,"Arial","bold");
    txt(c,"02 / 04",45,570,20,plum,"Arial","bold");
    fitText(c,"Texture",45,690,75,390,plum,"Arial","bold");
    txt(c,"first.",45,774,78,plum);
    line(c,45,835,380,835,plum);
    txt(c,"The texture",45,885,27,plum);
    txt(c,"edit",45,923,27,plum);
    glowMark(c,115,1200,40,plum);
  } else {
    const dark=index===2, paper=dark?plum:lilac, ink=dark?lilac:plum;
    rect(c,0,0,W,H,paper);cover(c,img,0,100,W,785,.5,.48);
    txt(c,"DEWFORM",60,64,36,paper===plum?lilac:plum,"Arial","bold");
    txt(c,String(index+1).padStart(2,"0")+" / 04",1020,62,20,ink,"Arial","bold","right");
    fitText(c,d.titles[index][0],60,1010,88,900,ink,"Arial","bold");
    fitText(c,d.titles[index][1],60,1108,92,900,ink);
    line(c,60,1170,1020,1170,ink);
    txt(c,d.notes[index],60,1230,26,ink);
    txt(c,"SKINCARE / CONCEPT",60,1300,18,ink,"Arial","bold");
  }
  return a;
}
function hospitality(index,poster=false){
  const d=campaigns.hospitality,a=baseCanvas(),c=a.getContext("2d");
  cover(c,images["hospitality/"+d.files[index]],0,0,W,H,index===0?.62:.5,.5);
  const shade=c.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,"rgba(9,39,43,.58)");shade.addColorStop(.28,"rgba(9,39,43,.05)");
  shade.addColorStop(.55,"rgba(9,39,43,.22)");shade.addColorStop(1,"rgba(9,39,43,.95)");
  rect(c,0,0,W,H,shade);
  c.strokeStyle=d.light;c.lineWidth=2;c.strokeRect(38,38,1004,1274);
  txt(c,"CASA SOLENNE",75,105,31,d.accent,"Georgia","bold");
  txt(c,poster?"BOUTIQUE STAYS":"STAY JOURNAL / "+String(index+1).padStart(2,"0"),1005,104,18,d.accent,"Arial","bold","right");
  line(c,75,133,1005,133,d.light);
  const title=poster?d.poster:d.titles[index];
  fitText(c,title[0],75,995,103,920,d.accent,"Georgia","normal");
  if(title[1])fitText(c,title[1],75,1110,112,920,d.light,"Georgia","italic");
  const note=poster?"A boutique stay concept":d.notes[index];
  txt(c,note,75,1190,28,d.accent);
  line(c,75,1245,1005,1245,d.light);
  txt(c,"CASA SOLENNE  /  CAMPAIGN CONCEPT",75,1285,17,d.accent,"Arial","bold");
  return a;
}
function branding(index,poster=false){
  const d=campaigns.branding,a=baseCanvas(),c=a.getContext("2d");
  const img=images["branding/"+d.files[index]];
  rect(c,0,0,W,H,d.color);
  if(poster){
    cover(c,img,0,0,W,930,.5,.46);
    rect(c,0,930,W,420,d.color);
    txt(c,"MORROW",55,1100,155,d.light,"Arial","900");
    txt(c,"COFFEE CO.",65,1185,54,d.light,"Arial","bold");
    line(c,65,1230,1015,1230,d.light,3);
    txt(c,"VISUAL IDENTITY  /  CONCEPT",65,1290,22,d.light,"Arial","bold");
    sun(c,900,1180,80,d.light);
  } else if(index===0){
    rect(c,0,0,W,H,d.color);
    txt(c,"MORROW / IDENTITY STUDY",55,70,22,d.light,"Arial","bold");
    logo(c,540,360,1.65,d.light);
    rect(c,55,635,970,565,d.light);
    contain(c,images["branding/identity-cards"],75,650,930,530);
    txt(c,"01 / BRAND SYSTEM",55,1295,23,d.light,"Arial","bold");
  } else if(index===2){
    rect(c,0,0,W,H,d.light);
    txt(c,"MORROW",55,95,58,d.color,"Arial","900");
    txt(c,"APPLICATION / 03",1020,90,20,d.color,"Arial","bold","right");
    contain(c,img,0,210,W,800);
    txt(c,"Coffee to go.",55,1150,85,d.color,"Arial","900");
    line(c,55,1210,1020,1210,d.color,3);
    txt(c,"CUP IDENTITY  /  CONCEPT",55,1280,22,d.color,"Arial","bold");
  } else {
    cover(c,img,0,0,W,945,.5,.48);
    rect(c,0,945,W,405,d.color);
    txt(c,"MORROW / COFFEE CO.",55,1010,22,d.light,"Arial","bold");
    fitText(c,d.titles[index][0]+" "+d.titles[index][1],55,1145,88,980,d.light,"Arial","900");
    line(c,55,1205,1020,1205,d.light,3);
    txt(c,"IDENTITY APPLICATION  /  "+String(index+1).padStart(2,"0"),55,1280,22,d.light,"Arial","bold");
  }
  return a;
}
const draw={beauty,hospitality,branding};
async function loadImages(){
  for(const [category,config] of Object.entries(campaigns)){
    for(const name of new Set(config.files)){
      const img=new Image();
      img.src="/campaign-assets/"+category+"/"+name+".jpg";
      await img.decode();
      images[category+"/"+name]=category==="branding"?brandedImage(name,img):img;
    }
  }
}
async function save(category,name,blob){
  const result=await fetch("/campaign-assets/"+category+"/"+name,{method:"POST",body:blob});
  if(!result.ok)throw Error("Could not save "+category+"/"+name);
}
function png(a){return new Promise(resolve=>a.toBlob(resolve,"image/png"));}
function reelFrame(category,index,time){
  const d=campaigns[category], a=baseCanvas(1080,1920),c=a.getContext("2d");
  const img=images[category+"/"+d.files[index]];
  if(category==="branding"){
    rect(c,0,0,1080,1920,d.color);
    txt(c,"MORROW / COFFEE CO.",55,100,28,d.light,"Arial","bold");
    line(c,55,135,1025,135,d.light,3);
    if(index===0)cover(c,img,55,190,970,1250,.5,.46,1+time*.02);
    else contain(c,img,55,230,970,1150);
    fitText(c,d.titles[index].join(" "),55,1570,90,970,d.light,"Arial","900");
    txt(c,d.notes[index],55,1650,30,d.light);
  } else {
    cover(c,img,0,0,1080,1920,index===0&&category==="hospitality"?.62:.5,.5,1+time*.035);
    const g=c.createLinearGradient(0,0,0,1920);
    if(category==="beauty"){
      g.addColorStop(0,"rgba(52,23,47,.48)");g.addColorStop(.25,"rgba(52,23,47,0)");
      g.addColorStop(.58,"rgba(52,23,47,.12)");g.addColorStop(1,"rgba(52,23,47,.96)");
    }else{
      g.addColorStop(0,"rgba(9,39,43,.55)");g.addColorStop(.3,"rgba(9,39,43,.05)");
      g.addColorStop(.6,"rgba(9,39,43,.25)");g.addColorStop(1,"rgba(9,39,43,.96)");
    }
    rect(c,0,0,1080,1920,g);
    txt(c,category==="beauty"?"DEWFORM":"CASA SOLENNE",65,100,35,d.light,category==="beauty"?"Arial":"Georgia","bold");
    line(c,65,135,1015,135,d.light);
    const title=d.titles[index];
    fitText(c,title[0],65,1450,102,945,d.light,category==="beauty"?"Arial":"Georgia",category==="beauty"?"bold":"normal");
    fitText(c,title[1],65,1565,105,945,d.light,category==="beauty"?"Arial":"Georgia",category==="beauty"?"normal":"italic");
    txt(c,d.notes[index],65,1640,30,d.light);
  }
  line(c,65,1730,1015,1730,d.light);
  txt(c,"CAMPAIGN CONCEPT",65,1780,20,d.light,"Arial","bold");
  txt(c,String(index+1).padStart(2,"0")+" / 04",1015,1780,20,d.light,"Arial","bold","right");
  return a;
}
async function record(category){
  const canvas=baseCanvas(1080,1920),c=canvas.getContext("2d");
  const stream=canvas.captureStream(30);
  if(!MediaRecorder.isTypeSupported("video/mp4"))throw Error("MP4 recording is unavailable.");
  const recorder=new MediaRecorder(stream,{mimeType:"video/mp4",videoBitsPerSecond:7000000});
  const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  const done=new Promise(resolve=>{recorder.onstop=()=>resolve(new Blob(chunks,{type:"video/mp4"}));});
  // Pre-render the compositions so the recording stays smooth.
  const scenes=[0,1,2,3].map(i=>reelFrame(category,i,0));
  const start=performance.now(),duration=15000;
  function scene(i,t,alpha){
    c.save();c.globalAlpha=alpha;
    const zoom=1+t*.018, w=1080*zoom,h=1920*zoom;
    c.drawImage(scenes[i],(1080-w)/2,(1920-h)/2,w,h);c.restore();
  }
  function draw(now){
    const elapsed=Math.max(0,Math.min(duration-1,now-start));
    const i=Math.min(3,Math.floor(elapsed/3750)),t=(elapsed-i*3750)/3750;
    if(i>0&&t<.14){scene(i-1,1,1);scene(i,t,t/.14);}else scene(i,t,1);
    rect(c,65,1820,950*elapsed/duration,5,campaigns[category].light);
    if(now-start<duration)requestAnimationFrame(draw);else recorder.stop();
  }
  scene(0,0,1);recorder.start();requestAnimationFrame(draw);
  const result=await done;stream.getTracks().forEach(t=>t.stop());return result;
}
const status=document.querySelector("#status"),button=document.querySelector("#render");
let artwork={};
(async()=>{
  try{
    await loadImages();
    for(const category of Object.keys(campaigns)){
      const poster=draw[category](0,true),slides=[0,1,2,3].map(i=>draw[category](i));
      artwork[category]={poster,slides};
      const heading=document.createElement("h2");heading.textContent=category;
      document.querySelector("#previews").append(heading,poster,...slides);
    }
    status.textContent="Ready to render.";button.disabled=false;
  }catch(e){status.textContent=e.message;}
})();
button.addEventListener("click",async()=>{
  button.disabled=true;
  try{
    for(const category of Object.keys(campaigns)){
      status.textContent="Saving "+category+" artwork…";
      await save(category,"poster.png",await png(artwork[category].poster));
      for(let i=0;i<4;i++)await save(category,"carousel-0"+(i+1)+".png",await png(artwork[category].slides[i]));
      status.textContent="Recording "+category+" reel…";
      await save(category,"reel.mp4",await record(category));
    }
    status.textContent="All three campaigns saved.";
  }catch(e){status.textContent=e.message;}
  finally{button.disabled=false;}
});
