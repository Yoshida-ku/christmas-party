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
      "problem": "## エージェントと材料のじゅんびをしよう！\n\n:::setup\n新しいプロジェクトを作る | チャットコマンド | run\n:::\n\n1. エージェントを自分の位置にもどす\n2. エージェントを前に5ブロック動かす\n3. 持ち物に羊毛を1個ずつ入れる\n\n:::materials\n1 | 黒の羊毛 | 1\n2 | 緑の羊毛 | 1\n3 | 白の羊毛 | 1\n4 | 赤の羊毛 | 1\n:::\n\n4. エージェントを上に1ブロック動かす\n\n:::next\nエージェントの真下からブロックを置き始めるよ。\n:::",
      "video": "",
      "image": "",
      "hint": "**持ち物に羊毛を入れるブロックはどこ？**\n\n「エージェント」から、アイテム・個数・スロット番号を設定するブロックをさがしてみよう。",
      "hint2": "「設定させる」という言葉が入った、次のようなブロックだよ。\n\n:::hintblocks\nblock | エージェントに □ を □ 個、スロット □ 番に設定させる\n:::\n\n3つの空らんに何を入れるかは、上の材料カードを見て考えよう。",
      "checks": "チャットコマンド run を作った\n説明にある4種類の羊毛を正しいスロットに1個ずつ入れた\n前5、上1のスタート位置を決めた",
      "answer": "元のプログラムでは材料を1個ずつ設定しています。数量もブロックの並びも変更していません。もし実行中に羊毛が足りない場合は、先生に確認してね。\n\n元のプログラムの該当部分をそのまま表示しています。run は最初に作った1つだけを使い、見本の中身を組み立てよう。\n\n出典：添付ファイルの main.ts 2〜8行。",
      "answerImage": "",
      "blockCode": "",
      "solutionBlockCode": "agent.teleportToPlayer()\nagent.move(FORWARD, 5)\nagent.setItem(BLACK_WOOL, 1, 1)\nagent.setItem(GREEN_WOOL, 1, 2)\nagent.setItem(WOOL, 1, 3)\nagent.setItem(RED_WOOL, 1, 4)\nagent.move(UP, 1)",
      "challengeVersion": 6
    },
    {
      "title": "1れつ：黒い羊毛をならべよう",
      "problem": "## 黒い羊毛を前に8個ならべよう！\n\n:::setup\nSTEP1のプログラムに命令を足す | チャットコマンド | run\n:::\n\n1. スロット1（黒）をえらぶ\n2. エージェントの下に羊毛を1個置く\n3. 前に1ブロック動く\n4. ②と③の動きを全部で8回くりかえす\n\n:::next\nこの1れつを横に4れつならべるプログラムに組みかえるよ。\n:::",
      "video": "",
      "image": "",
      "hint": "「エージェント」から、スロットをえらぶ・ブロックを置く・移動するブロックをさがそう。「ループ」には同じ動きをくりかえすブロックがあるよ。",
      "hint2": "どの命令をくりかえしの中に入れるかな？ 回数も問題を見て考えよう。\n\n:::hintblocks\nblock | スロット □ をえらぶ\nloop | □ 回くりかえす\n  block | □\n  block | □\n:::",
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
      "problem": "## 横4れつ・奥8個の四角を作ろう！\n\n:::setup\nSTEP2のプログラムを組みかえる | スロット | 1（黒）\n:::\n\n1. 「下に置く → 前に1動く」を8回くりかえす\n2. 1れつできたら、**右に1 → 後ろに8** 動く\n3. ①と②の動きを全部で4回くりかえす\n4. 4れつできたら、**左に4** 動いてスタートにもどる\n\n:::next\nこの1だんを上につみ上げて、足を作るよ。\n:::",
      "video": "",
      "image": "",
      "hint": "「ループ」のくりかえしブロックの中に、もう1つくりかえしブロックを入れられるよ。STEP2のプログラムを使ってみよう。",
      "hint2": "1れつ作る動きと、次のれつへ移動する動きは、どこに入れればいいかな？\n\n:::hintblocks\nloop | □ 回くりかえす\n  loop | □ 回くりかえす\n    block | 1個置くための動き\n  block | □\nblock | □\n:::",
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
      "problem": "## 黒2だん・緑5だんの足を作ろう！\n\n:::setup\nSTEP3の1だんを作るプログラムを使う\n:::\n\n1. スロット1（黒）をえらぶ\n2. STEP3のプログラムで1だん作る（横4れつ・奥8個）\n3. 1だん作って左に4もどったら、上に1動く\n4. ②と③の動きで黒を2だん作る\n5. スロット2（緑）に変える\n6. 同じ1だんの動き（左に4、上に1まで）を5回くりかえす\n\n:::next\n1本分のプログラムを使って、同じ足をもう1本作るよ。\n:::",
      "video": "",
      "image": "",
      "hint": "羊毛の色を変えるときは、「エージェント」のスロットをえらぶブロックを使おう。1だん分のプログラムはSTEP3から使えるよ。",
      "hint2": "1だん作る命令をひとまとめにして、高さを決めるくりかえしに入れてみよう。黒と緑、それぞれで使うよ。\n\n:::hintblocks\nblock | スロット □ をえらぶ\nloop | □ 回くりかえす\n  block | STEP3の1だん分のプログラム\n  block | □ へ □ 動く\n:::",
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
      "problem": "## 同じ足を2本ならべよう！\n\n:::setup\nSTEP4の足1本分のプログラムを使う | 足の間 | 4ブロック\n:::\n\n1. 黒2だん・緑5だんの足を1本作る\n2. **右に8** 動く\n3. **下に7** 動く\n4. ①〜③の動きを全部で2回くりかえす\n\n:::next\n足2本を作るくりかえしの後ろに、胴体の命令を足すよ。\n:::",
      "video": "",
      "image": "",
      "hint": "足1本を作る命令を全部まとめられるブロックは、「ループ」の中にあるよ。黒と緑の命令を別々にくりかえす必要はないね。",
      "hint2": "2本目の足を始めるための移動は、足1本分の命令のどこにつなげるかな？\n\n:::hintblocks\nloop | □ 回くりかえす\n  block | 足1本分のプログラム\n  block | □\n  block | □\n:::",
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
      "problem": "## 足の上に緑の胴体を作ろう！\n\n:::setup\nSTEP5のいちばん外側のくりかえしの後ろに命令を足す | スロット | 2（緑）\n:::\n\n1. **上に7 → 左に12** 動く\n2. 「下に置く → 前に1動く」を8回くりかえす\n3. 1れつできたら、右に1 → 後ろに8動く\n4. ②と③の動きを全部で4回くりかえす\n5. 1だんできたら、左に4 → 上に1動く\n6. ②〜⑤の動きで全部で12だん作る\n\n:::next\n胴体の上に、横幅を広くした頭を作るよ。\n:::",
      "video": "",
      "image": "",
      "hint": "STEP3で作った1だん分のプログラムを使おう。1れつ・1だん・高さのどれを何回くりかえすか、分けて考えてみよう。",
      "hint2": "くりかえしを3つ重ねる形を作ってみよう。どの空らんに何を入れるかは問題から見つけよう。\n\n:::hintblocks\nloop | □ 回くりかえす（高さ）\n  loop | □ 回くりかえす（横）\n    loop | □ 回くりかえす（奥）\n      block | 1個置くための動き\n    block | □\n  block | □\n:::",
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
      "problem": "## 胴体の上に大きな頭を作ろう！\n\n:::setup\nSTEP6のプログラムの後ろに命令を足す | スロット | 2（緑）\n:::\n\n1. **左に1** 動く\n2. 「下に置く → 前に1動く」を8回くりかえす\n3. 1れつできたら、右に1 → 後ろに8動く\n4. ②と③の動きを全部で6回くりかえす\n5. 1だんできたら、**左に6** → 上に1動く\n6. ②〜⑤の動きで全部で8だん作る\n\n:::next\n頭ができたら、顔の面に黒い目を作るよ。\n:::",
      "video": "",
      "image": "",
      "hint": "STEP6の胴体のプログラムを使ってみよう。胴体と頭の大きさを見くらべて、どのくりかえしの数字を変えるか考えよう。",
      "hint2": "STEP6で作った3つのくりかえし。頭を作るには、どの数字とどの移動を変えればいいかな？\n\n:::hintblocks\nloop | □ 回くりかえす（高さ）\n  loop | □ 回くりかえす（横）\n    loop | □ 回くりかえす（奥）\n      block | 1個置くための動き\n    block | 次のれつへ移動する動き\n  block | □\n:::",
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
      "problem": "## 2×2の黒い目を2つ作ろう！\n\n:::setup\nSTEP7のプログラムの後ろに命令を足す\n:::\n\n### 顔を作る場所へ移動する\n\n1. 右を向く\n2. 後ろに1 → 左に6 → 下に4動く\n3. スロット1（黒）をえらぶ\n\n### 目を作る\n\n4. 「前をこわす → 前に置く → 右に1動く」を2回くりかえす\n5. 1行できたら、下に1 → 左に2動く\n6. ④と⑤の動きを全部で2回くりかえす\n7. 1つの目ができたら、右に4 → 上に2動く\n8. ④〜⑦の動きを全部で2回くりかえす\n\n:::next\n目の下に黒い口を作って完成させるよ。\n:::",
      "video": "",
      "image": "",
      "hint": "「エージェント」から、向きを変える・ブロックをこわす・ブロックを置く命令をさがそう。緑のブロックを取りかえるとき、何を先にすればいいかな？",
      "hint2": "目を横に作る動き、次の行に進む動き、次の目に移動する動きを、それぞれ分けて考えてみよう。\n\n:::hintblocks\nloop | □ 回くりかえす（目の数）\n  loop | □ 回くりかえす（行の数）\n    loop | □ 回くりかえす（横の数）\n      block | 黒に取りかえるための動き\n    block | □\n  block | □\n:::",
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
      "problem": "## 図のような黒い口を作ろう！\n\n:::setup\nSTEP8のプログラムの後ろに命令を足す | スロット | 1（黒）\n:::\n\n1. **左に4 → 下に3** 動く\n2. 1れつ目：「前をこわす → 前に置く → 下に1動く」を3回くりかえす\n3. 左に1 → 上に4動いて、2れつ目を同じように作る\n4. 左に1 → 上に3動いて、3れつ目を同じように作る\n5. 左に1 → 上に2動いて、4れつ目を同じように作る\n\n4れつできたら、完成した形を下の図と見くらべよう！",
      "video": "",
      "image": "",
      "hint": "1れつ分のくりかえしは、ブロックをコピーして使えるよ。4れつの口を作るとき、同じ動きと、れつごとに変える動きを分けよう。",
      "hint2": "1れつ分のくりかえしを作って、次のれつに移動する命令をつなげよう。次のれつでは移動の数字だけを変えてみよう。\n\n:::hintblocks\nloop | □ 回くりかえす\n  block | □\n  block | □\n  block | □\nblock | 左に □ 動く\nblock | 上に □ 動く\nloop | □ 回くりかえす\n  block | 1れつ分と同じ動き\n:::",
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
