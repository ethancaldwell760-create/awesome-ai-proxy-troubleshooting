(()=>{
const z=document.querySelector('#zoom'), stage=z.querySelector('.zoomcontent'), large=z.querySelector('#larger')
document.querySelectorAll('.scene').forEach((scene)=>{
 const enlarge=()=>{
  const frame=scene.querySelector('.frame').cloneNode(true)
  const phone=scene.classList.contains('phone')
  const ratio=Number(frame.style.aspectRatio.split('/')[0])/Number(frame.style.aspectRatio.split('/')[1])
  stage.style.setProperty('--max',Math.round(Math.min(innerHeight*.67*ratio,phone?570:1140))+'px')
  stage.style.setProperty('--zoom',(phone?850:1550)+'px')
  stage.classList.remove('big');large.textContent='放大'
  stage.replaceChildren(frame)
  z.querySelector('.zoomfoot').replaceChildren(scene.querySelector('.tasks').cloneNode(true))
  z.showModal();stage.scrollTop=0;stage.scrollLeft=0
 }
 scene.querySelector('.shot').onclick=enlarge
 scene.querySelector('.magnify').onclick=enlarge
})
large.onclick=()=>{large.textContent=stage.classList.toggle('big')?'适应屏幕':'放大';stage.scrollTop=0;stage.scrollLeft=0}
z.querySelector('#hideZoom').onclick=()=>z.close()
z.onclick=e=>{if(e.target===z)z.close()}
})()
