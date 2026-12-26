// Public lesson text only. Readings are returned as offsets, never as HTML.
const path=require('node:path');
const kuromoji=require('kuromoji');
const han=/[\p{Script=Han}々]/u, kana=/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
const hira=s=>String(s).replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
let tokenizerPromise;
function getTokenizer(){
 if(!tokenizerPromise)tokenizerPromise=new Promise((resolve,reject)=>{
  const dicPath=path.join(path.dirname(require.resolve('kuromoji/package.json')),'dict');
  kuromoji.builder({dicPath}).build((err,tokenizer)=>err?reject(err):resolve(tokenizer));
 }).catch(e=>{tokenizerPromise=null;throw e});
 return tokenizerPromise;
}
// Classroom vocabulary with a fixed reading in these lessons.
const words={'氷塊':'ひょうかい','幹':'みき','羊毛':'ようもう','原木':'げんぼく','真下':'ました','真上':'まうえ','横幅':'よこはば','上':'うえ','下':'した','前':'まえ','後':'あと','右':'みぎ','左':'ひだり','横':'よこ','奥':'おく','足':'あし','頭':'あたま','目':'め','口':'くち','顔':'かお','葉':'は','星':'ほし','白':'しろ','黒':'くろ','赤':'あか','青':'あお','緑':'みどり','金':'きん','段':'だん','回':'かい','個':'こ','数':'かず','外':'そと','中':'なか','形':'かたち','先':'さき','次':'つぎ'};
const special=/[\p{Script=Han}々]+[（(][ぁ-ゖー]+[）)]|氷塊|原木|羊毛|横幅|真下|真上|金(?=ブロック)/gu;
function splitReading(surface,reading,offset){
 if(!han.test(surface)||!reading||reading==='*'||!kana.test(reading))return [];
 const form=hira(surface),read=hira(reading);
 if(!han.test(form))return [];
 const parts=surface.match(/[\p{Script=Han}々]+|[^\p{Script=Han}々]+/gu)||[];
 if(parts.length===1)return [{start:offset,end:offset+surface.length,reading:read}];
 if(parts.some(p=>!han.test(p)&&!kana.test(p)))return [{start:offset,end:offset+surface.length,reading:read}];
 const match=new RegExp('^'+parts.map(p=>han.test(p)?'(.+?)':hira(p)).join('')+'$','u').exec(read);
 if(!match)return [{start:offset,end:offset+surface.length,reading:read}];
 let pos=offset,k=1;const result=[];
 for(const p of parts){if(han.test(p))result.push({start:pos,end:pos+p.length,reading:match[k++]});pos+=p.length;}
 return result;
}
function readingsFor(text,tokenizer){
 const out=[];
 function analyze(value,offset){
  if(!value)return;
  let cursor=0;
  for(const t of tokenizer.tokenize(value)){
   const surface=t.surface_form;const at=value.indexOf(surface,cursor);if(at<0)continue;cursor=at+surface.length;
   if(!han.test(surface))continue;
   const reading=Object.prototype.hasOwnProperty.call(words,surface)?words[surface]:t.reading;
   out.push(...splitReading(surface,reading,offset+at));
  }
 }
 let cursor=0;
 for(const match of text.matchAll(special)){
  const at=match.index,s=match[0];analyze(text.slice(cursor,at),cursor);
  const explicit=/^([\p{Script=Han}々]+)[（(]([ぁ-ゖー]+)[）)]$/u.exec(s);
  if(explicit)out.push({start:at,end:at+explicit[1].length,reading:explicit[2],until:at+s.length});
  else out.push({start:at,end:at+s.length,reading:words[s]});
  cursor=at+s.length;
 }
 analyze(text.slice(cursor),cursor);
 return out;
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).end();
 let body=req.body;try{if(typeof body==='string')body=JSON.parse(body)}catch{return res.status(400).end()}
 const texts=body?.texts;
 if(!Array.isArray(texts)||texts.length>160||texts.some(s=>typeof s!=='string'||s.length>3500)||texts.reduce((n,s)=>n+s.length,0)>28000)return res.status(400).json({error:'invalid texts'});
 try{const tokenizer=await getTokenizer();return res.status(200).json({readings:texts.map(s=>readingsFor(s,tokenizer))});}
 catch(e){console.error('Furigana dictionary unavailable',e?.message);return res.status(503).json({error:'readings unavailable'});}
};
