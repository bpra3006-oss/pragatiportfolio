const http=require("http"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"..");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".jpg":"image/jpeg",".png":"image/png",".mp4":"video/mp4"};
http.createServer((req,res)=>{
  const url=new URL(req.url,"http://127.0.0.1");
  const name=url.pathname.slice(1);
  if(req.method==="POST" && /^campaign-assets\/(beauty|hospitality|branding)\/(poster\.png|carousel-0[1-4]\.png|reel\.mp4)$/.test(name)){
    const chunks=[];let length=0;
    req.on("data",chunk=>{length+=chunk.length;if(length>80*1024*1024)req.destroy();else chunks.push(chunk);});
    req.on("end",()=>{fs.writeFileSync(path.join(root,name),Buffer.concat(chunks));res.end("Saved");});
    return;
  }
  const file=name==="render.html"||name==="creative-render.js"
    ? path.join(__dirname,name)
    : /^campaign-assets\/(beauty|hospitality|branding)\/[a-z-]+\.jpg$/.test(name) ? path.join(root,name) : null;
  if(!file || req.method!=="GET"){res.writeHead(404);res.end();return;}
  fs.readFile(file,(error,data)=>{
    if(error){res.writeHead(404);res.end();return;}
    res.setHeader("Content-Type",types[path.extname(file)]);res.end(data);
  });
}).listen(4175,"127.0.0.1",()=>console.log("Creative renderer: http://127.0.0.1:4175/render.html"));
