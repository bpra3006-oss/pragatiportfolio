const http = require("http");
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const allowed = new Set(["admission-poster.png","carousel-01.png","carousel-02.png","carousel-03.png","carousel-04.png","carousel-05.png","admissions-reel.webm","admissions-reel.mp4"]);
http.createServer((req,res) => {
  const name = new URL(req.url, "http://127.0.0.1").pathname.slice(1);
  if (req.method === "POST" && allowed.has(name)) {
    const chunks = [];
    let size = 0;
    req.on("data", chunk => { size += chunk.length; if (size > 80 * 1024 * 1024) req.destroy(); else chunks.push(chunk); });
    req.on("end", () => {
      fs.writeFileSync(path.join(root,"campaign-assets",name), Buffer.concat(chunks));
      res.writeHead(200); res.end("Saved");
    });
    return;
  }
  if (req.method === "GET" && ["render.html","render.js"].includes(name)) {
    res.setHeader("Content-Type", name.endsWith(".html") ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8");
    fs.createReadStream(path.join(__dirname,name)).pipe(res);
    return;
  }
  res.writeHead(404); res.end();
}).listen(4174,"127.0.0.1", () => console.log("Campaign renderer: http://127.0.0.1:4174/render.html"));
