// Render the learner's program with MakeCode's official block image renderer.
// Source: https://minecraft.makecode.com/blocks-embed
// The local, accessible diagram remains available if the remote renderer is unreachable.
const makecodeOrigin='https://minecraft.makecode.com';
const guideCache=new Map();
let guideFrame=null,guideReady=false,guideSequence=0;
const guideRequests=new Map();
const directions={FORWARD:'前',BACK:'後ろ',LEFT:'左',RIGHT:'右',UP:'上',DOWN:'下'};
const woolColors={BLACK_WOOL:'黒い羊毛',GREEN_WOOL:'緑の羊毛',WOOL:'白い羊毛',RED_WOOL:'赤い羊毛',WHITE_CONCRETE:'白のコンクリート',RED_CONCRETE:'赤のコンクリート',QUARTZ_STAIRS:'クォーツの階段',PACKED_ICE:'氷塊（ひょうかい）'};
function guideInstruction(line){
 const m=/^agent\.(\w+)\((.*?)\)$/.exec(line);
 if(!m)return esc(line);
 const a=m[2].split(/,\s*/);
 const label=(s)=>'<b class="guide-number">'+esc(s)+'</b>';
 if(m[1]==='teleportToPlayer')return 'エージェントを自分のところによぶ';
 if(m[1]==='move')return label(directions[a[0]]||a[0])+' に '+label(a[1])+' ブロック動かす';
 if(m[1]==='setItem')return '<span class="wool-dot '+esc(a[0])+'"></span>'+esc(woolColors[a[0]]||a[0])+'を '+label(a[1])+' 個、スロット '+label(a[2])+' に入れる';
 if(m[1]==='setSlot')return 'スロット '+label(a[0])+' をえらぶ';
 if(m[1]==='place')return label(directions[a[0]]||a[0])+' にブロックを置く';
 if(m[1]==='destroy')return label(directions[a[0]]||a[0])+' のブロックをこわす';
 if(m[1]==='turn')return label(a[0]==='RIGHT_TURN'?'右':'左')+' を向く';
 return esc(line);
}
function guideDiagram(code,mode){
 let html= mode==='start'?'<div class="guide-event">チャットで <strong>run</strong> と入力したとき</div>':'';
 let open=0;
 for(const raw of code.split('\n')){
  const s=raw.trim();
  if(!s)continue;
  const repeat=/^for \(let index = 0; index < (\d+); index\+\+\) \{$/.exec(s);
  if(repeat){html+='<div class="guide-loop"><div class="guide-repeat">↻ '+repeat[1]+' 回くりかえす</div><div class="guide-inner">';open++;}
  else if(s==='}'&&open){html+='</div></div>';open--;}
  else html+='<div class="guide-action">'+guideInstruction(s)+'</div>';
 }
 return html+'</div></div>'.repeat(open);
}

function guidePanel(code,scope,mode){
 return '<section class="block-guide" id="'+scope+'GuidePanel"><div class="guide-display"><div class="guide-diagram" id="'+scope+'Diagram">'+guideDiagram(code,mode)+'</div><div class="guide-official" id="'+scope+'Official" hidden></div></div><p id="'+scope+'Status" class="muted" role="status">組み方の図を表示しています。MakeCodeのブロック画像は、見本を開くと読み込みます。</p><button id="'+scope+'Toggle" type="button" hidden>組み方の図に切り替える</button><p class="guide-source">元の教材：提供された「minecraft-クリスマスクリーパー (1).mkcd」／ <a href="https://minecraft.makecode.com/blocks-embed" target="_blank" rel="noopener">MakeCode公式ブロック表示</a></p></section>';
}
function guideMarkup(s){
 if(!s.blockCode)return '';
 if(s.challengeVersion===3)return '<details class="exercise-guide" id="exerciseDetails"><summary>ヒント：0の場所をブロックで見る</summary><p>オレンジ色の「0回くりかえす」をさがしてね。答えの数字はまだ入っていないよ。</p>'+guidePanel(s.blockCode,'exercise','')+'</details>';
 return '<section><h2>ブロックの見本</h2>'+guidePanel(s.blockCode,'exercise',s.blockMode)+'</section>';
}
function answerGuideMarkup(s){
 if(allayStageData(s))return allayAnswerMarkup(s);
 if(caneStageData(s))return caneAnswerMarkup(s);
 if(treeStageData(s))return treeAnswerMarkup(s);
 if(s.originalBlockKey&&creeperOriginalXml[s.originalBlockKey])return originalAnswerMarkup(s);
 if(!s.solutionBlockCode)return '';
 return '<h3>正しいブロック</h3>'+guidePanel(s.solutionBlockCode,'solution','');
}
function showGuidePicture(uri,holder,diagram,status,toggle){
 if(!holder?.isConnected||!diagram||!status)return;
 const im=new Image();im.alt='MakeCodeのブロック見本';
 im.onload=()=>{
  if(!holder.isConnected)return;
  im.style.width=Math.ceil(im.naturalWidth/(holder.dataset.original==='true'?1:4))+"px";
  holder.replaceChildren(im);holder.hidden=false;diagram.hidden=true;
  if(holder.dataset.original==='true'){status.textContent='';status.hidden=true;return;}
  status.textContent='MakeCode公式のブロック画像。横に長いときは左右にスクロールしてね。';
  if(!toggle)return;
  toggle.hidden=false;
  toggle.onclick=()=>{const show=holder.hidden;holder.hidden=!show;diagram.hidden=show;toggle.textContent=show?'組み方の図に切り替える':'MakeCodeブロック画像に切り替える';};
 };
 im.onerror=()=>{if(status.isConnected){status.hidden=false;status.textContent='MakeCode画像を開けなかったため、組み方の図を表示しています。';}};
 im.src=uri;
}
// A MakeCode repeat block compiles to a for loop with an unused index.
// The decompiler checks identifier names inside the loop body. Nested loops
// with the same name may decompile as a variable-based for block instead.
// Keep every repeat's count, nesting and commands; only uniquify the unused
// temporary name in the renderer request. Never rewrite a real index use.
function fixedRepeatRenderCode(code){
 const repeatHeader=/\bfor \(let index = 0; index < (\d+); index\+\+\) \{/g;
 if(/\bindex\b/.test(code.replace(repeatHeader,'')))return code;
 const occupied=new Set(code.match(/\b[A-Za-z_$][\w$]*\b/g)||[]);
 let seq=0;
 return code.replace(repeatHeader,(_header,count)=>{
  let name;do{name='repeatCounter'+(++seq)}while(occupied.has(name));
  occupied.add(name);
  return 'for (let '+name+' = 0; '+name+' < '+count+'; '+name+'++) {';
 });
}
function postGuide(req){
 if(!guideReady||!guideFrame||req.sent||!req.holder.isConnected)return;
 req.sent=true;guideFrame.contentWindow.postMessage({type:'renderblocks',id:req.id,code:fixedRepeatRenderCode(req.code)},makecodeOrigin);
}
window.addEventListener('message',ev=>{
 if(ev.origin!==makecodeOrigin||ev.source!==guideFrame?.contentWindow)return;
 const msg=ev.data;if(!msg||msg.source!=='makecode')return;
 if(msg.type==='renderready'){guideReady=true;for(const req of guideRequests.values())postGuide(req);return;}
 if(msg.type==='renderblocks'&&guideRequests.has(msg.id)&&typeof msg.uri==='string'&&/^data:image\/(?:svg\+xml|png|jpeg|webp)[;,]/i.test(msg.uri)){
  const req=guideRequests.get(msg.id);guideRequests.delete(msg.id);guideCache.set(req.code,msg.uri);if(req.onImage)req.onImage(msg.uri);else showGuidePicture(msg.uri,req.holder,req.diagram,req.status,req.toggle);
 }
});
function ensureGuideFrame(){
 if(!guideFrame){
  guideFrame=document.createElement('iframe');guideFrame.title='MakeCodeブロック画像レンダラー';guideFrame.setAttribute('aria-hidden','true');guideFrame.tabIndex=-1;
  guideFrame.className='makecode-renderer';guideFrame.src=makecodeOrigin+'/--docs?render=1&lang=ja';document.body.append(guideFrame);
 }
}
function renderGuide(blockCode,scope){
 const holder=document.querySelector('#'+scope+'Official'),diagram=document.querySelector('#'+scope+'Diagram'),status=document.querySelector('#'+scope+'Status'),toggle=document.querySelector('#'+scope+'Toggle');
 if(!holder||holder.dataset.requested)return;holder.dataset.requested='true';
 const code='player.onChat("run", function () {\n'+blockCode.split('\n').map(l=>'    '+l).join('\n')+'\n})';
 if(guideCache.has(code)){showGuidePicture(guideCache.get(code),holder,diagram,status,toggle);return;}
 const req={id:'creeper-'+(++guideSequence),code,holder,diagram,status,toggle,sent:false};guideRequests.set(req.id,req);
 status.textContent='MakeCodeのブロック画像を読み込み中…';
 ensureGuideFrame();
 postGuide(req);
 setTimeout(()=>{if(status.isConnected&&holder.hidden)status.textContent='画像の読み込みに時間がかかっています。組み方の図を見て進められるよ。';},18000);
}
function mountGuide(s){
 for(const [id,r] of guideRequests)if(!r.holder.isConnected)guideRequests.delete(id);
 if(!s.blockCode)return;
 const details=document.querySelector('#exerciseDetails');
 if(details)details.addEventListener('toggle',()=>{if(details.open)renderGuide(s.blockCode,'exercise');});
 else renderGuide(s.blockCode,'exercise');
}
function mountAnswerGuide(s){if(allayStageData(s)){renderAllayAnswer(s);return;}if(caneStageData(s)){renderCaneAnswer(s);return;}if(treeStageData(s)){renderTreeAnswer(s);return;}if(s.originalBlockKey&&creeperOriginalXml[s.originalBlockKey])renderOriginal(s);else if(s.solutionBlockCode)renderGuide(s.solutionBlockCode,'solution');}
function starterMarkup(s){
 if(!safe(s.starter))return '';
 return '<a class="starter-download" href="'+esc(safe(s.starter))+'" download="クリスマスクリーパー・30分チャレンジ.mkcd">練習用ファイルをダウンロード (.mkcd)</a><p class="muted">作業25分、実行・確認5分が目安。建築が長くかかるときは先生と相談しよう。</p>';
}
function quizMarkup(s){
 if(!Array.isArray(s.quiz)||!s.quiz.length)return '';
 return '<section class="quiz-panel"><h2>自分で考えてみよう</h2><p>まず予想を書いて、チェックしよう。まちがっても大丈夫！</p>'+
  s.quiz.map((q,i)=>'<label class="quiz-row"><span>'+esc(q.label)+'</span><span><input type="number" inputmode="numeric" min="1" max="64" step="1" aria-label="'+esc(q.label)+'" data-quiz="'+i+'"> 回</span></label>').join('')+
  '<button type="button" id="quizCheck">予想をチェックする</button><p id="quizStatus" class="quiz-status" role="status"></p></section>';
}
function mountQuiz(s,onAttempt){
 const btn=document.querySelector('#quizCheck');if(!btn)return;
 const fields=[...document.querySelectorAll('[data-quiz]')],status=document.querySelector('#quizStatus');
 btn.onclick=()=>{
  if(fields.some(f=>!f.value||!f.validity.valid)){status.textContent='ぜんぶの予想を書いてね。';return;}
  const right=fields.map((f,i)=>Number(f.value)===s.quiz[i].answer);
  fields.forEach((f,i)=>{f.classList.toggle('quiz-correct',right[i]);f.classList.toggle('quiz-retry',!right[i]);});
  status.textContent=right.every(Boolean)?'ぜんぶ正解！ ファイルの0を書きかえよう。':'もう一度考えてみよう。ヒントを使ってもいいよ。チェックしたら答え合わせもできるよ！';
  onAttempt();
 };
}


function goalMarkup(s){
 if(allayStageData(s))return allayGoalMarkup(s);
 if(caneStageData(s))return caneGoalMarkup(s);
 if(treeStageData(s))return treeGoalMarkup(s);
 const g=s.goalDiagram;if(!g||!Array.isArray(g.rows)||!g.rows.length)return '';
 const w=g.rows[0].length;
 if(w<1||w>32||g.rows.length>40||!g.rows.every(row=>typeof row==='string'&&row.length===w&&/^[ KG]+$/.test(row)))return '';
 const unit=g.rows.length>16?18:g.rows.length>8?22:26;
 const start=Array.isArray(g.start)&&g.start.length===2?g.start:null;
 const cells=g.rows.map((row,y)=>[...row].map((c,x)=>'<span aria-hidden="true" class="goal-cell '+(c==='K'?'goal-black':c==='G'?'goal-green':'goal-empty')+(start&&start[0]===y&&start[1]===x?' goal-start':'')+'"></span>').join('')).join('');
 return '<section class="goal-figure"><h2>作りたい形</h2><p class="goal-label">'+esc(g.label)+' — '+esc(g.caption)+'</p><div class="goal-view"><div class="goal-map">'+
 (g.front?'<div class="goal-axis">↑ 前（奥）</div>':'')+
 '<div class="goal-grid" role="img" aria-label="'+esc(g.label+'：'+g.caption+(start?'。黄色の枠が手前のスタート位置。':''))+'" style="--goal-cols:'+w+';--goal-unit:'+unit+'px">'+cells+'</div>'+
 (start?'<div class="goal-start-label">手前・スタート</div>':'')+'</div></div><div class="goal-legend">'+(g.rows.some(r=>r.includes('K'))?'<span><i class="goal-black"></i>黒い羊毛</span>':'')+(g.rows.some(r=>r.includes('G'))?'<span><i class="goal-green"></i>緑の羊毛</span>':'')+(start?'<span><i class="goal-start-key"></i>最初に羊毛を置く場所</span>':'')+'</div></section>';
}
function routeHintMarkup(s){
 if(!s.routeHint)return '';
 const view=(rows,w)=>{
  const map={K:['route-wool',''],S:['route-wool route-start',''],N:['route-next','次'],A:['route-agent','今'],R:['route-arrow','→'],D:['route-arrow','↓'],' ':['route-empty','']};
  return '<div class="route-grid" style="--route-cols:'+w+'">'+rows.map(row=>[...row].map(v=>'<span class="route-cell '+map[v][0]+'">'+map[v][1]+'</span>').join('')).join('')+'</div>';
 };
 const first=['AR',...Array(7).fill('KD'),'SN'];
 const second=[...Array(7).fill('KKKK '),'SKKKA'];
 return '<section class="route-hint"><h3>エージェントの動きを図で見てみよう</h3><div class="route-panels"><div class="route-card"><h4>1列作ったら、次の列へ</h4><div class="route-map"><div class="goal-axis">↑ 前（奥）</div>'+view(first,2)+'<div class="route-foot">手前（スタート）</div></div><p><strong>右に1 → 後ろに8</strong></p><p>黒い列を作り終えた位置から、右に1動いて、次の列のはじまりまで後ろに8動くよ。</p></div><div class="route-card"><h4>4列作ったら、最初の位置へ</h4><div class="route-map"><div class="goal-axis">↑ 前（奥）</div>'+view(second,5)+'<div class="route-back">← 左に4</div></div><p><strong>左に4戻る</strong></p><p>最後の列でも右1・後ろ8を行うと、図の「今」の場所にいるよ。左へ4動くと黄色いスタートへ戻れるね。</p></div></div><div class="goal-legend"><span><i class="goal-start-key"></i>最初に置く場所</span><span><i class="route-agent-key"></i>エージェントの今の位置</span></div></section>';
}

// Exact native block tree, extracted from the submitted Mkcd project rather than
// decompiling JavaScript (which can turn a repeat block into an indexed loop).
const xmlChild=(node,tag)=>node&&Array.from(node.children).find(el=>el.localName===tag);
function xmlValue(node,key){
 const value=Array.from(node.children).find(el=>el.localName==='value'&&el.getAttribute('name')===key);
 return value?.querySelector('field')?.textContent||'';
}
function nativeBlockDiagram(xml,includeEvent=true){
 const root=new DOMParser().parseFromString(xml,'application/xml').documentElement;
 const first=xmlChild(root,'block');
 const dir=(v)=>v.split('.').pop().toUpperCase();
 const blockMap={BlackWool:'BLACK_WOOL',GreenWool:'GREEN_WOOL',Wool:'WOOL',RedWool:'RED_WOOL'};
 function walk(b){
  let result='';
  while(b){
   let type=b.getAttribute('type'),a=key=>xmlValue(b,key),line='';
   switch(type){
    case 'minecraftOnChat':result+=(includeEvent?'<div class="guide-event">チャットで <strong>'+esc(a('command'))+'</strong> と入力したとき</div>':'')+walk(xmlChild(xmlChild(b,'statement'),'block'));break;
    case 'controls_repeat_ext':result+='<div class="guide-loop"><div class="guide-repeat">↻ '+esc(a('TIMES'))+' 回くりかえす</div><div class="guide-inner">'+walk(xmlChild(xmlChild(b,'statement'),'block'))+'</div></div>';break;
    case 'minecraftAgentTeleport':line='agent.teleportToPlayer()';break;
    case 'minecraftAgentMove':line='agent.move('+dir(a('direction'))+', '+a('blocks')+')';break;
    case 'minecraftAgentSetItem':line='agent.setItem('+blockMap[a('blockOrItem').split('.').pop()]+', '+a('count')+', '+a('slot')+')';break;
    case 'minecraftAgentSetSlot':line='agent.setSlot('+a('slot')+')';break;
    case 'minecraftAgentPlace':line='agent.place('+dir(a('direction'))+')';break;
    case 'minecraftAgentCommandDestroy':line='agent.destroy('+dir(a('direction'))+')';break;
    case 'minecraftAgentTurn':line='agent.turn('+dir(a('direction'))+'_TURN)';break;
    default:result+='<div class="guide-action">'+esc(type)+'</div>';
   }
   if(line)result+='<div class="guide-action">'+guideInstruction(line)+'</div>';
   b=xmlChild(xmlChild(b,'next'),'block');
  }
  return result;
 }
 return walk(first);
}
// Coordinates refer to the unchanged native MakeCode screenshots.
// STEP 3–5 rework the tail after STEP 1; STEP 6–9 append outside the prior loop.
const originalJoinSteps={
  2:{previous:1,replace:false,note:'STEP1の最後のブロックの下につなげよう。'},
  3:{previous:1,replace:true,note:'STEP1はそのまま。STEP2で作った部分を、この形に組みかえよう。'},
  4:{previous:1,replace:true,note:'STEP1はそのまま。STEP3で作った部分を、この形に組みかえよう。'},
  5:{previous:1,replace:true,note:'STEP1はそのまま。STEP4で作った部分を、この形に組みかえよう。'},
  6:{previous:5,replace:false,note:'STEP5のいちばん外側のくりかえしの下につなげよう。'},
  7:{previous:6,replace:false,note:'STEP6のいちばん外側のくりかえしの下につなげよう。'},
  8:{previous:7,replace:false,note:'STEP7のいちばん外側のくりかえしの下につなげよう。'},
  9:{previous:8,replace:false,note:'STEP8のいちばん外側のくりかえしの下につなげよう。'}
};
const originalImageUrl=key=>'/creeper-blocks/step-'+key+'.webp?v=1';
function originalAnswerMarkup(s){
 const key=String(s.originalBlockKey),xml=creeperOriginalXml[key],join=originalJoinSteps[key];
 const title=join?(join.replace?'今回組みかえるブロック':'今回追加するブロック'):'正しいブロック';
 const instruction=join?'<p class="guide-join-instruction">'+esc(join.note)+'</p>':'';
 return '<h3>'+title+'</h3><section class="block-guide">'+instruction+'<div class="guide-display"><div class="guide-diagram" id="solutionDiagram">'+nativeBlockDiagram(xml,!join)+'</div><div class="guide-official" id="solutionOfficial" hidden></div></div><p id="solutionStatus" class="muted" role="status">画像を読み込み中…</p></section>';
}
function originalLoadImage(key){
 return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=originalImageUrl(key);});
}
// Show the previous tail and the current stage as one visible stack. The blue
// chat header and the previous blue footer are clipped, not redrawn. Preserve
// the previous block's connection tab at the seam with a small native-image clip.
function originalJoinedMarkup(key,join,previous,current){
 const pw=previous.naturalWidth,ph=previous.naturalHeight,cw=current.naturalWidth,ch=current.naturalHeight;
 const prevTop=join.previous===1?420:ph-160,prevEnd=ph-32;
 const prevHeight=prevEnd-prevTop,prevWidth=join.previous===1?434:Math.min(pw,456);
 const top=48,currentHeight=ch-top,w=Math.max(prevWidth,cw),h=prevHeight+currentHeight;
 const clip=(step,iw,ih,x,y,width,height,sourceX,sourceY,cls)=>'<div class="guide-join-clip '+cls+'" aria-hidden="true" style="left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px"><img alt="" src="'+originalImageUrl(step)+'" style="width:'+iw+'px;height:'+ih+'px;left:'+(-sourceX)+'px;top:'+(-sourceY)+'px"></div>';
 return '<div class="guide-join-key"><span>STEP'+join.previous+'の最後（そのまま）</span><span class="guide-join-key-current"><i></i>枠の中が今回の部分</span></div>'+
  '<div class="guide-join-stack" role="img" aria-label="STEP'+join.previous+'の最後につながるSTEP'+key+'の'+(join.replace?'組みかえ':'追加')+'部分" style="width:'+w+'px;height:'+h+'px">'+
  clip(join.previous,pw,ph,0,0,prevWidth,prevHeight,0,prevTop,'guide-join-previous')+
  clip(key,cw,ch,0,prevHeight,cw,currentHeight,0,top,'guide-join-current')+
  clip(join.previous,pw,ph,30,prevHeight,34,9,30,prevEnd,'guide-join-tab')+
  '<div class="guide-join-outline" aria-hidden="true" style="top:'+prevHeight+'px;width:'+cw+'px;height:'+currentHeight+'px"></div></div>';
}
async function renderJoinedOriginal(key,join,holder,diagram,status){
 try{
  const [previous,current]=await Promise.all([originalLoadImage(join.previous),originalLoadImage(key)]);
  if(!holder.isConnected)return;
  holder.innerHTML=originalJoinedMarkup(key,join,previous,current);
  holder.hidden=false;diagram.hidden=true;status.textContent='';status.hidden=true;
 }catch(e){
  if(!holder.isConnected)return;
  status.hidden=false;status.textContent='画像を開けなかったため、今回の組み方を図で表示しています。';
 }
}
function renderOriginal(s){
 const key=String(s.originalBlockKey),holder=document.querySelector('#solutionOfficial'),diagram=document.querySelector('#solutionDiagram'),status=document.querySelector('#solutionStatus');
 if(!/^[1-9]$/.test(key)||!holder||holder.dataset.requested||!diagram||!status)return;
 holder.dataset.requested='true';holder.dataset.original='true';
 const join=originalJoinSteps[key];
 if(join){renderJoinedOriginal(key,join,holder,diagram,status);return;}
 // Captured from the native MakeCode XML renderer, not regenerated from JS.
 showGuidePicture(originalImageUrl(key),holder,diagram,status);
}
