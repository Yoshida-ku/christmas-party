// Exact commands from the teacher's supplied MakeCode project "クリスマス".
 // Keep the source share URL out of student-facing answer views.
const caneProgramStages=[
  "agent.setItem(WHITE_CONCRETE, 1, 1)\nagent.setItem(RED_CONCRETE, 1, 2)\nagent.setItem(QUARTZ_STAIRS, 1, 3)\nagent.teleportToPlayer()\nagent.move(FORWARD, 3)",
  "for (let index = 0; index < 3; index++) {\n    agent.setSlot(1)\n    agent.move(UP, 1)\n    agent.place(DOWN)\n    agent.setSlot(2)\n    agent.move(UP, 1)\n    agent.place(DOWN)\n}",
  "agent.move(FORWARD, 1)\nagent.setSlot(3)\nagent.place(BACK)\nagent.turn(LEFT_TURN)\nagent.turn(LEFT_TURN)\nagent.place(BACK)",
  "agent.move(DOWN, 1)\nagent.setSlot(2)\nagent.place(UP)\nagent.place(BACK)"
];
const caneColors={WHITE_CONCRETE:['白のコンクリート','#f4f3ef'],RED_CONCRETE:['赤のコンクリート','#af3538'],QUARTZ_STAIRS:['クォーツの階段','#e8e3d9']};
function caneStageData(s){
 const n=Number(s?.caneStage);
 if(!Number.isInteger(n)||n<1||n>caneProgramStages.length)return null;
 const prev=n>1?caneProgramStages[n-2]:null;
 return {n,commands:caneProgramStages[n-1],previous:prev?(n===3?prev:prev.split('\n').at(-1)):null};
}
function caneChatCode(commands){
 return 'player.onChat("run", function () {\n'+commands.split('\n').map(l=>'    '+l).join('\n')+'\n})';
}
function caneAnswerMarkup(s){
 const stage=caneStageData(s);if(!stage)return '';
 const instruction=stage.n===3?'STEP2のくりかえしの外、すぐ下に、同じ run の中でつなげよう。':stage.previous?'STEP'+(stage.n-1)+'の最後のブロックの下に、同じ run の中でつなげよう。':'チャットコマンド run の中につなげよう。';
 return '<h3>'+(stage.previous?'今回追加するブロック':'正しいブロック')+'</h3><section class="block-guide"><p class="guide-join-instruction">'+esc(instruction)+'</p><div class="guide-display"><div class="tree-answer-diagram" id="caneSolutionDiagram">'+
 (stage.previous?'<div class="tree-previous"><div class="tree-answer-label">STEP'+(stage.n-1)+'の最後（そのまま）</div>'+guideDiagram(stage.previous,'')+'</div>':'<div class="tree-chat-label">チャットコマンド <strong>run</strong> を入力した時</div>')+
 '<div class="tree-current"><div class="tree-answer-label">'+(stage.previous?'今回追加する部分':'今回のプログラム')+'</div>'+guideDiagram(stage.commands,'')+'</div></div><div class="guide-official" id="caneSolutionOfficial" hidden></div></div></section>';
}
// Side-view model, relative to the agent's original direction. The supplied
// program only uses forward/back after zero or two turns. Stair shape is schematic.
function caneWorld(n){
 let z=0,y=0,face=1,slot=1,turns=0;const cells=new Map(),items={};
 const pos=(d,k=1)=>[z+(d==='FORWARD'?face*k:d==='BACK'?-face*k:0),y+(d==='UP'?k:d==='DOWN'?-k:0)];
 function run(lines){
  for(let i=0;i<lines.length;i++){
   const l=lines[i].trim(),loop=/^for \(let index = 0; index < (\d+); index\+\+\) \{$/.exec(l);
   if(loop){let depth=1,j=i+1;for(;j<lines.length;j++){if(lines[j].trim().endsWith('{'))depth++;if(lines[j].trim()==='}')depth--;if(depth===0)break;}for(let k=0;k<Number(loop[1]);k++)run(lines.slice(i+1,j));i=j;continue;}
   const m=/^agent\.(\w+)\((.*?)\)$/.exec(l);if(!m)continue;
   const a=m[2].split(/,\s*/);
   if(m[1]==='setItem')items[Number(a[2])]=a[0];
   if(m[1]==='setSlot')slot=Number(a[0]);
   if(m[1]==='teleportToPlayer'){z=0;y=0;}
   if(m[1]==='move')[z,y]=pos(a[0],Number(a[1]));
   if(m[1]==='turn'){turns=(turns+1)%4;face=turns===2?-1:1;}
   if(m[1]==='place'){const p=pos(a[0]);cells.set(p.join(','),items[slot]);}
  }
 }
 caneProgramStages.slice(0,n).forEach(code=>run(code.split('\n')));
 return {z,y,face,cells};
}
function caneGoalMarkup(s){
 const stage=caneStageData(s);if(!stage)return '';
 const {z,y,face,cells}=caneWorld(stage.n),ys=stage.n===1?[0]:[6,5,4,3,2,1,0],zs=stage.n===1?[0,1,2,3,4,5]:[3,4,5];
 const cell=(a,b)=>{
  const key=a+','+b,block=cells.get(key),agent=z===a&&y===b,player=stage.n===1&&a===0&&b===0;
  const label=agent?'エージェント（'+(face===1?'もとの前':'もとの後ろ')+'向き）':player?'自分':block?caneColors[block][0]:'空き';
  return '<span class="tree-cell cane-cell'+(block?' tree-filled':'')+(agent?' cane-agent':'')+(player?' cane-player':'')+'"'+(block?' style="background:'+caneColors[block][1]+'"':'')+' title="'+esc(label)+'">'+(agent?'エ'+(face===1?'→':'←'):player?'人':block==='QUARTZ_STAIRS'?'階':'')+'</span>';
 };
 return '<section class="goal-figure tree-goal"><h2>作りたい形</h2><div class="tree-view"><h4>横から見た形　（最初の前 →）</h4><div class="cane-grid" role="img" aria-label="STEP'+stage.n+'の完成時のブロックとエージェントの位置" style="--cane-cols:'+zs.length+'"><span class="tree-axis">高さ</span>'+zs.map(a=>'<span class="tree-axis">'+a+'</span>').join('')+ys.map(b=>'<span class="tree-axis">'+b+'</span>'+zs.map(a=>cell(a,b)).join('')).join('')+'</div></div><div class="tree-legend">'+[...new Set(cells.values())].map(k=>'<span><i style="background:'+caneColors[k][1]+'"></i>'+esc(caneColors[k][0])+'</span>').join('')+'<span>エ：エージェント</span>'+(stage.n===1?'<span>人：自分</span>':'')+'</div><p class="tree-goal-note">'+(stage.n>=3?'階：クォーツの階段（位置を表した図だよ）。':'エージェントの最初の位置を0として見てね。')+'</p></section>';
}
async function renderCaneAnswer(s){
 const stage=caneStageData(s),holder=document.querySelector('#caneSolutionOfficial'),diagram=document.querySelector('#caneSolutionDiagram');
 if(!stage||!holder||!diagram||holder.dataset.requested)return;
 holder.dataset.requested='true';
 try{
  const full=stage.previous?stage.previous+'\n'+stage.commands:stage.commands;
  const [fullUri,prevUri]=await Promise.all([treeNativeRequest(caneChatCode(full),holder),stage.previous?treeNativeRequest(caneChatCode(stage.previous),holder):Promise.resolve(null)]);
  const im=await treeNativeImage(fullUri),prev=prevUri?await treeNativeImage(prevUri):null;
  if(!holder.isConnected)return;
  const scale=im.naturalWidth>=1200?4:1,w=Math.round(im.naturalWidth/scale),h=Math.round(im.naturalHeight/scale);
  if(w<240||w>1200||h<90)throw Error('unexpected renderer geometry');
  if(!prev){im.alt='チャットコマンド run と今回の正しいブロック';im.style.width=w+'px';im.style.height=h+'px';holder.replaceChildren(im);}
  else{
   const prevH=Math.round(prev.naturalHeight/scale),crop=stage.n===3?Math.max(48,prevH-32-160):48,seam=prevH-32-crop;
   if(seam<28||seam>h-crop-35)throw Error('unexpected renderer geometry');
   holder.innerHTML='<div class="guide-join-key"><span>STEP'+(stage.n-1)+'の最後（そのまま）</span><span class="guide-join-key-current"><i></i>枠の中が今回の部分</span></div><div class="guide-join-stack" role="img" aria-label="前の最後につながる今回の正しいMakeCodeブロック" style="width:'+w+'px;height:'+(h-crop)+'px"><div class="guide-join-clip" style="left:0;top:0;width:'+w+'px;height:'+(h-crop)+'px"></div><div class="guide-join-outline" aria-hidden="true" style="top:'+seam+'px;width:'+w+'px;height:'+(h-crop-seam)+'px"></div></div>';
   im.alt='';im.style.width=w+'px';im.style.height=h+'px';im.style.top=(-crop)+'px';im.style.left='0';holder.querySelector('.guide-join-clip').append(im);
  }
  holder.hidden=false;diagram.hidden=true;
 }catch(e){/* Exact local block diagram remains visible. */}
}
