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
 if(list.length)d.append(...[...list].sort((a,b)=>de(b.fertig||'',a.fertig||'')||de(a.t,b.t)).map(bookRow));else d.className+=' empty';return d}

// books without a page count: type it in next to the book, or let the app look it up
let pagesOpen=false,pagesBusy='';const pagesWanted=new Set(),pagesFound=new Set();
const median=l=>l.sort((a,b)=>a-b)[Math.floor(l.length/2)];
// German National Library: printed editions list their pages
async function dnbPages(query,title){const r=await fetch('https://services.dnb.de/sru/dnb?version=1.1&operation=searchRetrieve&recordSchema=oai_dc&maximumRecords=50&query='+encodeURIComponent(query));if(!r.ok)return 0;
 const hits=[];for(const rec of new DOMParser().parseFromString(await r.text(),'text/xml').getElementsByTagName('recordData')){
  const all=tag=>[...rec.getElementsByTagName('*')].filter(e=>e.localName===tag).map(e=>e.textContent);
  if(title&&!String(all('title')[0]||'').split(' / ')[0].split(/[.:;=–\[\]()]| - /).some(p=>norm(p)===title))continue;
  const p=+(all('format').join(' ').match(/(\d+) (Seiten|S\.)/)||[])[1];if(p>40)hits.push(p)}
 return hits.length?median(hits):0}
async function findPages(b){const isbn=String(b.isbn||'').replace(/[^0-9]/g,''),title=clean(b.t||''),who=a=>a==='Unbekannter Autor'?'':a.split(/\s+/).pop(),last=who(author(b));
 if(check(isbn))try{const p=await dnbPages('isbn='+isbn);if(p)return p}catch(e){}
 const words=title.replace(/[^\p{L}\p{N} ]/gu,' ').trim().split(/\s+/).join(' ');
 if(words)try{const p=await dnbPages('tit="'+words+'"'+(last?' and per="'+last+'"':''),norm(title));if(p)return p}catch(e){}
 if(title)try{const d=await get('https://openlibrary.org/search.json?limit=5&fields=number_of_pages_median,title&title='+encodeURIComponent(title)+(last?'&author='+encodeURIComponent(last):'')),x=(d.docs||[]).find(x=>x.number_of_pages_median>40);if(x)return x.number_of_pages_median}catch(e){}
 return 0}
async function searchPages(list){if(pagesBusy)return;let found=0,i=0;
 for(const b of list){if(+b.pt)continue;pagesBusy='Suche '+(++i)+' von '+list.filter(x=>!+x.pt||pagesFound.has(x.id)).length+' …';const note=$('pagesnote');if(note)note.textContent=pagesBusy;
  const p=await findPages(b);if(p&&!+b.pt){b.pt=String(p);pagesFound.add(b.id);found++;save()}
  await new Promise(r=>setTimeout(r,700))}
 pagesBusy='';const rest=list.filter(b=>!+b.pt).length;
 if($('dst').open&&spage==='over'){const at=$('dst').scrollTop;report();$('dst').scrollTop=at;$('pagesnote').textContent=found+' gefunden, '+rest+(rest===1?' fehlt':' fehlen')+' noch. Bitte kurz prüfen.'}}
function pageList(box,read){for(const b of read)if(!+b.pt)pagesWanted.add(b.id);
 const list=read.filter(b=>pagesWanted.has(b.id)).sort((a,b)=>de(a.t,b.t)),missing=()=>read.filter(b=>!+b.pt).length;if(!list.length)return;
 const d=el('details','fold pages'),s=el('summary','',''),title=()=>{s.textContent=missing()?howMany(missing())+' ohne Seitenzahl – hier eintragen':'Alle Seitenzahlen eingetragen'};title();d.open=pagesOpen;d.ontoggle=()=>{pagesOpen=d.open};
 const find=el('button','on','🔎 Im Netz suchen'),note=el('p','hint',pagesBusy);find.type='button';note.id='pagesnote';find.onclick=()=>searchPages(list);
 d.append(s,find,note,...list.map(b=>{const row=el('label','prow'),txt=el('span','info'),inp=el('input');
  txt.append(el('b','',b.t),el('span','',author(b)));if(pagesFound.has(b.id))txt.append(el('span','small','aus dem Netz'));
  inp.type='number';inp.inputMode='numeric';inp.min=1;inp.placeholder='Seiten';inp.value=+b.pt||'';inp.setAttribute('aria-label','Seitenzahl '+b.t);
  inp.onchange=()=>{const v=Math.round(+inp.value);b.pt=v>0?String(v):'';pagesFound.delete(b.id);save();title();const t=$('stat').querySelectorAll('.tile b')[2];if(t)t.textContent=num(pagesOf(read))};
  row.append(txt,inp);return row}));
 box.append(d)}

function overview(box,read){
 const year=today().slice(0,4),rated=read.filter(b=>rating(b)!=null),tiles=el('div','tiles');
 for(const [big,small] of [[num(read.length),'gelesen'],[num(read.filter(b=>String(b.fertig||'').startsWith(year)).length),'in '+year],[num(pagesOf(read)),'Seiten'],[rated.length?(rated.reduce((a,b)=>a+rating(b),0)/rated.length).toFixed(1).replace('.',','):'–','Ø Sterne']]){const t=el('div','tile');t.append(el('b','',big),el('span','',small));tiles.append(t)}
 box.append(tiles);pageList(box,read);box.append(el('h3','','Nach Sternen'));
 const values=[...new Set([5,4,3,2,1,...rated.map(rating)])].sort((a,b)=>b-a),groups=values.map(v=>rated.filter(b=>rating(b)===v)),none=read.filter(b=>rating(b)==null),top=Math.max(1,none.length,...groups.map(g=>g.length));
 values.forEach((v,i)=>box.append(fold(starText(v),groups[i],top)));if(none.length)box.append(fold('ohne',none,top));
 const dated=read.filter(b=>b.fertig),years=[...new Set(dated.map(b=>b.fertig.slice(0,4)))].sort().reverse();
 for(const y of years){const l=dated.filter(b=>b.fertig.startsWith(y)),months=[...Array(12)].map((_,i)=>l.filter(b=>+b.fertig.slice(5,7)===i+1)),most=Math.max(...months.map(m=>m.length));
  box.append(el('h3','',y+': '+howMany(l.length)+(pagesOf(l)?' · '+num(pagesOf(l))+' Seiten':'')));
  months.forEach((m,i)=>{if(m.length)box.append(fold(month(i+1),m,most))})}
 const undated=read.filter(b=>!b.fertig);
 if(undated.length){box.append(el('h3','','Ohne Lesedatum'),fold('Bücher',undated,undated.length),el('p','hint','Tippe ein Buch an und trag das Datum ein, dann erscheint es beim Monat.'))}}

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
