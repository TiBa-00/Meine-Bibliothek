// Pasting a copied picture, or the copied address of one, as the spine.
// The former image search with an own key was removed; a stored key is deleted.
try{localStorage.removeItem('bib-suchschluessel')}catch(e){}
const viaProxy=u=>'https://wsrv.nl/?url='+encodeURIComponent(u)+'&w=1400&h=1400&fit=inside&we&output=jpg';

function loadCanvas(src){return new Promise((ok,no)=>{const i=new Image(),t=setTimeout(no,15000);i.crossOrigin='anonymous';
 i.onload=()=>{clearTimeout(t);const z=Math.min(1,1400/i.width,1400/i.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*z));c.height=Math.max(1,Math.round(i.height*z));c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c)};
 i.onerror=()=>{clearTimeout(t);no()};i.src=src})}

// paste: a copied picture, or the copied address of one
async function fromAddress(u){$('pmsg').textContent='Lade das Bild …';try{const c=await loadCanvas(u.startsWith('data:')?u:viaProxy(u));c.toBlob(b=>{$('pmsg').textContent='';useSpine(b)},'image/jpeg',.92)}catch(e){$('pmsg').textContent='Das Bild ließ sich nicht laden. Sichere es in Fotos und wähle es über „Foto vom Buchrücken“.'}}
const addressIn=(html,text)=>{const m=html&&new DOMParser().parseFromString(html,'text/html').querySelector('img');const u=(m&&m.getAttribute('src'))||String(text||'').trim();return /^(https?:\/\/\S+|data:image\/\S+)$/.test(u)?u:''};
$('paste').onclick=async()=>{$('pmsg').textContent='';try{let html='',text='';for(const item of await navigator.clipboard.read()){const type=item.types.find(t=>t.startsWith('image/'));if(type){useSpine(await item.getType(type));return}
   if(item.types.includes('text/html'))html=await(await item.getType('text/html')).text();for(const t of ['text/uri-list','text/plain'])if(!text&&item.types.includes(t))text=await(await item.getType(t)).text()}
  const u=addressIn(html,text);if(u)return fromAddress(u);$('pmsg').textContent='Kein Bild in der Zwischenablage. Versuch das Feld darunter.'}catch(e){$('pmsg').textContent='Tippe lange in das Feld darunter und wähle „Einsetzen“.'}};
$('pfield').addEventListener('paste',e=>{e.preventDefault();const d=e.clipboardData,f=[...d.files].find(f=>f.type.startsWith('image/'));$('pfield').blur();
 if(f){useSpine(f);return}const u=addressIn(d.getData('text/html'),d.getData('text/uri-list')||d.getData('text/plain'));if(u)fromAddress(u);else $('pmsg').textContent='Darin ist kein Bild. Bitte bei Google „Kopieren“ wählen.'});

// a spine lying on its side (copied from the web) can be turned upright before cutting it out
function turnCanvas(c){const o=document.createElement('canvas');o.width=c.height;o.height=c.width;const x=o.getContext('2d');x.translate(o.width,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);return o}
$('sturn').onclick=()=>{if(!shot)return;shot=turnCanvas(shot);const v=$('sphoto');v.width=shot.width;v.height=shot.height;v.getContext('2d').drawImage(shot,0,0);box=suggest(shot);sshow();sread()};
