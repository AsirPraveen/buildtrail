// Runs in <head> before the first paint (root layout). The opening animation (BuildIntro) plays
// once per browser session: repeat visits, and visitors who prefer reduced motion, get
// html[data-intro="seen"], which hides it. Admin pages don't count as a visit.
const KEY = "bt-intro";

export const introScript = `try{var d=document.documentElement;d.dataset.js="1";if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="seen"}if(location.pathname.indexOf("/admin")!==0){sessionStorage.setItem("${KEY}","1")}}catch(e){}`;
