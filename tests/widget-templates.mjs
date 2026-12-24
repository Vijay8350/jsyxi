import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import { TOOLS } from "../src/lib/tools/registry.ts";
import { defaultsFromSchema } from "../src/lib/tools/types.ts";
import { buildWidgetDocument } from "../src/lib/tools/render/document.ts";
import { renderWidget } from "../src/lib/tools/render/index.ts";

const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await chromium.launch({ executablePath: existsSync(chrome) ? chrome : undefined, headless: true });
let count=0;
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:307,height:600}});
  await page.route("**/*",route=>route.abort());
  page.on("pageerror",e=>errors.push(e.message.slice(0,120)));
  for(const tool of TOOLS){
    for(const template of tool.templates){
      const cfg={...defaultsFromSchema(tool.schema),...template.preset};
      const doc=buildWidgetDocument(tool.key,cfg,{preview:true});
      await page.goto("about:blank");
      await page.setContent(doc,{waitUntil:"domcontentloaded"});
      const issue=await page.evaluate(()=>{
        if(!document.querySelector("#jw-root .jw"))return "Missing widget";
        const overflow=document.documentElement.scrollWidth-innerWidth;
        if(overflow>0)return "Overflow "+overflow;
      });
      if(issue)errors.push([tool.key,template.name,issue]);
      count++;
    }
  }
  console.log(count,"template previews",errors);
  if(errors.length)process.exitCode=1;

  // Injection guard: a markup-breaking payload in any scalar or list-item field must never reach
  // the rendered HTML/CSS unescaped (select/colour/number values are whitelisted or coerced).
  const PAYLOAD=`"'></style></script><img src=x onerror=top.XSSHIT=1>`;
  const SCALAR=["text","textarea","select","url","image","tel","email","datetime","color","number","toggle"];
  const injected=[];let variants=0;
  for(const tool of TOOLS){
    const base=defaultsFromSchema(tool.schema);
    const cfgs=[];
    for(const f of tool.schema.fields){
      if(SCALAR.includes(f.type))cfgs.push([f.key,{...base,[f.key]:PAYLOAD}]);
      if(f.type==="list")for(const itf of f.itemFields??[]){
        if(!SCALAR.includes(itf.type))continue;
        cfgs.push([f.key+"[]."+itf.key,{...base,[f.key]:(base[f.key]??[]).map(it=>({...it,[itf.key]:PAYLOAD}))}]);
      }
    }
    for(const [field,cfg] of cfgs)for(const preview of [true,false]){
      variants++;
      const {html,css}=renderWidget(tool.key,cfg,{id:"jw-root",preview,embedKey:"wgt_test",apiBase:"https://jsyxi.com"});
      if(html.includes("<img src=x")||/<\/(style|script)/i.test(css))injected.push(tool.key+"."+field+(preview?" (preview)":" (published)"));
    }
  }
  console.log(variants,"injection variants",injected);
  if(injected.length)process.exitCode=1;
} finally {await browser.close()}
