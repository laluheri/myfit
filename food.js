// Values per 100 g edible portion, except custom entries (per serving).
const foods=[
 ['Nasi putih',180,3],['Dada ayam panggang',165,31],['Tempe pasar goreng',336,20],
 ['Telur rebus',155,12.6],['Pisang ambon',108,1],['Roti putih',248,8],
 ['Bayam rebus',23,1.2],['Kembang tahu rebus',90,10.7],['Nasi tim',120,2.4]
]
const meals=['Sarapan','Makan siang','Makan malam','Camilan']
data.diary??={}
data.targets??={}
const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
let foodDay=localDay()
const fmt=n=>n.toLocaleString('id-ID',{maximumFractionDigits:1})
const portion=(item,key)=>item[key]*item.qty/(item.custom?1:100)
const entries=()=>data.diary[foodDay]||[]
const goalForDay=()=>data.targets[Object.keys(data.targets).filter(d=>d<=foodDay).sort().pop()]||{}
function changeDay(day){
 if(!day||day>localDay())return render(3)
 foodDay=day
 render(3)
}
function stepDay(n){
 const d=new Date(foodDay+'T12:00:00')
 d.setDate(d.getDate()+n)
 changeDay(localDay(d))
}
function nutritionBar(label,value,goal,unit){
 const diff=Math.round((goal-value)*10)/10
 return `<div class="nutrient"><strong>${label}</strong>
 <div><b>${fmt(value)}</b> ${goal?'/ '+fmt(goal):''} ${unit}</div>
 ${goal?`<progress max="${goal}" value="${Math.min(value,goal)}"></progress>
 <small>${diff===0?'Target tercapai':diff>0?'Sisa '+fmt(diff)+' '+unit:'Melebihi target '+fmt(-diff)+' '+unit}</small>`:''}</div>`
}
function renderFood(){
 const rows=entries(),goal=goalForDay(),today=foodDay===localDay()
 const sum=k=>rows.reduce((s,r)=>s+portion(r,k),0)
 $('main').innerHTML=`<div class="row"><h1>Jurnal makan</h1><button class="link" onclick="changeDay(localDay())" ${today?'disabled':''}>Hari ini</button></div>
 <div class="foodDate row"><button class="round" aria-label="Hari sebelumnya" onclick="stepDay(-1)">‹</button>
 <input type="date" aria-label="Tanggal jurnal" value="${foodDay}" max="${localDay()}" onchange="changeDay(this.value)">
 <button class="round" aria-label="Hari berikutnya" onclick="stepDay(1)" ${today?'disabled':''}>›</button></div>
 <div class="foodGrid"><section class="box week">
 <div class="row"><h2>Target bulking</h2><button class="link" onclick="editGoals()">${icon('edit')}${goal.cal?'Ubah':'Atur'}</button></div>
 ${nutritionBar('Kalori',sum('cal'),goal.cal,'kkal')}
 ${nutritionBar('Protein',sum('protein'),goal.protein,'g')}
 <p>Asupan makanan dihitung terpisah dari kalori latihan.</p>
 <button class="primary" onclick="editFood()">＋ Tambah makanan</button></section>
 <section class="box week"><h2>Catatan makan</h2>
 ${rows.length?'':'<p>Belum ada makanan yang dicatat untuk tanggal ini.</p>'}
 ${meals.map((m,j)=>rows.some(r=>r.meal===j)?'<h3 class="mealTitle">'+m+'</h3>'+rows.map((r,i)=>r.meal!==j?'':`<button class="foodRow row" onclick="editFood(${i})"><div><strong id="food${i}"></strong>
 <p>${fmt(r.qty)} ${r.custom?'porsi':'g'} · ${fmt(portion(r,'protein'))} g protein</p></div><span>${kcal(portion(r,'cal'))}</span></button>`).join(''):'').join('')}
 </section></div>`
 rows.forEach((r,i)=>$('#food'+i).textContent=r.name)
}
function editGoals(){
 const goal=goalForDay()
 show('Target harian',`<form><p>Berlaku mulai ${date(new Date(foodDay+'T12:00:00'))} sampai target berikutnya.</p>
 <label>Kalori (kkal)<input id="calGoal" type="number" min="1" required inputmode="numeric" value="${goal.cal??''}"></label>
 <label>Protein (g, opsional)<input id="proGoal" type="number" min="0.1" step="0.1" inputmode="decimal" value="${goal.protein||''}"></label>
 <button class="primary">Simpan target</button></form>`)
 $('form').onsubmit=e=>{
  e.preventDefault()
  data.targets[foodDay]={cal:+$('#calGoal').value,protein:+$('#proGoal').value}
  save();modal.close();renderFood()
 }
}
function editFood(index){
 const old=entries()[index],selected=old?.custom?-1:Math.max(0,foods.findIndex(f=>f[0]===old?.name))
 show(old?'Ubah makanan':'Tambah makanan',`<form class="foodForm">
 <label>Waktu makan<select id="meal">${meals.map((m,i)=>'<option value="'+i+'">'+m+'</option>').join('')}</select></label>
 <label>Makanan<select id="choice">${foods.map((f,i)=>'<option value="'+i+'">'+f[0]+'</option>').join('')}<option value="-1">Lainnya · Input per porsi</option></select></label>
 <fieldset hidden><label>Nama makanan<input id="dish" maxlength="70" required pattern=".*\\S.*"></label>
 <div class="row"><label>kkal / porsi<input type="number" min="0" required step="any" inputmode="decimal" id="cal"></label>
 <label>Protein (g) / porsi<input type="number" min="0" required step="any" inputmode="decimal" id="pro"></label></div></fieldset>
 <label><b id="amount"></b><input type="number" id="qty" min="0.01" step="any" required inputmode="decimal"></label>
 <output id="nutrition"></output>
 <small id="source"></small>
 <button class="primary">Simpan makanan</button>
 ${old?'<button type="button" class="sub" id="removeFood">Hapus catatan</button>':''}</form>`)
 const form=$('.foodForm'),choice=$('#choice')
 choice.value=selected
 $('#meal').value=old?.meal??0
 if(old?.custom){
  $('#dish').value=old.name;$('#cal').value=old.cal;$('#pro').value=old.protein
 }
 function read(){
  const custom=choice.value==='-1'
  const [name,cal,protein]=foods[+choice.value]||[$('#dish').value.trim(),+$('#cal').value,+$('#pro').value]
  return {name,cal,protein,custom,qty:+$('#qty').value,meal:+$('#meal').value}
 }
 function previewFood(){
  const r=read()
  $('#nutrition').textContent='Estimasi '+kcal(portion(r,'cal'))+' · '+fmt(portion(r,'protein'))+' g protein'
 }
 function selectFood(first){
  const custom=choice.value==='-1'
  $('fieldset').hidden=$('fieldset').disabled=!custom
  $('#amount').textContent=custom?'Jumlah porsi':'Berat yang dimakan (gram)'
  $('#qty').value=first&&old?old.qty:custom?1:100
  const source={1:'171477',3:'173424'}[choice.value]
  $('#source').innerHTML=custom?'Gunakan nilai per porsi pada label. Untuk setengah porsi, masukkan 0,5.':
   'Estimasi per 100 g bagian yang dimakan dari '+(source?'<a href="https://tools.myfooddata.com/nutrition-facts/'+source+'/100g/1" target="_blank" rel="noopener">MyFoodData</a>':'<a href="https://repo.upertis.ac.id/1110/1/32%20Tabel%20Komposisi%20Pangan%20Indonesia.pdf" target="_blank" rel="noopener">TKPI</a>')+'. Resep dapat berbeda.'
  previewFood()
 }
 selectFood(true)
 choice.onchange=()=>selectFood(false)
 form.oninput=previewFood
 function commit(rows){
  data.diary[foodDay]=rows
  save();modal.close();renderFood()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const rows=entries().slice()
  rows[index??rows.length]=read()
  commit(rows)
 }
 if(old)$('#removeFood').onclick=()=>{
  if(confirm('Hapus '+old.name+' dari jurnal ini?'))commit(entries().filter((_,i)=>i!==index))
 }
}
