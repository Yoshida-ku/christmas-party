const STORAGE_API='https://xqqnqxmjhisprvrlsxxt.supabase.co',STORAGE_KEY="sb_publishable_BVcihz5TOJRHFU1OtEPqQg_aXCD_NZ0";let storageToken='',storageExpiry=0,pendingImages=0;
function storageLogin(){if(storageToken&&Date.now()<storageExpiry-30000)return Promise.resolve(storageToken);return new Promise((resolve,reject)=>{let d=document.createElement('dialog');d.innerHTML='<form><h2>講師アカウント認証</h2><p class="muted">既存のクリスマス教材サイトの講師アカウントでログインしてください。教材の共有・画像・動画登録に使用します。</p><label>メールアドレス<input type="email" name="email" autocomplete="username" required></label><label>パスワード<input type="password" name="password" autocomplete="current-password" required></label><p role="status" class="muted"></p><div class="row"><button type="button" id="cancelStorage">キャンセル</button><button class="primary" type="submit">ログイン</button></div></form>';document.body.append(d);let f=d.querySelector('form'),status=f.querySelector('[role=status]');let finished=false;const end=(err,token)=>{if(finished)return;finished=true;d.close();d.remove();err?reject(err):resolve(token)};d.querySelector('#cancelStorage').onclick=()=>end(Error('キャンセルしました'));d.oncancel=e=>{e.preventDefault();end(Error('キャンセルしました'))};f.onsubmit=async e=>{e.preventDefault();const submit=f.querySelector('[type=submit]');submit.disabled=true;try{const auth=await fetch(STORAGE_API+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:STORAGE_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:f.elements.email.value,password:f.elements.password.value})});if(!auth.ok)throw Error('メールアドレスまたはパスワードを確認してください');const a=await auth.json();const m=await fetch(STORAGE_API+'/rest/v1/teachers?select=user_id',{headers:{apikey:STORAGE_KEY,Authorization:'Bearer '+a.access_token},cache:'no-store'});if(!m.ok||!(await m.json()).length)throw Error('講師権限がありません');if(finished||!unlocked)return end(Error('ロックされています'));storageToken=a.access_token;storageExpiry=Date.now()+(a.expires_in||3600)*1000;end(null,storageToken)}catch(e){status.textContent=e.message;submit.disabled=false}};d.showModal()})}
async function storeImage(file){if(!unlocked)throw Error('教材編集を解除してください');const ext=({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'})[file.type];if(!ext)throw Error('PNG・JPEG・WebP・GIFを選択してください');if(file.size>10*1024*1024)throw Error('10MB以下の画像を選択してください');const token=await storageLogin();if(!unlocked)throw Error('ロックされています');const path='preview/'+uid()+'.'+ext;let r=await fetch(STORAGE_API+'/storage/v1/object/lesson-media/'+path,{method:'POST',headers:{apikey:STORAGE_KEY,Authorization:'Bearer '+token,'Content-Type':file.type,'Cache-Control':'max-age=31536000','x-upsert':'false'},body:file});if(!r.ok){if(r.status===401){storageToken='';storageExpiry=0}throw Error('画像のアップロードに失敗しました ('+r.status+')')}return STORAGE_API+'/storage/v1/object/public/lesson-media/'+path}
function lock(){unlocked=false;storageToken='';storageExpiry=0;draft=null;document.querySelector('#lock').hidden=true;document.querySelector('#manage').textContent='🔒 教材編集'}
function login(){if(unlocked)return manage();catalogView='login';catalogEpoch++;app.innerHTML='<section class="panel login"><div class="eyebrow"></div><h1>🔒 講師用ログイン</h1><p class="muted">メールアドレスとパスワードでログインすると、教材の共有・画像・動画登録ができます。従来の編集用パスワードのみの場合は、共有用の講師アカウント認証が続きます。</p><form id="form"><label for="email">メールアドレス</label><input id="email" type="email" autocomplete="username"><label for="pass">パスワード</label><input id="pass" type="password" autocomplete="current-password" required><button class="primary" id="submit">ログイン</button><p id="msg" role="status"></p></form></section>';document.querySelector('#form').onsubmit=async e=>{e.preventDefault();let b=document.querySelector('#submit'),msg=document.querySelector('#msg'),email=document.querySelector('#email').value.trim(),password=document.querySelector('#pass').value;b.disabled=true;try{if(email){const a=await fetch(STORAGE_API+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:STORAGE_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password})});if(!a.ok)throw Error('メールアドレスまたはパスワードを確認してください');const auth=await a.json();const m=await fetch(STORAGE_API+'/rest/v1/teachers?select=user_id',{headers:{apikey:STORAGE_KEY,Authorization:'Bearer '+auth.access_token},cache:'no-store'});if(!m.ok||!(await m.json()).length)throw Error('講師権限がありません');storageToken=auth.access_token;storageExpiry=Date.now()+(auth.expires_in||3600)*1000}else{let r=await fetch('/api/teacher',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});if(!r.ok)throw Error(r.status===401?'パスワードが違います。':'認証できませんでした。')}unlocked=true;document.querySelector('#lock').hidden=false;document.querySelector('#manage').textContent='教材編集';manage()}catch(e){msg.textContent=e.message||'通信できませんでした。'}finally{b.disabled=false}}}

function videoFormat(file){
 const ext=file.name.match(/\.(mp4|mov|webm)$/i)?.[1].toLowerCase();
 const mime=({mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm'})[ext];
 if(!mime)throw Error('MP4・MOV・WebM形式の動画を選択してください。');
 if(!file.size)throw Error('ファイルが空です。');
 if(file.size>50*1024*1024)throw Error('50MB以下の動画を選択してください（この動画は '+(file.size/1024/1024).toFixed(1)+'MB です）。');
 return {ext,mime};
}
async function storeVideo(file,onProgress=()=>{}){
 if(!unlocked)throw Error('講師ログインが必要です。');
 const {ext,mime}=videoFormat(file),token=await storageLogin();
 if(!unlocked)throw Error('編集画面が閉じられました。');
 const path='preview/'+uid()+'.'+ext;
 await new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();
  xhr.open('POST',STORAGE_API+'/storage/v1/object/lesson-media/'+path);
  xhr.setRequestHeader('apikey',STORAGE_KEY);xhr.setRequestHeader('Authorization','Bearer '+token);
  xhr.setRequestHeader('Content-Type',mime);xhr.setRequestHeader('Cache-Control','max-age=31536000');xhr.setRequestHeader('x-upsert','false');
  xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress(Math.min(99,Math.floor(100*e.loaded/e.total)))};
  xhr.onload=()=>{if(xhr.status>=200&&xhr.status<300)return resolve();if(xhr.status===401){storageToken='';storageExpiry=0}reject(Error('動画のアップロードに失敗しました ('+xhr.status+')。'+(xhr.status===401||xhr.status===403?'講師アカウントで再ログインしてください。':xhr.status===413?'50MB以下の動画を選んでください。':'通信状況を確認して再試行してください。')))};
  xhr.onerror=()=>reject(Error('通信エラー。接続を確認して再試行してください。'));
  xhr.onabort=()=>reject(Error('アップロードが中断されました。'));xhr.send(file)
 });
 onProgress(100);return STORAGE_API+'/storage/v1/object/public/lesson-media/'+path
}



