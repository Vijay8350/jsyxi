// AI Assistant (chatbot) renderer — split out of render/index.ts so the marketing site's
// "Ask Jsyxi" bubble can import just this (plus CHATBOT_RUNTIME_JS) instead of the whole engine.
// renderWidget() re-uses it for the embeddable Chatbot tool. Safe on raw config: every value is
// escaped / whitelisted here even though renderWidget() also sanitizes first.
import { arr, bool, brandingHtml, col, esc, pick, safeUrl, scopeBase, type Cfg, type RenderOpts, type RenderResult } from "./helpers";

const SITE_ASSISTANT_ICON = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M21 12a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.1-5A9 9 0 1 1 21 12Z"/><path d="M8 10h8m-8 4h5"/></svg>';

/** Chatbot markup + scoped CSS (without the shared base rules). */
export function renderChatbot(config: Cfg, opts: RenderOpts): RenderResult {
  const r = `#${opts.id}`;
  const apiBase = opts.apiBase ?? "";
  const brand = brandingHtml(!!opts.branding, apiBase, "chatbot");
  const primary = col(config.primaryColor, "#0d9488");
  const pos = pick(config.position, ["bottom-right", "bottom-left"] as const, "bottom-right") === "bottom-left" ? "left" : "right";
  const ai = bool(config.aiEnabled, true);
  const endpoint = opts.embedKey ? `${apiBase}/api/embed/chat/${opts.embedKey}` : "";
  const avatar = String(config.avatar ?? "");
  const icon = String(config.launcherIcon ?? "💬");
  const name = esc(config.botName || "Assistant");
  const faqArr = arr(config.knowledge)
    .map((k) => ({ q: String(k.question ?? ""), a: String(k.answer ?? "") }))
    .filter((k) => k.q && k.a);
  const faqJson = esc(JSON.stringify(faqArr));
  const sugs = arr(config.suggestions).map((s) => `<button type="button" class="jw-cbot-sug">${esc(s.text)}</button>`).join("");
  const av = avatar
    ? `<img class="jw-cbot-av" src="${safeUrl(avatar)}" alt=""/>`
    : `<span class="jw-cbot-av jw-cbot-av-ic" aria-hidden="true">${esc(icon)}</span>`;
  const label = config.launcherLabel ? esc(config.launcherLabel) : "";
  const html = `<div class="jw jw-cbot" data-pos="${pos}" data-ai="${ai ? "1" : "0"}" data-preview="${opts.preview ? 1 : 0}" data-open="${bool(config.openByDefault, false) ? 1 : 0}" data-endpoint="${esc(endpoint)}" data-fallback="${esc(config.fallbackMessage)}" data-faq="${faqJson}">
        <button type="button" class="jw-cbot-launch" aria-haspopup="dialog" aria-expanded="false" ${label ? "" : 'aria-label="Open chat"'} style="background:${primary}">
          <span class="jw-cbot-launch-ic" aria-hidden="true">${opts.id === "jw-site-assistant" ? SITE_ASSISTANT_ICON : esc(icon)}</span>
          ${label ? `<span class="jw-cbot-launch-lbl">${label}</span>` : ""}
        </button>
        <div class="jw-cbot-panel" role="dialog" aria-label="Chat with ${name}" hidden>
          <div class="jw-cbot-head" style="background:${primary}">
            ${av}
            <div class="jw-cbot-hid"><b>${name}</b><em><i class="jw-cbot-status" aria-hidden="true"></i>${ai ? "AI Assistant · online" : "We're here to help"}</em></div>
            <button type="button" class="jw-cbot-close" aria-label="Close chat">&times;</button>
          </div>
          <div class="jw-cbot-msgs" role="log" aria-live="polite" aria-label="Conversation"><div class="jw-cbot-msg jw-cbot-bot">${esc(config.welcomeMessage)}</div></div>
          ${sugs ? `<div class="jw-cbot-sugs">${sugs}</div>` : ""}
          ${ai ? '<div style="padding:6px 12px;background:white;font-size:12px;line-height:1.4;color:#334155">AI chat sends messages and conversation history to DeepSeek. Avoid sensitive details. <a href="https://jsyxi.com/legal/privacy" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;color:#115e59">Privacy</a></div>' : ""}
          <form class="jw-cbot-input">
            <input type="text" aria-label="Chat message" placeholder="${esc(config.inputPlaceholder || "Type your message…")}" autocomplete="off"/>
            <button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 20.5v-6l8-2.5-8-2.5v-6l19 8.5z"/></svg></button>
          </form>
          ${brand}
        </div>
      </div>`;
  const side = pos === "left" ? "left:20px" : "right:20px";
  const origin = pos === "left" ? "bottom left" : "bottom right";
  const css = `
        ${r} .jw-cbot{font-family:inherit}
        ${r} .jw-cbot-launch{position:fixed;bottom:20px;${side};z-index:2147482000;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;color:#fff;padding:0 20px 0 0;height:60px;cursor:pointer;box-shadow:0 14px 34px -8px rgba(0,0,0,.5),0 4px 10px rgba(0,0,0,.2);background-image:linear-gradient(135deg,rgba(255,255,255,.16),rgba(0,0,0,.12));transition:transform .25s cubic-bezier(.34,1.5,.5,1),opacity .25s,box-shadow .25s;animation:jw-cbot-pop .6s cubic-bezier(.34,1.56,.5,1) backwards}
        ${r} .jw-cbot-launch:before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:-1;animation:jw-cbot-ring 2.8s ease-out infinite}
        ${r} .jw-cbot-launch:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 20px 42px -8px rgba(0,0,0,.55)}
        ${r} .jw-cbot-launch:active{transform:translateY(-1px) scale(.98)}
        ${r} .jw-cbot-launch:focus-visible,${r} .jw-cbot-close:focus-visible,${r} .jw-cbot-sug:focus-visible,${r} .jw-cbot-input button:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px ${primary}}
        ${r} .jw-cbot-launch-ic{display:inline-flex;align-items:center;justify-content:center;width:60px;height:60px;font-size:27px;animation:jw-cbot-bob 3.2s ease-in-out infinite}
        ${r} .jw-cbot-launch-lbl{font-weight:600;font-size:15px;white-space:nowrap;padding-left:2px}
        ${r} .jw-cbot.jw-cbot-open .jw-cbot-launch{opacity:0;transform:scale(.4) translateY(14px);pointer-events:none}
        ${r} .jw-cbot-panel{position:fixed;bottom:20px;${side};z-index:2147482001;width:376px;max-width:calc(100vw - 32px);height:560px;max-height:calc(100vh - 40px);background:#fff;border-radius:20px;box-shadow:0 30px 70px -15px rgba(0,0,0,.5),0 8px 24px rgba(0,0,0,.15);display:flex;flex-direction:column;overflow:hidden;transform-origin:${origin};opacity:0;transform:translateY(20px) scale(.92);transition:opacity .25s ease,transform .32s cubic-bezier(.34,1.4,.4,1);pointer-events:none}
        ${r} .jw-cbot-panel[hidden]{display:none}
        ${r} .jw-cbot.jw-cbot-open .jw-cbot-panel{opacity:1;transform:none;pointer-events:auto}
        ${r} .jw-cbot-head{display:flex;align-items:center;gap:11px;padding:15px 16px;color:#fff;background-image:linear-gradient(135deg,rgba(255,255,255,.15),rgba(0,0,0,.12))}
        ${r} .jw-cbot-av{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.2)}
        ${r} .jw-cbot-av-ic{display:flex;align-items:center;justify-content:center;font-size:21px;background:rgba(255,255,255,.22)}
        ${r} .jw-cbot-hid{flex:1;min-width:0;line-height:1.3}
        ${r} .jw-cbot-hid b{display:block;font-size:15px;font-weight:700}
        ${r} .jw-cbot-hid em{font-style:normal;font-size:12px;opacity:.9;display:flex;align-items:center}
        ${r} .jw-cbot-status{display:inline-block;width:7px;height:7px;border-radius:50%;background:#4ade80;margin-right:6px;flex:none;animation:jw-cbot-live 2s infinite}
        ${r} .jw-cbot-close{background:transparent;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;opacity:.85;width:30px;height:30px;border-radius:9px;transition:opacity .15s,transform .2s,background .15s}
        ${r} .jw-cbot-close:hover{opacity:1;background:rgba(255,255,255,.18);transform:rotate(90deg)}
        ${r} .jw-cbot-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:linear-gradient(#f8fafc,#eef2f7);scroll-behavior:smooth}
        ${r} .jw-cbot-msgs::-webkit-scrollbar{width:6px}
        ${r} .jw-cbot-msgs::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:3px}
        ${r} .jw-cbot-msg{max-width:84%;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word;animation:jw-cbot-msgin .34s cubic-bezier(.2,.8,.2,1) backwards}
        ${r} .jw-cbot-bot{align-self:flex-start;background:#fff;border:1px solid #e8edf2;color:#334155;border-bottom-left-radius:5px;box-shadow:0 1px 3px rgba(0,0,0,.05)}
        ${r} .jw-cbot-user{align-self:flex-end;background:${primary};color:#fff;border-bottom-right-radius:5px;box-shadow:0 4px 12px -4px ${primary}99;background-image:linear-gradient(135deg,rgba(255,255,255,.14),rgba(0,0,0,.06))}
        ${r} .jw-cbot-typing{display:flex;gap:4px;align-items:center;min-width:46px}
        ${r} .jw-cbot-typing span{width:7px;height:7px;border-radius:50%;background:#cbd5e1;display:inline-block;animation:jw-cbot-bounce 1.2s infinite}
        ${r} .jw-cbot-typing span:nth-child(2){animation-delay:.2s}
        ${r} .jw-cbot-typing span:nth-child(3){animation-delay:.4s}
        ${r} .jw-cbot-sugs{display:flex;flex-wrap:wrap;gap:7px;padding:0 16px 12px;background:#eef2f7}
        ${r} .jw-cbot-sug{border:1px solid ${primary}55;background:#fff;color:${primary};border-radius:999px;padding:7px 13px;font-size:13px;font-weight:500;cursor:pointer;transition:transform .15s,background .15s,color .15s,box-shadow .15s}
        ${r} .jw-cbot-sug:hover{background:${primary};color:#fff;transform:translateY(-2px);box-shadow:0 6px 14px -4px ${primary}88}
        ${r} .jw-cbot-input{display:flex;align-items:center;gap:8px;padding:10px 12px;border-top:1px solid #eef2f6;background:#fff}
        ${r} .jw-cbot-input input{flex:1;min-width:0;border:1px solid #e5e7eb;border-radius:999px;outline:none;font-size:16px;padding:9px 14px;background:#f8fafc;color:#0f172a;transition:border-color .15s,background .15s,box-shadow .15s}
        ${r} .jw-cbot-input input:focus{border-color:${primary};background:#fff;box-shadow:0 0 0 3px ${primary}22}
        ${r} .jw-cbot-input button{flex:none;width:40px;height:40px;border-radius:50%;background:${primary};color:#fff;border:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 4px 12px -3px ${primary}99;transition:transform .15s,box-shadow .15s}
        ${r} .jw-cbot-input button:hover{transform:scale(1.09)}
        ${r} .jw-cbot-input button:active{transform:scale(.93)}
        ${r} .jw-cbot-panel .jw-brand{text-align:center;font-size:11px;padding:6px 0;background:#fff}
        ${r} .jw-cbot-panel .jw-brand a{color:#94a3b8;text-decoration:none}
        @media(max-width:640px){
          ${r} .jw-cbot-launch{width:56px;height:56px;padding:0;gap:0;justify-content:center}
          ${r} .jw-cbot-launch-ic{width:56px;height:56px;font-size:25px}
          ${r} .jw-cbot-launch-lbl{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
        }
        @media(prefers-reduced-motion:reduce){${r} .jw-cbot-launch,${r} .jw-cbot-launch:before,${r} .jw-cbot-launch-ic,${r} .jw-cbot-status,${r} .jw-cbot-msg{animation:none}${r} .jw-cbot-panel,${r} .jw-cbot-launch{transition:none}}
        @keyframes jw-cbot-pop{0%{opacity:0;transform:scale(.3) translateY(16px)}100%{opacity:1;transform:none}}
        @keyframes jw-cbot-ring{0%{box-shadow:0 0 0 0 ${primary}59}70%{box-shadow:0 0 0 16px ${primary}00}100%{box-shadow:0 0 0 0 ${primary}00}}
        @keyframes jw-cbot-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
        @keyframes jw-cbot-live{0%{box-shadow:0 0 0 0 rgba(74,222,128,.7)}70%{box-shadow:0 0 0 6px rgba(74,222,128,0)}100%{box-shadow:0 0 0 0 rgba(74,222,128,0)}}
        @keyframes jw-cbot-msgin{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
        @keyframes jw-cbot-bounce{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}`;
  return { mode: "overlay", html, css };
}

/** Standalone entry for the site assistant: chatbot + the shared scoped base rules. */
export function renderChatbotWidget(config: Cfg, opts: RenderOpts): RenderResult {
  const result = renderChatbot(config, opts);
  result.css = scopeBase(`#${opts.id}`, result.css);
  return result;
}
