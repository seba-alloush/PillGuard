import { LocalNotifications } from "@capacitor/local-notifications";
(()=>{"use strict";
const $=id=>document.getElementById(id);let db,refData=null,streams={verify:null,add:null},last=null,torch={verify:false,add:false};
const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open("pillguard-local",1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains("medications"))d.createObjectStore("medications",{keyPath:"id"});if(!d.objectStoreNames.contains("checks"))d.createObjectStore("checks",{keyPath:"id"})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
const all=s=>request(db.transaction(s).objectStore(s).getAll()),put=(s,v)=>request(db.transaction(s,"readwrite").objectStore(s).put(v));
function toast(s){const e=$("toast");e.textContent=s;e.style.display="block";setTimeout(()=>e.style.display="none",3200)}
function id(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()}
function signature(data){
 const grid=4,size=160,cell=size/grid,out=[];
 for(let gy=0;gy<grid;gy++)for(let gx=0;gx<grid;gx++){
  let r=0,g=0,b=0,n=0;
  for(let y=gy*cell;y<(gy+1)*cell;y+=2)for(let x=gx*cell;x<(gx+1)*cell;x+=2){
   const i=(y*size+x)*4;r+=data[i];g+=data[i+1];b+=data[i+2];n++;
  }
  out.push(r/n,g/n,b/n);
 }
 return out;
}
function similarity(a,b){
 if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length||!a.length)return 0;
 let total=0;for(let i=0;i<a.length;i+=3){const d=Math.sqrt((a[i]-b[i])**2+(a[i+1]-b[i+1])**2+(a[i+2]-b[i+2])**2);total+=d/Math.sqrt(3*255*255)}
 return Math.max(0,100-(total/(a.length/3))*100);
}
async function updatePermissionStatus(){
 const status=$("permissionStatus"),button=$("enableNotifications");
 if(!status||!button)return;
 try{const p=await LocalNotifications.checkPermissions();const granted=p.display==="granted";status.textContent=granted?"إذن الإشعارات مفعّل على هذا الجهاز.":"الإشعارات غير مفعّلة بعد. امنح التطبيق الإذن لتصلك التذكيرات.";button.textContent=granted?"فحص الإذن":"تفعيل الإشعارات";}
 catch(e){status.textContent="تفعيل الإشعارات متاح في نسخة Android المثبتة.";}
}
async function enableNotifications(){
 try{
  let p=await LocalNotifications.checkPermissions();
  if(p.display!=="granted")p=await LocalNotifications.requestPermissions();
  if(p.display!=="granted"){toast("لم يتم منح إذن الإشعارات. يمكنك تفعيله من إعدادات الهاتف.");await updatePermissionStatus();return;}
  try{const exact=await LocalNotifications.checkExactNotificationSetting();const exactStatus=exact.exactAlarm??exact.exact_alarm;if(exactStatus==="denied"||exactStatus===false)await LocalNotifications.requestExactNotificationSetting();}catch(_){/* Exact alarms are optional; reminders can still be scheduled inexactly. */}
  toast("تم منح إذن الإشعارات. أضف موعداً يومياً إلى الدواء لتفعيل تذكيره.");
 }catch(e){toast("تعذر طلب الإذن. تأكد من تثبيت نسخة Android الحديثة.");}
 await updatePermissionStatus();
}
function notificationIdFor(value){
 let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619)}
 return (h>>>0)%2147483646+1;
}
function sample(video,canvas){if(!video.videoWidth)throw Error("camera");const size=160;canvas.width=size;canvas.height=size;const c=canvas.getContext("2d",{willReadFrequently:true});c.drawImage(video,(video.videoWidth-size)/2,(video.videoHeight-size)/2,size,size,0,0,size,size);return {data:c.getImageData(0,0,size,size).data,url:canvas.toDataURL("image/jpeg",.78)}}
async function start(which){try{stop(which);const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});streams[which]=s;const v=$(which==="verify"?"verifyVideo":"addVideo");v.srcObject=s;await v.play();$(which==="verify"?"scanBtn":"captureRef").disabled=false;$(which==="verify"?"torchVerify":"torchAdd").disabled=false}catch(e){toast("تعذر تشغيل الكاميرا. تحقق من إذن الكاميرا.")}}
function stop(which){streams[which]?.getTracks().forEach(t=>t.stop());streams[which]=null}
async function flash(which){const track=streams[which]?.getVideoTracks()[0];try{const caps=track?.getCapabilities?.();if(!caps?.torch)throw 0;torch[which]=!torch[which];await track.applyConstraints({advanced:[{torch:torch[which]}]})}catch(e){toast("الفلاش غير مدعوم على هذا الجهاز.")}}
async function scheduleReminder(med){
 if(!med.schedule)return;
 const plugin=LocalNotifications;
 if(!plugin){toast("حُفظ الدواء، لكن التذكير يتطلب تثبيت تطبيق Android ومنح إذن الإشعارات.");return}
 try{
  let permission=await plugin.checkPermissions();
  if(permission.display!=="granted")permission=await plugin.requestPermissions();
  if(permission.display!=="granted"){toast("لم يُمنح إذن الإشعارات؛ التذكير غير مفعّل.");return}
  await plugin.createChannel({id:"pillguard-reminders-v1",name:"تذكيرات PillGuard",description:"تذكيرات مرئية واهتزازية صامتة",importance:4,vibration:true});
  const [h,m]=med.schedule.split(":").map(Number);
  if(!Number.isInteger(h)||!Number.isInteger(m)||h<0||h>23||m<0||m>59)throw Error("invalid time");
  const at=new Date();at.setHours(h,m,0,0);if(at<=new Date())at.setDate(at.getDate()+1);
  const notificationId=notificationIdFor(med.id);
  if(med.notificationId){try{await plugin.cancel({notifications:[{id:med.notificationId}]})}catch(_){}}
  const exact=await plugin.checkExactNotificationSetting().catch(()=>({exactAlarm:"unknown"}));
  await plugin.schedule({notifications:[{
   id:notificationId,title:"PillGuard — تذكير دوائي",
   body:"حان موعد التذكير المسجل لـ "+med.name+". تحقق من الوصفة وتعليمات العبوة.",
   channelId:"pillguard-reminders-v1",schedule:{at,repeats:true,every:"day",allowWhileIdle:false},
   extra:{medicationId:med.id}
  }]});
  med.notificationId=notificationId;med.reminderEnabled=true;med.exactAlarmStatus=exact.exactAlarm??exact.exact_alarm??"unknown";
  await put("medications",med);
  toast("تم ضبط تذكير يومي صامت مع اهتزاز. قد يتأخر حسب إعدادات الهاتف وتوفير الطاقة.");
 }catch(e){console.error("Reminder scheduling failed",e);med.reminderEnabled=false;await put("medications",med);toast("تعذر تفعيل التذكير. افحص أذونات الإشعارات وإعدادات المنبهات في الهاتف.");}
}
async function refresh(){const meds=await all("medications"),sel=$("medSelect"),old=sel.value;sel.replaceChildren();meds.forEach(m=>{const o=document.createElement("option");o.value=m.id;o.textContent=m.name;sel.append(o)});sel.value=meds.some(m=>m.id===old)?old:(meds[0]?.id||"");$("scanBtn").disabled=!streams.verify||!meds.length}
async function captureRef(){try{const x=sample($("addVideo"),$("addCanvas"));refData={url:x.url,sig:signature(x.data)};const img=document.createElement("img");img.src=x.url;img.alt="صورة مرجعية محفوظة محلياً";$("referencePreview").replaceChildren(img);toast("تم التقاط الصورة المرجعية")}catch(e){toast("تعذر التقاط الصورة")}}
async function save(e){e.preventDefault();const name=$("medName").value.trim(),dosage=$("dosage").value.trim();if(!name||!dosage||!refData){toast("أكمل الاسم والتعليمات والتقط صورة مرجعية");return}const med={id:id(),name,dosage,schedule:$("schedule").value,referenceImage:refData.url,signature:refData.sig,createdAt:new Date().toISOString()};await put("medications",med);if(med.schedule)await scheduleReminder(med);$("medForm").reset();refData=null;$("referencePreview").textContent="لم يتم التقاط صورة مرجعية بعد.";stop("add");await refresh();toast("تم حفظ الدواء على هذا الجهاز")}
async function scan(){const med=(await all("medications")).find(m=>m.id===$("medSelect").value);if(!med)return;try{const x=sample($("verifyVideo"),$("verifyCanvas")),score=similarity(signature(x.data),med.signature),matched=score>=82;last={med,score,matched};$("dismissResult").hidden=false;$("result").className="result "+(matched?"match":"mismatch");$("resultIcon").textContent=matched?"✓":"✕";$("resultTitle").textContent=matched?"تشابه بصري مرتفع":"الصورة مختلفة";$("resultText").textContent="مؤشر التشابه التقريبي: "+Math.round(score)+"%. هذه مقارنة لونية بسيطة وليست تعرّفاً على الدواء."; $("logBtn").disabled=false;navigator.vibrate?.(matched?[100,60,100]:[250,100,250])}catch(e){toast("تعذر التقاط الصورة")}}
async function log(){if(!last)return;await put("checks",{id:id(),medicationName:last.med.name,score:Math.round(last.score),matched:last.matched,at:new Date().toISOString()});last=null;$("logBtn").disabled=true;$("dismissResult").hidden=true;await history();toast("أضيفت النتيجة إلى السجل")}
async function history(){const list=$("historyList"),items=(await all("checks")).sort((a,b)=>b.at.localeCompare(a.at));list.replaceChildren();if(!items.length){list.textContent="لا توجد عمليات مسجلة بعد.";return}for(const x of items){const a=document.createElement("article");a.className="history-item";const b=document.createElement("strong");b.textContent=(x.matched?"✓ ":"✕ ")+x.medicationName;const c=document.createElement("div");c.className="history-meta";c.textContent=new Date(x.at).toLocaleString()+" — تشابه "+x.score+"%";a.append(b,c);list.append(a)}}
function tab(name){document.querySelectorAll(".screen").forEach(x=>x.classList.toggle("active",x.id===name));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===name));if(name==="history")history()}
document.querySelectorAll(".tab").forEach(x=>x.onclick=()=>tab(x.dataset.tab));$("startVerify").onclick=()=>start("verify");$("startAdd").onclick=()=>start("add");$("torchVerify").onclick=()=>flash("verify");$("torchAdd").onclick=()=>flash("add");$("captureRef").onclick=captureRef;$("medForm").onsubmit=save;$("scanBtn").onclick=scan;$("logBtn").onclick=log;$("dismissResult").onclick=()=>{$("result").className="result";$("resultIcon").textContent="?";$("resultTitle").textContent="بانتظار الفحص";$("resultText").textContent="النتيجة البصرية ليست تأكيداً طبياً.";$("dismissResult").hidden=true;last=null;$("logBtn").disabled=true};$("medSelect").onchange=()=>{last=null;$("logBtn").disabled=true;$("dismissResult").hidden=true};
$("enableNotifications").onclick=enableNotifications;
$("language").onchange=e=>{const lang=e.target.value;document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";const titles={ar:"التحقق البصري",en:"Visual check",es:"Comprobación visual",fr:"Vérification visuelle",de:"Visuelle Prüfung"};$("verify").querySelector("h1").textContent=titles[lang]};
window.addEventListener("pagehide",()=>{stop("verify");stop("add")});
(async()=>{try{db=await openDB();await refresh();await history();await updatePermissionStatus()}catch(e){console.error(e);toast("تعذر فتح التخزين المحلي")}})();
})();