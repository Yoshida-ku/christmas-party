// Student-only typography and resilient lesson media. Never modify saved Markdown.
(()=>{
 const toggle=document.querySelector('#furiganaToggle'),app=document.querySelector('#app');
 const roots=[document.querySelector('header'),app,document.querySelector('footer')].filter(Boolean);
 const han=/[\p{Script=Han}々]/u, kana=/^[ぁ-ゖー]+$/u;
 const finished=new WeakSet(),cache=new Map(),media=new WeakMap();
 let enabled=true,scheduled=false,running=false,again=false,errorUntil=0;
 try{enabled=localStorage.getItem('christmas-furigana')!=='off'}catch{}
 try{
  const stored=JSON.parse(sessionStorage.getItem('christmas-furigana-cache-v1')||'[]');
  if(Array.isArray(stored))for(const entry of stored.slice(-500))if(Array.isArray(entry)&&typeof entry[0]==='string'&&Array.isArray(entry[1]))cache.set(entry[0],entry[1]);
 }catch{}
 const student=()=>typeof catalogView==='undefined'||catalogView==='home'||catalogView==='lesson';
 function refreshToggle(){
  document.body.classList.toggle('furigana-off',!enabled);
  toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent='ふりがな '+(enabled?'ON':'OFF');
 }
 toggle.addEventListener('click',()=>{
  enabled=!enabled;errorUntil=0;
  try{localStorage.setItem('christmas-furigana',enabled?'on':'off')}catch{}
  refreshToggle();if(enabled)schedule();
 });
 refreshToggle();
 function eligible(node){
  const parent=node.parentElement;
  return node.isConnected&&parent&&han.test(node.data)&&node.data.length<=3500&&!parent.closest('ruby,rt,rp,.furigana-original-reading,script,style,code,pre,textarea,input,select,option,svg,dialog,[contenteditable],.guide-official,[role="img"],#furiganaToggle')&&(!app.contains(node)||student());
 }
 function annotate(node,spans){
  if(!eligible(node)||finished.has(node))return;
  const text=node.data,fragment=document.createDocumentFragment();let pos=0,changed=false;
  const addPlain=s=>{if(!s)return;const n=document.createTextNode(s);finished.add(n);fragment.append(n)};
  for(const span of spans){
   const {start,end,reading}=span||{},until=span?.until??end;
   if(!Number.isInteger(start)||!Number.isInteger(end)||!Number.isInteger(until)||start<pos||end<=start||until<end||until>text.length||typeof reading!=='string'||!kana.test(reading)||!han.test(text.slice(start,end)))continue;
   addPlain(text.slice(pos,start));const ruby=document.createElement('ruby');ruby.className='lesson-ruby';
   ruby.append(document.createTextNode(text.slice(start,end)));const rt=document.createElement('rt');rt.textContent=reading;ruby.append(rt);fragment.append(ruby);
   if(until>end){const original=document.createElement('span');original.className='furigana-original-reading';original.textContent=text.slice(end,until);fragment.append(original)}
   pos=until;changed=true;
  }
  finished.add(node);
  if(changed){addPlain(text.slice(pos));node.replaceWith(fragment)}
 }
 function collect(){
  const found=new Map();
  for(const root of roots){
   if(root===app&&!student())continue;
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
   while(walker.nextNode())nodes.push(walker.currentNode);
   for(const node of nodes){
    if(!eligible(node)||finished.has(node))continue;
    if(cache.has(node.data)){annotate(node,cache.get(node.data));continue;}
    if(!found.has(node.data))found.set(node.data,[]);
    found.get(node.data).push(node);
   }
  }
  return found;
 }
 function persist(){
  while(cache.size>1200)cache.delete(cache.keys().next().value);
  try{
   const list=JSON.stringify([...cache.entries()].slice(-500));
   if(list.length<350000)sessionStorage.setItem('christmas-furigana-cache-v1',list);
  }catch{}
 }
 async function run(){
  if(running){again=true;return;}
  running=true;
  try{
   updateMedia();
   if(!enabled||Date.now()<errorUntil)return;
   const found=collect();const keys=[...found.keys()];
   for(let i=0;i<keys.length;){
    const batch=[];let size=0;
    while(i<keys.length&&batch.length<160&&size+keys[i].length<=28000){size+=keys[i].length;batch.push(keys[i++]);}
    if(!batch.length)break;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
    let result;
    try{
     const response=await fetch('/api/furigana',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texts:batch}),cache:'no-store',signal:controller.signal});
     if(!response.ok)throw Error('readings '+response.status);
     result=await response.json();
     if(!Array.isArray(result.readings)||result.readings.length!==batch.length||result.readings.some(x=>!Array.isArray(x)))throw Error('invalid readings');
    }finally{clearTimeout(timer)}
    batch.forEach((t,j)=>{const spans=result.readings[j];cache.set(t,spans);for(const node of found.get(t))if(node.data===t)annotate(node,spans)});
   }
   persist();
  }catch(error){
   errorUntil=Date.now()+15000;
   console.warn('ふりがなの取得に失敗しました。元の文章を表示します。',error);
   setTimeout(schedule,16000);
  }finally{running=false;if(again){again=false;schedule()}}
 }
 function schedule(){
  if(scheduled)return;
  scheduled=true;setTimeout(()=>{scheduled=false;run()},50);
 }
 // Only student lesson images, not the MakeCode answer renderer or teacher preview.
 function isLessonImage(img){return img instanceof HTMLImageElement&&app.contains(img)&&student()&&!img.closest('.guide-official,.image-picker,.guide-join-clip')}
 function retryable(u){return u.origin===location.origin||u.href.startsWith('https://xqqnqxmjhisprvrlsxxt.supabase.co/storage/v1/object/public/lesson-media/')}
 function retryImage(img,manual=false){
  if(!isLessonImage(img)||!img.isConnected)return;
  let state=media.get(img);
  if(!state){state={url:img.getAttribute('src'),attempt:0,button:null};media.set(img,state)}
  if(!state.url)return;
  let original;try{original=new URL(state.url,location.href)}catch{return}
  if(!['http:','https:'].includes(original.protocol))return;
  if(manual||state.attempt===0){
   state.attempt++;if(state.button)state.button.disabled=true;
   img.loading='eager';
   if(retryable(original))original.searchParams.set('_reload',String(Date.now()));
   if(manual&&!retryable(original))img.removeAttribute('src');
   img.src=original.href;return;
  }
  if(!state.button){
   const b=document.createElement('button');b.type='button';b.className='media-retry';b.textContent='画像を再読み込み';
   b.addEventListener('click',()=>retryImage(img,true));
   (img.closest('.mission-cane-crop')||img).after(b);state.button=b;
  }
  state.button.disabled=false;schedule();
 }
 function updateMedia(){
  if(!student())return;
  for(const img of app.querySelectorAll('img[src]')){
   if(!isLessonImage(img)||img.closest('[hidden],details:not([open])'))continue;
   if(img.loading==='lazy')img.loading='eager';
   if(img.complete&&img.naturalWidth===0&&!media.has(img))retryImage(img);
  }
 }
 document.addEventListener('error',e=>{if(isLessonImage(e.target))retryImage(e.target)},true);
 document.addEventListener('load',e=>{const state=media.get(e.target);if(state?.button&&e.target.naturalWidth>0){state.button.remove();state.button=null}},true);
 const observer=new MutationObserver(schedule);
 for(const root of roots)observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','open']});
 window.addEventListener('pageshow',schedule);window.addEventListener('online',()=>{errorUntil=0;schedule()});
 schedule();
})();
