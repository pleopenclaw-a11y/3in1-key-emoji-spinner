const $=q=>document.querySelector(q), all=q=>document.querySelectorAll(q);
const main=$('main'),body=document.body,dlg=$('dialog'),primary=$('#primary'),undo=$('#undo'),system=matchMedia('(prefers-color-scheme: dark)');
const store={get(k){try{return localStorage.getItem(k)}catch{}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
function theme(t){
 const dark=t==='moon'||(t==='auto'&&system.matches);
 document.documentElement.classList.toggle('dark',dark);
 $('meta[name="theme-color"]').content=dark?'#0d1514':'#eff4ef';
 $('#theme').innerHTML=dark?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>':'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg>';
 all('[data-theme]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.theme===t));
}
function choose(t){store.set('kk-theme',t);theme(t)}
const sync=()=>theme(store.get('kk-theme')||'auto');sync();system.addEventListener('change',sync);
$('#theme').onclick=()=>choose(document.documentElement.classList.contains('dark')?'sun':'moon');
all('[data-theme]').forEach(b=>b.onclick=()=>choose(b.dataset.theme));
function size(){const v=visualViewport,h=v?.height||innerHeight;
 main.style.height=h+'px';main.style.top=(v?.pageTop||0)+'px';
 body.classList.toggle('compact',h<685);body.classList.toggle('short',h<385);
 if(dlg.open)dlg.style.maxHeight=Math.floor(h*.95)+'px';
}
for(const ev of ['resize','scroll']){window.addEventListener(ev,size);window.visualViewport?.addEventListener(ev,size)}size();
const count=t=>t?Array.from(t).length.toLocaleString('th')+' ตัว':'';
let saved,expiry,copied,conversion;
function forget(){saved=null;clearTimeout(expiry);undo.hidden=true;clearButton.hidden=false}
function render(){
 clearTimeout(copied);clearTimeout(conversion);
 const text=inputText.value,out=outputText.value;
 $('#n1').textContent=count(text);$('#n2').textContent=count(out);
 $('#state').textContent=out?'พร้อมคัดลอก':'';
 $('#expand').disabled=swapButton.disabled=!out;clearButton.disabled=!text;
 primary.innerHTML=out?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 9h10v12H10z M6 15H4V3h10v2"/></svg>คัดลอกผลลัพธ์':'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20l1-5L17 3l4 4L9 19z M14 6l4 4"/></svg>พิมพ์ข้อความ';
 all('.mode-btn').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('active')));
 outputText.scrollTop=0;
 if(out && out!=='เกิดข้อผิดพลาด!')conversion=setTimeout(()=>metrics.hit({xor:'kk_convert_key',emoji:'kk_convert_emoji',wordspinner:'kk_convert_spinner'}[currentMode]),1000);
}
for(const el of [...all('.mode-btn'),inputText,keywordInput])el.addEventListener(el.matches('button')?'click':'input',()=>{forget();render()});
xorModeBtn.click();
function move(swap){
 forget();saved=[inputText.value,outputText.value];expiry=setTimeout(forget,5000);undo.hidden=false;clearButton.hidden=true;
 inputText.value=swap?outputText.value:'';processCurrentMode();render();
}
clearButton.onclick=()=>move(false);swapButton.onclick=()=>move(true);
undo.onclick=()=>{if(!saved)return;[inputText.value,outputText.value]=saved;forget();render()};
window.addEventListener('pagehide',()=>{forget();inputText.value=outputText.value=keywordInput.value='';render()});
function expand(on){document.activeElement.blur();body.classList.toggle('full',on);$('#back').hidden=!on;size()}
$('#expand').onclick=()=>expand(true);$('#back').onclick=()=>expand(false);
function insert(text){inputText.setRangeText(text,inputText.selectionStart,inputText.selectionEnd,'end');inputText.dispatchEvent(new Event('input',{bubbles:true}))}
$('#example').onclick=()=>insert('นัดเจอกันที่ร้านกาแฟ 10 โมง');
$('#paste').onclick=async()=>{try{let t=await navigator.clipboard.readText();if(!t)throw Error();insert(t)}catch{alert('แตะค้างในช่องต้นฉบับ แล้วเลือก วาง');inputText.focus()}};
for(const btn of [primary,swapButton,clearButton,undo,$('#paste')])btn.onmousedown=e=>e.preventDefault();
primary.onclick=async()=>{
 const text=outputText.value;if(!text)return inputText.focus();let ok=false;
 try{await navigator.clipboard.writeText(text);ok=true}catch{outputText.focus();outputText.select();try{ok=document.execCommand('copy')}catch{}}
 if(ok)metrics.hit('kk_copy');if(text!==outputText.value)return;
 primary.textContent=ok?'✓ คัดลอกแล้ว':'แตะค้างที่ผลลัพธ์เพื่อคัดลอก';
 clearTimeout(copied);copied=setTimeout(()=>primary.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M10 9h10v12H10z M6 15H4V3h10v2"/></svg>คัดลอกผลลัพธ์',1800);
};
const titles={menu:'เมนู',help:'วิธีใช้ Keykes',video:'วิดีโอแนะนำ',heart:'สนับสนุนผู้พัฒนา',lock:'ความเป็นส่วนตัว',info:'เกี่ยวกับ Keykes'};
function openPanel(id){
 $('video').pause();if(id==='help')showHelp();
 all('article').forEach(el=>el.hidden=el.id!==(id==='help'?'helpModal':id));
 $('#title').textContent=titles[id];if(id==='heart'){metrics.hit('kk_support');pick(20)}
 if(id==='lock')metrics.sync();
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#close').focus();size();
}
$('#more').onclick=()=>openPanel('menu');all('[data-open]').forEach(b=>b.onclick=()=>openPanel(b.dataset.open));
$('#close').onclick=()=>dlg.close();dlg.onclose=()=>$('video').pause();
dlg.onclick=e=>{if(e.target===dlg&&e.clientY<dlg.getBoundingClientRect().top)dlg.close()};
let qrRevision=0;
const saveQr=$('#save');
function invalidateQr(){
 qrRevision++;saveQr.hidden=true;saveQr.removeAttribute('href');
 qrImage.removeAttribute('src');qrResultArea.classList.add('hidden');qrInstruction.classList.remove('hidden');
}
function pick(n){invalidateQr();if(n)donateAmountInput.value=n;
 all('[data-baht]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.baht===donateAmountInput.value))}
all('[data-baht]').forEach(b=>b.onclick=()=>pick(b.dataset.baht));donateAmountInput.oninput=()=>pick();
generateQrBtn.onclick=async()=>{
 invalidateQr();const revision=qrRevision,amount=donateAmountInput.value;
 if(!donateAmountInput.value||!donateAmountInput.reportValidity())return;
 try{
  updateQrCode();qrInstruction.classList.remove('hidden');
  if(!qrImage.hasAttribute('src'))return;
  await qrImage.decode();
  if(revision!==qrRevision||amount!==donateAmountInput.value)return;
  const c=document.createElement('canvas');c.width=c.height=qrImage.naturalWidth+60;
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(qrImage,30,30);
  saveQr.href=c.toDataURL();saveQr.hidden=false;dlg.scrollTop=dlg.scrollHeight;
 }catch{
  if(revision!==qrRevision)return;
  invalidateQr();alert('สร้าง QR ไม่สำเร็จ กรุณาลองอีกครั้ง');
 }
};
donateAmountInput.onkeydown=e=>{if(e.key==='Enter'){donateAmountInput.blur();generateQrBtn.click()}};
metrics.sync();$('#allow').onclick=()=>metrics.choose(true);$('#deny').onclick=()=>metrics.choose(false);
$('#offline').textContent='ยังไม่พร้อมใช้งานออฟไลน์';
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('#offline').textContent='พร้อมใช้ทั้ง 3 โหมดแบบออฟไลน์').catch(()=>{});
