import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const [base, dir] = process.argv.slice(2);
mkdirSync(dir, {recursive:true});
const browser = await chromium.launch({channel:"chrome",args:["--use-angle=metal"]});
const rows = [];
const pages = {robots:"robots", explore:"explore", fixed:"explore/fixed-shooter", turret:"explore/single-turret", compare:"compare", build:"build", lab:"lab"};
if (!dir.includes("baseline")) Object.assign(pages, {soft:"explore/soft-wheels", endless:"explore/endless-turret", gap:"compare?q=shooter&a=adjustable-gap&b=soft-wheels", enel:"robots/enel-32717"});
for(const [width,height,lang] of [[1366,768,"en"],[390,844,"en"],[820,1180,"kk"],[375,812,"ru"]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  const errors=[];
  page.on("pageerror", e=>errors.push(e.message.slice(0,150)));
  for (const [key,path] of Object.entries(pages)){
    if(process.env.ONLY && !process.env.ONLY.split(",").includes(key)) continue;
    const response=await page.goto(base+"/"+lang+"/"+path);
    await page.waitForFunction(()=>!document.querySelector('[data-state="loading"]'),null,{timeout:12000}).catch(()=>{});
    await page.waitForTimeout(850);
    const inspect=()=>page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth, states:[...document.querySelectorAll("[data-state]")].map(x=>x.dataset.state), ranges:document.querySelectorAll("input[type=range]").length}));
    const info=await inspect();
    const snap=(suffix="")=>page.screenshot({path:dir+"/"+width+"-"+key+suffix+".jpg",quality:84});
    await snap();
    if(key==="soft"||key==="gap"){
      const b=page.getByRole("button",{name:"NECTAR",exact:true}).first();
      if(await b.count()){
        if(width<1000) await b.tap(); else await b.click();
        info.nectar=await b.getAttribute("aria-pressed");
        await page.waitForTimeout(350);
        await snap("-nectar");
      } else errors.push("missing selector");
    }
    if(key==="lab" && !dir.includes("baseline")){
      const gap = page.locator("#gap");
      const spacing = gap.locator("dd").last();
      if(!/^134/.test(await spacing.innerText())) throw Error("Incorrect initial shaft spacing");
      await gap.getByRole("slider").last().press("ArrowRight");
      if(!/^136/.test(await spacing.innerText())) throw Error("Incorrect updated shaft spacing");
      await gap.screenshot({path:dir+"/"+width+"-spacing.jpg"});
    }
    if(key==="enel"){
      await page.locator("dl").first().scrollIntoViewIfNeeded();
      await snap("-profile");
    }
    rows.push({width,lang,key,status:response.status(),...info,errors:errors.splice(0)});
    writeFileSync(dir+(process.env.ONLY?"/focused.json":"/qa.json"),JSON.stringify(rows,null,1));
  }
  await page.close();
}
await browser.close();
