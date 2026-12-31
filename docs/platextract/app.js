const el=id=>document.getElementById(id)
let sample=0, model=2, stage=0
const drafts=examples.map(s=>s.plates[0].text)
const checked=examples.map(()=>false)
function syncReview(){
 const p=examples[sample].plates[0],value=drafts[sample],done=checked[sample]
 el('status').textContent=done?'Verified':p.review?'Check reading':'Unverified'
 el('status').setAttribute('data-state',done?'verified':p.review?'review':'pending')
 el('reset').disabled=value===p.text
 for(const [id,name,reading] of [['tes','Tesseract',p.tesseract],['cnn','Character CNN',p.cnn]]){
  el(id).setAttribute('aria-label','Use '+name+' reading '+reading)
  el(id).setAttribute('aria-pressed',String(!!reading&&reading===value))
  el(id).disabled=!reading
 }
}
function buttons(id,labels,action){
 labels.forEach((name,i)=>{
  const btn=document.createElement('button')
  btn.textContent=name
  btn.onclick=()=>{action(i);render()}
  el(id).append(btn)
 })
}
function highlight(id,active){
 Array.from(el(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
}
function render(){
 const s=examples[sample],det=s.candidates[model],p=s.plates[0]
 highlight('scenes',sample); highlight('models',model); highlight('steps',stage)
 el('scene').textContent=s.name
 el('model').textContent=stage===2?'OpenCV':stage===1?'Preprocessing':det.model
 el('photo').setAttribute('href',stage===0?s.id+'.jpg':'data:image/jpeg;base64,'+(stage===1?s.grayscale:s.edges))
 const [left,top,right,bottom]=p.box
 el('focus').setAttribute('viewBox',[left,top,right-left,bottom-top].join(' '))
 el('crop').setAttribute('href',s.id+'.jpg')
 for(const [id,coords] of [['box',p.box],['comparison',model===2?null:det.box]]){
  const rect=el(id)
  rect.setAttribute('visibility',stage===0&&coords?'visible':'hidden')
  if(!coords)continue
  const [x,y,r,b]=coords
  for(const [k,v] of Object.entries({x,y,width:r-x,height:b-y}))rect.setAttribute(k,v)
 }
 el('hint').textContent=stage===2?'Canny edges feed the classical contour detector only.':stage===1?'Grayscale preserves contrast for character extraction.':model===2?'The green rectangle shows the plate used for OCR.':det.box?'Green shows the YOLO11n plate. Dashed amber shows the '+det.model+' prediction.':det.model+' found no box. Green shows the YOLO11n plate.'
 el('confidence').textContent='YOLO11n · '+(p.detection_confidence*100).toFixed(1)+'% detection confidence'
 el('strip').hidden=!s.segments[0]
 el('empty').hidden=!!s.segments[0]
 if(s.segments[0]) el('strip').src='data:image/jpeg;base64,'+s.segments[0]
 for(const [id,value] of [['tes',p.tesseract],['cnn',p.cnn],['selected',p.text]])el(id).textContent=value||'No text'
 el('review').value=drafts[sample]
 syncReview()
 el('feedback').textContent=checked[sample]?'Correct.':!p.text?'Enter the characters from the photo.':p.cnn!==p.tesseract?'Readers disagree. Select a reading or type a correction.':'Both readers agree. Check for missing characters.'
}
buttons('scenes',examples.map(s=>s.name),i=>{sample=i;stage=0})
buttons('models',examples[0].candidates.map(d=>d.model),i=>{model=i;stage=0})
Array.from(el('steps').children).forEach((b,i)=>b.onclick=()=>{stage=i;render()})
function revise(value){
 checked[sample]=false
 drafts[sample]=el('review').value=value.toUpperCase().replace(/[^A-Z0-9]/g,'')
 el('feedback').textContent=''
 syncReview()
}
el('review').oninput=e=>revise(e.target.value)
el('reset').onclick=()=>revise(examples[sample].plates[0].text)
el('tes').onclick=()=>revise(examples[sample].plates[0].tesseract)
el('cnn').onclick=()=>revise(examples[sample].plates[0].cnn)
el('check').onclick=()=>{
 const s=examples[sample]
 checked[sample]=drafts[sample]===s.expected
 syncReview()
 el('feedback').textContent=(checked[sample]?'Correct. ':'Try again. ')+
 'The reference is '+s.expected+'. '+(s.plates[0].text===s.expected?'The selected reading matched.':'The selected reading did not match.')
}
el('save').onclick=()=>{
 const s=examples[sample],a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({source:s.source,photo_url:s.photo_url,license:s.license,modifications:s.modifications,fictional_plate:false,scene:s.name,detectors:s.candidates,ocr:s.plates[0],reviewed_text:drafts[sample],verified:checked[sample],expected:s.expected},null,2)],{type:'application/json'}))
 a.download='platextract-'+s.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
render()
