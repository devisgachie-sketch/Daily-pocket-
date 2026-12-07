const $=id=>document.getElementById(id),read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(d))}catch{return d}},save=(k,v)=>localStorage.setItem(k,JSON.stringify(v)),fmt=n=>new Intl.NumberFormat(undefined,{maximumFractionDigits:2}).format(Number(n)||0),kes=n=>'KES '+fmt(n),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));$('date').textContent=new Intl.DateTimeFormat(undefined,{day:'numeric',month:'short',weekday:'short'}).format(new Date());function tx(){return read('dp2-tx',[])}function stats(){let a=tx(),i=a.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0),e=a.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0);$('income').textContent=kes(i);$('expenses').textContent=kes(e);$('balance').textContent=kes(i-e)}stats();function openTool(t){let p=$('panel');if(t==='money'){p.innerHTML=`<h3>Money manager</h3><p class="muted">Record income and expenses. Data stays in this browser on this device.</p><div class="row"><div class="field"><label>Type</label><select id="type"><option value="expense">Expense</option><option value="income">Income</option></select></div><div class="field"><label>Amount (KES)</label><input id="amount" type="number" min="0.01" placeholder="e.g. 250"></div></div><div class="field"><label>Description</label><input id="desc" placeholder="e.g. Transport or salary"></div><button class="action" id="add">Save transaction</button><div class="summary" id="sum"></div><ul class="list" id="txlist"></ul>`;let render=()=>{let a=tx(),i=a.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0),e=a.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0);$('sum').innerHTML=`Income <b>${kes(i)}</b> · Expenses <b>${kes(e)}</b> · Balance <b>${kes(i-e)}</b>`;$('txlist').innerHTML=a.length?a.slice().reverse().map(x=>`<li><span>${esc(x.desc)}<br><small>${x.type}</small></span><b>${x.type==='income'?'+':'−'} ${kes(x.amount)}</b></li>`).join(''):'<li class="muted">No transactions recorded yet.</li>';stats()};$('add').onclick=()=>{let amount=Number($('amount').value),desc=$('desc').value.trim();if(!desc||amount<=0||!Number.isFinite(amount)){alert('Enter a description and a positive amount.');return}let a=tx();a.push({type:$('type').value,amount,desc});save('dp2-tx',a);$('amount').value='';$('desc').value='';render()};render()}
else if(t==='savings'){let a=read('dp2-goals');p.innerHTML=`<h3>Savings goals</h3><div class="field"><label>Goal name</label><input id="gn" placeholder="e.g. Emergency fund"></div><div class="row"><div class="field"><label>Target (KES)</label><input id="gt" type="number" min="1"></div><div class="field"><label>Already saved (KES)</label><input id="gs" type="number" min="0" value="0"></div></div><button class="action" id="goaladd">Create goal</button><div id="goals"></div>`;let render=()=>{$('goals').innerHTML=a.length?a.map((g,i)=>{let pct=Math.min(100,Math.round(g.saved/g.target*100));return `<div class="summary"><b>${esc(g.name)}</b><p>${kes(g.saved)} of ${kes(g.target)} · ${pct}%</p><div class="progress"><span style="width:${pct}%"></span></div><div class="field"><label>Add savings (KES)</label><input id="con${i}" type="number" min="0.01" placeholder="Amount"></div><button class="action" data-addgoal="${i}">Add</button> <button class="action" data-delgoal="${i}">Delete</button></div>`}).join(''):'<p class="muted">No savings goals yet.</p>';document.querySelectorAll('[data-addgoal]').forEach(b=>b.onclick=()=>{let i=+b.dataset.addgoal,v=Number($('con'+i).value);if(v>0){a[i].saved+=v;save('dp2-goals',a);render()}else alert('Enter an amount greater than zero.')});document.querySelectorAll('[data-delgoal]').forEach(b=>b.onclick=()=>{a.splice(+b.dataset.delgoal,1);save('dp2-goals',a);render()})};$('goaladd').onclick=()=>{let name=$('gn').value.trim(),target=Number($('gt').value),saved=Number($('gs').value||0);if(!name||target<=0||saved<0){alert('Enter a name and valid target.');return}a.push({name,target,saved});save('dp2-goals',a);render()};render()}

else if(t==='currency'){
p.innerHTML=`<h3>Live currency converter</h3>
<p class="muted">Exchange rates updated from an online rate provider.</p>
<div class="field">
<label>Amount</label>
<input id="ca" type="number" min="0" step="any" value="1">
</div>
<div class="row">
<div class="field">
<label>From</label>
<select id="cf">
<option>USD</option><option>KES</option><option>EUR</option><option>GBP</option><option>UGX</option><option>TZS</option><option>INR</option><option>ZAR</option><option>CAD</option><option>AUD</option><option>JPY</option><option>NGN</option><option>GHS</option>
</select>
</div>
<div class="field">
<label>To</label>
<select id="ct">
<option>KES</option><option>USD</option><option>EUR</option><option>GBP</option><option>UGX</option><option>TZS</option><option>INR</option><option>ZAR</option><option>CAD</option><option>AUD</option><option>JPY</option><option>NGN</option><option>GHS</option>
</select>
</div>
</div>
<button class="action" id="refreshRates">Refresh live rates</button>
<p class="result" id="converted">Loading exchange rates...</p>
<p class="muted" id="rateTime">Waiting for latest rates...</p>
<p class="muted" id="rateStatus"></p>
<p class="muted">Rates are indicative and may differ from bank, forex bureau and M-Pesa rates.</p>`;

let rates={};
let loadRates=async()=>{
let from=$('cf').value;
$('rateStatus').textContent='Connecting to exchange-rate service...';
try{
let response=await fetch('https://open.er-api.com/v6/latest/'+from);
if(!response.ok)throw new Error('Network error');
let data=await response.json();
if(data.result!=='success')throw new Error('Rate service unavailable');
rates=data.rates;
$('rateTime').textContent='Last updated: '+data.time_last_update_utc;
$('rateStatus').textContent='Live rates loaded successfully.';
convert();
}catch(error){
$('rateStatus').textContent='Could not load live rates. Check your internet and try again.';
$('converted').textContent='Rates unavailable.';
}
};
let convert=()=>{
let amount=Number($('ca').value);
let from=$('cf').value;
let to=$('ct').value;
if(!rates[from]||!rates[to]||!Number.isFinite(amount)||amount<0){
$('converted').textContent='Enter a valid amount.';
return;
}
let result=amount*rates[to]/rates[from];
$('converted').textContent=amount.toLocaleString()+' '+from+' = '+result.toLocaleString(undefined,{maximumFractionDigits:4})+' '+to;
};
$('ca').addEventListener('input',convert);
$('ct').addEventListener('change',convert);
$('cf').addEventListener('change',loadRates);
$('refreshRates').onclick=loadRates;
loadRates();
}
  
else if(t==='learn'){p.innerHTML=`<h3>Learning centre</h3><div class="summary"><b>English: Introduce yourself</b><p>Practise saying: “Hello, my name is ____. I am learning new skills.” Read it aloud three times.</p></div><div class="summary"><b>Computer basics: Files and folders</b><p>A file stores information. A folder helps organise files. Use clear names so you can find your work.</p></div>`}
else if(t==='quiz'){let qs=[['Which device moves the pointer on a computer?',['Monitor','Mouse','Printer'],1,'A mouse controls the pointer.'],['What is a useful first step in budgeting?',['Track income and spending','Ignore small costs','Spend without a plan'],0,'Tracking helps you understand your money.'],['Which is a polite greeting?',['Give me that','Hello, how are you?','Go away'],1,'That is a friendly greeting.']][Math.floor(Date.now()/86400000)%3];p.innerHTML=`<h3>Daily quiz</h3><p>${qs[0]}</p>${qs[1].map((x,i)=>`<label class="field"><input type="radio" name="q" value="${i}"> ${x}</label>`).join('')}<button class="action" id="check">Check answer</button><p id="answer" class="result"></p>`;$('check').onclick=()=>{let v=document.querySelector('input[name=q]:checked');$('answer').textContent=v?(+v.value===qs[2]?'Correct! ':'Not quite. ')+qs[3]:'Choose an answer first.'}}
else if(t==='notes'){p.innerHTML=`<h3>Quick notes</h3><div class="field"><label>Your note</label><textarea id="note" placeholder="Write something to remember..."></textarea></div><button class="action" id="saveNote">Save note</button><p id="noteResult" class="result"></p>`;$('note').value=localStorage.getItem('dp-note')||'';$('saveNote').onclick=()=>{localStorage.setItem('dp-note',$('note').value);$('noteResult').textContent='Saved on this device.'}}
else if(t==='calculator'){p.innerHTML=`<h3>Quick calculator</h3><div class="row"><div class="field"><label>First number</label><input id="a" type="number"></div><div class="field"><label>Second number</label><input id="b" type="number"></div></div><div class="field"><label>Operation</label><select id="op"><option value="+">Add (+)</option><option value="-">Subtract (−)</option><option value="*">Multiply (×)</option><option value="/">Divide (÷)</option></select></div><button class="action" id="calc">Calculate</button><p class="result" id="res"></p>`;$('calc').onclick=()=>{let a=Number($('a').value),b=Number($('b').value),o=$('op').value,r=o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:b===0?'Cannot divide by zero':a/b;$('res').textContent=r}}p.scrollIntoView({behavior:'smooth',block:'start'})}document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>openTool(b.dataset.tool));$('theme').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('dp2-theme',document.body.classList.contains('dark')?'dark':'light');$('theme').textContent=document.body.classList.contains('dark')?'☀':'☾'};if(localStorage.getItem('dp2-theme')==='dark'){document.body.classList.add('dark');$('theme').textContent='☀'}let deferred;$('install').hidden=true;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('install').hidden=false});$('install').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('install').hidden=true}};if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
