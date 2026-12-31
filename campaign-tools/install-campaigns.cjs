const fs=require("fs"),path=require("path"),vm=require("vm");
const file=path.resolve(__dirname,"../projects-data.js");
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(file,"utf8").replace(/^\uFEFF/,""),sandbox);
const data=sandbox.window.PORTFOLIO_DATA;
const configs=[
  {
    id:"dewform-concept",old:"beauty-concept",category:"beauty",title:"Dewform Skincare Campaign",
    summary:"A photographic skincare concept built around daily rituals, tactile textures and a soft lilac editorial direction.",
    goal:"Introduce a fictional skincare label to an audience looking for a considered daily routine.",
    role:"Campaign concept, art direction, social layouts and motion design.",
    process:"A plum and lilac palette frames close-up stock photography. The poster establishes the campaign, the carousel explores texture and application, and the reel carries the story into motion.",
    results:"One Instagram poster, four carousel slides and a 15-second vertical reel. Concept work using licensed stock photography.",
    credits:[["Ron Lach","8140908"],["Mike Murray","5908374"],["Artem Podrez","6800938"],["SHVETS production","9775215"]]
  },
  {
    id:"casa-solenne-concept",old:"cafe-concept",category:"hospitality",title:"Casa Solenne Hospitality Campaign",
    summary:"A boutique-stay concept using atmospheric travel photography, deep teal and warm metallic accents.",
    goal:"Create an inviting visual campaign for a fictional boutique hospitality brand, with a focus on the guest experience.",
    role:"Campaign direction, editorial copy, social design and motion.",
    process:"A restrained border and serif headlines frame a sequence of arrival, room, dining and poolside moments. The reel uses gentle movement and fades to connect the scenes.",
    results:"One Instagram poster, four carousel slides and a 15-second vertical reel. The stock images depict different locations and do not represent a real property.",
    credits:[["Ahmet Çötür","24805054"],["Matteo Milan","20778678"],["Max Griss","36747301"],["Emre Ozyemisci","32458232"]]
  },
  {
    id:"morrow-coffee-concept",old:"studio-concept",category:"branding",title:"Morrow Coffee Brand Identity",
    summary:"A bold coffee brand identity concept with an original sunrise mark, cobalt and lime graphics, and photographic packaging mockups.",
    goal:"Build a distinctive visual identity for a fictional coffee company that can extend across packaging, print and social content.",
    role:"Brand concept, wordmark and symbol, visual system, mockup design and motion.",
    process:"The sunrise symbol and heavy wordmark form the identity. I applied the system to stock packaging, cards and cups, then built a short sequence around the brand and coffee ritual.",
    results:"One campaign poster, four identity carousel slides and a 15-second vertical reel. The brand is fictional and the photographs are licensed stock.",
    credits:[["Daniel & Hannah Snipes","29795384"],["Monstera Production","6373880"],["Mr. Mockup","12025359"],["Emre Öztürk","18715887"]]
  }
];
const labels={beauty:["Meet Dewform","Texture first","A moment of care","Your ritual, your pace"],hospitality:["The arrival","Room to unwind","An evening table","By the water"],branding:["Meet Morrow","The identity system","Coffee to go","The daily pour"]};
const photoSlugs={
  "8140908":"person-holding-a-dropper-with-liquid-8140908","5908374":"close-up-of-cream-smeared-on-paper-5908374",
  "6800938":"a-cosmetic-product-with-drop-pipette-cap-6800938","9775215":"serum-on-a-dropper-9775215",
  "24805054":"view-of-the-terrace-with-a-swimming-pool-at-the-resort-24805054","20778678":"bedroom-in-hotel-20778678",
  "36747301":"elegant-dinner-table-setting-in-a-cozy-restaurant-36747301","32458232":"luxury-resort-poolside-with-modern-architecture-32458232",
  "29795384":"minimalist-coffee-bag-with-blank-label-in-hand-29795384","6373880":"blank-business-cards-on-table-6373880",
  "12025359":"paper-cups-on-white-surface-12025359","18715887":"close-up-of-pouring-coffee-to-cup-18715887"
};
for(const config of configs){
  const category=config.category;
  const media=[
    {type:"image",src:"campaign-assets/"+category+"/poster.png",name:"poster.png",group:"Instagram poster",caption:config.title+" · poster"},
    ...labels[category].map((label,i)=>({type:"image",src:"campaign-assets/"+category+"/carousel-0"+(i+1)+".png",name:"carousel-0"+(i+1)+".png",group:"Four-slide carousel",caption:(i+1)+"/4 · "+label})),
    {type:"video",src:"campaign-assets/"+category+"/reel.mp4",name:"reel.mp4",group:"Vertical reel",caption:"15 seconds · 1080 × 1920 · silent"}
  ];
  const project={id:config.id,title:config.title,category,summary:config.summary,goal:config.goal,role:config.role,process:config.process,results:config.results,media,
    credits:config.credits.map(([name,id])=>({name,url:"https://www.pexels.com/photo/"+photoSlugs[id]+"/"}))};
  const index=data.projects.findIndex(p=>p.id===config.old || p.id===config.id);
  if(index<0)data.projects.push(project);else data.projects[index]=project;
}
data.publishedAt=Date.now();
fs.writeFileSync(file,"window.PORTFOLIO_DATA = "+JSON.stringify(data,null,2)+";\n");
