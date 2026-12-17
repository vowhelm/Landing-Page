/**
 * Runs in <head>, before the first paint, and decides whether this visit gets the page loader.
 *
 * - js-anim: entrance animations are on (not with reduced motion).
 * - loading + intro: show the loader, because the visitor lands on the hero or somewhere in the 3D story.
 *   No loader below the story, where there is no 3D to wait for: links to a section, and reloads or back/forward to a
 *   spot down there. The spot is noted in sessionStorage when the page is left, since the browser restores the scroll
 *   position too late to look at it here.
 * - The loader always gives up after 20 s, even if the rest of the page's scripts never arrive.
 */
export const LOADER_HEAD = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
var c=document.documentElement.classList,k='vw-below',n=performance.getEntriesByType('navigation')[0],b=null;
c.add('js-anim');
try{if(n&&(n.type==='reload'||n.type==='back_forward'))b=sessionStorage.getItem(k)}catch(e){}
if(b===null?/^#?(top|story)?$/.test(location.hash):b==='0'){c.add('loading','intro');setTimeout(function(){c.remove('loading')},20000)}
addEventListener('pagehide',function(){try{var s=document.querySelector('.story');if(s)sessionStorage.setItem(k,s.getBoundingClientRect().bottom<=0?'1':'0')}catch(e){}})
}}catch(e){}`.replace(/\n/g, "");
