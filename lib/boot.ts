/**
 * Runs before the first paint, inlined in <head>: puts the visitor's paint on
 * <html>, from the key `lib/store/settingsStore.ts` writes. Versions 1 and 2 of
 * that key held a light or dark theme, and version 1 wrote "light" for everyone,
 * so only its "dark" is believed.
 *
 * The icon of the tab is added here too, in the same colour. It cannot be metadata of the
 * page: React puts back an icon whose address was changed, and of two icons Chrome takes
 * the first and Firefox the last. Without scripts there is `favicon.ico`.
 */
export const BOOT_SCRIPT = `(function(){
var p;
try{
var s=JSON.parse(localStorage.getItem('aan:settings')||'null'),v=s&&s.version,o=s&&s.state||{};
if(v>=3)p=/^(yellow|pink|sky|mint|night)$/.test(o.paint)&&o.paint;
else if(o.theme==='dark')p='night';
else if(o.theme==='light'&&v===2)p='yellow';
}catch(e){}
p=p||(matchMedia('(prefers-color-scheme: dark)').matches?'night':'yellow');
document.documentElement.dataset.paint=p;
var i=document.createElement('link');
i.rel='icon';i.type='image/svg+xml';i.href='/icon-'+p+'.svg';
document.head.append(i);
})();`;
