// Spine suggestions from an image search, cut to shape; and a sturdier paste.
// The search key is the user's own and stays on this device (never in the backup or the repository).
const SKEY='bib-suchschluessel';
const getKey=()=>{try{return localStorage.getItem(SKEY)||''}catch(e){return''}};
const viaProxy=u=>'https://wsrv.nl/?url='+encodeURIComponent(u)+'&w=1400&h=1400&fit=inside&we&output=jpg';
let vrun=0,vlast='';

function loadCanvas(src){return new Promise((ok,no)=>{const i=new Image(),t=setTimeout(no,15000);i.crossOrigin='anonymous';
 i.onload=()=>{clearTimeout(t);const z=Math.min(1,1400/i.width,1400/i.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*z));c.height=Math.max(1,Math.round(i.height*z));c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c)};
 i.onerror=()=>{clearTimeout(t);no()};i.src=src})}

// cut away a plain background around the object
function trim(c){const w=c.width,h=c.height,p=c.getContext('2d').getImageData(0,0,w,h).data,at=(x,y)=>(y*w+x)*4,
 corners=[at(0,0),at(w-1,0),at(0,h-1),at(w-1,h-1)],bg=[0,1,2].map(j=>corners.map(q=>p[q+j]).sort((a,b)=>a-b)[1]),
 other=q=>Math.abs(p[q]-bg[0])+Math.abs(p[q+1]-bg[1])+Math.abs(p[q+2]-bg[2])>45;
 if(bg[0]+bg[1]+bg[2]<675||corners.filter(q=>!other(q)).length<3)return{l:0,r:1,t:0,b:1}; // only a white surround is cut away
 const col=x=>{let n=0,a=0;for(let y=0;y<h;y+=3,a++)if(other(at(x,y)))n++;return n/a>.04},row=y=>{let n=0,a=0;for(let x=0;x<w;x+=2,a++)if(other(at(x,y)))n++;return n/a>.04};
 let l=0,r=w-1,t=0,b=h-1;while(l<r&&!col(l))l++;while(r>l&&!col(r))r--;while(t<b&&!row(t))t++;while(b>t&&!row(b))b--;
 if(r-l<8||b-t<20)return{l:0,r:1,t:0,b:1};
 let solid=0,all=0;for(let y=t;y<=b;y+=4)for(let x=l;x<=r;x+=3,all++)if(other(at(x,y)))solid++;
 if(solid/all<.5)return{l:0,r:1,t:0,b:1}; // white spine with lettering: keep all of it
 return{l:l/w,r:(r+1)/w,t:t/h,b:(b+1)/h}}

// all upright strips of the picture that have the shape of a spine
function spineBoxes(c){const o=trim(c),w=c.width,h=c.height,x0=Math.round(o.l*w),x1=Math.round(o.r*w),y0=Math.round(o.t*h),y1=Math.round(o.b*h),bw=x1-x0,bh=y1-y0;
 if(bh/bw>=3)return{whole:true,list:[o]};
 const p=c.getContext('2d').getImageData(0,0,w,h).data,share=new Array(w).fill(0),step=Math.max(1,Math.round(bh/220));
 for(let x=x0+2;x<x1-2;x++){let n=0,a=0;for(let y=y0+Math.round(bh*.08);y<y1-bh*.08;y+=step,a++){const i=(y*w+x)*4;if(Math.abs(p[i+4]-p[i-4])+Math.abs(p[i+5]-p[i-3])+Math.abs(p[i+6]-p[i-2])>36)n++}share[x]=a?n/a:0}
 const edges=[];for(const x of [...share.keys()].sort((a,b)=>share[b]-share[a])){if(share[x]<.6)break;if(x-x0>bh/18&&x1-x>bh/18&&edges.every(e=>Math.abs(e-x)>bh/18))edges.push(x)}
 if(!edges.length)return{whole:false,list:[]};
 const all=[x0,...edges.sort((a,b)=>a-b),x1],list=[];for(let i=1;i<all.length;i++){const s=all[i]-all[i-1],q=bh/s;if(q>=3.2&&q<=16)list.push({l:all[i-1]/w,r:all[i]/w,t:o.t,b:o.b})}
 return{whole:false,list}}
const middle=list=>list.reduce((a,b)=>Math.abs((b.l+b.r)/2-.5)<Math.abs((a.l+a.r)/2-.5)?b:a);
function piece(c,b,max){const x=b.l*c.width,y=b.t*c.height,w=(b.r-b.l)*c.width,h=(b.b-b.t)*c.height,z=Math.min(1,max/h),o=document.createElement('canvas');o.width=Math.max(1,Math.round(w*z));o.height=Math.max(1,Math.round(h*z));o.getContext('2d').drawImage(c,x,y,w,h,0,0,o.width,o.height);return o}

async function search(q){const key=getKey(),tav=key.startsWith('tvly-');
 const res=await fetch(tav?'https://api.tavily.com/search':'https://google.serper.dev/images',{method:'POST',
  headers:tav?{'Content-Type':'application/json',Authorization:'Bearer '+key}:{'Content-Type':'application/json','X-API-KEY':key},
  body:JSON.stringify(tav?{query:q,include_images:true,include_image_descriptions:true,max_results:10}:{q,num:20})});
 if(!res.ok)throw new Error(res.status);const d=await res.json();
 return(d.images||[]).map(x=>tav?{url:x.url||x,title:x.description||''}:{url:x.imageUrl,thumb:x.thumbnailUrl,title:x.title||''}).filter(x=>x.url)}

async function suggestSpines(force){const t=$('t').value.trim(),a=$('a').value.trim();
 if(!getKey()||!t||!$('dlg').open)return;const q=(t+' '+a+' book spine').replace(/\s+/g,' ');
 if(!force&&q===vlast)return;vlast=q;const n=++vrun;$('vlist').replaceChildren();$('vmsg').textContent='Suche Buchrücken …';
 let hits;try{hits=await search(q)}catch(e){if(n===vrun){vlast='';$('vmsg').textContent=/40[13]/.test(e.message)?'Der Schlüssel wurde nicht angenommen.':/429|402|400/.test(e.message)?'Das Kontingent des Suchdienstes ist verbraucht oder die Anfrage wurde abgelehnt.':'Die Suche ist gerade nicht erreichbar.'}return}
 const words=t.split(/\s+/).map(norm).filter(x=>x.length>1);
 const found=await Promise.all(hits.slice(0,20).map(async(x,i)=>{let c;try{c=await loadCanvas(viaProxy(x.url))}catch(e){try{c=await loadCanvas(viaProxy(x.thumb))}catch(f){return null}}
  const s=spineBoxes(c);if(!s.list.length)return null;const about=norm(x.title);
  const score=(s.whole?60:0)+(/spine|r(ü|ue)cken/i.test(x.title)?40:0)+words.filter(w=>about.includes(w)).length*8+(s.list.length===1?10:0)+(/set|collection|box|series|reihe/i.test(x.title)?5:0)-i;
  return{c,s,score,title:x.title}}));
 if(n!==vrun)return;const best=found.filter(Boolean).sort((p,q)=>q.score-p.score).slice(0,10);
 $('vmsg').textContent=best.length?'Tippe den passenden Rücken an. Die besten stehen vorne.':'Kein brauchbarer Rücken gefunden. Nimm ein eigenes Foto oder die Google-Suche.';
 $('vlist').replaceChildren(...best.map((k,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Vorschlag '+(i+1));b.title=k.title;b.append(piece(k.c,k.s.whole?k.s.list[0]:middle(k.s.list),300));b.onclick=()=>choose(k,b);return b}))}

async function choose(k,button){for(const b of $('vlist').children)b.classList.toggle('on',b===button);
 sreset();const me=srun;shot=k.c;const v=$('sphoto');v.width=shot.width;v.height=shot.height;v.getContext('2d').drawImage(shot,0,0);
 box={...(k.s.whole?k.s.list[0]:middle(k.s.list))};$('sbox').hidden=false;sshow();$('sbox').scrollIntoView({block:'start'});
 if(k.s.list.length<2)return;
 // several spines in one picture: read them to find this book
 $('smsg').textContent='Mehrere Rücken im Bild, ich suche deinen …';const want=$('t').value.split(/\s+/).map(norm).filter(x=>x.length>1);let top=0,hit=null;
 try{for(const s of k.s.list.slice(0,12)){const c=piece(k.c,s,1400),read=(await words(0,c.width,0,c.height,c)).map(x=>norm(x.t)).join(' ');if(me!==srun)return;
   const got=want.filter(w=>read.includes(w)).length;if(got>top){top=got;hit=s}if(got===want.length)break}}catch(e){}
 if(me!==srun)return;if(hit){box={...hit};sshow()}$('smsg').textContent=hit?'Gefunden. Passe den Rahmen an, falls nötig.':'Bitte den Rahmen selbst auf den richtigen Rücken ziehen.'}

// key entry and buttons
function vstate(){const has=!!getKey();$('vsetup').hidden=has;$('vgo').hidden=!has;$('vchange').hidden=!has}
$('vsave').onclick=()=>{const k=$('vkey').value.trim();if(!k)return;try{localStorage.setItem(SKEY,k)}catch(e){}$('vkey').value='';vstate();vlast='';if($('t').value.trim())suggestSpines(true);else $('vmsg').textContent='Gespeichert. Gib jetzt den Titel ein.'};
$('vchange').onclick=()=>{try{localStorage.removeItem(SKEY)}catch(e){}vstate();$('vlist').replaceChildren();$('vmsg').textContent=''};
$('vgo').onclick=()=>{if($('t').value.trim())suggestSpines(true);else $('vmsg').textContent='Bitte zuerst den Titel eingeben.'};
// new books: search by itself once title or author are settled
let vwait=0;const soon=()=>{clearTimeout(vwait);vwait=setTimeout(()=>{if(!cur)suggestSpines(false)},900)};
for(const id of ['t','a','isbn'])$(id).addEventListener('change',soon);
$('res').addEventListener('click',soon);
$('dlg').addEventListener('close',()=>{vrun++;vlast='';clearTimeout(vwait);$('vlist').replaceChildren();$('vmsg').textContent=''});
vstate();

// paste: a copied picture, or the copied address of one
async function fromAddress(u){$('pmsg').textContent='Lade das Bild …';try{const c=await loadCanvas(u.startsWith('data:')?u:viaProxy(u));c.toBlob(b=>{$('pmsg').textContent='';useSpine(b)},'image/jpeg',.92)}catch(e){$('pmsg').textContent='Das Bild ließ sich nicht laden. Sichere es in Fotos und wähle es über „Foto vom Buchrücken“.'}}
const addressIn=(html,text)=>{const m=html&&new DOMParser().parseFromString(html,'text/html').querySelector('img');const u=(m&&m.getAttribute('src'))||String(text||'').trim();return /^(https?:\/\/\S+|data:image\/\S+)$/.test(u)?u:''};
$('paste').onclick=async()=>{$('pmsg').textContent='';try{let html='',text='';for(const item of await navigator.clipboard.read()){const type=item.types.find(t=>t.startsWith('image/'));if(type){useSpine(await item.getType(type));return}
   if(item.types.includes('text/html'))html=await(await item.getType('text/html')).text();for(const t of ['text/uri-list','text/plain'])if(!text&&item.types.includes(t))text=await(await item.getType(t)).text()}
  const u=addressIn(html,text);if(u)return fromAddress(u);$('pmsg').textContent='Kein Bild in der Zwischenablage. Versuch das Feld darunter.'}catch(e){$('pmsg').textContent='Tippe lange in das Feld darunter und wähle „Einsetzen“.'}};
$('pfield').addEventListener('paste',e=>{e.preventDefault();const d=e.clipboardData,f=[...d.files].find(f=>f.type.startsWith('image/'));$('pfield').blur();
 if(f){useSpine(f);return}const u=addressIn(d.getData('text/html'),d.getData('text/uri-list')||d.getData('text/plain'));if(u)fromAddress(u);else $('pmsg').textContent='Darin ist kein Bild. Bitte bei Google „Kopieren“ wählen.'});
