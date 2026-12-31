// Convert the browser's fragmented H.264 MP4 into a standard, seekable MP4.
const fs = require("fs");
const path = require("path");
const filename = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, "../campaign-assets/admissions-reel.mp4");
const input = fs.readFileSync(filename);
function boxes(buffer, start=0, end=buffer.length) {
  const result=[];
  for(let pos=start;pos+8<=end;) {
    const size=buffer.readUInt32BE(pos), type=buffer.toString("ascii",pos+4,pos+8);
    if(size<8 || pos+size>end) throw Error("Invalid MP4 box: "+type);
    result.push({type,pos,size,data:buffer.subarray(pos+8,pos+size)});
    pos+=size;
  }
  return result;
}
function box(type,...parts) {
  const data=Buffer.concat(parts), header=Buffer.alloc(8);
  header.writeUInt32BE(data.length+8);header.write(type,4,4,"ascii");
  return Buffer.concat([header,data]);
}
function u32(...values) {
  const out=Buffer.alloc(values.length*4);
  values.forEach((v,i)=>out.writeUInt32BE(v,i*4));return out;
}
const top=boxes(input), fragments=top.filter(x=>x.type==="moof");
if(!fragments.length) { console.log("MP4 is already finalized."); process.exit(0); }
const ftyp=input.subarray(top[0].pos,top[0].pos+top[0].size);
const moov=top.find(x=>x.type==="moov");
const chunks=[], sizes=[], durations=[], keyframes=[];
for(const fragment of fragments) {
  const traf=boxes(fragment.data).find(x=>x.type==="traf");
  const trun=boxes(traf.data).find(x=>x.type==="trun").data;
  const flags=trun.readUInt32BE(0)&0xffffff, count=trun.readUInt32BE(4);
  if((flags&0x300)!==0x300 || (flags&0xc00)) throw Error("Unexpected sample layout.");
  let pos=8;
  const offset=(flags&1) ? trun.readInt32BE(pos) : 0;
  if(flags&1)pos+=4;
  if(flags&4)pos+=4;
  keyframes.push(sizes.length+1);
  let bytes=0;
  for(let i=0;i<count;i++){
    durations.push(trun.readUInt32BE(pos));pos+=4;
    const size=trun.readUInt32BE(pos);pos+=4;sizes.push(size);bytes+=size;
  }
  const start=fragment.pos+offset;
  chunks.push({count,data:input.subarray(start,start+bytes)});
}
// Normalize the capture to exactly 15 seconds using its original frame timing.
const oldTotal=durations.reduce((a,b)=>a+b,0), target=450000;
let oldTime=0,newTime=0;
for(let i=0;i<durations.length;i++){
  oldTime+=durations[i];
  const next=Math.round(oldTime*target/oldTotal);
  durations[i]=next-newTime;newTime=next;
}
const runs=[];
durations.forEach(d=>{const last=runs[runs.length-1];if(last && last[1]===d)last[0]++;else runs.push([1,d]);});
function sampleTable(offsets, stsd) {
  const stts=box("stts",u32(0,runs.length),...runs.map(r=>u32(...r)));
  const stsc=box("stsc",u32(0,chunks.length),...chunks.map((c,i)=>u32(i+1,c.count,1)));
  const stsz=box("stsz",u32(0,0,sizes.length,...sizes));
  const stco=box("stco",u32(0,offsets.length,...offsets));
  const stss=box("stss",u32(0,keyframes.length,...keyframes));
  return box("stbl",stsd,stts,stsc,stsz,stco,stss);
}
function rebuild(data, offsets) {
  return Buffer.concat(boxes(data).map(item=>{
    if(item.type==="mvex") return Buffer.alloc(0);
    if(item.type==="stbl"){
      const stsd=boxes(item.data).find(x=>x.type==="stsd");
      return sampleTable(offsets,box("stsd",stsd.data));
    }
    if(["trak","mdia","minf"].includes(item.type)) return box(item.type,rebuild(item.data,offsets));
    if(["mvhd","tkhd","mdhd"].includes(item.type)){
      const copy=Buffer.from(item.data);
      if(copy[0]!==1) throw Error("Expected version 1 duration fields.");
      if(item.type==="tkhd")copy.writeBigUInt64BE(15000n,28);
      else copy.writeBigUInt64BE(item.type==="mdhd" ? 450000n : 15000n,24);
      return box(item.type,copy);
    }
    return box(item.type,item.data);
  }));
}
let movie=box("moov",rebuild(moov.data,chunks.map(()=>0)));
let offset=ftyp.length+movie.length+8;
const offsets=chunks.map(c=>{const current=offset;offset+=c.data.length;return current;});
movie=box("moov",rebuild(moov.data,offsets));
const media=box("mdat",...chunks.map(c=>c.data));
fs.writeFileSync(filename,Buffer.concat([ftyp,movie,media]));
console.log("Finalized standard MP4 with "+sizes.length+" samples, 15 seconds.");
