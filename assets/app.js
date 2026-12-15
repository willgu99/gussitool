const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const fmt = n => new Intl.NumberFormat('ko-KR').format(Math.round(n));
const money = n => fmt(n) + '원';

function toast(msg='복사했어요'){
let t = $('.toast');
if(!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t);}
t.textContent=msg; t.classList.add('show');
clearTimeout(t._timer); t._timer=setTimeout(()=>t.classList.remove('show'),1600);
}
async function copyText(text){
try{ await navigator.clipboard.writeText(text);}
catch(e){
const ta=document.createElement('textarea'); ta.value=text; document.body.appendChild(ta);
ta.select(); document.execCommand('copy'); ta.remove();
}
toast('복사했어요');
}
function bindCopyButtons(scope=document){
$$('[data-copy-target]',scope).forEach(btn=>{
btn.addEventListener('click',()=>{
const el=document.getElementById(btn.dataset.copyTarget);
copyText(el.value?? el.textContent.trim());
});
});
}

/* 특수문자 */
function initSpecial(){
const box=$('#special-box'); if(!box) return;
const data={
'자주 쓰는 기호':'★ ☆ ♥ ♡ ✓ ✔ ✕ ● ○ ■ □ ▲ △ ◆ ◇ → ← ↑ ↓ ↔ ⇒ ※ ‼ ⁉',
'하트와 별':'♥ ♡ ❤ 💛 💚 💙 💜 🖤 🤍 ★ ☆ ✦ ✧ ✶ ✷ ✸ ✹ ✺',
'화살표':'→ ← ↑ ↓ ↔ ↕ ⇒ ⇐ ⇑ ⇓ ➜ ➤ ➔ ➙ ➚ ➘ ↪ ↩ ⤴ ⤵',
'체크와 표시':'✓ ✔ ☑ ✕ ✖ ✗ ☒ ☐ ☀ ☁ ☂ ☃ ♨ ♪ ♫ ☎ ✉ ✂ ✎',
'숫자 원문자':'① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮ ⑯ ⑰ ⑱ ⑲ ⑳',
'괄호와 꾸밈':' 『 』 「 」 《 》 〈 〉 〔 〕 ❰ ❱ ❲ ❳ ✿ ❀ ❁ ❃ ❋',
'화폐와 단위':'₩ $ € ¥ £ ¢ ℃ ℉ ㎡ ㎢ ㎏ ㎝ ㎜ ㎞ ㏄ ℓ % ‰',
'수학 기호':'+ − × ÷ = ≠ < > ≤ ≥ ± ∞ √ π ∑ ∏ ∫ ∂ ∆ ∇ ∈ ∉'
};
const only=box.dataset.category;
Object.entries(data).forEach(([name,chars])=>{
if(only&&name!==only) return;
const sec=document.createElement('section'); sec.className='category';
sec.innerHTML=`<h2>${name}</h2><div class="chars"></div>`;
const grid=$('.chars',sec);
chars.split(' ').forEach(ch=>{
const b=document.createElement('button'); b.type='button'; b.className='char-btn';
b.textContent=ch; b.title=ch+' 복사'; b.setAttribute('aria-label',ch+' 복사');
b.addEventListener('click',()=>copyText(ch)); grid.appendChild(b);
});
box.appendChild(sec);
});
}

/* 인스타 글씨체 */
function mapRange(text, upperStart, lowerStart, digitStart){
return [...text].map(ch=>{
const c=ch.codePointAt(0);
if(c>=65&&c<=90&&upperStart) return String.fromCodePoint(upperStart+c-65);
if(c>=97&&c<=122&&lowerStart) return String.fromCodePoint(lowerStart+c-97);
if(c>=48&&c<=57&&digitStart) return String.fromCodePoint(digitStart+c-48);
return ch;
}).join('');
}
function initFont(){
const input=$('#font-input'), box=$('#font-results'); if(!input||!box) return;
const styles=[
['굵게',t=>mapRange(t,0x1D400,0x1D41A,0x1D7CE)],
['기울임',t=>mapRange(t,0x1D434,0x1D44E,null)],
['굵은 기울임',t=>mapRange(t,0x1D468,0x1D482,null)],
['필기체',t=>mapRange(t,0x1D49C,0x1D4B6,null)],
['이중선',t=>mapRange(t,0x1D538,0x1D552,0x1D7D8)],
['산세리프',t=>mapRange(t,0x1D5A0,0x1D5BA,0x1D7E2)],
['산세리프 굵게',t=>mapRange(t,0x1D5D4,0x1D5EE,0x1D7EC)],
['타자기',t=>mapRange(t,0x1D670,0x1D68A,0x1D7F6)],
['동그라미',t=>mapRange(t,0x24B6,0x24D0,null)],
['전각',t=>mapRange(t,0xFF21,0xFF41,0xFF10)],
['밑줄',t=>[...t].map(ch=>ch===' '?ch:ch+'\u0332').join('')],
['취소선',t=>[...t].map(ch=>ch===' '?ch:ch+'\u0336').join('')],
['꾸밈 테두리',t=>'✦ '+t+' ✦'],
['하트 꾸밈',t=>'♡ '+t+' ♡']
];
function render(){
const text=input.value.trim()||'Gussi Tool';
box.innerHTML='';
styles.forEach(([name,fn])=>{
const row=document.createElement('div'); row.className='font-row';
const out=document.createElement('output'); out.textContent=fn(text);
const meta=document.createElement('div'); meta.className='small'; meta.textContent=name;
const left=document.createElement('div'); left.append(meta,out);
const btn=document.createElement('button'); btn.className='btn secondary'; btn.textContent='복사';
btn.addEventListener('click',()=>copyText(out.textContent));
row.append(left,btn); box.appendChild(row);
});
}
input.addEventListener('input',render); render();
}

/* 줄바꿈 */
function initLineBreak(){
const input=$('#line-input'), output=$('#line-output'); if(!input||!output) return;
function render(){
output.value=input.value.split('\n').map(line=>line.trim()===''?'⠀':line).join('\n');
}
input.addEventListener('input',render); render(); bindCopyButtons();
}

/* 글자수 */
function initCount(){
const input=$('#count-input'); if(!input) return;
let limit=0;
const btns=$$('.mode-btn');
btns.forEach(b=>b.addEventListener('click',()=>{
btns.forEach(x=>x.classList.toggle('active',x===b));
limit=+b.dataset.limit; render(); input.focus();
}));
function render(){
const t=input.value, len=[...t].length;
$('#count-all').textContent=fmt(len);
$('#count-nospace').textContent=fmt([...t.replace(/\s/g,'')].length);
$('#count-words').textContent=fmt((t.trim().match(/\S+/g)||[]).length);
$('#count-lines').textContent=fmt(t? t.split('\n').length:0);
$('#count-bytes').textContent=fmt(new TextEncoder().encode(t).length);
$('#count-hashtags').textContent=fmt((t.match(/#[^\s#]+/g)||[]).length);
const box=$('#count-limit-box');
if(!limit){ box.hidden=true; return; }
box.hidden=false;
const left=limit-len;
$('#count-limit-text').textContent=`${fmt(len)} / ${fmt(limit)}자`;
$('#count-limit-left').textContent=left>=0?`${fmt(left)}자 남았어요`:`${fmt(-left)}자 넘었어요`;
const fill=$('#count-limit-fill');
fill.style.width=Math.min(100,len/limit*100)+'%';
fill.classList.toggle('over',left<0);
$('#count-limit-note').textContent=limit===2200
?'캡션은 앞부분 약 125자만 먼저 보여요. 중요한 말은 앞쪽에 넣어 주세요.'
:'소개글은 150자를 넘으면 저장되지 않아요. 줄바꿈도 글자수에 포함돼요.';
}
input.addEventListener('input',render); render();
}

/* 할인 계산기 */
function initDiscount(){
const ids=['price','discount-rate','coupon','shipping'];
if(!$('#price')) return;
function render(){
const price=+$('#price').value||0, rate=Math.min(100,Math.max(0,+$('#discount-rate').value||0));
const coupon=+$('#coupon').value||0, shipping=+$('#shipping').value||0;
const afterRate=price*(1-rate/100);
const final=Math.max(0,afterRate-coupon)+shipping;
const saved=Math.max(0,price+shipping-final);
$('#discount-final').textContent=money(final);
$('#discount-saved').textContent=money(saved);
$('#discount-effective').textContent=price? (saved/(price+shipping)*100).toFixed(1)+'%':'0%';
$('#discount-detail').textContent=`할인 후 ${money(afterRate)}에서 쿠폰 ${money(coupon)}을 빼고 배송비 ${money(shipping)}을 더했어요.`;
}
ids.forEach(id=>$('#'+id).addEventListener('input',render)); render();
}

/* 이미지 압축 */
function initImage(){
const file=$('#image-file'); if(!file) return;
let img=null, originalSize=0, resultUrl='';
const run=$('#image-run'), download=$('#image-download');
file.addEventListener('change',()=>{
const f=file.files[0]; if(!f) return;
originalSize=f.size;
const url=URL.createObjectURL(f); img=new Image();
img.onload=()=>{
const orig=$('#image-original'); orig.src=url; orig.hidden=false;
const res=$('#image-result'); res.removeAttribute('src'); res.hidden=true;
$('#image-result-info').textContent=''; download.hidden=true;
$('#image-info').textContent=`원본 ${img.naturalWidth}×${img.naturalHeight}px · ${(f.size/1024).toFixed(1)}KB`;
run.disabled=false;
};
img.src=url;
});
run.addEventListener('click',()=>{
if(!img) return;
const maxWidth=+$('#image-width').value||1600;
const quality=(+$('#image-quality').value||80)/100;
const type=$('#image-format').value;
const scale=Math.min(1,maxWidth/img.naturalWidth);
const canvas=document.createElement('canvas');
canvas.width=Math.round(img.naturalWidth*scale);
canvas.height=Math.round(img.naturalHeight*scale);
const ctx=canvas.getContext('2d');
if(type==='image/jpeg'){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);}
ctx.drawImage(img,0,0,canvas.width,canvas.height);
canvas.toBlob(blob=>{
if(resultUrl) URL.revokeObjectURL(resultUrl);
resultUrl=URL.createObjectURL(blob);
const resImg=$('#image-result'); resImg.src=resultUrl; resImg.hidden=false;
const ext=type==='image/png'?'png':type==='image/webp'?'webp':'jpg';
download.href=resultUrl; download.download='gussitool-image.'+ext; download.hidden=false;
const saved=originalSize? Math.max(0,(1-blob.size/originalSize)*100):0;
$('#image-result-info').textContent=`결과 ${canvas.width}×${canvas.height}px · ${(blob.size/1024).toFixed(1)}KB · 원본보다 ${saved.toFixed(1)}% 작아요`;
},type,quality);
});
}

/* QR코드 */
function initQr(){
const input=$('#qr-input'); if(!input||typeof qrcode==='undefined') return;
let dataUrl='';
function render(){
const text=input.value.trim();
const box=$('#qr-box'), download=$('#qr-download');
if(!text){ box.innerHTML='<span class="small">링크나 글자를 입력해 주세요.</span>'; download.hidden=true; return;}
try{
const qr=qrcode(0,'M'); qr.addData(text); qr.make();
const count=qr.getModuleCount(), size=320, cell=Math.floor(size/count), canvasSize=cell*count;
const canvas=document.createElement('canvas'); canvas.width=canvas.height=canvasSize;
const ctx=canvas.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvasSize,canvasSize);
ctx.fillStyle='#263238';
for(let r=0;r<count;r++) for(let c=0;c<count;c++) if(qr.isDark(r,c)) ctx.fillRect(c*cell,r*cell,cell,cell);
box.innerHTML=''; canvas.className='preview'; box.appendChild(canvas);
dataUrl=canvas.toDataURL('image/png');
download.href=dataUrl; download.hidden=false;
}catch(e){
box.innerHTML='<span class="small">내용이 너무 길어요. 짧게 줄여 주세요.</span>'; download.hidden=true;
}
}
input.addEventListener('input',render); render();
}

/* 날짜 계산기 */
function parseDate(v){ const [y,m,d]=v.split('-').map(Number); return new Date(y,m-1,d);}
function initDate(){
if(!$('#date-start')) return;
const today=new Date(); const iso=d=>d.toISOString().slice(0,10);
$('#date-start').value=iso(today); $('#date-end').value=iso(today); $('#dday-target').value=iso(today);
function render(){
const s=parseDate($('#date-start').value), e=parseDate($('#date-end').value);
const diff=Math.round((e-s)/86400000);
$('#date-diff').textContent=fmt(Math.abs(diff))+'일';
$('#date-diff-detail').textContent=diff===0?'같은 날짜예요.':diff>0?`시작일에서 ${fmt(diff)}일 뒤예요.`:`시작일보다 ${fmt(-diff)}일 전이에요.`;
const target=parseDate($('#dday-target').value);
const base=new Date(today.getFullYear(),today.getMonth(),today.getDate());
const dd=Math.round((target-base)/86400000);
$('#dday-result').textContent=dd===0?'D-Day':dd>0?'D-'+fmt(dd):'D+'+fmt(-dd);
const birthVal=$('#birth-date').value;
if(birthVal){
const b=parseDate(birthVal); let age=base.getFullYear()-b.getFullYear();
if(base<new Date(base.getFullYear(),b.getMonth(),b.getDate())) age--;
$('#age-result').textContent=fmt(age)+'세';
}
}
['date-start','date-end','dday-target','birth-date'].forEach(id=>$('#'+id).addEventListener('input',render));
render();
}

/* 단위 변환기 */
function initUnit(){
const kind=$('#unit-kind'); if(!kind) return;
const UNITS={
length:{cm:['cm',1],inch:['인치',2.54],ft:['피트',30.48],m:['m',100]},
weight:{kg:['kg',1],lb:['파운드',0.45359237],oz:['온스',0.0283495231],g:['g',0.001]},
area:{pyeong:['평',1],m2:['㎡',0.3025]},
temp:{c:['섭씨(℃)',null],f:['화씨(℉)',null]}
};
const from=$('#unit-from'), to=$('#unit-to'), val=$('#unit-value');
function fill(){
const units=UNITS[kind.value];
from.innerHTML=to.innerHTML='';
Object.entries(units).forEach(([k,[label]])=>{
from.add(new Option(label,k)); to.add(new Option(label,k));
});
to.selectedIndex=1;
}
function convert(v,f,t){
if(kind.value==='temp'){
const c=f==='c'?v:(v-32)*5/9;
return t==='c'?c:c*9/5+32;
}
return v*UNITS[kind.value][f][1]/UNITS[kind.value][t][1];
}
function render(){
const v=parseFloat(val.value);
if(isNaN(v)){ $('#unit-result').textContent='-'; return; }
const r=convert(v,from.value,to.value);
const fl=UNITS[kind.value][from.value][0], tl=UNITS[kind.value][to.value][0];
$('#unit-result').textContent=`${fmt(v)}${fl} = ${r.toLocaleString('ko-KR',{maximumFractionDigits:4})}${tl}`;
$('#unit-detail').textContent='아래에서 다른 단위로 바꾼 값도 한 번에 볼 수 있어요.';
$('#unit-all').innerHTML=Object.entries(UNITS[kind.value]).map(([k,[label]])=>
`<div class="stat"><b>${convert(v,from.value,k).toLocaleString('ko-KR',{maximumFractionDigits:4})}</b><span>${label}</span></div>`).join('');
}
kind.addEventListener('change',()=>{fill();render();});
[from,to,val].forEach(el=>el.addEventListener('input',render));
fill(); render();
}

/* 주황 키 규칙: ?k=이름(도구 바로 열기) > ?k=번호 > 마지막에 쓴 도구 > 글자수 세기(1) */
const TOOL_NAMES={charcount:'character-count',date:'date-calculator',qr:'qr-code',special:'special-characters',discount:'discount-rate-calculator',photo:'photo-size-reducer',instafont:'insta-font',unit:'unit-converter'};
const TOOL_KEYS={'character-count':'1','date-calculator':'2','qr-code':'3','special-characters':'4','discount-rate-calculator':'5','photo-size-reducer':'6','insta-font':'7','unit-converter':'8'};
function rememberTool(){
const m=location.pathname.match(/tools\/([a-z-]+)\.html$/);
if(m&&TOOL_KEYS[m[1]]){ try{ localStorage.setItem('gussitool-last-tool',TOOL_KEYS[m[1]]); }catch(e){} }
}
function initEnterKey(){
const board=$('.board'); if(!board) return;
const valid=v=>/^[1-8]$/.test(v||'');
let target='1', reason='';
const fromLink=new URLSearchParams(location.search).get('k');
if(fromLink&&TOOL_NAMES[fromLink]){ location.replace('tools/'+TOOL_NAMES[fromLink]+'.html'); return; }
let saved=''; try{ saved=localStorage.getItem('gussitool-last-tool')||''; }catch(e){}
if(valid(fromLink)){ target=fromLink; reason='블로그에서 고른 도구'; }
else if(valid(saved)){ target=saved; reason='지난번에 쓴 도구'; }
$$('.key[data-k]',board).forEach(k=>k.classList.toggle('enter',k.dataset.k===target));
if(reason){
const key=$(`.key[data-k="${target}"]`,board);
const tag=document.createElement('span'); tag.className='reason'; tag.textContent=reason;
key.querySelector('div').appendChild(tag);
}
}

/* 첫 화면 숫자 키 단축키 */
function initKeyShortcut(){
if(!$('.key[data-k]')) return;
document.addEventListener('keydown',e=>{
if(e.ctrlKey||e.altKey||e.metaKey) return;
if(e.target.matches('input,textarea,select,[contenteditable]')) return;
const k=document.querySelector(`.key[data-k="${e.key}"]`);
if(!k) return;
k.classList.add('press');
setTimeout(()=>{k.classList.remove('press');k.click()},120);
});
}

document.addEventListener('DOMContentLoaded',()=>{
rememberTool(); initEnterKey(); initKeyShortcut();
initSpecial(); initFont(); initLineBreak(); initCount();
initDiscount(); initImage(); initUnit(); initQr(); initDate(); bindCopyButtons();
});
