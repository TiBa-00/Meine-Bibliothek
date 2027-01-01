// more decorations (loaded before the script in index.html). All pictures are real photos or CC0 renders:
// ivy: Tobias Rütten, CC BY-SA 2.5 · candle: William Warby / Perquirius, CC BY 2.0 (Wikimedia Commons) · rest: Poly Haven (CC0)
const IVY='https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Efeu-freisteller.png/500px-Efeu-freisteller.png',
 CANDLE='https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/White_candle_%28transparent%29.png/250px-White_candle_%28transparent%29.png',
 PH=id=>'https://cdn.polyhaven.com/asset_img/thumbs/'+id+'.png?height=300';
const DEKO_EIGEN={ivypot:['Efeu im Topf',IVY],candles:['Stumpenkerzen',CANDLE,1],glass:['Kerze im Glas',CANDLE,1],stick:['Stabkerze, creme','wooden_candlestick',1],stickrot:['Stabkerze, rot','wooden_candlestick',1],stickgruen:['Stabkerze, grün','wooden_candlestick',1],
 bust:['Büste','marble_bust_01'],mantel:['Kaminuhr','mantel_clock_01'],chest:['Truhe','treasure_chest'],lexi:['Alte Bände','book_encyclopedia_set_01'],basket:['Korb','wicker_basket_01'],cream:['Cremevase','ceramic_vase_02']};
// decorations that are put together from several pictures
const DEKO_BAU=(()=>{
 const el=(cls,css,...kids)=>{const s=document.createElement('span');s.className=cls;s.style.cssText=css||'';s.append(...kids);return s};
 const box=(...k)=>el('bau','',...k);
 // a burning candle: the flame is a second copy of the photo that flickers
 const candle=(left,h,delay,bottom=0)=>el('kerze',`left:${left}%;height:${h}%;bottom:${bottom}%`,el('schein',`animation-delay:${delay}s`),el('wachs',`background-image:url("${CANDLE}")`),el('flamme',`background-image:url("${CANDLE}");animation-delay:${delay}s`));
 // taper candle on a holder: wax is drawn, the flame is the photographed one
 const stab=(farbe,delay)=>box(el('halter',`background-image:url("${PH('wooden_candlestick')}")`),el('stab '+farbe),candle(34.6,42,delay,62));
 // ranken: parts of the ivy photo (l = left vine, r = right vine)
 const vine=(side,css)=>el('ranke '+side,`background-image:url("${IVY}");`+css);
 return{
  candles:()=>box(candle(44,92,-.7,2),candle(2,70,0),candle(30,52,-1.4)),
  glass:()=>box(candle(27,74,-.3,3),el('glas')),
  stick:()=>stab('creme',-.9),stickrot:()=>stab('rot',-2.1),stickgruen:()=>stab('gruen',-1.5),
  ivypot:()=>box(
   vine('r','left:6%;bottom:30%;height:42%;transform:rotate(-48deg)'),vine('l','right:4%;bottom:30%;height:44%;transform:rotate(46deg)'),vine('r','left:36%;bottom:34%;height:40%;transform:rotate(4deg)'),
   el('topf',`background-image:url("${PH('potted_plant_04')}")`),
   vine('l','left:-14%;top:55%;height:118%;transform:scaleY(-1) rotate(4deg)'),vine('r','right:-2%;top:58%;height:80%;transform:scaleY(-1) rotate(-6deg)'),vine('r','left:30%;top:50%;height:46%;transform:scaleY(-1) rotate(8deg)'),
   vine('l','left:14%;bottom:42%;height:30%;transform:rotate(-14deg)'))};
})();
// rows: a marker ('umbruch') starts a new shelf. What no longer fits moves down to the next shelf, nothing moves up.
function inRows(units,max){const parts=[[]];for(const u of units)u.m==='umbruch'?parts.push([]):parts.at(-1).push(u);
 const rows=[];let rest=[];
 for(let i=0;i<parts.length||rest.length;i++){const q=rest.concat(parts[i]||[]),row=[];let used=0;
  while(q.length&&(!row.length||used+q[0].w+3<=max+3)){used+=q[0].w+3;row.push(q.shift())}
  rows.push(row);rest=q}
 return rows}
// remember which shelf everything stands on, so books never slide up by themselves
function pin(rows){if(tab<0)return;
 const key=[size,stand[tab],Math.min(innerWidth,700)].join();let old='';try{old=localStorage.getItem('bib-raster')||''}catch(e){}
 // another view or screen width only shows the overflow, it is kept only once something is moved there
 const saved=old?JSON.parse(old):{};if(!sorting&&saved[tab]&&saved[tab]!==key)return;
 const print=()=>books.map(b=>b.deko==='umbruch'?'|'+b.s:b.id).join(),was=print(),mine=b=>b.deko==='umbruch'&&String(b.s)===String(tab),marks=books.filter(mine);
 books=books.filter(b=>!mine(b));let prev=0,n=0;
 rows.forEach((row,r)=>{if(!row.length||r===prev)return;const at=books.indexOf(row[0].k[0]);if(at<0)return;
  const add=[];while(prev<r){add.push(marks[n++]||{id:Date.now()+n+Math.random(),deko:'umbruch',s:String(tab)});prev++}books.splice(at,0,...add)});
 if(print()!==was)save();
 saved[tab]=key;try{localStorage.setItem('bib-raster',JSON.stringify(saved))}catch(e){}}
