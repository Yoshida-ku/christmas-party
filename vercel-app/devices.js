// Device-local profiles. No initial selection screen.
const deviceSelector=document.querySelector('#deviceSelect');
devices.forEach(d=>deviceSelector.add(new Option(d,d)));
deviceSelector.value=device;
function canLeaveEditor(){
  if(catalogSaving){alert('教材の共有完了後に操作してください。');return false;}
  if(pendingImages){alert('画像・動画の登録完了後に操作してください。');return false;}
  return !draft||confirm('保存していない教材の編集を終了しますか？');
}
deviceSelector.onchange=()=>{
  const next=deviceSelector.value;
  if(!devices.includes(next)||!canLeaveEditor()){deviceSelector.value=device;return;}
  profiles[device]=progress;device=next;progress=profiles[device]||{};
  active=null;step=0;save();home();window.scrollTo(0,0);
};
document.querySelector('#resetProgress').onclick=async()=>{
  if(!canLeaveEditor())return;
  const resetDevice=device;
  const password=prompt('授業リセット用のパスワードを入力してください。');
  if(password===null)return;
  try{
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(password));
    const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!=='32ef50469f73be4d045b51e615fa8afdf67019d239836532a4b9d34b5d9617ca'){
      alert('パスワードが違います。');return;
    }
  }catch{
    alert('パスワードを確認できませんでした。');return;
  }
  if(device!==resetDevice)return;
  if(!confirm(device+' のすべての学習進捗をリセットしますか？ 教材・画像・他の番号の進捗は残ります。'))return;
  progress={};profiles[device]=progress;active=null;step=0;save();home();window.scrollTo(0,0);
};
document.querySelector('#home').onclick=()=>{if(canLeaveEditor())home()};
document.querySelector('#manage').onclick=()=>{if(canLeaveEditor())login()};
document.querySelector('#lock').onclick=()=>{if(canLeaveEditor())home()};
home();



