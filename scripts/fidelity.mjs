// node scripts/fidelity.mjs <base> <folder>      WIDTH=1366 takes one screen size, so three can run side by side.
import {chromium} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const [base,dir]=process.argv.slice(2);
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:"chrome",args:["--use-angle=metal"]});
const ids=["adjustable-hood","fixed-hood","soft-wheels","adjustable-gap","floating-wheel","twin-wheels","endless-turret","catapult"];
const records=[];
try {
 for(const [width,height,lang] of [[1366,768,"en"],[390,844,"ru"],[820,1180,"kk"]]){
  if (process.env.WIDTH && +process.env.WIDTH!==width) continue;
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000});
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  p.on("response",r=>{if(r.status()>=400) errors.push([r.status(),r.url()])});
  for(const id of ids){
    const label={en:"The principle, drawn",ru:"Принцип на схеме",kk:"Принцип сызбада"}[lang];
    const result=await p.goto(base+"/"+lang+"/explore/"+id);
    const ready=()=>p.locator('[data-state=ready] canvas').first().waitFor({timeout:25000});
    await ready();
    const b=p.getByRole("button",{name:label,exact:true});
    if(await b.count()) await b.click();
    const opt=p.locator('select').filter({has:p.locator('option',{hasText:label})});
    if(await opt.count())await opt.selectOption({label});
    await p.waitForTimeout(240);
    await ready();
    const snap=async(suffix="")=>{
      await p.waitForTimeout(640);
      await p.screenshot({path:dir+"/"+width+"-"+id+suffix+".jpg",quality:90});
    };
    await snap();
    if(lang==="en"){
      const nectar=p.getByRole("button",{name:"NECTAR",exact:true});
      if(await nectar.count())await nectar.click();
      await p.getByRole("slider",{name:"Cycle position"}).evaluate(el=>{
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,"720");
        el.dispatchEvent(new Event("input",{bubbles:true}));
      });
      await p.evaluate(()=>scrollTo(0,0));
      await snap("-motion");
    }
    const row={width,id,status:result.status(),overflow:await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),errors:errors.splice(0)};
    records.push(row);console.log(JSON.stringify(row));
    writeFileSync(dir+"/checks"+(process.env.WIDTH?"-"+process.env.WIDTH:"")+".json",JSON.stringify(records,null,1));
  }
  await p.close();
 }
 assert(records.every(r=>!r.errors.length&&r.overflow===0&&r.status===200));
} finally {await browser.close()}
