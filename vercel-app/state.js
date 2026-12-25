const app=document.querySelector('#app'),key='christmas-design-preview-v1';const devices=Array.from({length:10},(_,i)=>'iPad-'+String(i+1).padStart(2,'0'));
let courses=[],progress={},profiles={},device=devices[0],draft=null,active=null,step=0,unlocked=false;
let installedLessons=[],storageReadOK=true,localCourseBackup=null;
try { const s=JSON.parse(localStorage.getItem(key)||'{}');
  courses=Array.isArray(s.courses)?s.courses:[];
  installedLessons=Array.isArray(s.installedLessons)?s.installedLessons:[];
  device=devices.includes(s.device)?s.device:devices[0];
  profiles=s.profiles&&typeof s.profiles==='object'&&!Array.isArray(s.profiles)?s.profiles:{[device]:s.progress||{}};
  progress=profiles[device]||{};
} catch(e) { storageReadOK=false;console.warn('保存データを読み込めませんでした',e); }
const save=()=>{profiles[device]=progress;localStorage.setItem(key,JSON.stringify({courses:localCourseBackup??courses,profiles,device,progress,installedLessons}));};const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const safe=s=>{try{let u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};const uid=()=>crypto.randomUUID();const gift='<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="10" y="28" width="60" height="46" rx="6" fill="#a34c55"/><rect x="5" y="22" width="70" height="15" rx="5" fill="#b65c65"/><path d="M40 22C7 12 22 -5 40 22C58 -5 73 12 40 22Z" fill="none" stroke="#c99a52" stroke-width="7"/><path d="M40 22v52" stroke="#f1ce8d" stroke-width="9"/></svg>';function gifts(c){let n=progress[c.id]||0;return '<div class="giftrow">'+c.steps.map((_,i)=>'<span class="gift '+(i<n?'done':i===n?'active':'')+'" title="STEP '+(i+1)+'">'+(i<n?'★':i===n?'🎁':'🔒')+'</span>').join('')+'</div>'}


// Build-from-scratch revision based on the supplied program.
const newCreeperLesson={
  "id": "christmas-creeper-mission-2026-v1",
  "title": "クリスマスクリーパーを作ろう！",
  "description": "自分でプログラムを組み立てよう！ 元のプログラムの命令と数字に沿って、足・胴体・頭・目・口まで完成させる9つのミッション。目標の形とヒントを見て考えよう。",
  "cover": "",
  "published": true,
  "steps": [
    {
      "title": "じゅんび：エージェントをよぼう",
      "problem": "**ミッション：エージェントと材料のじゅんびをしよう！**\n\nまず新しいプロジェクトを作り、チャットコマンドを run にするよ。\n\n1. エージェントを自分の位置にもどす。\n2. エージェントを前に5ブロック動かす。\n3. 次の4種類の羊毛（ようもう）を、**元のプログラムと同じ1個ずつ**、持ち物に入れる。\n4. 最後にエージェントを上に1ブロック動かす。\n\n| スロット | 羊毛 | 数 |\n|---|---|---|\n| 1 | 黒 | 1 |\n| 2 | 緑 | 1 |\n| 3 | 白 | 1 |\n| 4 | 赤 | 1 |\n\n**作り始める場所：** 前に5、上に1移動したエージェントの真下だよ。これからの図では、エージェントの前を上、作り始める場所を手前（下）にするね。\n\n**考えてみよう！** どのブロックを使えば、この4種類の命令が作れるかな？",
      "video": "",
      "image": "",
      "hint": "「プレイヤー」と「エージェント」のブロックをさがしてみよう。テレポート・移動・アイテムを設定するブロックが必要だよ。",
      "hint2": "run の中に、テレポート→前5→黒・緑・白・赤を設定→上1、の順につなげよう。",
      "checks": "チャットコマンド run を作った\n説明にある4種類の羊毛を正しいスロットに1個ずつ入れた\n前5、上1のスタート位置を決めた",
      "answer": "元のプログラムでは材料を1個ずつ設定しています。数量もブロックの並びも変更していません。もし実行中に羊毛が足りない場合は、先生に確認してね。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 2〜8行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.teleportToPlayer()\nagent.move(FORWARD, 5)\nagent.setItem(BLACK_WOOL, 1, 1)\nagent.setItem(GREEN_WOOL, 1, 2)\nagent.setItem(WOOL, 1, 3)\nagent.setItem(RED_WOOL, 1, 4)\nagent.move(UP, 1)",
      "challengeVersion": 6
    },
    {
      "title": "1れつ：黒い羊毛をならべよう",
      "problem": "**ミッション：黒い羊毛を、前に向かって8個ならべよう！**\n\nSTEP1で用意した スタートの場所から作るよ（新しいチャットコマンドは作らないよ）。\n\n- スロット1（黒）をえらぶ。\n- エージェントの下に黒い羊毛を1個置く。\n- 前に1ブロック動く。\n- 羊毛が8個ならぶまで、同じ動きをくりかえす。\n\n**考えてみよう！** どの命令をくりかえしの中に入れればいいかな？",
      "video": "",
      "image": "",
      "hint": "図のいちばん下がスタート。最初の羊毛を下に置いたら、前に1動くよ。",
      "hint2": "「下に置く→前に1動く」を8回くりかえそう。スロット1を選ぶのは、くりかえしが始まる前だよ。",
      "checks": "1列を作るための動きを考えた\nくりかえしのブロックを使った\n黒い羊毛が1列に8個ならんだ",
      "answer": "下に置く→前へ1、を8回。8個目のあとも前に1動くので、エージェントは列の1個先で止まるよ。STEP1の run の中に追加する部分だよ。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 10行、13〜16行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.setSlot(1)\nfor (let index = 0; index < 8; index++) {\n    agent.place(DOWN)\n    agent.move(FORWARD, 1)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "上から見た形",
        "caption": "前に向かって8個（手前から奥へ）",
        "rows": [
          "K",
          "K",
          "K",
          "K",
          "K",
          "K",
          "K",
          "K"
        ],
        "start": [
          7,
          0
        ],
        "front": true
      }
    },
    {
      "title": "1だん：4れつの四角を作ろう",
      "problem": "**ミッション：黒い羊毛を、横4列・奥8個の四角にしよう！**\n\nSTEP2の1列を作るプログラムを組みかえよう。スロット1はそのままにして、次の動きを使うよ。\n\n- 1列は「下に置く→前に1動く」を8回くりかえす。\n- 1列できたら、**右に1、後ろに8**動いて、次の列のはじまりへ。\n- 同じ列を4列作る。\n- 4列全部ができたら、**左に4**動いてスタートに戻る。\n\n**考えてみよう！** 1列を作る8回と、4列を作る回数は、どちらが外側のくりかえしかな？ 右1・後ろ8・左4はどこに入れたらいい？",
      "video": "",
      "image": "",
      "hint": "上から見た図で、エージェントの前を上にして考えよう。1列目を作ると列の1つ前まで進むよ。次の列は右にあるから、右に1 → 後ろに8と動くと次のスタートに来るね。",
      "hint2": "右1・後ろ8は1列が終わるたびに行う動き。左4は4列が全部終わってから行う動きだよ。",
      "checks": "8回のくりかえしと4回のくりかえしを作った\n右1・後ろ8・左4を説明どおりに入れた\n横4列・奥8個の四角になった",
      "answer": "1列のくりかえし8回を、4列のくりかえしの中に入れるよ。右1・後ろ8は4回の中、左4は4回の外にあるね。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 10行、12〜20行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.setSlot(1)\nfor (let index = 0; index < 4; index++) {\n    for (let index = 0; index < 8; index++) {\n        agent.place(DOWN)\n        agent.move(FORWARD, 1)\n    }\n    agent.move(RIGHT, 1)\n    agent.move(BACK, 8)\n}\nagent.move(LEFT, 4)",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "上から見た形",
        "caption": "横4列・奥8個（手前の左下から開始）",
        "rows": [
          "KKKK",
          "KKKK",
          "KKKK",
          "KKKK",
          "KKKK",
          "KKKK",
          "KKKK",
          "KKKK"
        ],
        "start": [
          7,
          0
        ],
        "front": true
      },
      "routeHint": true
    },
    {
      "title": "足を1本：2色でつみ上げよう",
      "problem": "**ミッション：黒2段、その上に緑5段の足を1本作ろう！**\n\nSTEP3の1段のプログラムを組みかえるよ。\n\n- スロット1（黒）をえらぶ。\n- 1段はSTEP3と同じ。下に置く→前1を8回、右1・後ろ8をして、これを4列分。最後に左4。\n- 1段ができるごとに、上に1動く。黒は2段作る。\n- スロット2（緑）に変え、同じ4列の1段を5段作る。1段ごとに左4、上1。\n\n**考えてみよう！** 1段のくりかえしをさらに何回くりかえすと、色の違う足が作れるかな？",
      "video": "",
      "image": "",
      "hint": "1段と高さを決める2つのくりかえしを区別しよう。黒と緑で1段を作る命令は同じだよ。",
      "hint2": "黒の2段のかたまりの後ろにスロット2を選び、緑の5段のかたまりをつなごう。左4・上1は各段の最後だよ。",
      "checks": "黒と緑の切りかえを考えた\n高さを決めるくりかえしを作った\n黒2段・緑5段の足ができた",
      "answer": "黒2段と緑5段のプログラムをつなぐと高さ7段。元のファイルには段ごとの材料補充はないので、解答にも追加していないよ。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 10〜35行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.setSlot(1)\nfor (let index = 0; index < 2; index++) {\n    for (let index = 0; index < 4; index++) {\n        for (let index = 0; index < 8; index++) {\n            agent.place(DOWN)\n            agent.move(FORWARD, 1)\n        }\n        agent.move(RIGHT, 1)\n        agent.move(BACK, 8)\n    }\n    agent.move(LEFT, 4)\n    agent.move(UP, 1)\n}\nagent.setSlot(2)\nfor (let index = 0; index < 5; index++) {\n    for (let index = 0; index < 4; index++) {\n        for (let index = 0; index < 8; index++) {\n            agent.place(DOWN)\n            agent.move(FORWARD, 1)\n        }\n        agent.move(RIGHT, 1)\n        agent.move(BACK, 8)\n    }\n    agent.move(LEFT, 4)\n    agent.move(UP, 1)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "横から見た形",
        "caption": "黒2段・緑5段・高さ7段",
        "rows": [
          "GGGG",
          "GGGG",
          "GGGG",
          "GGGG",
          "GGGG",
          "KKKK",
          "KKKK"
        ]
      }
    },
    {
      "title": "足を2本：同じ形をもう1本作ろう",
      "problem": "**ミッション：同じ足を2本ならべよう！**\n\nSTEP4の足1本分をそのまま使おう。右側の足と左側の足の間は4ブロック。\n\n- 足1本を作り終えたら、右に8動く。\n- 下に7動く。\n- 足を作る命令と、右8・下7の動きをまとめて2回くりかえす。\n\n**考えてみよう！** 右8・下7のブロックは、足1本分のどこに入れたら2本とも作れるかな？",
      "video": "",
      "image": "",
      "hint": "足1本は横4・高さ7。となりの足を始めるには、右8、下7の移動が必要だよ。",
      "hint2": "足1本分のかたまりを全部2回のくりかえしの中に入れて、右8・下7を一番最後に入れよう。",
      "checks": "1本分の命令をまとめてくりかえした\n次の足への移動を考えた\n間をあけて2本の足がならんだ",
      "answer": "いちばん外側の2回に、黒2段・緑5段と右8・下7を入れるよ。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 9〜38行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "for (let index = 0; index < 2; index++) {\n    agent.setSlot(1)\n    for (let index = 0; index < 2; index++) {\n        for (let index = 0; index < 4; index++) {\n            for (let index = 0; index < 8; index++) {\n                agent.place(DOWN)\n                agent.move(FORWARD, 1)\n            }\n            agent.move(RIGHT, 1)\n            agent.move(BACK, 8)\n        }\n        agent.move(LEFT, 4)\n        agent.move(UP, 1)\n    }\n    agent.setSlot(2)\n    for (let index = 0; index < 5; index++) {\n        for (let index = 0; index < 4; index++) {\n            for (let index = 0; index < 8; index++) {\n                agent.place(DOWN)\n                agent.move(FORWARD, 1)\n            }\n            agent.move(RIGHT, 1)\n            agent.move(BACK, 8)\n        }\n        agent.move(LEFT, 4)\n        agent.move(UP, 1)\n    }\n    agent.move(RIGHT, 8)\n    agent.move(DOWN, 7)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "横から見た形",
        "caption": "足の横幅は4、足の間は4",
        "rows": [
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "KKKK    KKKK",
          "KKKK    KKKK"
        ]
      }
    },
    {
      "title": "胴体（どうたい）：からだを作ろう",
      "problem": "**ミッション：足の上に緑の胴体（どうたい）を作ろう！**\n\nSTEP5の足2本を作る、いちばん外側のくりかえしの**後ろ**に命令を足そう。\n\n- 上に7、左に12動いて、胴体を作る位置へ。\n- スロットは最後に選んだ緑（2）のまま。\n- 下に置く→前1を8回。1列ごとに右1・後ろ8動いて、4列にする。\n- 1段できたら左4、上1動く。\n- この1段を12段つみ上げる。\n\n**考えてみよう！** どのくりかえしを変えると胴体が高くなるかな？",
      "video": "",
      "image": "",
      "hint": "「1列（奥8）」「1段（横4）」「高さ（12段）」の3つを考えよう。",
      "hint2": "12回のくりかえしの中に4回、その中に8回を入れる。左4・上1は1段の最後だよ。",
      "checks": "足の命令を活用して胴体のくりかえしを考えた\n胴体を作る位置へ移動した\n緑の胴体が12段できた",
      "answer": "元のプログラムどおり、上7・左12の後で、横4・奥8の段を12回くりかえすよ。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 39〜52行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.move(UP, 7)\nagent.move(LEFT, 12)\nfor (let index = 0; index < 12; index++) {\n    for (let index = 0; index < 4; index++) {\n        for (let index = 0; index < 8; index++) {\n            agent.place(DOWN)\n            agent.move(FORWARD, 1)\n        }\n        agent.move(RIGHT, 1)\n        agent.move(BACK, 8)\n    }\n    agent.move(LEFT, 4)\n    agent.move(UP, 1)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "横から見た形",
        "caption": "足の上に、横4・高さ12の胴体",
        "rows": [
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "KKKK    KKKK",
          "KKKK    KKKK"
        ]
      }
    },
    {
      "title": "頭（あたま）：大きな四角を作ろう",
      "problem": "**ミッション：胴体の上に大きな頭を作ろう！**\n\nSTEP6の胴体を作る命令の後ろに足そう。頭は横6・奥8・高さ8段。\n\n- 左に1動く。\n- 下に置く→前1を8回。1列ごとに右1・後ろ8動いて、6列にする。\n- 1段できたら左6、上1動く。\n- この1段を8段つみ上げる。羊毛は緑のままだよ。\n\n**考えてみよう！** 胴体と頭の大きさが違うから、横の列の数と、最後に戻る距離はどう変わるかな？",
      "video": "",
      "image": "",
      "hint": "胴体より横が2個大きいので、はじめに左へ1動くよ。",
      "hint2": "高さ8・横6・奥8。1段を作り終えたら左にも6戻るようにしよう。",
      "checks": "頭と胴体のサイズの違いを考えた\n横・奥・高さのくりかえしを組み立てた\n胴体の上に頭ができた",
      "answer": "元のプログラムどおり、左1移動し、横6・奥8の段を8回くりかえすよ。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 53〜65行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.move(LEFT, 1)\nfor (let index = 0; index < 8; index++) {\n    for (let index = 0; index < 6; index++) {\n        for (let index = 0; index < 8; index++) {\n            agent.place(DOWN)\n            agent.move(FORWARD, 1)\n        }\n        agent.move(RIGHT, 1)\n        agent.move(BACK, 8)\n    }\n    agent.move(LEFT, 6)\n    agent.move(UP, 1)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "横から見た形",
        "caption": "頭の横幅6・高さ8",
        "rows": [
          "   GGGGGG   ",
          "   GGGGGG   ",
          "   GGGGGG   ",
          "   GGGGGG   ",
          "   GGGGGG   ",
          "   GGGGGG   ",
          "   GGGGGG   ",
          "   GGGGGG   ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "    GGGG    ",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "GGGG    GGGG",
          "KKKK    KKKK",
          "KKKK    KKKK"
        ]
      }
    },
    {
      "title": "目：黒い羊毛でふたつの目",
      "problem": "**ミッション：頭の面に、2×2の黒い目を2つ作ろう！**\n\nSTEP7の頭を作る命令の後ろに足すよ。\n\n**顔を作る場所へ移動する命令：**\n右を向く → 後ろ1 → 左6 → 下4 → スロット1（黒）をえらぶ。\n\n**目を作る動き：**\n- 前のブロックをこわす → 前に置く → 右に1動く。これを2回くりかえす。\n- 1行できたら、下に1・左に2動く。\n- 2行作ると1つの目になるよ。\n- 1つの目ができたら、右に4・上に2動く。\n- 同じ目を2つ作る。\n\n**考えてみよう！** 1行・1つの目・2つの目のくりかえしをどう重ねる？",
      "video": "",
      "image": "",
      "hint": "今回は「下に置く」ではなく「前をこわす」「前に置く」だよ。前の面を黒に取りかえよう。",
      "hint2": "いちばん内側は横2個、その外側は縦2行、その外側は目2つ。行の終わりと目の終わりの移動を分けよう。",
      "checks": "顔の位置へ移動した\n前の羊毛を黒に取りかえる命令を考えた\n2×2の目が2つできた",
      "answer": "前をこわす→前に置く→右1を横2回。その外に縦2回、さらに目2回のくりかえし。移動の場所も元ファイルと同じだよ。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 66〜83行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.turn(RIGHT_TURN)\nagent.move(BACK, 1)\nagent.move(LEFT, 6)\nagent.move(DOWN, 4)\nagent.setSlot(1)\nfor (let index = 0; index < 2; index++) {\n    for (let index = 0; index < 2; index++) {\n        for (let index = 0; index < 2; index++) {\n            agent.destroy(FORWARD)\n            agent.place(FORWARD)\n            agent.move(RIGHT, 1)\n        }\n        agent.move(DOWN, 1)\n        agent.move(LEFT, 2)\n    }\n    agent.move(RIGHT, 4)\n    agent.move(UP, 2)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "顔の面",
        "caption": "黒い2×2の目が2つ",
        "rows": [
          "GGGGGGGG",
          "GGGGGGGG",
          "GKKGGKKG",
          "GKKGGKKG",
          "GGGGGGGG",
          "GGGGGGGG",
          "GGGGGGGG",
          "GGGGGGGG"
        ]
      }
    },
    {
      "title": "口：黒いもようを作って完成！",
      "problem": "**さいごのミッション：図のような黒い口を作ろう！**\n\nSTEP8の目を作る命令の後ろに足そう。\n\nまず左に4、下に3動く。口は縦3個の列を4列作るよ。\n\n- 1列目：「前をこわす→前に置く→下1」を3回。\n- 左に1、上に4動いて、2列目も同じ動きを3回。\n- 左に1、上に3動いて、3列目も同じ動きを3回。\n- 左に1、上に2動いて、4列目も同じ動きを3回。\n\n**考えてみよう！** 4列とも同じ部分と、列ごとに変わる部分はどこかな？",
      "video": "",
      "image": "",
      "hint": "口の4列は、全部「前をこわす→前に置く→下1」を3回くりかえすよ。列を移動する高さだけが違うね。",
      "hint2": "1列目ができた後の左1・上4、次の左1・上3、最後の左1・上2を忘れないようにしよう。",
      "checks": "口の4列を作るくりかえしを考えた\n顔の形が目標の図になった\n足・胴体・頭・目・口がぜんぶできた",
      "answer": "4列すべて3回のくりかえし。列の間の移動が違うのがポイントだよ。完成したら先生に見せてね。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 84〜111行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.move(LEFT, 4)\nagent.move(DOWN, 3)\nfor (let index = 0; index < 3; index++) {\n    agent.destroy(FORWARD)\n    agent.place(FORWARD)\n    agent.move(DOWN, 1)\n}\nagent.move(LEFT, 1)\nagent.move(UP, 4)\nfor (let index = 0; index < 3; index++) {\n    agent.destroy(FORWARD)\n    agent.place(FORWARD)\n    agent.move(DOWN, 1)\n}\nagent.move(LEFT, 1)\nagent.move(UP, 3)\nfor (let index = 0; index < 3; index++) {\n    agent.destroy(FORWARD)\n    agent.place(FORWARD)\n    agent.move(DOWN, 1)\n}\nagent.move(LEFT, 1)\nagent.move(UP, 2)\nfor (let index = 0; index < 3; index++) {\n    agent.destroy(FORWARD)\n    agent.place(FORWARD)\n    agent.move(DOWN, 1)\n}",
      "challengeVersion": 6,
      "goalDiagram": {
        "label": "顔の面",
        "caption": "目と、4列でできた口",
        "rows": [
          "GGGGGGGG",
          "GGGGGGGG",
          "GKKGGKKG",
          "GKKGGKKG",
          "GGGKKGGG",
          "GGKKKKGG",
          "GGKKKKGG",
          "GGKGGKGG"
        ]
      }
    }
  ]
};

newCreeperLesson.steps.forEach((s,i)=>{s.originalBlockKey=String(i+1);delete s.solutionBlockCode;});
const creeperRevision='christmas-creeper-mission-2026-v6';
if(!installedLessons.includes(creeperRevision)&&storageReadOK){
 const existing=courses.find(c=>c.id===newCreeperLesson.id);
 const installedBefore=installedLessons.includes(newCreeperLesson.id);
 if(existing&&installedLessons.includes('christmas-creeper-mission-2026-v5')){
   existing.steps.forEach((s,i)=>{if(i<9&&s.challengeVersion===5){s.originalBlockKey=String(i+1);s.challengeVersion=6;delete s.solutionBlockCode;}});
 }else if(existing){
   const oldSteps=existing.steps||[];
   const oldRevision4=installedLessons.includes('christmas-creeper-mission-2026-v4');
   const oldRevision3=installedLessons.includes('christmas-creeper-mission-2026-v3');
   const oldRevision2=installedLessons.includes('christmas-creeper-mission-2026-v2');
   // Preserve teacher media in its matching mission; archive the older content.
   const matches=oldRevision4?[0,1,2,3,4,5,6,7,8]:oldRevision3?[0,-1,-1,-1,1,2,3,-1,4]:oldRevision2?[0,1,2,3,4,5,6,7,8]:[0,1,2,3,4,-1,-1,-1,-1];
   const revisedSteps=newCreeperLesson.steps.map((s,i)=>{
     const old=oldSteps[matches[i]];
     return old?{...s,video:old.video||'',image:old.image||'',answerImage:old.answerImage||''}:s;
   });
   const archivedProgress={};
   for(const [profile,v] of Object.entries(profiles))if(v&&typeof v==='object'&&typeof v[existing.id]==='number')archivedProgress[profile]=v[existing.id];
   const history=Array.isArray(existing.lessonRevisionHistory)?existing.lessonRevisionHistory:[];
   history.push({revision:oldRevision4?'v4':oldRevision3?'v3':oldRevision2?'v2':'v1',steps:oldSteps,progress:archivedProgress});
   Object.assign(existing,{lessonRevisionHistory:history,previousLessonSteps:oldSteps,description:newCreeperLesson.description,steps:revisedSteps});
   // The old 30-minute fill-in project is not the same as building from scratch.
   // Archive its progress and start this revised challenge from mission one.
   const translate=n=>oldRevision4?Math.min(n,9):oldRevision3?0:Math.min(n,oldRevision2?9:5);
   for(const v of Object.values(profiles))if(v&&typeof v==='object'&&typeof v[existing.id]==='number')v[existing.id]=translate(v[existing.id]);
   if(progress!==profiles[device]&&typeof progress[existing.id]==='number')progress[existing.id]=translate(progress[existing.id]);
 }else if(!installedBefore){
   const titleKey=t=>String(t??'').normalize('NFKC').replace(/[!！\s]/g,'');
   if(!courses.some(c=>titleKey(c.title)===titleKey(newCreeperLesson.title)))courses.push(newCreeperLesson);
 }
 installedLessons.push(creeperRevision);
 if(!installedBefore)installedLessons.push(newCreeperLesson.id);
 if(!installedLessons.includes('christmas-creeper-mission-2026-v2'))installedLessons.push('christmas-creeper-mission-2026-v2');
 if(!installedLessons.includes('christmas-creeper-mission-2026-v3'))installedLessons.push('christmas-creeper-mission-2026-v3');
 try{save()}catch(e){console.warn('クリスマス教材の更新を保存できませんでした',e)}
}
