// Run from the repository root with sharp installed locally.
const fs = require("node:fs");
const path = require("node:path");
const {createHash} = require("node:crypto");
const sharp = require("sharp");
const hash = data => createHash("sha256").update(data).digest("hex").slice(0,20);
const files = fs.readdirSync("assets",{recursive:true})
  .filter(name=>name.endsWith(".png")).map(name=>name.replaceAll("\\","/")).sort();
const manifest = {};
let original=0, compressed=0;
async function convert(name){
  const src="assets/"+name, out="webp/"+name.replace(/\.png$/, ".webp");
  fs.mkdirSync(path.dirname(out),{recursive:true});
  const input=fs.readFileSync(src);
  const data=await sharp(input).webp({quality:90,alphaQuality:100,smartSubsample:true}).toBuffer();
  const before=await sharp(input).metadata(), after=await sharp(data).metadata();
  if(before.width!==after.width || before.height!==after.height)throw Error(src);
  fs.writeFileSync(out,data);
  manifest[src]={source:hash(input),url:out+"?v="+hash(data)};
  original+=input.length;
  compressed+=data.length;
}
(async()=>{
  for(let i=0;i<files.length;i+=3)await Promise.all(files.slice(i,i+3).map(convert));
  const sorted=Object.fromEntries(Object.keys(manifest).sort().map(key=>[key,manifest[key]]));
  fs.writeFileSync("webp/manifest.json",JSON.stringify(sorted,null,2)+"\n");
  console.log({count:files.length,original,compressed});
})();
