'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types={text:'説明・問題文',heading:'見出し',video:'解説動画',image:'画像',hint:'ヒント',answer:'解答・解説',answer_image:'解答画像',answer_video:'答え合わせ動画',answer_code:'解答コード',code:'コード',link:'外部リンク',check:'達成条件'};
const safeUrl=v=>{try{const u=new URL(v,location.href);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
const mediaUrl=v=>{if(!v)return '';if(/^data:image\/(png|jpeg|webp|gif);base64,/i.test(v))return v;return safeUrl(v)};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
let courses=[], progress={}, view='home', selected='', step=0, editId='', editStep=0, preview=false;
const storageKey='lesson-cms-v1';
const DEVICE_COUNT=10; // 使用するiPadの台数に合わせて変更
let device=localStorage.getItem('christmas-device')||'';
const validDevice=d=>Array.from({length:DEVICE_COUNT},(_,i)=>'iPad-'+String(i+1).padStart(2,'0')).includes(d);
const profileKey=k=>'christmas-v4:'+device+':'+k;
function loadProfile(){progress=read(profileKey('progress'),{});$('#device').textContent=device||'端末選択'}
function persist(k,v){try{localStorage.setItem(profileKey(k),JSON.stringify(v));return true}catch{alert('進捗を保存できませんでした。端末の空き容量を確認してください。');return false}}
function deviceScreen(){app.innerHTML='<section class="panel device-select"><h1>🎄 クリスマスパーティー</h1><p>使っているiPadの番号を選ぼう！</p><label for="deviceNumber">端末番号</label><select id="deviceNumber"></select><div id="deviceActions" class="row" style="margin-top:20px"></div><p class="muted">端末番号は識別用です。認証や他端末との同期はありません。</p></section>';for(let i=1;i<=DEVICE_COUNT;i++){let d='iPad-'+String(i).padStart(2,'0');$('#deviceNumber').add(new Option(d,d))}if(validDevice(device))$('#deviceNumber').value=device;put('deviceActions',action('学習を始める',()=>{device=$('#deviceNumber').value;localStorage.setItem('christmas-device',device);loadProfile();goHome()},'primary'))}
$('#reset').onclick=()=>{if(!validDevice(device)){alert('端末番号を選んでください。');return}if(!confirm(device+' の今回の授業の進捗をすべてリセットしますか？ 教材は削除されません。'))return;try{localStorage.removeItem(profileKey('progress'));localStorage.removeItem(profileKey('checks'));progress={};selected='';step=0;goHome()}catch{alert('リセットできませんでした。')}};
$('#device').onclick=()=>{preview=false;view='device';render()};

function save(){try{localStorage.setItem(storageKey,JSON.stringify(courses));return true}catch(e){alert('保存できませんでした。端末の保存容量を確認し、JSONを書き出してください。');return false}}
function block(type,value=''){return {id:uid(),type,value}}
function newStep(title='新しいステップ'){return {id:uid(),title,blocks:[block('video'),block('text'),block('check'),block('answer_image'),block('answer')]}}
function newCourse(){return {id:uid(),title:'新しい教材',description:'',category:'Minecraft',cover:'',published:false,steps:[newStep()]}}
function current(){return courses.find(c=>c.id===selected)}function editing(){return courses.find(c=>c.id===editId)}
function action(label,fn,cls='',disabled=false){const b=document.createElement('button');b.textContent=label;b.className=cls;b.disabled=disabled;b.onclick=fn;return b}
function put(id,...buttons){document.getElementById(id).append(...buttons)}
function goHome(){if(editingLocal&&sharedCourses)courses=structuredClone(sharedCourses);editingLocal=false;view=validDevice(device)?'home':'device';preview=false;render()}function goAdmin(){if(!teacherToken)return teacherLogin();editingLocal=true;view='admin';preview=false;render()}$('#home').onclick=goHome;$('#admin').onclick=teacherLogin;
function openCourse(id,p=false){selected=id;preview=p;const c=current();const first=c.steps.findIndex(s=>!progress[c.id]?.includes(s.id));step=p?0:first<0?c.steps.length-1:first;view='lesson';render();scrollTo(0,0)}
function doneCount(c){return c.steps.filter(s=>progress[c.id]?.includes(s.id)).length}
function youtube(v){try{let u=new URL(v);let id='';if(u.hostname==='youtu.be')id=u.pathname.slice(1);else if(['www.youtube.com','youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(u.hostname))id=u.searchParams.get('v')||u.pathname.match(/^\/(embed|shorts|live)\/([^/]+)/)?.[2];return /^[\w-]{11}$/.test(id)?id:''}catch{return ''}}
function videoSource(value){const v=String(value||'').trim();const embedded=v.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);return embedded?embedded[1].replace(/&amp;/g,'&'):v}
function videoMarkup(value){const v=videoSource(value);if(!v)return '<div class="placeholder">▶ 動画は準備中です</div>';const id=youtube(v),url=safeUrl(v);if(id)return `<iframe class="video" title="教材動画" loading="lazy" src="https://www.youtube-nocookie.com/embed/${id}?playsinline=1" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`;if(url&&/\.(mp4|webm|mov)([?#]|$)/i.test(url))return `<video class="video" controls playsinline preload="none" src="${esc(url)}"></video>`;return '<div class="notice">動画を再生できません。MP4・WebM・MOVファイル、またはYouTubeのURLを登録してください。</div>'}
function renderBlock(b){let v=esc(b.value);switch(b.type){case 'heading':return `<h2>${v}</h2>`;case 'video':return videoMarkup(b.value);case 'image':return b.value&&mediaUrl(b.value)?`<div class="block"><img loading="lazy" decoding="async" src="${esc(mediaUrl(b.value))}" alt="教材の参考画像"></div>`:'';case 'hint':case 'answer':return `<details><summary>${b.type==='hint'?'💡 ヒントを見る':'解答を見る'}</summary><div class="block">${v}</div></details>`;case 'code':return `<pre><code>${v}</code></pre>`;case 'link':return safeUrl(b.value)?`<a class="btn" href="${esc(safeUrl(b.value))}" target="_blank" rel="noopener">参考ページを開く ↗</a>`:'';case 'check':return `<div class="block">☐ ${v}</div>`;default:return `<div class="block">${v}</div>`}}
function render(){if(view==='device')return deviceScreen();if(view==='home')return home();if(view==='lesson')return lesson();if(view==='admin')return admin();if(view==='edit')return editor()}
function home(){app.innerHTML='<div class="hero"><div class="muted">LEARN · CREATE · PLAY</div><h1>🎄 クリスマスパーティー</h1>動画を見ながらプログラミングに挑戦しよう。</div><h2>教材一覧</h2><div class="tiles" id="tiles"></div>';for(const c of courses.filter(c=>c.published)){let el=document.createElement('article');el.className='tile';el.innerHTML=(c.cover&&mediaUrl(c.cover)?`<img loading="lazy" decoding="async" src="${esc(mediaUrl(c.cover))}" alt="教材表紙">`:'<div class="placeholder">🧱 プログラミングミッション</div>')+`<p class="muted">${esc(c.category)} · ${c.steps.length} ステップ</p><h2>${esc(c.title)}</h2><p>${esc(c.description)}</p><div class="bar"><i style="width:${c.steps.length?100*doneCount(c)/c.steps.length:0}%"></i></div><p class="muted">${doneCount(c)} / ${c.steps.length} 完了</p>`;el.append(action('教材を開く →',()=>openCourse(c.id),'primary'));$('#tiles').append(el)}if(!$('#tiles').children.length)$('#tiles').textContent='公開教材はまだありません。'}
function lesson(){const c=current();if(!c||!c.steps.length)return goHome();step=Math.max(0,Math.min(step,c.steps.length-1));const first=c.steps.findIndex(x=>!progress[c.id]?.includes(x.id));if(!preview&&first>=0)step=Math.min(step,first);const s=c.steps[step];app.innerHTML=`${preview?'<div class="notice">講師用プレビュー（進捗は保存しません）</div>':''}<div class="row spread"><span class="muted">${esc(c.title)}</span><span class="muted">STEP ${step+1} / ${c.steps.length}</span></div><h1>${esc(s.title)}</h1><div class="layout"><aside class="navwrap panel"><div class="bar"><i style="width:${100*doneCount(c)/c.steps.length}%"></i></div><p class="muted">${doneCount(c)} / ${c.steps.length} 完了</p><div class="nav" id="nav"></div></aside><section class="panel" id="content"></section></div><div id="lessonActions" class="row spread stepnav"></div>`;c.steps.forEach((x,i)=>{const done=!preview&&progress[c.id]?.includes(x.id);const allowed=done||(!preview&&i===first);const el=document.createElement(allowed?'button':'div');el.className='tocitem '+(i===step?'active':done?'done':allowed?'available':'locked');el.textContent=(done?'✓ ':i===step||allowed?'▶ ':'🔒 ')+(i+1)+'. '+x.title;if(i===step)el.setAttribute('aria-current','step');if(allowed)el.onclick=()=>{step=i;render();scrollTo(0,0)};$('#nav').append(el)});
const normal=s.blocks.filter(b=>b.type!=='check'&&!b.type.startsWith('answer'));const content=$('#content');const problem=document.createElement('section');problem.className='problem';problem.innerHTML='<div class="problem-label">今回の問題</div>'+normal.filter(b=>b.type==='text').map(renderBlock).join('');if(!normal.some(b=>b.type==='text'&&b.value.trim()))problem.innerHTML+='<p>先生の説明を聞いて挑戦しよう。</p>';content.append(problem);const media=document.createElement('section');media.innerHTML=normal.filter(b=>b.type!=='text'&&!(b.type==='heading'&&['ミッション','問題','今回の問題'].includes(b.value.trim()))).map(b=>b.type==='video'?'<h2>解説動画</h2>'+renderBlock(b):renderBlock(b)).join('');content.append(media);

const checks=s.blocks.filter(b=>b.type==='check'&&b.value.trim()),answers=s.blocks.filter(b=>b.type.startsWith('answer')&&b.value.trim());
const saved=preview?{}:read(profileKey('checks'),{}),key=c.id+'/'+s.id,checked=new Set(saved[key]?.checked||[]);let confirmed=!!saved[key]?.confirmed;const completed=!preview&&!!progress[c.id]?.includes(s.id);if(completed){checks.forEach(b=>checked.add(b.id));confirmed=true}
const review=document.createElement('section');review.className='review';review.innerHTML='<h2>達成条件</h2><p>できたことにチェックしよう！</p>';const list=document.createElement('div');list.className='review-checks';review.append(list);
const status=document.createElement('p');status.className='muted';status.setAttribute('aria-live','polite');review.append(status);
const solution=document.createElement('section');solution.className='review';solution.innerHTML='<h2>答え合わせ</h2>'+ (answers.length?['answer_image','answer','answer_code','answer_video'].map(type=>{const items=answers.filter(b=>b.type===type);return items.length?'<h3>'+({answer_image:'完成見本・解答画像',answer:'解説',answer_code:'解答コード',answer_video:'答え合わせ動画'})[type]+'</h3>'+items.map(b=>renderBlock({...b,type:({answer:'text',answer_image:'image',answer_video:'video',answer_code:'code'})[b.type]})).join(''):''}).join(''):'<p>解答は準備中です。先生に確認してもらおう。</p>');
const confirmLabel=document.createElement('label');confirmLabel.className='review-checks';const confirmWrap=document.createElement('div');confirmWrap.className='review-checks';const confirmInput=document.createElement('input');confirmInput.type='checkbox';confirmLabel.append(confirmInput,document.createTextNode('解答画像・解説を確認して、答え合わせができた！'));confirmWrap.append(confirmLabel);solution.append(confirmWrap);review.append(solution);$('#content').append(review);
const all=()=>checks.every(b=>checked.has(b.id));
function store(){if(preview)return;saved[key]={checked:[...checked],confirmed};persist('checks',saved);if(!all()||!confirmed){const ids=new Set(c.steps.slice(step).map(x=>x.id));progress[c.id]=(progress[c.id]||[]).filter(id=>!ids.has(id));persist('progress',progress);}}
for(const b of checks){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=checked.has(b.id);input.disabled=completed;input.onchange=()=>{input.checked?checked.add(b.id):checked.delete(b.id);if(!all())confirmed=false;store();updateReview()};label.append(input,document.createTextNode(b.value));list.append(label)}
confirmInput.disabled=completed;confirmInput.onchange=()=>{confirmed=all()&&confirmInput.checked;store();updateReview()};
const next=action(completed&&step!==c.steps.length-1?'次のSTEPへ →':step===c.steps.length-1?'クリア！ 教材一覧へ':'クリア！ 次のSTEPへ →',()=>{if(!all()||!confirmed)return;if(!preview){progress[c.id]=[...new Set([...(progress[c.id]||[]),s.id])];persist('progress',progress)}if(step===c.steps.length-1){preview?goAdmin():goHome()}else{step++;render();scrollTo(0,0)}},'primary');
function updateReview(){const ready=all();status.textContent=completed?'クリア済みの問題です。復習できます。':ready?'すべて確認できました！ 答え合わせをしよう。':checks.filter(b=>checked.has(b.id)).length+' / '+checks.length+' 確認済み（答え合わせはまだ見られません）';solution.hidden=!ready;if(!ready)solution.querySelectorAll('video').forEach(v=>v.pause());confirmInput.checked=ready&&confirmed;next.disabled=!(ready&&confirmed)}
put('lessonActions',action('← 前へ',()=>{step--;render();scrollTo(0,0)},'',step===0),next);updateReview();if(completed&&first>=0)put('lessonActions',action('挑戦中のSTEPに戻る',()=>{step=first;render();scrollTo(0,0)}));if(preview)put('lessonActions',action('編集に戻る',()=>{view='edit';render()}))}
function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(courses,null,2)],{type:'application/json'}));a.download='courses.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function validate(data){return Array.isArray(data)&&data.every(c=>c&&typeof c.id==='string'&&typeof c.title==='string'&&Array.isArray(c.steps)&&c.steps.every(s=>s&&typeof s.id==='string'&&typeof s.title==='string'&&Array.isArray(s.blocks)&&s.blocks.every(b=>b&&typeof b.id==='string'&&Object.hasOwn(types,b.type)&&typeof b.value==='string')))}
function admin(){app.innerHTML='<h1>教材管理</h1><div class="notice">編集内容は端末内に下書き保存されます。「保存・全iPadに公開」で公開教材を配信します。個人情報は登録しないでください。</div><div class="row" id="adminActions"></div><input type="file" accept="application/json,.json" id="import" hidden><div id="list" class="tiles" style="margin-top:18px"></div>';put('adminActions',action('＋ 新規教材',()=>{let c=newCourse();courses.push(c);save();openEditor(c.id)},'primary'),action('JSONを書き出す',download),action('JSONを読み込む',()=>$('#import').click()),action('公開版に戻す',async()=>{if(!confirm('端末内の編集を破棄しますか？'))return;try{const rows=await request('/rest/v1/lesson_data?id=eq.1&select=courses,updated_at');if(!rows[0]||!validate(rows[0].courses))throw Error();courses=structuredClone(rows[0].courses.length?rows[0].courses:sharedCourses||[]);remoteVersion=rows[0].updated_at;sharedReady=true;localStorage.removeItem(storageKey);render()}catch{alert('公開データを読み込めませんでした')}}));syncControls('adminActions');put('adminActions',action('講師ログアウト',()=>{teacherToken='';goHome();pullShared(true)}));$('#import').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!validate(data))throw Error();if(confirm('現在の教材を読み込んだデータで置き換えますか？')){courses=data;save();render()}}catch{alert('教材JSONの形式が正しくありません')}};for(const c of courses){let el=document.createElement('article');el.className='tile';el.innerHTML=`<p class="muted">${c.published?'公開設定':'下書き'} · ${c.steps.length} ステップ</p><h2>${esc(c.title)}</h2>`;let row=document.createElement('div');row.className='row';row.append(action('編集',()=>openEditor(c.id),'primary'),action('プレビュー',()=>openCourse(c.id,true),'',!c.steps.length),action('複製',()=>{let n=structuredClone(c);n.id=uid();n.title+='（コピー）';n.published=false;courses.push(n);save();render()}),action('削除',()=>{if(confirm('この教材を削除しますか？')){courses=courses.filter(x=>x.id!==c.id);save();render()}},'danger'));el.append(row);$('#list').append(el)}}
function openEditor(id){editId=id;editStep=0;view='edit';render();scrollTo(0,0)}
function field(parent,label,value,onchange,multi=false){let l=document.createElement('label');l.textContent=label;let el=document.createElement(multi?'textarea':'input');el.value=value||'';el.oninput=()=>{onchange(el.value);save()};l.append(el);parent.append(l);return el}
const MEDIA_TYPES={
 image:{png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif'},
 video:{mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime'}
};
const MEDIA_LIMIT=50*1024*1024;
function mediaFileType(file,kind){
 const formats=MEDIA_TYPES[kind],ext=file.name.match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase();
 const mime=ext&&formats[ext];
 if(!mime)throw Error(kind==='video'?'MP4・WebM・MOVを選択してください':'PNG・JPEG・WebP・GIFを選択してください');
 if(file.size===0)throw Error('ファイルが空です');
 if(file.size>MEDIA_LIMIT)throw Error('50MB以下のファイルを選んでください');
 if(file.type&&file.type!=='application/octet-stream'&&file.type.toLowerCase()!==mime)throw Error('ファイルの形式と拡張子が一致しません');
 return {ext:ext==='jpeg'?'jpg':ext,mime};
}
const mediaUploading=new WeakSet();
function mediaEditor(parent,target,key,kind,alive,cover=false){
 const isVideo=kind==='video',label=document.createElement('label'),input=document.createElement('input');
 label.textContent=cover?'表紙画像をアップロード':isVideo?'動画ファイルをアップロード':'画像ファイルをアップロード';
 input.type='file';input.accept=Object.keys(MEDIA_TYPES[kind]).map(ext=>'.'+ext).concat([...new Set(Object.values(MEDIA_TYPES[kind]))]).join(',');
 label.append(input);parent.append(label);
 const note=document.createElement('p');note.className='muted';note.setAttribute('role','status');
 const instruction=isVideo?'MP4推奨（H.264/AAC）。50MB以下。YouTubeへのアップロードは不要です。':'PNG・JPEG・WebP・GIF、50MB以下。';
 note.textContent=instruction;parent.append(note);
 const meter=document.createElement('progress');meter.max=100;meter.hidden=true;meter.setAttribute('aria-label','アップロード進捗');parent.append(meter);
 const player=document.createElement('div');
 const show=()=>{if(isVideo){player.innerHTML=videoMarkup(target[key]);return}player.replaceChildren();const url=mediaUrl(target[key]);if(url){const img=document.createElement('img');img.className='edit-image';img.src=url;img.alt=cover?'現在の表紙画像':'登録済み画像';player.append(img)}};
 let path=null;
 if(!cover){
  const details=document.createElement('details');const summary=document.createElement('summary');summary.textContent=isVideo?'URL・YouTubeで登録（任意）':'画像URLで登録（任意）';details.append(summary);
  path=field(details,isVideo?'動画URL・YouTube埋め込みコード':'画像URL・ファイルパス',target[key].startsWith('data:')?'':target[key],v=>{target[key]=isVideo?videoSource(v):v},isVideo);
  path.addEventListener('change',()=>{path.value=target[key];show();remove.hidden=!target[key]});parent.append(details);
 }
 parent.append(player);show();
 const remove=action(cover?'表紙画像を外す':isVideo?'動画を外す':'画像を外す',()=>{target[key]='';if(path)path.value='';save();show();note.textContent=instruction;remove.hidden=true},'danger');
 remove.hidden=!target[key];parent.append(remove);
 if(mediaUploading.has(target)){input.disabled=true;if(path)path.disabled=true;remove.disabled=true;note.textContent='アップロード中…'}
 input.onchange=async()=>{
  const file=input.files[0];if(!file||mediaUploading.has(target))return;
  let format;try{format=mediaFileType(file,kind)}catch(e){note.textContent=e.message;input.value='';return}
  const token=teacherToken;
  mediaUploading.add(target);input.disabled=true;if(path)path.disabled=true;remove.disabled=true;
  note.textContent='アップロード中…';meter.removeAttribute('value');meter.hidden=false;
   try{
   const url=await uploadMedia(file,format,percent=>{meter.value=percent;note.textContent='アップロード中… '+percent+'%'});
   if(!token||teacherToken!==token||!editingLocal||!alive())throw Error('編集対象が変更されました。再度選択してください。');
   target[key]=url;if(path)path.value=url;const saved=save();show();remove.hidden=false;
   note.textContent=saved?'アップロード完了。「保存・全iPadに公開」で反映できます。':'アップロード完了。下書き保存に失敗したため、JSONを書き出すか公開してください。';
  }catch(e){note.textContent=e.message;alert(e.message)}
  finally{mediaUploading.delete(target);input.disabled=false;if(path)path.disabled=false;remove.disabled=false;input.value='';meter.hidden=true;if(!parent.isConnected&&view==='edit'&&alive()&&editingLocal)render()}
 };
}
function move(a,i,d){let j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();render()}
function editor(){let c=editing();if(!c)return goAdmin();app.innerHTML='<div class="row spread" id="topEdit"></div><h1>教材エディター</h1><div class="panel" id="metadata"></div><h2>ステップ</h2><div class="nav row" id="stepList"></div><div class="panel" id="stepEdit" style="margin-top:12px"></div>';put('topEdit',action('← 教材管理',goAdmin),action('プレビュー',()=>openCourse(c.id,true),'',!c.steps.length),action('JSONを書き出す',download,'primary'));syncControls('topEdit');let meta=$('#metadata');field(meta,'タイトル',c.title,v=>c.title=v);field(meta,'説明',c.description,v=>c.description=v,true);field(meta,'カテゴリー',c.category,v=>c.category=v);mediaEditor(meta,c,'cover','image',()=>courses.includes(c),true);let l=document.createElement('label'),chk=document.createElement('input');chk.type='checkbox';chk.checked=c.published;chk.onchange=()=>{c.published=chk.checked;save()};l.append(chk,' 公開対象にする（保存・全iPadに公開で反映）');meta.append(l);let nav=$('#stepList');c.steps.forEach((s,i)=>nav.append(action(`${i+1}. ${s.title}`,()=>{editStep=i;render()},i===editStep?'active':'')));nav.append(action('＋ ステップ',()=>{c.steps.push(newStep());editStep=c.steps.length-1;save();render()},'primary'));let s=c.steps[editStep],p=$('#stepEdit');if(!s){p.textContent='ステップを追加してください。';return}field(p,'ステップ名',s.title,v=>s.title=v);let row=document.createElement('div');row.className='row';row.append(action('↑ 前へ',()=>{let i=editStep;editStep--;move(c.steps,i,-1)},'',editStep===0),action('↓ 後へ',()=>{let i=editStep;editStep++;move(c.steps,i,1)},'',editStep===c.steps.length-1),action('ステップ削除',()=>{if(confirm('削除しますか？')){c.steps.splice(editStep,1);editStep=Math.max(0,editStep-1);save();render()}},'danger'));p.append(row);const normal=document.createElement('section'),reviewEdit=document.createElement('section');normal.innerHTML='<h2>教材内容</h2>';reviewEdit.className='review';reviewEdit.innerHTML='<h2>答え合わせの編集</h2><p>解答画像・解説・答え合わせ動画を登録できます。</p>';p.append(normal,reviewEdit);s.blocks.forEach((b,i)=>{let el=document.createElement('div');el.className='editor-block';let title=document.createElement('strong');title.textContent=`${i+1}. ${types[b.type]}`;el.append(title);if(['video','answer_video','image','answer_image'].includes(b.type)){const kind=b.type.endsWith('video')?'video':'image';mediaEditor(el,b,'value',kind,()=>courses.includes(c)&&c.steps.includes(s)&&s.blocks.includes(b))}else{field(el,types[b.type],b.value,v=>b.value=v,!['link','heading'].includes(b.type));}let r=document.createElement('div');r.className='row';r.append(action('↑',()=>move(s.blocks,i,-1),'',i===0),action('↓',()=>move(s.blocks,i,1),'',i===s.blocks.length-1),action('複製',()=>{s.blocks.splice(i+1,0,{...b,id:uid()});save();render()}),action('削除',()=>{s.blocks.splice(i,1);save();render()},'danger'));el.append(r);(b.type==='check'||b.type.startsWith('answer')?reviewEdit:normal).append(el)});for(const [parent,isReview] of [[normal,false],[reviewEdit,true]]){let add=document.createElement('div');add.className='row';Object.entries(types).filter(([k])=>(k==='check'||k.startsWith('answer'))===isReview).forEach(([k,v])=>add.append(action('＋ '+v,()=>{s.blocks.push(block(k));save();render()})));parent.append(add)}}

const API='https://xqqnqxmjhisprvrlsxxt.supabase.co';
const KEY='sb_publishable_BVcihz5TOJRHFU1OtEPqQg_aXCD_NZ0';
let teacherToken='', remoteVersion='', syncBusy=false, editingLocal=false, sharedReady=false, sharedCourses=null;
let uploadsPending=0;
async function uploadMedia(file,{ext,mime},onProgress=()=>{}){
 if(!teacherToken)throw Error('講師ログインが必要です');
 if(file.size>MEDIA_LIMIT)throw Error('50MB以下のファイルを選んでください');
 const path=uid()+'.'+ext;
 uploadsPending++;
 try{
  await new Promise((resolve,reject)=>{
   const xhr=new XMLHttpRequest();
   xhr.open('POST',API+'/storage/v1/object/lesson-media/'+path);
   xhr.setRequestHeader('apikey',KEY);
   xhr.setRequestHeader('Authorization','Bearer '+teacherToken);
   xhr.setRequestHeader('Content-Type',mime);
   xhr.setRequestHeader('x-upsert','false');
   xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.min(99,Math.floor(100*e.loaded/e.total)))};
   xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(Error('アップロード失敗 ('+xhr.status+')。'+(xhr.status===401||xhr.status===403?'講師として再ログインしてください。':xhr.status===413?'ファイルが大きすぎます。':'通信状況と容量を確認して再試行してください。')));
   xhr.onerror=()=>reject(Error('通信エラー。接続を確認して再試行してください。'));
   xhr.onabort=()=>reject(Error('アップロードが中断されました。'));
   xhr.send(file);
  });
  onProgress(100);
  return API+'/storage/v1/object/public/lesson-media/'+path;
 }finally{uploadsPending--}
}
async function request(path, opts={}) {
 const res=await fetch(API+path,{...opts,headers:{apikey:KEY,'Content-Type':'application/json',...(teacherToken?{Authorization:'Bearer '+teacherToken}:{}),...opts.headers},cache:'no-store'});
 if(!res.ok)throw Error('Supabase HTTP '+res.status);
 return res.status===204?null:res.json();
}
async function pullShared(force=false){
 if(syncBusy||editingLocal||['admin','edit'].includes(view)||preview)return;
 syncBusy=true;
 try{
 const rows=await request('/rest/v1/lesson_data?id=eq.1&select=courses,updated_at');
 const row=rows[0];if(!row||!validate(row.courses))throw Error('教材データが不正です');
 const changed=remoteVersion!==row.updated_at;
 const initial=!remoteVersion&&!row.courses.length;
 remoteVersion=row.updated_at;sharedReady=true;
 if(initial){sharedCourses=structuredClone(courses);return;}
 if(changed||force){
 sharedCourses=row.courses.filter(c=>c.published);
 courses=structuredClone(sharedCourses);
 if(view==='lesson'&&!current())goHome();else if(view!=='lesson'||force)render();
 }
 }catch(e){console.warn('教材同期:',e.message)}finally{syncBusy=false}
}
async function teacherLogin(){
 if(teacherToken){editingLocal=true;goAdmin();return}
 const email=prompt('講師用メールアドレス');if(!email)return;
 const dialog=document.createElement('dialog');
 const form=document.createElement('form');form.method='dialog';
 const label=document.createElement('label');label.textContent='講師用パスワード';
 const input=document.createElement('input');input.type='password';input.autocomplete='current-password';input.required=true;label.append(input);form.append(label);
 const ok=document.createElement('button');ok.textContent='ログイン';ok.value='ok';const cancel=document.createElement('button');cancel.textContent='キャンセル';cancel.value='cancel';cancel.formNoValidate=true;form.append(ok,cancel);dialog.append(form);document.body.append(dialog);
 dialog.addEventListener('close',async()=>{const pass=input.value;const accepted=dialog.returnValue==='ok';dialog.remove();if(!accepted)return;
 try{
 const auth=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password:pass})});
 teacherToken=auth.access_token;
 const membership=await request('/rest/v1/teachers?select=user_id');
 if(!membership.length)throw Error('講師権限がありません');
 await pullShared(true);
 const local=read(storageKey,null);
 if(validate(local)&&confirm('端末内の編集済み教材を読み込みますか？ 古い下書きの場合はキャンセルしてください。'))courses=local;
 editingLocal=true;goAdmin();
 }catch(e){teacherToken='';alert('ログインできませんでした。メール・パスワード・講師権限を確認してください。')}
 });dialog.showModal();
}
async function publishShared(){
 if(uploadsPending)return alert('アップロードの完了後に公開してください');
 if(!teacherToken)return alert('講師ログインが必要です');
 if(!sharedReady||!remoteVersion)return alert('共有データの接続を確認できません。再読み込みしてログインし直してください。');
 if(!confirm('公開設定の教材を全iPadに配信しますか？ 下書きは共有されません。'))return;
 const snapshot=courses.filter(c=>c.published);
 if(!validate(snapshot))return alert('教材の形式が正しくありません');
 try{
 const rows=await request('/rest/v1/lesson_data?id=eq.1&updated_at=eq.'+encodeURIComponent(remoteVersion),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({courses:snapshot,updated_at:new Date().toISOString()})});
 if(!rows.length)throw Error('他の講師による更新または権限エラー');
 remoteVersion=rows[0].updated_at;sharedCourses=structuredClone(snapshot);alert('公開しました。各iPadの教材一覧に自動反映されます。');
 }catch(e){alert('公開できませんでした。'+e.message+'。再ログインや最新データの確認をしてください。')}
}
function syncControls(id){put(id,action('保存・全iPadに公開',publishShared,'primary'))}

(async()=>{
 try{const r=await fetch('courses.json',{cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();if(!validate(d))throw Error();courses=d.filter(c=>c.published)}catch{app.innerHTML='<div class="notice">教材を読み込めません。</div>';return}
 if(validDevice(device)){loadProfile()}else{view='device'}render();
 await pullShared(true);
 setInterval(()=>{if(view!=='lesson')pullShared()},15000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view!=='lesson')pullShared()});
})();
