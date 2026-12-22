const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const translated = $$('[data-zh]').map(node=>[node,node.textContent])
const translatedImages = $$('img[data-alt-zh]').map(img=>[img,img.alt])
const dialog = $('dialog'), viewer = $('#viewer')
function preferEnglish(){
 try{return localStorage.getItem('language')!=='zh'}catch{return true}
}
let en = preferEnglish()

const t=(cn,english)=>en?english:cn
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
function figure(key,cover=false){
 const [file,cn,eng]=figures[key]
 const title=t(cn,eng)
 return `<button class="plot ${cover?'cover':''} ${key}" data-plot="${key}" aria-haspopup="dialog" aria-label="${t('放大查看','Enlarge')} · ${title}">
 <span class="frame"><img loading="${cover?'eager':'lazy'}" src="figures/${key==='poster'?'poster-preview.webp':file}" alt="${title}"><span class="glass">${icon('zoom')}</span></span>
 ${cover?'':'<span class="label">'+title+'</span>'}</button>`
}
function diagram(){
 let stages=[t('过去 7 天的气象与流量','7 days of weather and flow'), 'PAM','SE','ARF',t('次日流量','Next-day streamflow')]
 return `<div class="method"><h4>${t('模型结构简图','Model outline')}</h4><ol>${stages.map(s=>'<li>'+s+'</li>').join('')}</ol><p>${t('依次移除一个模块，比较预测结果的变化。','Ablation runs omit one module at a time.')}</p></div>`
}
const regions={
 swat:['pat','泰国南部 · 北大年湾','Pattani Bay, Thailand'],
 camels:['skagit','美国华盛顿州 · 北喀斯喀特山脉','North Cascades, Washington'],
 microbial:['harbor','美国马里兰州 · 巴尔的摩港','Baltimore Harbor, Maryland'],
 geothermal:['meager','加拿大 · 不列颠哥伦比亚省','British Columbia, Canada']
}
function project(p){
 const [name,role,date,summary,...notes]=p[t('zh','en')]
 const [image,zhLabel,enLabel]=regions[p.id]
 return `<article class="project" id="${p.id}">
 <div class="intro">
 <button class="landscape" aria-label="${name}" aria-controls="${p.id}-details" aria-expanded="false"><img src="regions/${image}.jpg" width="1200" height="540" alt="${t(zhLabel,enLabel)}"><span>${icon('pin')}${t(zhLabel,enLabel)}</span></button>
 <div class="description">
 <div class="meta"><span>${role}</span><time>${date}</time></div>
 <h3>${name}</h3><p>${summary}</p>
 <div class="links"><button class="more" aria-expanded="false" aria-controls="${p.id}-details"><span>${t('项目详情','Project details')}</span>${icon('chevron')}</button>
 ${p.id==='microbial'?'<a href="outputs.html#abstract">'+t('会议摘要','Conference abstract')+'</a>':''}
 ${p.id==='geothermal'?'<button data-plot="poster">'+t('查看海报','View poster')+'</button>':''}</div>
 </div></div>
 <div class="detail" hidden id="${p.id}-details">
 <div class="detail-title"><h3>${name}</h3><button class="fold" aria-label="${t('收起详情','Close details')}">${icon('cross')}</button></div>
 ${notes.map(([title,body])=>'<div class="note"><h4>'+title+'</h4><p>'+body+'</p></div>').join('')}
 ${p.id==='camels'?diagram():''}
 <div class="gallery size${p.gallery.length}">${p.gallery.map(id=>figure(id)).join('')}</div>
 </div></article>`
}
function setOpen(node,visible){
 const btn=node.querySelector('.more')
 node.querySelector('.landscape').setAttribute('aria-expanded',visible)
 btn.setAttribute('aria-expanded',visible)
 btn.querySelector('span').textContent=visible?t('收起详情','Hide details'):t('项目详情','Project details')
 node.querySelector('.detail').hidden=!visible
}
function sync(){
 const expanded=!$('.detail[hidden]')
 $('#expand').textContent=expanded?t('全部收起','Collapse all'):t('全部展开','Expand all')
 $('#expand').setAttribute('aria-expanded',expanded)
}
function render(){
 const expanded=$$('.project').filter(el=>!el.querySelector('.detail').hidden).map(el=>el.id)
 document.documentElement.lang=t('zh-CN','en')
 translatedImages.forEach(([img,english])=>img.alt=t(img.dataset.altZh,english))
 translated.forEach(([node,english])=>node.textContent=t(node.dataset.zh,english))
 for(const [el,cn,eng] of [['#lang','Switch to English','切换至中文'],['nav','主导航','Navigation'],['#close','关闭','Close']])$(el).setAttribute('aria-label',t(cn,eng))
 document.title=$('main h2').textContent+' | '+t('樊韶辰 · Shaochen Fan','Shaochen Fan')
 if(!$('#projects'))return
 $('#projects').innerHTML=research.map(project).join('')
 expanded.forEach(id=>setOpen($('#'+id),true))
 sync()
}
function zoom(on){
 viewer.classList.toggle('zoomed',on)
 $('#scale').textContent=on?t('适应窗口','Fit to window'):t('放大','Zoom in')
 $('#scale').setAttribute('aria-pressed',on)
 viewer.scrollTo(0,0)
}
const statusNode=document.createElement('p')
statusNode.id='image-status'
statusNode.setAttribute('role','status')
viewer.prepend(statusNode)
function display(key){
 const [file,cn,eng,desc,enDesc]=figures[key]
 const large=$('#large')
 $('#original').href='figures/'+file
 const status=$('#image-status')
 status.textContent=t('正在载入图片…','Loading image…')
 large.hidden=true
 $('#scale').disabled=true
 large.onload=()=>{status.textContent='';large.hidden=false;$('#scale').disabled=false}
 large.onerror=()=>{status.textContent=t('预览未能载入，请打开原图。','Preview unavailable. Open the original image below.')}
 large.src='figures/'+(key==='poster'?'poster-preview.webp':file)
 $('#large').alt=$('#figtitle').textContent=t(cn,eng)
 $('.caption p').textContent=t(desc,enDesc)
 dialog.showModal()
 zoom(false)
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#scale').onclick=()=>zoom(!viewer.classList.contains('zoomed'))
$('#large').onclick=e=>{
 const rect=e.target.getBoundingClientRect()
 const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
 zoom(!viewer.classList.contains('zoomed'))
 if(viewer.classList.contains('zoomed'))viewer.scrollTo(x*viewer.scrollWidth-viewer.clientWidth/2,y*viewer.scrollHeight-viewer.clientHeight/2)
}
if($('#poster'))$('#poster').onclick=()=>display('poster')
if($('#projects'))$('#projects').onclick=e=>{
 const plot=e.target.closest('[data-plot]')
 if(plot)return display(plot.dataset.plot)
 const btn=e.target.closest('.more,.landscape,.fold')
 if(!btn)return
 const node=btn.closest('.project'),visible=node.querySelector('.detail').hidden
 setOpen(node,visible)
 if(visible){
  const detail=node.querySelector('.detail')
  if(detail.getBoundingClientRect().bottom>innerHeight)detail.scrollIntoView({block:'start'})
 }else if(btn.matches('.fold')){
  node.querySelector('.more').focus({preventScroll:true})
  node.querySelector('.intro').scrollIntoView({block:'center'})
 }
 sync()
}
if($('#expand'))$('#expand').onclick=()=>{
 const visible=!!$('.detail[hidden]')
 $$('.project').forEach(node=>setOpen(node,visible))
 sync()
}
$('#lang').onclick=()=>{
 const anchor=$$('main section:not(#cv section), .intro, .detail:not([hidden])').filter(x=>x.getBoundingClientRect().top<=100).pop()
 const key=anchor?.closest('.project')?.id
 const top=anchor?.getBoundingClientRect().top
 en=!en
 render()
 const replacement=key?document.querySelector('#'+key+' .'+anchor.className):anchor
 if(replacement)window.scrollBy({top:replacement.getBoundingClientRect().top-top,behavior:'instant'})
 try {localStorage.setItem('language',t('zh','en'))}catch{}
}
// Keep old bookmarks from the single-page site working.
function resolveBookmark(){
 const key=location.hash.slice(1)
 if(!key||key==='top')return
 if(['about','research','outputs','education'].includes(key)){
  if(!document.getElementById(key))location.replace(key==='about'?'index.html':key+'.html')
  return
 }
 if(!['swat','camels','microbial','geothermal'].includes(key))return
 const projectNode=document.getElementById(key)
 if(!projectNode){location.replace('research.html#'+key);return}
 setOpen(projectNode,true)
 sync()
 projectNode.scrollIntoView({block:'start'})
}
render()
window.addEventListener('hashchange',resolveBookmark)
resolveBookmark()
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 try{
  const saved=preferEnglish()
  if(saved!==en){en=saved;render()}
 }catch{}
})
