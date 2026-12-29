const DB="dcmp-toda-v2",STORE="records";let db,tab="dashboard",editing=null;
const defs={
 members:{label:"Members",fields:[["memberNo","Member No."],["fullName","Full name"],["roles","Roles (Operator, Driver, both)"],["bodyNo","Body No. / Unit No."],["phone","Contact No."],["address","Address"],["status","Membership status"],["joined","Date joined"]]},
 units:{label:"Units & Franchise",fields:[["bodyNo","Body No."],["operator","Operator / Member"],["plateNo","Plate No."],["franchiseNo","Franchise / MTOP No."],["expiry","MTOP expiry"],["status","Status"]]},
 dispatch:{label:"Dispatch",fields:[["date","Dispatch date"],["group","Rotation group"],["bodyNo","Body No."],["driver","Assigned driver"],["status","Status"],["remarks","Remarks"]]},
 collections:{label:"Fund Ledgers",fields:[["date","Date"],["fund","Fund"],["entryType","Entry type"],["member","Member / Payer"],["bodyNo","Body No."],["description","Description"],["amount","Amount (PHP)"],["reference","OR / Reference"]]},
 incidents:{label:"Violations",fields:[["date","Date"],["bodyNo","Body No."],["person","Member / Driver"],["violation","Incident / Violation"],["action","Action taken"],["startDate","Suspension start"],["endDate","Suspension end"],["status","Status"]]},
 documents:{label:"Documents",fields:[["date","Date"],["docType","Document type"],["reference","Reference No."],["subject","Subject / Title"],["remarks","Remarks"]]}
};
const funds=["Butaw","Damayan","Boundary","General Fund"];
const $=id=>document.getElementById(id);
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function msg(s){$("toast").textContent=s;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",2300)}
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:"id",autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function all(){return new Promise((ok,no)=>{let r=db.transaction(STORE).objectStore(STORE).getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function put(x){return new Promise((ok,no)=>{let r=db.transaction(STORE,"readwrite").objectStore(STORE).put(x);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function remove(id){return new Promise((ok,no)=>{let r=db.transaction(STORE,"readwrite").objectStore(STORE).delete(+id);r.onsuccess=ok;r.onerror=()=>no(r.error)})}
function nav(){
 const items=[["dashboard","Home"],["members","Members"],["dispatch","Dispatch"],["collections","Funds"],["more","More"]];
 $("nav").innerHTML=items.map(([k,v])=>`<button data-tab="${k}" class="${tab===k|| (k==="more"&&["units","incidents","documents"].includes(tab))?"active":""}">${v}</button>`).join("");
 document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
}
async function render(){
 nav();let root=$("content"),rows=await all();
 if(tab==="dashboard"){
  let c=k=>rows.filter(r=>r.module===k).length, active=rows.filter(r=>r.module==="members"&&r.status==="Active").length;
  let ledgers=rows.filter(r=>r.module==="collections"), totals=funds.map(f=>({f,v:ledgers.filter(x=>x.fund===f).reduce((s,x)=>s+(x.entryType==="Expense"?-Number(x.amount||0):Number(x.amount||0)),0)}));
  root.innerHTML=`<div class="cards">
  <div class="card"><div class="muted">Member profiles</div><div class="stat">${c("members")}</div></div>
  <div class="card"><div class="muted">Active members</div><div class="stat">${active}</div></div>
  <div class="card"><div class="muted">Units recorded</div><div class="stat">${c("units")}</div></div>
  <div class="card"><div class="muted">Dispatch entries</div><div class="stat">${c("dispatch")}</div></div></div>
  <div class="panel"><h2>Fund balances · Based on encoded entries</h2><div class="cards">${totals.map(x=>`<div class="card"><div class="muted">${x.f}</div><div class="stat" style="font-size:20px">₱${x.v.toLocaleString("en-PH",{minimumFractionDigits:2})}</div></div>`).join("")}</div></div>
  <div class="panel"><h2>Quick actions</h2><div class="quickgrid"><button class="quick" data-go="members"><span class="qicon">＋</span><span>Add member<small>Register an operator or driver</small></span></button><button class="quick" data-go="dispatch"><span class="qicon">↻</span><span>New dispatch<small>Record daily dispatch</small></span></button><button class="quick" data-go="collections"><span class="qicon">₱</span><span>Fund entry<small>Income or expense</small></span></button><button class="quick" id="rotation"><span class="qicon">A–E</span><span>Rotation schedule<small>Generate group headers</small></span></button></div><p class="muted">Rotation schedule generator creates five group entries for the selected starting date. Confirm the association's official coding calendar before using it operationally.</p></div>
  <div class="panel"><h2>Backup & restore</h2><p class="muted">Export all records before changing devices or clearing browser data.</p><div class="actions"><button id="export">Export JSON backup</button><button class="secondary" id="importBtn">Import backup</button><input type="file" id="file" accept="application/json" hidden></div><p class="muted">${rows.length} total records stored on this device.</p></div>`;
  document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{tab=b.dataset.go;render().then(()=>form())});
  $("rotation").onclick=rotationWizard;$("export").onclick=exportData;$("importBtn").onclick=()=>$("file").click();$("file").onchange=importData;return;
 }
 if(tab==="more"){
  root.innerHTML=`<div class="toolbar"><div><h2>More tools</h2><span class="muted">Other DCMP TODA modules</span></div></div>
  <div class="quickgrid">
   <button class="quick" data-open="units"><span class="qicon">▣</span><span>Units & Franchise<small>Unit and MTOP records</small></span></button>
   <button class="quick" data-open="incidents"><span class="qicon">⚑</span><span>Violations<small>Incidents and suspensions</small></span></button>
   <button class="quick" data-open="documents"><span class="qicon">▤</span><span>Documents<small>References and records</small></span></button>
  </div>
  <div class="panel"><h2>Backup & restore</h2><p class="muted">Export a backup before changing devices or clearing browser data.</p><div class="actions"><button id="export">Export JSON backup</button><button class="secondary" id="importBtn">Import backup</button><input type="file" id="file" accept="application/json" hidden></div><p class="muted">${rows.length} total records on this device.</p></div>
  <div class="panel"><h2>App information</h2><p class="muted">DCMP TODA Admin · V4 Android Edition<br>Offline local storage · No cloud sync yet.</p></div>`;
  document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{tab=b.dataset.open;render()});
  $("export").onclick=exportData;$("importBtn").onclick=()=>$("file").click();$("file").onchange=importData;return;
 }
 let def=defs[tab],list=rows.filter(x=>x.module===tab);
 root.innerHTML=`<div class="toolbar"><div><h2 style="margin:0">${def.label}</h2><span class="muted">${list.length} record(s)</span></div><div class="actions"><input class="search" id="search" placeholder="Search records..."><button id="add">+ Add</button></div></div>
 ${tab==="collections"?`<div class="panel"><h2>Fund balances</h2><div class="cards">${funds.map(f=>{let n=list.filter(x=>x.fund===f).reduce((s,x)=>s+(x.entryType==="Expense"?-Number(x.amount||0):Number(x.amount||0)),0);return `<div class="card"><div class="muted">${f}</div><div class="stat" style="font-size:20px">₱${n.toLocaleString("en-PH",{minimumFractionDigits:2})}</div></div>`}).join("")}</div></div>`:""}
 <div class="panel tablewrap"><table><thead><tr>${def.fields.map(f=>`<th>${f[1]}</th>`).join("")}<th>Actions</th></tr></thead><tbody id="body"></tbody></table><div class="empty" id="empty" style="display:none">No records yet.</div></div>`;
 function draw(q=""){let filtered=list.filter(x=>def.fields.some(f=>String(x[f[0]]||"").toLowerCase().includes(q.toLowerCase())));$("body").innerHTML=filtered.map(x=>`<tr>${def.fields.map(f=>`<td data-label="${esc(f[1])}">${esc(x[f[0]])}</td>`).join("")}<td><div class="actions"><button class="secondary" data-edit="${x.id}">Edit</button><button class="danger" data-del="${x.id}">Delete</button></div></td></tr>`).join("");$("empty").style.display=filtered.length?"none":"block";document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>form(list.find(x=>x.id==b.dataset.edit)));document.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this record?")){await remove(b.dataset.del);msg("Deleted");render()}})}
 draw();$("search").oninput=e=>draw(e.target.value);$("add").onclick=()=>form();
}
function fieldInput(key,label,val=""){
 if(key==="roles")return `<div><label>${label}</label><select name="roles"><option ${val==="Operator"?"selected":""}>Operator</option><option ${val==="Driver"?"selected":""}>Driver</option><option ${val==="Operator, Driver"?"selected":""}>Operator, Driver</option></select></div>`;
 if(key==="status"&&tab==="members")return `<div><label>${label}</label><select name="${key}">${["Active","Inactive","Suspended","Retired"].map(x=>`<option ${val===x?"selected":""}>${x}</option>`).join("")}</select></div>`;
 if(key==="fund")return `<div><label>${label}</label><select name="fund">${funds.map(x=>`<option ${val===x?"selected":""}>${x}</option>`).join("")}</select></div>`;
 if(key==="entryType")return `<div><label>${label}</label><select name="entryType"><option ${val==="Income"?"selected":""}>Income</option><option ${val==="Expense"?"selected":""}>Expense</option></select></div>`;
 if(key==="group")return `<div><label>${label}</label><select name="group">${["A","B","C","D","E"].map(x=>`<option ${val===x?"selected":""}>${x}</option>`).join("")}</select></div>`;
 let type=["date","expiry","joined","startDate","endDate"].includes(key)?"date":key==="amount"?"number":"text";
 return `<div><label>${label}</label><input name="${key}" type="${type}" ${type==="number"?'step="0.01"':''} value="${esc(val)}" placeholder="${label}"></div>`;
}
function form(record=null){editing=record;let def=defs[tab];$("modalTitle").textContent=record?"Edit record":"Add "+def.label;$("modalFields").innerHTML=`<div class="formgrid">${def.fields.map(([k,l])=>fieldInput(k,l,record?.[k]||"")).join("")}</div>`;$("modal").style.display="flex"}
$("cancel").onclick=()=>$("modal").style.display="none";
$("save").onclick=async()=>{let o={...(editing||{}),module:tab,updatedAt:new Date().toISOString()};document.querySelectorAll("#modalFields [name]").forEach(i=>o[i.name]=i.value.trim());if(!Object.entries(o).some(([k,v])=>!["id","module","updatedAt"].includes(k)&&String(v).trim()))return msg("Enter at least one value");await put(o);$("modal").style.display="none";msg("Saved");render()};
async function rotationWizard(){
 let start=prompt("Enter first rotation date (YYYY-MM-DD):",new Date().toISOString().slice(0,10));if(!start)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(start))return alert("Use YYYY-MM-DD format.");
 let groups=["A","B","C","D","E"],records=await all(),units=records.filter(x=>x.module==="units"&&x.status!=="Inactive");
 if(!confirm(`Create five dispatch group records from ${start} for groups A–E? This creates group schedule headers, not individual driver assignments.`))return;
 for(let i=0;i<5;i++){let d=new Date(start+"T12:00:00");d.setDate(d.getDate()+i);await put({module:"dispatch",date:d.toISOString().slice(0,10),group:groups[i],bodyNo:"",driver:"",status:"Scheduled",remarks:"Auto-generated A–E rotation schedule",updatedAt:new Date().toISOString()})}
 msg("A–E schedule created");tab="dispatch";render();
}
async function exportData(){let rows=await all(),data={app:"DCMP TODA",version:4,exportedAt:new Date().toISOString(),records:rows};let blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download="dcmp-toda-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(u)}
async function importData(e){let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());if(!Array.isArray(d.records))throw Error("Invalid backup file");if(!confirm(`Import ${d.records.length} records? Existing records remain; imported records are added.`))return;for(let x of d.records){delete x.id;await put(x)}msg("Backup imported");render()}catch(err){alert("Import failed: "+err.message)}e.target.value=""}
async function hash(s){let b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
async function lockSetup(){let saved=localStorage.getItem("dcmp_v2_pin");$("lock").style.display="flex";$("confirmPin").style.display=saved?"none":"block";$("confirmLabel").style.display=saved?"none":"block";$("lockMessage").textContent=saved?"Enter admin PIN":"Create admin PIN for this device";$("unlock").onclick=async()=>{let p=$("pin").value;if(!/^\d{4,12}$/.test(p))return alert("PIN must be 4–12 digits");if(saved){if(await hash(p)!==saved)return alert("Incorrect PIN")}else{if(p!==$("confirmPin").value)return alert("PINs do not match");localStorage.setItem("dcmp_v2_pin",await hash(p))}$("lock").style.display="none";$("pin").value="";$("confirmPin").value=""}}
$("lockBtn").onclick=lockSetup;
(async()=>{db=await openDB();await lockSetup();if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});render()})();