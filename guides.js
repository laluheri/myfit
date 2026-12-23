// Coordinates in pairs: shoulder, hip, elbow, wrist, knee, ankle,
// then optional opposite knee, ankle, elbow and wrist.
const stand=[100,49,100,86,102,70,103,90,100,115,100,144]
const walk=[99,49,100,86,88,67,101,83,119,111,126,140,89,113,75,139,115,62,131,52]
const run=[108,46,99,82,91,59,101,76,127,92,119,120,78,102,51,95,124,60,140,47]
const lying=[142,134,99,134,122,139,101,141,78,110,58,141]
const tabletop=[122,96,80,96,122,119,122,143,80,142,45,142]
const raised=[100,49,100,86,76,49,76,27,90,114,85,144,110,114,115,144,124,49,124,27]
const push=[146,98,101,112,146,120,146,143,70,126,39,141]
const stride=p=>[...p.slice(0,4),...p.slice(12),...p.slice(8,12),...p.slice(4,8)]
const guides=[
 ['Angkat kedua lengan ke samping, lalu turunkan perlahan.',[...raised.slice(0,4),84,66,77,86,...raised.slice(8,16),116,66,123,86],[...raised.slice(0,6),54,49,...raised.slice(8,18),146,49]],
 ['Dekatkan siku ke badan. Tekuk siku untuk mengangkat beban, lalu turunkan perlahan.',stand,[100,49,100,86,102,70,122,64,100,115,100,144],[100,49,100,86,102,70,113,51,100,115,100,144]],
 ['Mulai dengan beban di dekat bahu. Dorong ke atas, lalu kembali perlahan.',raised,[100,49,100,86,90,29,90,8,...raised.slice(8,16),110,29,110,8]],
 ['Condongkan badan dari pinggul. Tarik siku ke belakang hingga beban mendekati rusuk.',[125,75,91,93,125,97,125,118,106,116,99,144],[125,75,91,93,102,68,108,90,106,116,99,144]],
 ['Jaga tubuh tetap lurus. Tekuk siku untuk menurunkan dada, lalu dorong kembali.',push,[146,122,101,129,125,124,146,143,70,135,39,141]],
 ['Tarik satu lengan melintasi dada dengan bantuan tangan lainnya. Ganti sisi.',raised,[100,49,100,86,104,55,125,54,...raised.slice(8,16),114,68,98,57]],
 ['Jalan di tempat sambil mengangkat lutut bergantian.',walk,stand,stride(walk),stand],
 ['Dorong pinggul ke belakang dan tekuk lutut searah jari kaki. Berdiri kembali.',stand,[106,71,81,101,127,72,148,73,111,116,100,144]],
 ['Langkahkan satu kaki ke belakang. Tekuk kedua lutut, lalu kembali berdiri. Ganti sisi.',stand,[99,76,99,112,103,97,105,116,130,115,130,144,76,136,47,140]],
 ['Berbaring dengan lutut ditekuk. Tekan telapak kaki dan angkat pinggul, lalu turunkan.',lying,[142,134,103,111,122,139,101,141,69,106,58,141]],
 ['Angkat tumit hingga bertumpu pada ujung kaki, lalu turunkan perlahan.',stand,stand.map((v,j)=>j%2?v-8:v)],
 ['Berjalan dengan langkah nyaman dan ayunkan lengan secara alami.',walk,stand,stride(walk),stand],
 ['Percepat langkah sambil mengayunkan lengan. Pertahankan satu kaki di tanah.',walk,stand,stride(walk),stand],
 ['Berlari ringan dengan langkah pendek dan bahu rileks.',run,stand,stride(run),stand],
 ['Dari posisi merangkak, lengkungkan punggung ke atas lalu turunkan perlahan.',tabletop,[124,101,80,100,123,122,122,143,80,142,45,142,80,142,45,142,123,122,122,143,102,122],[122,98,80,96,122,119,122,143,80,142,45,142,80,142,45,142,122,119,122,143,100,72]],
 ['Dari posisi merangkak, bawa pinggul ke arah tumit dan jangkau ke depan. Tahan.',tabletop,[90,129,49,121,111,137,133,143,80,142,45,142]],
 ['Tekuk lutut depan dan letakkan lutut belakang di lantai. Tahan lalu ganti sisi.',[101,62,100,100,106,83,112,102,127,114,130,144,79,142,43,142],[106,73,104,111,119,89,123,109,133,114,130,144,79,142,43,142]],
 ['Buka kaki lebar. Miringkan badan ke satu sisi dan rentangkan lengan atas. Ganti sisi.',[100,63,100,100,78,63,56,63,79,122,59,144,121,122,141,144,122,63,144,63],[135,86,100,100,132,108,129,130,79,122,59,144,121,122,141,144,138,64,141,42]],
 ['Berbaring telentang, lemaskan bahu dan bernapas perlahan.',[142,137,100,137,122,142,101,142,68,139,36,142],[142,134,100,137,122,142,101,142,68,139,36,142]],
 ['Tumpukan siku di bawah bahu. Jaga tubuh lurus dan tahan sambil tetap bernapas.',[146,121,101,129,146,143,170,143,70,135,39,141],[146,121,101,128,146,143,170,143,70,135,39,141]]
]
const guideIds=[[0,1,2,3,4,5],[6,7,8,9,10],[11,12,13,11],[14,15,16,17,18],[6,7,4,3,19,11]]
function demo(id){
 const [tip,...frames]=guides[id]
 const duration=[12,13].includes(id)?1.25:3.4
 const poses=[...frames,frames[0]].map(p=>{
  const [sx,sy,hx,hy]=p
  const head=[sx+(sx-hx)*.39,sy+(sy-hy)*.39]
  return [[sx,sy],[hx,hy],p.slice(4,6),p.slice(6,8),p.slice(8,10),p.slice(10,12),
    p.length>10?p.slice(12,14):p.slice(8,10),p.length>10?p.slice(14,16):p.slice(10,12),
    p.length>16?p.slice(16,18):p.slice(4,6),p.length>16?p.slice(18,20):p.slice(6,8),head,
    p.length>20?p.slice(20):[(sx+hx)/2,(sy+hy)/2]]
 })
 function attr(name,fn){
  const vals=poses.map(fn)
  return [name+'="'+vals[0]+'"','<animate attributeName="'+name+'" values="'+vals.join(';')+'" dur="'+duration+'s" repeatCount="indefinite"/>']
 }
 function shape(tag,attrs,style){
  return '<'+tag+' '+attrs.map(a=>a[0]).join(' ')+' '+style+'>'+attrs.map(a=>a[1]).join('')+'</'+tag+'>'
 }
 const limb=(ids,color,width)=>shape('polyline',[attr('points',p=>ids.map(k=>p[k].join(',')).join(' '))],'fill="none" stroke="'+color+'" stroke-width="'+width+'"')
 const dot=(k,r,color)=>shape('circle',[attr('cx',p=>p[k][0]),attr('cy',p=>p[k][1])],'r="'+r+'" fill="'+color+'"')
 return '<div class="demo"><svg role="img" aria-label="Ilustrasi gerakan" viewBox="0 0 200 160" stroke-linecap="round" stroke-linejoin="round"><path d="M18 149H182" stroke="#454d52"/>'+
 limb([1,6,7],'#70808b',9)+limb([0,8,9],'#788e56',7)+limb([10,0,11,1],'#c0fa52',13)+limb([1,4,5],'#eef1f4',9)+limb([0,2,3],'#98c946',7)+dot(10,10,'#fff')+
 ([1,2,3].includes(id)?dot(3,7,'#98a9ba')+(id===2?dot(9,7,'#98a9ba'):''):'')+
 '</svg><button type="button" onclick="toggleDemo(this)">Jeda animasi</button><p>'+tip+'</p></div>'
}
function toggleDemo(btn){
 const svg=btn.previousElementSibling
 if(svg.animationsPaused()){svg.unpauseAnimations();btn.textContent='Jeda animasi'}
 else{svg.pauseAnimations();btn.textContent='Putar animasi'}
}
function exerciseRows(i,active=false){
 return moves(i).map((m,j)=>`<div class="exercise">${active?'<button class="check">○ '+m+'</button>':''}<details name="movement" data-guide="${guideIds[i][j]}"><summary aria-label="Contoh ${m}">${icon('play')}${active?'Contoh':m}</summary></details></div>`).join('')
}
// Same order as guides. Shoulder raises start at 06:09.
const videoIds=["kaOiyULrvck","d_TfENBv38s","6eDlfTDb7Po","6gvmcqr226U","WDIpL0pjun0","h_5_0zAzU5Y","5l-A5_-BPUg","m0GcZ24pK6k","xrPteyQLGAo","wPM8icPu6H8","k8ipHzKeAkQ","pRvzvfxUrK4","ludLE7q8Zas","7TADynT3pZ4","WHUevrqeKIg","zqwK6J3yHfA","aOfniMZY2hk","_1124fj0BeQ","6wJxrfaAZPo","mH5Sfb_KTGg"]
function videoGuide(id){
 const video=videoIds[id]
 const url='https://www.youtube.com/watch?v='+video+(id===0?'&t=369s':'')
 const embedded=/^https?:$/.test(location.protocol)
 const play=embedded?'<button class="watch" onclick="playGuide(this)">▶ Putar video</button>':''
 return `<div class="mediaGuide">
 <div class="film">${play}<a class="${embedded?'external':'watch'}" target="_blank" rel="noopener" href="${url}">${embedded?'Buka di YouTube ↗':'▶ Tonton di YouTube ↗'}</a>
 <small>Video instruktur • Perlu internet</small>
 <p>${guides[id][0]}</p></div>
 <button class="switchGuide" onclick="switchGuide(this)">Lihat animasi offline</button></div>`
}
function playGuide(btn){
 const id=+btn.closest('details').dataset.guide
 const frame=document.createElement('iframe')
 frame.title='Video contoh gerakan'
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
 frame.allowFullscreen=true
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.src='https://www.youtube-nocookie.com/embed/'+videoIds[id]+'?playsinline=1&autoplay=1'+(id===0?'&start=369':'')
 btn.replaceWith(frame)
 frame.scrollIntoView({block:'nearest'})
}
function switchGuide(btn){
 const el=btn.closest('details')
 renderGuide(el,!el.querySelector('.demo'))
}
function renderGuide(el,animated){
 el.querySelector('.mediaGuide')?.remove()
 if(!el.open)return
 const id=+el.dataset.guide
 el.insertAdjacentHTML('beforeend',animated?
 '<div class="mediaGuide">'+demo(id)+'<button class="switchGuide" onclick="switchGuide(this)">Kembali ke video</button></div>':videoGuide(id))
 if(animated&&matchMedia('(prefers-reduced-motion: reduce)').matches)toggleDemo(el.querySelector('.demo button'))
 el.scrollIntoView({block:'nearest'})
}
modal.addEventListener('toggle',event=>{
 if(event.target.tagName==='DETAILS')renderGuide(event.target,!navigator.onLine)
},true)
modal.addEventListener('close',()=>modal.querySelectorAll('iframe').forEach(frame=>frame.remove()))
