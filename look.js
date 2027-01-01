// design, book views per tab, book size, shelf lights; loaded after the script in index.html
const THEMES={nuss:['Nussbaum (dunkel)','#24150d','transparent','transparent','#3a2316','#24150d','#2b1a10','#7d5a42','#f6e7d0','#ddbd98','#dfa763','#221205'],
ebenholz:['Ebenholz (fast schwarz)','#100b08','transparent','transparent','#221813','#17100c','#1c1410','#5c483a','#f1e6d8','#cbb49c','#d6a05c','#1c1006'],
holz:['Dunkles Holz (Holzoptik)','#1c0f08','transparent','transparent','#3a2012','#23140b','#2a180d','#7d5636','#f6e7d0','#e3c29a','#e0a860','#221205'],
abend:['Abendlicht (Bordeaux)','#1f0f12','#35191f','#2a1317','#5a3220','#2a1417','#2a1a1c','#7a5548','#f8ead6','#e8c79c','#f0b565','#2a1608'],
wald:['Waldgrün','#10201a','#1d3a2e','#173026','#6a4526','#142a21','#182e25','#4f7562','#f2efdc','#c9d8b8','#e2bd6a','#1d1a08'],
nacht:['Nachtblau','#0f1526','#1c2845','#172038','#4a3526','#161e35','#1a2440','#52648f','#eef0fa','#bcc7e6','#f2c879','#221a08'],
rose:['Rosé','#f3dcdc','#e9c4c6','#eed0d1','#a8704f','#fbecea','#fbecea','#c99296','#3d1f24','#7a4a50','#b4536a','#ffffff'],
creme:['Helles Holz','#efe6d3','#e2d5ba','#e8ddc6','#b88a55','#f8f1e2','#f8f1e2','#bda27c','#35271a','#705a40','#7a5230','#ffffff'],
schwarz:['Schwarz','#0c0b0b','#1a1818','#141212','#2e2420','#181515','#1c1919','#55494a','#f3eee9','#c9bfb8','#d9a441','#1c1400']};
let th='abend';
const theme=v=>{th=THEMES[v]?v:'abend';['bg','p1','p2','wood','panel','dlg','line','text','hint','acc','on'].forEach((n,i)=>document.documentElement.style.setProperty('--'+n,THEMES[th][i+1]));document.documentElement.dataset.theme=th;document.querySelector('meta[name=theme-color]').content=THEMES[th][1];$('theme').value=th;try{localStorage.setItem('bib-design',th)}catch(e){}};
for(const [k,v] of Object.entries(THEMES))$('theme').add(new Option(v[0],k));
let tv='';try{tv=localStorage.getItem('bib-design')}catch(e){}theme(tv);
$('theme').onchange=e=>theme(e.target.value);
// one view per tab; „Alle“ always shows the covers
const VIEWS=['schraeg','lean','gerade','quer','cover'];
let stand=['schraeg','schraeg','cover'];
const setViews=(a,old)=>{stand=[0,1,2].map(i=>VIEWS.includes(a?.[i])?a[i]:i<2&&VIEWS.includes(old)?old:i<2?'schraeg':'cover');stand.forEach((v,i)=>$('stand'+i).value=v);try{localStorage.setItem('bib-ansichten',JSON.stringify(stand));localStorage.setItem('bib-stellung',stand[0])}catch(e){}};
let sa=null,so='';try{so=localStorage.getItem('bib-stellung');sa=JSON.parse(localStorage.getItem('bib-ansichten'))}catch(e){}
$('stand1').innerHTML=$('stand2').innerHTML=$('stand0').innerHTML;setViews(sa,so);
for(const i of [0,1,2])$('stand'+i).onchange=()=>{setViews([0,1,2].map(n=>$('stand'+n).value));draw()};
let size='klein';try{size=localStorage.getItem('bib-groesse2')||size}catch(e){}
const setSize=v=>{size=['klein','mittel','gross'].includes(v)?v:'klein';$('size').value=size;try{localStorage.setItem('bib-groesse2',size)}catch(e){}};setSize(size);
$('oview').onclick=()=>{$('dm').close();$('dv').showModal()};
$('size').onchange=e=>{setSize(e.target.value);draw()};
$('menu').onclick=()=>$('dm').showModal();
sub('adddeko',()=>$('dd').showModal());sub('odes',()=>$('dt').showModal());sub('oser',seriesPage);
const SET='bib-licht';
const light=v=>{document.body.className=v;$('lights').value=v;try{localStorage.setItem(SET,v)}catch(e){}};
let lv='';try{lv=localStorage.getItem(SET)||''}catch(e){}light(lv);
$('lights').onchange=e=>light(e.target.value);
addEventListener('resize',draw);
draw();
