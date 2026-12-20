// Analytics never runs in the editor. Only allowlisted events cross the sandbox.
const metrics=(()=>{
 const live=['https://keykes.com','https://www.keykes.com'].includes(location.origin);
 const events=['page_view','kk_convert_key','kk_convert_emoji','kk_convert_spinner','kk_copy','kk_support'];
 let frame,ready=false,queue=[],client;
 function hit(name){if(!frame||!events.includes(name))return;
 if(!ready){if(queue.length<12)queue.push(name);return}
 frame.contentWindow.postMessage({name,client},'*')}
 window.addEventListener('message',e=>{if(frame&&e.source===frame.contentWindow&&e.data==='kk_ready'&&!ready){ready=true;queue.splice(0).forEach(hit)}});
 function sync(){const choice=store.get('kk-stats');const allowed=choice==='yes';
 $('#policy').textContent='เมื่ออนุญาต Google Analytics จะได้รับยอดเปิดหน้า โหมดที่แปลง จำนวนครั้งที่คัดลอกหรือเปิดหน้าสนับสนุน ข้อมูลอุปกรณ์ เครือข่าย และรหัสสุ่มบนเบราว์เซอร์เพื่อประมาณผู้เข้าชมใหม่และซ้ำ ถอนความยินยอมได้ที่นี่ '+(live?'':'พรีวิวนี้จำตัวเลือกเท่านั้น ไม่ส่งสถิติ');
 $('#allow').setAttribute('aria-pressed',allowed);$('#deny').setAttribute('aria-pressed',!allowed);
 if(!allowed){frame?.remove();frame=null;ready=false;queue=[];client=null;try{localStorage.removeItem('kk-visitor')}catch{}return}
 if(!live||frame||navigator.globalPrivacyControl)return;
 client=store.get('kk-visitor');if(!/^[a-f0-9-]{36}$/.test(client)){client=crypto.randomUUID();store.set('kk-visitor',client)}
 frame=document.createElement('iframe');frame.hidden=true;frame.sandbox='allow-scripts';frame.referrerPolicy='no-referrer';frame.src='./measure.html';document.body.append(frame);hit('page_view');
 }
 window.addEventListener('storage',e=>{if(!e.key||e.key==='kk-stats')sync()});
 return {hit,sync,choose(v){store.set('kk-stats',v?'yes':'no');sync()}};
})();
