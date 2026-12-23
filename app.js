const $=s=>document.querySelector(s),modal=$('dialog')
const paths={food:'M4 3v7q3 4 6 0V3M7 3v18M19 3q-6 4-5 11h5M19 3v18',home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',stats:'M4 20V10h3v10zM11 20V4h3v16zM18 20v-7h3v7z',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',bar:'M4 6v12M8 4v16M16 4v16M20 6v12M1 12h22',arrow:'M4 12h16m-7-7 7 7-7 7',play:'M6 4v16l13-8z',edit:'M4 16 16 4l4 4L8 20H4zM13 7l4 4',cal:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',x:'M5 5l14 14M5 19 19 5',bolt:'M14 2 4 14h7l-1 8 10-13h-7z'}
const icon=k=>`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="${k=='play'?'currentColor':'none'}"><path d="${paths[k]}"/></svg>`
const plans=[
['Upper Body',30,'Menengah','Pemanasan bahu|Dumbbell curl × 12|Shoulder press × 10|Dumbbell row × 12|Push-up × 8|Peregangan bahu'],
['Lower Body',25,'Menengah','Pemanasan kaki|Squat × 12|Reverse lunge × 10 per sisi|Glute bridge × 12|Calf raise × 15'],
['Kardio',20,'Pemula','Jalan santai 5 menit|Jalan cepat 5 menit|Joging 5 menit|Jalan santai 5 menit'],
['Yoga & Mobilitas',15,'Pemula','Cat-cow × 8|Child’s pose 30 detik|Low lunge 30 detik per sisi|Triangle pose 30 detik per sisi|Relaksasi 2 menit'],
['Full Body',35,'Menengah','Pemanasan|Squat × 12|Push-up × 10|Dumbbell row × 10|Plank 30 detik|Pendinginan']]
let data=JSON.parse(localStorage.getItem('myfit-v1')||'null')||{name:'Atlet',goal:3,logs:[]},page=0
function save(){try{localStorage.setItem('myfit-v1',JSON.stringify(data))}catch{alert('Penyimpanan gagal. Data hanya tersedia sampai halaman ditutup.')}}
const date=d=>d.toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})
// Gross energy estimates, 2024 Adult Compendium. Cardio has four equal intervals.
const mets=[3.5,3,(2.3+4.8+7.5+2.3)/4,2.3,3.5]
function energy(i,seconds){
 return data.weight ? mets[i]*3.5*data.weight*seconds/12000 : null
}
function kcal(value){
 return value==null?'—':value.toLocaleString('id-ID',{maximumFractionDigits:1})+' kkal'
}
function weeklyEnergy(logs){
 const tracked=logs.filter(l=>Number.isFinite(l.kcal))
 const sum=tracked.reduce((n,l)=>n+l.kcal,0)
 return '<div class="energy">'+(tracked.length||data.weight?
  '<div>Estimasi minggu ini <span>'+kcal(sum)+'</span></div><small>'+tracked.length+' dari '+logs.length+' sesi dengan data kalori</small>':'')+
  (!data.weight?'<button class="link" onclick="settings()">Atur berat untuk hitung kalori '+icon('arrow')+'</button>':'')+'</div>'
}
function week(){
 const now=new Date(),start=new Date()
 start.setHours(0,0,0,0);start.setDate(now.getDate()-(now.getDay()+6)%7)
 const logs=data.logs.filter(l=>l.time>=+start&&l.time<=+now),pct=Math.round(100*logs.length/data.goal)
 return `<section class="box week"><div class="row"><h2>Target mingguan</h2><button onclick="settings()" aria-label="Ubah target">${icon('edit')}</button></div>
 <div class="line"><div class="ring" style="--pct:${Math.min(pct,100)}%"><b>${pct}%</b></div><div><h2><span>${logs.length}</span> / ${data.goal} sesi</h2><p>${logs.length>=data.goal?'Target tercapai!':data.goal-logs.length+' sesi lagi minggu ini'}</p></div></div>
 ${weeklyEnergy(logs)}<div class="days">${'Sen Sel Rab Kam Jum Sab Min'.split(' ').map(day=>{
 let html=`<div>${day}<b class="${date(start)==date(now)?'today':''} ${logs.some(l=>date(new Date(l.time))==date(start))?'done':''}">${start.getDate()}</b></div>`
 start.setDate(start.getDate()+1);return html}).join('')}</div></section>`
}
const meta=i=>`<div class="meta">${icon('clock')}${plans[i][1]} menit<i></i>${icon('bar')}${plans[i][3].split('|').length} gerakan</div>`
function cards(ids){return '<div class="cards">'+ids.map(i=>`<button class="card box" onclick="preview(${i})"><img src="${i}.jpg" alt=""><strong class="badge">${plans[i][2]}</strong><div class="row"><div><h3>${plans[i][0]}</h3>${meta(i)}</div><div class="round">${icon('arrow')}</div></div></button>`).join('')+'</div>'}
function render(n=page){
 if(n===3&&page!==3)foodDay=localDay()
 if(page!==n)window.scrollTo(0,0)
 page=n
 $('nav').innerHTML=['Beranda','Latihan','Progres','Makan'].map((t,i)=>`<button onclick="render(${i})" class="${i==n?'active':''}" aria-current="${i==n?'page':'false'}">${icon(['home','bar','stats','food'][i])}${t}</button>`).join('')
 $('.avatar').textContent=data.name.slice(0,2).toUpperCase()
 if(n===3)return renderFood()
 const i=data.logs.length?(data.logs[0].id+1)%plans.length:0
 $('main').innerHTML=n==0?`<div class="row"><div><h1>Halo, <b id="person"></b>!</h1><p>Siap untuk latihan hari ini?</p></div><div class="meta date">${icon('cal')}${new Date().toLocaleDateString('id-ID',{weekday:'long'})}, ${date(new Date())}</div></div>
 <div class="grid"><section class="hero box" style="background-image:linear-gradient(90deg,#131619 1%,#131619e8 30%,#10131611 90%),url(${i}.jpg)"><div class="tag">${icon('bolt')} LATIHAN HARI INI</div><h2>${plans[i][0]}</h2>${meta(i)}<button class="primary" onclick="preview(${i})">${icon('play')} Mulai latihan</button></section>${week()}</div>
 <div class="row"><h2>Pilihan latihan</h2><button class="link" onclick="render(1)">Lihat semua ${icon('arrow')}</button></div>${cards([1,2,3,0,4].filter(x=>x!=i).slice(0,3))}`:
 n==1?'<h1>Semua latihan</h1>'+cards([0,1,2,3,4]):
 `<h1>Progres saya</h1><div class="grid"><div class="box week"><h2>Riwayat latihan</h2><p>${data.logs.length} sesi selesai</p>${data.logs.map(l=>`<div class="entry row"><div>${plans[l.id][0]}<p>${date(new Date(l.time))}</p></div><div style="text-align:right">${duration(l.seconds)}<br><span>${l.kcal==null?"—":"≈ "+kcal(l.kcal)}</span></div></div>`).join('')||'<button class="primary" onclick="render(1)">Pilih latihan</button>'}</div>${week()}</div>`
 if(!n)$('#person').textContent=data.name
}
function show(title,body){
 modal.innerHTML=`<div class="row"><h2>${title}</h2><button aria-label="Tutup" onclick="modal.close()">${icon('x')}</button></div>`+body
 if(!modal.open)modal.showModal()
}
function settings(back){
 show('Profil & target',`<form><label>Nama<input maxlength="20" required pattern=".*\\S.*"></label><label>Target sesi per minggu<input type="number" min="1" max="21" required value="${data.goal}"></label><label>Berat badan (kg, opsional)<input id="kg" type="number" inputmode="decimal" min="0.1" max="999" step="0.1" placeholder="Contoh 65" value="${data.weight??''}"></label><p>Berat disimpan di browser ini. Estimasi kalori mencakup energi istirahat selama timer berjalan. Hasil bergantung pada intensitas latihan.</p><button class="primary">Simpan</button></form>`)
 $('input').value=data.name
 $('form').onsubmit=e=>{e.preventDefault();data.name=$('input').value.trim();data.goal=+$('input[type=number]').value;data.weight=Number($("#kg").value)||null;save();render();if(Number.isInteger(back))preview(back);else modal.close()}
}
const moves=i=>plans[i][3].split('|')
function preview(i){
 show(plans[i][0],`<p>${plans[i][2]} · Estimasi ${plans[i][1]} menit</p><div class="energy">${data.weight?'Estimasi untuk durasi ini <span>'+kcal(energy(i,plans[i][1]*60))+'</span>':''}<button class="link" onclick="settings(${i})">${data.weight?data.weight+" kg · Ubah berat":"Atur berat untuk hitung kalori"}</button></div>${exerciseRows(i)}<button class="primary" onclick="start(${i})">${icon('play')} Mulai sesi</button>`)
}
const duration=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
function start(i){
 let since=Date.now(),elapsed=0,running=true
 const total=()=>elapsed+(running?Date.now()-since:0)
 show(plans[i][0],`<div id="timer">00:00</div><div style="text-align:center">${data.weight?'Estimasi <span id="burn">0 kkal</span>':''}</div><button id="pause" class="sub">Jeda</button><p>Tandai setiap gerakan yang sudah selesai.</p>${exerciseRows(i,true)}<button class="primary" disabled id="finish">Selesaikan sesi</button>`)
 const timer=$('#timer'),burn=$('#burn'),interval=setInterval(()=>{
  const seconds=Math.floor(total()/1000)
  timer.textContent=duration(seconds)
  if(burn)burn.textContent=kcal(energy(i,seconds))
 },250)
 modal.onclose=()=>{clearInterval(interval);modal.onclose=null}
 $('#pause').onclick=e=>{elapsed=total();since=Date.now();running=!running;e.target.textContent=running?'Jeda':'Lanjutkan'}
 document.querySelectorAll('.check').forEach(b=>b.onclick=()=>{b.textContent=(b.classList.toggle('checked')?'✓':'○')+b.textContent.slice(1);$('#finish').disabled=!!$('.check:not(.checked)')})
 $('#finish').onclick=()=>{const seconds=Math.floor(total()/1000);data.logs.unshift({id:i,time:Date.now(),seconds,kcal:energy(i,seconds)});save();modal.close();render(2)}
}
render()
