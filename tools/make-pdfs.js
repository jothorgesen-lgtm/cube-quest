// Makes the PDFs that the Print button shares on iPhone and iPad (one per Print tab, with and without the "Faces and turns" page).
// Run after any change to the print sheets: node tools/make-pdfs.js   (needs Playwright with Chromium)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const root=path.join(__dirname,'..'),out=path.join(root,'print');
(async()=>{
  const browser=await chromium.launch(),page=await browser.newPage({colorScheme:'light'});
  await page.goto(pathToFileURL(path.join(root,'index.html')).href+'#paper',{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  for(const f of ['500 20px Fredoka','700 20px Nunito'])
    if(!await page.evaluate(async f=>(await document.fonts.load(f)).length,f))throw new Error('Web font did not load: '+f);
  fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
  for(const tab of await page.$$eval('#ptabs button',bs=>bs.map(b=>b.dataset.t))){
    await page.click(`#ptabs button[data-t="${tab}"]`);
    for(const faces of [true,false]){
      await page.setChecked('#pfaces',faces);
      const file=await page.evaluate(()=>printPdf());
      await page.pdf({path:path.join(root,file),format:'Letter',printBackground:true,preferCSSPageSize:true});
      console.log(file,Math.round(fs.statSync(path.join(root,file)).size/1024)+' KB');
    }
  }
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
