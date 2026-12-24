// Chatbot runtime, shared by the full embed runtime (EMBED_RUNTIME_JS) and the lightweight
// marketing-site assistant (CHATBOT_RUNTIME_JS). Same constraints as runtime.ts: plain JS in a
// template literal — no template interpolation, no backslash escapes, no regex; build DOM with
// createElement/textContent (never innerHTML with data).

export const CHATBOT_INIT_JS = `
  function initChatbot(root){
    function cq(el,sel){return el.querySelector(sel)}
    var wrap=cq(root,'.jw-cbot'); if(!wrap) return;
    var launch=cq(wrap,'.jw-cbot-launch');
    var panel=cq(wrap,'.jw-cbot-panel');
    var closeb=cq(wrap,'.jw-cbot-close');
    var msgs=cq(wrap,'.jw-cbot-msgs');
    var form=cq(wrap,'.jw-cbot-input');
    var input=form?cq(form,'input'):null;
    if(!panel||!msgs||!form||!input) return;
    var preview=wrap.getAttribute('data-preview')==='1';
    var ai=wrap.getAttribute('data-ai')==='1';
    var endpoint=wrap.getAttribute('data-endpoint')||'';
    var fallback=wrap.getAttribute('data-fallback')||"I'm not sure about that — please contact our team.";
    var faq=[]; try{ faq=JSON.parse(wrap.getAttribute('data-faq')||'[]'); }catch(e){}
    var history=[];
    if(!panel.id){ panel.id='jw-cbot-'+Math.random().toString(36).slice(2,10); }
    if(launch){ launch.setAttribute('aria-controls',panel.id); launch.setAttribute('aria-expanded','false'); }
    function scrollDown(){ msgs.scrollTop=msgs.scrollHeight; }
    function isOpen(){ return wrap.className.indexOf('jw-cbot-open')>-1; }
    function open(){
      panel.removeAttribute('hidden'); panel.offsetHeight;
      if(!isOpen())wrap.className+=' jw-cbot-open';
      if(launch)launch.setAttribute('aria-expanded','true');
      setTimeout(function(){ try{input.focus()}catch(e){} scrollDown(); },300);
    }
    function shut(){
      wrap.className=wrap.className.split(' jw-cbot-open').join('');
      if(launch){ launch.setAttribute('aria-expanded','false'); try{launch.focus()}catch(e){} }
      setTimeout(function(){ if(!isOpen()) panel.setAttribute('hidden',''); },340);
    }
    if(launch)launch.addEventListener('click',open);
    if(closeb)closeb.addEventListener('click',shut);
    panel.addEventListener('keydown',function(e){ if(e.key==='Escape'||e.key==='Esc'){ e.preventDefault(); shut(); } });
    if(wrap.getAttribute('data-open')==='1') open();
    function bubble(text,who){
      var d=document.createElement('div');
      d.className='jw-cbot-msg jw-cbot-'+(who==='user'?'user':'bot');
      d.textContent=text; msgs.appendChild(d); scrollDown(); return d;
    }
    function typing(){
      var d=document.createElement('div');
      d.className='jw-cbot-msg jw-cbot-bot jw-cbot-typing';
      d.setAttribute('aria-label','Assistant is typing');
      for(var i=0;i<3;i++){ d.appendChild(document.createElement('span')); }
      msgs.appendChild(d); scrollDown(); return d;
    }
    function localAnswer(text){
      var t=text.toLowerCase(); var best=null,score=0;
      for(var i=0;i<faq.length;i++){
        var qq=(''+(faq[i].q||'')).toLowerCase(); if(!qq)continue;
        var s=0; if(t.indexOf(qq)>-1)s+=5;
        var words=qq.split(' ');
        for(var w=0;w<words.length;w++){ if(words[w].length>3 && t.indexOf(words[w])>-1)s++; }
        if(s>score){score=s;best=faq[i];}
      }
      return (best&&score>0)?best.a:null;
    }
    function reply(text){
      var local=localAnswer(text);
      if(local){ bubble(local,'bot'); history.push({role:'user',content:text}); history.push({role:'assistant',content:local}); return; }
      if(ai && endpoint && !preview){
        var t=typing(); var hist=history.slice(-6);
        fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:hist})})
          .then(function(r){return r.json()})
          .then(function(d){ if(t.parentNode)t.parentNode.removeChild(t); var ans=(d&&d.reply)?d.reply:fallback; bubble(ans,'bot'); history.push({role:'user',content:text}); history.push({role:'assistant',content:ans}); })
          .catch(function(){ if(t.parentNode)t.parentNode.removeChild(t); bubble(fallback,'bot'); });
      } else { bubble(fallback,'bot'); }
    }
    function send(text){ text=(''+(text||'')).trim(); if(!text)return; bubble(text,'user'); input.value=''; var sug=cq(wrap,'.jw-cbot-sugs'); if(sug)sug.style.display='none'; reply(text); }
    form.addEventListener('submit',function(e){ e.preventDefault(); send(input.value); });
    Array.prototype.slice.call(wrap.querySelectorAll('.jw-cbot-sug')).forEach(function(b){ b.addEventListener('click',function(){ send(b.textContent); }); });
  }
`;

/** Minimal runtime for pages that only need the chatbot (the marketing-site assistant).
 * Exposes window.__jsyxiChatInit(root) and never touches window.__jsyxiInit. */
export const CHATBOT_RUNTIME_JS = "(function(){" + CHATBOT_INIT_JS + "\nwindow.__jsyxiChatInit=function(root){try{initChatbot(root)}catch(e){if(window.console)console.warn('jsyxi chat',e)}};\n})();";
