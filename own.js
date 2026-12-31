// series the person types in herself: works for every series, stays on this device
function newSeries(title,author){$('nname').value='';$('nautor').value=author||'';$('ntitel').value=title?title+'\n':'';$('nmsg').textContent='';$('dn').showModal()}
$('newser').onclick=()=>newSeries($('t').value.trim(),$('a').value.trim());
$('own2').onclick=()=>newSeries('','');
$('nsave').onclick=()=>{const reihe=$('nname').value.trim(),a=$('nautor').value.trim(),titles=$('ntitel').value.split('\n').map(x=>x.replace(/^\s*(band\s*)?\d{1,2}\s*[.):–-]\s*/i,'').trim()).filter(x=>norm(x));
 if(!reihe||titles.length<2){$('nmsg').textContent='Bitte einen Namen und mindestens zwei Titel eingeben.';return}
 const entry={reihe,also:[],a,titles},all=[...ownSeries().filter(x=>norm(x.reihe)!==norm(reihe)),entry];
 try{localStorage.setItem(RKEY,JSON.stringify(all))}catch(e){$('nmsg').textContent='Speichern nicht möglich, der Speicher ist voll.';return}
 const old=KNOWN.findIndex(k=>k.own&&norm(k.reihe)===norm(reihe));if(old>=0)KNOWN.splice(old,1);KNOWN.unshift({...entry,own:true});
 books.forEach(label);for(const k of [...books])if(!k.deko&&k.reihe===reihe)tidy(k);save();draw();$('dn').close();
 const list=titles.map((t,j)=>({t,band:j+1,isbn:'',pt:''})),s={reihe,a,list};
 if($('dlg').open){round++;showSeries($('serie'),s,a);const i=titles.findIndex(t=>norm($('t').value).startsWith(norm(t)));if(i>=0){$('reihe').value=reihe;$('band').value=i+1;hit={reihe,band:i+1}}}
 else{const box=document.createElement('div');$('rlist').prepend(box);showSeries(box,s,a)}};

/* Why this exists: the free library catalogues (DNB) often list only the publisher's own numbering
   instead of the story series, or nothing at all. Built-in series live in series.js. A series typed in
   here is kept in localStorage under "bib-reihen", takes priority over the built-in data and is part
   of the backup file. Titles match books by their beginning, so subtitles do not matter. Numbers typed
   in front of a title ("1.", "Band 2:") are removed. Saving a series with the same name replaces it. */

// menu entry "Alle löschen": removes books, decorations and gaps; settings and own series stay
const wipe=document.createElement('button');wipe.type='button';wipe.id='wipe';wipe.textContent='🗑 Alle löschen';
$('upd').before(wipe);
wipe.onclick=()=>{const n=books.filter(k=>!k.deko).length;
 if(!books.length){alert('Deine Regale sind schon leer.');return}
 if(!confirm('Wirklich alles löschen? '+n+(n===1?' Buch':' Bücher')+' und alle Dekos werden aus allen Regalen entfernt. Ohne Sicherung lässt sich das nicht rückgängig machen.'))return;
 books=[];redraw();$('dm').close()};
