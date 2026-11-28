(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`modulepreload`,t=function(e){return`/`+e},n={},r=function(e){return e.pathname.endsWith(`.css`)},i=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw e[t]=void 0,n});return e[t]=i,i},a=function(a,o,s){let c=Promise.resolve();if(o&&o.length>0){let a,l=document.querySelector(`meta[property=csp-nonce]`),u=l?.nonce||l?.getAttribute(`nonce`);function d(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function f(e){return import.meta.resolve?new URL(import.meta.resolve(e)):new URL(e,import.meta.url)}c=d(o.map(o=>{o=t(o,s);let c=f(o),l=r(c);return i(n,c.href,()=>{if(a===void 0){a={all:new Set,styles:new Set};let e=document.getElementsByTagName(`link`);for(let t=e.length-1;t>=0;t--){let n=e[t];a.all.add(n.href),n.rel===`stylesheet`&&a.styles.add(n.href)}}if((l?a.styles:a.all).has(c.href))return;let t=document.createElement(`link`);if(t.rel=l?`stylesheet`:e,l||(t.as=`script`),t.crossOrigin=``,t.href=c.href,u&&t.setAttribute(`nonce`,u),document.head.appendChild(t),l)return new Promise((e,n)=>{let r=i=>{t.removeEventListener(`load`,r),t.removeEventListener(`error`,r),i.type===`error`?n(Error(`Unable to preload CSS for ${c}`)):e(i)};t.addEventListener(`load`,r),t.addEventListener(`error`,r)})})}).filter(e=>e!==void 0))}function l(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return c.then(e=>{for(let t of e||[])t.status===`rejected`&&l(t.reason);return a().catch(l)})};(function(){let e=(()=>{function e(){let e=new Map,t=new Map;return{events:{on(e,n){return t.has(e)||t.set(e,new Set),t.get(e).add(n),()=>t.get(e)?.delete(n)},emit(e,n={}){t.get(e)?.forEach(t=>{try{t(n)}catch(t){console.error(`[Stacure Event Error: ${e}]`,t)}})}},registerSection(t,n,r=null){e.set(t.id,{...t,element:n,cleanup:r})},getSections(t=null){let n=Array.from(e.values());return t?n.filter(e=>e.layerId===t):n},inspect(){return Array.from(e.values()).map(({id:e,anchor:t,layerId:n,title:r,label:i})=>({id:e,anchor:t,layerId:n,title:r,label:i}))}}}return{createPortfolioContext:e}})(),t=(()=>{function e(e){let t=`stacure-theme`,n=document.querySelectorAll(`.theme-option-btn`),r=window.matchMedia?window.matchMedia(`(prefers-color-scheme: dark)`):null;function i(){return r&&r.matches?`dark`:`light`}function a(e){return e===`system`?i():e===`dark`?`dark`:`light`}function o(e){n.forEach(t=>{let n=t.getAttribute(`data-theme-val`)===e;t.setAttribute(`aria-checked`,n?`true`:`false`),t.classList.toggle(`active`,n)})}function s(n,r=!0){let i=a(n);r&&document.documentElement.classList.add(`theme-transitioning`),document.documentElement.setAttribute(`data-theme`,i),document.documentElement.setAttribute(`data-theme-preference`,n);try{localStorage.setItem(t,n)}catch{}o(n),e?.events?.emit(`theme:change`,{preference:n,theme:i}),r&&setTimeout(()=>document.documentElement.classList.remove(`theme-transitioning`),320)}let c=`light`;try{c=localStorage.getItem(t)||`light`}catch{}return s(c,!1),n.forEach((t,r)=>{t.addEventListener(`click`,n=>{n.preventDefault(),s(t.getAttribute(`data-theme-val`),!0),e?.audio?.click()}),t.addEventListener(`keydown`,t=>{let i=null;t.key===`ArrowRight`||t.key===`ArrowDown`?(t.preventDefault(),i=(r+1)%n.length):(t.key===`ArrowLeft`||t.key===`ArrowUp`)&&(t.preventDefault(),i=(r-1+n.length)%n.length),i!==null&&(n[i].focus(),s(n[i].getAttribute(`data-theme-val`),!0),e?.audio?.click())})}),r&&r.addEventListener(`change`,()=>{let e=`light`;try{e=localStorage.getItem(t)||`light`}catch{}e===`system`&&s(`system`,!0)}),window.addEventListener(`storage`,e=>{e.key===t&&s(e.newValue||`light`,!0)}),{applyTheme:s,getEffectiveTheme:a}}return{initThemeEngine:e}})(),n=(()=>{function e(){let e=null,t=!1,n=document.getElementById(`sound-toggle`),r=document.getElementById(`sound-toggle-label`);function i(i){if(!e){let t=window.AudioContext||window.webkitAudioContext;t&&(e=new t)}e&&e.state===`suspended`&&e.resume(),t=!0,n&&(n.classList.add(`is-active`),n.setAttribute(`aria-pressed`,`true`)),r&&(r.textContent=`SOUND: ON`);try{localStorage.setItem(`stacure_sound_enabled`,`true`)}catch{}i&&s()}function a(){t=!1,n&&(n.classList.remove(`is-active`),n.setAttribute(`aria-pressed`,`false`)),r&&(r.textContent=`SOUND: OFF`);try{localStorage.setItem(`stacure_sound_enabled`,`false`)}catch{}}function o(){if(t&&e)try{let t=e.createOscillator(),n=e.createGain();t.type=`sine`,t.frequency.setValueAtTime(820,e.currentTime),t.frequency.exponentialRampToValueAtTime(890,e.currentTime+.02),n.gain.setValueAtTime(.015,e.currentTime),n.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+.025),t.connect(n),n.connect(e.destination),t.start(),t.stop(e.currentTime+.025)}catch{}}function s(){if(t&&e)try{let t=e.createOscillator(),n=e.createGain();t.type=`triangle`,t.frequency.setValueAtTime(440,e.currentTime),t.frequency.exponentialRampToValueAtTime(220,e.currentTime+.04),n.gain.setValueAtTime(.04,e.currentTime),n.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+.045),t.connect(n),n.connect(e.destination),t.start(),t.stop(e.currentTime+.045)}catch{}}function c(n=!0){if(t&&e)try{let t=n?523.25:659.25,r=n?659.25:523.25,i=e.createOscillator(),a=e.createGain();i.type=`sine`,i.frequency.setValueAtTime(t,e.currentTime),i.frequency.setValueAtTime(r,e.currentTime+.06),a.gain.setValueAtTime(.03,e.currentTime),a.gain.exponentialRampToValueAtTime(1e-4,e.currentTime+.16),i.connect(a),a.connect(e.destination),i.start(),i.stop(e.currentTime+.16)}catch{}}if(n){try{localStorage.getItem(`stacure_sound_enabled`)===`true`&&i(!1)}catch{}n.addEventListener(`click`,()=>t?a():i(!0))}return{hover:o,click:s,chime:c}}return{initSoundSystem:e}})(),r=(()=>{function e(e){if(window.matchMedia(`(hover: none) and (pointer: coarse)`).matches)return{rebind:()=>{}};let t=document.createElement(`div`);t.className=`custom-cursor-dot`,t.setAttribute(`data-layer-id`,`layer-04-overlays`),t.setAttribute(`aria-hidden`,`true`),document.body.appendChild(t);let n=document.createElement(`div`);n.className=`custom-cursor-follower`,n.setAttribute(`data-layer-id`,`layer-04-overlays`),n.setAttribute(`aria-hidden`,`true`),document.body.appendChild(n);let r=-100,i=-100,a=-100,o=-100;window.addEventListener(`mousemove`,e=>{r=e.clientX,i=e.clientY,t.style.transform=`translate(${r}px, ${i}px)`});function s(){a+=(r-a)*.16,o+=(i-o)*.16,n.style.transform=`translate(${a}px, ${o}px)`,requestAnimationFrame(s)}requestAnimationFrame(s);function c(t=document){t.querySelectorAll(`[data-cursor], a, button, .project-editorial-card`).forEach(t=>{t.dataset.cursorBound!==`1`&&(t.dataset.cursorBound=`1`,t.addEventListener(`mouseenter`,()=>{let r=t.getAttribute(`data-cursor`);n.classList.add(`is-hover`),r&&(n.classList.add(`has-label`),n.textContent=r),e?.hover()}),t.addEventListener(`mouseleave`,()=>{n.classList.remove(`is-hover`,`has-label`),n.textContent=``}))})}return c(),window.rebindCursor=()=>c(document),{rebind:c}}return{initCustomCursor:e}})(),i=(()=>{function e(){let e=document.getElementById(`scroll-progress`);e&&window.addEventListener(`scroll`,()=>{let t=document.documentElement.scrollHeight-window.innerHeight,n=t>0?window.scrollY/t*100:0;e.style.width=`${Math.min(100,Math.max(0,n))}%`},{passive:!0});let t=document.querySelectorAll(`.reveal-init`);if(!(`IntersectionObserver`in window))t.forEach(e=>e.classList.add(`revealed`));else{let e=new IntersectionObserver((e,t)=>{e.forEach(e=>{e.isIntersecting&&(e.target.classList.add(`revealed`),t.unobserve(e.target))})},{threshold:.1,rootMargin:`0px 0px -40px 0px`});t.forEach(t=>e.observe(t))}!window.matchMedia(`(hover: none) and (pointer: coarse)`).matches&&!window.matchMedia(`(prefers-reduced-motion: reduce)`).matches&&document.querySelectorAll(`.magnetic-btn`).forEach(e=>{e.addEventListener(`mousemove`,t=>{let n=e.getBoundingClientRect(),r=t.clientX-n.left-n.width/2,i=t.clientY-n.top-n.height/2;e.style.transform=`translate(${r*.22}px, ${i*.22}px)`}),e.addEventListener(`mouseleave`,()=>{e.style.transform=``})});let n=document.querySelectorAll(`.live-local-time`);if(n.length>0){let e=()=>{let e=new Date().toLocaleTimeString(`en-US`,{timeZone:`Asia/Kolkata`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hour12:!0});n.forEach(t=>{t.textContent=`${e} IST • Available for Work`})};e(),setInterval(e,1e3)}}return{initGlobalMotion:e}})(),o=(()=>{function e(e,t={caseStudies:[]}){let n=`stacure-case-studies-v1`,r=Array.isArray(t?.caseStudies)?t.caseStudies:[],i=new Map;function a(){let e=e=>{if(!e||e.startsWith(`data:`)||e.startsWith(`http`))return;let t=e.replace(/^\.\//,``).split(`/`).pop()?.replace(/-[a-zA-Z0-9_-]{8}(?=\.[a-z0-9]+$)/i,``);t&&i.set(t,e)},t=document.getElementById(`stacure-asset-registry`);t&&t.content&&t.content.querySelectorAll(`img[data-asset-key]`).forEach(t=>{let n=t.getAttribute(`data-asset-key`),r=t.getAttribute(`src`);n&&r&&i.set(n,r),e(r)}),document.querySelectorAll(`img[src]`).forEach(t=>{e(t.getAttribute(`src`))})}a();function o(e){if(!e||typeof e!=`string`)return``;if(e.startsWith(`data:`)||e.startsWith(`blob:`)||e.startsWith(`http://`)||e.startsWith(`https://`))return e;if(i.has(e))return i.get(e);let t=e.split(`/`).pop();return t&&i.has(t)?i.get(t):e}function s(e){return JSON.parse(JSON.stringify(e))}function c(e){return String(e||`case-study`).toLowerCase().trim().replace(/[^a-z0-9]+/g,`-`).replace(/^-+|-+$/g,``)||`case-${Date.now()}`}function l(e,t){let n=c(e),r=2;for(;t.has(n);)n=`${c(e)}-${r++}`;return n}function u(){try{let e=localStorage.getItem(n);if(e){let t=JSON.parse(e);if(t&&Array.isArray(t.caseStudies)&&t.caseStudies.length>0)return t.caseStudies}}catch(e){console.warn(`[CaseStudiesStore] Failed to parse localStorage, using defaults.`,e)}return s(r)}let d=u(),f=!1;try{f=!!localStorage.getItem(n)}catch{}function p(r=`update`){f=!0;try{localStorage.setItem(n,JSON.stringify({version:t?.version||`1.0.0`,updatedAt:new Date().toISOString(),caseStudies:d}))}catch(e){console.error(`[CaseStudiesStore] localStorage quota exceeded or blocked:`,e)}e?.events?.emit(`case-studies:change`,{reason:r,caseStudies:m()})}function m(){return s(d)}function h(e){let t=d.find(t=>t.id===e);return t?s(t):null}function g(e){if(d.length===0)return null;let t=d.findIndex(t=>t.id===e);if(t===-1)return s(d[0]);let n=(t+1)%d.length;return s(d[n])}function _(e=`paragraph`){let t=`blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,n=`images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg`;switch(e){case`paragraph`:return{id:t,type:`paragraph`,text:`Write your editorial narrative here. Focus on user context, design intent, and concrete decisions.`};case`subheading`:return{id:t,type:`subheading`,title:`Feature or Design Step Title`,text:`Describe how this flow solves the core problem with clarity and minimal cognitive friction.`};case`metadata-grid`:return{id:t,type:`metadata-grid`,items:[{label:`Role`,values:[`Lead Product Designer`]},{label:`Timeline`,values:[`8 Weeks`]},{label:`Team`,values:[`Product Manager`,`2 Engineers`]},{label:`Skills`,values:[`User Research`,`UI/UX`,`Prototyping`]}]};case`callout`:return{id:t,type:`callout`,eyebrow:`Key Insight`,title:`Core Synthesis`,text:`Highlight the decisive research takeaway, architectural pivot, or engineering breakthrough here.`};case`step-cards-grid`:return{id:t,type:`step-cards-grid`,columns:3,cards:[{label:`[01] DISCOVER`,title:`Initial Friction`,body:`Users struggled to locate primary actions during time-critical tasks.`},{label:`[02] DEFINE`,title:`Mental Model Gap`,body:`Terminology mirrored backend schemas rather than user workflows.`},{label:`[03] DELIVER`,title:`Guided Clarity`,body:`Progressive disclosure reduced cognitive load across key journeys.`}]};case`media-grid`:return{id:t,type:`media-grid`,columns:3,items:[{image:n,title:`Insight 01`,caption:`Short editorial caption explaining what this artifact demonstrates.`},{image:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,title:`Insight 02`,caption:`Short editorial caption explaining the interaction pattern.`},{image:`images/cdn/69c76fe56a27450e9081c899_Work_3.jpg`,title:`Insight 03`,caption:`Short editorial caption comparing before and after states.`}]};case`carousel`:return{id:t,type:`carousel`,slides:[{image:n,title:`Exploration 01`,caption:`Early wireflow validating the core user interaction.`,frame:`browser`},{image:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,title:`Exploration 02`,caption:`Refined visual iteration tested with target users.`,frame:`phone`}]};case`image-showcase`:return{id:t,type:`image-showcase`,image:n,frame:`browser`,caption:`Full-width product showcase visual with subtle editorial framing.`};case`bullet-list`:return{id:t,type:`bullet-list`,title:`Key Objectives`,style:`numbered`,items:[`Reduce multi-step workflow friction by 50%`,`Establish reusable design tokens and accessible components`,`Validate prototype with real target users before engineering handoff`]};case`metrics-row`:return{id:t,type:`metrics-row`,metrics:[{value:`+45%`,label:`Task Completion`,context:`Measured across usability benchmark cohort`},{value:`-60%`,label:`Time on Task`,context:`Faster end-to-end flow execution`},{value:`4.8 / 5`,label:`CSAT Score`,context:`Post-launch user satisfaction survey`}]};case`quote`:return{id:t,type:`quote`,quote:`I finally felt confident finishing the whole workflow in under a minute without second-guessing any step.`,attribution:`Usability Study Participant`};case`split-two-col`:return{id:t,type:`split-two-col`,left:{title:`Key Takeaway 01`,text:`Visualizing solutions early aligned engineering and product stakeholders far faster than written specs alone.`},right:{title:`Key Takeaway 02`,text:`Validating mental models through low-friction prototypes prevented costly mid-sprint rework.`}};default:return{id:t,type:`paragraph`,text:`Custom text block.`}}}function v(e=`editorial`,t={}){let n=new Set(d.map(e=>e.id)),r=t.title?.trim()||`Untitled Case Study`,i=l(t.id||r,n),a=t.image||`images/cdn/69c38392274fd9935823338b_Services_1.jpg`,o=t.year||String(new Date().getFullYear()),s=t.category||`Product Design • UX`,c=t.role||`Lead Product Designer`,u=t.impact||`Measurable Product Impact`,f={id:i,title:r,subtitle:t.subtitle||`End-to-end product design case study`,category:s,fullCategory:t.fullCategory||s,client:t.client||`Independent / Client Project`,year:o,country:t.country||`Global`,role:c,duration:t.duration||`8 Weeks`,card:{summary:t.summary||`End-to-end digital product experience combining user research, structured information architecture, and polished interactive prototyping.`,image:a,imageAlt:`${r} Case Study Mockup`,urlBar:`${i}.app/overview`,roleLabel:c,impactLabel:`Outcome`,impactValue:u,stack:Array.isArray(t.stack)&&t.stack.length?t.stack:[`Product Design`,`UX Research`,`Design Systems`],hudType:`none`},hero:{layout:e===`interaction`?`triple-mockup`:`browser-frame`,backdropImage:a,accentColor:`#e5c378`,urlBar:`${i}.app/overview`,ctaLabel:`View Prototype`,ctaUrl:`#solution`,frames:e===`interaction`?[{image:a,caption:`Capture Flow`,deviceLabel:`Step 01`},{image:`images/cdn/69c38391264106c67f216d92_Services_2.jpg`,caption:`Core Experience`,deviceLabel:`Step 02`},{image:`images/cdn/69c383913b738fa3d035a294_Services_3.jpg`,caption:`Refined Output`,deviceLabel:`Step 03`}]:[{image:a,caption:`${r} Product Showcase`,deviceLabel:`Showcase`}]},sections:[]},p={id:`tldr`,navLabel:`TL;DR`,eyebrow:`TL;DR`,heading:`Overview`,variant:`default`,blocks:[{id:`${i}-ov`,type:`paragraph`,text:t.summary||`${r} explores how thoughtful interaction design and systems thinking solve high-friction user workflows.`},{id:`${i}-meta`,type:`metadata-grid`,items:[{label:`Role`,values:[c]},{label:`Timeline`,values:[t.duration||`8 Weeks`]},{label:`Client`,values:[t.client||`Confidential / Studio`,t.country||`Global`]},{label:`Skills`,values:Array.isArray(t.stack)&&t.stack.length?t.stack:[`User Research`,`UI/UX Design`,`Prototyping`]}]}]};return f.sections=e===`blank`?[p,{id:`problem`,navLabel:`Problem`,eyebrow:`The Problem`,heading:`Define the core problem statement here.`,variant:`default`,blocks:[_(`paragraph`)]}]:e===`interaction`?[p,{id:`problem`,navLabel:`Problem`,eyebrow:`The Problem`,heading:`Users capture ideas in scattered fragments — causing friction before momentum begins.`,variant:`callout-band`,blocks:[{id:`${i}-prob`,type:`paragraph`,text:`How might we design a lightweight, personal interaction that takes users from rough input to a refined draft effortlessly?`}]},{id:`research`,navLabel:`Research`,eyebrow:`Research`,heading:`Key insights from user interviews and workflow studies`,variant:`default`,blocks:[_(`media-grid`)]},{id:`solution`,navLabel:`Solution`,eyebrow:`The Solution`,heading:`Guided end-to-end flow keeping creative control firmly with the user`,variant:`default`,blocks:[_(`subheading`),_(`carousel`)]},{id:`learnings`,navLabel:`Learnings`,eyebrow:`Learnings`,heading:`Key Takeaways`,variant:`default`,blocks:[_(`metrics-row`),_(`split-two-col`)]}]:e===`systems`?[p,{id:`problem`,navLabel:`Problem`,eyebrow:`The Challenge`,heading:`Replacing fragmented enterprise tools with a unified, precision workflow.`,variant:`callout-band`,blocks:[_(`bullet-list`)]},{id:`research`,navLabel:`Field Study`,eyebrow:`Research & Audit`,heading:`Mapping critical pain points across enterprise users`,variant:`default`,blocks:[_(`step-cards-grid`),_(`callout`)]},{id:`architecture`,navLabel:`Architecture`,eyebrow:`System Architecture`,heading:`Scalable tokens, modular workflows, and instant feedback`,variant:`default`,blocks:[_(`image-showcase`),_(`split-two-col`)]},{id:`impact`,navLabel:`Impact`,eyebrow:`Outcomes`,heading:`Verified business & user impact`,variant:`default`,blocks:[_(`metrics-row`)]}]:[p,{id:`problem`,navLabel:`Problem`,eyebrow:`The Problem`,heading:`Everyone has a workflow goal — but existing tools add overwhelming complexity.`,variant:`default`,blocks:[{id:`${i}-prob`,type:`paragraph`,text:`How can we empower everyday users to move from raw starting inputs to finished outcomes with confidence?`}]},{id:`research`,navLabel:`Research`,eyebrow:`Research`,heading:`Competitive landscape & user journey friction`,variant:`default`,blocks:[_(`paragraph`),_(`callout`),_(`step-cards-grid`)]},{id:`ideation`,navLabel:`Ideation`,eyebrow:`Ideation`,heading:`Exploring and testing alternative product directions`,variant:`default`,blocks:[_(`carousel`)]},{id:`solution`,navLabel:`Solution`,eyebrow:`The Solution`,heading:`An intuitive, guided experience built around user momentum`,variant:`default`,blocks:[_(`subheading`),_(`image-showcase`)]},{id:`learnings`,navLabel:`Learnings`,eyebrow:`Learnings`,heading:`Key Takeaways & Impact`,variant:`default`,blocks:[_(`metrics-row`),_(`split-two-col`)]}],f}function y(e=`editorial`,t={}){let n=v(e,t);return d.unshift(n),p(`create-case-study`),s(n)}function b(e,t){let n=d.findIndex(t=>t.id===e);if(n===-1)return null;let r=s(d[n]),i=typeof t==`function`?t(r):{...r,...t};return i.id||=r.id,d[n]=i,p(`update-case-study`),s(i)}function x(e){let t=d.find(t=>t.id===e);if(!t)return null;let n=new Set(d.map(e=>e.id)),r=s(t);r.id=l(`${t.id}-copy`,n),r.title=`${t.title} (Copy)`;let i=d.findIndex(t=>t.id===e);return d.splice(i+1,0,r),p(`duplicate-case-study`),s(r)}function S(e){if(d.length<=1)return!1;let t=d.filter(t=>t.id!==e);return t.length!==d.length&&(d=t,p(`delete-case-study`),!0)}function C(e,t){let n=d.findIndex(t=>t.id===e),r=n+t;if(n===-1||r<0||r>=d.length)return!1;let[i]=d.splice(n,1);return d.splice(r,0,i),p(`reorder-case-studies`),!0}function w(e,t={}){return b(e,e=>{let n=new Set((e.sections||[]).map(e=>e.id)),r=t.navLabel||`New Chapter`,i={id:l(t.id||r,n),navLabel:r,eyebrow:t.eyebrow||r.toUpperCase(),heading:t.heading||`New Section Heading`,variant:t.variant||`default`,blocks:Array.isArray(t.blocks)?t.blocks:[_(`paragraph`)]};return e.sections=[...e.sections||[],i],e})}function T(e,t,n){return b(e,e=>(e.sections?.[t]&&(e.sections[t]={...e.sections[t],...n}),e))}function E(e,t){return b(e,e=>(!e.sections||e.sections.length<=1||e.sections.splice(t,1),e))}function D(e,t,n){return b(e,e=>{let r=t+n;if(!e.sections||r<0||r>=e.sections.length)return e;let[i]=e.sections.splice(t,1);return e.sections.splice(r,0,i),e})}function O(e,t,n=`paragraph`,r=null){return b(e,e=>{let i=e.sections?.[t];if(!i)return e;let a=_(n);return i.blocks=Array.isArray(i.blocks)?i.blocks:[],r!==null&&r>=0&&r<=i.blocks.length?i.blocks.splice(r,0,a):i.blocks.push(a),e})}function k(e,t,n,r){return b(e,e=>{let i=e.sections?.[t];return i?.blocks?.[n]&&(i.blocks[n]={...i.blocks[n],...r}),e})}function A(e,t,n){return b(e,e=>{let r=e.sections?.[t];return r?.blocks&&r.blocks.splice(n,1),e})}function j(e,t,n){return b(e,e=>{let r=e.sections?.[t];if(!r?.blocks?.[n])return e;let i=s(r.blocks[n]);return i.id=`blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`,r.blocks.splice(n+1,0,i),e})}function M(e,t,n,r){return b(e,e=>{let i=e.sections?.[t],a=n+r;if(!i?.blocks||a<0||a>=i.blocks.length)return e;let[o]=i.blocks.splice(n,1);return i.blocks.splice(a,0,o),e})}function N(){return JSON.stringify({version:t?.version||`1.0.0`,caseStudies:d},null,2)}function P(e){let t=JSON.parse(e),n=Array.isArray(t)?t:t?.caseStudies;if(!Array.isArray(n)||n.length===0)throw Error(`JSON must contain a non-empty "caseStudies" array.`);return d=n,p(`import-json`),m()}async function F(){try{let e=await fetch(`/__api/case-studies`,{method:`POST`,headers:{"Content-Type":`application/json`},body:N()});return e.ok?await e.json():{savedToDisk:!1}}catch{return{savedToDisk:!1}}}function I(){d=s(r),f=!1;try{localStorage.removeItem(n)}catch{}return e?.events?.emit(`case-studies:change`,{reason:`reset`,caseStudies:m()}),m()}return{getAll:m,getById:h,getNext:g,resolveAssetUrl:o,createDefaultBlock:_,createCaseStudy:y,updateCaseStudy:b,duplicateCaseStudy:x,deleteCaseStudy:S,moveCaseStudy:C,addSection:w,updateSection:T,removeSection:E,moveSection:D,addBlock:O,updateBlock:k,removeBlock:A,duplicateBlock:j,moveBlock:M,exportJson:N,importJson:P,saveToProjectDisk:F,resetToDefaults:I,isCustomized:()=>f}}return{initCaseStudiesStore:e}})(),s=(()=>{function e(e,t={}){let n=[{label:`Crypto Terminal (Work 1)`,value:`images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg`},{label:`Biometric Ring (Work 2)`,value:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`},{label:`Eco LMS Portal (Work 3)`,value:`images/cdn/69c76fe56a27450e9081c899_Work_3.jpg`},{label:`Studio Showroom (Work 4)`,value:`images/cdn/69c0210857a69405e891472b_Work_4.jpg`},{label:`LED Configurator (Work 5)`,value:`images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg`},{label:`Design Systems (Services 1)`,value:`images/cdn/69c38392274fd9935823338b_Services_1.jpg`},{label:`Product Craft (Services 2)`,value:`images/cdn/69c38391264106c67f216d92_Services_2.jpg`},{label:`Motion & Web (Services 3)`,value:`images/cdn/69c383913b738fa3d035a294_Services_3.jpg`},{label:`Expertise Visual (Img 5)`,value:`images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg`}],r=[{type:`paragraph`,label:`Paragraph`,hint:`Editorial prose block`},{type:`subheading`,label:`Subheading + Copy`,hint:`Step or feature narrative`},{type:`metadata-grid`,label:`Metadata Grid`,hint:`Role, Timeline, Team, Skills`},{type:`callout`,label:`Insight Callout`,hint:`Highlighted soft card`},{type:`step-cards-grid`,label:`Journey / Step Cards`,hint:`Numbered 2-3 col cards`},{type:`media-grid`,label:`Media Gallery Grid`,hint:`1-3 col image + caption cards`},{type:`carousel`,label:`Interactive Carousel`,hint:`Swipeable slides + dots`},{type:`image-showcase`,label:`Image Showcase`,hint:`Full-width framed visual`},{type:`bullet-list`,label:`Editorial List`,hint:`Numbered or bulleted list`},{type:`metrics-row`,label:`Impact Metrics`,hint:`KPI results grid`},{type:`quote`,label:`Pull Quote`,hint:`Research or user quote`},{type:`split-two-col`,label:`2-Column Split`,hint:`Takeaways or comparison`}],i=`sections`,a=new Set([0]),o=``,s=`info`;function c(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function l(e,t=`info`){o=e,s=t}function u(e,t=1400,n=.84){return new Promise((r,i)=>{let a=new FileReader;a.onerror=()=>i(Error(`Failed to read image file.`)),a.onload=()=>{let e=new Image;e.onerror=()=>r(String(a.result)),e.onload=()=>{let i=Math.min(1,t/Math.max(e.width||1,e.height||1)),o=Math.max(1,Math.round(e.width*i)),s=Math.max(1,Math.round(e.height*i)),c=document.createElement(`canvas`);c.width=o,c.height=s;let l=c.getContext(`2d`);if(!l)r(String(a.result));else{l.drawImage(e,0,0,o,s);try{let e=c.toDataURL(`image/webp`,n);r(e.startsWith(`data:image/webp`)?e:c.toDataURL(`image/jpeg`,n))}catch{r(String(a.result))}}},e.src=String(a.result)},a.readAsDataURL(e)})}function d(e,t,r){let i=n.map(e=>`<option value="${c(e.value)}" ${e.value===t?`selected`:``}>${c(e.label)}</option>`).join(``);return`
      <div class="studio-field">
        <label class="studio-label">${c(e)}</label>
        <div class="studio-img-row">
          <input type="text" class="studio-input" ${r} value="${c(t)}" placeholder="images/cdn/... or https://..." />
          <label class="studio-btn studio-btn-sm studio-upload-btn" title="Upload local image file">
            Upload
            <input type="file" accept="image/*" class="studio-file-input" ${r} hidden />
          </label>
        </div>
        <select class="studio-select studio-asset-preset" ${r}>
          <option value="">Choose built-in portfolio image...</option>
          ${i}
        </select>
      </div>
    `}function f(e,t,n,i,a){let o=r.find(e=>e.type===n.type)?.label||n.type,s=`data-s="${t}" data-b="${i}"`,l=``;if(n.type===`paragraph`)l=`
        <div class="studio-field">
          <label class="studio-label">Body Copy</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${s}>${c(n.text)}</textarea>
        </div>
      `;else if(n.type===`subheading`)l=`
        <div class="studio-field">
          <label class="studio-label">Subheading Title</label>
          <input type="text" class="studio-input" data-blk-field="title" ${s} value="${c(n.title)}" />
        </div>
        <div class="studio-field">
          <label class="studio-label">Supporting Text</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${s}>${c(n.text)}</textarea>
        </div>
      `;else if(n.type===`callout`)l=`
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Eyebrow</label>
            <input type="text" class="studio-input" data-blk-field="eyebrow" ${s} value="${c(n.eyebrow)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Callout Title</label>
            <input type="text" class="studio-input" data-blk-field="title" ${s} value="${c(n.title)}" />
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Callout Message</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="text" ${s}>${c(n.text)}</textarea>
        </div>
      `;else if(n.type===`quote`)l=`
        <div class="studio-field">
          <label class="studio-label">Quote Text</label>
          <textarea class="studio-textarea" rows="3" data-blk-field="quote" ${s}>${c(n.quote)}</textarea>
        </div>
        <div class="studio-field">
          <label class="studio-label">Attribution</label>
          <input type="text" class="studio-input" data-blk-field="attribution" ${s} value="${c(n.attribution)}" />
        </div>
      `;else if(n.type===`image-showcase`)l=`
        ${d(`Showcase Image`,n.image,`data-blk-field="image" ${s}`)}
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">Frame Style</label>
            <select class="studio-select" data-blk-field="frame" ${s}>
              <option value="browser" ${n.frame===`browser`?`selected`:``}>Browser Frame</option>
              <option value="phone" ${n.frame===`phone`?`selected`:``}>Phone Device Frame</option>
              <option value="none" ${n.frame===`none`?`selected`:``}>Clean Editorial Image</option>
            </select>
          </div>
          <div class="studio-field">
            <label class="studio-label">Caption</label>
            <input type="text" class="studio-input" data-blk-field="caption" ${s} value="${c(n.caption)}" />
          </div>
        </div>
      `;else if(n.type===`bullet-list`)l=`
        <div class="studio-grid-2">
          <div class="studio-field">
            <label class="studio-label">List Heading (Optional)</label>
            <input type="text" class="studio-input" data-blk-field="title" ${s} value="${c(n.title)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">List Style</label>
            <select class="studio-select" data-blk-field="style" ${s}>
              <option value="numbered" ${n.style===`numbered`?`selected`:``}>Numbered (01, 02...)</option>
              <option value="bullets" ${n.style===`numbered`?``:`selected`}>Editorial Bullets</option>
            </select>
          </div>
        </div>
        <div class="studio-field">
          <label class="studio-label">Items (one per line)</label>
          <textarea class="studio-textarea" rows="4" data-blk-lines="items" ${s}>${c((n.items||[]).join(`
`))}</textarea>
        </div>
      `;else if(n.type===`split-two-col`)l=`
        <div class="studio-grid-2">
          <div>
            <div class="studio-field">
              <label class="studio-label">Left Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="left.title" ${s} value="${c(n.left?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Left Column Text</label>
              <textarea class="studio-textarea" rows="3" data-blk-nested="left.text" ${s}>${c(n.left?.text)}</textarea>
            </div>
          </div>
          <div>
            <div class="studio-field">
              <label class="studio-label">Right Column Title</label>
              <input type="text" class="studio-input" data-blk-nested="right.title" ${s} value="${c(n.right?.title)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Right Column Text</label>
              <textarea class="studio-textarea" rows="3" data-blk-nested="right.text" ${s}>${c(n.right?.text)}</textarea>
            </div>
          </div>
        </div>
      `;else if(n.type===`metadata-grid`)l=`
        <div class="studio-sublist">${(n.items||[]).map((e,t)=>`
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <input type="text" class="studio-input" data-arr="items" data-idx="${t}" data-k="label" ${s} value="${c(e.label)}" placeholder="Label (e.g. Role)" />
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${t}" ${s} title="Remove item">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="items" data-idx="${t}" data-k="values" ${s} value="${c((e.values||[]).join(`, `))}" placeholder="Comma-separated values" />
        </div>
      `).join(``)}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${s}>+ Add Metadata Field</button>
      `;else if(n.type===`step-cards-grid`){let e=(n.cards||[]).map((e,t)=>`
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <input type="text" class="studio-input" data-arr="cards" data-idx="${t}" data-k="label" ${s} value="${c(e.label)}" placeholder="[01] LABEL" />
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="cards" data-idx="${t}" ${s} title="Remove card">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="cards" data-idx="${t}" data-k="title" ${s} value="${c(e.title)}" placeholder="Card Title" />
          <textarea class="studio-textarea" rows="2" data-arr="cards" data-idx="${t}" data-k="body" ${s} placeholder="Card body copy">${c(e.body)}</textarea>
        </div>
      `).join(``);l=`
        <div class="studio-field">
          <label class="studio-label">Columns</label>
          <select class="studio-select" data-blk-num="columns" ${s}>
            <option value="2" ${Number(n.columns)===2?`selected`:``}>2 Columns</option>
            <option value="3" ${Number(n.columns)===2?``:`selected`}>3 Columns</option>
          </select>
        </div>
        <div class="studio-sublist">${e}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="cards" ${s}>+ Add Journey Card</button>
      `}else if(n.type===`media-grid`){let e=(n.items||[]).map((e,t)=>`
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <strong>Card ${t+1}</strong>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="items" data-idx="${t}" ${s} title="Remove image card">&times;</button>
          </div>
          ${d(`Image`,e.image,`data-arr="items" data-idx="${t}" data-k="image" ${s}`)}
          <input type="text" class="studio-input" data-arr="items" data-idx="${t}" data-k="title" ${s} value="${c(e.title)}" placeholder="Card title" />
          <input type="text" class="studio-input" data-arr="items" data-idx="${t}" data-k="caption" ${s} value="${c(e.caption)}" placeholder="Caption" />
        </div>
      `).join(``);l=`
        <div class="studio-field">
          <label class="studio-label">Columns</label>
          <select class="studio-select" data-blk-num="columns" ${s}>
            <option value="1" ${Number(n.columns)===1?`selected`:``}>1 Column</option>
            <option value="2" ${Number(n.columns)===2?`selected`:``}>2 Columns</option>
            <option value="3" ${Number(n.columns)===3||!n.columns?`selected`:``}>3 Columns</option>
          </select>
        </div>
        <div class="studio-sublist">${e}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="items" ${s}>+ Add Media Card</button>
      `}else n.type===`carousel`?l=`
        <div class="studio-sublist">${(n.slides||[]).map((e,t)=>`
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <strong>Slide ${t+1}</strong>
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="slides" data-idx="${t}" ${s} title="Remove slide">&times;</button>
          </div>
          ${d(`Slide Visual`,e.image,`data-arr="slides" data-idx="${t}" data-k="image" ${s}`)}
          <div class="studio-grid-2">
            <input type="text" class="studio-input" data-arr="slides" data-idx="${t}" data-k="title" ${s} value="${c(e.title)}" placeholder="Slide Title" />
            <select class="studio-select" data-arr="slides" data-idx="${t}" data-k="frame" ${s}>
              <option value="browser" ${e.frame===`browser`?`selected`:``}>Browser Frame</option>
              <option value="phone" ${e.frame===`phone`?`selected`:``}>Phone Frame</option>
              <option value="none" ${e.frame===`none`?`selected`:``}>No Frame</option>
            </select>
          </div>
          <input type="text" class="studio-input" data-arr="slides" data-idx="${t}" data-k="caption" ${s} value="${c(e.caption)}" placeholder="Slide caption" />
        </div>
      `).join(``)}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="slides" ${s}>+ Add Carousel Slide</button>
      `:n.type===`metrics-row`&&(l=`
        <div class="studio-sublist">${(n.metrics||[]).map((e,t)=>`
        <div class="studio-subitem">
          <div class="studio-subitem-head">
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${t}" data-k="value" ${s} value="${c(e.value)}" placeholder="+42%" />
            <input type="text" class="studio-input" data-arr="metrics" data-idx="${t}" data-k="label" ${s} value="${c(e.label)}" placeholder="Metric Label" />
            <button type="button" class="studio-icon-btn danger" data-act="arr-del" data-arr="metrics" data-idx="${t}" ${s} title="Remove KPI">&times;</button>
          </div>
          <input type="text" class="studio-input" data-arr="metrics" data-idx="${t}" data-k="context" ${s} value="${c(e.context)}" placeholder="Context description" />
        </div>
      `).join(``)}</div>
        <button type="button" class="studio-btn studio-btn-sm" data-act="arr-add" data-arr="metrics" ${s}>+ Add KPI Metric</button>
      `);return`
      <div class="studio-block-card" data-block-id="${c(n.id)}">
        <div class="studio-block-head">
          <span class="studio-block-badge">${c(o)}</span>
          <div class="studio-actions-row">
            <button type="button" class="studio-icon-btn" data-act="blk-up" ${s} ${i===0?`disabled`:``} title="Move Block Up">&uarr;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-down" ${s} ${i===a-1?`disabled`:``} title="Move Block Down">&darr;</button>
            <button type="button" class="studio-icon-btn" data-act="blk-dup" ${s} title="Duplicate Block">&#x2398;</button>
            <button type="button" class="studio-icon-btn danger" data-act="blk-del" ${s} title="Remove Block">&times;</button>
          </div>
        </div>
        <div class="studio-block-body">${l}</div>
      </div>
    `}function p(e){let t=e.sections||[];return`
      <div class="studio-panel-stack">
        ${t.map((n,i)=>{let o=a.has(i),s=(n.blocks||[]).map((t,r)=>f(e.id,i,t,r,n.blocks.length)).join(``),l=r.map(e=>`
        <button type="button" class="studio-add-blk-chip" data-act="blk-add" data-s="${i}" data-blk-type="${c(e.type)}" title="${c(e.hint)}">
          + ${c(e.label)}
        </button>
      `).join(``);return`
        <div class="studio-section-card ${o?`is-open`:``}">
          <div class="studio-section-head">
            <button type="button" class="studio-section-toggle" data-act="sec-toggle" data-s="${i}">
              <span class="studio-caret">${o?`▾`:`▸`}</span>
              <span class="studio-sec-title">${c(n.navLabel||n.eyebrow||`Section ${i+1}`)}</span>
              <span class="studio-sec-count">${(n.blocks||[]).length} blocks</span>
            </button>
            <div class="studio-actions-row">
              <button type="button" class="studio-icon-btn" data-act="sec-up" data-s="${i}" ${i===0?`disabled`:``} title="Move Section Up">&uarr;</button>
              <button type="button" class="studio-icon-btn" data-act="sec-down" data-s="${i}" ${i===t.length-1?`disabled`:``} title="Move Section Down">&darr;</button>
              <button type="button" class="studio-icon-btn danger" data-act="sec-del" data-s="${i}" ${t.length<=1?`disabled`:``} title="Delete Section">&times;</button>
            </div>
          </div>
          ${o?`
            <div class="studio-section-body">
              <div class="studio-grid-2">
                <div class="studio-field">
                  <label class="studio-label">Sidebar TOC Label</label>
                  <input type="text" class="studio-input" data-sec-field="navLabel" data-s="${i}" value="${c(n.navLabel)}" />
                </div>
                <div class="studio-field">
                  <label class="studio-label">Eyebrow Label</label>
                  <input type="text" class="studio-input" data-sec-field="eyebrow" data-s="${i}" value="${c(n.eyebrow)}" />
                </div>
              </div>
              <div class="studio-field">
                <label class="studio-label">Section Statement Heading</label>
                <textarea class="studio-textarea" rows="2" data-sec-field="heading" data-s="${i}">${c(n.heading)}</textarea>
              </div>
              <div class="studio-field">
                <label class="studio-label">Section Surface Style</label>
                <select class="studio-select" data-sec-field="variant" data-s="${i}">
                  <option value="default" ${n.variant===`callout-band`?``:`selected`}>Open Editorial Canvas</option>
                  <option value="callout-band" ${n.variant===`callout-band`?`selected`:``}>Shaded Callout Band (Untitled Style)</option>
                </select>
              </div>

              <div class="studio-blocks-wrap">${s||`<p class="studio-empty">No content blocks yet. Add one below.</p>`}</div>

              <div class="studio-add-blk-box">
                <div class="studio-label">Add Content Block</div>
                <div class="studio-add-blk-grid">${l}</div>
              </div>
            </div>
          `:``}
        </div>
      `}).join(``)}
        <div class="studio-new-sec-bar">
          <input type="text" class="studio-input" id="studio-new-sec-name" placeholder="New chapter title (e.g. Testing, Prototype)..." />
          <button type="button" class="studio-btn studio-btn-primary" data-act="sec-add">+ Add Section</button>
        </div>
      </div>
    `}function m(e){let t=(e.hero?.frames||[]).map((t,n)=>`
      <div class="studio-subitem">
        <div class="studio-subitem-head">
          <strong>Hero Frame ${n+1}</strong>
          <button type="button" class="studio-icon-btn danger" data-act="hero-frame-del" data-idx="${n}" ${(e.hero?.frames||[]).length<=1?`disabled`:``}>&times;</button>
        </div>
        ${d(`Frame Image`,t.image,`data-hero-frame="${n}" data-k="image"`)}
        <div class="studio-grid-2">
          <input type="text" class="studio-input" data-hero-frame="${n}" data-k="deviceLabel" value="${c(t.deviceLabel)}" placeholder="Device tag (e.g. Mobile)" />
          <input type="text" class="studio-input" data-hero-frame="${n}" data-k="caption" value="${c(t.caption)}" placeholder="Caption" />
        </div>
      </div>
    `).join(``);return`
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Core Identity</h4>
          <div class="studio-field">
            <label class="studio-label">Project Title</label>
            <input type="text" class="studio-input" data-cs-field="title" value="${c(e.title)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Subtitle / Hook</label>
            <input type="text" class="studio-input" data-cs-field="subtitle" value="${c(e.subtitle)}" />
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Category Badge</label>
              <input type="text" class="studio-input" data-cs-field="category" value="${c(e.category)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Year</label>
              <input type="text" class="studio-input" data-cs-field="year" value="${c(e.year)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Client</label>
              <input type="text" class="studio-input" data-cs-field="client" value="${c(e.client)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Country / Region</label>
              <input type="text" class="studio-input" data-cs-field="country" value="${c(e.country)}" />
            </div>
          </div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Hero Showcase Banner</h4>
          <div class="studio-field">
            <label class="studio-label">Hero Presentation Layout</label>
            <select class="studio-select" data-hero-field="layout">
              <option value="browser-frame" ${e.hero?.layout===`browser-frame`?`selected`:``}>Browser Frame (Desktop App / Web)</option>
              <option value="triple-mockup" ${e.hero?.layout===`triple-mockup`?`selected`:``}>Triple Mobile Frames (Stitch / Untitled Style)</option>
              <option value="single-frame" ${e.hero?.layout===`single-frame`?`selected`:``}>Single Floating Showcase Frame</option>
              <option value="editorial-banner" ${e.hero?.layout===`editorial-banner`?`selected`:``}>Full-Bleed Editorial Banner</option>
            </select>
          </div>
          ${d(`Backdrop Image`,e.hero?.backdropImage,`data-hero-field="backdropImage"`)}
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Sidebar CTA Label</label>
              <input type="text" class="studio-input" data-hero-field="ctaLabel" value="${c(e.hero?.ctaLabel)}" placeholder="Explore Prototype" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Sidebar CTA Link / Anchor</label>
              <input type="text" class="studio-input" data-hero-field="ctaUrl" value="${c(e.hero?.ctaUrl)}" placeholder="#solution or https://..." />
            </div>
          </div>
          <div class="studio-sublist">${t}</div>
          <button type="button" class="studio-btn studio-btn-sm" data-act="hero-frame-add">+ Add Hero Frame</button>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Portfolio Card (#work Listing)</h4>
          ${d(`Card Thumbnail Image`,e.card?.image,`data-card-field="image"`)}
          <div class="studio-field">
            <label class="studio-label">Card Summary</label>
            <textarea class="studio-textarea" rows="3" data-card-field="summary">${c(e.card?.summary)}</textarea>
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Role Label</label>
              <input type="text" class="studio-input" data-card-field="roleLabel" value="${c(e.card?.roleLabel)}" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Impact Value</label>
              <input type="text" class="studio-input" data-card-field="impactValue" value="${c(e.card?.impactValue)}" />
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">URL Bar Label</label>
            <input type="text" class="studio-input" data-card-field="urlBar" value="${c(e.card?.urlBar)}" />
          </div>
          <div class="studio-field">
            <label class="studio-label">Stack Tags (comma-separated)</label>
            <input type="text" class="studio-input" data-card-tags="stack" value="${c((e.card?.stack||[]).join(`, `))}" />
          </div>
        </div>
      </div>
    `}function h(t){let n=e.caseStudies.getAll(),r=n.map((e,r)=>`
      <div class="studio-lib-row ${e.id===t?`is-current`:``}">
        <div class="studio-lib-info">
          <div class="studio-lib-title">${c(e.title)}</div>
          <div class="studio-lib-sub">${c(e.category)} &bull; ${e.sections?.length||0} sections</div>
        </div>
        <div class="studio-actions-row">
          <button type="button" class="studio-btn studio-btn-xs" data-act="cs-open" data-cs-id="${c(e.id)}">${e.id===t?`Editing`:`Open`}</button>
          <button type="button" class="studio-icon-btn" data-act="cs-up" data-cs-id="${c(e.id)}" ${r===0?`disabled`:``} title="Move Up">&uarr;</button>
          <button type="button" class="studio-icon-btn" data-act="cs-down" data-cs-id="${c(e.id)}" ${r===n.length-1?`disabled`:``} title="Move Down">&darr;</button>
          <button type="button" class="studio-icon-btn" data-act="cs-dup" data-cs-id="${c(e.id)}" title="Duplicate">&#x2398;</button>
          <button type="button" class="studio-icon-btn danger" data-act="cs-del" data-cs-id="${c(e.id)}" ${n.length<=1?`disabled`:``} title="Delete">&times;</button>
        </div>
      </div>
    `).join(``);return`
      <div class="studio-panel-stack">
        <div class="studio-card-box">
          <h4 class="studio-box-title">Create New Case Study (No Code)</h4>
          <div class="studio-field">
            <label class="studio-label">Project Title</label>
            <input type="text" class="studio-input" id="studio-create-title" placeholder="e.g. Pulse AI Health" />
          </div>
          <div class="studio-grid-2">
            <div class="studio-field">
              <label class="studio-label">Category</label>
              <input type="text" class="studio-input" id="studio-create-category" placeholder="AI • Mobile App" />
            </div>
            <div class="studio-field">
              <label class="studio-label">Starting Layout Preset</label>
              <select class="studio-select" id="studio-create-preset">
                <option value="editorial">Editorial Deep-Dive (Stitch Layout)</option>
                <option value="interaction">Interaction Showcase (Untitled Layout)</option>
                <option value="systems">B2B Systems &amp; Architecture</option>
                <option value="blank">Minimal Blank Starter</option>
              </select>
            </div>
          </div>
          <div class="studio-field">
            <label class="studio-label">One-line Impact / Summary</label>
            <input type="text" class="studio-input" id="studio-create-summary" placeholder="Short description shown on portfolio card..." />
          </div>
          <button type="button" class="studio-btn studio-btn-primary studio-btn-full" data-act="cs-create">+ Create &amp; Open Case Study</button>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">All Case Studies (${n.length})</h4>
          <div class="studio-lib-list">${r}</div>
        </div>

        <div class="studio-card-box">
          <h4 class="studio-box-title">Backup &amp; Portability</h4>
          <p class="studio-help-text">Edits save automatically in your browser. Export JSON to update <code>data/case-studies.json</code> or sync directly when running local dev.</p>
          <div class="studio-export-row">
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-export">Export JSON</button>
            <label class="studio-btn studio-btn-sm studio-upload-btn">
              Import JSON
              <input type="file" accept="application/json,.json" id="studio-import-json-file" hidden />
            </label>
            <button type="button" class="studio-btn studio-btn-sm" data-act="json-disk">Sync to Disk</button>
            <button type="button" class="studio-btn studio-btn-sm danger" data-act="json-reset">Reset Defaults</button>
          </div>
        </div>
      </div>
    `}function g(t,n,r=null){if(!t)return;r&&(i=r);let a=e.caseStudies.getById(n)||e.caseStudies.getAll()[0];if(!a)return;let l=o?`<div class="studio-status studio-status-${c(s)}">${c(o)}</div>`:``,u=``;u=i===`sections`?p(a):i===`meta`?m(a):h(a.id),t.innerHTML=`
      <div class="studio-head">
        <div>
          <div class="studio-kicker">CASE STUDY STUDIO</div>
          <h3 class="studio-title">${c(a.title)}</h3>
        </div>
        <button type="button" class="studio-icon-btn studio-close-btn" data-act="studio-close" aria-label="Close Studio">&times;</button>
      </div>
      <div class="studio-tabs" role="tablist">
        <button type="button" class="studio-tab ${i===`sections`?`is-active`:``}" data-act="tab" data-tab="sections">Sections &amp; Blocks</button>
        <button type="button" class="studio-tab ${i===`meta`?`is-active`:``}" data-act="tab" data-tab="meta">Hero &amp; Card</button>
        <button type="button" class="studio-tab ${i===`library`?`is-active`:``}" data-act="tab" data-tab="library">New / All Studies</button>
      </div>
      ${l}
      <div class="studio-scroll">${u}</div>
    `,v(t,a.id)}function _(e,t,n){let r=t.split(`.`),i=e;for(let e=0;e<r.length-1;e++)i[r[e]]&&typeof i[r[e]]==`object`||(i[r[e]]={}),i=i[r[e]];i[r[r.length-1]]=n}function v(r,o){let s=(e=o)=>{t.onMutate?.(e),g(r,e)};r.querySelectorAll(`[data-act]`).forEach(c=>{c.addEventListener(`click`,async()=>{let u=c.getAttribute(`data-act`),d=Number(c.getAttribute(`data-s`)),f=Number(c.getAttribute(`data-b`)),p=c.getAttribute(`data-arr`),m=Number(c.getAttribute(`data-idx`));if(u===`studio-close`)t.onClose?.();else if(u===`tab`)i=c.getAttribute(`data-tab`)||`sections`,l(``),g(r,o);else if(u===`sec-toggle`)a.has(d)?a.delete(d):a.add(d),g(r,o);else if(u===`sec-up`)e.caseStudies.moveSection(o,d,-1),s();else if(u===`sec-down`)e.caseStudies.moveSection(o,d,1),s();else if(u===`sec-del`)e.caseStudies.removeSection(o,d),a.clear(),a.add(0),s();else if(u===`sec-add`){let t=r.querySelector(`#studio-new-sec-name`)?.value?.trim()||`Custom Section`,n=e.caseStudies.addSection(o,{navLabel:t,eyebrow:t.toUpperCase(),heading:`${t} overview and takeaways`});n&&(a.add((n.sections?.length||1)-1),l(`Added section "${t}".`),s())}else if(u===`blk-add`){let t=c.getAttribute(`data-blk-type`)||`paragraph`;e.caseStudies.addBlock(o,d,t),l(`Added ${t} block.`),s()}else if(u===`blk-up`)e.caseStudies.moveBlock(o,d,f,-1),s();else if(u===`blk-down`)e.caseStudies.moveBlock(o,d,f,1),s();else if(u===`blk-dup`)e.caseStudies.duplicateBlock(o,d,f),s();else if(u===`blk-del`)e.caseStudies.removeBlock(o,d,f),s();else if(u===`arr-add`)e.caseStudies.updateCaseStudy(o,e=>{let t=e.sections?.[d]?.blocks?.[f];return t&&(t[p]=Array.isArray(t[p])?t[p]:[],p===`items`&&t.type===`metadata-grid`?t.items.push({label:`Field`,values:[`Value`]}):p===`cards`?t.cards.push({label:`[0${t.cards.length+1}] INSIGHT`,title:`New Card`,body:`Describe key finding.`}):p===`items`&&t.type===`media-grid`?t.items.push({image:n[0].value,title:`Artifact`,caption:`Short caption.`}):p===`slides`?t.slides.push({image:n[0].value,title:`Slide ${t.slides.length+1}`,caption:`Slide description.`,frame:`browser`}):p===`metrics`&&t.metrics.push({value:`+25%`,label:`New KPI`,context:`Measured impact.`})),e}),s();else if(u===`arr-del`)e.caseStudies.updateCaseStudy(o,e=>{let t=e.sections?.[d]?.blocks?.[f];return t&&Array.isArray(t[p])&&t[p].length>1&&t[p].splice(m,1),e}),s();else if(u===`hero-frame-add`)e.caseStudies.updateCaseStudy(o,e=>(e.hero=e.hero||{},e.hero.frames=Array.isArray(e.hero.frames)?e.hero.frames:[],e.hero.frames.push({image:n[0].value,caption:`New Showcase Screen`,deviceLabel:`Screen ${e.hero.frames.length+1}`}),e)),s();else if(u===`hero-frame-del`)e.caseStudies.updateCaseStudy(o,e=>(e.hero?.frames&&e.hero.frames.length>1&&e.hero.frames.splice(m,1),e)),s();else if(u===`cs-open`){let e=c.getAttribute(`data-cs-id`);a=new Set([0]),i=`sections`,t.onSwitchStudy?.(e)}else if(u===`cs-up`)e.caseStudies.moveCaseStudy(c.getAttribute(`data-cs-id`),-1),s();else if(u===`cs-down`)e.caseStudies.moveCaseStudy(c.getAttribute(`data-cs-id`),1),s();else if(u===`cs-dup`){let n=e.caseStudies.duplicateCaseStudy(c.getAttribute(`data-cs-id`));n&&(l(`Duplicated "${n.title}".`),t.onSwitchStudy?.(n.id))}else if(u===`cs-del`){let n=c.getAttribute(`data-cs-id`);if(e.caseStudies.getAll().length<=1)return;e.caseStudies.deleteCaseStudy(n);let r=e.caseStudies.getAll()[0];l(`Case study removed.`),t.onSwitchStudy?.(n===o?r.id:o)}else if(u===`cs-create`){let n=r.querySelector(`#studio-create-title`)?.value?.trim(),o=r.querySelector(`#studio-create-category`)?.value?.trim(),s=r.querySelector(`#studio-create-preset`)?.value||`editorial`,c=r.querySelector(`#studio-create-summary`)?.value?.trim(),u=e.caseStudies.createCaseStudy(s,{title:n||`New Product Case Study`,category:o||`Product Design • UX`,summary:c||void 0});a=new Set([0,1]),i=`sections`,l(`Created "${u.title}"! Customize sections & blocks below.`),t.onSwitchStudy?.(u.id)}else if(u===`json-export`){let t=new Blob([e.caseStudies.exportJson()],{type:`application/json`}),n=URL.createObjectURL(t),i=document.createElement(`a`);i.href=n,i.download=`case-studies.json`,document.body.appendChild(i),i.click(),i.remove(),URL.revokeObjectURL(n),l(`Exported case-studies.json.`),g(r,o)}else if(u===`json-disk`)(await e.caseStudies.saveToProjectDisk())?.savedToDisk?l(`Synced directly to data/case-studies.json on disk!`,`success`):l(`Disk sync requires local Vite dev server (use Export JSON for static builds).`),g(r,o);else if(u===`json-reset`){e.caseStudies.resetToDefaults();let n=e.caseStudies.getAll()[0];a=new Set([0]),l(`Restored built-in default case studies.`),t.onSwitchStudy?.(n.id)}})});let c=()=>{t.onMutate?.(o)};r.querySelectorAll(`[data-sec-field]`).forEach(t=>{t.addEventListener(t.tagName===`SELECT`?`change`:`input`,()=>{let n=Number(t.getAttribute(`data-s`)),r=t.getAttribute(`data-sec-field`);e.caseStudies.updateSection(o,n,{[r]:t.value}),c()})}),r.querySelectorAll(`[data-blk-field], [data-blk-num], [data-blk-lines], [data-blk-nested]`).forEach(t=>{t.addEventListener(t.tagName===`SELECT`?`change`:`input`,()=>{let n=Number(t.getAttribute(`data-s`)),r=Number(t.getAttribute(`data-b`));e.caseStudies.updateCaseStudy(o,e=>{let i=e.sections?.[n]?.blocks?.[r];return i&&(t.hasAttribute(`data-blk-field`)?i[t.getAttribute(`data-blk-field`)]=t.value:t.hasAttribute(`data-blk-num`)?i[t.getAttribute(`data-blk-num`)]=Number(t.value)||3:t.hasAttribute(`data-blk-lines`)?i[t.getAttribute(`data-blk-lines`)]=t.value.split(`
`).map(e=>e.trim()).filter(Boolean):t.hasAttribute(`data-blk-nested`)&&_(i,t.getAttribute(`data-blk-nested`),t.value)),e}),c()})}),r.querySelectorAll(`input[data-arr], textarea[data-arr], select[data-arr]`).forEach(t=>{t.type===`file`||t.classList.contains(`studio-asset-preset`)||t.addEventListener(t.tagName===`SELECT`?`change`:`input`,()=>{let n=Number(t.getAttribute(`data-s`)),r=Number(t.getAttribute(`data-b`)),i=t.getAttribute(`data-arr`),a=Number(t.getAttribute(`data-idx`)),s=t.getAttribute(`data-k`);e.caseStudies.updateCaseStudy(o,e=>{let o=e.sections?.[n]?.blocks?.[r]?.[i]?.[a];return o&&(s===`values`?o[s]=t.value.split(`,`).map(e=>e.trim()).filter(Boolean):o[s]=t.value),e}),c()})}),r.querySelectorAll(`[data-cs-field]`).forEach(t=>{t.addEventListener(`input`,()=>{let n=t.getAttribute(`data-cs-field`);if(e.caseStudies.updateCaseStudy(o,{[n]:t.value}),n===`title`){let e=r.querySelector(`.studio-title`);e&&(e.textContent=t.value||`Untitled`)}c()})}),r.querySelectorAll(`[data-hero-field]`).forEach(t=>{t.type===`file`||t.classList.contains(`studio-asset-preset`)||t.addEventListener(t.tagName===`SELECT`?`change`:`input`,()=>{let n=t.getAttribute(`data-hero-field`);e.caseStudies.updateCaseStudy(o,e=>(e.hero=e.hero||{},e.hero[n]=t.value,e)),c()})}),r.querySelectorAll(`[data-hero-frame]`).forEach(t=>{t.type===`file`||t.classList.contains(`studio-asset-preset`)||t.addEventListener(`input`,()=>{let n=Number(t.getAttribute(`data-hero-frame`)),r=t.getAttribute(`data-k`);e.caseStudies.updateCaseStudy(o,e=>(e.hero?.frames?.[n]&&(e.hero.frames[n][r]=t.value),e)),c()})}),r.querySelectorAll(`[data-card-field], [data-card-tags]`).forEach(t=>{t.type===`file`||t.classList.contains(`studio-asset-preset`)||t.addEventListener(`input`,()=>{e.caseStudies.updateCaseStudy(o,e=>(e.card=e.card||{},t.hasAttribute(`data-card-tags`)?e.card.stack=t.value.split(`,`).map(e=>e.trim()).filter(Boolean):e.card[t.getAttribute(`data-card-field`)]=t.value,e)),c()})});let d=(t,n)=>{e.caseStudies.updateCaseStudy(o,e=>{if(t.hasAttribute(`data-blk-field`)){let r=Number(t.getAttribute(`data-s`)),i=Number(t.getAttribute(`data-b`)),a=e.sections?.[r]?.blocks?.[i];a&&(a[t.getAttribute(`data-blk-field`)]=n)}else if(t.hasAttribute(`data-arr`)){let r=Number(t.getAttribute(`data-s`)),i=Number(t.getAttribute(`data-b`)),a=t.getAttribute(`data-arr`),o=Number(t.getAttribute(`data-idx`)),s=t.getAttribute(`data-k`),c=e.sections?.[r]?.blocks?.[i]?.[a]?.[o];c&&(c[s]=n)}else if(t.hasAttribute(`data-hero-field`))e.hero=e.hero||{},e.hero[t.getAttribute(`data-hero-field`)]=n;else if(t.hasAttribute(`data-hero-frame`)){let r=Number(t.getAttribute(`data-hero-frame`));e.hero?.frames?.[r]&&(e.hero.frames[r].image=n)}else t.hasAttribute(`data-card-field`)&&(e.card=e.card||{},e.card[t.getAttribute(`data-card-field`)]=n);return e}),l(`Updated image.`,`success`),s()};r.querySelectorAll(`.studio-asset-preset`).forEach(e=>{e.addEventListener(`change`,()=>{e.value&&d(e,e.value)})}),r.querySelectorAll(`.studio-file-input`).forEach(e=>{e.addEventListener(`change`,async()=>{let t=e.files?.[0];if(t)try{let n=await u(t);d(e,n)}catch(e){l(e.message||`Image upload failed.`,`error`),g(r,o)}})});let f=r.querySelector(`#studio-import-json-file`);f&&f.addEventListener(`change`,async()=>{let n=f.files?.[0];if(n)try{let r=await n.text(),i=e.caseStudies.importJson(r);l(`Imported ${i.length} case studies.`,`success`),t.onSwitchStudy?.(i[0].id)}catch(e){l(e.message||`Invalid JSON file.`,`error`),g(r,o)}})}return{render:g,setTab(e){i=e}}}return{initCaseStudyStudio:e}})(),c={version:`1.0.0`,caseStudies:[{id:`crypto-rock`,title:`Crypto Rock`,subtitle:`Sub-second DeFi trading terminal and multi-chain liquidity workspace`,category:`Fintech • Web3 SaaS`,fullCategory:`Fintech SaaS & Web3 Trading Terminal`,client:`Crypto Rock Global Inc.`,year:`2026`,country:`USA`,role:`Lead Product Designer & UX Architect`,duration:`4 Months (Q1 2026)`,card:{summary:`Decentralized high-frequency trading terminal and real-time portfolio tracking interface designed for sub-second trade execution and multi-chain liquidity visualization.`,image:`images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg`,imageAlt:`Crypto Rock High-Frequency Trading Terminal Mockup`,urlBar:`cryptorock.app/terminal`,roleLabel:`Lead Product Designer`,impactLabel:`Impact`,impactValue:`-68% Execution Friction`,stack:[`Figma`,`Design Systems`,`Data Visualization`,`Webflow/React`],hudType:`crypto-ticker`},hero:{layout:`browser-frame`,backdropImage:`images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg`,accentColor:`#e5c378`,urlBar:`cryptorock.app/terminal`,ctaLabel:`Explore Terminal Specs`,ctaUrl:`#architecture`,frames:[{image:`images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg`,caption:`Dockable Multi-Chain Trading Terminal`,deviceLabel:`Desktop Terminal`}]},sections:[{id:`tldr`,navLabel:`TL;DR`,eyebrow:`TL;DR`,heading:`Overview`,variant:`default`,blocks:[{id:`cr-ov-p1`,type:`paragraph`,text:`Crypto Rock is a mission-critical digital asset tracking and trading terminal engineered for decentralized finance (DeFi) traders and algorithmic asset managers. Built to deliver sub-second telemetry and multi-chain liquidity clarity without visual noise.`},{id:`cr-meta`,type:`metadata-grid`,items:[{label:`Role`,values:[`Lead Product Designer`,`UX Architect`]},{label:`Timeline`,values:[`4 Months (Q1 2026)`]},{label:`Client`,values:[`Crypto Rock Global Inc.`,`USA`]},{label:`Skills`,values:[`User Research`,`Design Systems`,`Data Visualization`,`Prototyping`]}]}]},{id:`problem`,navLabel:`Problem`,eyebrow:`The Problem`,heading:`Existing decentralized exchanges suffer from fragmented liquidity indicators, cluttered interfaces, and delayed execution states that cause costly slippage.`,variant:`default`,blocks:[{id:`cr-prob-p`,type:`paragraph`,text:`High-volume crypto day traders, institutional asset managers, and yield strategists demand sub-second telemetry and minimal UI friction. How can we streamline complex multi-chain execution from 6 clicks down to a calm, instant 2-click workflow?`},{id:`cr-obj-list`,type:`bullet-list`,title:`Core Business Objectives`,style:`numbered`,items:[`Streamline order execution from 6 clicks down to a 2-click instant workflow`,`Consolidate multi-chain liquidity metrics into a unified real-time depth graph`,`Engineer a dark, high-contrast visual design system compliant with WCAG 2.1 AA standards`]}]},{id:`research`,navLabel:`Research`,eyebrow:`Research`,heading:`16 trader interviews and multi-monitor eye-tracking studies`,variant:`default`,blocks:[{id:`cr-res-p`,type:`paragraph`,text:`We conducted 16 user interviews with active crypto traders across North America and Europe, paired with eye-tracking studies on multi-monitor trading desks to observe how traders scan order books during sharp market swings.`},{id:`cr-pain-cards`,type:`step-cards-grid`,columns:3,cards:[{label:`[01] VOLATILITY`,title:`Cognitive Fatigue`,body:`Competing blinking tickers and unprioritized alerts overload peripheral vision during rapid market volatility.`},{label:`[02] SLIPPAGE`,title:`Ambiguous Confirmations`,body:`Multi-step wallet prompts and buried gas fee previews slow down execution when milliseconds determine entry price.`},{label:`[03] WORKSPACE`,title:`Rigid Desktop Layouts`,body:`Lack of modular desktop customization forces traders to juggle four browser tabs simultaneously.`}]},{id:`cr-insight`,type:`callout`,eyebrow:`Synthesis`,title:`Key Insight`,text:`Traders do not want fewer data points — they want spatial predictability. When price delta, depth, and confirmation live in fixed muscular-memory zones, execution errors drop dramatically.`}]},{id:`architecture`,navLabel:`Architecture`,eyebrow:`Architecture & System`,heading:`A 3-tier dockable workspace backed by the Obsidian Gold design system`,variant:`default`,blocks:[{id:`cr-arch-split`,type:`split-two-col`,left:{title:`Information Architecture`,text:`Architected a 3-tier modular workspace: Global Telemetry Header -> Dockable Trading Canvas (Chart, Order Book, Depth, Trade History) -> Unified Asset Migration Drawer.`},right:{title:`Obsidian Gold Design System`,text:`Designed the Obsidian Gold component library with 140+ verified Figma components, WCAG AAA contrast ratios for numeric telemetry, and modular CSS design tokens.`}},{id:`cr-carousel`,type:`carousel`,slides:[{image:`images/cdn/69c770d5c2abd7bc03bd4690_Work_1.jpg`,title:`Unified Order Book & Liquidity Depth`,caption:`Consolidated multi-chain depth graph with instant 2-click execution controls.`,frame:`browser`},{image:`images/cdn/69c38392274fd9935823338b_Services_1.jpg`,title:`Obsidian Gold Component Tokens`,caption:`140+ verified Figma components built for sub-pixel legibility across dark/light themes.`,frame:`browser`}]}]},{id:`engineering`,navLabel:`Solutions`,eyebrow:`Engineering Craft`,heading:`Zero-jank WebSocket rendering under peak volatility`,variant:`default`,blocks:[{id:`cr-eng-callout`,type:`callout`,eyebrow:`Challenge & Solution`,title:`Canvas Micro-Graphs & Batched Visual Deltas`,text:`Challenge: Rendering thousands of real-time WebSocket order updates without CPU lag. Solution: Designed a minimal canvas-based micro-graph system paired with batched visual delta animations that keep 60fps responsiveness under load.`}]},{id:`outcomes`,navLabel:`Impact`,eyebrow:`Impact & Takeaways`,heading:`40,000+ active traders in 60 days and 68% fewer order errors`,variant:`default`,blocks:[{id:`cr-metrics`,type:`metrics-row`,metrics:[{value:`+42%`,label:`Session Duration`,context:`Increase in average active trading session length`},{value:`-68%`,label:`Submission Errors`,context:`Reduction in misconfigured orders and slippage`},{value:`40,000+`,label:`Private Beta Adoption`,context:`Active traders onboarded within first 60 days`}]},{id:`cr-takeaways`,type:`split-two-col`,left:{title:`Target Audience Fit`,text:`High-volume crypto day traders, institutional asset managers, and yield strategists requiring sub-second telemetry and modular desktop ergonomics.`},right:{title:`Tools & Stack Deployed`,text:`Built and validated across Figma, Design Systems, Data Visualization, Webflow/React, and Tailwind CSS.`}}]}]},{id:`wowra-ring`,title:`Wowra Ring`,subtitle:`Biometric wearable companion app turning raw PPG telemetry into daily readiness`,category:`HealthTech • Wearable IoT`,fullCategory:`Wearable IoT HealthTech & Mobile App`,client:`Wowra Technologies Ltd.`,year:`2026`,country:`Canada`,role:`Senior Product Designer & Interaction Specialist`,duration:`5 Months (2026)`,card:{summary:`Smart wearable biometric companion application translating raw PPG sensor data into intuitive daily Sleep, Recovery, and Readiness metrics for iOS and Android.`,image:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,imageAlt:`Wowra Ring Biometric Companion Mobile App`,urlBar:`wowraring.health/companion`,roleLabel:`Senior Interaction Designer`,impactLabel:`Retention`,impactValue:`94% 30-Day Cohort`,stack:[`Mobile UI/UX`,`Biometric Telemetry`,`Haptic Patterns`,`Design Systems`],hudType:`ring-biometrics`},hero:{layout:`triple-mockup`,backdropImage:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,accentColor:`#e5c378`,urlBar:`wowraring.health/companion`,ctaLabel:`Explore Companion UX`,ctaUrl:`#solution`,frames:[{image:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,caption:`Sleep Architecture`,deviceLabel:`Sleep`},{image:`images/cdn/69c38391264106c67f216d92_Services_2.jpg`,caption:`Circadian Readiness`,deviceLabel:`Readiness`},{image:`images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg`,caption:`Metabolic Recovery`,deviceLabel:`Recovery`}]},sections:[{id:`tldr`,navLabel:`TL;DR`,eyebrow:`TL;DR`,heading:`Overview`,variant:`default`,blocks:[{id:`wr-ov-p`,type:`paragraph`,text:`Wowra Ring is an ultra-lightweight smart titanium ring tracking continuous body telemetry: heart-rate variability (HRV), peripheral blood oxygen, skin temperature, and sleep stages for performance athletes, health-conscious professionals, and biohackers.`},{id:`wr-meta`,type:`metadata-grid`,items:[{label:`Role`,values:[`Senior Product Designer`,`Interaction Specialist`]},{label:`Timeline`,values:[`5 Months (2026)`]},{label:`Client`,values:[`Wowra Technologies Ltd.`,`Canada`]},{label:`Skills`,values:[`Mobile UI/UX`,`iOS & Android`,`Biometric Data Viz`,`Micro-interactions`]}]}]},{id:`problem`,navLabel:`Problem`,eyebrow:`The Problem`,heading:`Traditional wearable health apps bombard users with raw scientific charts and unstructured graphs — causing anxiety and premature abandonment.`,variant:`callout-band`,blocks:[{id:`wr-prob-p`,type:`paragraph`,text:`How can we translate continuous raw PPG sensor streams into calm, actionable daily guidance that builds trust and achieves over 75% 30-day retention?`}]},{id:`research`,navLabel:`Research`,eyebrow:`Research`,heading:`Card-sorting with 30 wearable users across Apple Watch, Oura, and Whoop cohorts`,variant:`default`,blocks:[{id:`wr-res-grid`,type:`media-grid`,columns:3,items:[{image:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,title:`Sensor Log Overload`,caption:`Users struggled to interpret raw millisecond HRV fluctuations without morning context.`},{image:`images/cdn/69c38391264106c67f216d92_Services_2.jpg`,title:`Actionable Guidance Gap`,caption:`Numbers alone lacked behavioral next steps tailored to recovery readiness.`},{image:`images/cdn/69bd734798c067ce7bccf667_Expertise_Img_5.jpg`,title:`Bluetooth Pairing Friction`,caption:`Clunky firmware and ring-sizing setup created early drop-off within the first 48 hours.`}]},{id:`wr-obj`,type:`bullet-list`,title:`Design & Product Objectives`,style:`numbered`,items:[`Translate raw PPG biometric data into 3 daily actionable holistic scores: Sleep, Recovery, and Readiness`,`Design an ultra-smooth iOS and Android companion app with dynamic haptic feedback`,`Increase 30-day user retention above industry average (target > 75%)`]}]},{id:`solution`,navLabel:`Solution`,eyebrow:`The Solution`,heading:`Three holistic daily scores wrapped in a circadian-adaptive companion experience`,variant:`default`,blocks:[{id:`wr-sol-sub1`,type:`subheading`,title:`Streamlined 3-Tab Architecture & Circadian Palette`,text:`We reduced navigation complexity to three focused destinations — Daily Dashboard -> Trends & Biomarkers -> Profile & Device Status — supported by circadian color palettes shifting smoothly from morning gold to twilight indigo.`},{id:`wr-sol-carousel`,type:`carousel`,slides:[{image:`images/cdn/69c77127995ee9fc116ac7df_Work_2.jpg`,title:`Interactive Sleep Hypnogram`,caption:`Tap-to-inspect REM, Deep, and Light sleep architecture with tactile haptic ticks on mobile.`,frame:`phone`},{image:`images/cdn/69c38391264106c67f216d92_Services_2.jpg`,title:`Readiness & Recovery Guidance`,caption:`Plain-language morning briefings turning HRV & skin temperature deltas into daily pacing advice.`,frame:`phone`}]},{id:`wr-challenge-callout`,type:`callout`,eyebrow:`Interaction Breakthrough`,title:`Making Complex Sleep Stages Tactile on Small Screens`,text:`Challenge: Communicating REM, Deep, and Light sleep architecture intuitively on compact smartphone displays. Solution: Created interactive hypnogram bar charts with precision tap-to-inspect gestures and subtle haptic alignment feedback.`}]},{id:`learnings`,navLabel:`Learnings`,eyebrow:`Outcomes & Learnings`,heading:`94% 30-day retention and pre-orders sold out in 72 hours`,variant:`default`,blocks:[{id:`wr-metrics`,type:`metrics-row`,metrics:[{value:`94%`,label:`30-Day Retention`,context:`Active cohort engagement surpassing 75% goal`},{value:`4.9 / 5`,label:`App Store Rating`,context:`Launch rating across iOS and Android releases`},{value:`72 hrs`,label:`Pre-Order Sellout`,context:`Initial hardware batch sold out across Canada & US`}]},{id:`wr-takeaways`,type:`split-two-col`,left:{title:`Calm Telemetry Wins Trust`,text:`Replacing diagnostic anxiety with three intuitive readiness anchors kept daily habit loops effortless for athletes and everyday professionals alike.`},right:{title:`Native Guidelines & Haptics`,text:`Pairing custom biometric visualizations with platform-native iOS/Android haptics elevated perceived hardware craftsmanship.`}}]}]},{id:`realistic-green`,title:`Realistic Green`,subtitle:`Gamified climate-tech and ESG curriculum portal for universities and enterprises`,category:`EdTech • Enterprise LMS`,fullCategory:`Interactive Enterprise LMS & Knowledge Platform`,client:`Realistic Green Education Group`,year:`2026`,country:`USA`,role:`Product Designer & Design Strategist`,duration:`3.5 Months (2026)`,card:{summary:`Gamified enterprise climate technology and environmental engineering curriculum portal built for universities and corporate ESG compliance teams.`,image:`images/cdn/69c76fe56a27450e9081c899_Work_3.jpg`,imageAlt:`Realistic Green Enterprise LMS Platform Mockup`,urlBar:`realisticgreen.edu/curriculum`,roleLabel:`Product Designer & Strategist`,impactLabel:`Completion`,impactValue:`3.4x Module Finish Rate`,stack:[`Enterprise UX`,`Gamification Engine`,`Component Matrix`,`Accessibility AA`],hudType:`none`},hero:{layout:`browser-frame`,backdropImage:`images/cdn/69c76fe56a27450e9081c899_Work_3.jpg`,accentColor:`#22c55e`,urlBar:`realisticgreen.edu/curriculum`,ctaLabel:`View Curriculum System`,ctaUrl:`#system`,frames:[{image:`images/cdn/69c76fe56a27450e9081c899_Work_3.jpg`,caption:`Unified Course & Sandbox Lab Portal`,deviceLabel:`LMS Web App`}]},sections:[{id:`tldr`,navLabel:`TL;DR`,eyebrow:`TL;DR`,heading:`Overview`,variant:`default`,blocks:[{id:`rg-ov-p`,type:`paragraph`,text:`Realistic Green is an enterprise education portal delivering interactive climate technology, ESG compliance, and environmental engineering courses for university engineering students, corporate sustainability officers, and academic faculty.`},{id:`rg-meta`,type:`metadata-grid`,items:[{label:`Role`,values:[`Product Designer`,`Design Strategist`]},{label:`Timeline`,values:[`3.5 Months (2026)`]},{label:`Client`,values:[`Realistic Green Education Group`,`USA`]},{label:`Skills`,values:[`Enterprise UX`,`Gamification Mechanics`,`Responsive Web`,`Design Systems`]}]}]},{id:`challenge`,navLabel:`Challenge`,eyebrow:`The Problem`,heading:`Corporate compliance and university LMS platforms suffer from 80%+ dropout rates and passive lecture fatigue.`,variant:`default`,blocks:[{id:`rg-quote`,type:`quote`,quote:`Students watched hours of static sustainability videos without ever testing real-world emissions or supply-chain models — and educators were stuck grading across disconnected tools.`,attribution:`Synthesis from 40 university educator journey mapping sessions`},{id:`rg-obj`,type:`bullet-list`,title:`Core Project Objectives`,style:`numbered`,items:[`Transform passive video lectures into interactive sandbox learning simulations`,`Provide educators with real-time student engagement analytics and automated feedback modules`,`Create a responsive web platform that performs smoothly even in low-bandwidth university environments`]}]},{id:`discovery`,navLabel:`Discovery`,eyebrow:`Research`,heading:`Auditing Canvas, Coursera, and Blackboard alongside 40 academic faculty`,variant:`default`,blocks:[{id:`rg-pain-cards`,type:`step-cards-grid`,columns:3,cards:[{label:`[1] WORKFLOW`,title:`Disjointed Submissions`,body:`Assignment uploads, rubrics, and educator comments lived in separate tabs, stalling feedback loops.`},{label:`[2] PEDAGOGY`,title:`Zero Applied Sandboxes`,body:`Lack of real-world problem-solving exercises left ESG compliance trainees disengaged.`},{label:`[3] ACCESSIBILITY`,title:`Broken Mobile Views`,body:`Non-responsive layouts prevented students on campus transit or low-bandwidth networks from studying.`}]}]},{id:`system`,navLabel:`System & UX`,eyebrow:`Architecture & System`,heading:`Unified Course Dashboard -> Sandbox Lab -> Verified Credentials Vault`,variant:`default`,blocks:[{id:`rg-split`,type:`split-two-col`,left:{title:`Eco-Tech Design System`,text:`Crafted the Eco-Tech component matrix pairing warm earthy neutrals with crisp WCAG AA accessible typography engineered for low-bandwidth rendering.`},right:{title:`Gamified Milestone Engine`,text:`Designed a milestone badge rewards system and dynamic cohort progress visualization to sustain momentum across multi-week engineering tracks.`}},{id:`rg-img`,type:`image-showcase`,image:`images/cdn/69c76fe56a27450e9081c899_Work_3.jpg`,frame:`browser`,caption:`Interactive ESG curriculum workspace combining sandbox simulations with live cohort progress.`}]},{id:`outcomes`,navLabel:`Outcomes`,eyebrow:`Verified Impact`,heading:`3.4x module completion across 18 North American university departments`,variant:`default`,blocks:[{id:`rg-metrics`,type:`metrics-row`,metrics:[{value:`3.4x`,label:`Module Completion`,context:`Improvement over passive video baseline`},{value:`18`,label:`University Depts`,context:`Active adoption across North America`},{value:`#1`,label:`Student Usability`,context:`Ranked top platform in ESG Academic Reviews`}]}]}]},{id:`ese-agency`,title:`Ese Agency`,subtitle:`Cinematic digital showroom for a Canadian 3D animation and spatial film studio`,category:`Creative Studio • Web`,fullCategory:`Creative Studio Platform & Digital Showcase`,client:`Ese Creative Studios`,year:`2026`,country:`Canada`,role:`Creative Director & Lead Frontend Designer`,duration:`3 Months (2026)`,card:{summary:`Cinematic digital showroom and editorial portfolio for a Canadian boutique studio specializing in luxury 3D animation and spatial brand films.`,image:`images/cdn/69c0210857a69405e891472b_Work_4.jpg`,imageAlt:`Ese Agency Bespoke 3D Portfolio Showcase`,urlBar:`ese.agency/showroom`,roleLabel:`Creative Director & Lead Frontend`,impactLabel:`Performance`,impactValue:`98 Lighthouse Score`,stack:[`Editorial Typography`,`GSAP Animation`,`Asset Streaming`],hudType:`none`},hero:{layout:`editorial-banner`,backdropImage:`images/cdn/69c0210857a69405e891472b_Work_4.jpg`,accentColor:`#e5c378`,urlBar:`ese.agency/showroom`,ctaLabel:`Inspect Motion Architecture`,ctaUrl:`#craft`,frames:[{image:`images/cdn/69c0210857a69405e891472b_Work_4.jpg`,caption:`Spatial Brand Film Showroom`,deviceLabel:`Showroom`}]},sections:[{id:`tldr`,navLabel:`Overview`,eyebrow:`TL;DR`,heading:`Overview`,variant:`default`,blocks:[{id:`ese-ov`,type:`paragraph`,text:`Ese Agency is an award-winning Canadian boutique studio specializing in 3D architectural animation, spatial brand films, and luxury creative experiences for global brand managers, producers, and architectural developers.`},{id:`ese-meta`,type:`metadata-grid`,items:[{label:`Role`,values:[`Creative Director`,`Lead Frontend Designer`]},{label:`Timeline`,values:[`3 Months (2026)`]},{label:`Client`,values:[`Ese Creative Studios`,`Canada`]},{label:`Skills`,values:[`Creative Direction`,`GSAP Motion`,`Responsive Architecture`,`Performance Tuning`]}]}]},{id:`brief`,navLabel:`Brief`,eyebrow:`The Brief`,heading:`Their legacy portfolio was sluggish and visually cluttered — failing to reflect the fidelity of their 3D film craft.`,variant:`default`,blocks:[{id:`ese-obj`,type:`bullet-list`,title:`Project Objectives`,style:`numbered`,items:[`Build a lightning-fast, typography-led digital showroom with 60fps video streaming`,`Attain a 95+ Google Lighthouse performance score on mobile and desktop`,`Generate qualified enterprise creative direction inquiries`]}]},{id:`benchmarks`,navLabel:`Benchmarks`,eyebrow:`Research & Benchmarking`,heading:`Analyzing Awwwards Site of the Year showrooms for compression and typographic pacing`,variant:`default`,blocks:[{id:`ese-bench-grid`,type:`media-grid`,columns:2,items:[{image:`images/cdn/69c0210857a69405e891472b_Work_4.jpg`,title:`Media Streaming Latency`,caption:`Heavy unbuffered video reels stalled first paint across prospective agency producers.`},{image:`images/cdn/69c383913b738fa3d035a294_Services_3.jpg`,title:`Editorial Personality`,caption:`Replaced generic agency grids with bold serif hierarchy and disciplined monochrome whitespace.`}]}]},{id:`craft`,navLabel:`Craft`,eyebrow:`Architecture & Motion`,heading:`Fullscreen Horizontal Reel -> Deep-Dive Project Dossiers -> Consultation Gateway`,variant:`default`,blocks:[{id:`ese-split`,type:`split-two-col`,left:{title:`Monochrome Luxury System`,text:`High-contrast monochrome architecture accented with subtle metallic gold states and fluid viewport choreography.`},right:{title:`Hardware-Composited Streaming`,text:`Implemented progressive lazy image buffers and GPU-composited canvas transitions to eliminate buffering stutters.`}},{id:`ese-callout`,type:`callout`,eyebrow:`Performance Engineering`,title:`60fps Full-Bleed Transitions Without Buffering`,text:`By decoupling poster frame hydration from stream preloading and constraining animations strictly to transform/opacity layers, the showroom maintained 60fps across mobile and desktop.`}]},{id:`results`,navLabel:`Results`,eyebrow:`Impact`,heading:`+130% inbound enterprise leads and 98 Lighthouse performance`,variant:`default`,blocks:[{id:`ese-metrics`,type:`metrics-row`,metrics:[{value:`+130%`,label:`Enterprise Leads`,context:`Increase in inbound creative direction requests`},{value:`98`,label:`Lighthouse Score`,context:`Verified performance across mobile & desktop`},{value:`SOTD`,label:`Design Recognition`,context:`Featured as Site of the Day internationally`}]}]}]},{id:`dark-redone`,title:`Dark RedOne`,subtitle:`Architectural LED display configurator and B2B procurement engine`,category:`Enterprise B2B • Hardware Portal`,fullCategory:`Enterprise Hardware Showcase & B2B Portal`,client:`RedOne Displays GmbH`,year:`2026`,country:`Germany`,role:`Lead Product Designer`,duration:`4 Months (2026)`,card:{summary:`Architectural LED display configuration and technical procurement platform enabling architects to calculate power grids, pitch scales, and instant CAD specs.`,image:`images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg`,imageAlt:`Dark RedOne Enterprise LED Configurator Portal`,urlBar:`darkredone.de/configurator`,roleLabel:`Lead Product Designer`,impactLabel:`Pipeline`,impactValue:`€2.4M Qualified Leads`,stack:[`Product Configurator`,`B2B Procurement`,`Data Calculator`],hudType:`none`},hero:{layout:`browser-frame`,backdropImage:`images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg`,accentColor:`#ef4444`,urlBar:`darkredone.de/configurator`,ctaLabel:`Explore Configurator Flow`,ctaUrl:`#configurator`,frames:[{image:`images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg`,caption:`Architectural LED Grid & Power Configurator`,deviceLabel:`B2B Configurator`}]},sections:[{id:`tldr`,navLabel:`TL;DR`,eyebrow:`TL;DR`,heading:`Overview`,variant:`default`,blocks:[{id:`dr-ov`,type:`paragraph`,text:`Dark RedOne is a premier German engineering manufacturer of massive architectural LED installations and digital stadium lighting systems built for architects, stadium lighting engineers, stage producers, and corporate procurement directors.`},{id:`dr-meta`,type:`metadata-grid`,items:[{label:`Role`,values:[`Lead Product Designer`]},{label:`Timeline`,values:[`4 Months (2026)`]},{label:`Client`,values:[`RedOne Displays GmbH`,`Germany`]},{label:`Skills`,values:[`B2B Enterprise UX`,`Product Configurator`,`Technical Data Viz`,`Design Tokens`]}]}]},{id:`problem`,navLabel:`Problem`,eyebrow:`The Problem`,heading:`Architectural procurement teams struggled with 200-page PDF spec sheets and manual LED wattage calculations.`,variant:`callout-band`,blocks:[{id:`dr-prob-p`,type:`paragraph`,text:`How might we empower both technical engineers and creative architects to configure stadium-scale LED walls, verify electrical load budgets, and generate bilingual CAD quote packages in minutes?`}]},{id:`field-study`,navLabel:`Field Study`,eyebrow:`Contextual Inquiries`,heading:`Field research across 12 German architectural firms and event production companies`,variant:`default`,blocks:[{id:`dr-pain-cards`,type:`step-cards-grid`,columns:3,cards:[{label:`[01] PROCUREMENT`,title:`Lengthy Email Quote Cycles`,body:`Back-and-forth PDF revisions delayed architectural tender submissions by weeks.`},{label:`[02] ENGINEERING`,title:`Manual Wattage Errors`,body:`Spreadsheet estimates for LED pitch and power distribution invited costly specification mistakes.`},{label:`[03] VISUALIZATION`,title:`Scale Blindness`,body:`Teams lacked a visual reference to preview real-world architectural installation scale.`}]},{id:`dr-obj`,type:`bullet-list`,title:`Platform Objectives`,style:`numbered`,items:[`Develop an interactive product configurator allowing architects to customize LED wall dimensions`,`Automatically generate exportable CAD packages, electrical load budgets, and formal quote requests`,`Support multi-lingual German and English procurement workflows`]}]},{id:`configurator`,navLabel:`Configurator`,eyebrow:`The Solution`,heading:`Interactive 3D Configurator -> Instant Spec Generator -> Enterprise RFP Gateway`,variant:`default`,blocks:[{id:`dr-img`,type:`image-showcase`,image:`images/cdn/69c01cb2ee5bc0f674a7adbb_Work_5.jpg`,frame:`browser`,caption:`Real-time LED wall dimension, pixel pitch, and electrical load budget calculator.`},{id:`dr-split`,type:`split-two-col`,left:{title:`Precision Industrial System`,text:`Rigorous industrial design tokens with crisp technical data grids and high-visibility load threshold indicators.`},right:{title:`Visual Calculator Feedback`,text:`Made complex hardware tolerances accessible to both engineers and architects via immediate visual scale feedback.`}}]},{id:`impact`,navLabel:`Impact`,eyebrow:`Enterprise Impact`,heading:`€2.4M qualified Q1 pipeline and 45% faster technical support`,variant:`default`,blocks:[{id:`dr-metrics`,type:`metrics-row`,metrics:[{value:`€2.4M`,label:`Q1 Pipeline`,context:`Qualified enterprise leads generated in Q1`},{value:`-45%`,label:`Support Inquiry Time`,context:`Reduction in manual specification tickets`},{value:`EU-Wide`,label:`Sales Standard`,context:`Standardized across European sales teams`}]}]}]}]},l=(()=>{let e={id:`header`,anchor:`navbar`,layerId:`layer-02-navigation`,title:`Site Header & Global Controls`,label:`HEADER / NAVIGATION`};function t(t,n){if(!t)return;let r=t.querySelector(`#mobile-menu-trigger`),i=t.querySelector(`#nav-menu`),a=t.querySelectorAll(`.nav-anchor`),o=()=>{t.classList.toggle(`scrolled`,window.scrollY>40)};window.addEventListener(`scroll`,o,{passive:!0}),o();function s(){r.setAttribute(`aria-expanded`,`true`),r.classList.add(`active`),i.classList.add(`active`),document.body.style.overflow=`hidden`}function c(){r.setAttribute(`aria-expanded`,`false`),r.classList.remove(`active`),i.classList.remove(`active`),document.body.style.overflow=``}r&&i&&(r.addEventListener(`click`,()=>{r.getAttribute(`aria-expanded`)===`true`?c():s(),n.audio?.click()}),a.forEach(e=>e.addEventListener(`click`,c)),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&i.classList.contains(`active`)&&(c(),r.focus())}));let l=document.querySelectorAll(`main section[id], #footer-contact`);if(`IntersectionObserver`in window&&l.length>0){let e=new IntersectionObserver(e=>{e.forEach(e=>{if(e.isIntersecting){let t=e.target.getAttribute(`id`);a.forEach(e=>{e.classList.toggle(`active`,e.getAttribute(`href`)===`#${t}`)})}})},{rootMargin:`-25% 0px -65% 0px`});l.forEach(t=>e.observe(t))}n.registerSection(e,t,()=>window.removeEventListener(`scroll`,o))}return{meta:e,mount:t}})(),u=(()=>{let e={id:`hero`,anchor:`hero`,layerId:`layer-03-content`,title:`Hero & Positioning`,label:`01 / HERO & AVAILABILITY`};function t(e){let t=e.querySelector(`[data-marquee-track]`);if(!t)return()=>{};let n=Number(e.getAttribute(`data-gap`))||42,r=Math.max(1,Number(e.getAttribute(`data-duration`))||80),i=e.getAttribute(`data-duration-hover`),a=i?Math.max(1,Number(i)):null,o=e.getAttribute(`data-direction`)===`vertical`?`vertical`:`horizontal`,s=e.getAttribute(`data-reverse`)===`true`,c=window.matchMedia(`(prefers-reduced-motion: reduce)`);if(!t.dataset.cloned){let e=Array.from(t.children),n=document.createDocumentFragment();e.forEach(e=>{let t=e.cloneNode(!0);t.setAttribute(`aria-hidden`,`true`),t.tagName===`IMG`&&t.setAttribute(`alt`,``),t.setAttribute(`data-marquee-clone`,`true`),n.appendChild(t)}),t.appendChild(n),t.dataset.cloned=`true`}let l=0,u=0,d=!1,f=r,p=r,m=null,h=null;function g(){let e=window.getComputedStyle(t),r=o===`horizontal`?e.columnGap||e.gap:e.rowGap||e.gap,i=parseFloat(r);return Number.isFinite(i)?i:n}function _(){let e=l,n=t.getBoundingClientRect(),r=o===`horizontal`?n.width:n.height;if(r<=0)return;let i=(r+g())/2;i<=0||(d?e>0&&(u=u/e*i):(u=s?-i:0,d=!0),l=i,v())}function v(){o===`horizontal`?t.style.transform=`translate3d(${u.toFixed(3)}px, 0, 0)`:t.style.transform=`translate3d(0, ${u.toFixed(3)}px, 0)`}function y(e){if(c.matches){m=null,h=null,t.style.transform=``;return}h===null&&(h=e);let n=Math.min(.05,Math.max(0,(e-h)/1e3));if(h=e,l>0&&n>0){let e=1-Math.exp(-n*8);f+=(p-f)*e;let t=l/Math.max(.5,f),r=(s?1:-1)*t*n;if(u+=r,s){for(;u>=0;)u-=l;for(;u<-l;)u+=l}else{for(;u<=-l;)u+=l;for(;u>0;)u-=l}v()}m=window.requestAnimationFrame(y)}function b(){c.matches?t.style.transform=``:m===null&&(h=null,m=window.requestAnimationFrame(y))}function x(){m!==null&&(window.cancelAnimationFrame(m),m=null),h=null}let S=()=>{a&&(p=a)},C=()=>{p=r};a&&(e.addEventListener(`pointerenter`,S),e.addEventListener(`pointerleave`,C));let w=`ResizeObserver`in window?new ResizeObserver(_):null;w&&(w.observe(t),w.observe(e)),window.addEventListener(`resize`,_,{passive:!0}),t.querySelectorAll(`img`).forEach(e=>{e.complete||e.addEventListener(`load`,_,{once:!0})});let T=()=>{c.matches?x():(_(),b())};return c.addEventListener(`change`,T),_(),b(),()=>{x(),w&&w.disconnect(),window.removeEventListener(`resize`,_),a&&(e.removeEventListener(`pointerenter`,S),e.removeEventListener(`pointerleave`,C)),c.removeEventListener(`change`,T)}}function n(n,r){if(!n)return;let i=[],a=n.querySelector(`.hero-portrait-img`),o=window.matchMedia(`(hover: none) and (pointer: coarse)`).matches,s=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;if(a&&!o&&!s){let e=e=>{let t=(e.clientX/window.innerWidth-.5)*10,n=(e.clientY/window.innerHeight-.5)*10;a.style.transform=`scale(1.06) translate3d(${t.toFixed(2)}px, ${n.toFixed(2)}px, 0)`},t=()=>{a.style.transform=``};n.addEventListener(`mousemove`,e,{passive:!0}),n.addEventListener(`mouseleave`,t,{passive:!0}),i.push(()=>{n.removeEventListener(`mousemove`,e),n.removeEventListener(`mouseleave`,t)})}n.querySelectorAll(`[data-marquee-slider]`).forEach(e=>{i.push(t(e))}),r.registerSection(e,n,()=>{i.forEach(e=>e())})}return{meta:e,mount:n}})(),d=(()=>{let e={id:`philosophy`,anchor:`philosophy`,layerId:`layer-03-content`,title:`Design Philosophy & Principles`,label:`02 / DESIGN PHILOSOPHY`};function t(t,n){t&&n.registerSection(e,t)}return{meta:e,mount:t}})(),f=(()=>{let e={id:`projects`,anchor:`work`,layerId:`layer-03-content`,title:`Featured Case Studies`,label:`03 / SIGNATURE CASE STUDIES`};function t(e){return Math.max(0,Math.min(1,e))}function n(n,r){if(!n)return;let i=n.querySelector(`[data-projects-sticky-parent]`),a=n.querySelector(`[data-projects-sticky]`),o=n.querySelector(`[data-projects-viewport]`),s=n.querySelector(`[data-projects-track]`),c=n.querySelector(`#projects-cards-list`),l=n.querySelector(`[data-projects-dots]`),u=n.querySelector(`[data-projects-counter]`),d=n.querySelector(`[data-projects-progress]`),f=n.querySelector(`[data-projects-prev]`),p=n.querySelector(`[data-projects-next]`),m=n.querySelector(`[data-projects-to-about]`),h=window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`):null,g=window.matchMedia?window.matchMedia(`(max-height: 560px)`):null,_=0,v=0,y=[],b=-1,x=0,S=null;function C(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function w(){return!!(h&&h.matches||g&&g.matches)}function T(e){return e===`crypto-ticker`?`
        <div class="mockup-controls-row">
          <button type="button" class="pill-badge mockup-switch-btn active" data-crypto-tf="1H">1H</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-crypto-tf="1D">1D</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-crypto-tf="1W">1W</button>
        </div>
      `:e===`ring-biometrics`?`
        <div class="mockup-controls-row">
          <button type="button" class="pill-badge mockup-switch-btn active" data-ring-metric="sleep">Sleep</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="recovery">Recovery</button>
          <button type="button" class="pill-badge mockup-switch-btn" data-ring-metric="readiness">Readiness</button>
        </div>
      `:``}function E(e){return e===`crypto-ticker`?`
        <div class="mockup-hud-pill mono hud-bottom-left">
          <span class="hud-label">BTC/USD:</span>
          <span id="crypto-live-price" class="hud-value">$68,420.50</span>
          <span id="crypto-live-change" class="hud-delta">+1.45%</span>
        </div>
      `:e===`ring-biometrics`?`
        <div class="mockup-hud-pill mono hud-bottom-right">
          <div class="hud-sublabel">CIRCADIAN READINESS:</div>
          <div class="hud-score-row">
            <span id="ring-score-val" class="hud-score-big">92</span>
            <span class="hud-score-denom">/ 100</span>
          </div>
          <div id="ring-score-desc" class="hud-score-desc">Optimal Sleep Quality: 8h 12m</div>
        </div>
      `:``}function D(){return c?Array.from(c.querySelectorAll(`.project-editorial-card`)):[]}function O(){if(!l)return;let e=D();l.innerHTML=e.map((e,t)=>{let n=e.querySelector(`.project-title-editorial`)?.textContent?.trim()||`Case Study ${t+1}`,r=String(t+1).padStart(2,`0`),i=t===x;return`<button type="button" class="projects-step-dot mono ${i?`is-active`:``}" data-project-step="${t}" role="tab" aria-selected="${i?`true`:`false`}" aria-label="Jump to Case Study ${r}: ${C(n)}">${r}</button>`}).join(``)}function k(){if(!i||!a||!o||!s)return;let e=o.clientWidth;if(e>0&&a.style.setProperty(`--projects-viewport-w`,`${e}px`),w()){_=0,v=0,y=[],i.style.height=`auto`,s.style.transform=``,d&&(d.style.transform=`scaleX(0)`);return}let t=s.scrollWidth,n=a.offsetHeight;if(_=Math.max(0,t-e),_<=1)v=0,i.style.height=`auto`,s.style.transform=`translate3d(0, 0, 0)`;else{let e=window.innerWidth<1024?1.15:.92;v=Math.max(1,Math.round(_*e)),i.style.height=`${n+v}px`}let r=D(),c=parseFloat(getComputedStyle(s).paddingLeft)||0;y=r.map((e,t)=>t===0||_<=0?0:Math.min(_,Math.max(0,e.offsetLeft-c))),j(!0)}function A(e,t){let n=D();if(n.length===0)return;let r=Math.max(0,Math.min(n.length-1,e));if(x=r,n.forEach((e,t)=>{e.classList.toggle(`is-active`,t===r)}),l&&l.querySelectorAll(`[data-project-step]`).forEach(e=>{let t=Number(e.getAttribute(`data-project-step`))===r;e.classList.toggle(`is-active`,t),e.setAttribute(`aria-selected`,t?`true`:`false`)}),u){let e=String(r+1).padStart(2,`0`),t=String(n.length).padStart(2,`0`),i=n[r]?.querySelector(`.project-title-editorial`)?.textContent?.trim()||`SELECTED WORKS`;u.textContent=`${e} / ${t} • ${i.toUpperCase()}`}if(f&&(f.disabled=r===0&&t<.02),p){let e=r===n.length-1&&t>.96;p.setAttribute(`aria-label`,e?`Continue to 04 / About Me`:`Next case study`)}}function j(e=!1){if(!i||!a||!s||!o||w()||v<=0)return;let n=t(((parseFloat(getComputedStyle(a).top)||0)-i.getBoundingClientRect().top)/v);if(!e&&Math.abs(n-b)<2e-4)return;b=n;let r=n*_;s.style.transform=`translate3d(${(-r).toFixed(2)}px, 0, 0)`,d&&(d.style.transform=`scaleX(${n.toFixed(4)})`);let c=r+o.clientWidth*.35,l=0;for(let e=0;e<y.length;e++)y[e]<=c&&(l=e);A(l,n)}function M(){j(!1),S===null&&(S=requestAnimationFrame(()=>{S=null}))}function N(){let e=document.getElementById(`about`);e&&(r.audio?.click(),e.scrollIntoView({behavior:`smooth`,block:`start`}))}function P(e,n=`smooth`){let r=D();if(r.length===0)return;let o=Math.max(0,Math.min(r.length-1,e));if(w()||v<=0||_<=0){r[o].scrollIntoView({behavior:n,block:`center`});return}let s=parseFloat(getComputedStyle(a).top)||0,c=i.getBoundingClientRect().top+window.scrollY,l=t((y[o]||0)/_),u=Math.max(0,c-s+l*v);window.scrollTo({top:u,behavior:n})}function F(){if(!c||!r.caseStudies)return;let e=r.caseStudies.getAll();c.innerHTML=e.map((e,t)=>{let n=e.card||{},i=t%2==1?`reverse-grid`:``,a=t===0?`is-active`:``,o=r.caseStudies.resolveAssetUrl(n.image||e.hero?.frames?.[0]?.image||``),s=(n.stack||[]).map(e=>`<span class="stack-tag-badge">${C(e)}</span>`).join(``);return`
        <article class="project-editorial-card surface-card ${i} ${a}" data-cursor="${C(e.title.toUpperCase())}" data-case-id="${C(e.id)}">
          <div class="project-visual-col">
            <div class="mockup-browser-frame">
              <div class="mockup-browser-header">
                <div class="mockup-window-dots" aria-hidden="true">
                  <span class="mockup-dot red"></span>
                  <span class="mockup-dot yellow"></span>
                  <span class="mockup-dot green"></span>
                </div>
                <div class="mockup-url-bar mono">${C(n.urlBar||`${e.id}.app`)}</div>
                ${T(n.hudType)}
              </div>
              <div class="mockup-browser-body">
                ${o?`<img src="${C(o)}" alt="${C(n.imageAlt||e.title)}" class="mockup-project-img" loading="eager" decoding="async" width="870" height="480" />`:``}
                ${E(n.hudType)}
              </div>
            </div>
          </div>

          <div class="project-info-col">
            <div class="project-meta-pill-strip">
              <span class="pill-badge">${C(e.category)}</span>
              <span class="project-year-pill mono">${C(e.year)}</span>
            </div>
            <h3 class="project-title-editorial display-font">${C(e.title)}</h3>
            <p class="project-summary-copy">${C(n.summary||e.subtitle)}</p>
            <div class="project-details-grid">
              <div class="detail-cell">
                <div class="detail-unit-title mono">My Role</div>
                <div class="detail-unit-val">${C(n.roleLabel||e.role)}</div>
              </div>
              <div class="detail-cell">
                <div class="detail-unit-title mono">${C(n.impactLabel||`Impact`)}</div>
                <div class="detail-unit-val">${C(n.impactValue||`Case Study`)}</div>
              </div>
            </div>
            <div class="project-stack-tags">${s}</div>
            <button type="button" class="btn-open-case-study" data-case-trigger="${C(e.id)}" aria-label="Open ${C(e.title)} Case Study">
              <span>View Case Study</span>
              <svg class="btn-dot-arrow" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="3" cy="12" r="1.4"/><circle cx="7" cy="12" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="15" cy="8" r="1.4"/><circle cx="17" cy="10" r="1.4"/><circle cx="17" cy="14" r="1.4"/><circle cx="15" cy="16" r="1.4"/>
              </svg>
            </button>
          </div>
        </article>
      `}).join(``),I(),O(),k(),r.cursor?.rebind()}function I(){let e=n.querySelectorAll(`[data-crypto-tf]`),t=n.querySelector(`#crypto-live-price`),i=n.querySelector(`#crypto-live-change`),a={"1H":{price:`$68,420.50`,change:`+1.45%`},"1D":{price:`$69,850.12`,change:`+3.82%`},"1W":{price:`$72,110.80`,change:`+8.65%`}};e.forEach(n=>{n.addEventListener(`click`,o=>{o.preventDefault(),o.stopPropagation(),e.forEach(e=>e.classList.remove(`active`)),n.classList.add(`active`);let s=n.getAttribute(`data-crypto-tf`);t&&i&&a[s]&&(t.textContent=a[s].price,i.textContent=a[s].change),r.audio?.click()})});let o=n.querySelectorAll(`[data-ring-metric]`),s=n.querySelector(`#ring-score-val`),c=n.querySelector(`#ring-score-desc`),l={sleep:{val:`92`,text:`Optimal Sleep Quality: 8h 12m`},recovery:{val:`88`,text:`Metabolic Recovery: Ready for Peak Activity`},readiness:{val:`95`,text:`High Circadian Alignment Score`}};o.forEach(e=>{e.addEventListener(`click`,t=>{t.preventDefault(),t.stopPropagation(),o.forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`);let n=e.getAttribute(`data-ring-metric`);s&&c&&l[n]&&(s.textContent=l[n].val,c.textContent=l[n].text),r.audio?.click()})}),n.querySelectorAll(`[data-case-trigger]`).forEach(e=>{e.addEventListener(`click`,t=>{t.preventDefault(),t.stopPropagation();let n=e.getAttribute(`data-case-trigger`);r.events.emit(`case-study:open`,{id:n,returnFocusEl:e})})}),n.querySelectorAll(`.project-editorial-card[data-case-id]`).forEach(e=>{e.addEventListener(`click`,t=>{if(t.target.closest(`button, a, .mockup-controls-row`))return;let n=e.getAttribute(`data-case-id`),i=e.querySelector(`[data-case-trigger]`)||e;r.events.emit(`case-study:open`,{id:n,returnFocusEl:i})})})}let L=e=>{let t=e.target.closest(`[data-project-step]`);if(!t)return;let n=Number(t.getAttribute(`data-project-step`));Number.isNaN(n)||(r.audio?.click(),P(n))};l?.addEventListener(`click`,L);let R=()=>{r.audio?.click(),P(Math.max(0,x-1))},ee=()=>{let e=D();x>=e.length-1&&b>.92?N():(r.audio?.click(),P(Math.min(e.length-1,x+1)))};f?.addEventListener(`click`,R),p?.addEventListener(`click`,ee);let te=e=>{e.preventDefault(),N()};m?.addEventListener(`click`,te);let ne=e=>{if(!o||w()||_<=0)return;o.scrollLeft=0;let n=e.target.closest(`.project-editorial-card`);if(n){let e=D().indexOf(n);if(e!==-1){let r=t(b)*_,i=n.offsetLeft,a=i+n.offsetWidth;(i<r||a>r+o.clientWidth)&&P(e,`auto`)}}};o?.addEventListener(`focusin`,ne),n.querySelectorAll(`[data-studio-open]`).forEach(e=>{e.addEventListener(`click`,t=>{t.preventDefault();let n=e.getAttribute(`data-studio-open`)||`library`;r.audio?.click(),r.events.emit(`case-study:studio`,{tab:n,returnFocusEl:e})})}),r.caseStudies?.isCustomized()?F():(I(),O());let z=r.events.on(`case-studies:change`,()=>{F()}),B=()=>k();window.addEventListener(`scroll`,M,{passive:!0}),window.addEventListener(`resize`,B,{passive:!0}),window.addEventListener(`load`,B),document.fonts&&document.fonts.ready&&document.fonts.ready.then(B).catch(()=>{}),h&&h.addEventListener&&h.addEventListener(`change`,B),g&&g.addEventListener&&g.addEventListener(`change`,B);let V=null;`ResizeObserver`in window&&o&&s&&(V=new ResizeObserver(()=>k()),V.observe(o),V.observe(s)),k(),r.registerSection(e,n,()=>{window.removeEventListener(`scroll`,M),window.removeEventListener(`resize`,B),window.removeEventListener(`load`,B),l?.removeEventListener(`click`,L),f?.removeEventListener(`click`,R),p?.removeEventListener(`click`,ee),m?.removeEventListener(`click`,te),o?.removeEventListener(`focusin`,ne),h&&h.removeEventListener&&h.removeEventListener(`change`,B),g&&g.removeEventListener&&g.removeEventListener(`change`,B),V&&V.disconnect(),typeof z==`function`&&z(),S!==null&&cancelAnimationFrame(S)})}return{meta:e,mount:n}})(),p=(()=>{let e={id:`about`,anchor:`about`,layerId:`layer-03-content`,title:`About Abey Paul`,label:`04 / ABOUT THE DESIGNER`};function t(t,n){t&&n.registerSection(e,t)}return{meta:e,mount:t}})(),m=(()=>{let e={id:`life-beyond`,anchor:`life-beyond`,layerId:`layer-03-content`,title:`Life Beyond Figma, Pixels, and Prototypes`,label:`04B / BEYOND THE SCREENS`};function t(t,n){if(!t)return;let r=[],i=t.querySelector(`#life-collage-trigger`),a=t.querySelector(`#life-collage-img`),o=t.querySelector(`#life-lightbox`),s=t.querySelector(`#life-lb-img`),c=t.querySelector(`#life-lb-close`);function l(){o&&s&&a&&(s.src=a.currentSrc||a.src,s.alt=a.alt||``,o.classList.add(`open`),o.setAttribute(`aria-hidden`,`false`),document.body.style.overflow=`hidden`,n.audio?.click(),c?.focus())}function u(){o&&o.classList.contains(`open`)&&(o.classList.remove(`open`),o.setAttribute(`aria-hidden`,`true`),document.body.style.overflow=``,n.audio?.click(),i?.focus())}i&&(i.addEventListener(`click`,l),r.push(()=>i.removeEventListener(`click`,l))),t.querySelectorAll(`[data-life-close]`).forEach(e=>{e.addEventListener(`click`,u),r.push(()=>e.removeEventListener(`click`,u))}),c&&(c.addEventListener(`click`,u),r.push(()=>c.removeEventListener(`click`,u)));let d=e=>{e.key===`Escape`&&o?.classList.contains(`open`)&&u()};document.addEventListener(`keydown`,d),r.push(()=>document.removeEventListener(`keydown`,d)),n.registerSection(e,t,()=>r.forEach(e=>e()))}return{meta:e,mount:t}})(),h=(()=>{let e={id:`process`,anchor:`process`,layerId:`layer-03-content`,title:`Design Process & Methodology`,label:`05 / DESIGN PROCESS`},t=[90,0,-90,-180],n=[[0,.08],[.3,.4],[.62,.72],[.92,1]],r=[.02,.35,.67,.96];function i(e){return Math.max(0,Math.min(1,e))}function a(e){return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function o(e){let r=t[0],i=0,o=[0,0,0,0],s=[14,14,14,14];if(e<=n[0][1])return r=t[0],i=0,o[0]=1,s[0]=0,{angle:r,activeIndex:i,opacities:o,offsetsY:s};if(e>=n[3][0])return r=t[3],i=3,o[3]=1,s[3]=0,{angle:r,activeIndex:i,opacities:o,offsetsY:s};for(let c=0;c<3;c++){let[,l]=n[c],[u,d]=n[c+1];if(e>l&&e<u){let n=(e-l)/(u-l),d=a(n);if(r=t[c]+(t[c+1]-t[c])*d,i=n<.5?c:c+1,n<=.44){let e=a(n/.44);o[c]=1-e,s[c]=-12*e}else if(n>=.56){let e=a((n-.56)/.44);o[c+1]=e,s[c+1]=14*(1-e)}return{angle:r,activeIndex:i,opacities:o,offsetsY:s}}if(e>=u&&e<=d)return r=t[c+1],i=c+1,o[c+1]=1,s[c+1]=0,{angle:r,activeIndex:i,opacities:o,offsetsY:s}}return{angle:r,activeIndex:i,opacities:o,offsetsY:s}}function s(t,n){if(!t)return;getComputedStyle(document.body).overflowY===`auto`&&(document.body.style.overflowX=`clip`);let a=t.querySelector(`[data-process-track]`),s=t.querySelector(`[data-process-sticky]`),c=t.querySelector(`[data-process-wheel]`),l=Array.from(t.querySelectorAll(`[data-process-node]`)),u=Array.from(t.querySelectorAll(`[data-process-card]`)),d=Array.from(t.querySelectorAll(`[data-process-step-btn]`)),f=window.matchMedia?window.matchMedia(`(prefers-reduced-motion: reduce)`):null;if(!a||!s||!c||u.length!==4){n.registerSection(e,t);return}let p=null,m=-1,h=-1;function g(e){if(f&&f.matches){c.style.transform=``,u.forEach(e=>{e.style.opacity=``,e.style.transform=``,e.setAttribute(`aria-hidden`,`false`)});return}let{angle:t,activeIndex:n,opacities:r,offsetsY:i}=o(e);c.style.transform=`rotate(${t.toFixed(3)}deg)`,u.forEach((e,t)=>{let a=r[t],o=i[t];e.style.opacity=a.toFixed(4),e.style.transform=`translate3d(0, ${o.toFixed(2)}px, 0)`,e.classList.toggle(`is-active`,t===n&&a>.05),e.setAttribute(`aria-hidden`,t===n?`false`:`true`)}),n!==m&&(m=n,l.forEach((e,t)=>{e.classList.toggle(`is-active`,t===n)}),d.forEach(e=>{let t=Number(e.getAttribute(`data-process-step-btn`))===n;e.classList.toggle(`is-active`,t),e.getAttribute(`role`)===`tab`&&e.setAttribute(`aria-selected`,t?`true`:`false`),t?e.setAttribute(`aria-current`,`step`):e.removeAttribute(`aria-current`)}))}function _(e=!1){let t=s.offsetHeight,n=Math.max(1,a.offsetHeight-t),r=i(((parseFloat(getComputedStyle(s).top)||0)-a.getBoundingClientRect().top)/n);!e&&Math.abs(r-h)<1e-4||(h=r,g(r))}function v(){_(!1),p===null&&(p=requestAnimationFrame(()=>{p=null}))}function y(e){let t=Math.max(0,Math.min(3,e)),i=f&&f.matches;if(n.audio?.click(),i){let e=u[t];e&&e.scrollIntoView({behavior:`smooth`,block:`center`});return}let o=s.offsetHeight,c=Math.max(1,a.offsetHeight-o),l=parseFloat(getComputedStyle(s).top)||0,d=a.getBoundingClientRect().top+window.scrollY,p=Math.max(0,d-l+r[t]*c);window.scrollTo({top:p,behavior:`smooth`})}let b=d.map(e=>{let t=()=>{let t=Number(e.getAttribute(`data-process-step-btn`));Number.isNaN(t)||y(t)};return e.addEventListener(`click`,t),{btn:e,handler:t}}),x=()=>_(!0);window.addEventListener(`scroll`,v,{passive:!0}),window.addEventListener(`resize`,x,{passive:!0}),window.addEventListener(`load`,x),document.fonts&&document.fonts.ready&&document.fonts.ready.then(x).catch(()=>{}),f&&f.addEventListener&&f.addEventListener(`change`,x),_(!0),n.registerSection(e,t,()=>{window.removeEventListener(`scroll`,v),window.removeEventListener(`resize`,x),window.removeEventListener(`load`,x),f&&f.removeEventListener&&f.removeEventListener(`change`,x),p!==null&&cancelAnimationFrame(p),b.forEach(({btn:e,handler:t})=>e.removeEventListener(`click`,t))})}return{meta:e,mount:s}})(),g=(()=>{let e={id:`skills`,anchor:`skills`,layerId:`layer-03-content`,title:`Technical Skills & Toolchains`,label:`06 / SKILLS & TOOLCHAINS`};function t(t,n){t&&n.registerSection(e,t)}return{meta:e,mount:t}})(),_=(()=>{let e={id:`experience`,anchor:`experience`,layerId:`layer-03-content`,title:`Professional Experience Timeline`,label:`07 / PROFESSIONAL EXPERIENCE`};function t(t,n){t&&n.registerSection(e,t)}return{meta:e,mount:t}})(),v=(()=>{let e={id:`education`,anchor:`education`,layerId:`layer-03-content`,title:`Education & Certifications`,label:`08 / EDUCATION & CERTIFICATIONS`};function t(t,n){t&&n.registerSection(e,t)}return{meta:e,mount:t}})(),y=(()=>{let e={id:`case-study-modal`,anchor:`case-study-modal`,layerId:`layer-04-overlays`,title:`Interactive Case Study Reader`,label:`OVERLAY / CASE STUDY MODAL`};function t(t,n){if(!t)return;let r=t.querySelector(`#cs-shell`),i=t.querySelector(`#cs-reader-scroll`),a=t.querySelector(`#modal-content-area`),o=t.querySelector(`#cs-studio-drawer`),s=t.querySelector(`#cs-lightbox`),c=t.querySelector(`#cs-lightbox-img`),l=t.querySelector(`#cs-lightbox-caption`),u=t.querySelector(`#cs-lightbox-close`);if(!a||!i)return;let d=null,f=!1,p=null,m=null,h=new Map;function g(e){return String(e??``).replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function _(e){return n.caseStudies?.resolveAssetUrl(e)||e||``}let v=typeof n.createStudio==`function`?n.createStudio(n,{onMutate(e){e===d&&w(d,{preserveScroll:!0})},onSwitchStudy(e){e&&D(e,{studioTab:null,keepStudio:!0})},onClose(){y(!1)}}):null;function y(e,t=null){f=!!e,r?.classList.toggle(`has-studio`,f),o?.setAttribute(`aria-hidden`,f?`false`:`true`),f&&v&&d&&(t&&v.setTab(t),v.render(o,d,t));let n=a.querySelector(`[data-cs-toggle-studio]`);n&&n.classList.toggle(`is-active`,f)}function b(e){let t=e.hero||{},n=Array.isArray(t.frames)&&t.frames.length?t.frames:[{image:e.card?.image||``,caption:e.title,deviceLabel:`Preview`}],r=t.layout||`browser-frame`;if(r===`triple-mockup`)return`
        <div class="cs-hero-triple">
          ${(n.length>=3?n.slice(0,3):[n[0],n[1]||n[0],n[2]||n[0]]).map(t=>`
            <div class="cs-phone-mockup" data-zoom-src="${g(_(t.image))}" data-zoom-cap="${g(t.caption||e.title)}">
              <img src="${g(_(t.image))}" alt="${g(t.caption||e.title)}" />
            </div>
          `).join(``)}
        </div>
      `;if(r===`single-frame`){let t=n[0];return`
        <div class="cs-hero-single" data-zoom-src="${g(_(t.image))}" data-zoom-cap="${g(t.caption||e.title)}">
          <img src="${g(_(t.image))}" alt="${g(t.caption||e.title)}" />
        </div>
      `}if(r===`editorial-banner`){let t=n[0];return`
        <div class="cs-hero-banner" data-zoom-src="${g(_(t.image))}" data-zoom-cap="${g(t.caption||e.title)}">
          <img src="${g(_(t.image))}" alt="${g(t.caption||e.title)}" />
        </div>
      `}let i=n[0];return`
      <div class="cs-hero-browser">
        <div class="cs-browser-bar">
          <div class="cs-browser-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="cs-browser-url">${g(t.urlBar||e.card?.urlBar||`${e.id}.app`)}</div>
        </div>
        <img src="${g(_(i.image))}" alt="${g(i.caption||e.title)}" data-zoom-src="${g(_(i.image))}" data-zoom-cap="${g(i.caption||e.title)}" />
      </div>
    `}function x(e){if(!e||!e.type)return``;switch(e.type){case`paragraph`:return`<p class="cs-paragraph">${g(e.text)}</p>`;case`subheading`:return`
          <div class="cs-subheading-block">
            ${e.title?`<h3 class="cs-lead-title">${g(e.title)}</h3>`:``}
            ${e.text?`<p class="cs-paragraph">${g(e.text)}</p>`:``}
          </div>
        `;case`metadata-grid`:return`
          <div class="cs-metadata-grid">
            ${(e.items||[]).map(e=>`
              <div class="cs-meta-col">
                <div class="cs-meta-key">${g(e.label)}</div>
                <div>
                  ${(e.values||[]).map(e=>`<div class="cs-meta-val">${g(e)}</div>`).join(``)}
                </div>
              </div>
            `).join(``)}
          </div>
        `;case`callout`:return`
          <div class="cs-callout-box">
            ${e.eyebrow?`<div class="cs-callout-eyebrow">${g(e.eyebrow)}</div>`:``}
            ${e.title?`<h3 class="cs-callout-title">${g(e.title)}</h3>`:``}
            ${e.text?`<p class="cs-callout-text">${g(e.text)}</p>`:``}
          </div>
        `;case`step-cards-grid`:return`
          <div class="cs-step-grid" style="--cols:${Number(e.columns)===2?2:3}">
            ${(e.cards||[]).map(e=>`
              <div class="cs-step-item">
                ${e.label?`<div class="cs-step-label">${g(e.label)}</div>`:``}
                <div class="cs-step-card">
                  ${e.title?`<div class="cs-step-card-title">${g(e.title)}</div>`:``}
                  ${e.body?`<p class="cs-step-card-body">${g(e.body)}</p>`:``}
                </div>
              </div>
            `).join(``)}
          </div>
        `;case`media-grid`:return`
          <div class="cs-media-grid" style="--cols:${Math.min(3,Math.max(1,Number(e.columns)||3))}">
            ${(e.items||[]).map(e=>`
              <figure class="cs-media-card">
                <div class="cs-media-thumb" data-zoom-src="${g(_(e.image))}" data-zoom-cap="${g(e.caption||e.title)}">
                  <img src="${g(_(e.image))}" alt="${g(e.title||e.caption||`Case study visual`)}" />
                </div>
                ${e.title?`<div class="cs-media-title">${g(e.title)}</div>`:``}
                ${e.caption?`<figcaption class="cs-media-caption">${g(e.caption)}</figcaption>`:``}
              </figure>
            `).join(``)}
          </div>
        `;case`carousel`:{let t=Array.isArray(e.slides)?e.slides:[];if(t.length===0)return``;let n=e.id||`car-${Math.random().toString(36).slice(2,7)}`,r=Math.min(t.length-1,h.get(n)||0);return`
          <div class="cs-carousel" data-carousel-id="${g(n)}" data-slide-count="${t.length}">
            <div class="cs-carousel-viewport">
              <div class="cs-carousel-track" style="transform:translateX(-${r*100}%)">
                ${t.map(e=>`
                    <div class="cs-carousel-slide">
                      <div class="cs-slide-frame ${e.frame===`phone`?`is-phone`:e.frame===`none`?`is-none`:`is-browser`}" data-zoom-src="${g(_(e.image))}" data-zoom-cap="${g(e.caption||e.title)}">
                        <img src="${g(_(e.image))}" alt="${g(e.title||e.caption||`Carousel slide`)}" />
                      </div>
                      <div class="cs-slide-meta">
                        ${e.title?`<div class="cs-slide-title">${g(e.title)}</div>`:``}
                        ${e.caption?`<p class="cs-slide-caption">${g(e.caption)}</p>`:``}
                      </div>
                    </div>
                  `).join(``)}
              </div>
            </div>
            ${t.length>1?`
              <div class="cs-carousel-controls">
                <div class="cs-carousel-arrows">
                  <button type="button" class="cs-carousel-arrow" data-car-prev="${g(n)}" aria-label="Previous slide">&#8592;</button>
                  <button type="button" class="cs-carousel-arrow" data-car-next="${g(n)}" aria-label="Next slide">&#8594;</button>
                </div>
                <div class="cs-carousel-dots" role="tablist" aria-label="Carousel slides">
                  ${t.map((e,t)=>`
                    <button type="button" class="cs-carousel-dot ${t===r?`is-active`:``}" data-car-dot="${g(n)}" data-slide-idx="${t}" aria-label="Slide ${t+1}"></button>
                  `).join(``)}
                </div>
              </div>
            `:``}
          </div>
        `}case`image-showcase`:return`
          <figure class="cs-image-showcase">
            <div class="cs-image-wrap" data-zoom-src="${g(_(e.image))}" data-zoom-cap="${g(e.caption)}">
              <img src="${g(_(e.image))}" alt="${g(e.caption||`Showcase visual`)}" />
            </div>
            ${e.caption?`<figcaption class="cs-image-caption">${g(e.caption)}</figcaption>`:``}
          </figure>
        `;case`bullet-list`:{let t=e.style===`numbered`?`ol`:`ul`;return`
          <div class="cs-list-wrap">
            ${e.title?`<div class="cs-list-title">${g(e.title)}</div>`:``}
            <${t} class="cs-editorial-list ${e.style===`numbered`?`is-numbered`:``}">
              ${(e.items||[]).map(e=>`<li>${g(e)}</li>`).join(``)}
            </${t}>
          </div>
        `}case`metrics-row`:return`
          <div class="cs-metrics-grid">
            ${(e.metrics||[]).map(e=>`
              <div class="cs-metric-card">
                <div class="cs-metric-val">${g(e.value)}</div>
                <div class="cs-metric-label">${g(e.label)}</div>
                ${e.context?`<p class="cs-metric-ctx">${g(e.context)}</p>`:``}
              </div>
            `).join(``)}
          </div>
        `;case`quote`:return`
          <blockquote class="cs-quote-card">
            <p class="cs-quote-text">&ldquo;${g(e.quote)}&rdquo;</p>
            ${e.attribution?`<footer class="cs-quote-attr">&mdash; ${g(e.attribution)}</footer>`:``}
          </blockquote>
        `;case`split-two-col`:return`
          <div class="cs-split-grid">
            <div class="cs-split-col">
              ${e.left?.title?`<h3 class="cs-split-title">${g(e.left.title)}</h3>`:``}
              ${e.left?.text?`<p class="cs-split-text">${g(e.left.text)}</p>`:``}
            </div>
            <div class="cs-split-col">
              ${e.right?.title?`<h3 class="cs-split-title">${g(e.right.title)}</h3>`:``}
              ${e.right?.text?`<p class="cs-split-text">${g(e.right.text)}</p>`:``}
            </div>
          </div>
        `;default:return``}}function S(){m&&=(m(),null);let e=Array.from(a.querySelectorAll(`[data-cs-section-id]`)),t=Array.from(a.querySelectorAll(`[data-toc-target]`));if(e.length===0||t.length===0)return;function n(e){t.forEach(t=>{let n=t.getAttribute(`data-toc-target`)===e;t.classList.toggle(`is-active`,n),t.setAttribute(`aria-current`,n?`true`:`false`)})}let r=new IntersectionObserver(e=>{let t=e.filter(e=>e.isIntersecting).sort((e,t)=>e.boundingClientRect.top-t.boundingClientRect.top);t.length>0&&n(t[0].target.getAttribute(`data-cs-section-id`))},{root:i,rootMargin:`-18% 0px -65% 0px`,threshold:.01});e.forEach(e=>r.observe(e)),n(e[0].getAttribute(`data-cs-section-id`)),m=()=>r.disconnect()}function C(e,t){let n=a.querySelector(`[data-carousel-id="${CSS.escape(e)}"]`);if(!n)return;let r=Number(n.getAttribute(`data-slide-count`))||1,i=(t%r+r)%r;h.set(e,i);let o=n.querySelector(`.cs-carousel-track`);o&&(o.style.transform=`translateX(-${i*100}%)`),n.querySelectorAll(`[data-car-dot]`).forEach(e=>{e.classList.toggle(`is-active`,Number(e.getAttribute(`data-slide-idx`))===i)})}function w(e,{preserveScroll:t=!1,targetSection:r=null}={}){let o=n.caseStudies?.getById(e)||n.caseStudies?.getAll()[0];if(!o)return;d=o.id;let s=t?i.scrollTop:0,c=n.caseStudies?.getNext(o.id),l=o.sections||[],u=_(o.hero?.backdropImage||o.card?.image),p=document.documentElement.getAttribute(`data-theme`)||`dark`,m=p===`light`?`dark`:`light`,h=o.hero?.ctaUrl||`#`,v=h.startsWith(`#`),y=l.map((e,t)=>`
      <button type="button" class="cs-toc-link ${t===0?`is-active`:``}" data-toc-target="${g(e.id)}">
        <span>${g(e.navLabel||e.eyebrow||`Section ${t+1}`)}</span>
      </button>
    `).join(``),C=l.map((e,t)=>`
      <button type="button" class="cs-mobile-pill ${t===0?`is-active`:``}" data-toc-target="${g(e.id)}">
        ${g(e.navLabel||e.eyebrow||`Section ${t+1}`)}
      </button>
    `).join(``),w=l.map(e=>{let t=e.variant===`callout-band`?`cs-section--callout-band`:``,n=(e.blocks||[]).map(x).join(``);return`
        <section class="cs-section ${t}" id="cs-sec-${g(e.id)}" data-cs-section-id="${g(e.id)}">
          <header class="cs-section-head">
            ${e.eyebrow?`<div class="cs-eyebrow">${g(e.eyebrow)}</div>`:``}
            ${e.heading?`<h2 class="cs-section-heading">${g(e.heading)}</h2>`:``}
          </header>
          <div class="cs-section-blocks">${n}</div>
        </section>
      `}).join(``);if(a.innerHTML=`
      <div class="cs-hero">
        <div class="cs-topbar">
          <div class="cs-topbar-left">
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Back to Selected Work">
              <span>&larr;</span>
              <span>Back to Work</span>
            </button>
            <span class="cs-topbar-brand">${g(o.title)}</span>
          </div>
          <div class="cs-topbar-right">
            <button type="button" class="cs-topbar-btn" data-cs-theme-swap="${m}" title="Switch Light / Dark Editorial Paper Mode">
              <span>${p===`light`?`Dark Mode`:`Paper Light`}</span>
            </button>
            <button type="button" class="cs-topbar-btn ${f?`is-active`:``}" data-cs-toggle-studio>
              <span>Customize</span>
            </button>
            <button type="button" class="cs-topbar-btn" data-cs-close aria-label="Close Case Study">
              <span>ESC &times;</span>
            </button>
          </div>
        </div>

        <div class="cs-hero-backdrop" aria-hidden="true">
          ${u?`<img src="${g(u)}" alt="" />`:``}
        </div>
        <div class="cs-hero-scrim" aria-hidden="true"></div>

        <div class="cs-hero-stage">${b(o)}</div>
      </div>

      <div class="cs-mobile-sticky-bar">
        <div class="cs-mobile-bar-top">
          <button type="button" class="cs-mobile-back" data-cs-close>&larr; Back</button>
          <div class="cs-mobile-title">${g(o.title)}</div>
          <button type="button" class="cs-mobile-back" data-cs-toggle-studio>Edit</button>
        </div>
        <div class="cs-mobile-pills" role="navigation" aria-label="Case Study Chapters">
          ${C}
        </div>
      </div>

      <div class="cs-body-shell">
        <aside class="cs-sidebar" aria-label="Case Study Navigation">
          <button type="button" class="cs-back-link" data-cs-close>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
              <path d="M13 7H1M1 7L6.5 1.5M1 7L6.5 12.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>BACK</span>
          </button>

          <div class="cs-sidebar-header">
            <h1 class="cs-sidebar-title">${g(o.title)}</h1>
            <div class="cs-sidebar-meta">${g(o.category)} &bull; ${g(o.year)}</div>
          </div>

          <nav class="cs-toc-nav" aria-label="Section Jump Links">
            ${y}
          </nav>

          <div class="cs-sidebar-actions">
            ${o.hero?.ctaLabel?v?`<button type="button" class="cs-sidebar-cta" data-toc-target="${g(h.replace(/^#/,``))}">${g(o.hero.ctaLabel)}</button>`:`<a href="${g(h)}" target="_blank" rel="noopener noreferrer" class="cs-sidebar-cta">${g(o.hero.ctaLabel)} &nearr;</a>`:``}
            <button type="button" class="cs-sidebar-edit-btn" data-cs-toggle-studio>
              <span>Customize Layout &amp; Blocks</span>
            </button>
          </div>
        </aside>

        <article class="cs-content-col">
          ${w}

          ${c&&c.id!==o.id?`
            <div class="cs-next-row">
              <button type="button" class="cs-next-btn" data-cs-next="${g(c.id)}">
                <span>${g(c.title)}: ${g(c.category.split(`•`)[0].trim())}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                  <path d="M1 7H13M13 7L7.5 1.5M13 7L7.5 12.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          `:``}
        </article>
      </div>

      <footer class="cs-reader-footer">
        <div class="cs-reader-footer-inner">
          <div class="cs-footer-statement">Making digital products intuitive, scalable, and memorable.</div>
          <div class="cs-footer-cols">
            <div>
              <div class="cs-footer-col-label">Navigate</div>
              <div class="cs-footer-links">
                <button type="button" class="cs-footer-link" data-cs-close>All Case Studies</button>
                <button type="button" class="cs-footer-link" data-cs-toggle-studio>Customize Case Study</button>
              </div>
            </div>
            <div>
              <div class="cs-footer-col-label">Connect</div>
              <div class="cs-footer-links">
                <a href="mailto:Abeypaul13@gmail.com" class="cs-footer-link">Email Abey Paul</a>
                <a href="https://www.linkedin.com/in/abeypaul" target="_blank" rel="noopener noreferrer" class="cs-footer-link">LinkedIn</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    `,T(o),S(),t)i.scrollTop=s;else if(r){let e=a.querySelector(`[data-cs-section-id="${CSS.escape(r)}"]`);e?e.scrollIntoView({behavior:`auto`,block:`start`}):i.scrollTop=0}else i.scrollTop=0}function T(e){a.querySelectorAll(`[data-cs-close]`).forEach(e=>{e.addEventListener(`click`,()=>O())}),a.querySelectorAll(`[data-cs-toggle-studio]`).forEach(e=>{e.addEventListener(`click`,()=>{n.audio?.click(),y(!f)})}),a.querySelectorAll(`[data-cs-theme-swap]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-cs-theme-swap`);n.theme?.applyTheme(t,!0),n.audio?.click(),w(d,{preserveScroll:!0})})}),a.querySelectorAll(`[data-toc-target]`).forEach(t=>{t.addEventListener(`click`,()=>{let r=t.getAttribute(`data-toc-target`),i=a.querySelector(`[data-cs-section-id="${CSS.escape(r)}"]`);if(i){n.audio?.click(),i.scrollIntoView({behavior:`smooth`,block:`start`});try{history.replaceState(null,``,`#case/${e.id}/${r}`)}catch{}}})}),a.querySelectorAll(`[data-cs-next]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-cs-next`);n.audio?.chime(!0),D(t,{keepStudio:f})})}),a.querySelectorAll(`[data-car-prev]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-car-prev`);n.audio?.click(),C(t,(h.get(t)||0)-1)})}),a.querySelectorAll(`[data-car-next]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-car-next`);n.audio?.click(),C(t,(h.get(t)||0)+1)})}),a.querySelectorAll(`[data-car-dot]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-car-dot`),r=Number(e.getAttribute(`data-slide-idx`))||0;n.audio?.click(),C(t,r)})}),a.querySelectorAll(`[data-zoom-src]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.getAttribute(`data-zoom-src`),n=e.getAttribute(`data-zoom-cap`)||``;t&&s&&c&&(c.src=t,c.alt=n,l&&(l.textContent=n),s.classList.add(`is-open`),s.setAttribute(`aria-hidden`,`false`))})})}function E(){s&&(s.classList.remove(`is-open`),s.setAttribute(`aria-hidden`,`true`),c?.removeAttribute(`src`))}function D(e,r={}){let a=n.caseStudies?.getAll()[0],o=e||a?.id;if(o){p=r.returnFocusEl||p||document.activeElement,w(o,{targetSection:r.targetSection||null}),t.classList.add(`open`),t.setAttribute(`aria-hidden`,`false`),document.body.style.overflow=`hidden`,r.openStudio||r.keepStudio?y(!0,r.studioTab||null):y(!1);try{let e=r.targetSection?`#case/${o}/${r.targetSection}`:`#case/${o}`;window.location.hash!==e&&history.replaceState(null,``,e)}catch{}n.audio?.chime(!0),i.focus(),n.cursor?.rebind()}}function O(){if(t.classList.contains(`open`)){E(),y(!1),t.classList.remove(`open`),t.setAttribute(`aria-hidden`,`true`),document.body.style.overflow=``,m&&=(m(),null);try{window.location.hash.startsWith(`#case/`)&&history.replaceState(null,``,`#work`)}catch{}n.audio?.chime(!1),p&&typeof p.focus==`function`&&p.focus(),p=null}}n.events.on(`case-study:open`,(e={})=>{D(e.id,e)}),n.events.on(`case-study:studio`,(e={})=>{let t=n.caseStudies?.getAll()[0];D(e.id||d||t?.id,{openStudio:!0,studioTab:e.tab||`library`,returnFocusEl:e.returnFocusEl})}),n.events.on(`theme:change`,()=>{t.classList.contains(`open`)&&d&&w(d,{preserveScroll:!0})}),u?.addEventListener(`click`,E),s?.addEventListener(`click`,e=>{e.target===s&&E()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&(s?.classList.contains(`is-open`)?E():t.classList.contains(`open`)&&O())});function k(){let e=window.location.hash||``;if(e.startsWith(`#case/`)){let t=e.slice(6).split(`/`).filter(Boolean);t[0]&&D(t[0],{targetSection:t[1]||null})}}window.addEventListener(`hashchange`,k),setTimeout(k,30),n.registerSection(e,t)}return{meta:e,mount:t}})(),b=(()=>{let e={id:`footer`,anchor:`site-footer`,layerId:`layer-05-footer`,title:`Site Footer & Colophon`,label:`FOOTER / SITE INDEX`};function t(t,n){t&&(t.querySelector(`#back-to-top`)?.addEventListener(`click`,e=>{e.preventDefault(),n.audio?.click(),window.scrollTo({top:0,behavior:`smooth`})}),n.registerSection(e,t))}return{meta:e,mount:t}})(),x=(()=>{let e={id:`footer-critters`,anchor:`footer-critters`,layerId:`layer-05-footer`,title:`Interactive Critters Stage`,label:`FOOTER / INTERACTIVE STAGE`},t=[{shape:`cloud`,colors:[`#f0bc14`,`#ffdc64`],eyes:`dashes`,size:1.08},{shape:`flower`,colors:[`#e26a9d`,`#ffbdd9`],eyes:`short`,size:.86},{shape:`cube`,colors:[`#2e7ed6`,`#b3e0ff`],eyes:`pills`,size:1.22},{shape:`triangle`,colors:[`#fc3b2f`,`#ffa89c`],eyes:`short`,size:1.05},{shape:`bean`,colors:[`#32b763`,`#baf3ca`],eyes:`big`,size:.96},{shape:`puff`,colors:[`#a88cf0`,`#e6dcff`],eyes:`pills`,size:.95}];function n(e){return Math.max(40,Math.min(150,e<640?e/8.8:e/9.4))}function r(e){return 10+e*.16}function i(e,t=e){return{x:0,y:-9999,vx:0,vy:0,a:0,va:0,r:e,wall:t,live:!1,held:!1,onFloor:!1}}function o(e,t,n,r,i){let a=(t+.5+(i()-.5)*.6)/n;e.live=!0,e.held=!1,e.onFloor=!1,e.x=Math.min(r.w-e.wall,Math.max(e.wall,a*r.w)),e.y=r.h+e.r+40+i()*160,e.vx=(i()-.5)*140,e.vy=-60-i()*120,e.a=(i()-.5)*1.2,e.va=(i()-.5)*3}function s(e,t){let n=t.w/(e.length+1);e.forEach((e,r)=>{e.live=!0,e.x=n*(r+1),e.y=t.floor+e.r,e.vx=e.vy=e.a=e.va=0,e.onFloor=!0})}function c(e,t,n,r){let i=[],a=Math.max(0,Math.min(.9,t.bounce));for(let o=0;o<e.length;o++){let s=e[o];if(i[o]=0,s.live){if(s.held&&r){let e=Math.min(t.w-s.wall,Math.max(s.wall,r.x)),i=Math.min(t.h-s.r*.6,Math.max(t.floor+s.r,r.y));s.vx=(e-s.x)*18,s.vy=(i-s.y)*18,s.va+=(-s.vx*25e-5-s.va)*4*n}else s.vy-=t.gravity*n;if(s.x+=s.vx*n,s.y+=s.vy*n,s.a+=s.va*n,s.onFloor=!1,s.y-s.r<t.floor&&(s.y=t.floor+s.r,s.vy<-80&&(i[o]=Math.min(1,-s.vy/1400)),s.vy=-s.vy*a,Math.abs(s.vy)<60&&(s.vy=0),s.onFloor=!0,s.vx*=1-3*n,s.va+=(-s.vx/s.r-s.va)*Math.min(1,3*n)),s.x-s.wall<0&&(s.x=s.wall,s.vx=Math.abs(s.vx)*a),s.x+s.wall>t.w&&(s.x=t.w-s.wall,s.vx=-Math.abs(s.vx)*a),s.va*=1-.6*n,s.onFloor){let e=Math.atan2(Math.sin(s.a),Math.cos(s.a));s.va+=-e*38*n,s.va*=1-4*n}}}for(let t=0;t<e.length;t++)for(let n=t+1;n<e.length;n++){let r=e[t],i=e[n];if(!r.live||!i.live)continue;let o=i.x-r.x,s=i.y-r.y,c=Math.hypot(o,s),l=(r.r+i.r)*.92;if(c<=0||c>=l)continue;let u=o/c,d=s/c,f=(l-c)/2;r.x-=u*f,r.y-=d*f,i.x+=u*f,i.y+=d*f;let p=(i.vx-r.vx)*u+(i.vy-r.vy)*d;if(p<0){let e=-(1+a)*p/2;r.vx-=e*u,r.vy-=e*d,i.vx+=e*u,i.vy+=e*d;let t=(i.vx-r.vx)*-d+(i.vy-r.vy)*u;r.va+=t*.002,i.va-=t*.002}}for(let n of e)n.live&&(n.x-n.wall<0&&(n.x=n.wall),n.x+n.wall>t.w&&(n.x=t.w-n.wall),n.y-n.r<t.floor&&(n.y=t.floor+n.r,n.vy<0&&(n.vy=0)),n.held&&r&&n.y>t.h-n.r*.6&&(n.y=t.h-n.r*.6));return i}function l(e,t,n){for(let r=e.length-1;r>=0;r--){let i=e[r];if(i.live&&Math.hypot(i.x-t,i.y-n)<i.r*.95)return r}return-1}function u(e,t,n){let r=t>1?e/(t-1)*2-1:0;return{x:n*.14*r,y:n*.2*r*r,deg:n*13*r}}function d(e,t,n){let r=(n-e)/Math.max(1,t);return 1-Math.min(1,Math.max(0,r))}let f={pills:[.055,.11,0,.13],short:[.04,.06,0,.1],dashes:[.038,.13,1.2,.15],big:[.068,.11,0,.115]},p={cloud:.05,flower:.05,cube:.05,triangle:-.16,bean:.02,puff:-.03},m=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)};function h(){let e=[],t=[];for(let t=0;t<=5;t++){let n=t/5,r=.019*(1-n)**.85+8e-4;e.push(-r,n,0,r,n,0)}for(let e=0;e<5;e++){let n=e*2;t.push(n,n+1,n+2,n+1,n+3,n+2)}return{pos:e,idx:t}}function g(e){let t=e.querySelector(`.fcf-frame`),n=e.querySelector(`.fcf-word`),r=e.querySelector(`.fcf-haze`);if(!t||!n)return()=>{};let i=window.matchMedia&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,a=Array.from(n.querySelectorAll(`.fcf-ch`)),o=()=>{r&&(r.style.top=`0px`,r.style.height=Math.max(40,Math.min(140,n.offsetTop-4))+`px`)},s=()=>{n.style.fontSize=`100px`;let e=n.scrollWidth;e>0&&(n.style.fontSize=Math.max(40,100*t.clientWidth*.965/e)+`px`),o()};s();let c=new ResizeObserver(s);c.observe(t);let l=!0;if(document.fonts?.ready.then(()=>{l&&s()}).catch(()=>{}),i)return()=>{l=!1,c.disconnect()};let f=1,p=0,m=()=>{let e=t.getBoundingClientRect();return d(e.top,e.height,window.innerHeight)},h=e=>{a.forEach((t,n)=>{let r=u(n,a.length,e);t.style.transform=e<.001?``:`translate(`+r.x.toFixed(4)+`em,`+r.y.toFixed(4)+`em) rotate(`+r.deg.toFixed(2)+`deg)`})},g=()=>{p=0;let e=m();f+=(e-f)*.14,Math.abs(e-f)<.001&&(f=e),h(f),f!==e&&(p=requestAnimationFrame(g))},_=()=>{p||=requestAnimationFrame(g)};return f=m(),h(f),window.addEventListener(`scroll`,_,{passive:!0}),window.addEventListener(`resize`,_),()=>{l=!1,c.disconnect(),cancelAnimationFrame(p),window.removeEventListener(`scroll`,_),window.removeEventListener(`resize`,_),a.forEach(e=>e.style.transform=``)}}function _(e,a,u={}){let{critters:g=t,gravity:_=2600,bounce:v=.32,wind:y=1,density:b=1,sound:x=!0,volume:S=.4,curve:C=!0,idleHops:w=!0}=u,T=a,{RoundedBoxGeometry:E,MeshSurfaceSampler:D,mergeVertices:O}=a,k=e.querySelector(`.fcf-frame`),A=e.querySelector(`.fcf-word`),j=e.querySelector(`.fcf-stage`),M=e.querySelector(`.fcf-haze`);if(!k||!j)return()=>{};let N=window.matchMedia&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,P;try{P=new T.WebGLRenderer({antialias:!0,alpha:!0,powerPreference:`high-performance`})}catch{return()=>{}}P.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),P.setClearColor(0,0),P.domElement.className=`fcf-canvas`,j.appendChild(P.domElement);let F=new T.Scene,I=new T.OrthographicCamera(0,1,1,0,-2e3,2e3);I.position.z=1e3;let L={w:1,h:1,floor:10,gravity:_,bounce:v},R=100,ee=()=>{M&&(M.style.top=`0px`,M.style.height=Math.max(40,Math.min(140,(A?A.offsetTop:110)-4))+`px`),L.w=Math.max(1,j.clientWidth),L.h=Math.max(1,j.clientHeight),P.setSize(L.w,L.h,!1),I.right=L.w,I.top=L.h,I.updateProjectionMatrix(),R=n(L.w),L.floor=r(R)};ee();function te(e,t){let n={r:0,g:0,b:0};return new T.Color(e).getRGB(n,T.SRGBColorSpace),new T.Color().setRGB(n.r*(1-t),n.g*(1-t),n.b*(1-t),T.SRGBColorSpace)}function ne(e){e.deleteAttribute(`normal`),e.deleteAttribute(`uv`);let t=O(e,.001);return t.computeVertexNormals(),e.dispose(),t}function z(e){let t=new T.ExtrudeGeometry(e,{depth:.3,bevelEnabled:!0,bevelThickness:.14,bevelSize:.1,bevelSegments:6,curveSegments:24});return t.center(),ne(t)}function B(e,t=1,n=1,r=180){let i=new T.Shape;for(let a=0;a<=r;a++){let o=a/r*Math.PI*2,s=e(o),c=Math.cos(o+Math.PI/2)*s*t,l=Math.sin(o+Math.PI/2)*s*n;a?i.lineTo(c,l):i.moveTo(c,l)}return i}function V(e){if(e===`cube`)return new E(1,1,1,8,.24);if(e===`cloud`)return z(B(e=>.5+.055*Math.cos(5*e+.6)+.03*Math.cos(3*e+1.4)));if(e===`flower`)return z(B(e=>.47+.15*Math.cos(5*e)));if(e===`puff`){let e=new T.Shape;for(let t=0;t<=200;t++){let n=t/200*Math.PI*2,r=Math.min(1,Math.max(0,Math.sin(n)*1.6)),i=.46+.08*Math.cos(6*n+Math.PI)*r,a=Math.cos(n)*i*1.32,o=Math.sin(n)*i*.82;t?e.lineTo(a,o):e.moveTo(a,o)}return z(e)}if(e===`bean`){let e=new T.Shape,t=.36;return e.moveTo(-.28,-.36),e.lineTo(.28,-.3312),e.absarc(.28,0,t*.97,-Math.PI/2,Math.PI/2,!1),e.lineTo(-.28,t),e.absarc(-.28,0,t,Math.PI/2,Math.PI*3/2,!1),z(e)}let t=[[0,.6],[-.66,-.46],[.66,-.46]],n=.16,r=new T.Shape;return t.forEach((e,i)=>{let a=t[(i+2)%3],o=t[(i+1)%3],s=Math.hypot(a[0]-e[0],a[1]-e[1]),c=Math.hypot(o[0]-e[0],o[1]-e[1]),l=[e[0]+(a[0]-e[0])*n/s,e[1]+(a[1]-e[1])*n/s],u=[e[0]+(o[0]-e[0])*n/c,e[1]+(o[1]-e[1])*n/c];i?r.lineTo(l[0],l[1]):r.moveTo(l[0],l[1]),r.quadraticCurveTo(e[0],e[1],u[0],u[1])}),r.closePath(),z(r)}function re(e,t,n){let r=e.getAttribute(`position`),i=new T.Vector3,a=new T.Euler(t,n,0),o=0;for(let e=0;e<r.count;e++)o=Math.max(o,Math.abs(i.fromBufferAttribute(r,e).applyEuler(a).x));return o}let ie={value:0},ae={value:N?0:y},oe={value:new T.Vector3(.4,1,.8)},se=(()=>{let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,2,32,32,32);e.addColorStop(0,`rgba(20,20,30,0.34)`),e.addColorStop(.5,`rgba(20,20,30,0.14)`),e.addColorStop(1,`rgba(20,20,30,0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}return new T.CanvasTexture(e)})(),ce=h(),le=new T.MeshBasicMaterial({color:16777215}),H=Math.round(1e4*Math.max(.2,b)*(L.w<640?.6:1)),U=[],W=g.map((e,t)=>{let n=Math.max(.5,Math.min(1.8,e.size??1)),r=V(e.shape);r.computeBoundingBox();let a=r.boundingBox?r.boundingBox.max.z:.3,o=-.22+m(t*3.3)*.3,s=re(r,.16,o)+.24,c=new T.Mesh(r,new T.MeshBasicMaterial({color:new T.Color(e.colors[0])})),[l,u,d,h]=f[e.eyes],g=p[e.shape],_=l+u/2+.09,v=new D(c).build(),y=new Float32Array(H*3),b=new Float32Array(H*3),x=new Float32Array(H*4),S=new T.Vector3,C=new T.Vector3;for(let e=0;e<H;e++){let n=e*7.13+t*97;v.sample(S,C),C.normalize();let r=.15*(.86+m(n+3.1)*.28);if(C.z>.4&&S.z>a-.2){let e=Math.min(Math.hypot(S.x-h,S.y-g),Math.hypot(S.x+h,S.y-g));e<_&&(r*=.08+.92*(e/_)**2)}let i=C.z>.55?(.42+m(n+7.9)*.36)*Math.min(1,r/.12):(m(n+7.9)-.5)*.38;y.set([S.x,S.y,S.z],e*3),b.set([C.x,C.y,C.z],e*3),x.set([m(n+5.3)*Math.PI*2,r,i,m(n+9.2)],e*4)}let w=new T.InstancedBufferGeometry;w.setAttribute(`position`,new T.Float32BufferAttribute(ce.pos,3)),w.setIndex(ce.idx),w.setAttribute(`aRoot`,new T.InstancedBufferAttribute(y,3)),w.setAttribute(`aNrm`,new T.InstancedBufferAttribute(b,3)),w.setAttribute(`aHair`,new T.InstancedBufferAttribute(x,4)),w.instanceCount=H;let E={uJolt:{value:0},uStroke:{value:0},uHand:{value:new T.Vector3(9,9,9)}},O=e=>e.clone().convertLinearToSRGB(),k=new T.Mesh(w,new T.ShaderMaterial({vertexShader:`attribute vec3 aRoot;attribute vec3 aNrm;attribute vec4 aHair;uniform float uTime,uWind,uJolt,uStroke;uniform vec3 uHand;varying float vS;varying float vTint;varying vec3 vN;void main(){float s=position.y;float s2=s*s;vec3 n=normalize(aNrm);vec3 ref=abs(n.y)<0.9?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 u=normalize(cross(n,ref));vec3 v=cross(n,u);float cs=cos(aHair.x),sn=sin(aHair.x);vec3 side=u*cs+v*sn;vec3 lean=v*cs-u*sn;float len=aHair.y;vec3 p=aRoot+side*position.x+n*s*len+lean*aHair.z*s2*len;float sway=0.7*sin(uTime*1.1+dot(aRoot,vec3(1.6,1.2,1.4)))+0.3*sin(uTime*1.7+dot(aRoot,vec3(-2.,2.5,.6)));vec3 wd=normalize(vec3(1.,0.,.45));wd-=n*dot(wd,n);p+=wd*(sway*uWind*s2*len*.55);p+=side*(sin(uTime*32.+aHair.w*40.)*uJolt*s2*len*.45);vec3 off=aRoot-uHand;float f=uStroke*smoothstep(.42,0.,length(off));vec3 tang=off-n*dot(off,n);tang=length(tang)>1e-4?normalize(tang):side;p+=tang*(f*s2*len*1.5)-n*(f*s*len*.35);vS=s;vTint=aHair.w;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform vec3 uRoot,uMid,uTip,uSun;varying float vS;varying float vTint;varying vec3 vN;void main(){vec3 c=mix(uRoot,uMid,smoothstep(0.,.45,vS));c=mix(c,uTip,smoothstep(.5,1.,vS));c*=.94+vTint*.12;float lit=max(dot(normalize(vN),normalize(uSun)),0.)*.32+.8;c*=lit*mix(.86,1.,smoothstep(0.,.5,vS));gl_FragColor=vec4(c,1.);}`,side:T.DoubleSide,uniforms:{uTime:ie,uWind:ae,uSun:oe,uRoot:{value:O(te(e.colors[0],.2))},uMid:{value:O(new T.Color(e.colors[0]))},uTip:{value:O(new T.Color(e.colors[1]))},...E}}));k.frustumCulled=!1;let A=new T.Group;A.position.set(0,g,a+.13);let j=new T.CapsuleGeometry(l,u,6,16),M=[],N=[];for(let e of[-1,1]){let t=new T.Group;t.position.x=e*h;let n=new T.Mesh(j,le);n.rotation.z=-d,n.scale.z=.45,t.add(n),A.add(t),M.push(t),N.push(n)}let P=new T.Group;P.add(c,k,A),P.rotation.set(.16,o,0);let I=new T.Group;I.add(P),I.scale.setScalar(R*n),F.add(I);let L=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:se,transparent:!0,depthWrite:!1}));return L.position.z=-900,L.visible=!1,F.add(L),U.push(i(R*.68*n,R*s*n)),{shape:e.shape,reach:s,outer:I,inner:P,eyes:M,pupils:N,shadow:L,u:E,k:n,yaw:o,spin:0,spinV:0,sq:0,sqV:0,jx:0,jy:0,jvx:0,jvy:0,blinkAt:1+m(t*5.5)*4,blink:-1,lastThud:0}}),G=null,ue=()=>{if(x)try{let e=window.AudioContext||window.webkitAudioContext;!G&&e&&(G=new e),G&&G.state===`suspended`&&G.resume()}catch{G=null}},de=(e,t,n,r,i=`sine`)=>{if(!G||G.state!==`running`||!x)return;let a=G.currentTime,o=G.createOscillator(),s=G.createGain(),c=Math.max(0,Math.min(1,S))*r;o.type=i,o.frequency.setValueAtTime(e,a),o.frequency.exponentialRampToValueAtTime(Math.max(30,t),a+n),s.gain.setValueAtTime(0,a),s.gain.linearRampToValueAtTime(c,a+.008),s.gain.exponentialRampToValueAtTime(1e-4,a+n),o.connect(s).connect(G.destination),o.start(a),o.stop(a+n+.02)},fe=[],pe=(e,t)=>{fe.push(window.setTimeout(t,e))},me=U.map(()=>0),he=e=>{me[e]=0,o(U[e],e,U.length,L,Math.random);let t=W[e];t.spin=(Math.random()-.5)*2,t.spinV=(Math.random()<.5?-1:1)*(3+Math.random()*4),t.sq=t.sqV=0},ge=()=>{if(fe.forEach(clearTimeout),fe.length=0,N){s(U,L);return}let e=performance.now();U.forEach((t,n)=>{let r=n*260+Math.random()*120;t.live?pe(n*70,()=>{Z===n&&Q(),t.onFloor=!1,t.vy=1.25*Math.sqrt(2*L.gravity*Math.max(0,L.h-t.y+t.r*1.5+60)),t.vx+=(Math.random()-.5)*120,t.va+=(Math.random()-.5)*6,me[n]=e+520+r}):(t.y=-9999,pe(r,()=>he(n)))})},_e=!1,K=()=>{if(_e)return;let e=k.getBoundingClientRect();e.height<=0||(d(e.top,e.height,window.innerHeight)<=.15||e.bottom<=window.innerHeight+24)&&(_e=!0,pe(C&&!N?260:0,ge))};window.addEventListener(`scroll`,K,{passive:!0}),window.addEventListener(`resize`,K);let q=-1e4,J=-1e4,Y=0,X=0,ve=0,Z=-1,ye={x:0,y:0},be=!1,xe=!1,Se=e=>{let t=j.getBoundingClientRect();return{x:e.clientX-t.left,y:t.bottom-e.clientY}},Ce=e=>{if(!xe&&Z<0)return;let t=Se(e),n=performance.now(),r=Math.max(8,n-ve)/1e3;if(Y=(t.x-q)/r,X=(t.y-J)/r,q=t.x,J=t.y,ve=n,(Math.abs(Y)>4e3||Math.abs(X)>4e3)&&(Y=X=0),Z<0){let e=t.x>=0&&t.x<=L.w&&t.y>=0&&t.y<=L.h;k.classList.toggle(`fcf-over`,e&&l(U,t.x,t.y)>=0)}},we=()=>{q=J=-1e4,k.classList.remove(`fcf-over`)},Te=e=>{Ce(e),Math.hypot(q-ye.x,J-ye.y)>6&&(be=!0)},Q=()=>{window.removeEventListener(`pointermove`,Te),window.removeEventListener(`pointerup`,Q),window.removeEventListener(`pointercancel`,Q),window.removeEventListener(`blur`,Q),k.classList.remove(`fcf-grab`);let e=Z;if(Z=-1,e<0)return;let t=U[e];if(t.held=!1,!be)t.vy=950+Math.random()*250,t.vx+=(Math.random()-.5)*300,t.va+=(Math.random()-.5)*9,t.onFloor=!1,de(220,520,.12,.35),pe(90,()=>de(520,240,.18,.25));else{let e=Math.hypot(t.vx,t.vy),n=2600;e>n&&(t.vx*=n/e,t.vy*=n/e)}},Ee=e=>{if(N||e.target?.closest?.(`.footer-bottom-row`))return;let t=Se(e),n=l(U,t.x,t.y);n<0||(e.preventDefault(),ue(),de(520,980,.07,.35),Z=n,U[n].held=!0,ye=t,be=!1,q=t.x,J=t.y,k.classList.add(`fcf-grab`),window.addEventListener(`pointermove`,Te),window.addEventListener(`pointerup`,Q),window.addEventListener(`pointercancel`,Q),window.addEventListener(`blur`,Q))};window.addEventListener(`pointermove`,Ce,{passive:!0}),document.addEventListener(`mouseleave`,we),k.addEventListener(`pointerdown`,Ee);let De=new ResizeObserver(()=>{ee(),U.forEach((e,t)=>{e.r=R*.68*W[t].k,e.wall=R*W[t].reach*W[t].k,e.x=Math.min(L.w-e.wall,Math.max(e.wall,e.x)),e.live&&e.y-e.r<L.floor&&(e.y=L.floor+e.r)}),N&&_e&&s(U,L)});De.observe(j),De.observe(k);let Oe=0,ke=performance.now(),$=0,Ae=4,je=new T.Vector3,Me=e=>{if(Oe=0,!xe)return;let t=Math.min(.033,(e-ke)/1e3);if(ke=e,$+=t,ie.value=$,!N){let n=Z>=0?{x:q,y:J}:null;for(let e=0;e<3;e++)c(U,L,t/3,n).forEach((e,t)=>{if(e<=0)return;let n=W[t];n.u.uJolt.value=e,n.sqV-=e*9,n.jvy-=e*2.4;let r=performance.now();e>=.12&&r-n.lastThud>140&&(n.lastThud=r,de(150-n.k*30,60,.16,.5*e,`triangle`))});me.forEach((t,n)=>{let r=U[n];t<=0||!r.live||(r.y-r.r*1.5>L.h||e>t+400)&&(r.live=!1,r.y=-9999,r.vx=r.vy=0,me[n]=-1,pe(Math.max(0,t-e),()=>he(n)))})}let n=q>-1e3,r=n&&q>=0&&q<=L.w&&J>=0&&J<=L.h;if(U.forEach((e,i)=>{let a=W[i];if(a.shadow.visible=e.live,a.outer.visible=e.live,!e.live)return;if(!N){Z<0&&r&&Math.hypot(e.x-q,e.y-J)<e.r*1.05&&(e.vx+=Y*.06,X>0&&(e.vy+=X*.05),e.va-=Y*6e-4,a.inner.worldToLocal(je.set(q,J,R*.5)),a.u.uHand.value.copy(je),a.u.uStroke.value=Math.min(1,a.u.uStroke.value+.2)),a.u.uStroke.value*=.05**t,a.u.uJolt.value*=.03**t,a.blink<0&&$>a.blinkAt&&(a.blink=0);let i=1;a.blink>=0&&(a.blink+=t/.15,i=1-Math.sin(Math.min(1,a.blink)*Math.PI)*.9,a.blink>=1&&(a.blink=-1,a.blinkAt=$+2+Math.random()*4)),a.eyes.forEach(e=>e.scale.y=i);let o=n?q-e.x:0,s=n?J-e.y:0,c=Math.hypot(o,s)||1,l=n?Math.min(1,c/220):0,u=Math.cos(-e.a),d=Math.sin(-e.a),f=(o/c*u-s/c*d)*l,p=(o/c*d+s/c*u)*l;a.jvx+=(-a.jx*140-a.jvx*7-e.vx*9e-4)*t,a.jvy+=(-a.jy*140-a.jvy*7-e.vy*9e-4)*t,a.jx+=a.jvx*t,a.jy+=a.jvy*t;let m=.035;a.pupils.forEach(e=>{let n=f*m+a.jx*m*3,r=p*m+a.jy*m*3,i=Math.hypot(n,r);i>m&&(n*=m/i,r*=m/i),e.position.x+=(n-e.position.x)*Math.min(1,t*14),e.position.y+=(r-e.position.y)*Math.min(1,t*14)}),a.inner.rotation.x=.16-p*.12,a.inner.rotation.y=a.yaw+a.spin+f*.18,e.onFloor||e.y-e.r<L.floor+3?a.spinV+=(-a.spin*60-a.spinV*9)*t:a.spinV*=1-.3*t,a.spin+=a.spinV*t;let h=e.onFloor?0:Math.min(.14,Math.abs(e.vy)/6e3);a.sqV+=((h-a.sq)*220-a.sqV*11)*t,a.sq+=a.sqV*t}let o=N?1:1+Math.sin($*2+e.r)*.015,s=o*(1+a.sq),c=(2-o)*(1-a.sq*.55);a.outer.position.set(e.x,e.y-(1-s)*e.r*.55,0),a.outer.rotation.z=e.a,a.outer.scale.set(R*a.k*c,R*a.k*s,R*a.k);let l=Math.max(0,e.y-e.r-L.floor);a.shadow.position.set(e.x,L.floor-1,-900),a.shadow.scale.set(e.r*2.1*(1-Math.min(.55,l/500)),e.r*.42,1),a.shadow.material.opacity=.9-Math.min(.75,l/420)}),Y*=.6,X*=.6,w&&!N&&$>Ae){Ae=$+3.5+Math.random()*3;let e=U.filter(e=>e.live&&e.onFloor&&!e.held),t=e[Math.floor(Math.random()*e.length)];t&&(t.vy=650+Math.random()*300,t.va+=(Math.random()-.5)*5)}P.render(F,I),Oe=requestAnimationFrame(Me)},Ne=new IntersectionObserver(([e])=>{xe=e.isIntersecting,xe&&K(),xe&&!Oe&&(ke=performance.now(),Oe=requestAnimationFrame(Me))},{threshold:[0,.2,.4]});return Ne.observe(k),K(),j.classList.add(`fcf-ready`),()=>{fe.forEach(clearTimeout),cancelAnimationFrame(Oe),Ne.disconnect(),De.disconnect(),window.removeEventListener(`scroll`,K),window.removeEventListener(`resize`,K),window.removeEventListener(`pointermove`,Ce),document.removeEventListener(`mouseleave`,we),k.removeEventListener(`pointerdown`,Ee),window.removeEventListener(`pointermove`,Te),window.removeEventListener(`pointerup`,Q),window.removeEventListener(`pointercancel`,Q),window.removeEventListener(`blur`,Q),k.classList.remove(`fcf-over`,`fcf-grab`),j.classList.remove(`fcf-ready`),F.traverse(e=>{e.geometry&&e.geometry.dispose();let t=e.material;Array.isArray(t)?t.forEach(e=>e.dispose()):t&&t.dispose()}),se.dispose(),P.dispose(),P.forceContextLoss(),P.domElement.remove(),G&&G.close()}}function v(t,n){if(!t)return;let r=!1,i=g(t),o=()=>{};n.registerSection(e,t,()=>{r=!0,i(),o()}),a(()=>import(`./three-critters-deps-CQ-iL_rD.js`).then(e=>{r||(o=_(t,e))}),[]).catch(e=>{console.warn(`[FuzzyCritters] Could not initialize WebGL critter stage:`,e)})}return{meta:e,mount:v}})();document.addEventListener(`DOMContentLoaded`,()=>{let a=e.createPortfolioContext();a.manifest={layers:[{id:`layer-01-foundations`,title:`Global Design Foundations & Runtime`,label:`LAYER 01 / FOUNDATIONS`},{id:`layer-02-navigation`,title:`Persistent Site Header & Navigation`,label:`LAYER 02 / NAVIGATION`},{id:`layer-03-content`,title:`Editorial Story & Portfolio Sections`,label:`LAYER 03 / PAGE SECTIONS`},{id:`layer-04-overlays`,title:`Interactive Overlays & Dialogs`,label:`LAYER 04 / OVERLAYS`},{id:`layer-05-footer`,title:`Site Footer & Colophon`,label:`LAYER 05 / FOOTER`}],sections:[{id:`header`,anchor:`navbar`,layerId:`layer-02-navigation`,title:`Site Header & Global Controls`,label:`HEADER / NAVIGATION`},{id:`hero`,anchor:`hero`,layerId:`layer-03-content`,title:`Hero & Positioning`,label:`01 / HERO & AVAILABILITY`},{id:`philosophy`,anchor:`philosophy`,layerId:`layer-03-content`,title:`Design Philosophy & Principles`,label:`02 / DESIGN PHILOSOPHY`},{id:`projects`,anchor:`work`,layerId:`layer-03-content`,title:`Featured Case Studies`,label:`03 / SIGNATURE CASE STUDIES`},{id:`about`,anchor:`about`,layerId:`layer-03-content`,title:`About Abey Paul`,label:`04 / ABOUT THE DESIGNER`},{id:`life-beyond`,anchor:`life-beyond`,layerId:`layer-03-content`,title:`Life Beyond Figma, Pixels, and Prototypes`,label:`04B / BEYOND THE SCREENS`},{id:`process`,anchor:`process`,layerId:`layer-03-content`,title:`Design Process & Methodology`,label:`05 / DESIGN PROCESS`},{id:`skills`,anchor:`skills`,layerId:`layer-03-content`,title:`Technical Skills & Toolchains`,label:`06 / SKILLS & TOOLCHAINS`},{id:`experience`,anchor:`experience`,layerId:`layer-03-content`,title:`Professional Experience Timeline`,label:`07 / PROFESSIONAL EXPERIENCE`},{id:`education`,anchor:`education`,layerId:`layer-03-content`,title:`Education & Certifications`,label:`08 / EDUCATION & CERTIFICATIONS`},{id:`case-study-modal`,anchor:`case-study-modal`,layerId:`layer-04-overlays`,title:`Interactive Case Study Reader`,label:`OVERLAY / CASE STUDY MODAL`},{id:`footer`,anchor:`site-footer`,layerId:`layer-05-footer`,title:`Site Footer & Colophon`,label:`FOOTER / SITE INDEX`},{id:`footer-critters`,anchor:`footer-critters`,layerId:`layer-05-footer`,title:`Interactive Critters Stage`,label:`FOOTER / INTERACTIVE STAGE`}]},a.audio=n.initSoundSystem(),a.theme=t.initThemeEngine(a),a.cursor=r.initCustomCursor(a.audio),a.caseStudies=o.initCaseStudiesStore(a,c),a.createStudio=s.initCaseStudyStudio,i.initGlobalMotion(),l.mount(document.getElementById(`navbar`),a),u.mount(document.getElementById(`hero`),a),d.mount(document.getElementById(`philosophy`),a),f.mount(document.getElementById(`work`),a),p.mount(document.getElementById(`about`),a),m.mount(document.getElementById(`life-beyond`),a),h.mount(document.getElementById(`process`),a),g.mount(document.getElementById(`skills`),a),_.mount(document.getElementById(`experience`),a),v.mount(document.getElementById(`education`),a),y.mount(document.getElementById(`case-study-modal`),a),b.mount(document.getElementById(`site-footer`),a),x.mount(document.getElementById(`footer-critters`),a),window.StacureArchitecture={layers:a.manifest.layers,sections:a.inspect(),getSection:e=>document.querySelector(`[data-section-id="${e}"]`),events:a.events,caseStudies:a.caseStudies}})})();