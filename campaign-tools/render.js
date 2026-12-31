"use strict";
const W = 1080, H = 1350;
const themes = [
  {paper:"#f5f1e8", ink:"#24211e", accent:"#a73529", line:"#a73529", soft:"#e9dfd1"},
  {paper:"#24211e", ink:"#f5f1e8", accent:"#e5a68c", line:"#e5a68c", soft:"#38312c"},
  {paper:"#e8dfd1", ink:"#24211e", accent:"#a73529", line:"#a73529", soft:"#dcd0bf"},
  {paper:"#f5f1e8", ink:"#24211e", accent:"#a73529", line:"#a73529", soft:"#e9dfd1"},
  {paper:"#a73529", ink:"#f5f1e8", accent:"#f1c5ac", line:"#f1c5ac", soft:"#922e24"}
];
const stories = [
  {label:"ADMISSIONS / 2027", a:"Your future", b:"starts here.", sub:"A new chapter in learning.", cta:"Enquire about admissions", art:"campus"},
  {label:"01 / EXPLORE", a:"Find your", b:"focus.", sub:"Explore the subjects that move you.", cta:"Discover your path", art:"book"},
  {label:"02 / LEARN", a:"Learn with", b:"purpose.", sub:"Build understanding, one lesson at a time.", cta:"Explore learning", art:"compass"},
  {label:"03 / GROW", a:"Build your", b:"momentum.", sub:"Turn consistent practice into progress.", cta:"Plan your next step", art:"steps"},
  {label:"04 / ENQUIRE", a:"Ready for", b:"what’s next?", sub:"Start your admissions conversation.", cta:"Enquire about admissions", art:"campus"}
];
function text(ctx, value, x, y, size, color, font="Arial", weight="normal", align="left") {
  ctx.fillStyle=color; ctx.font=weight+" "+size+"px "+font; ctx.textAlign=align;
  ctx.fillText(value,x,y); ctx.textAlign="left";
}
function line(ctx, x1,y1,x2,y2,color,width=2) {
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
}
function path(ctx, points, color, width=2, fill=null, close=false) {
  ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  if(close) ctx.closePath();
  if(fill) {ctx.fillStyle=fill;ctx.fill();}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function circle(ctx,x,y,r,color,fill=null,width=2) {
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function arch(ctx,x,y,w,h,color) {
  ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+w/2);
  ctx.arc(x+w/2,y+w/2,w/2,Math.PI,0);
  ctx.lineTo(x+w,y+h);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
}
function mark(ctx,x,y,t) {
  ctx.fillStyle=t.accent;ctx.fillRect(x,y,56,56);
  const c=t.paper;
  for(let n=0;n<4;n++){
    ctx.save();ctx.translate(x+28,y+28);ctx.rotate(n*Math.PI/2);
    path(ctx,[[0,0],[0,-19],[8,-10],[0,0]],c,1,c,true);ctx.restore();
  }
}
function frame(ctx,t) {
  ctx.fillStyle=t.paper;ctx.fillRect(0,0,W,H);
  // A restrained printed-paper grain, deterministic across all campaign pieces.
  let seed=12937;
  for(let i=0;i<18000;i++){
    seed=(seed*16807)%2147483647;const x=seed%W;
    seed=(seed*16807)%2147483647;const y=seed%H;
    ctx.fillStyle=i%2 ? "rgba(30,22,18,.035)" : "rgba(255,255,255,.09)";
    ctx.fillRect(x,y,1.5,1.5);
  }
  mark(ctx,80,72,t);
  text(ctx,"NORTHLINE",151,96,23,t.ink,"Arial","bold");
  text(ctx,"INSTITUTE",151,121,15,t.ink,"Arial","bold");
  text(ctx,"STUDIO CONCEPT",1000,106,15,t.ink,"Arial","bold","right");
  line(ctx,80,153,1000,153,t.ink,2);
}
function artFrame(ctx,t) {
  for(let i=0;i<4;i++) arch(ctx,125+i*13,8+i*13,550-i*26,458-i*13,t.line);
  for(let y=370;y<=458;y+=22) line(ctx,80,y,720,y,t.line,1);
  for(let x=100;x<=700;x+=50) line(ctx,400,370,x,458,t.line,1);
}
function campus(ctx,t) {
  artFrame(ctx,t);
  circle(ctx,573,115,45,t.accent,t.accent);
  // Classical academic building with a pediment, columns and engraved windows.
  path(ctx,[[125,252],[400,134],[675,252]],t.line,3,t.paper,true);
  path(ctx,[[163,240],[400,159],[637,240]],t.line,2,null,true);
  circle(ctx,400,205,15,t.line);
  line(ctx,125,252,675,252,t.line,4);
  ctx.fillStyle=t.paper;ctx.fillRect(148,255,504,121);
  ctx.strokeStyle=t.line;ctx.lineWidth=3;ctx.strokeRect(148,255,504,121);
  for(let x=170;x<=604;x+=62){
    ctx.strokeRect(x,272,30,76);
    line(ctx,x+15,272,x+15,348,t.line,1);
    line(ctx,x,309,x+30,309,t.line,1);
  }
  for(let x=155;x<=635;x+=62){
    ctx.fillStyle=t.paper;ctx.fillRect(x,260,9,112);
    ctx.strokeRect(x,260,9,112);
  }
  for(let i=0;i<4;i++){
    ctx.fillStyle=t.paper;ctx.fillRect(135-i*12,375+i*12,530+i*24,12);
    ctx.strokeRect(135-i*12,375+i*12,530+i*24,12);
  }
}
function book(ctx,t) {
  artFrame(ctx,t); circle(ctx,400,126,35,t.accent,t.accent);
  path(ctx,[[120,245],[260,215],[400,250],[540,215],[680,245],[650,375],[520,350],[400,389],[280,350],[150,375]],t.line,4,t.paper,true);
  line(ctx,400,250,400,389,t.line,3);
  for(let i=0;i<5;i++){
    path(ctx,[[151+i*2,265+i*17],[265,241+i*17],[375,269+i*17]],t.line,2);
    path(ctx,[[425,269+i*17],[535,241+i*17],[649-i*2,265+i*17]],t.line,2);
  }
}
function compass(ctx,t) {
  artFrame(ctx,t);
  for(let r=58;r<=155;r+=24) circle(ctx,400,240,r,t.line);
  for(let n=0;n<16;n++){
    const a=n*Math.PI/8;
    line(ctx,400+140*Math.cos(a),240+140*Math.sin(a),400+155*Math.cos(a),240+155*Math.sin(a),t.line,2);
  }
  path(ctx,[[400,100],[425,220],[510,240],[425,260],[400,380],[375,260],[290,240],[375,220]],t.line,3,t.paper,true);
  path(ctx,[[400,100],[425,220],[400,240]],t.accent,2,t.accent,true);
  circle(ctx,400,240,10,t.line,t.paper);
}
function steps(ctx,t) {
  artFrame(ctx,t);circle(ctx,565,110,40,t.accent,t.accent);
  for(let i=0;i<5;i++){
    const x=135+i*105,y=348-i*37;
    path(ctx,[[x,y],[x+105,y],[x+105,383],[x,383]],t.line,3,t.paper,true);
    path(ctx,[[x,y],[x+28,y-24],[x+133,y-24],[x+105,y]],t.line,2,t.paper,true);
  }
  line(ctx,135,388,670,388,t.line,4);
}
function drawSlide(index, poster=false) {
  const canvas=document.createElement("canvas");canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d"), t=themes[index], s=poster
    ? {label:"ADMISSIONS / 2027", a:"Admissions", b:"are open.", sub:"Your future starts here.", cta:"Enquire about admissions", art:"campus"}
    : stories[index];
  frame(ctx,t);
  text(ctx,s.label,80,216,19,t.accent,"Arial","bold");
  text(ctx,s.a,76,359,116,t.ink,"Arial","bold");
  const size=s.b.length>11 ? 105 : 120;
  text(ctx,s.b,76,487,size,t.accent,"Georgia","italic");
  text(ctx,s.sub,80,548,25,t.ink);
  ctx.save();ctx.translate(140,590);ctx.scale(1,1);
  ({campus,book,compass,steps}[s.art])(ctx,t);ctx.restore();
  line(ctx,80,1095,1000,1095,t.ink,2);
  ctx.fillStyle=t.accent;
  ctx.beginPath();ctx.roundRect(80,1130,485,66,33);ctx.fill();
  text(ctx,s.cta,106,1173,23,t.paper,"Arial","bold");
  circle(ctx,528,1163,23,t.paper,null,2);
  line(ctx,518,1173,538,1153,t.paper,3);line(ctx,526,1153,538,1153,t.paper,3);line(ctx,538,1153,538,1165,t.paper,3);
  line(ctx,80,1240,1000,1240,t.ink,2);
  text(ctx,"NORTHLINE / ADMISSIONS 2027",80,1281,15,t.ink,"Arial","bold");
  text(ctx,poster ? "POSTER / 01" : String(index+1).padStart(2,"0")+" / 05",1000,1281,15,t.ink,"Arial","bold","right");
  return canvas;
}
async function save(name,blob) {
  const response=await fetch("/"+name,{method:"POST",body:blob});
  if(!response.ok) throw Error("Could not save "+name);
}
function png(canvas) {return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));}
async function record(slides) {
  const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext("2d"), stream=canvas.captureStream(30);
  const mime=["video/mp4","video/mp4;codecs=avc1.42E01E","video/webm;codecs=vp9","video/webm"].find(x=>MediaRecorder.isTypeSupported(x));
  if(!mime) throw Error("Video recording is unavailable in this browser.");
  const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:8000000});
  const chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  const done=new Promise(resolve=>{recorder.onstop=()=>resolve(new Blob(chunks,{type:mime}));});
  const duration=15000, start=performance.now();
  function scene(i,progress,alpha) {
    const t=themes[i];
    ctx.save();ctx.globalAlpha=alpha;
    ctx.fillStyle=t.paper;ctx.fillRect(0,0,1080,1920);
    text(ctx,"PB. / CREATIVE STUDIO",80,100,19,t.ink,"Arial","bold");
    text(ctx,"ADMISSIONS CAMPAIGN",1000,100,16,t.ink,"Arial","bold","right");
    line(ctx,80,130,1000,130,t.ink,2);
    const zoom=1+0.018*progress;
    ctx.translate(540,950);ctx.scale(zoom,zoom);
    ctx.drawImage(slides[i],-540,-675,1080,1350);
    ctx.restore();
  }
  function draw(now) {
    const elapsed=Math.max(0,Math.min(now-start,duration-1)), i=Math.min(4,Math.floor(elapsed/3000));
    const local=(elapsed-i*3000)/3000;
    if(i>0 && local<.16) {
      scene(i-1,1,1);scene(i,local,local/.16);
    } else scene(i,local,1);
    ctx.fillStyle=themes[i].ink;
    ctx.fillRect(81,1845,918*Math.min(1,elapsed/duration),6);
    if(now-start<duration) requestAnimationFrame(draw);
    else recorder.stop();
  }
  scene(0,0,1);recorder.start();requestAnimationFrame(draw);
  const blob=await done;stream.getTracks().forEach(track=>track.stop());return blob;
}
const poster=drawSlide(0,true);
document.querySelector("#formats").textContent = "Recording formats: " +
  ["video/mp4;codecs=avc1.42E01E","video/mp4","video/webm;codecs=vp9","video/webm"].filter(x=>MediaRecorder.isTypeSupported(x)).join(", ");
const slides=stories.map((_,i)=>drawSlide(i));
document.querySelector("#previews").append(poster);
slides.forEach(c=>document.querySelector("#previews").append(c));
document.querySelector("#render").addEventListener("click",async()=>{
  const status=document.querySelector("#status"),button=document.querySelector("#render");
  button.disabled=true;
  try {
    status.textContent="Saving poster and carousel…";
    await save("admission-poster.png",await png(poster));
    for(let i=0;i<slides.length;i++) await save("carousel-0"+(i+1)+".png",await png(slides[i]));
    status.textContent="Recording the 15-second reel. Keep this tab open…";
    const reel=await record(slides);
    await save(reel.type.startsWith("video/mp4") ? "admissions-reel.mp4" : "admissions-reel.webm",reel);
    status.textContent="Campaign artwork and reel saved.";
  } catch(error) {status.textContent=error.message;}
  finally {button.disabled=false;}
});
