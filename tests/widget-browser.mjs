// Use only with a seeded disposable database and a production build against it.
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import next from "next";
import { PrismaClient } from "../src/generated/prisma/index.js";
import { TOOLS } from "../src/lib/tools/registry.ts";
import { demoKey } from "../src/lib/demo.ts";

const target = new URL(process.env.DATABASE_URL);
assert.equal(target.hostname, "127.0.0.1");
assert.equal(target.pathname, "/jsyxi_test");
process.env.NODE_ENV = "production";
process.env.MAIL_TRANSPORT = "log";
delete process.env.DEEPSEEK_API_KEY;
const db = new PrismaClient();
const server = createServer();
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = process.env.APP_URL = "http://127.0.0.1:" + server.address().port;
const storefront = createServer((req,res) => {
  const key = req.url.split("/").pop();
  if (!/^wgt_[a-z0-9]+$/.test(key)) return res.writeHead(404).end();
  res.writeHead(200, {"content-type":"text/html"});
  res.end('<!doctype html><meta name="viewport" content="width=device-width"><body><script async src="'+origin+'/embed/v1.js" data-jsyxi="'+key+'"></script><div style="height:1800px"></div></body>');
});
await new Promise(resolve => storefront.listen(0,"127.0.0.1",resolve));
const host = "http://127.0.0.1:" + storefront.address().port;
const app = next({ dev: false, hostname: "127.0.0.1", port: server.address().port });
server.on("request", app.getRequestHandler());
const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await chromium.launch({ executablePath: existsSync(chrome) ? chrome : undefined, headless: true });
const sharedName = "QA shared " + randomUUID().slice(0,8);
const results = [];
const subset = process.argv.slice(2);
const tools = TOOLS.filter(t => !subset.length || subset.includes(t.key));
const getButton = (page, name) => page.getByRole("button", { name, exact: true });
const wait = { waitUntil: "domcontentloaded" };
const rowFor = id => db.widget.findUniqueOrThrow({ where: { id } });

async function testWidget(page, embed, tool, result) {
  const key = tool.key;
  const url = origin + "/tools/" + key;
  result.stage = "demo";
  await page.goto(url, wait);
  const frame = page.frameLocator('iframe[title="Widget preview"]');
  const demo = frame.locator(".jsyxi-scope .jw").first();
  await demo.waitFor({state: "attached"});
  const templates = page.locator('#demo [aria-label="Apply a template"] button');
  const count = await templates.count();
  assert.ok(count, key + " no templates");
  for (let i = count - 1; i >= 0; i--) {
    await templates.nth(i).click();
    await page.waitForFunction(k => Boolean(localStorage.getItem(k)), demoKey(key));
    await demo.waitFor({state:"attached"});
  }
  result.templates = count;
  const stored = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), demoKey(key));
  await getButton(page, "Mobile preview").click();
  await page.setViewportSize({width:375,height:812});
  await getButton(page, "Show live preview").click();
  await demo.waitFor({state:"attached"});
  result.mobile = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  result.preview = await demo.evaluate(el => {
    const d=el.ownerDocument;
    return [el.getBoundingClientRect().width, d.documentElement.scrollWidth - d.defaultView.innerWidth, el.innerText.slice(0,50)];
  });
  await page.setViewportSize({width:1280,height:900});
  result.stage = "resume";
  await page.goto(origin + "/app/catalog/" + key + "?demo=1", wait);
  await page.locator("input[name=demoConfig]").waitFor({state:"attached"});
  await getButton(page,"Create & open builder").click();
  await page.waitForURL("**/app/widgets/**");
  const id = new URL(page.url()).pathname.split("/")[3];
  assert.deepEqual((await rowFor(id)).draftConfig,stored);
  result.stage = "save";
  const name = "QA " + key + " " + randomUUID().slice(0,8);
  const nameBox = page.getByLabel("Widget name",{exact:true});
  await nameBox.fill(name);
  const textField=page.locator('input[id^="field-"][type="text"], textarea[id^="field-"]').first();
  if(await textField.count()){
    const field=(await textField.getAttribute("id")).slice(6);
    if(["heading","label","title","description","headline","message","buttonText","botName","subtitle"].includes(field)){
      stored[field] = name;
      await textField.fill(name);
      result.edited=field;
    }
  }
  if(key==="whatsapp"){
    await getButton(page,"Publish").click();
    await page.getByText(/Enter your WhatsApp number/).waitFor();
    assert.equal((await rowFor(id)).publishedConfig,null);
    stored.phone="12025550123";
    await page.locator("#field-phone").fill(stored.phone);
  }
  if(key==="countdown"){
    await getButton(page,"Publish").click();
    await page.getByText(/Set a future end date/).waitFor();
    assert.equal((await rowFor(id)).publishedConfig,null);
    const local = (new Date().getFullYear()+2)+"-01-02T12:00";
    await page.locator('#field-endAt').fill(local);
    stored.endAt=await page.evaluate(value=>new Date(value).toISOString(),local);
  }
  result.stage = "publish";
  await getButton(page,"Publish").click();
  await getButton(page,"Unpublish").waitFor();
  const live = await rowFor(id);
  assert.equal(live.name,name);
  assert.deepEqual(live.publishedConfig,stored);
  result.stage = "embed";
  const stats = key==="visitors" ? embed.waitForResponse(r=>r.url().includes("/api/embed/stats/")) : null;
  await embed.goto(host+"/site/" + live.embedKey,wait);
  const root=embed.locator(".jsyxi-scope .jw").first();
  await root.waitFor({state:"attached",timeout:3500});
  result.embed=await root.evaluate(el => [el.className,document.documentElement.scrollWidth-innerWidth]);
  result.stage = "interaction";
  if(stats)assert.equal((await (await stats).json()).ok,true);
  await exercise(embed, key, live, result);
  if(key==="faq"){
    result.stage="stale draft";
    await db.widget.update({where:{id},data:{configVersion:{increment:1}, name:"Other tab"}});
    await nameBox.fill("Old tab");
    await getButton(page,"Update & republish").press("Enter");
    await page.getByText("Edited elsewhere",{exact:true}).waitFor();
    const newer=await rowFor(id);
    assert.equal(newer.name,"Other tab");
    assert.equal(+newer.publishedAt,+live.publishedAt);
    result.conflictBlocked=true;
  }
  assert.ok(result.interaction,"Missing widget check");
  result.stage = "unpublish";
  await getButton(page,"Unpublish").click();
  await getButton(page,"Publish").waitFor();
  const res=await fetch(origin + "/api/embed/" + live.embedKey);
  assert.equal((await res.json()).ok,false);
  assert.equal(result.mobile,0,"page overflow");
  assert.equal(result.preview[1],0,"preview overflow");
  assert.equal(result.embed[1],0,"embed overflow");
  result.stage="passed";
}

async function exercise(embed,key,live,result) {
  const click=selector=>embed.locator(selector).first().click();
  const visible=selector=>embed.locator(selector).first().waitFor({state:"visible"});
  const hidden=selector=>embed.locator(selector).first().waitFor({state:"hidden"});
  const content={
    reviews:".jw-card .jw-star",instagram:".jw-igcell",logos:".jw-logo",team:".jw-tcard",timeline:".jw-tlnode",
    menu:".jw-mitem",pricing:".jw-plan .jw-price",features:".jw-feat",comparison:".jw-cmp table",
    marquee:".jw-mq-item",banner:".jw-banner-h",rating:".jw-rt-num",contactcard:".jw-cc-name",
    socialicons:".jw-si[href]",button:".jw-cbtn[href]",audio:"audio[controls][src]",flipcard:".jw-fc-front",
  };
  if(content[key]){
    await visible(content[key]);
    result.interaction="Check rendered content "+content[key];
  }
  assert.equal(await embed.locator('a[href="https://#"]').count(),0);
  if(key==="whatsapp")assert.match(await embed.locator(".jw-wago").getAttribute("href"),/^https:\/\/wa\.me\/12025550123/);
  if(key==="maps"){
    for(const selector of [".jw-mapwrap iframe",".jw-dir"]){
      const url=new URL(await embed.locator(selector).getAttribute(selector===".jw-dir"?"href":"src"));
      assert.equal(url.searchParams.get("q"),live.publishedConfig.query);
    }
    result.interaction="Map and directions destination";
  }
  if(key==="hours"){
    await visible(".jw-today");
    assert.match(await embed.locator(".jw-status").innerText(),/Open now|Closed/);
    result.interaction="Current day and opening status";
  }
  if(key==="visitors"){
    await visible(".jw-vnum");
    assert.match(await embed.locator(".jw-vnum").innerText(),/^[0-9,]+$/);
    result.interaction="Visitor statistics API and counter";
  }
  if(["counter","stats"].includes(key)){
    const selector={counter:".jw-cval",stats:".jw-stat-v",visitors:".jw-vnum"}[key];
    await embed.waitForFunction(s=>parseFloat(document.querySelector(s)?.textContent)>0,selector);
    result.interaction="Numbers updated";
  }
  if(key==="typewriter"){
    const first=await embed.locator(".jw-tw-dyn").innerText();
    await embed.waitForFunction(s=>document.querySelector(".jw-tw-dyn").innerText!==s,first);
    result.interaction="Animated text changes";
  }
  if(key==="progressbar"){
    await embed.evaluate(()=>scrollTo(0,900));
    await embed.waitForFunction(()=>parseFloat(document.querySelector(".jw-progress-fill").style.width)>0);
    result.interaction="Progress changes on scroll";
  }
  if(key==="beforeafter"){
    const wrap=embed.locator(".jw-bawrap");
    await wrap.click({position:{x:20,y:20}});
    assert.ok(await wrap.evaluate(el=>parseFloat(el.style.getPropertyValue("--p"))<20));
    result.interaction="Adjust image divider";
  }
  if(key==="imagehotspots"){
    await click(".jw-hs-pin");
    await visible(".jw-hs-pin.jw-open .jw-hs-tip");
    result.interaction="Open hotspot";
  }
  if(key==="testimonialslider"){
    await click(".jw-ts-next");
    assert.ok(await embed.locator(".jw-ts-slide").nth(1).evaluate(el=>el.classList.contains("jw-on")));
    result.interaction="Next testimonial";
  }
  if(key==="socialshare"){
    await embed.evaluate(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.testClipboard=text}}}));
    await click('.jw-sh[data-net="copy"]');
    await visible(".jw-sh-toast");
    assert.equal(await embed.evaluate(()=>window.testClipboard),embed.url());
    result.interaction="Copy current URL with simulated clipboard";
  }
  const panels={
    whatsapp:[".jw-wabtn",".jw-wapanel",".jw-waclose"],
    portfolio:[".jw-pcell",".jw-pmodal",".jw-pmx"],
    jobs:[".jw-jview",".jw-jmodal",".jw-jmx"],
    accessibility:[".jw-a11ybtn",".jw-a11ypanel",".jw-a11yclose"],
    chatbot:[".jw-cbot-launch",".jw-cbot-panel",".jw-cbot-close"],
    gallery:[".jw-gcell",".jw-lb",".jw-lbx"],
    video:[".jw-vthumb",".jw-vmodal","Escape"],
  };
  if(panels[key]){
    const [open,panel,close]=panels[key];
    await hidden(panel);
    await click(open);
    await visible(panel);
    if(close==="Escape")await embed.keyboard.press(close);else await click(close);
    await hidden(panel);
    result.interaction="Open and close";
  }
  const dismiss={popup:[".jw-close",".jw-popup"],cookie:[".jw-ckok",".jw-cookie"],agegate:[".jw-agok",".jw-agegate"],announcement:[".jw-abar-x",".jw-abar"]};
  if(dismiss[key]){
    const [button,panel]=dismiss[key];
    await click(button);
    await hidden(panel);
    await embed.reload(wait);
    await embed.locator(panel).waitFor({state:"attached"});
    await hidden(panel);
    result.interaction="Dismiss and reload";
  }
  if(key==="faq"){
    const btn=embed.locator(".jw-q").first(),before=await btn.getAttribute("aria-expanded");
    await btn.click();
    assert.equal(await btn.getAttribute("aria-expanded"),before==="true"?"false":"true");
    result.interaction="Toggle answer";
  }
  if(key==="tabs"){
    await embed.locator(".jw-tab").nth(1).click();
    await visible('.jw-pane.jw-on[data-i="1"]');
    result.interaction="Change tabs";
  }
  if(key==="calendar"){
    await visible(".jw-cev:visible");
    const link=await embed.locator('.jw-cev a[href*="calendar.google"]').first().getAttribute("href");
    const [start,end]=new URL(link).searchParams.get("dates").split("/");
    assert.ok(end>start && start.includes("T"));
    result.interaction="Upcoming events and time range";
  }
  if(key==="backtotop"){
    await embed.evaluate(()=>scrollTo(0,1000));
    await click(".jw-bttbtn");
    await embed.waitForFunction(()=>scrollY===0);
    result.interaction="Scroll to top";
  }
  if(key==="countdown"){
    assert.ok(Number(await embed.locator('.jw-num[data-u=days]').innerText())>0);
    result.interaction="Missing deadline blocked and future timer running";
  }
  if(key==="storelocator"){
    await embed.locator(".jw-slbtn").nth(1).click();
    assert.ok(await embed.locator(".jw-slitem").nth(1).evaluate(el=>el.classList.contains("jw-active")));
    result.interaction="Change store";
  }
  if(key==="calculator"){
    const total=embed.locator(".jw-calctotal"),before=await total.innerText();
    await embed.locator(".jw-calcin").first().evaluate(el=>{el.value=el.max||"123";el.dispatchEvent(new Event("input"))});
    assert.notEqual(await total.innerText(),before);
    result.interaction="Recalculate total";
  }
  if(key==="slider"){
    await click(".jw-slnext");
    await visible('.jw-sldot.jw-active[data-i="1"]');
    result.interaction="Next slide";
  }
  if(key==="coupon"){
    await embed.evaluate(()=>{Object.defineProperty(navigator,"clipboard",{value:{writeText:()=>Promise.reject(Error())}});document.execCommand=()=>false});
    const dialog=embed.waitForEvent("dialog");
    const press=click(".jw-cp-btn");
    const prompt=await dialog;
    await prompt.dismiss();
    await press;
    assert.equal(prompt.defaultValue(),live.publishedConfig.code);
    result.interaction="Manual copy fallback";
  }
  if(key==="form"){
    await embed.locator('.jw-form [name=name]').fill("Widget tester");
    await embed.locator('.jw-form [name=email]').fill("widget@example.invalid");
    await embed.locator('.jw-form [name=message]').fill("Test message");
    await embed.route("**/api/embed/form/*", route => route.fulfill({ status: 503, json: {ok:false}, headers: {"access-control-allow-origin":"*"} }), {times:1});
    await embed.locator(".jw-submit").click();
    await embed.locator(".jw-form [role=alert]:visible, .jw-success:visible").first().waitFor();
    result.failedSubmissionShownAsSuccess=await embed.locator(".jw-success").isVisible();
    assert.equal(result.failedSubmissionShownAsSuccess,false);
    assert.equal(await embed.locator('.jw-form [name=message]').inputValue(),"Test message");
    await click(".jw-submit");
    await visible(".jw-success");
    assert.equal(await db.lead.count({where:{widgetId:live.id}}),1);
    result.interaction="503, retry and one saved lead";
  }
}

async function worker() {
  const context = await browser.newContext({viewport:{width:1280,height:900}, reducedMotion:"reduce"});
  context.setDefaultTimeout(7000);
  await context.route("**/*", route=>{
    if (route.request().headers()['next-router-prefetch']) return route.abort();
    const url = new URL(route.request().url());
    if(url.origin === origin && !url.pathname.startsWith("/_next/image")) return route.continue();
    if(url.origin===host) return route.continue();
    if(route.request().resourceType()==="image")return route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#078"/></svg>'});
    return route.abort();
  });
  const page = await context.newPage(), embed=await context.newPage();
  await embed.setViewportSize({width:375,height:812});
  if (process.env.QA_DEBUG) {
    embed.on("response", async r=>console.log("EMBED",r.url().slice(0,100),r.status(),r.url().includes('/api/embed/') ? (await r.text().catch(()=>"")).slice(0,110) : ""));
    embed.on("requestfailed",r=>console.log("FAILED",r.url().slice(0,90),r.failure()));
    embed.on("console",msg=>console.log("LOG",msg.text().slice(0,160)));
    embed.on("pageerror",e=>console.log(e.message));
  }
  const email = randomUUID()+"@example.invalid";
  await page.goto(origin+"/signup",wait);
  await page.locator("#name").fill("Tester" + email.slice(0,8));
  await page.locator("#email").fill(email);
  await page.locator("#workspaceName").fill(sharedName);
  await page.locator("#password").fill(randomUUID());
  await getButton(page,"Create free account").click();
  await page.waitForURL("**/app");
  const user = await db.user.findUniqueOrThrow({where:{email}});
  const plan = await db.plan.findFirstOrThrow({where:{maxWidgets:{gte:49}}});
  await db.workspace.update({where:{id:user.defaultWorkspaceId},data:{planId:plan.id}});
  while (tools.length) {
    const tool=tools.shift();
    const result={key:tool.key,errors:[]};
    const note=e=>result.errors.push(e.message.slice(0,150));
    for (const p of [page,embed])p.on("pageerror",note);
    try { await testWidget(page,embed,tool,result); }
    catch(e) { result.error=e.message.slice(0,800); }
    for (const p of [page,embed])p.off("pageerror",note);
    results.push(result);
    console.log(result.key,result.stage,result.error?.split("\n")[0]??"");
    writeFileSync(join(".next","widget-results.json"),JSON.stringify(results,null,2));
    if(results.length>=5 && results.every(r=>r.error))break;
  }
  await context.close();
}
try {
  await app.prepare();
  await Promise.all(Array.from({length:Math.min(3,tools.length)},worker));
  assert.ok(results.length);
  const issues=results.filter(r=>r.error||r.errors.length||r.failedSubmissionShownAsSuccess);
  console.log("Checked",results.length,"widgets.",issues.length,"issues.");
  if(issues.length)process.exitCode=1;
} catch (error) {
  console.error(error);
  process.exitCode=1;
} finally {
  await browser.close();
  await db.$disconnect();
  storefront.closeAllConnections();
  storefront.close();
  server.closeAllConnections();
  server.close();
  await app.close();
}
