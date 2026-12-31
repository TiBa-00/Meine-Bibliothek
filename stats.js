// Auswertung: overview by year, month and stars, a sortable book list and a list by author.
// Reads the books only; loaded after the main script and shares its globals.
let spage='over',ssort='titel',sfilter='0';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const num=x=>x.toLocaleString('de-DE'),howMany=n=>n+(n===1?' Buch':' Bücher'),pagesOf=l=>l.reduce((a,b)=>a+(+b.pt||0),0);
const rating=b=>b.st!=null&&b.st!==''?+b.st:null;
const starText=v=>v===0?'0 Sterne':'★'.repeat(Math.floor(v))+(v%1?'½':'');
const author=b=>{const a=String(b.a||'').trim();if(!a)return'Unbekannter Autor';return a.includes(',')?a.split(',').reverse().join(' ').trim():a};
const family=a=>a==='Unbekannter Autor'?'ZZZ':a.split(/\s+/).pop();
const de=(a,b)=>String(a).localeCompare(String(b),'de',{sensitivity:'base',numeric:true});
const day=d=>d.split('-').reverse().join('.');
const month=m=>new Date(2000,m-1,1).toLocaleDateString('de-DE',{month:'long'});

// one book as a tappable row with its cover in front
function bookRow(b){const row=el('button','brow');row.type='button';const src=b.cover||b.spine;
 if(src){const i=picture(src);i.className=b.cover?'thumb':'thumb slim';row.append(i)}else{const ph=el('span','thumb ph',String(b.t||'?').slice(0,1));ph.style.background=COLORS[hash(b.t)%6];row.append(ph)}
 const txt=el('span','info');txt.append(el('b','',b.t),el('span','',author(b)));
 const extra=[];if(rating(b)!=null)extra.push(starText(rating(b)));if(b.s==0&&b.fertig)extra.push(day(b.fertig));if(b.s!=0)extra.push(TABS[b.s]||'');
 if(extra.length)txt.append(el('span','small',extra.join(' · ')));row.append(txt);row.onclick=()=>open(b);return row}
// a line with a bar that unfolds to its books
function fold(label,list,max){const d=el('details','fold'),s=el('summary'),bar=el('span','bar'),fill=el('i');fill.style.width=(max?list.length/max*100:0)+'%';bar.append(fill);
 s.append(el('span','lab',label),bar,el('span','n',String(list.length)));d.append(s);
 if(list.length)d.append(...[...list].sort((a,b)=>de(a.t,b.t)).map(bookRow));else d.className+=' empty';return d}

function overview(box,read){
 const year=today().slice(0,4),rated=read.filter(b=>rating(b)!=null),tiles=el('div','tiles');
 for(const [big,small] of [[num(read.length),'gelesen'],[num(read.filter(b=>String(b.fertig||'').startsWith(year)).length),'in '+year],[num(pagesOf(read)),'Seiten'],[rated.length?(rated.reduce((a,b)=>a+rating(b),0)/rated.length).toFixed(1).replace('.',','):'–','Ø Sterne']]){const t=el('div','tile');t.append(el('b','',big),el('span','',small));tiles.append(t)}
 box.append(tiles,el('h3','','Nach Sternen'));
 const values=[...new Set([5,4,3,2,1,...rated.map(rating)])].sort((a,b)=>b-a),groups=values.map(v=>rated.filter(b=>rating(b)===v)),none=read.filter(b=>rating(b)==null),top=Math.max(1,none.length,...groups.map(g=>g.length));
 values.forEach((v,i)=>box.append(fold(starText(v),groups[i],top)));if(none.length)box.append(fold('ohne',none,top));
 const dated=read.filter(b=>b.fertig),years=[...new Set(dated.map(b=>b.fertig.slice(0,4)))].sort().reverse();
 for(const y of years){const l=dated.filter(b=>b.fertig.startsWith(y)),months=[...Array(12)].map((_,i)=>l.filter(b=>+b.fertig.slice(5,7)===i+1)),most=Math.max(...months.map(m=>m.length));
  box.append(el('h3','',y+': '+howMany(l.length)+(pagesOf(l)?' · '+num(pagesOf(l))+' Seiten':'')));
  months.forEach((m,i)=>{if(m.length)box.append(fold(month(i+1),m,most))})}
 const undated=read.filter(b=>!b.fertig);
 if(undated.length){box.append(el('h3','','Ohne Lesedatum'),fold('Bücher',undated,undated.length),el('p','hint','Tippe ein Buch an und trag das Datum ein, dann erscheint es beim Monat.'))}
 const noPages=read.filter(b=>!+b.pt).length;if(noPages)box.append(el('p','hint',howMany(noPages)+' ohne Seitenzahl'))}

function pick(label,value,options,change){const w=el('label','pick2',label),s=el('select');for(const [v,t] of options)s.add(new Option(t,v));s.value=value;s.onchange=()=>change(s.value);w.append(s);return w}
function bookList(box,all){
 const list=all.filter(b=>sfilter==='x'||b.s==sfilter),by={titel:(a,b)=>de(a.t,b.t),autor:(a,b)=>de(family(author(a)),family(author(b)))||de(author(a),author(b))||de(a.t,b.t),
  sterne:(a,b)=>(rating(b)??-1)-(rating(a)??-1)||de(a.t,b.t),datum:(a,b)=>de(b.fertig||'',a.fertig||'')||de(a.t,b.t)};
 box.append(pick('Zeigen',sfilter,[['0',TABS[0]],['1',TABS[1]],['2',TABS[2]],['x','Alle Bücher']],v=>{sfilter=v;report()}),
  pick('Sortieren',ssort,[['titel','Titel A–Z'],['autor','Autor A–Z (Nachname)'],['sterne','Meine Sterne'],['datum','Zuletzt gelesen']],v=>{ssort=v;report()}),
  el('p','hint',howMany(list.length)),...list.sort(by[ssort]).map(bookRow))}

function authorList(box,read){const map=new Map();
 for(const b of read){const key=norm(author(b));if(!map.has(key))map.set(key,{name:author(b),l:[]});map.get(key).l.push(b)}
 box.append(el('p','hint','Deine gelesenen Bücher nach Autor (Nachname A–Z)'));
 for(const g of [...map.values()].sort((a,b)=>de(family(a.name),family(b.name))||de(a.name,b.name))){
  box.append(el('h3','who',g.name+' · '+howMany(g.l.length)),...g.l.sort((a,b)=>de(a.reihe||'',b.reihe||'')||(+a.band||0)-(+b.band||0)||de(a.t,b.t)).map(bookRow))}}

function report(){const box=$('stat'),all=books.filter(b=>!b.deko),read=all.filter(b=>b.s==0),nav=el('div','stabs');
 for(const [id,name] of [['over','Übersicht'],['list','Bücher'],['auth','Autoren']]){const b=el('button',spage===id?'on':'',name);b.type='button';b.onclick=()=>{spage=id;report();$('dst').scrollTop=0};nav.append(b)}
 const body=el('div');box.replaceChildren(nav,body);
 if(spage==='list')bookList(body,all);else if(!read.length)body.append(el('p','hint','Noch kein Buch als gelesen eingetragen.'));else(spage==='auth'?authorList:overview)(body,read)}

$('ostat').onclick=()=>{report();$('dm').close();$('dst').showModal();$('dst').scrollTop=0};
// a book changed from within the report: show the new state
$('dlg').addEventListener('close',()=>{if(!$('dst').open)return;const at=$('dst').scrollTop;report();$('dst').scrollTop=at});

// while any window is open the page behind it stays put (needed on the iPhone)
let lockedAt=null;
const lockPage=()=>{const open=!!document.querySelector('dialog[open]'),s=document.body.style;
 if(open&&lockedAt===null){lockedAt=scrollY;s.position='fixed';s.top=-lockedAt+'px';s.left=s.right='0'}
 else if(!open&&lockedAt!==null){const at=lockedAt;lockedAt=null;s.position=s.top=s.left=s.right='';draw();scrollTo(0,at)}};
const watch=new MutationObserver(lockPage);
for(const d of document.querySelectorAll('dialog'))watch.observe(d,{attributes:true,attributeFilter:['open']});
