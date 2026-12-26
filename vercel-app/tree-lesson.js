// Source: the user-supplied MakeCode project "クリスマス" (active tree chat stack).
// Exact block types and relative coordinates; no public share link is embedded.
const treeProgramStages=[
  [
    {
      "kind": "fill",
      "block": "LOG_OAK",
      "from": [
        0,
        0,
        3
      ],
      "to": [
        0,
        3,
        3
      ]
    }
  ],
  [
    {
      "kind": "fill",
      "block": "LEAVES_SPRUCE",
      "from": [
        -2,
        2,
        1
      ],
      "to": [
        2,
        3,
        5
      ]
    }
  ],
  [
    {
      "kind": "fill",
      "block": "LEAVES_SPRUCE",
      "from": [
        -1,
        4,
        2
      ],
      "to": [
        1,
        5,
        4
      ]
    }
  ],
  [
    {
      "kind": "place",
      "block": "GLOWSTONE",
      "at": [
        0,
        6,
        3
      ]
    }
  ],
  [
    {
      "kind": "place",
      "block": "RED_WOOL",
      "at": [
        -2,
        3,
        3
      ]
    },
    {
      "kind": "place",
      "block": "BLUE_WOOL",
      "at": [
        2,
        3,
        3
      ]
    },
    {
      "kind": "place",
      "block": "GOLD_BLOCK",
      "at": [
        0,
        3,
        1
      ]
    },
    {
      "kind": "place",
      "block": "RED_WOOL",
      "at": [
        0,
        4,
        2
      ]
    },
    {
      "kind": "place",
      "block": "BLUE_WOOL",
      "at": [
        0,
        4,
        4
      ]
    }
  ],
  [
    {
      "kind": "place",
      "block": "GOLD_BLOCK",
      "at": [
        -1,
        0,
        2
      ]
    },
    {
      "kind": "place",
      "block": "RED_WOOL",
      "at": [
        1,
        0,
        2
      ]
    },
    {
      "kind": "place",
      "block": "LIGHT_BLUE_WOOL",
      "at": [
        1,
        0,
        4
      ]
    }
  ]
];
const treeMaterials={
 LOG_OAK:['オークの原木','#8f623c'],LEAVES_SPRUCE:['トウヒの葉','#497a43'],
 GLOWSTONE:['グロウストーン','#f4d27e'],RED_WOOL:['赤の羊毛','#b44745'],
 BLUE_WOOL:['青の羊毛','#4164a9'],GOLD_BLOCK:['金ブロック','#e5b83f'],
 LIGHT_BLUE_WOOL:['水色の羊毛','#80c5de']
};
function treeStageData(s){
 const n=Number(s?.treeStage);
 return Number.isInteger(n)&&n>=1&&n<=treeProgramStages.length?{n,commands:treeProgramStages[n-1],previous:n>1?treeProgramStages[n-2].at(-1):null}:null;
}
function treeCommandCode(cmd){
 const pos=p=>'pos('+p.join(', ')+')';
 return cmd.kind==='fill'?'blocks.fill('+cmd.block+', '+pos(cmd.from)+', '+pos(cmd.to)+', FillOperation.Replace)':'blocks.place('+cmd.block+', '+pos(cmd.at)+')';
}
function treeChatCode(commands){
 return 'player.onChat("tree", function () {\n'+commands.map(cmd=>'    '+treeCommandCode(cmd)).join('\n')+'\n})';
}
function treeCommandDiagram(cmd){
 const m=treeMaterials[cmd.block];if(!m)return '';
 const coords=p=>'<span class="tree-coords">'+p.map((v,i)=>'<span><small>'+['X','Y','Z'][i]+'</small> '+v+'</span>').join('')+'</span>';
 const material='<span class="tree-material"><i style="background:'+m[1]+'"></i>'+esc(m[0])+'</span>';
 return '<div class="tree-command"><strong>'+ (cmd.kind==='fill'?'指定した範囲をうめる':'ブロックを1個置く')+'</strong><div>'+material+'</div>'+
 (cmd.kind==='fill'?'<div class="tree-coordinate-row"><span>始まり</span>'+coords(cmd.from)+'</div><div class="tree-coordinate-row"><span>終わり</span>'+coords(cmd.to)+'</div><span class="tree-operation">置きかえる</span>':'<div class="tree-coordinate-row"><span>座標</span>'+coords(cmd.at)+'</div>')+'</div>';
}
function treeAnswerMarkup(s){
 const stage=treeStageData(s);if(!stage)return '';
 const title=stage.previous?'今回追加するブロック':'正しいブロック';
 const text=stage.previous?'STEP'+(stage.n-1)+'の最後のブロックの下に、同じ tree の中でつなげよう。':'チャットコマンド tree の中につなげよう。';
 return '<h3>'+title+'</h3><section class="block-guide tree-answer"><p class="guide-join-instruction">'+esc(text)+'</p><div class="guide-display"><div class="tree-answer-diagram" id="treeSolutionDiagram">'+
 (stage.previous?'<div class="tree-previous"><div class="tree-answer-label">STEP'+(stage.n-1)+'の最後（そのまま）</div>'+treeCommandDiagram(stage.previous)+'</div>':'<div class="tree-chat-label">チャットコマンド <strong>tree</strong> を入力した時</div>')+
 '<div class="tree-current"><div class="tree-answer-label">'+(stage.previous?'今回追加する部分':'今回のプログラム')+'</div>'+stage.commands.map(treeCommandDiagram).join('')+'</div></div><div class="guide-official" id="treeSolutionOfficial" hidden></div></div></section>';
}
// Build the exact figure with integer coordinate ranges. FillOperation.Replace
// overwrites old blocks, so the two upper trunk cells become leaves at STEP2.
function treeWorld(n){
 const cells=new Map();
 const set=(x,y,z,block)=>cells.set(x+','+y+','+z,{x,y,z,block});
 for(const cmd of treeProgramStages.slice(0,n).flat()){
  if(cmd.kind==='place'){set(...cmd.at,cmd.block);continue;}
  for(let x=Math.min(cmd.from[0],cmd.to[0]);x<=Math.max(cmd.from[0],cmd.to[0]);x++)
   for(let y=Math.min(cmd.from[1],cmd.to[1]);y<=Math.max(cmd.from[1],cmd.to[1]);y++)
    for(let z=Math.min(cmd.from[2],cmd.to[2]);z<=Math.max(cmd.from[2],cmd.to[2]);z++)set(x,y,z,cmd.block);
 }
 return [...cells.values()];
}
// Show just the new materials for the current STEP; the tree uses blocks, not Agent slots.
function treeMaterialGalleryMarkup(stage){
 const names=[...new Set(stage.commands.map(cmd=>treeMaterials[cmd.block][0]))];
 return '<section class="tree-material-panel"><h2>使うブロック</h2><div class="tree-material-gallery">'+names.map(name=>'<div class="mission-material">'+missionMaterialImage({name,crop:missionMaterialCrop(name),photo:missionPhoto(name)})+'<div class="mission-material-name">'+esc(name)+'</div></div>').join('')+'</div></section>';
}
function treeGoalMarkup(s){
 const stage=treeStageData(s);if(!stage)return '';
 const cells=treeWorld(stage.n),xs=[-2,-1,0,1,2],ys=[6,5,4,3,2,1,0],zs=[1,2,3,4,5];
 const front=new Map(),top=new Map();
 for(const c of cells){
  const fk=c.x+','+c.y,tk=c.x+','+c.z;
  if(!front.has(fk)||front.get(fk).z>c.z)front.set(fk,c);
  if(!top.has(tk)||top.get(tk).y<c.y)top.set(tk,c);
 }
 // For decoration and gift stages, the plan isolates the blocks placed now:
 // the back ornaments and the presents may be hidden by the foliage.
 let planLabel='上から見た形（X・Z）';
 if(stage.n>=5){
  top.clear();for(const c of stage.commands){const [x,y,z]=c.at;top.set(x+','+z,{x,y,z,block:c.block});}
  planLabel=stage.n===5?'今回のかざりの位置（X・Z）':'今回のプレゼントの位置（X・Z）';
 }
 const grid=(map,rows,axis,label)=>'<div class="tree-view"><h4>'+esc(label)+'</h4><div class="tree-grid" role="img" aria-label="'+esc(label)+'"><span class="tree-axis">'+axis+'＼X</span>'+xs.map(x=>'<span class="tree-axis">'+x+'</span>').join('')+rows.map(row=>'<span class="tree-axis">'+row+'</span>'+xs.map(x=>{const c=map.get(x+','+row);return '<span class="tree-cell'+(c?' tree-filled':'')+'"'+(c?' style="background:'+treeMaterials[c.block][1]+'" title="'+esc(treeMaterials[c.block][0])+'"':'')+' aria-hidden="true"></span>';}).join('')).join('')+'</div></div>';
 const used=[...new Set(cells.map(c=>c.block))];
 return treeMaterialGalleryMarkup(stage)+'<section class="goal-figure tree-goal"><h2>作りたい形</h2><div class="tree-views">'+grid(front,ys,'Y','正面から見た形（X・Y）')+grid(top,zs,'Z',planLabel)+'</div><div class="tree-legend">'+used.map(k=>'<span><i style="background:'+treeMaterials[k][1]+'"></i>'+esc(treeMaterials[k][0])+'</span>').join('')+'</div><p class="tree-goal-note">座標は自分が立っている場所を基準にするよ。X・Zは地図上の横方向、Yは高さだよ。</p></section>';
}
function treeNativeRequest(code,holder){
 if(guideCache.has(code))return Promise.resolve(guideCache.get(code));
 return new Promise((resolve,reject)=>{
  const id='tree-'+(++guideSequence);
  const req={id,code,holder,sent:false,onImage:uri=>{clearTimeout(timer);resolve(uri)}};
  const timer=setTimeout(()=>{guideRequests.delete(id);reject(Error('timeout'))},16000);
  guideRequests.set(id,req);ensureGuideFrame();postGuide(req);
 });
}
function treeNativeImage(uri){
 return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=uri});
}
async function renderTreeAnswer(s){
 const stage=treeStageData(s),holder=document.querySelector('#treeSolutionOfficial'),diagram=document.querySelector('#treeSolutionDiagram');
 if(!stage||!holder||!diagram||holder.dataset.requested)return;
 holder.dataset.requested='true';
 try{
  const commands=stage.previous?[stage.previous,...stage.commands]:stage.commands;
  const [fullUri,prevUri]=await Promise.all([treeNativeRequest(treeChatCode(commands),holder),stage.previous?treeNativeRequest(treeChatCode([stage.previous]),holder):Promise.resolve(null)]);
  const im=await treeNativeImage(fullUri),prev=prevUri?await treeNativeImage(prevUri):null;
  if(!holder.isConnected)return;
  // The MakeCode PNG renderer exports @4x; SVG output may be 1x. Use its
  // actual natural dimensions and avoid clipping if the geometry is unexpected.
  const scale=im.naturalWidth>=1200?4:1;
  const w=Math.round(im.naturalWidth/scale),h=Math.round(im.naturalHeight/scale);
  if(w<240||w>1200||h<90)throw Error('unexpected renderer output');
  if(!prev){
   im.alt='チャットコマンド tree と今回の正しいブロック';im.style.width=w+'px';im.style.height=h+'px';
   holder.replaceChildren(im);
  }else{
   const prevH=Math.round(prev.naturalHeight/scale);
   // Standard native event cap is 48px and its blue bottom is 32px.
   const crop=48,seam=prevH-32-crop;
   if(seam<28||seam>h-crop-35)throw Error('unexpected renderer geometry');
   holder.innerHTML='<div class="guide-join-key"><span>STEP'+(stage.n-1)+'の最後（そのまま）</span><span class="guide-join-key-current"><i></i>枠の中が今回の部分</span></div><div class="guide-join-stack" role="img" aria-label="前の最後につながる今回の正しいMakeCodeブロック" style="width:'+w+'px;height:'+(h-crop)+'px"><div class="guide-join-clip" style="left:0;top:0;width:'+w+'px;height:'+(h-crop)+'px"></div><div class="guide-join-outline" aria-hidden="true" style="top:'+seam+'px;width:'+w+'px;height:'+(h-crop-seam)+'px"></div></div>';
   im.alt='';im.style.width=w+'px';im.style.height=h+'px';im.style.top=(-crop)+'px';im.style.left='0';
   holder.querySelector('.guide-join-clip').append(im);
  }
  holder.hidden=false;diagram.hidden=true;
 }catch(e){/* The exact, readable coordinate diagram is already visible. */}
}
