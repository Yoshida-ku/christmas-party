// Shared catalog. The existing device-local courses are retained as the migration source.
localCourseBackup=structuredClone(courses);
let catalogView='home',catalogEpoch=0,teacherRevision=null,catalogSaving=false;
let publicCache=null,publicError=false,publicLoading=true,publicFlight=null;
const CATALOG_PATH='/rest/v1/preview_lesson_catalog';
function catalogHeaders(token=''){const h={apikey:STORAGE_KEY,'Content-Type':'application/json'};if(token)h.Authorization='Bearer '+token;return h}
function validCatalog(row){return row&&Number.isSafeInteger(row.revision)&&row.revision>=0&&Array.isArray(row.courses)&&row.courses.every(c=>c&&typeof c.id==='string'&&typeof c.title==='string'&&typeof c.published==='boolean'&&Array.isArray(c.steps))}
async function catalogRead(scope,token=''){
 const res=await fetch(STORAGE_API+CATALOG_PATH+'?scope=eq.'+scope+'&select=revision,courses',{headers:catalogHeaders(token),cache:'no-store'});
 if(!res.ok)throw Error('共有教材を取得できませんでした（'+res.status+'）');
 const rows=await res.json();if(rows.length!==1||!validCatalog(rows[0]))throw Error('共有教材の形式を確認できませんでした。');
 return rows[0];
}
function homeNotice(){
 if(publicLoading&&!publicCache)return '<p class="notice" role="status">共有教材を読み込んでいます…</p>';
 if(publicError)return '<p class="notice" role="status">通信できません。'+(publicCache&&publicCache.revision>0?'前回取得した教材を表示しています。':'教材を表示できません。')+' <button id="retryCatalog">再取得</button></p>';
 if(publicCache&&publicCache.revision===0)return '<p class="notice">教材の初回共有待ちです。この端末内の教材を表示しています。講師は編集した端末から「この端末の教材を全iPadに共有」を実行してください。</p>';
 return '';
}
function showPublic(){
 courses=publicCache?(publicCache.revision===0?structuredClone(localCourseBackup):structuredClone(publicCache.courses)):[];
 if(publicError&&publicCache?.revision===0) courses=[];
 renderHome();
 const retry=document.querySelector('#retryCatalog');if(retry)retry.onclick=()=>refreshPublic(true);
}
function home(){catalogView='home';catalogEpoch++;lock();showPublic();refreshPublic(true)}
async function refreshPublic(force=false){
 if(catalogView!=='home')return;
 if(publicFlight)return publicFlight;
 publicFlight=(async()=>{
  const before=publicCache?.revision,wasError=publicError,wasLoading=publicLoading;
  try{const row=await catalogRead('public');if(!publicCache||row.revision>=publicCache.revision)publicCache=row;publicError=false}
  catch(e){publicError=true;console.warn('共有教材の取得に失敗しました',e)}
  finally{publicLoading=false;if(catalogView==='home'&&(force||before!==publicCache?.revision||wasError!==publicError||wasLoading))showPublic()}
 })();try{await publicFlight}finally{publicFlight=null}
}
async function manage(){
 if(!unlocked)return login();
 catalogView='manage';const epoch=++catalogEpoch;
 app.innerHTML='<section class="panel"><h2>教材管理</h2><p role="status">共有教材を読み込んでいます…</p></section>';
 try{
  const token=await storageLogin();
  const row=await catalogRead('teacher',token);
  if(!unlocked||catalogView!=='manage'||catalogEpoch!==epoch)return;
  teacherRevision=row.revision;courses=row.revision===0?structuredClone(localCourseBackup):structuredClone(row.courses);
  renderManage();
 }catch(e){
  if(!unlocked||catalogView!=='manage'||catalogEpoch!==epoch)return;
  app.innerHTML='<section class="panel"><h2>教材を取得できませんでした</h2><p role="status">'+esc(e.message||'通信状況を確認してください。')+'</p><div class="row"><button id="retryManage">再試行</button><button id="backHome">教材一覧へ</button></div></section>';
  document.querySelector('#retryManage').onclick=manage;document.querySelector('#backHome').onclick=home
 }
}
function sharedManageNotice(){
 return teacherRevision===0?'<p class="notice">初回のみ、最新の編集内容がある端末から教材を共有してください。この一覧が全iPadの教材になります。削除済みの教材は共有されません。</p><div class="row"><button id="initialShare" class="primary">この端末の教材を全iPadに共有（'+courses.length+'件）</button></div>':'<p class="notice">共有中：保存・削除は全iPadに反映されます。学習進捗は端末ごとに保存されます。</p>';
}
function syncReady(){return teacherRevision!==null&&teacherRevision>0}
function cleanCatalog(next){
 // Local revision archives include old steps and progress; keep those only on the original device.
 return next.map(c=>{const {lessonRevisionHistory,previousLessonSteps,...course}=c;return course})
}
async function publishCatalog(next){
 if(!unlocked||catalogSaving||teacherRevision===null)return false;
 catalogSaving=true;
 try{
  const payload=cleanCatalog(next);if(!validCatalog({revision:teacherRevision,courses:payload}))throw Error('教材データの形式を確認してください。');
  const token=await storageLogin();
  if(!unlocked)throw Error('講師ログインが必要です。');
  const res=await fetch(STORAGE_API+'/rest/v1/rpc/publish_preview_lesson_catalog',{method:'POST',headers:catalogHeaders(token),body:JSON.stringify({expected_revision:teacherRevision,new_courses:payload}),cache:'no-store'});
  if(!res.ok){let err;try{err=await res.json()}catch{};if(res.status===401){storageToken='';storageExpiry=0}if(err?.code==='40001')throw Error('他の端末で教材が更新されました。上書きしていません。教材管理に戻り、最新の内容を読み込んでください。');throw Error('共有に失敗しました（'+res.status+'）。通信・講師権限を確認して再試行してください。')}
  const revision=await res.json();if(!Number.isSafeInteger(revision)||revision<=teacherRevision)throw Error('共有結果を確認できません。教材管理を開き直してください。');
  teacherRevision=revision;courses=payload;
  publicCache={revision,courses:structuredClone(payload.filter(c=>c.published))};publicError=false;publicLoading=false;
  return true;
 }catch(e){alert(e.message||'共有できませんでした。編集内容はこの画面に残っています。');return false}
 finally{catalogSaving=false}
}
async function initialShare(){
 if(teacherRevision!==0||catalogSaving)return;
 if(!confirm('この端末の教材 '+courses.length+' 件を、全iPadの共有教材として登録します。最新の編集内容がある端末か確認してください。続けますか？'))return;
 const b=document.querySelector('#initialShare');if(b)b.disabled=true;
 if(await publishCatalog(courses)){renderManage();alert('全iPadへの共有を開始しました。')}
 else if(b)b.disabled=false;
}
function saveLocalProgress(){try{save()}catch(e){console.warn('端末内の進捗を保存できませんでした',e);alert('端末内の進捗を保存できませんでした。空き容量を確認してください。')}}
setInterval(()=>{if(document.visibilityState==='visible')refreshPublic()},15000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshPublic(true)});
window.addEventListener('pageshow',()=>refreshPublic(true));
