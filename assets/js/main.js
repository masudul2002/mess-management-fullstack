// Frontend logic: calls serverless API endpoints at /api/...
async function api(path, opts={}){
  const res = await fetch('/api/'+path, Object.assign({headers:{'Content-Type':'application/json'}}, opts));
  if(!res.ok) throw new Error('API error '+res.status);
  return res.json();
}

// admin functions
async function loadUsers(){ const data = await api('users'); return data; }
async function renderUsersTable(){
  const users = await loadUsers();
  const tbody = document.querySelector('#usersTable tbody'); tbody.innerHTML='';
  users.forEach(u=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${u.name}</td><td>${u.email||''}</td><td>${u.role||'border'}</td>
      <td class="actions"><button class="btn small" data-id="${u._id}" data-action="del">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  document.querySelectorAll('#usersTable button').forEach(b=>b.addEventListener('click', async ()=>{
    const id=b.dataset.id; if(confirm('Delete user?')){ await api('users/'+id,{method:'DELETE'}); renderUsersTable(); renderUserSelects(); renderDeposits(); renderMealsList(); }
  }));
}

async function renderUserSelects(){
  const users = await loadUsers();
  ['meal_user','dep_user','login_user'].forEach(id=>{
    const sel=document.getElementById(id); if(!sel) return; sel.innerHTML='';
    users.filter(u=>u.role!=='admin').forEach(u=>{ const opt=document.createElement('option'); opt.value=u._id; opt.textContent=u.name; sel.appendChild(opt); });
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  // admin page handlers
  const addUserBtn = document.getElementById('addUserBtn');
  if(addUserBtn){
    addUserBtn.addEventListener('click', async ()=>{
      const name=document.getElementById('u_name').value.trim(); const email=document.getElementById('u_email').value.trim(); const role=document.getElementById('u_role').value;
      if(!name){ alert('Name required'); return }
      await api('users',{method:'POST',body:JSON.stringify({name,email,role})}); document.getElementById('u_name').value=''; document.getElementById('u_email').value='';
      await renderUsersTable(); await renderUserSelects();
    });
    renderUsersTable(); renderUserSelects();
  }

  // meals
  const saveMealBtn = document.getElementById('saveMealBtn');
  if(saveMealBtn){
    saveMealBtn.addEventListener('click', async ()=>{
      const date=document.getElementById('meal_date').value; const userId=document.getElementById('meal_user').value;
      const b=Number(document.getElementById('meal_b').value||0); const l=Number(document.getElementById('meal_l').value||0); const d=Number(document.getElementById('meal_d').value||0);
      if(!date||!userId){ alert('Select date and user'); return }
      await api('meals',{method:'POST',body:JSON.stringify({date,userId,meals:{b,l,d}})});
      alert('Saved'); renderMealsList();
    });
    renderMealsList(); renderUserSelects();
  }

  // deposits
  const addDepBtn = document.getElementById('addDepBtn');
  if(addDepBtn){
    addDepBtn.addEventListener('click', async ()=>{
      const userId=document.getElementById('dep_user').value; const amount=Number(document.getElementById('dep_amount').value||0); const note=document.getElementById('dep_note').value;
      if(!userId||amount<=0){ alert('Select user and amount'); return }
      await api('deposits',{method:'POST',body:JSON.stringify({userId,amount,note})}); renderDeposits(); document.getElementById('dep_amount').value=''; document.getElementById('dep_note').value='';
    });
    renderDeposits(); renderUserSelects();
  }

  // settings
  const saveSettings = document.getElementById('saveSettings');
  if(saveSettings){
    (async ()=>{ const s=await api('settings'); document.getElementById('mealRate').value=s.mealRate; })();
    saveSettings.addEventListener('click', async ()=>{ const val=Number(document.getElementById('mealRate').value||0); await api('settings',{method:'PUT',body:JSON.stringify({mealRate:val})}); alert('Saved'); renderReport(); });
    renderReport();
  }

  // user page
  const userAddDep = document.getElementById('userAddDep');
  if(userAddDep){
    renderUserSelects();
    userAddDep.addEventListener('click', async ()=>{ const uid=document.getElementById('login_user').value; const amt=Number(document.getElementById('newDeposit').value||0); if(!uid||amt<=0){ alert('Select user+amount'); return } await api('deposits',{method:'POST',body:JSON.stringify({userId:uid,amount:amt,note:'User deposit'})}); renderMyDeposits(uid); renderMyMeals(uid); });
    document.getElementById('login_user').addEventListener('change', (e)=>{ const id=e.target.value; renderMyMeals(id); renderMyDeposits(id); });
  }
});

// render helpers that call API
async function renderMealsList(){
  const div=document.getElementById('mealsList'); if(!div) return; div.innerHTML='';
  const days = await api('meals');
  if(!days.length){ div.innerHTML='<p class="notice">No meals yet</p>'; return }
  days.forEach(d=>{
    const card=document.createElement('div'); card.className='small-card';
    let inner = `<strong>${d.date}</strong><div style="display:flex;gap:12px;margin-top:8px">`;
    for(const uid in d.meals){ const u = (await api('users')).find(x=>x._id===uid) || {name:'?'}; const m=d.meals[uid]; inner+=`<div style="flex:1;padding:8px;border-left:1px solid #eef6ff"><b>${u.name}</b><div>B:${m.b} L:${m.l} D:${m.d}</div></div>` }
    inner += `</div>`; card.innerHTML=inner; div.appendChild(card);
  });
}

async function renderDeposits(){
  const div=document.getElementById('depositsList'); if(!div) return; const deps = await api('deposits'); if(!deps.length){ div.innerHTML='<p class="notice">No deposits</p>'; return }
  const tbl=document.createElement('table'); tbl.className='table'; tbl.innerHTML='<thead><tr><th>User</th><th>Amount</th><th>Note</th></tr></thead>'; const tbody=document.createElement('tbody');
  for(const d of deps){ const u = (await api('users')).find(x=>x._id===d.userId) || {}; const tr=document.createElement('tr'); tr.innerHTML=`<td>${u.name||'?'}</td><td>${d.amount}</td><td>${d.note||''}</td>`; tbody.appendChild(tr); }
  tbl.appendChild(tbody); div.innerHTML=''; div.appendChild(tbl);
}

async function renderReport(){
  const area=document.getElementById('reportArea'); if(!area) return; const users=(await api('users')).filter(u=>u.role!=='admin'); let html='<table class="table"><thead><tr><th>User</th><th>Meals</th><th>Cost</th><th>Deposits</th><th>Balance</th></tr></thead><tbody>';
  for(const u of users){ const meals=(await api('meals')).reduce((s,d)=> s + ((d.meals[u._id])? (d.meals[u._id].b + d.meals[u._id].l + d.meals[u._id].d) : 0), 0); const s = await api('settings'); const cost=meals * s.mealRate; const deps=(await api('deposits')).filter(x=>x.userId===u._id).reduce((a,b)=>a+b.amount,0); html+=`<tr><td>${u.name}</td><td>${meals}</td><td>${cost.toFixed(2)}</td><td>${deps.toFixed(2)}</td><td>${(deps-cost).toFixed(2)}</td></tr>` }
  html+='</tbody></table>'; area.innerHTML=html;
}

async function renderMyMeals(userId){
  const area=document.getElementById('myMealsArea'); if(!area) return; const days=(await api('meals')).filter(d=>d.meals[userId]); area.innerHTML=''; if(!days.length) area.innerHTML='<p class="notice">No meals yet</p>';
  days.forEach(d=>{ const m=d.meals[userId]; const card=document.createElement('div'); card.className='small-card'; card.innerHTML=`<strong>${d.date}</strong><div>B:${m.b} L:${m.l} D:${m.d}</div><div>Total: ${m.b+m.l+m.d}</div>`; area.appendChild(card); });
  const s = await api('settings'); const mealsTotal = (await api('meals')).reduce((s2,d)=> s2 + ((d.meals[userId])? (d.meals[userId].b + d.meals[userId].l + d.meals[userId].d) : 0), 0);
  const deps = (await api('deposits')).filter(x=>x.userId===userId).reduce((a,b)=>a+b.amount,0);
  const totals = document.createElement('div'); totals.style.marginTop='12px'; totals.className='small-card'; totals.innerHTML=`<b>Total meals:</b> ${mealsTotal} | <b>Cost:</b> ${(mealsTotal * s.mealRate).toFixed(2)} | <b>Balance:</b> ${(deps - mealsTotal * s.mealRate).toFixed(2)}`;
  area.appendChild(totals);
}

async function renderMyDeposits(userId){
  const area=document.getElementById('myDepositsArea'); if(!area) return; const deps=(await api('deposits')).filter(d=>d.userId===userId); area.innerHTML=''; if(!deps.length) area.innerHTML='<p class="notice">No deposits</p>';
  const tbl=document.createElement('table'); tbl.className='table'; tbl.innerHTML='<thead><tr><th>Amount</th><th>Note</th></tr></thead>'; const tb=document.createElement('tbody');
  deps.forEach(d=>{ const tr=document.createElement('tr'); tr.innerHTML=`<td>${d.amount}</td><td>${d.note||''}</td>`; tb.appendChild(tr); });
  tbl.appendChild(tb); area.appendChild(tbl);
}
