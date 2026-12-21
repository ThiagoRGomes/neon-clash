const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {createHash}=require("node:crypto");
const manifest=require("../webp/manifest.json");
const root=path.join(__dirname,"..");
function hash(file){
  return createHash("sha256").update(fs.readFileSync(path.join(root,file))).digest("hex").slice(0,20);
}

test("cada PNG tem um WebP atualizado com versão baseada no conteúdo",()=>{
  const files=fs.readdirSync(path.join(root,"assets"),{recursive:true})
    .filter(name=>name.endsWith(".png")).map(name=>name.replaceAll("\\","/"));
  assert.equal(files.length,Object.keys(manifest).length);
  for(const file of files){
    const png="assets/"+file, webp="webp/"+file.replace(/\.png$/, ".webp");
    assert.equal(manifest[png]?.source,hash(png),png);
    assert.equal(manifest[png].url,webp+"?v="+hash(webp),webp);
  }
});
