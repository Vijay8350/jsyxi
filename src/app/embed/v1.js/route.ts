import { createHash } from "node:crypto";
import { EMBED_RUNTIME_JS } from "@/lib/tools/render/runtime";
import { CORS_HEADERS } from "@/lib/http";

// Public embed loader (§8). Single-line snippet:
//   <script async src="APP/embed/v1.js" data-jsyxi="EMBED_KEY"></script>
const LOADER = `
(function(){
  var s=document.currentScript;
  if(!s){var all=document.querySelectorAll('script[data-jsyxi]');s=all[all.length-1];}
  if(!s)return;
  var key=s.getAttribute('data-jsyxi'); if(!key)return;
  var base; try{base=new URL(s.src).origin;}catch(e){base='';}
  var vid; try{vid=localStorage.getItem('jsyxi_vid');if(!vid){vid=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('jsyxi_vid',vid);}}catch(e){vid='anon';}
  var page=location.host+location.pathname;
  fetch(base+'/api/embed/'+encodeURIComponent(key)).then(function(r){return r.json();}).then(function(d){
    if(!d||!d.ok)return;
    var cid='jw-root-'+key.replace(/[^a-zA-Z0-9_-]/g,'');
    var style=document.createElement('style');
    style.textContent=String(d.css).split('#jw-root').join('#'+cid);
    document.head.appendChild(style);
    var c=document.createElement('div'); c.id=cid; c.className='jsyxi-scope'; c.innerHTML=d.html;
    if(d.mode==='overlay'){document.body.appendChild(c);} else {s.parentNode.insertBefore(c,s.nextSibling);}
    if(window.__jsyxiInit){window.__jsyxiInit(c,d.toolKey,{preview:false});}
    function send(event){
      try{
        var payload=JSON.stringify({key:key,v:vid,p:page,event:event});
        if(!navigator.sendBeacon || !navigator.sendBeacon(base+'/api/view',payload)){
          fetch(base+'/api/view',{method:'POST',body:payload,keepalive:true}).catch(function(){});
        }
      }catch(e){}
    }
    send('view');
    c.addEventListener('click',function(e){
      if(e.isTrusted && e.target.closest && e.target.closest('a[href],button,[role="button"]')) send('click');
    },true);
  }).catch(function(){});
})();
`;

// The body only changes with a deploy, so hash it once per server process. A strong
// validator lets browsers revalidate the loader with a body-less 304 instead of
// re-downloading it after max-age.
const BODY = EMBED_RUNTIME_JS + "\n" + LOADER;
const ETAG = `"${createHash("sha256").update(BODY).digest("base64url")}"`;
const CACHE_HEADERS: Record<string, string> = {
  "Cache-Control": "public, max-age=300, stale-while-revalidate=86400",
  ETag: ETAG,
  ...CORS_HEADERS,
};

/** If-None-Match uses weak comparison (RFC 9110 §13.1.2): a proxy that gzips the
 *  response (e.g. Nginx) hands the browser W/"…", which must still match. */
function notModified(ifNoneMatch: string | null): boolean {
  if (!ifNoneMatch) return false;
  return ifNoneMatch.split(",").some((tag) => {
    const t = tag.trim();
    return t === "*" || (t.startsWith("W/") ? t.slice(2) : t) === ETAG;
  });
}

export async function GET(req: Request) {
  if (notModified(req.headers.get("if-none-match"))) {
    return new Response(null, { status: 304, headers: CACHE_HEADERS });
  }
  return new Response(BODY, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      ...CACHE_HEADERS,
    },
  });
}
