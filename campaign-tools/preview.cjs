const http=require("http"),fs=require("fs"),path=require("path");
const root=path.resolve(__dirname,"..");
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".jpeg":"image/jpeg",".png":"image/png",".mp4":"video/mp4",".webm":"video/webm"};
http.createServer((req,res)=>{
  const pathname=new URL(req.url,"http://127.0.0.1").pathname;
  const file=path.resolve(root,"."+(pathname==="/" ? "/index.html" : pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return;}
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);res.end();return;}
    res.setHeader("Content-Type",types[path.extname(file)]||"application/octet-stream");res.end(data);
  });
}).listen(4173,"127.0.0.1",()=>console.log("Portfolio preview: http://127.0.0.1:4173"));
