/* First-party portfolio event taxonomy; no visitor identifiers or free-text input. */
(() => {
  "use strict";
  if (window.top !== window.self || new URLSearchParams(location.search).get("preview")==="1" || window.__portfolioAnalytics) return;
  window.__portfolioAnalytics = true;
  const counter = 115134721;
  const page = /^\/music(?:\/|$)/.test(location.pathname) ? "music" : /^\/entropy(?:\/|$)/.test(location.pathname) ? "entropy" : "home";
  // The homepage already initializes this exact counter. Only initialize it on subpages.
  if (page !== "home" && !window.ym) {
    window.ym = function(){ (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
    document.head.appendChild(script);
    window.ym(counter,"init",{ssr:true,webvisor:false,clickmap:true,trackLinks:true,accurateTrackBounce:true});
  }
  const seen = new Set();
  function event(type, value, unique=false) {
    const key=type+":"+value;
    if(unique && seen.has(key)) return;
    if (typeof window.ym !== "function") return;
    if(unique) seen.add(key);
    try { window.ym(counter,"params",{portfolio:{[page]:{[type]:value}}}); } catch (_) {}
  }
  const videoNames={sSLOXUIiY3g:"nika_ai",pE4TyQ137_s:"lumetrya",LQZqQ5iRNPo:"calculator_3d",qVSqRfI0JZ4:"additive_management",zbfO08dEZ6U:"drawings",p1AJfLK4YEU:"teleport3d",LSovMIervPk:"lumarium"};
  const caseNames=["nika_ai","lumetrya","calculator_3d","additive_management","drawings","teleport3d"];
  const sections={"somnishade-music-section":"music","entropy-feature-section":"entropy","audit-service-section":"audit",cases:"cases",stack:"skills",websites:"websites","ai-content":"ai_content",about:"about",contact:"contact"};
  const websiteHosts=["rtiplast.kz","neopren.kz","neoprene.kz","3dstudio.kz","3dnika.com","teleport3d.kz","teleport3d.com","teleportschool.getcourse.ru","lumarium.art"];
  document.addEventListener("click", e => {
    const el=e.target;
    if(!el || typeof el.closest!=="function") return;
    const video=el.closest("[data-video-id]");
    if(video && videoNames[video.dataset.videoId]) event("case_video_open",videoNames[video.dataset.videoId],true);
    if(el.closest("[data-open-content-modal]")) event("gallery_open","examples",true);
    const language=el.closest("[data-lang]");
    if(language && ["en","ru"].includes(language.dataset.lang)) event("language",language.dataset.lang,true);
    const a=el.closest("a[href]");
    if(!a) return;
    let u;try{u=new URL(a.getAttribute("href"),location.href);}catch(_){return;}
    if(u.protocol==="mailto:" || u.protocol==="tel:") {event("contact_click",u.protocol==="mailto:"?"email":"phone",true);return;}
    if(u.hostname==="t.me" || u.hostname==="telegram.me") {event("contact_click","telegram",true);return;}
    if(u.origin===location.origin){
      if(/^\/music(?:\/|$)/.test(u.pathname) && page!=="music") event("project_open","music",true);
      else if(/^\/entropy(?:\/|$)/.test(u.pathname) && page!=="entropy") event("project_open","entropy",true);
      else if(/^\/audit(?:\/|$)/.test(u.pathname)) event("project_open","audit",true);
      else if(u.pathname==="/" && page!=="home") event("navigation","portfolio",true);
      else if(u.hash && sections[u.hash.slice(1)]) event("navigation",sections[u.hash.slice(1)],true);
      return;
    }
    const host=u.hostname.replace(/^www\./,"");
    if(websiteHosts.includes(host)) event("external_project",host==="neoprene.kz"&&u.pathname.startsWith("/inzhenernyy-tsentr")?"neoprene_kz_engineering":host.replace(/\./g,"_"),true);
    else if(["instagram.com","tiktok.com","youtube.com","threads.com","github.com"].includes(host) && !video) event("external_link",host.replace(/\./g,"_"),true);
  },{capture:true,passive:true});
  if(page==="home") {
    let queued=false;
    const depths=[25,50,75,90];
    function scrollDepth(){
      queued=false;
      const height=document.documentElement.scrollHeight-innerHeight;
      if(height<100)return;
      const pct=100*Math.max(0,window.scrollY)/height;
      for(const depth of depths) if(pct>=depth) event("scroll_depth",String(depth),true);
    }
    window.addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(scrollDepth);}}, {passive:true});
    scrollDepth();
    if("IntersectionObserver" in window){
      const targets = new Map();
      for(const [id,name] of Object.entries(sections)){const el=document.getElementById(id);if(el)targets.set(el,["section_seen",name]);}
      Array.from(document.querySelectorAll(".case-card")).forEach((el,i)=>{if(caseNames[i])targets.set(el,["case_seen",caseNames[i]]);});
      const lumarium=document.querySelector(".lumarium-case-section");if(lumarium)targets.set(lumarium,["case_seen","lumarium"]);
      const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting && targets.has(entry.target)){event(...targets.get(entry.target),true);observer.unobserve(entry.target);}}},{rootMargin:"-20% 0px -35% 0px",threshold:0});
      targets.forEach((_,el)=>observer.observe(el));
    }
  }
  if(page==="music"){
    const audio=document.getElementById("audio");
    const valid=new Set(["entropy","entropy-ost","mountains-man","autism-cinematic","autism","isabel-alive-piano","plastic-mind","north"]);
    if(audio){
      const track=()=>{try{const u=new URL(audio.currentSrc,location.href);const m=u.pathname.match(/^\/music\/audio\/([a-z-]+)\.mp3$/);return u.origin===location.origin && m && valid.has(m[1])?m[1]:null;}catch(_){return null;}};
      let current=null,previous=0,listened=0;
      function sync(){const t=track();if(t!==current){current=t;listened=0;previous=audio.currentTime||0;}return current;}
      audio.addEventListener("playing",()=>{const t=sync();previous=audio.currentTime||0;if(t)event("track_play",t,true);});
      audio.addEventListener("seeking",()=>{previous=audio.currentTime||0;});
      audio.addEventListener("seeked",()=>{previous=audio.currentTime||0;});
      audio.addEventListener("timeupdate",()=>{const t=sync(),now=audio.currentTime||0,delta=now-previous;previous=now;if(!t||audio.paused||audio.seeking||delta<=0||delta>3)return;listened+=delta;if(listened>=30)event("track_listened_30s",t,true);});
      audio.addEventListener("ended",()=>{const t=track();if(t)event("track_reached_end",t,true);});
    }
  }
  if(page==="entropy"){
    const controls={"begin":"start_button","play":"play_button","pilot":"autopilot","cam":"camera","mix":"mixer","fs":"fullscreen","filmSettings":"settings","info":"settings","timebar":"seek"};
    document.addEventListener("click",e=>{const el=e.target?.closest?.("#begin,#play,#pilot,#cam,#mix,#fs,#filmSettings,#info,#timebar");if(el && controls[el.id])event("experience_control",controls[el.id],true);},{capture:true,passive:true});
    document.getElementById("space")?.addEventListener("pointerdown",()=>event("experience_control","scene_interaction",true),{once:true,passive:true});
  }
})();