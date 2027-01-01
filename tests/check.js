const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const app=read('assets/app.js'), qrLib=read('assets/qrcode.min.js');
let passed=0;
const eq=(actual,expected)=>{assert.deepEqual(actual,expected); passed++;};
const has=(actual,re)=>{assert.match(actual,re); passed++;};
class Element{
value=''; textContent=''; children=[]; dataset={}; events={};
classList={add(){},remove(){}};
addEventListener(event,fn){this.events[event]=fn;}
fire(event='input'){this.events[event]();}
append(...items){this.children.push(...items);}
appendChild(item){this.append(item);}
set innerHTML(html){this.html=html;this.children=[];}
get innerHTML(){return this.html;}
setAttribute(){}
removeAttribute(name){delete this[name];}
remove(){}
select(){}
add(option){this.append(option); if(this.children.length===1)this.selectedIndex=0;}
set selectedIndex(i){this.value=this.children[i].value;}
}
function setup(ids,extra={}){
const el=Object.fromEntries(ids.split(' ').map(id=>[id,new Element()]));
const document=new Element(), window=new Element();
document.querySelector=s=>el[s.slice(1)];
document.querySelectorAll=()=>[];
document.createElement=()=>new Element();
document.body=new Element();
const ctx=vm.createContext({document,window,URLSearchParams,Option:class{constructor(label,value){this.value=value;}},...extra});
vm.runInContext(app,ctx);
return {ctx,el,document,window};
}

// 1. 버전 1~3, M 단일 블록의 저장 그림에서 형식 정보와 바이트를 읽는다.
function decode(canvas){
const n=canvas.width/canvas.cell-8;
assert.ok([21,25,29].includes(n));
const dot=(r,c)=>canvas.pixels[(r+4)*canvas.cell][(c+4)*canvas.cell];
for(let r=-4;r<n+4;r++)for(let c=-4;c<n+4;c++)
if(r<0||r>=n||c<0||c>=n)assert.equal(dot(r,c),0);
const mask=((dot(8,2)<<2)|(dot(8,3)<<1)|dot(8,4))^5;
const bits=[];
for(let x=n-1,up=true;x>0;x-=2,up=!up){
if(x===6)x--;
for(let i=0;i<n;i++)for(let c=x;c>=x-1;c--){
const r=up?n-1-i:i;
if(r===6||c===6||(r<9&&c<9)||(r<9&&c>=n-8)||(r>=n-8&&c<9))continue;
if(n>21&&Math.abs(r-n+7)<=2&&Math.abs(c-n+7)<=2)continue;
const p=r*c;
const invert=[(r+c)%2,r%2,c%3,(r+c)%3,((r>>1)+Math.floor(c/3))%2,p%2+p%3,(p%2+p%3)%2,((r+c)%2+p%3)%2][mask]===0;
bits.push(dot(r,c)^invert);
}
}
const take=k=>parseInt(bits.splice(0,k).join(''),2);
assert.equal(take(4),4);
return Buffer.from(Array.from({length:take(8)},()=>take(8))).toString('utf8');
}
async function check(){
{
const {ctx,el,document}=setup('qr-input qr-box qr-download');
vm.runInContext(qrLib,ctx);
document.createElement=()=>({
getContext(){return this;},
fillRect(x,y,w,h){
if(this.fillStyle==='#fff')this.pixels=Array.from({length:h},()=>Array(w).fill(0));
else{this.cell=w;for(let i=y;i<y+h;i++)this.pixels[i].fill(1,x,x+w);}
},
toDataURL(){return this;}
});
ctx.initQr();
for(const value of ['한글','🙂','https://a.kr/한글?q=별',' hello 🌟 ']){
el['qr-input'].value=value;el['qr-input'].fire();
eq(decode(el['qr-download'].href),value);
}
el['qr-input'].value='가'.repeat(3000);el['qr-input'].fire();
eq(el['qr-download'].hidden,true);has(el['qr-box'].innerHTML,/너무 길어요/);
has(read('assets/style.css'),/\.qr-box \.preview\{border-radius:0/);
}

// 2. 한국 자정과 다음 날 복귀
{
process.env.TZ='Asia/Seoul';
let now='2026-12-25T15:01:00Z';
const {ctx,el,window,document}=setup('date-start date-end date-diff date-diff-detail dday-target dday-result birth-date age-result',{Date:class extends Date{constructor(v=now){super(v);}}});
ctx.initDate();
const set=(id,v)=>{el[id].value=v;el[id].fire();};
eq(el['date-start'].value,'2026-12-26');
eq(el['dday-result'].textContent,'D-Day');
set('birth-date','2000-12-27');eq(el['age-result'].textContent,'25세');
set('dday-target','2026-12-28');eq(el['dday-result'].textContent,'D-2');
now='2026-12-26T15:01:00Z';document.fire('visibilitychange');
eq(el['age-result'].textContent,'26세');eq(el['dday-result'].textContent,'D-1');
eq(el['date-end'].value,'2026-12-27');
set('date-start','2024-02-28');set('date-end','2024-03-01');eq(el['date-diff'].textContent,'2일');
set('date-end','');eq(el['date-diff-detail'].textContent,'');has(el['date-diff'].textContent,/입력/);
set('dday-target','');has(el['dday-result'].textContent,/입력/);
set('birth-date','2027-01-01');has(el['age-result'].textContent,/이전/);
set('birth-date','');has(el['age-result'].textContent,/입력/);
}

// 3. 단위 변환
{
const {ctx,el}=setup('unit-kind unit-value unit-from unit-to unit-result unit-detail unit-all');
el['unit-kind'].value='length';ctx.initUnit();
function unit(kind,from,to,v){
el['unit-kind'].value=kind;el['unit-kind'].fire('change');
el['unit-from'].value=from;el['unit-to'].value=to;
el['unit-value'].value=v;el['unit-value'].fire();return el['unit-result'].textContent;
}
eq(unit('length','cm','inch','2.54'),'2.54cm = 1인치');
eq(unit('weight','kg','g','0.25'),'0.25kg = 250g');
eq(unit('temp','c','f','-0.5'),'-0.5섭씨(℃) = 31.1화씨(℉)');
eq(unit('length','cm','inch','30'),'30cm = 11.811인치');
eq(unit('length','cm','m','0.001'),'0.001cm = 0.00001m');
eq(unit('area','m2','pyeong','84'),'84㎡ = 25.41평');
eq(unit('weight','lb','oz','1000000'),'1,000,000파운드 = 16,000,000온스');
eq(unit('weight','oz','kg','1'),'1온스 = 0.02835kg');
eq(unit('area','m2','pyeong','100'),'100㎡ = 30.25평');
eq(unit('weight','g','kg','0.001'),'0.001g = 0.000001kg');
eq(unit('weight','g','kg',''),'');eq(el['unit-all'].innerHTML,'');eq(el['unit-detail'].textContent,'');
has(unit('weight','kg','g','1e308'),/너무 커요/);eq(el['unit-all'].innerHTML,'');
}

// 4. 할인과 배송비
{
const {ctx,el}=setup('price discount-rate coupon shipping discount-final discount-saved discount-effective discount-detail');
ctx.initDiscount();
function calc(price,rate,coupon=0,shipping=0){
[price,rate,coupon,shipping].forEach((v,i)=>el[['price','discount-rate','coupon','shipping'][i]].value=String(v));
el.price.fire();return ['final','saved','effective'].map(k=>el['discount-'+k].textContent);
}
eq(calc(101,50),['51원','50원','49.5%']);
eq(calc(50,55),['23원','27원','54.0%']);
eq(calc(50000,20,3000,3000),['40,000원','13,000원','24.5%']);
eq(calc(100,12.5)[0],'88원');
eq(calc(100,50,300,10)[0],'10원');has(el['discount-detail'].textContent,/쿠폰 50원/);
eq(calc(100,100)[0],'0원');
for(const args of [['',0],[-1,0],[1,-1],[1,101],[1,0,-1],[1,0,0,-1],[1.2,0],[1,0,0.1],[1,0,0,0.5],['1e20',0],[Number.MAX_SAFE_INTEGER,0,0,1]]){
eq(calc(...args),['-','-','-']);has(el['discount-detail'].textContent,/입력/);
}
has(read('tools/discount-rate-calculator.html'),/원 단위에서 반올림해요. 쇼핑몰마다 다를 수 있어요/);
}

// 5. 카드, 이름과 숫자 바로가기, 최근 도구
{
const home=read('index.html');
const paths=['character-count','date-calculator','qr-code','special-characters','discount-rate-calculator','photo-size-reducer','insta-font','unit-converter','ott-receipt'];
const names=['charcount','date','qr','special','discount','photo','instafont','unit','ott'];
const cards=[...home.matchAll(/href="tools\/([a-z-]+)\.html" data-k="(\d+)"/g)];
eq(cards.map(m=>[m[1],m[2]]),paths.map((p,i)=>[p,String(i+1)]));
has(home,/9가지/);has(home,/1~9/);
eq(fs.existsSync('tools/keyword-search-volume.html'),true);
let saved='',redirect='',active='';
const location={replace(url){redirect=url;}};
const {ctx,el}=setup('board',{location,localStorage:{getItem:()=>saved,setItem:(k,v)=>{saved=v;}}});
const keys=cards.map(m=>({dataset:{k:m[2]},classList:{toggle(cls,on){if(on)active=m[2];}},querySelector:()=>new Element()}));
el.board.querySelectorAll=()=>keys;
el.board.querySelector=s=>keys.find(k=>s.includes('"'+k.dataset.k+'"'));
function go(k){location.search='?k='+k;redirect=active='';ctx.initEnterKey();return redirect||active;}
eq(go('constructor'),'1');
paths.forEach((p,i)=>{
eq(go(names[i]),'tools/'+p+'.html');eq(go(i+1),String(i+1));
location.pathname='/tools/'+p+'.html';ctx.rememberTool();eq(saved,String(i+1));
});
eq(go('__proto__'),'9');eq(go('9'),'9');eq(go('constructor'),'9');
}

// 6. 파일 읽기와 인코딩 완료 순서를 뒤집는다.
{
const images=[],pending=[],urls=new Set();
const {ctx,el,document,window}=setup('image-file image-width image-quality image-format image-original image-result image-info image-result-info image-run image-download',{
Image:class{constructor(){images.push(this);this.naturalWidth=5000;this.naturalHeight=1;}},
URL:{createObjectURL:f=>{urls.add(f);return f;},revokeObjectURL:f=>urls.delete(f)}
});
document.createElement=()=>({getContext:()=>({drawImage(){}}),toBlob:cb=>pending.push(cb)});
ctx.initImage();
const select=size=>{el['image-file'].files=[{size}];el['image-file'].fire('change');return images.at(-1);};
const run=(w=100,q=80)=>{el['image-width'].value=w;el['image-quality'].value=q;el['image-run'].fire('click');};
const info=el['image-result-info'],link=el['image-download'];
el['image-format'].value='image/webp';
const first=select(50);select(100).onload();first.onload();
run(100,10);pending.shift()({size:125,type:'image/png'});
has(info.textContent,/100×1px.*25\.0% 커요/);eq(link.download,'gussitool-image.png');
run();const old=pending.shift();select(200).onload();run(100,100);
pending.shift()({size:100,type:'image/jpeg'});old({size:500,type:'image/png'});
has(info.textContent,/50\.0% 작아요/);eq(link.download,'gussitool-image.jpg');eq(urls.size,2);
run();pending.shift()(null);eq(link.hidden,true);has(info.textContent,/못했어요/);
for(const args of [[99,80],[16385,80],[100,9],[100,101]]){
run(...args);eq(link.hidden,true);has(info.textContent,/입력/);
}
document.createElement=()=>({getContext:()=>null});run();has(info.textContent,/못했어요/);eq(link.hidden,true);
select(5).onerror();eq(urls.size,0);has(info.textContent,/읽지 못/);
select(20).onload();window.events.pagehide({persisted:false});eq(urls.size,0);
}

// 7. 클립보드와 대체 복사
{
const {ctx,el,document}=setup('toast',{navigator:{clipboard:{}},setTimeout(){},clearTimeout(){}});
let copied='';
ctx.navigator.clipboard.writeText=async t=>{copied=t;};
await ctx.copyText('별');eq(copied,'별');eq(el.toast.textContent,'복사했어요');
ctx.navigator.clipboard.writeText=async()=>{throw Error();};
document.execCommand=()=>true;
await ctx.copyText('별');eq(el.toast.textContent,'복사했어요');
for(const fallback of [()=>false,()=>{throw Error();}]){
document.execCommand=fallback;await ctx.copyText('별');
eq(el.toast.textContent,'복사하지 못했어요. 길게 눌러 복사해 주세요.');
}
}

// 8. 실제 페이지의 분류와 유니코드 예외
for(const page of ['characters','heart','star','arrow','check']){
const {ctx,el,document}=setup('special-box');
const box=el['special-box'],buttons=[];
box.dataset.category=read('tools/special-'+page+'.html').match(/data-category="([^"]+)"/)?.[1];
document.createElement=tag=>{
const e=new Element();if(tag==='button')buttons.push(e);
e.querySelector=()=>new Element();return e;
};
ctx.initSpecial();
const chars=buttons.map(b=>b.textContent);
eq(chars.length>0&&chars.every(c=>!!c.trim()),true);
if(page==='heart')eq(chars.join(''),'♥♡❤💛💚💙💜🖤🤍');
if(page==='star')eq(chars.join(''),'★☆✦✧✶✷✸✹✺');
if(page==='arrow')eq(chars.includes('→'),true);
if(page==='check')eq(chars.includes('✓'),true);
}
{
const {ctx,el}=setup('font-input font-results');
ctx.initFont();
function font(value,name){
el['font-input'].value=value;el['font-input'].fire();
return el['font-results'].children.find(row=>row.children[0].children[0].textContent===name).children[0].children[1].textContent;
}
eq(font('h한','기울임'),'ℎ한');
eq(font('BEFHILMRego','필기체'),'ℬℰℱℋℐℒℳℛℯℊℴ');
eq(font('CHNPQRZ','이중선'),'ℂℍℕℙℚℝℤ');
eq(font('Az1','굵게'),'𝐀𝐳𝟏');
}

// 9. 처리 목록과 기존 시행일
const privacy=read('privacy.html');
has(privacy,/인스타 폰트 글씨체 변환, 단위 변환, OTT 본전 영수증\(시청기록 CSV 포함\) 도구는 사용자의 브라우저 안에서 처리됩니다/);
has(privacy,/시행일: 2026년 12월 15일/);

// 기존 글자수 세기
{
const {ctx,el}=setup('count-input count-all count-nospace count-words count-lines count-bytes count-hashtags count-limit-box',{TextEncoder});
el['count-input'].value='가 🙂\n#A';ctx.initCount();
eq(['all','nospace','words','lines','bytes','hashtags'].map(k=>el['count-'+k].textContent),['6','4','3','2','11','1']);
}
}
check().then(()=>console.log(passed+'개 통과')).catch(error=>{console.error(error);process.exitCode=1;});
