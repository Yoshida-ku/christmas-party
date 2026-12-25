// Exact commands from the teacher-supplied "minecraft-xmas-allayHEAD" project.
// STEP2 is the original first layer without the 4-repeat wrapper; STEP3 wraps
// that same code, rather than appending a duplicate layer. No share link.
const allayProgramStages=[
  "agent.teleportToPlayer()\nagent.move(FORWARD, 5)\nagent.move(UP, 1)\nagent.setSlot(1)\nagent.setItem(PACKED_ICE, 1, 1)\nagent.setItem(RED_WOOL, 1, 3)\nagent.setItem(WOOL, 1, 2)",
  "for (let index = 0; index < 5; index++) {\n    for (let index = 0; index < 5; index++) {\n        agent.place(DOWN)\n        agent.move(FORWARD, 1)\n    }\n    agent.move(RIGHT, 1)\n    agent.move(BACK, 5)\n}\nagent.move(LEFT, 5)\nagent.move(UP, 1)",
  "for (let index = 0; index < 4; index++) {\n    for (let index = 0; index < 5; index++) {\n        for (let index = 0; index < 5; index++) {\n            agent.place(DOWN)\n            agent.move(FORWARD, 1)\n        }\n        agent.move(RIGHT, 1)\n        agent.move(BACK, 5)\n    }\n    agent.move(LEFT, 5)\n    agent.move(UP, 1)\n}",
  "agent.setSlot(2)\nfor (let index = 0; index < 5; index++) {\n    for (let index = 0; index < 5; index++) {\n        agent.place(DOWN)\n        agent.move(FORWARD, 1)\n    }\n    agent.move(RIGHT, 1)\n    agent.move(BACK, 5)\n}",
  "agent.move(LEFT, 4)\nagent.move(FORWARD, 1)\nagent.move(UP, 1)\nagent.setSlot(3)\nfor (let index = 0; index < 3; index++) {\n    for (let index = 0; index < 4; index++) {\n        agent.place(DOWN)\n        agent.move(FORWARD, 1)\n    }\n    agent.move(RIGHT, 1)\n    agent.move(BACK, 4)\n}",
  "agent.move(LEFT, 2)\nagent.move(FORWARD, 1)\nagent.move(UP, 1)\nfor (let index = 0; index < 2; index++) {\n    for (let index = 0; index < 3; index++) {\n        agent.place(DOWN)\n        agent.move(FORWARD, 1)\n    }\n    agent.move(LEFT, 1)\n    agent.move(BACK, 2)\n}\nagent.move(RIGHT, 1)\nagent.setSlot(2)\nagent.place(FORWARD)",
  "agent.move(BACK, 5)\nagent.move(DOWN, 6)\nfor (let index = 0; index < 2; index++) {\n    for (let index = 0; index < 2; index++) {\n        agent.destroy(FORWARD)\n        agent.place(FORWARD)\n        agent.move(UP, 1)\n    }\n    agent.move(RIGHT, 2)\n    agent.move(DOWN, 2)\n}"
];
const allayMaterials={PACKED_ICE:['氷塊（ひょうかい）','#82c8e5'],WOOL:['白の羊毛','#fffdf8'],RED_WOOL:['赤の羊毛','#ac373b']};
function allayStageData(s){
 const n=Number(s?.allayStage);if(!Number.isInteger(n)||n<1||n>allayProgramStages.length)return null;
 let previous=null,previousLabel='';
 if(n===2||n===3){previous=allayProgramStages[0].split('\n').at(-1);previousLabel='STEP1の最後（そのまま）';}
 else if(n===4){previous=allayProgramStages[2];previousLabel='STEP3の最後（そのまま）';}
 else if(n===5||n===6){const p=allayProgramStages[n-2],i=p.indexOf('for (let index');previous=p.slice(i);previousLabel='STEP'+(n-1)+'の最後（そのまま）';}
 else if(n===7){previous=allayProgramStages[5].split('\n').at(-1);previousLabel='STEP6の最後（そのまま）';}
 return {n,commands:allayProgramStages[n-1],previous,previousLabel};
}
function allayChatCode(commands){return 'player.onChat("allay", function () {\n'+commands.split('\n').map(l=>'    '+l).join('\n')+'\n})';}
function allayAnswerMarkup(s){
 const stage=allayStageData(s);if(!stage)return '';
 const instruction=stage.n===3?'STEP2で作った1段の動き全体を、くりかえし4回で囲もう。追加で同じ動きをつなげないよ。':stage.n===4?'STEP3のくりかえし4回の外、すぐ下に同じ allay の中でつなげよう。':stage.previous?'STEP'+(stage.n-1)+'の最後の下に、同じ allay の中でつなげよう。':'チャットコマンド allay の中につなげよう。';
 const currentLabel=stage.n===3?'枠の中が囲み直した部分（STEP2を含む）':'枠の中が今回の部分';
 return '<h3>'+(stage.n===3?'くりかえし4回で囲む':stage.previous?'今回追加するブロック':'正しいブロック')+'</h3><section class="block-guide"><p class="guide-join-instruction">'+esc(instruction)+'</p><div class="guide-display"><div class="tree-answer-diagram" id="allaySolutionDiagram">'+
 (stage.previous?'<div class="tree-previous"><div class="tree-answer-label">'+esc(stage.previousLabel)+'</div>'+guideDiagram(stage.previous,'')+'</div>':'<div class="tree-chat-label">チャットコマンド <strong>allay</strong> を入力した時</div>')+
 '<div class="tree-current"><div class="tree-answer-label">'+esc(stage.previous?currentLabel:'今回のプログラム')+'</div>'+guideDiagram(stage.commands,'')+'</div></div><div class="guide-official" id="allaySolutionOfficial" hidden></div></div></section>';
}
// Relative coordinates use the agent's original right, up, forward axes.
// Simulates positions only; assume placements succeed and space is clear.
function allayWorld(n){
 let x=0,y=0,z=0,slot=1;const cells=new Map(),items={};
 const delta={FORWARD:[0,0,1],BACK:[0,0,-1],LEFT:[-1,0,0],RIGHT:[1,0,0],UP:[0,1,0],DOWN:[0,-1,0]};
 const pos=(d,k=1)=>delta[d].map((v,i)=>v*k+[x,y,z][i]);
 const list=n===1?[allayProgramStages[0]]:n===2?allayProgramStages.slice(0,2):[allayProgramStages[0],...allayProgramStages.slice(2,n)];
 function run(lines){
  for(let i=0;i<lines.length;i++){
   const l=lines[i].trim(),loop=/^for \(let index = 0; index < (\d+); index\+\+\) \{$/.exec(l);
   if(loop){let depth=1,j=i+1;for(;j<lines.length;j++){if(lines[j].trim().endsWith('{'))depth++;if(lines[j].trim()==='}')depth--;if(depth===0)break;}for(let k=0;k<Number(loop[1]);k++)run(lines.slice(i+1,j));i=j;continue;}
   const m=/^agent\.(\w+)\((.*?)\)$/.exec(l);if(!m)continue;
   const a=m[2].split(/,\s*/);
   if(m[1]==='teleportToPlayer'){x=0;y=0;z=0;}
   if(m[1]==='setItem')items[Number(a[2])]=a[0];
   if(m[1]==='setSlot')slot=Number(a[0]);
   if(m[1]==='move')[x,y,z]=pos(a[0],Number(a[1]));
   if(m[1]==='place'){const [cx,cy,cz]=pos(a[0]);cells.set([cx,cy,cz].join(','),{x:cx,y:cy,z:cz,block:items[slot]});}
   if(m[1]==='destroy')cells.delete(pos(a[0]).join(','));
  }
 }
 list.forEach(code=>run(code.split('\n')));
 return {x,y,z,cells:[...cells.values()]};
}
function allayGoalMarkup(s){
 const st=allayStageData(s);if(!st)return '';
 const n=st.n,world=allayWorld(n),{x,y,z,cells}=world,xs=[0,1,2,3,4],front=new Map(),top=new Map();
 for(const c of cells){
  const f=c.x+','+c.y,t=c.x+','+c.z;
  if(!front.has(f)||front.get(f).z>c.z)front.set(f,c);
  if(!top.has(t)||top.get(t).y<c.y)top.set(t,c);
 }
 const grid=(label,rows,cols,map,kind,agentMarker=false)=>'<div class="tree-view"><h4>'+esc(label)+'</h4><div class="allay-grid" role="img" aria-label="'+esc(label)+'" style="--allay-cols:'+cols.length+'">'+rows.map(r=>cols.map(c=>{
  const v=map.get(c+','+r),agent=agentMarker&&(kind==='top'?c===x&&r===z:c===z&&r===y),player=n===1&&kind==='setup'&&c===0&&r===0;
  const block=v?allayMaterials[v.block]:null,lab=agent?'エージェント':player?'自分':block?block[0]:'空き';
  return '<span class="tree-cell allay-cell'+(v?' tree-filled':'')+(agent?' cane-agent':'')+(player?' cane-player':'')+'"'+(v?' style="background:'+block[1]+'"':'')+' title="'+esc(lab)+'">'+(agent?'エ':player?'人':'')+'</span>';
 }).join('')).join('')+'</div></div>';
 if(n===1){
  return '<section class="goal-figure tree-goal"><h2>作りたい形</h2><div class="tree-views">'+grid('横から見たスタート位置（前 →）',[1,0],[0,1,2,3,4,5],new Map(),'setup',true)+'</div><div class="tree-legend"><span>人：自分</span><span>エ：エージェント</span></div><p class="tree-goal-note">前に5マス、上に1マス移動するよ。</p></section>';
 }
 const maxY=Math.max(...cells.map(c=>c.y)),ys=Array.from({length:maxY+1},(_,i)=>maxY-i),zs=[10,9,8,7,6,5];
 let topLabel='上から見た形（前 ↑）';let plan=top;
 if(n===5||n===6){plan=new Map();const min=n===5?5:6;for(const c of cells.filter(c=>c.y>=min)){const t=c.x+','+c.z;if(!plan.has(t)||plan.get(t).y<c.y)plan.set(t,c);}topLabel='今回作る段（上から・前 ↑）';}
 const frontView=grid('正面から見た形',ys,xs,front,'front');
 const planView=n===7?'':grid(topLabel,n>=5?zs:zs.slice(1),xs,plan,'top');
 const used=[...new Set(cells.map(c=>c.block))];
 return '<section class="goal-figure tree-goal"><h2>作りたい形</h2><div class="tree-views">'+frontView+planView+'</div><div class="tree-legend">'+used.map(k=>'<span><i style="background:'+allayMaterials[k][1]+'"></i>'+esc(allayMaterials[k][0])+'</span>').join('')+'</div>'+(n===6?'<p class="tree-goal-note">赤い2れつは、前後に1マスずれるよ。白いかざりはその先に付くよ。</p>':'')+'</section>';
}
async function renderAllayAnswer(s){
 const stage=allayStageData(s),holder=document.querySelector('#allaySolutionOfficial'),diagram=document.querySelector('#allaySolutionDiagram');
 if(!stage||!holder||!diagram||holder.dataset.requested)return;
 holder.dataset.requested='true';
 try{
  const full=stage.previous?stage.previous+'\n'+stage.commands:stage.commands;
  const [fullUri,prevUri]=await Promise.all([treeNativeRequest(allayChatCode(full),holder),stage.previous?treeNativeRequest(allayChatCode(stage.previous),holder):Promise.resolve(null)]);
  const im=await treeNativeImage(fullUri),prev=prevUri?await treeNativeImage(prevUri):null;
  if(!holder.isConnected)return;
  const scale=im.naturalWidth>=1200?4:1,w=Math.round(im.naturalWidth/scale),h=Math.round(im.naturalHeight/scale);
  if(w<240||w>1200||h<90)throw Error('unexpected renderer geometry');
  if(!prev){im.alt='チャットコマンド allay と今回の正しいブロック';im.style.width=w+'px';im.style.height=h+'px';holder.replaceChildren(im);}
  else{
   const prevH=Math.round(prev.naturalHeight/scale),crop=stage.n>=4&&stage.n<=6?Math.max(48,prevH-32-160):48,seam=prevH-32-crop;
   if(seam<28||seam>h-crop-35)throw Error('unexpected renderer geometry');
   const currentLabel=stage.n===3?'枠の中が囲み直した部分':'枠の中が今回の部分';
   holder.innerHTML='<div class="guide-join-key"><span>'+esc(stage.previousLabel)+'</span><span class="guide-join-key-current"><i></i>'+esc(currentLabel)+'</span></div><div class="guide-join-stack" role="img" aria-label="正しいMakeCodeブロックと接続部分" style="width:'+w+'px;height:'+(h-crop)+'px"><div class="guide-join-clip" style="left:0;top:0;width:'+w+'px;height:'+(h-crop)+'px"></div><div class="guide-join-outline" aria-hidden="true" style="top:'+seam+'px;width:'+w+'px;height:'+(h-crop-seam)+'px"></div></div>';
   im.alt='';im.style.width=w+'px';im.style.height=h+'px';im.style.top=(-crop)+'px';im.style.left='0';holder.querySelector('.guide-join-clip').append(im);
  }
  holder.hidden=false;diagram.hidden=true;
 }catch(e){/* Exact local block diagram remains visible. */}
}
