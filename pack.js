// add a prepared set of books (file with photographed spines) to the queue, keeping everything that is there
{const bare=x=>norm(String(x||'').replace(/\([^)]*\)/g,'')),
  input=document.createElement('input'),open=document.createElement('button');
 input.type='file';input.id='pack';input.accept='.json,application/json';input.hidden=true;
 open.type='button';open.id='opack';open.textContent='📦 Bücherpaket laden';
 $('obak').after(open,input);
 open.onclick=()=>input.click();
 const twin=(x,list)=>{const full=bare(x.t),short=bare(String(x.t).split('–').pop());
  return list.find(k=>!k.deko&&(bare(k.t)===full||bare(k.t)===short)&&(!k.a||lastName(k.a)===lastName(x.a)))};
 input.onchange=async()=>{const file=input.files[0];input.value='';if(!file)return;
  let d;try{d=JSON.parse(await file.text())}catch(e){}
  if(!d||d.app!=='buecherpaket'||!Array.isArray(d.books)){alert('Das ist kein Bücherpaket.');return}
  const before=JSON.stringify(books),had=books.slice(),added=[];let photos=0,same=0;
  d.books.forEach((x,i)=>{if(!x||!x.t||!String(x.spine||'').startsWith('data:image/'))return;
   const img={spine:x.spine,sr:+x.sr,sw:Math.min(60,Math.round(165*x.sr))},old=twin(x,had);
   if(old){if(old.spine)same++;else{Object.assign(old,img);photos++}return}
   const k={id:Date.now()+i,t:String(x.t),a:String(x.a||''),isbn:'',s:'1',...img};
   if(x.reihe){k.reihe=String(x.reihe);if(x.band)k.band=String(x.band)}
   books.push(k);added.push(k)});
  for(const k of added)tidy(k);
  try{localStorage.setItem(KEY,JSON.stringify(books))}catch(e){books=JSON.parse(before);draw();alert('Nicht genug Speicherplatz. Es wurde nichts geändert.');return}
  if(added.length)tab=1;picked=null;$('dm').close();draw();
  alert(added.length+' Bücher unter „Ungelesen“ einsortiert.'+(photos?' '+photos+' vorhandene Bücher haben jetzt ihren Rücken.':'')+(same?' '+same+' waren schon da.':''));
  for(const k of added){if(!books.includes(k))continue;const u=await autoCover(k.t,k.a,'');if(u){k.cover=u;save()}await fill(k);await new Promise(r=>setTimeout(r,3000))}}}
