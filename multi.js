// pick several covers at once: tap picks one, holding another one adds it
const coverInfo=new Map(),picks=new Map();
let holdTimer=0,held=false,holdAt=null;
const noteCover=(u,title,author)=>{if(coverInfo.has(u))return;let t=String(title||'').trim(),reihe='',band='';
 const m=t.match(/\s*\(([^()]*)\)\s*$/);
 if(m&&/reihe|band|serie|series|saga|\d/i.test(m[1])){t=t.slice(0,m.index).trim();const n=m[1].match(/(\d+)\s*$/);if(n){band=n[1];reihe=m[1].slice(0,n.index).replace(/[\s,#-]*(band|book|teil|bd\.?)?[\s,#-]*$/i,'').trim()}}
 coverInfo.set(u,{t,a:String(author||'').trim(),reihe,band})};
function unpick(){clearTimeout(holdTimer);held=false;picks.clear();showPicks()}
function showPicks(){for(const b of $('res').children)b.className=picks.has(b.dataset.u)?'on':'';
 const many=picks.size>1,box=$('many');box.hidden=!many;found=many?null:picks.keys().next().value||null;
 $('f').querySelector('button:not([type])').textContent=many?picks.size+' Bücher speichern':'Speichern';
 if(!many){box.replaceChildren();return}
 const head=document.createElement('p');head.className='hint';head.textContent=picks.size+' Bücher ausgewählt. Prüfe Titel und Autor:';
 const rows=[...picks].map(([u,x],i)=>{const row=document.createElement('div'),m=picture(u),col=document.createElement('div');row.className='mrow';
  for(const [key,name] of [['t','Titel'],['a','Autor']]){const inp=document.createElement('input');inp.type='text';inp.value=x[key];inp.placeholder=name;inp.setAttribute('aria-label',name+' Buch '+(i+1));inp.oninput=()=>{x[key]=inp.value};col.append(inp)}
  row.append(m,col);return row});
 const lab=document.createElement('label'),sel=document.createElement('select'),btn=document.createElement('button'),line=document.createElement('div');
 lab.textContent='Regal';sel.setAttribute('aria-label','Regal für alle');TABS.forEach((n,i)=>sel.add(new Option(n,i)));sel.value=$('s').value;sel.onchange=()=>{$('s').value=sel.value};
 btn.type='button';btn.className='on';btn.textContent=picks.size+' Bücher ins Regal stellen';btn.onclick=addPicked;line.className='row';line.style.paddingTop='10px';line.append(btn);
 box.replaceChildren(head,...rows,lab,sel,line)}
function choose(u,add){if(!u)return;const info=()=>{const x={...(coverInfo.get(u)||{t:'',a:'',reihe:'',band:''})};x.t=x.t||$('t').value.trim();x.a=x.a||$('a').value.trim();return x};
 if(add&&!cur){picks.has(u)?picks.delete(u):picks.set(u,info())}
 else if(picks.size>1){picks.has(u)?picks.delete(u):picks.set(u,info())}
 else{picks.clear();picks.set(u,info())}
 showPicks()}
function addPicked(){const where=$('s').value,added=[...picks].map(([u,x],i)=>{const k={id:Date.now()+i,t:x.t.trim()||'Buch '+(i+1),a:x.a.trim(),isbn:'',s:where,cover:u};if(x.reihe){k.reihe=x.reihe;k.band=x.band}return k});
 if(!added.length)return;for(const k of added){books.push(k);tidy(k)}if(tab>=0)tab=+where;unpick();save();$('dlg').close();draw();
 (async()=>{for(const k of added){await fill(k);await new Promise(r=>setTimeout(r,3000))}})()}
{const res=$('res'),stop=()=>clearTimeout(holdTimer),at=e=>e.target.closest('button');
 res.addEventListener('pointerdown',e=>{const b=at(e);held=false;stop();if(!b||cur)return;holdAt=[e.clientX,e.clientY];holdTimer=setTimeout(()=>{held=true;choose(b.dataset.u,true);navigator.vibrate?.(30)},900)});
 res.addEventListener('pointermove',e=>{if(holdAt&&Math.hypot(e.clientX-holdAt[0],e.clientY-holdAt[1])>12)stop()});
 for(const n of ['pointerup','pointercancel','pointerleave'])res.addEventListener(n,stop);
 res.addEventListener('contextmenu',e=>e.preventDefault());
 res.addEventListener('click',e=>{const b=at(e);if(!b)return;if(held){held=false;return}choose(b.dataset.u,false)})}
