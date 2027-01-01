// more decorations (loaded before the script in index.html). Plants and candles drawn here are own work;
// the other pictures are CC0 models from Poly Haven.
const DEKO_EIGEN=(()=>{
const svg=(w,h,body,pad=0)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} 0 ${w+2*pad} ${h}" width="${(w+2*pad)*2}" height="${h*2}">${body}</svg>`);
const GREEN=['#2f5d34','#3f7340','#568a45','#6f9e4e','#25492c'];
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const leaf=(x,y,s,r,c=GREEN[rnd()*GREEN.length|0])=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r|0}) scale(${s.toFixed(2)})"><path d="M0 0C-3-2-9-1-10 4C-7 5-7 7-9 10C-5 10-3 11 0 17C3 11 5 10 9 10C7 7 7 5 10 4C9-1 3-2 0 0Z" fill="${c}"/><path d="M0 1V13M0 6L-5 8M0 6L5 8" stroke="#b9d79a" stroke-width=".5" opacity=".7" fill="none"/></g>`;
// a trailing stem from x0/y0 down to y1 with ivy leaves left and right
const vine=(x0,y0,y1,sway,s=.9)=>{let d=`M${x0} ${y0}`,leaves='',x=x0;const n=Math.max(3,(y1-y0)/11|0);
 for(let i=1;i<=n;i++){const y=y0+(y1-y0)*i/n,nx=x0+Math.sin(i*.9)*sway+(rnd()-.5)*5;d+=` Q${(x+(i%2?5:-5)).toFixed(1)} ${(y-(y1-y0)/n/2).toFixed(1)} ${nx.toFixed(1)} ${y.toFixed(1)}`;x=nx;
  const side=i%2?1:-1,k=s*(1-i/n*.35);leaves+=leaf(x+side*3,y-4,k,side*-50+rnd()*30-15);if(rnd()>.45)leaves+=leaf(x-side*4,y,k*.7,side*55)}
 return `<path d="${d}" fill="none" stroke="#5a4a2a" stroke-width="1.1"/>`+leaves};
const pot=(cx,y,w,h,c,d)=>`<path d="M${cx-w/2} ${y}H${cx+w/2}L${cx+w*.36} ${y+h}H${cx-w*.36}Z" fill="${c}"/><rect x="${cx-w/2-2}" y="${y-5}" width="${w+4}" height="7" rx="2" fill="${d}"/><path d="M${cx-w*.34} ${y+5}L${cx-w*.26} ${y+h-4}" stroke="#fff" stroke-width="3" opacity=".18"/>`;
const bush=(cx,cy,rx,ry,n,s)=>{let o='';for(let i=0;i<n;i++){const a=rnd()*6.3,q=Math.sqrt(rnd());o+=leaf(cx+Math.cos(a)*rx*q,cy+Math.sin(a)*ry*q-8,s*(.8+rnd()*.5),rnd()*140-70)}return o};
const hang=svg(70,150,`<path d="M4 3Q35 12 66 3" stroke="#5a4a2a" stroke-width="1.5" fill="none"/>`+vine(14,4,146,6,1)+vine(36,7,96,5,.95)+vine(56,5,122,5,.9)+bush(35,12,30,5,14,.8),8);
const ivypot=svg(90,140,vine(30,66,138,7,.85)+bush(45,50,28,22,30,1)+pot(45,68,44,42,'#a85a36','#c06c44')+vine(62,64,134,6,.9)+vine(20,60,104,5,.8)+leaf(40,62,.9,10)+leaf(54,64,.8,-25));
const flame=(x,y)=>`<circle cx="${x}" cy="${y-6}" r="15" fill="url(#g)"/><path d="M${x} ${y-16}C${x+6} ${y-7} ${x+5} ${y} ${x} ${y}C${x-5} ${y} ${x-6} ${y-7} ${x} ${y-16}Z" fill="#ffb43a"/><path d="M${x} ${y-9}C${x+3} ${y-4} ${x+2} ${y-1} ${x} ${y-1}C${x-2} ${y-1} ${x-3} ${y-4} ${x} ${y-9}Z" fill="#fff3c0"/><path d="M${x} ${y}v4" stroke="#3a2a1a" stroke-width="1.2"/>`;
const defs='<defs><radialGradient id="g"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient><linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="#b9a585"/><stop offset=".4" stop-color="#f7ecd4"/><stop offset="1" stop-color="#a8926f"/></linearGradient></defs>';
const wax=(x,top,w,base)=>`<rect x="${x}" y="${top}" width="${w}" height="${base-top}" rx="3" fill="url(#w)"/><ellipse cx="${x+w/2}" cy="${top+1}" rx="${w/2}" ry="3" fill="#fff6e0"/><path d="M${x+3} ${top+2}q2 14 0 17q-3-3 0-17M${x+w-5} ${top+2}q2 8 0 10q-3-2 0-10" fill="#fff6e0"/>`+flame(x+w/2,top-2);
const candles=svg(90,120,defs+wax(8,58,24,114)+wax(34,32,26,114)+wax(62,74,20,114)+'<ellipse cx="45" cy="114" rx="43" ry="5" fill="#8a6a34"/><ellipse cx="45" cy="112" rx="40" ry="3" fill="#c69a4e"/>');
const glass=svg(60,90,defs+wax(16,46,28,80)+'<path d="M8 30H52L49 84Q30 90 11 84Z" fill="#ffcf8a" fill-opacity=".22" stroke="#ffe9c4" stroke-opacity=".7" stroke-width="1.5"/><path d="M13 36L15 78" stroke="#fff" stroke-width="3" opacity=".35"/>');
const big=(x,y,s,r,c)=>{const o=`<path d="M0 0C-24-4-30 22-22 38C-14 52-4 56 0 62C4 56 14 52 22 38C30 22 24-4 0 0Z" fill="${c}"/><path d="M0 4V58M0 18L-18 12M0 18L18 12M0 32L-22 30M0 32L22 30M0 44L-14 46M0 44L14 46" stroke="#8fbf74" stroke-width="1" fill="none" opacity=".75"/><path d="M-27 24L-10 25M27 22L10 24M-23 39L-8 38M23 39L9 38" stroke="#1d2f1c" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>`;return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${o}</g>`};
const stalk=(x,y)=>`<path d="M50 100Q${(x+50)/2} ${y+10} ${x} ${y}" stroke="#3f6b38" stroke-width="2.5" fill="none"/>`;
const monstera=svg(100,140,stalk(30,48)+stalk(72,50)+stalk(50,20)+stalk(20,76)+big(50,20,.9,8,'#2c5a33')+big(30,48,.85,70,'#3d7040')+big(72,50,.85,-66,'#356539')+big(22,74,.6,100,'#4a7d45')+pot(50,100,46,36,'#d8cdbb','#eee5d4'),26);
const blade=(x,h,lean,w)=>`<path d="M${x-w} 100Q${x-w+lean*.4} ${100-h*.6} ${x+lean} ${100-h}Q${x+w+lean*.4} ${100-h*.6} ${x+w} 100Z" fill="#3e6a45" stroke="#c9bd5a" stroke-width="1.4"/><path d="M${x-w+3} ${100-h*.25}q${w-3} 5 ${2*w-6} 0M${x-w+4} ${100-h*.48}q${w-4} 5 ${2*w-8} 0M${x+lean*.4-3} ${100-h*.7}q3 3 6 0" stroke="#8fae7a" stroke-width="2" fill="none" opacity=".7"/>`;
const sans=svg(70,140,blade(22,74,-10,7)+blade(48,80,11,7)+blade(35,96,1,8)+blade(28,52,-14,6)+blade(43,56,13,6)+pot(35,100,40,36,'#4a4f55','#636970'));
return{
ivyhang:['Efeu, hängend',hang,0,1],ivypot:['Efeu, rankend',ivypot],monstera:['Monstera',monstera],sans:['Bogenhanf',sans],
candles:['Stumpenkerzen',candles,1],glass:['Kerze im Glas',glass,1],stick:['Holzleuchter','wooden_candlestick',1],
bust:['Büste','marble_bust_01'],mantel:['Kaminuhr','mantel_clock_01'],chest:['Truhe','treasure_chest'],lexi:['Alte Bände','book_encyclopedia_set_01'],basket:['Korb','wicker_basket_01'],cream:['Cremevase','ceramic_vase_02']};
})();
