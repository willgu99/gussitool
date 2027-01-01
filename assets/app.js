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
let copied=false;
try{ await navigator.clipboard.writeText(text); copied=true; }
catch(e){
const ta=document.createElement('textarea');
try{
ta.value=text; document.body.appendChild(ta);
ta.select(); copied=document.execCommand('copy')===true;
}catch(e){ copied=false; }
finally{ ta.remove(); }
}
toast(copied?'복사했어요':'복사하지 못했어요. 길게 눌러 복사해 주세요.');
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
const hearts='♥ ♡ ❤ 💛 💚 💙 💜 🖤 🤍', stars='★ ☆ ✦ ✧ ✶ ✷ ✸ ✹ ✺';
const data={
'자주 쓰는 기호':'★ ☆ ♥ ♡ ✓ ✔ ✕ ● ○ ■ □ ▲ △ ◆ ◇ → ← ↑ ↓ ↔ ⇒ ※ ‼ ⁉',
'하트와 별':hearts+' '+stars,
'화살표':'→ ← ↑ ↓ ↔ ↕ ⇒ ⇐ ⇑ ⇓ ➜ ➤ ➔ ➙ ➚ ➘ ↪ ↩ ⤴ ⤵',
'체크와 표시':'✓ ✔ ☑ ✕ ✖ ✗ ☒ ☐ ☀ ☁ ☂ ☃ ♨ ♪ ♫ ☎ ✉ ✂ ✎',
'숫자 원문자':'① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮ ⑯ ⑰ ⑱ ⑲ ⑳',
'괄호와 꾸밈':' 『 』 「 」 《 》 〈 〉 〔 〕 ❰ ❱ ❲ ❳ ✿ ❀ ❁ ❃ ❋',
'화폐와 단위':'₩ $ € ¥ £ ¢ ℃ ℉ ㎡ ㎢ ㎏ ㎝ ㎜ ㎞ ㏄ ℓ % ‰',
'수학 기호':'+ − × ÷ = ≠ < > ≤ ≥ ± ∞ √ π ∑ ∏ ∫ ∂ ∆ ∇ ∈ ∉'
};
const only=box.dataset.category;
if(only==='하트') data[only]=hearts;
if(only==='별') data[only]=stars;
Object.entries(data).forEach(([name,chars])=>{
if(only&&name!==only) return;
const sec=document.createElement('section'); sec.className='category';
sec.innerHTML=`<h2>${name}</h2><div class="chars"></div>`;
const grid=$('.chars',sec);
chars.trim().split(/\s+/).filter(Boolean).forEach(ch=>{
const b=document.createElement('button'); b.type='button'; b.className='char-btn';
b.textContent=ch; b.title=ch+' 복사'; b.setAttribute('aria-label',ch+' 복사');
b.addEventListener('click',()=>copyText(ch)); grid.appendChild(b);
});
box.appendChild(sec);
});
}

/* 인스타 글씨체 */
function mapRange(text, upperStart, lowerStart, digitStart, exceptions={}){
return [...text].map(ch=>{
if(exceptions[ch]) return exceptions[ch];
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
['기울임',t=>mapRange(t,0x1D434,0x1D44E,null,{h:'ℎ'})],
['굵은 기울임',t=>mapRange(t,0x1D468,0x1D482,null)],
['필기체',t=>mapRange(t,0x1D49C,0x1D4B6,null,{B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'})],
['이중선',t=>mapRange(t,0x1D538,0x1D552,0x1D7D8,{C:'ℂ',H:'ℍ',N:'ℕ',P:'ℙ',Q:'ℚ',R:'ℝ',Z:'ℤ'})],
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
// 할인율을 분수로 읽어 0.5원 경계에서 소수 오차를 피한다.
function decimal(id){
const input=$('#'+id), raw=input.value.replace(/^(\d{1,3}(?:,\d{3})+)(?=\.|$)/, group=>group.replaceAll(',', ''));
if(input.validity?.badInput||(!raw&&id==='price')) return null;
const match=(raw||'0').match(/^(\d*)(?:\.(\d+))?(?:e([+-]?\d+))?$/i);
if(!match||raw.length>400||!Number.isFinite(Number(raw))) return null;
const [,whole,fraction='',power='0']=match;
const scale=fraction.length-Number(power);
if(Math.abs(scale)>400) return null;
return [BigInt(whole+fraction)*10n**BigInt(Math.max(0,-scale)),10n**BigInt(Math.max(0,scale))];
}
function amount(id){
const pair=decimal(id);
if(!pair||pair[0]%pair[1]) return NaN;
return Number(pair[0]/pair[1]);
}
const detail=$('#discount-detail');
function breakdown(values){
  if(!$('#after-rate')) return;
  detail.hidden=!!values;
  ['after-rate','used-coupon','delivery'].forEach((id,i)=>{
    $('#'+id).textContent=values?values[i]:'—';
  });
}
function warn(message){
breakdown(null);
$('#discount-final').textContent=$('#discount-saved').textContent=$('#discount-effective').textContent='-';
$('#discount-detail').textContent=message;
}
const price=amount('price'), coupon=amount('coupon'), shipping=amount('shipping');
if(!$('#price').value) return warn('원래 가격을 입력해 주세요.');
if(![price,coupon,shipping,price+shipping].every(Number.isSafeInteger))
return warn('금액은 0원 이상으로 원 단위까지 입력해 주세요. 너무 큰 금액은 계산할 수 없어요.');
const rate=decimal('discount-rate');
if(!rate||rate[0]>100n*rate[1]) return warn('할인율은 0~100%로 입력해 주세요.');
const total=100n*rate[1];
const afterRate=Number((BigInt(price)*(total-rate[0])+total/2n)/total);
const used=Math.min(afterRate,coupon);
const product=afterRate-used, final=product+shipping, saved=price-product;
breakdown([money(afterRate),'−'+money(used),'+'+money(shipping)]);
$('#discount-final').textContent=money(final);
$('#discount-saved').textContent=money(saved);
$('#discount-effective').textContent=price? (saved/(price+shipping)*100).toFixed(1)+'%':'0%';
$('#discount-detail').textContent=`할인 후 ${money(afterRate)}에서 쿠폰 ${money(used)}을 빼고 배송비 ${money(shipping)}을 더했어요.`;
}
const form=$('#price').form;
function fitReceipt(){
  if(!form) return;
  for(const id of ids){
    const input=$('#'+id);
    input.style.fontSize='';
    input.style.paddingInlineStart='';
    if(input.scrollWidth>input.clientWidth){
      input.style.paddingInlineStart='2px';
      let size=16;
      while(size>10 && input.scrollWidth>input.clientWidth)
        input.style.fontSize=(size-=0.5)+'px';
    }
  }
  for(const id of ['discount-final','discount-saved']){
    const node=$('#'+id);
    node.style.fontSize='';
    node.style.whiteSpace='nowrap';
    let size=parseFloat(getComputedStyle(node).fontSize);
    while(size>13 && node.scrollWidth>node.clientWidth) node.style.fontSize=--size+'px';
    node.style.whiteSpace='';
  }
}
function update(){ render(); fitReceipt(); }
ids.forEach(id=>{
  const field=$('#'+id);
  field.addEventListener('input',update);
  if(!form || id==='discount-rate') return;
  field.addEventListener('focus',()=>{
    if(/^\d{1,3}(,\d{3})+$/.test(field.value)) field.value=field.value.replaceAll(',','');
    fitReceipt();
    field.select();
  });
  field.addEventListener('blur',()=>{
    if(/^\d+$/.test(field.value) && Number.isSafeInteger(+field.value))
      field.value=Number(field.value).toLocaleString('ko-KR');
    fitReceipt();
  });
});
if(form){
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('reset',()=>setTimeout(update,0));
  window.addEventListener('resize',fitReceipt);
  document.fonts.ready.then(fitReceipt);
}
update();

}

/* 이미지 압축 */
function initImage(){
const file=$('#image-file'); if(!file) return;
let img=null, originalSize=0, sourceUrl='', resultUrl='', job=0;
const run=$('#image-run'), download=$('#image-download');
const orig=$('#image-original'), res=$('#image-result'), info=$('#image-result-info');
function clearResult(message=''){
job++;
if(resultUrl) URL.revokeObjectURL(resultUrl);
resultUrl='';
res.removeAttribute('src'); download.removeAttribute('href');
res.hidden=download.hidden=true;
info.textContent=message;
}
function reset(){
clearResult();
if(sourceUrl) URL.revokeObjectURL(sourceUrl);
sourceUrl=''; img=null; run.disabled=true;
orig.removeAttribute('src'); orig.hidden=true;
$('#image-info').textContent='';
}
window.addEventListener('pagehide',e=>{if(!e.persisted) reset();});
file.addEventListener('change',()=>{
reset();
const f=file.files[0]; if(!f) return;
const next=new Image();
img=next;
next.onerror=()=>{
if(img!==next) return;
reset(); info.textContent='사진을 읽지 못했어요. 다른 사진을 골라 주세요.';
};
next.onload=()=>{
if(img!==next) return;
if(!next.naturalWidth||!next.naturalHeight) return next.onerror();
originalSize=f.size;
orig.src=sourceUrl; orig.hidden=false;
$('#image-info').textContent=`원본 ${next.naturalWidth}×${next.naturalHeight}px · ${(f.size/1024).toFixed(1)}KB`;
run.disabled=false;
};
try{ sourceUrl=URL.createObjectURL(f); next.src=sourceUrl; }
catch(e){ next.onerror(); }
});
run.addEventListener('click',()=>{
if(!img||run.disabled) return;
clearResult();
const current=job;
const maxWidth=Number($('#image-width').value), quality=Number($('#image-quality').value);
if(!Number.isInteger(maxWidth)||maxWidth<100||maxWidth>16384)
return clearResult('가로 폭은 100~16,384픽셀 사이의 정수로 입력해 주세요.');
if(!(quality>=10&&quality<=100)) return clearResult('품질은 10~100%로 입력해 주세요.');
const type=$('#image-format').value;
const failed='사진을 만들지 못했어요. 폭을 줄이거나 다른 사진을 골라 주세요.';
try{
const canvas=document.createElement('canvas');
canvas.width=Math.min(maxWidth,img.naturalWidth);
canvas.height=Math.max(1,Math.round(img.naturalHeight*canvas.width/img.naturalWidth));
const ctx=canvas.getContext('2d');
if(type==='image/jpeg'){ ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);}
ctx.drawImage(img,0,0,canvas.width,canvas.height);
canvas.toBlob(blob=>{
if(current!==job) return;
const ext={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[blob?.type];
if(!blob?.size||!ext) return clearResult(failed);
try{
resultUrl=URL.createObjectURL(blob);
res.src=resultUrl; res.hidden=false;
download.href=resultUrl; download.download='gussitool-image.'+ext; download.hidden=false;
const diff=blob.size-originalSize;
const change=diff===0?'원본과 같아요':originalSize?`원본보다 ${(Math.abs(diff)*100/originalSize).toFixed(1)}% ${diff>0?'커요':'작아요'}`:'';
info.textContent=`결과 ${canvas.width}×${canvas.height}px · ${(blob.size/1024).toFixed(1)}KB · ${change}`;
}catch(e){ clearResult(failed); }
},type,quality/100);
}catch(e){ clearResult(failed); }
});
}

/* QR코드 */
function initQr(){
const input=$('#qr-input'); if(!input||typeof qrcode==='undefined') return;
qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];
function render(){
const text=input.value;
const box=$('#qr-box'), download=$('#qr-download');
if(!text.trim()){ box.innerHTML='<span class="small">링크나 글자를 입력해 주세요.</span>'; download.hidden=true; return;}
try{
const qr=qrcode(0,'M'); qr.addData(text); qr.make();
const count=qr.getModuleCount(), side=count+8, cell=Math.floor(320/side), canvasSize=cell*side;
const canvas=document.createElement('canvas'); canvas.width=canvas.height=canvasSize;
const ctx=canvas.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvasSize,canvasSize);
ctx.fillStyle='#263238';
for(let r=0;r<count;r++) for(let c=0;c<count;c++) if(qr.isDark(r,c)) ctx.fillRect((c+4)*cell,(r+4)*cell,cell,cell);
box.innerHTML=''; canvas.className='preview'; box.appendChild(canvas);
download.href=canvas.toDataURL('image/png');
download.hidden=false;
}catch(e){
box.innerHTML='<span class="small">내용이 너무 길어요. 짧게 줄여 주세요.</span>'; download.hidden=true;
}
}
input.addEventListener('input',render); render();
}

/* 날짜 계산기 */
function parseDate(v){
if(!v) return null;
const [y,m,d]=v.split('-').map(Number);
const date=new Date(0); date.setUTCFullYear(y,m-1,d);
return Number.isFinite(date.getTime())?date:null;
}
function initDate(){
if(!$('#date-start')) return;
function localDay(){
const d=new Date(), pad=n=>String(n).padStart(2,'0');
return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
let today=localDay();
const defaults=new Set(['date-start','date-end','dday-target']);
defaults.forEach(id=>$('#'+id).value=today);
function render(){
const current=localDay();
if(today!==current){
today=current;
defaults.forEach(id=>$('#'+id).value=today);
}
const s=parseDate($('#date-start').value), e=parseDate($('#date-end').value);
const prompt='날짜를 입력해 주세요.';
if(!s||!e){
$('#date-diff').textContent=prompt;
$('#date-diff-detail').textContent='';
}else{
const diff=(e-s)/86400000;
$('#date-diff').textContent=fmt(Math.abs(diff))+'일';
$('#date-diff-detail').textContent=diff===0?'같은 날짜예요.':diff>0?`시작일에서 ${fmt(diff)}일 뒤예요.`:`시작일보다 ${fmt(-diff)}일 전이에요.`;
}
const target=parseDate($('#dday-target').value), base=parseDate(today);
const dd=(target-base)/86400000;
$('#dday-result').textContent=!target?prompt:dd===0?'D-Day':dd>0?'D-'+fmt(dd):'D+'+fmt(-dd);
const b=parseDate($('#birth-date').value), ageResult=$('#age-result');
if(!b) ageResult.textContent='생년월일을 입력해 주세요.';
else if(b>base) ageResult.textContent='오늘이나 이전 날짜를 입력해 주세요.';
else{
let age=base.getUTCFullYear()-b.getUTCFullYear();
if(base.getUTCMonth()<b.getUTCMonth()||(base.getUTCMonth()===b.getUTCMonth()&&base.getUTCDate()<b.getUTCDate())) age--;
ageResult.textContent=fmt(age)+'세';
}
}
[...defaults,'birth-date'].forEach(id=>$('#'+id).addEventListener('input',()=>{defaults.delete(id); render();}));
document.addEventListener('visibilitychange',render);
window.addEventListener('pageshow',render);
window.addEventListener('focus',render);
render();
}

/* 단위 변환기 */
function initUnit(){
const kind=$('#unit-kind'); if(!kind) return;
const UNITS={
length:{cm:['cm',1],inch:['인치',2.54],ft:['피트',30.48],m:['m',100]},
weight:{kg:['kg',1],lb:['파운드',0.45359237],oz:['온스',0.028349523125],g:['g',0.001]},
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
if(f===t) return v;
if(kind.value==='temp'){
const c=f==='c'?v:(v-32)*5/9;
return t==='c'?c:c*9/5+32;
}
return v*UNITS[kind.value][f][1]/UNITS[kind.value][t][1];
}
function render(){
const v=Number(val.value), result=$('#unit-result'), detail=$('#unit-detail'), all=$('#unit-all');
const units=UNITS[kind.value];
result.textContent=detail.textContent=all.innerHTML='';
if(val.validity?.badInput){ result.textContent='계산할 수 있는 숫자를 입력해 주세요.'; return; }
if(!val.value) return;
const values=Object.keys(units).map(k=>[k,convert(v,from.value,k)]);
if(!Number.isFinite(v)||values.some(([,n])=>!Number.isFinite(n))){
result.textContent='값이 너무 커요. 더 작은 값을 입력해 주세요.'; return;
}
function display(k,n){
const a=Math.abs(n);
if(k===from.value) return n.toLocaleString('ko-KR',{maximumFractionDigits:20});
if(a!==0&&a<1e-9) return n.toExponential(3);
return n.toLocaleString('ko-KR',a<1?{maximumSignificantDigits:5}:{maximumFractionDigits:4});
}
result.textContent=`${display(from.value,v)}${units[from.value][0]} = ${display(to.value,convert(v,from.value,to.value))}${units[to.value][0]}`;
detail.textContent='아래에서 다른 단위로 바꾼 값도 한 번에 볼 수 있어요.';
all.innerHTML=values.map(([k,n])=>
`<div class="stat"><b>${display(k,n)}</b><span>${units[k][0]}</span></div>`).join('');
}
kind.addEventListener('change',()=>{fill();render();});
[from,to,val].forEach(el=>el.addEventListener('input',render));
fill(); render();
}

/* 주황 키 규칙: ?k=이름(도구 바로 열기) > ?k=번호 > 마지막에 쓴 도구 > 글자수 세기(1) */
const TOOL_NAMES={charcount:'character-count',date:'date-calculator',qr:'qr-code',special:'special-characters',discount:'discount-rate-calculator',photo:'photo-size-reducer',instafont:'insta-font',unit:'unit-converter',ott:'ott-receipt'};
const TOOL_KEYS={'character-count':'1','date-calculator':'2','qr-code':'3','special-characters':'4','discount-rate-calculator':'5','photo-size-reducer':'6','insta-font':'7','unit-converter':'8','ott-receipt':'9'};
function rememberTool(){
const m=location.pathname.match(/tools\/([a-z-]+)\.html$/);
if(m&&TOOL_KEYS[m[1]]){ try{ localStorage.setItem('gussitool-last-tool',TOOL_KEYS[m[1]]); }catch(e){} }
}
function initEnterKey(){
const board=$('.board'); if(!board) return;
const valid=v=>/^[1-9]$/.test(v||'');
let target='1', reason='';
const fromLink=new URLSearchParams(location.search).get('k');
if(fromLink&&Object.prototype.hasOwnProperty.call(TOOL_NAMES,fromLink)){ location.replace('tools/'+TOOL_NAMES[fromLink]+'.html'); return; }
let saved=''; try{ saved=localStorage.getItem('gussitool-last-tool')||''; }catch(e){}
if(valid(fromLink)){ target=fromLink; reason='블로그에서 고른 도구'; }
else if(valid(saved)){ target=saved; reason='최근 사용'; }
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
initDiscount(); initImage(); initUnit(); initQr(); initDate(); initOtt(); bindCopyButtons();
});

/* OTT 본전 영수증 */
function ottGrade(perHour){
if(perHour<=2000) return {grade:'S급', word:'본전회수', stampWord:'본전회수', note:'구독료 제대로 뽑으셨네요'};
if(perHour<=3500) return {grade:'A급', word:'알차게 봄', stampWord:'알차게봄', note:'알차게 잘 보셨네요'};
if(perHour<=6000) return {grade:'B급', word:'본전방어', stampWord:'본전방어', note:'본전은 지키셨네요'};
if(perHour<=10000) return {grade:'C급', word:'분발필요', stampWord:'분발필요', note:'조금 더 보면 본전이에요'};
return {grade:'기부왕', word:'등극', stampGrade:'기부', stampWord:'후원왕', note:'넷플릭스에 기부하셨네요'};
}
function parseCsvRows(text){
const rows=[]; let row=[], cur='', quoted=false;
for(let i=0;i<text.length;i++){
const c=text[i];
if(quoted){
if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else quoted=false; }
else cur+=c;
}else if(c==='"') quoted=true;
else if(c===','){ row.push(cur); cur=''; }
else if(c==='\n'||c==='\r'){
if(c==='\r'&&text[i+1]==='\n') i++;
row.push(cur); cur='';
if(row.some(v=>v.trim()!=='')) rows.push(row);
row=[];
}else cur+=c;
}
row.push(cur);
if(row.some(v=>v.trim()!=='')) rows.push(row);
return rows;
}
function parseCsvDate(v){
if(!v) return null;
v=v.trim();
let m=v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
if(m) return new Date(+m[1],+m[2]-1,+m[3]);
m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
if(m){ let y=+m[3]; if(y<100) y+=2000; return new Date(y,+m[1]-1,+m[2]); }
return null;
}
function initOtt(){
const receipt=$('#ott-receipt'); if(!receipt) return;
let mode='quick', csvData=null, current=null;
const planLabel={7000:'광고형 월 7,000원',13500:'스탠다드 월 13,500원',17000:'프리미엄 월 17,000원'};
function planOf(prefix){
const sel=$(prefix+'plan'), wrap=$(prefix+'custom-wrap'), custom=$(prefix+'custom-price');
wrap.hidden=sel.value!=='custom';
if(sel.value==='custom'){ const p=Math.max(0,+custom.value||0); return {price:p,label:'월 '+money(p)}; }
return {price:+sel.value,label:planLabel[sel.value]};
}
function render(){
const avgMin=Math.max(1,+$('#ott-avg-min').value||45);
let plan, months, episodes;
if(mode==='quick'){
plan=planOf('#ott-');
months=Math.max(1,+$('#ott-months').value||1);
episodes=Math.max(0,(+$('#ott-per-month').value||0))*months;
}else{
plan=planOf('#ott-csv-');
months=Math.max(1,+$('#ott-csv-months').value||1);
episodes=csvData?csvData.episodes:0;
}
const total=plan.price*months;
const hours=episodes*avgMin/60;
const perEpisode=episodes>0?total/episodes:0;
const perHour=hours>0?total/hours:0;
const g=episodes>0?ottGrade(perHour):null;
current={planLabel:plan.label,months,total,episodes,hours,perEpisode,perHour,avgMin,grade:g};
$('#r-plan').textContent=plan.label;
$('#r-months').textContent=fmt(months)+'개월';
$('#r-total').textContent=money(total);
$('#r-episodes').textContent=fmt(episodes)+'편';
$('#r-hours').textContent='약 '+fmt(hours)+'시간';
$('#r-per-episode').textContent=episodes>0?money(perEpisode):'-';
$('#r-per-hour').textContent=episodes>0?money(perHour):'-';
$('#r-grade').textContent=g?g.grade+' '+g.word:'-';
$('#r-grade-note').textContent=g?g.note:(mode==='csv'&&!csvData?'시청기록 CSV 파일을 골라 주세요':'본 편수를 넣어 주세요');
$('#r-stamp-grade').textContent=g?(g.stampGrade||g.grade):'-';
$('#r-stamp-word').textContent=g?(g.stampWord||g.word):'';
$('#r-avg').textContent=fmt(avgMin);
}
$$('[data-ott-mode]').forEach(btn=>btn.addEventListener('click',()=>{
mode=btn.dataset.ottMode;
$$('[data-ott-mode]').forEach(b=>b.classList.toggle('active',b===btn));
$('#ott-quick').hidden=mode!=='quick';
$('#ott-csv').hidden=mode!=='csv';
render();
}));
['#ott-plan','#ott-custom-price','#ott-per-month','#ott-months','#ott-csv-plan','#ott-csv-custom-price','#ott-csv-months','#ott-avg-min']
.forEach(s=>{ const el=$(s); el.addEventListener('input',render); el.addEventListener('change',render); });
$('#ott-file').addEventListener('change',async e=>{
const file=e.target.files[0]; const info=$('#ott-csv-info');
if(!file) return;
try{
const text=await file.text();
const rows=parseCsvRows(text.replace(/^\uFEFF/,''));
if(rows.length<2) throw new Error('empty');
const head=rows[0].map(h=>h.trim().toLowerCase());
let ti=head.findIndex(h=>h==='title'||h.includes('제목'));
let di=head.findIndex(h=>h==='date'||h.includes('날짜')||h.includes('시청'));
if(ti<0) ti=0;
const titles=new Map(), monthsSet=new Set(); let episodes=0, min=null, max=null;
rows.slice(1).forEach(r=>{
const title=(r[ti]||'').trim(); if(!title) return;
episodes++; titles.set(title,(titles.get(title)||0)+1);
const d=di>=0?parseCsvDate(r[di]):null;
if(d&&!isNaN(d)){ monthsSet.add(d.getFullYear()+'-'+d.getMonth()); if(!min||d<min)min=d; if(!max||d>max)max=d; }
});
if(episodes===0) throw new Error('empty');
csvData={episodes};
const monthCount=Math.max(1,monthsSet.size);
$('#ott-csv-months').value=monthCount;
const top=[...titles.entries()].sort((a,b)=>b[1]-a[1])[0];
const fmtDate=d=>d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate();
info.textContent='시청기록 '+fmt(episodes)+'편을 읽었어요.'
+(min?' 기간 '+fmtDate(min)+' ~ '+fmtDate(max)+', 기록이 있는 달 '+fmt(monthCount)+'개월로 결제 개월을 채웠어요. 실제 결제 개월과 다르면 바꿔 주세요.':'')
+(top&&top[1]>1?' 가장 많이 본 기록은 「'+top[0]+'」 '+fmt(top[1])+'편이에요.':'');
}catch(err){
csvData=null;
info.textContent='파일을 읽지 못했어요. 넷플릭스 시청기록 CSV 파일인지 확인해 주세요.';
}
render();
});
$('#ott-save').addEventListener('click',async()=>{
if(!current||current.episodes<=0){ toast('먼저 편수를 넣어 영수증을 만들어 주세요'); return; }
await document.fonts.ready;
const W=1080,H=1350,c=document.createElement('canvas'); c.width=W; c.height=H;
const x=c.getContext('2d');
x.fillStyle='#FFE7D8'; x.fillRect(0,0,W,H);
const x0=150,x1=930,y0=70,y1=1305,step=26;
x.beginPath();
for(let px=x0;px<=x1;px+=step){ const py=y0+(((px/step)|0)%2?14:0); px===x0?x.moveTo(px,py):x.lineTo(px,py); }
x.lineTo(x1,y1);
for(let px=x1;px>=x0;px-=step){ x.lineTo(px,y1-(((px/step)|0)%2?14:0)); }
x.closePath(); x.fillStyle='#FFFDF8'; x.fill();
const INK='#2B2420',GRAY='#8A8078',OR='#F26B1D',DOR='#B9490C',cx=W/2;
const F=(w,s)=>w+' '+s+'px Paperlogy, sans-serif';
const center=(y,t,f,col)=>{x.font=f;x.fillStyle=col||INK;x.textAlign='center';x.fillText(t,cx,y);};
const row=(y,l,r,f,lc,rc)=>{x.font=f;x.textAlign='left';x.fillStyle=lc||GRAY;x.fillText(l,x0+70,y);x.textAlign='right';x.fillStyle=rc||INK;x.fillText(r,x1-70,y);};
const dash=y=>{x.strokeStyle='#D8CDC4';x.lineWidth=3;x.setLineDash([14,12]);x.beginPath();x.moveTo(x0+70,y);x.lineTo(x1-70,y);x.stroke();x.setLineDash([]);};
center(200,'OTT 본전 영수증',F(800,64));
center(258,'내 구독료 본전 뽑았을까?',F(600,34),GRAY);
dash(300);
let y=360;
[['요금제',current.planLabel],['결제 기간',fmt(current.months)+'개월'],['총 구독료',money(current.total)],
['시청 편수',fmt(current.episodes)+'편'],['시청 시간','약 '+fmt(current.hours)+'시간']]
.forEach(([l,r])=>{row(y,l,r,F(600,38));y+=64;});
dash(y-25); y+=35;
row(y,'1편당',money(current.perEpisode),F(700,46),INK,DOR); y+=70;
row(y,'시간당',money(current.perHour),F(700,46),INK,DOR); y+=55;
dash(y); y+=60;
center(y,'본전 등급',F(600,34),GRAY); y+=90;
center(y,current.grade.grade+' '+current.grade.word,F(800,88),OR); y+=70;
center(y,current.grade.note,F(600,36)); y+=55;
dash(y); y+=50;
center(y,'구씨툴에서 만들었어요 · willgu99.github.io/gussitool',F(700,30),DOR); y+=45;
center(y,'시청 시간은 1편 평균 '+fmt(current.avgMin)+'분 기준 추정치예요',F(600,27),GRAY); y+=42;
center(y,'넷플릭스와 무관한 비공식 서비스예요',F(600,27),GRAY);
x.save(); x.translate(805,975); x.rotate(14*Math.PI/180);
x.strokeStyle='rgba(242,107,29,.85)'; x.lineWidth=9;
x.beginPath(); x.arc(0,0,102,0,Math.PI*2); x.stroke();
x.lineWidth=3; x.beginPath(); x.arc(0,0,84,0,Math.PI*2); x.stroke();
x.fillStyle='rgba(242,107,29,.9)'; x.textAlign='center';
x.font=F(800,58); x.fillText(current.grade.stampGrade||current.grade.grade,0,0);
x.font=F(700,32); x.fillText(current.grade.stampWord||current.grade.word,0,46);
x.restore();
c.toBlob(blob=>{
if(!blob){ toast('이미지를 만들지 못했어요'); return; }
const a=document.createElement('a');
a.href=URL.createObjectURL(blob); a.download='ott-receipt.png';
document.body.appendChild(a); a.click(); a.remove();
setTimeout(()=>URL.revokeObjectURL(a.href),4000);
toast('영수증 이미지를 저장했어요');
},'image/png');
});
render();
}
