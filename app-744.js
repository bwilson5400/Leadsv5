
const LS='wl::';
const $=s=>document.querySelector(s);
const J=(k,v)=>localStorage.setItem(LS+k, JSON.stringify(v));
const G=(k,def)=>{ try{return JSON.parse(localStorage.getItem(LS+k))??def}catch(e){return def} };
const uid=()=>Math.random().toString(36).slice(2,10);
function toast(msg){ const t=$('#toast'); if(!t) return; t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),1600); }
function notify(msg){ if('Notification' in window && Notification.permission==='granted'){ try{ new Notification('Wireless Leads',{body:msg}); }catch(_ ){} } toast(msg); }

// State accessors
const Users = ()=>G('users', []); const setUsers = v=>J('users', v);
const Leads = ()=>G('leads', []); const setLeads = v=>J('leads', v);
const Stores = ()=>G('stores', []); const setStores = v=>J('stores', v);
const currentStoreId = ()=>G('currentStoreId', null); const setCurrentStoreId = id=>J('currentStoreId', id);
const getUser = ()=>G('user', null); const setUser = u=>{ J('user', u); $('#userChip').textContent=(u?.name||'Employee'); updateAreaNav(); };
const getRemember=()=>!!G('remember', false); const setRemember=v=>J('remember', !!v);
const getGoals = ()=>G('goals', {VGA:0,UPG:0,Data:0,AiA:0,Acc:0,Com:0,HTP:0}); const setGoals = g=>J('goals', g);
const getSummaryTime = ()=>G('summaryTime', ''); const setSummaryTime=t=>J('summaryTime', t);
const getLastSummary = ()=>G('lastSummary', ''); const setLastSummary=d=>J('lastSummary', d);

function ensureHamilton(){ let sts=Stores(); if(!Array.isArray(sts)) sts=[];
  if(!sts.find(s=>s.id==='store-hamilton')) sts.push({id:'store-hamilton', name:'Hamilton', pin:'6472', employees:[]});
  setStores(sts); if(!currentStoreId()) setCurrentStoreId('store-hamilton');
}

// Demo preload (only when Skip is pressed)
function preloadDemo(){
  const demoId='store-demo-'+uid();
  const demo={ id:demoId, name:'Demo '+(Math.random().toString(36).slice(2,6).toUpperCase()), pin:String(1000+Math.floor(Math.random()*9000)), employees:[] };
  ensureHamilton();
  const sts=Stores(); sts.push(demo); setStores(sts); setCurrentStoreId(demoId);

  const sup={ id:'sup-0001', employeeId:'S0001', name:'Alex Supervisor', role:'supervisor', pwHash:'demo', storeId:demoId };
  const e1={ id:'emp-1001', employeeId:'E1001', name:'Jamie Lee', role:'employee', pwHash:'demo', storeId:demoId };
  const e2={ id:'emp-1002', employeeId:'E1002', name:'Riley Chen', role:'employee', pwHash:'demo', storeId:demoId };
  setUsers([sup,e1,e2].concat(Users()));

  const stages=['New','Contacted','Qualified','Proposal','Closed']; const arr=Leads();
  const names=['Maria Gomez','John Patel','Ava Johnson','Noah Davis','Mia Thompson','Liam Brooks','Olivia Reed','Ethan Moore','Sophia King','Jack Carter'];
  for(let i=0;i<16;i++){ const owner=[sup,e1,e2][i%3]; arr.push({
    id:uid(), storeId:demoId, name:names[i%names.length], phone:'205-555-01'+((''+(10+i)).slice(-2)), type:(i%4===0?'Business':'Consumer'),
    owner:owner.name, ownerId:owner.id, stage:stages[i%stages.length], aia:(i%3===0), fiber:(i%4===0), isp:(i%2===0?'Spectrum':'Xfinity'),
    quote_price:'', quick_quote_id:'', current_bill:'', logs:[{purpose:'Visit', resolution:(i%2?'Quote':'Follow-up'), desc:'Demo interaction', time:new Date(Date.now()-i*3600*1000).toLocaleString()}]
  }); }
  setLeads(arr);
  setUser({ id:sup.id, name:sup.name, role:sup.role, storeId:demoId, employeeId:sup.employeeId });
  setGoals({VGA:6,UPG:4,Data:3,AiA:2,Acc:200,Com:1200,HTP:1});
  toast('Demo account loaded');
}

// Summary timer (app open)
function tickSummary(){
  const t=getSummaryTime(); if(!t) return;
  const now=new Date(); const hh=String(now.getHours()).padStart(2,'0'); const mm=String(now.getMinutes()).padStart(2,'0');
  const today = now.toISOString().slice(0,10);
  if(`${hh}:${mm}`===t && getLastSummary()!==today){ setLastSummary(today); notify('Daily summary alert'); }
}
setInterval(tickSummary, 60000);

// Renderers
function kpi(label,val){ return `<div class="kpi"><div class="label">${label}</div><div class="val">${val}</div></div>`; }

function renderHome(){
  const u=getUser(); const arr=Leads().filter(l=>u?.role==='area' || l.storeId===u?.storeId); const g=getGoals();
  $('#content').innerHTML = `
    <section class="tile-full card">
      <div class="row" style="justify-content:space-between;align-items:flex-end">
        <div><div class="muted">Welcome</div><h2 style="margin:4px 0 0">${u?.name||'Employee'}</h2></div>
        <button id="btnNewLeadTop" class="btn primary" type="button" onclick="openLeadEditor(null)">+ New Lead</button>
      </div>
    </section>
    <section class="tile-full card">
      <h3 style="margin-top:0">Today's Goals</h3>
      <div class="goals">
        <label>VGA<input id="gVGA" value="${g.VGA}" inputmode="numeric" oninput="saveGoals()"></label>
        <label>UPG<input id="gUPG" value="${g.UPG}" inputmode="numeric" oninput="saveGoals()"></label>
        <label>Data<input id="gData" value="${g.Data}" inputmode="numeric" oninput="saveGoals()"></label>
        <label>AiA<input id="gAiA" value="${g.AiA}" inputmode="numeric" oninput="saveGoals()"></label>
        <label>Acc $<input id="gAcc" value="${g.Acc}" inputmode="numeric" oninput="saveGoals()"></label>
        <label>Com $<input id="gCom" value="${g.Com}" inputmode="numeric" oninput="saveGoals()"></label>
        <label>HTP<input id="gHTP" value="${g.HTP}" inputmode="numeric" oninput="saveGoals()"></label>
      </div>
    </section>
    <section class="tile-full card"><div class="kpis">
      ${kpi('Open Leads', arr.filter(l=>l.stage!=='Closed').length)}
      ${kpi('Closed Leads', arr.filter(l=>l.stage==='Closed').length)}
      ${kpi('Business', arr.filter(l=>l.type==='Business').length)}
      ${kpi('Consumer', arr.filter(l=>l.type!=='Business').length)}
    </div></section>
    <section class="tile-full card">
      <h3 style="margin-top:0">Recent Leads</h3>
      <div id="recentLeads" class="table"></div>
    </section>`;
  const list = arr.slice(0,12).map(l=>`<div class="row"><div><b>${l.name}</b> — ${l.phone}</div><div class="muted">${l.stage}</div></div>`).join('');
  $('#recentLeads').innerHTML = list || '<div class="muted">No leads yet</div>';
}
function saveGoals(){
  setGoals({
    VGA:Number($('#gVGA').value)||0, UPG:Number($('#gUPG').value)||0, Data:Number($('#gData').value)||0,
    AiA:Number($('#gAiA').value)||0, Acc:Number($('#gAcc').value)||0, Com:Number($('#gCom').value)||0, HTP:Number($('#gHTP').value)||0
  }); toast('Goals updated');
}

function renderLeads(){
  const u=getUser(); const all=Leads(); const arr=(u?.role==='area')?all:all.filter(l=>l.storeId===u.storeId);
  $('#content').innerHTML = `
    <section class="tile-full card"><div class="row" style="justify-content:space-between">
      <input id="leadSearch" class="input" placeholder="Search leads by name/phone" oninput="drawLeads()">
      <button id="leadNew" class="btn primary" type="button" onclick="openLeadEditor(null)">+ New Lead</button>
    </div></section>
    <section id="leadList" class="tile-full card"></section>`;
  window._leadFilterArr = arr; drawLeads();
}
function drawLeads(){
  const q = (document.getElementById('leadSearch')?.value||'').toLowerCase();
  const all = Leads(); const arr = (window._leadFilterArr||all);
  const rows = arr.filter(l=>!q||l.name.toLowerCase().includes(q)||l.phone.includes(q)).map(l=>`
      <div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:10px 0">
        <div><b>${l.name}</b> — ${l.phone} <span class="chip">${l.type}</span></div>
        <div class="row">
          <select onchange="changeStage('${l.id}', this.value)">
            ${['New','Contacted','Qualified','Proposal','Closed'].map(s=>`<option value="${s}" ${s===l.stage?'selected':''}>${s}</option>`).join('')}
          </select>
          <button class="btn small" onclick="openLeadEditorById('${l.id}')">Edit</button>
          <button class="btn small outline" onclick="deleteLead('${l.id}')">Delete</button>
        </div>
      </div>`).join('');
  document.getElementById('leadList').innerHTML = rows || '<div class="muted">No matches</div>';
}
function openLeadEditorById(id){ const l=Leads().find(x=>x.id===id); openLeadEditor(l); }
function changeStage(id,val){ const all=Leads(); const l=all.find(x=>x.id===id); if(l){ l.stage=val; setLeads(all); notify('Stage updated'); drawLeads(); } }
function deleteLead(id){ const arr=Leads(); const i=arr.findIndex(x=>x.id===id); if(i>=0){ arr.splice(i,1); setLeads(arr); toast('Lead deleted'); drawLeads(); } }

function openLeadEditor(lead){
  const u=getUser();
  const isNew=!lead; lead = lead || { id:uid(), storeId:u.storeId, name:'', phone:'', type:'Consumer', stage:'New', aia:false, fiber:false, isp:'', quote_price:'', quick_quote_id:'', current_bill:'', logs:[] };
  $('#content').innerHTML = `
    <section class="tile-full card"><h3 style="margin-top:0">${isNew?'New Lead':'Edit Lead'}</h3>
      <div class="grid cols-3">
        <label>Name <input id="ld_name" value="${lead.name}"></label>
        <label>Phone <input id="ld_phone" value="${lead.phone}"></label>
        <label>Type <select id="ld_type"><option ${lead.type==='Consumer'?'selected':''}>Consumer</option><option ${lead.type==='Business'?'selected':''}>Business</option></select></label>
        <label>Stage <select id="ld_stage">${['New','Contacted','Qualified','Proposal','Closed'].map(s=>`<option ${s===lead.stage?'selected':''}>${s}</option>`).join('')}</select></label>
        <label>AiA <input type="checkbox" id="ld_aia" ${lead.aia?'checked':''}> &nbsp; Fiber <input type="checkbox" id="ld_fiber" ${lead.fiber?'checked':''}></label>
        <label>Current ISP <input id="ld_isp" value="${lead.isp||''}"></label>
        <label>Quote Price $ <input id="ld_qp" value="${lead.quote_price||''}" inputmode="decimal"></label>
        <label>Quick Quote ID <input id="ld_qq" value="${lead.quick_quote_id||''}"></label>
        <label>Current Bill $ <input id="ld_cb" value="${lead.current_bill||''}" inputmode="decimal"></label>
      </div>
      <div class="grid cols-3">
        <label>Purpose of Visit
          <select id="ld_purpose">
            <option value="">—</option>
            <option>Visit</option><option>Call</option><option>Demo</option><option>Follow-up</option>
          </select>
        </label>
        <label>Resolution
          <select id="ld_resolution">
            <option value="">—</option>
            <option>Quote</option><option>Sale</option><option>Appointment</option><option>Follow-up</option><option>No Answer</option>
          </select>
        </label>
        <label>Quick Description <input id="ld_desc" placeholder="e.g., 2 lines, upgrade interest"></label>
      </div>
      <div class="row right">
        <button class="btn" onclick="renderLeads()">Cancel</button>
        <button class="btn primary" onclick="saveLead()">Save</button>
      </div>
    </section>`;
  window._editingLead = lead;
}
function saveLead(){
  const lead = window._editingLead; if(!lead) return;
  const name=$('#ld_name').value.trim(), phone=$('#ld_phone').value.trim(); if(!name||!phone) return toast('Name and Phone are required');
  lead.name=name; lead.phone=phone;
  lead.type=$('#ld_type').value; lead.stage=$('#ld_stage').value;
  lead.aia=$('#ld_aia').checked; lead.fiber=$('#ld_fiber').checked; lead.isp=$('#ld_isp').value.trim();
  lead.quote_price=$('#ld_qp').value.trim(); lead.quick_quote_id=$('#ld_qq').value.trim(); lead.current_bill=$('#ld_cb').value.trim();
  const purpose=$('#ld_purpose').value, resolution=$('#ld_resolution').value, desc=$('#ld_desc').value.trim();
  if(purpose||resolution||desc) lead.logs.push({purpose,resolution,desc,time:new Date().toLocaleString()});
  let arr=Leads(); const i=arr.findIndex(x=>x.id===lead.id); if(i>=0) arr[i]=lead; else arr.unshift(lead);
  setLeads(arr); toast('Lead saved'); renderLeads();
}

function renderProfile(){
  const u=getUser();
  $('#content').innerHTML = `
    <section class="tile-full card"><h3 style="margin:0 0 10px">My Profile</h3>
      <div class="grid cols-2">
        <label>Full Name <input id="me_name" value="${u?.name||''}"></label>
        <label>Role <input value="${u?.role||''}" disabled></label>
      </div>
      <div class="grid cols-2">
        <label>New Password <input id="pw_new" type="password"></label>
        <label>Confirm New Password <input id="pw_new2" type="password"></label>
      </div>
      <div class="row right"><button class="btn outline" onclick="saveProfile()">Save</button><button class="btn" onclick="logout()">Log Out</button></div>
    </section>`;
}
function saveProfile(){
  const me=getUser(); const users=Users();
  me.name=$('#me_name').value.trim()||me.name;
  const p1=$('#pw_new')?.value||'', p2=$('#pw_new2')?.value||'';
  if(p1||p2){
    if(p1!==p2) return toast('Passwords do not match');
    const idx=users.findIndex(u=>u.id===me.id); if(idx>=0) users[idx].pwHash=p1;
  }
  setUser(me);
  const idx=users.findIndex(u=>u.id===me.id); if(idx>=0) users[idx].name=me.name; setUsers(users);
  toast('Profile updated');
}
function logout(){ if(!getRemember()) localStorage.removeItem(LS+'user'); showAuth(); toast('Logged out'); }

function renderStore(){
  const u=getUser(); const store=(Stores()||[]).find(s=>s.id=== (u?.storeId||null));
  $('#content').innerHTML = `
    <section class="tile-full card"><h3 style="margin-top:0">Store Profile — ${store?.name||'N/A'}</h3>
      <div class="grid cols-2">
        <label>Store PIN <input id="sp_pin" value="${store?.pin||''}"></label>
      </div>
      <div class="row right">${(u?.role==='supervisor'||u?.role==='area')?'<button class="btn primary" onclick="saveStore()">Save</button>':''}</div>
    </section>`;
}
function saveStore(){ const u=getUser(); const sts=Stores(); const st=sts.find(s=>s.id===(u?.storeId||null)); if(!st) return toast('No store'); st.pin=$('#sp_pin').value.trim(); setStores(sts); toast('Store updated'); }

function renderSettings(){
  const t=getSummaryTime();
  $('#content').innerHTML = `
    <section class="tile-full card"><h3 style="margin-top:0">Settings</h3>
      <div class="grid cols-2">
        <div class="row"><button id="st_notify" class="btn" type="button" onclick="enableNotify()">Enable Notifications</button></div>
        <label>Daily Summary Time (HH:MM)<input id="st_summaryTime" value="${t}" placeholder="17:30" oninput="setSummary()"></label>
      </div>
      <div class="muted">Background push requires a server; this build triggers a daily alert while the app is open.</div>
    </section>`;
}
function enableNotify(){ if(!('Notification' in window)) return toast('Notifications API unavailable'); Notification.requestPermission().then(p=>{ if(p==='granted') notify('Notifications enabled'); else toast('Permission denied'); }); }
function setSummary(){ setSummaryTime($('#st_summaryTime').value.trim()); toast('Summary time set'); }

function renderArea(){
  const sts=Stores()||[]; const all=Leads(); const total=all.length, open=all.filter(l=>l.stage!=='Closed').length, closed=total-open;
  $('#content').innerHTML = `
    <section class="tile-full card"><div class="kpis">
      ${kpi('Total Leads', total)} ${kpi('Open', open)} ${kpi('Closed', closed)} ${kpi('Stores', sts.length)}
    </div></section>
    <section class="tile-full card"><h3 style="margin-top:0">Stores</h3>
      <div class="row"><input id="newStoreName" class="input" placeholder="New Store Name"><input id="newStorePin" class="input" placeholder="PIN"><button class="btn primary" onclick="addStore()">Add Store</button></div>
      <div id="storeList" class="table" style="margin-top:10px"></div>
    </section>`;
  window._areaStores = sts; drawStores();
}
function drawStores(){
  const sts=window._areaStores||[];
  document.getElementById('storeList').innerHTML = (sts.map(s=>`<div class="row"><div><b>${s.name}</b> — PIN ${s.pin}</div><div class="row"><button class="btn small" onclick="switchStore('${s.id}')">Switch</button><button class="btn small outline" onclick="removeStore('${s.id}')">Delete</button></div></div>`).join('') || '<div class="muted">No stores</div>');
}
function addStore(){ const name=$('#newStoreName').value.trim(), pin=$('#newStorePin').value.trim(); if(!name||!pin) return toast('Enter name and PIN'); const sts=Stores(); sts.push({id:'store-'+uid(), name, pin, employees:[]}); setStores(sts); window._areaStores=sts; drawStores(); toast('Store added'); }
function switchStore(id){ setCurrentStoreId(id); toast('Switched store'); renderHome(); }
function removeStore(id){ const ns=(Stores()||[]).filter(s=>s.id!==id); setStores(ns); window._areaStores=ns; drawStores(); toast('Store deleted'); }

// Blue assistant
function toggleBlue(){ const w=$('#blueWidget'); w.hidden=!w.hidden; if(!w.hidden) $('#blueInput').focus(); }
function blueSay(t){ const d=document.createElement('div'); d.textContent=t; const log=document.getElementById('blueLog'); log.appendChild(d); log.scrollTop=1e9; }
function blueHandle(q){ q=q.toLowerCase();
  if(q.includes('dashboard')||q.includes('home')){ blueSay('Opening dashboard…'); renderHome(); return; }
  if(q.includes('lead') && q.includes('new')){ blueSay('Opening new lead…'); openLeadEditor(null); return; }
  if(q.includes('lead')){ blueSay('Opening leads…'); renderLeads(); return; }
  if(q.includes('profile')){ blueSay('Opening profile…'); renderProfile(); return; }
  if(q.includes('store')){ blueSay('Opening store…'); renderStore(); return; }
  if(q.includes('area')){ blueSay('Opening area…'); renderArea(); return; }
  if(q.includes('setting')){ blueSay('Opening settings…'); renderSettings(); return; }
  blueSay('I can navigate: dashboard, leads, new lead, profile, store, area, settings.');
}
function blueSend(){ const q=$('#blueInput').value.trim(); if(!q) return; blueSay('You: '+q); blueHandle(q); $('#blueInput').value=''; }
function blueGreet(){ const u=getUser(); $('#blueWidget').hidden=false; blueSay(`Hi ${u?.name||'there'} — I'm Blue, your AT&T sales coach.`); }

// Auth overlay
function showAuth(){ $('#authOverlay').style.display='grid'; goSignInTab(); }
function hideAuth(){ $('#authOverlay').style.display='none'; }
function goSignInTab(){ $('#signInForm').style.display='grid'; $('#signUpForm').style.display='none'; $('#authTitle').textContent='Welcome — Sign in'; }
function goSignUpTab(){ $('#signInForm').style.display='none'; $('#signUpForm').style.display='grid'; $('#authTitle').textContent='Create account'; adjustPinVisibility(); }

function adjustPinVisibility(){ const role=($('#su_role')||{value:'employee'}).value; const wrap=$('#su_pin_wrap'); const help=$('#su_help');
  if(role==='area'){ wrap.style.display='none'; help.textContent='Area Leaders do not need a PIN and can manage all stores.'; }
  else { wrap.style.display='block'; help.innerHTML='Hamilton store PIN is <b>6472</b>. Area Leaders do not need a PIN.'; }
}

function doSignUp(){
  ensureHamilton();
  const empid=$('#su_empid').value.trim(), name=$('#su_name').value.trim();
  const pw=$('#su_pw').value, pw2=$('#su_pw2').value, role=$('#su_role').value;
  if(!empid||!name||!pw||!pw2) return toast('Fill all required fields');
  if(pw!==pw2) return toast('Passwords do not match');
  const users=Users();
  if(users.some(u=>u.employeeId===empid)) return toast('Employee ID exists');
  let storeId=null;
  if(role==='area'){ ensureHamilton(); storeId='store-hamilton'; }
  else {
    const pin=($('#su_pin')?.value||'').trim();
    const ham=(Stores()||[]).find(s=>s.id==='store-hamilton');
    if(!ham) return toast('Hamilton store missing');
    if(pin!==ham.pin) return toast('Incorrect Store PIN');
    storeId=ham.id;
  }
  const u={id:uid(), employeeId:empid, name, role, pwHash:pw, storeId};
  users.push(u); setUsers(users);
  setUser({id:u.id,name:u.name,role:u.role,storeId:u.storeId,employeeId=u.employeeId});
  setCurrentStoreId(storeId);
  hideAuth(); renderHome(); blueGreet(); notify('Account created');
}

function doSignIn(){
  const empid=$('#si_empid').value.trim(), pw=$('#si_pw').value; const remember=$('#si_remember').checked;
  setRemember(remember);
  const u=(Users()||[]).find(x=>x.employeeId===empid); if(!u) return toast('User not found');
  if(u.pwHash!==pw) return toast('Wrong password');
  setUser({id:u.id,name:u.name,role:u.role,storeId:u.storeId,employeeId:u.employeeId});
  setCurrentStoreId(u.storeId||'store-hamilton');
  hideAuth(); renderHome(); blueGreet(); toast('Signed in');
}

function doSkipDemo(){ preloadDemo(); hideAuth(); renderHome(); blueGreet(); toast('Signed in to demo'); }

// Password reset modal
function openResetModal(){
  $('#resetModal').style.display='grid';
  const selSrc=$('#resetTarget'); if(selSrc){ $('#rm_target').value = selSrc.value; }
  adjustResetView();
}
function closeResetModal(){ $('#resetModal').style.display='none'; }
function adjustResetView(){
  const t=$('#rm_target').value;
  const show=(id,vis)=>{ const el=$('#'+id); if(el) el.style.display=vis?'block':'none'; };
  if(t==='employee'){
    show('rm_sup_id',true); show('rm_sup_pw',true); show('rm_area_id',false); show('rm_area_pw',false);
    show('rm_target_emp',true); show('rm_target_sup',false);
    $('#rm_scope').textContent='Supervisor credentials required to reset an Employee password (same store).';
  } else {
    show('rm_sup_id',false); show('rm_sup_pw',false); show('rm_area_id',true); show('rm_area_pw',true);
    show('rm_target_emp',false); show('rm_target_sup',true);
    $('#rm_scope').textContent='Area Leader credentials required to reset a Supervisor password.';
  }
}
function applyReset(){
  const target=$('#rm_target').value;
  const users=Users();
  if(target==='employee'){
    const supId=$('#rm_supId').value.trim(), supPw=$('#rm_supPw').value;
    const empId=$('#rm_empId').value.trim();
    const np=$('#rm_np').value, np2=$('#rm_np2').value;
    if(!supId||!supPw||!empId||!np||!np2) return toast('Fill all fields');
    const sup=users.find(u=>u.employeeId===supId && u.role==='supervisor');
    if(!sup) return toast('Supervisor not found');
    if(sup.pwHash!==supPw) return toast('Supervisor password incorrect');
    const emp=users.find(u=>u.employeeId===empId && u.role==='employee' && u.storeId===sup.storeId);
    if(!emp) return toast('Employee not found in supervisor\'s store');
    if(np!==np2) return toast('Passwords do not match');
    emp.pwHash=np; setUsers(users); toast('Employee password updated'); closeResetModal();
  } else {
    const areaId=$('#rm_areaId').value.trim(), areaPw=$('#rm_areaPw').value;
    const supTarget=$('#rm_supTargetId').value.trim();
    const np=$('#rm_np').value, np2=$('#rm_np2').value;
    if(!areaId||!areaPw||!supTarget||!np||!np2) return toast('Fill all fields');
    const area=users.find(u=>u.employeeId===areaId && u.role==='area');
    if(!area) return toast('Area Leader not found');
    if(area.pwHash!==areaPw) return toast('Area password incorrect');
    const sup=users.find(u=>u.employeeId===supTarget && u.role==='supervisor');
    if(!sup) return toast('Supervisor not found');
    if(np!==np2) return toast('Passwords do not match');
    sup.pwHash=np; setUsers(users); toast('Supervisor password updated'); closeResetModal();
  }
}

// Helpers for header
function toggleMenu(){ const sb=$('#sidebar'); sb.style.display = (sb.style.display==='none'?'block':''); }
function updateAreaNav(){ const u=getUser(); const btn=$('#btnArea'); if(btn) btn.style.display=(u?.role==='area')?'block':'none'; }
function enableNotify(){ if(!('Notification' in window)) return toast('Notifications API unavailable'); Notification.requestPermission().then(p=>{ if(p==='granted') notify('Notifications enabled'); else toast('Permission denied'); }); }

// Init — always Sign-In first
(function init(){
  ensureHamilton();
  if('serviceWorker' in navigator){ navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => { try{r.unregister()}catch(e){} })); caches.keys().then(keys=>Promise.all(keys.map(k=>caches.delete(k)))); }
  showAuth();
  updateAreaNav();
})();
