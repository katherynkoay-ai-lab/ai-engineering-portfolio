const el=id=>document.getElementById(id)
let sample=0, model=2, stage=0
const drafts=examples.map(s=>s.plates[0].text)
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
 el('confidence').textContent=(p.detection_confidence*100).toFixed(1)+'% detection confidence · not OCR accuracy'
 el('strip').src='data:image/jpeg;base64,'+s.segments[0]
 for(const [id,value] of [['tes',p.tesseract],['cnn',p.cnn],['selected',p.text]])el(id).textContent=value||'No text'
 el('review').value=drafts[sample]
 el('feedback').textContent=p.review?'The readers disagree. Check the image.':'The readers agree. Verify every character.'
}
buttons('scenes',examples.map(s=>s.name),i=>{sample=i;stage=0})
buttons('models',examples[0].candidates.map(d=>d.model),i=>{model=i;stage=0})
Array.from(el('steps').children).forEach((b,i)=>b.onclick=()=>{stage=i;render()})
el('review').oninput=e=>{drafts[sample]=e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'');el('feedback').textContent=''}
el('check').onclick=()=>{
 const s=examples[sample]
 el('feedback').textContent=(drafts[sample]===s.expected?'Correct. ':'Try again. ')+
 'The reference is '+s.expected+'. '+['Tesseract matched. The CNN added a trailing I.','Tesseract matched. The CNN added a trailing I.','Both readers missed the digits 508.'][sample]
}
el('save').onclick=()=>{
 const s=examples[sample],a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({source:'Proton Saga photo by Two hundred percent, CC BY-SA 2.5',photo_url:'https://commons.wikimedia.org/wiki/File%3AProton_Saga_%28saloon%29_%28first_generation%3B_first_facelift%29_%28rear%29%2C_Serdang.jpg',fictional_plate:true,scene:s.name,detectors:s.candidates,ocr:s.plates[0],reviewed_text:drafts[sample],expected:s.expected},null,2)],{type:'application/json'}))
 a.download='platextract-'+s.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
render()
