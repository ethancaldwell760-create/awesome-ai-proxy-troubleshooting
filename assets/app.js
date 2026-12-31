catalog.unshift(["dig 查询结果解读", "dig-reader.html", "DNS dig 空回答 SERVFAIL NXDOMAIN 超时 TTL 截断"])
const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel))
const toggleMenu=enabled=>{
 $('#side').classList.toggle('open',enabled)
 $('#veil').hidden=!enabled
 $('#hamb').setAttribute('aria-expanded',String(enabled))
 document.body.style.overflow=enabled?'hidden':''
}
$('#hamb').onclick=()=>toggleMenu(true)
$('#dismiss').onclick=$('#veil').onclick=()=>toggleMenu(false)
all('#side a').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)))
const dialog=$('dialog'),query=$('.query input')
function results(){
 const needle=query.value.toLowerCase().trim()
 const results=catalog.filter(([name,url,kw])=>(name+' '+kw).toLowerCase().includes(needle))
 $('#hits').replaceChildren()
 for(const [name,url] of results){
  const a=document.createElement('a');a.href=url;a.textContent=name
  if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';a.textContent+=' ↗'}
  a.onclick=()=>{dialog.close();if(url.includes('#questions'))all('#questions details').forEach(d=>d.open=d.textContent.includes(name))}
  $('#hits').append(a)
 }
 if(!results.length)$('#hits').textContent='没有匹配的内容，试试「订阅」或「DNS」。'
 $('#hits').scrollTop=0
}
$('#search').onclick=()=>{dialog.showModal();query.value='';results();query.focus()}
$('#esc').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
query.oninput=results
query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#hits a')?.click()}
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}
 if(e.key==='Escape')toggleMenu(false)
})
try{document.documentElement.classList.toggle('dark',localStorage.getItem('kr.theme')==='dark')}catch{}
$('#theme').onclick=()=>{let dark=document.documentElement.classList.toggle('dark');try{localStorage.setItem('kr.theme',dark?'dark':'light')}catch{}}
if($('select'))$('select').onchange=e=>{for(let a of all('.cards a'))a.hidden=!a.dataset.os.includes(e.target.value)}
const links=all('#toc div a')
function highlight(){
 let current=links[0]
 for(let a of links){let el=document.getElementById(a.hash.slice(1));if(el&&el.getBoundingClientRect().top<155)current=a}
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2&&window.scrollY>0)current=links.at(-1)
 for(let a of links)a.classList.toggle('active',a===current)
}
addEventListener('scroll',highlight,{passive:true});highlight()
$('#share').onclick=async e=>{let b=e.currentTarget,old=b.innerHTML;try{await navigator.clipboard.writeText(location.href);b.textContent='已复制本页链接';setTimeout(()=>b.innerHTML=old,1700)}catch{window.prompt('请复制本页地址',location.href)}}
if(location.hash==='#questions')all('#questions details').forEach(d=>d.open=true)
all('figure').forEach(box=>{
 const buttons=Array.from(box.querySelectorAll('.stage'))
 buttons.forEach((button,i)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  box.querySelectorAll('.sample').forEach((s,j)=>s.hidden=i!==j)
 })
})
