import React, { useState, useEffect, useRef, useCallback } from "react";

const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "admin1234";
const SUPABASE_URL   = import.meta.env.VITE_SUPABASE_URL   || "";
const SUPABASE_KEY   = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const CONFIG_KEY     = "madori-sb-config";

const STYLES_DEF = {
  ホテルライク:     { accent:"#2a2218", light:"#f0ede8" },
  ナチュラル:       { accent:"#6b7c48", light:"#f2f5ed" },
  和モダン:         { accent:"#7c5c3a", light:"#f7f2ed" },
  インダストリアル: { accent:"#4a4040", light:"#eeeceb" },
  シンプルモダン:   { accent:"#4a4a4a", light:"#f5f5f5" },
  北欧:             { accent:"#3a6b7c", light:"#edf4f7" },
};
const STYLE_LIST      = Object.keys(STYLES_DEF);
const LAYOUT_LIST     = ["1LDK","2LDK","3LDK","4LDK","5LDK","6LDK以上"];
const FLOOR_LIST      = ["平屋","半平屋","2階建て"];
const BUILD_TYPE_LIST = ["注文住宅","規格住宅"];
const STRUCT_LIST     = ["木造軸組","木造2×4","鉄骨造","RC造"];
const DIR_LIST        = ["北","北東","東","南東","南","南西","西","北西"];
const BUDGET_LIST     = ["〜1,000万円","1,000〜1,500万円","1,500〜2,000万円","2,000〜2,500万円","2,500〜3,000万円","3,000〜3,500万円","3,500〜4,000万円","4,000〜4,500万円","4,500〜5,000万円","5,000万円〜"];
const TSUBO_LIST      = ["〜20坪","20〜25坪","25〜30坪","30〜35坪","35〜40坪","40〜45坪","45〜50坪","50坪〜"];

const ROOM_NAMES = ["LDK","洋室1","洋室2","洋室3","洋室4","洋室5","書斎","SCL","FCL","WICL","PT"];
const JYOU_LIST  = ["4.5","6","7","7.5","8","8.5","10","12","14","16","18","20","その他"];

const SOLAR_KW   = ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15"];
const BATTERY_KWH= ["4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20"];

const SPEC_OPTS = {
  kitchen:         ["タカラスタンダード","TOTO","LIXIL","クリナップ"],
  bath:            ["タカラスタンダード","TOTO"],
  washroom:        ["タカラスタンダード","TOTO","LIXIL","造作"],
  toilet:          ["TOTO","LIXIL","Panasonic"],
  floorInsulation: ["アクリア"],
  wallInsulation:  ["アクリア","アクアフォーム"],
  ceilingInsulation:["アクリア","アクアフォーム（屋根）"],
  outerWall:       ["窯業系サイディング"],
  roof:            ["ガルバリウム鋼板","スレート","瓦"],
  sash:            ["アルミ樹脂複合サッシ（ペアガラス）","樹脂サッシ（ペアガラス）","樹脂サッシ（トリプルガラス）"],
  floorMaterial:   ["コンビットリアージュ","コンビットグラード","コンビットランダム"],
  ventilation:     ["1種","3種"],
  longLife:        ["有","無"],
  insulationGrade: ["5","6","7"],
  quakeGrade:      ["1","2","3"],
  damper:          ["有","無"],
  stair:           ["チェルード（ウッドワン）"],
  handrailCap:     ["丸型手すり笠木（ウッドワン）"],
  sashColor:       ["YKK APエピソードNEO"],
  eaveGutter:      ["軒天材NBL／雨樋セキスイ"],
  entranceDoor:    ["YKK AP ヴェナートD30"],
  porchTile:       ["LIXIL グレイスランド"],
  interiorDoor:    ["ウッドワン ドレタス"],
  trim:            ["ウッドワン 造作材"],
  wallpaper:       ["トキワ"],
  washroomFloor:   ["ウッドワン コンビットリアージュ石目柄"],
};

// お客様向け仕様選択ウィザードの項目（組み込みの初期順）。
// 実際の表示順・表示/非表示・追加項目は管理画面（spec_field_config）で上書きできる。
const BUILTIN_SPEC_FIELDS = [
  {key:"damper",label:"制震ダンパー",q:"制震ダンパーを設置しますか？"},
  {key:"wallInsulation",label:"壁断熱材",q:"壁の断熱材を選んでください"},
  {key:"ceilingInsulation",label:"天井断熱材",q:"天井の断熱材を選んでください"},
  {key:"floorInsulation",label:"床断熱材",q:"床の断熱材を選んでください"},
  {key:"insulationGrade",label:"断熱等級",q:"断熱等級を選んでください"},
  {key:"ventilation",label:"換気システム",q:"換気システムを選んでください"},
  {key:"longLife",label:"長期優良住宅",q:"長期優良住宅認定を取得しますか？"},
  {key:"floorMaterial",label:"床材",q:"床材を選んでください"},
  {key:"stair",label:"階段",q:"階段を選んでください"},
  {key:"handrailCap",label:"手すり笠木",q:"手すり笠木を選んでください"},
  {key:"outerWall",label:"外壁",q:"外壁材を選んでください"},
  {key:"roof",label:"屋根",q:"屋根材を選んでください"},
  {key:"sashColor",label:"窓枠色",q:"窓枠の色を選んでください"},
  {key:"solarKw",label:"太陽光パネル",q:"太陽光パネルの容量を選んでください",opts:SOLAR_KW.map(v=>v+"kW")},
  {key:"batteryKwh",label:"蓄電池",q:"蓄電池の容量を選んでください",opts:BATTERY_KWH.map(v=>v+"kWh")},
  {key:"kitchen",label:"キッチン",q:"キッチンメーカーを選んでください"},
  {key:"bath",label:"浴室",q:"浴室（ユニットバス）を選んでください"},
  {key:"washroom",label:"洗面化粧台",q:"洗面化粧台を選んでください"},
  {key:"toilet",label:"トイレ",q:"トイレを選んでください"},
  {key:"eaveGutter",label:"軒天材・雨樋",q:"軒天材・雨樋の色を選んでください"},
  {key:"entranceDoor",label:"玄関ドア",q:"玄関ドアを選んでください"},
  {key:"porchTile",label:"ポーチタイル",q:"ポーチタイルを選んでください"},
  {key:"interiorDoor",label:"内装ドア",q:"内装ドアを選んでください"},
  {key:"trim",label:"造作材",q:"造作材（窓台・巾木・キッチン笠木等）の色を選んでください"},
  {key:"wallpaper",label:"壁紙",q:"壁紙を選んでください"},
  {key:"washroomFloor",label:"洗面脱衣室床・トイレ床",q:"洗面脱衣室・トイレの床を選んでください"},
];
// 組み込み項目＋管理画面で設定した表示順・ラベル・表示/非表示・追加項目をマージする
function mergedFieldDefs(fieldConfigs){
  const byKey={};
  BUILTIN_SPEC_FIELDS.forEach((f,i)=>{byKey[f.key]={...f,sort_order:i*10,enabled:true,is_custom:false,isMenu:false};});
  (fieldConfigs||[]).forEach(c=>{
    if(byKey[c.field_key]){
      byKey[c.field_key]={...byKey[c.field_key],label:c.label||byKey[c.field_key].label,q:c.question||byKey[c.field_key].q,sort_order:c.sort_order,enabled:c.enabled!==false,_configId:c.id,isMenu:!!c.is_menu};
    }else{
      byKey[c.field_key]={key:c.field_key,label:c.label||c.field_key,q:c.question||`${c.label||c.field_key}を選んでください`,sort_order:c.sort_order,enabled:c.enabled!==false,is_custom:true,_configId:c.id,isMenu:!!c.is_menu};
    }
  });
  return Object.values(byKey).sort((a,b)=>a.sort_order-b.sort_order||a.key.localeCompare(b.key));
}
function visibleFieldDefs(fieldConfigs){return mergedFieldDefs(fieldConfigs).filter(f=>f.enabled!==false);}
// お客様向け仕様選択の大分類（左カテゴリ欄の見出し）。ここに無い項目は「その他」
const SPEC_GROUPS=[
  {key:"exterior",label:"外観",icon:"🏠",fields:["roof","outerWall","outerWall2","eaveGutter","fasciaBoard","porchTile","entranceDoor","sashColor"]},
  {key:"interior",label:"内装",icon:"🛋️",fields:["sashColorInterior","floorMaterial","washroomFloor","stair","interiorDoor","handrailCap","trim","baseboard","kitchenCap","wallpaper","genkanstrage","closetShelving"]},
  {key:"water",label:"水回り",icon:"🚰",fields:["kitchen","bath","washroom","toilet"]},
  {key:"performance",label:"断熱・性能",icon:"🛡️",fields:["ceilingInsulation","wallInsulation","floorInsulation","insulationGrade","ventilation","longLife","damper"]},
  {key:"equipment",label:"設備",icon:"⚡",fields:["solarKw","batteryKwh","ecocute","intercom"]},
];
function specGroupOf(fieldKey){return SPEC_GROUPS.find(g=>g.fields.includes(fieldKey))||{key:"other",label:"その他",icon:"📦",fields:[]};}
// お客様ウィザードには出さないが、事例編集フォーム上は存在する項目（サッシ材質・耐震等級）
const NON_WIZARD_SPEC_FIELDS=[{key:"sash",label:"サッシ"},{key:"quakeGrade",label:"耐震等級"}];
// 仕様価格設定・サブオプション管理など「管理画面」側で扱う全項目（表示/非表示に関わらず全部・並び順は維持）
function adminFieldDefs(fieldConfigs){
  const main=mergedFieldDefs(fieldConfigs);
  const extra=NON_WIZARD_SPEC_FIELDS.filter(e=>!main.some(m=>m.key===e.key)).map((e,i)=>({...e,sort_order:100000+i,enabled:true,is_custom:false}));
  return[...main,...extra];
}
// 仕様オプション（L1）の実効的な並び順・表示/非表示を反映した選択肢一覧（非表示は除外）
function effectiveOpts(field,specPrices){
  return allOptsWithMeta(field,specPrices).filter(o=>!o.hidden).map(o=>o.value);
}
// 管理画面用：非表示のものも含めたメタ情報つき選択肢一覧（baseOverrideで太陽光kW等SPEC_OPTS以外の初期値も扱える）
function allOptsWithMeta(field,specPrices,baseOverride){
  const base=baseOverride||SPEC_OPTS[field]||[];
  const rows=(specPrices||[]).filter(p=>p.spec_field===field);
  const rowByVal={};rows.forEach(r=>{rowByVal[r.spec_value]=r;});
  const values=[...new Set([...base,...rows.map(r=>r.spec_value)])];
  return values.map(v=>{
    const row=rowByVal[v];
    const baseIdx=base.indexOf(v);
    const sort=row&&row.sort_order!=null?row.sort_order:(baseIdx>=0?baseIdx*10:100000);
    return{value:v,row,isDbOnly:baseIdx<0,hidden:!!(row&&row.hidden),sort};
  }).sort((a,b)=>a.sort-b.sort||a.value.localeCompare(b.value));
}

// 事例編集フォーム「🔧設備仕様」のセクション見出し（組み込みの初期順）。
// 表示順・表示/非表示は管理画面（spec_section_config）で上書きできる。太陽光/蓄電池/制震と追加カテゴリは特殊セクション。
const BUILTIN_SECTIONS=[
  {key:"kitchenWater",title:"キッチン・水回り",cols:"1fr 1fr",fields:[["kitchen","キッチン"],["bath","浴室"],["washroom","洗面化粧台"],["toilet","トイレ"]]},
  {key:"insulation",title:"断熱仕様",cols:"1fr 1fr 1fr",fields:[["floorInsulation","床断熱"],["wallInsulation","壁断熱"],["ceilingInsulation","天井断熱材"]]},
  {key:"extInt",title:"内外装仕様",cols:"1fr 1fr",fields:[["outerWall","外壁"],["roof","屋根"],["sash","サッシ"],["floorMaterial","床"]]},
  {key:"stairHardware",title:"階段・造作金物・窓枠色",cols:"1fr 1fr 1fr",fields:[["stair","階段"],["handrailCap","手すり笠木"],["sashColor","窓枠色"]],note:"※ カフェ/北欧/マリン/モダン/ジャパンディ/ヴィンテージの色バリエーションは、サブオプション管理からお客様の仕様選択ウィザードで選べます"},
  {key:"extDetail",title:"外観ディテール（軒天・玄関ドア・ポーチタイル）",cols:"1fr 1fr 1fr",fields:[["eaveGutter","軒天材・雨樋"],["entranceDoor","玄関ドア"],["porchTile","ポーチタイル"]]},
  {key:"intDetail",title:"内観ディテール（内装ドア・造作材・壁紙・洗面床）",cols:"1fr 1fr",fields:[["interiorDoor","内装ドア"],["trim","造作材"],["wallpaper","壁紙"],["washroomFloor","洗面脱衣室床・トイレ床"]],note:"※ こちらもカフェ/北欧/マリン/モダン/ジャパンディ/ヴィンテージの色バリエーションをサブオプション管理から設定できます"},
  {key:"performance",title:"性能・仕様",cols:"1fr 1fr",fields:[["ventilation","換気システム"],["longLife","長期優良住宅"],["insulationGrade","断熱等級"],["quakeGrade","耐震等級"]]},
  {key:"customFields",title:"追加カテゴリ（管理画面で追加した項目）",dynamic:true},
  {key:"solarBattery",title:"太陽光・蓄電池・制震",special:true},
];
function mergedSectionDefs(sectionConfigs){
  const byKey={};
  BUILTIN_SECTIONS.forEach((s,i)=>{byKey[s.key]={...s,sort_order:i*10,enabled:true};});
  (sectionConfigs||[]).forEach(c=>{
    if(byKey[c.section_key])byKey[c.section_key]={...byKey[c.section_key],sort_order:c.sort_order,enabled:c.enabled!==false,_configId:c.id};
  });
  return Object.values(byKey).sort((a,b)=>a.sort_order-b.sort_order);
}

const FEAT_CATEGORIES = [
  { label:"① 家事・生活動線", items:["回遊動線","家事ラク動線","洗濯完結動線","玄関直通洗面"] },
  { label:"② 収納",           items:["パントリー","ファミリークローゼット","ウォークインクローゼット","シューズクローゼット","階段下収納","大容量収納","収納率高め"] },
  { label:"③ 空間提案",       items:["吹抜け","畳コーナー","書斎","スタディコーナー","ランドリールーム","中庭","ガレージ","スキップフロア","勾配天井"] },
  { label:"④ 暮らし方",       items:["子育て向き","共働き向き","二世帯向き","老後安心","ペット対応","在宅ワーク","家事時短","収納重視","家族団らん"] },
  { label:"⑤ デザイン・仕様", items:["アイランドキッチン","ペニンシュラキッチン","大開口","造作洗面台"] },
];

const EMPTY_SPECS = {
  kitchen:"", bath:"", washroom:"", toilet:"",
  floorInsulation:"", wallInsulation:"", ceilingInsulation:"",
  outerWall:"", roof:"", sash:"", floorMaterial:"",
  ventilation:"", longLife:"", insulationGrade:"", quakeGrade:"",
  solarKw:"", batteryKwh:"", damper:"", stair:"", handrailCap:"", sashColor:"",
  eaveGutter:"", entranceDoor:"", porchTile:"", interiorDoor:"", trim:"", wallpaper:"", washroomFloor:"",
};
const DEFAULT_SPECS = {
  kitchen:"タカラスタンダード", bath:"タカラスタンダード", washroom:"タカラスタンダード", toilet:"TOTO",
  floorInsulation:"アクリア", wallInsulation:"アクリア", ceilingInsulation:"アクリア",
  outerWall:"窯業系サイディング", roof:"ガルバリウム鋼板", sash:"アルミ樹脂複合サッシ（ペアガラス）", floorMaterial:"コンビットリアージュ",
  ventilation:"3種", longLife:"", insulationGrade:"5", quakeGrade:"3",
  solarKw:"", batteryKwh:"", damper:"",
  stair:"チェルード（ウッドワン）", handrailCap:"丸型手すり笠木（ウッドワン）", sashColor:"YKK APエピソードNEO",
  eaveGutter:"軒天材NBL／雨樋セキスイ", entranceDoor:"YKK AP ヴェナートD30", porchTile:"LIXIL グレイスランド",
  interiorDoor:"ウッドワン ドレタス", trim:"ウッドワン 造作材", wallpaper:"トキワ", washroomFloor:"ウッドワン コンビットリアージュ石目柄",
};
const EMPTY_CASE = {
  buildType:"注文住宅", style:"ナチュラル", layout:"3LDK", floors:"2階建て",
  title:"", subtitle:"", area:{ land:"", floor1:"", floor2:"", total:"" }, tsubo:"", productName:"",
  budget:"3,000〜3,500万円", direction:"南", location:"", year:new Date().getFullYear(),
  structure:"木造軸組", concept:"", highlights:["","","",""],
  rooms:[{ name:"LDK", floor:1, jyou:"" }],
  features:[], specs:{...EMPTY_SPECS}, image:"", images:[], floorImages:[], youtube:"",
};

// ── 不動産（売土地）関連 ─────────────────────────────────────
const PROP_STATUS_LIST=["新規","検討中","現地確認済","交渉中","買付提出","契約済","見送り"];
const PROP_STATUS_COLOR={"新規":"#3a7abd","検討中":"#c9a96e","現地確認済":"#5a8a5a","交渉中":"#8a5aa0","買付提出":"#d07a3a","契約済":"#2e7d5b","見送り":"#999999"};
const EMPTY_PROPERTY={
  title:"", address:"", price:"", landAreaM2:"", landTsubo:"",
  youto:"", kenpei:"", yoseki:"", road:"", genkyo:"", infra:"", station:"",
  source:"", sourceUrl:"", status:"新規", memo:"", images:[],
};
const PREF_LIST=[["01","北海道"],["02","青森県"],["03","岩手県"],["04","宮城県"],["05","秋田県"],["06","山形県"],["07","福島県"],["08","茨城県"],["09","栃木県"],["10","群馬県"],["11","埼玉県"],["12","千葉県"],["13","東京都"],["14","神奈川県"],["15","新潟県"],["16","富山県"],["17","石川県"],["18","福井県"],["19","山梨県"],["20","長野県"],["21","岐阜県"],["22","静岡県"],["23","愛知県"],["24","三重県"],["25","滋賀県"],["26","京都府"],["27","大阪府"],["28","兵庫県"],["29","奈良県"],["30","和歌山県"],["31","鳥取県"],["32","島根県"],["33","岡山県"],["34","広島県"],["35","山口県"],["36","徳島県"],["37","香川県"],["38","愛媛県"],["39","高知県"],["40","福岡県"],["41","佐賀県"],["42","長崎県"],["43","熊本県"],["44","大分県"],["45","宮崎県"],["46","鹿児島県"],["47","沖縄県"]];

function parseBudget(str) {
  if (!str) return [0,99999];
  const nums=(str.match(/[\d,]+/g)||[]).map(n=>parseInt(n.replace(/,/g,""),10));
  if(str.startsWith("〜")) return [0,nums[0]||99999];
  if(str.endsWith("〜"))   return [nums[0]||0,99999];
  return [nums[0]||0,nums[1]||nums[0]||99999];
}
function matchBudget(b,f){if(!f||!b)return true;const[a,c]=parseBudget(b),[d,e]=parseBudget(f);return a<=e&&c>=d;}

// アップロード画像が大きすぎて表示枠からはみ出さないよう、長辺を上限内に自動縮小する（アスペクト比は維持）
function resizeImageFile(file,maxDim=1600,quality=0.85){
  return new Promise(resolve=>{
    if(!file||!file.type||!file.type.startsWith("image/")||file.type==="image/svg+xml"){resolve(file);return;}
    const url=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>{
      URL.revokeObjectURL(url);
      const{width,height}=img;
      if(width<=maxDim&&height<=maxDim){resolve(file);return;}
      const scale=Math.min(maxDim/width,maxDim/height);
      const w=Math.max(1,Math.round(width*scale));
      const h=Math.max(1,Math.round(height*scale));
      const canvas=document.createElement("canvas");
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext("2d");
      ctx.drawImage(img,0,0,w,h);
      const outType=file.type==="image/png"||file.type==="image/webp"?file.type:"image/jpeg";
      canvas.toBlob(blob=>{
        if(!blob){resolve(file);return;}
        const extMap={"image/png":"png","image/webp":"webp","image/jpeg":"jpg"};
        const newName=file.name.replace(/\.[^.]+$/,"")+"."+extMap[outType];
        resolve(new File([blob],newName,{type:outType}));
      },outType,quality);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);resolve(file);};
    img.src=url;
  });
}
function sbHeaders(key,extra={}){return{"apikey":key,"Authorization":`Bearer ${key}`,"Content-Type":"application/json","Prefer":"return=representation",...extra};}
async function sbGetCases(url,key){const r=await fetch(`${url}/rest/v1/cases?select=*&order=id.asc`,{headers:sbHeaders(key)});if(!r.ok)throw new Error(`取得失敗: ${r.status}`);return(await r.json()).map(r=>({...r.data,_sbId:r.id}));}
async function sbInsertCase(url,key,d){const{_sbId,...data}=d;const r=await fetch(`${url}/rest/v1/cases`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify({data})});if(!r.ok)throw new Error(`追加失敗: ${r.status}`);const rows=await r.json();return{...rows[0].data,_sbId:rows[0].id};}
async function sbUpdateCase(url,key,id,d){const{_sbId,...data}=d;const r=await fetch(`${url}/rest/v1/cases?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify({data})});if(!r.ok)throw new Error(`更新失敗: ${r.status}`);const rows=await r.json();return{...rows[0].data,_sbId:rows[0].id};}
async function sbDeleteCase(url,key,id){const r=await fetch(`${url}/rest/v1/cases?id=eq.${id}`,{method:"DELETE",headers:sbHeaders(key,{"Prefer":"return=minimal"})});if(!r.ok)throw new Error(`削除失敗: ${r.status}`);}
async function sbUploadImage(url,key,file){file=await resizeImageFile(file);const ext=file.name.split(".").pop();const fn=`${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;const r=await fetch(`${url}/storage/v1/object/case-images/${fn}`,{method:"POST",headers:{"apikey":key,"Authorization":`Bearer ${key}`,"Content-Type":file.type,"x-upsert":"true"},body:file});if(!r.ok)throw new Error(`画像アップ失敗: ${r.status}`);return`${url}/storage/v1/object/public/case-images/${fn}`;}
async function sbTestConnection(url,key){let r;try{r=await fetch(`${url}/rest/v1/cases?select=id&limit=1`,{headers:sbHeaders(key)});}catch(e){throw new Error(`ネットワークエラー: ${e.message}`);}if(r.status===401)throw new Error("認証エラー");if(!r.ok)throw new Error(`エラー ${r.status}`);return true;}

// ── 金額管理 DB関数 ──────────────────────────────────────────
async function sbGetPriceItems(url,key,caseId){
  // caseIdあり→その事例専用、なし→全件取得
  const filter = caseId ? `&case_id=eq.${caseId}` : '';
  const r=await fetch(`${url}/rest/v1/price_items?select=*&order=sort_order.asc,id.asc${filter}`,{headers:sbHeaders(key)});
  if(!r.ok)return[];
  try{return await r.json();}catch{return[];}
}
async function sbUpsertPriceItem(url,key,item){
  const{id,...data}=item;
  if(id){
    const r=await fetch(`${url}/rest/v1/price_items?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify(data)});
    if(!r.ok){const t=await r.text();throw new Error(`更新失敗 ${r.status}: ${t}`);}
    return(await r.json())[0];
  }else{
    const r=await fetch(`${url}/rest/v1/price_items`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify(data)});
    if(!r.ok){const t=await r.text();throw new Error(`追加失敗 ${r.status}: ${t}`);}
    const rows=await r.json();
    return rows[0];
  }
}
async function sbDeletePriceItem(url,key,id){const r=await fetch(`${url}/rest/v1/price_items?id=eq.${id}`,{method:"DELETE",headers:sbHeaders(key,{"Prefer":"return=minimal"})});if(!r.ok)throw new Error("削除失敗");}

// ── 仕様価格 DB関数 ───────────────────────────────────────────
async function sbGetSpecPrices(url,key){const r=await fetch(`${url}/rest/v1/spec_prices?select=*&order=spec_field.asc,id.asc`,{headers:sbHeaders(key)});if(!r.ok)return[];try{return await r.json();}catch{return[];}}
async function sbUpsertSpecPrice(url,key,item){const{id,...data}=item;if(id){const r=await fetch(`${url}/rest/v1/spec_prices?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("更新失敗");return(await r.json())[0];}else{const r=await fetch(`${url}/rest/v1/spec_prices`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("追加失敗");return(await r.json())[0];}}
async function sbDeleteSpecPrice(url,key,id){await fetch(`${url}/rest/v1/spec_prices?id=eq.${id}`,{method:"DELETE",headers:sbHeaders(key,{"Prefer":"return=minimal"})});}
async function sbGetSubOptions(url,key){const r=await fetch(`${url}/rest/v1/spec_sub_options?select=*&order=spec_field.asc,sort_order.asc,id.asc`,{headers:sbHeaders(key)});if(!r.ok)return[];try{return await r.json();}catch{return[];}}
async function sbUpsertSubOption(url,key,item){const{id,...data}=item;if(id){const r=await fetch(`${url}/rest/v1/spec_sub_options?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("更新失敗");return(await r.json())[0];}else{const r=await fetch(`${url}/rest/v1/spec_sub_options`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("追加失敗");return(await r.json())[0];}}
async function sbDeleteSubOption(url,key,id){await fetch(`${url}/rest/v1/spec_sub_options?id=eq.${id}`,{method:"DELETE",headers:sbHeaders(key,{"Prefer":"return=minimal"})});}
// ── 項目（カテゴリ）表示順・表示/非表示 設定 ─────────────────────
async function sbGetFieldConfig(url,key){const r=await fetch(`${url}/rest/v1/spec_field_config?select=*&order=sort_order.asc,id.asc`,{headers:sbHeaders(key)});if(!r.ok)return[];try{return await r.json();}catch{return[];}}
async function sbUpsertFieldConfig(url,key,item){const{id,...data}=item;if(id){const r=await fetch(`${url}/rest/v1/spec_field_config?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("更新失敗");return(await r.json())[0];}else{const r=await fetch(`${url}/rest/v1/spec_field_config`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("追加失敗");return(await r.json())[0];}}
async function sbDeleteFieldConfig(url,key,id){await fetch(`${url}/rest/v1/spec_field_config?id=eq.${id}`,{method:"DELETE",headers:sbHeaders(key,{"Prefer":"return=minimal"})});}
// ── 事例編集フォームのセクション見出し 表示順・表示/非表示 設定 ───────
async function sbGetSectionConfig(url,key){const r=await fetch(`${url}/rest/v1/spec_section_config?select=*&order=sort_order.asc,id.asc`,{headers:sbHeaders(key)});if(!r.ok)return[];try{return await r.json();}catch{return[];}}
async function sbUpsertSectionConfig(url,key,item){const{id,...data}=item;if(id){const r=await fetch(`${url}/rest/v1/spec_section_config?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("更新失敗");return(await r.json())[0];}else{const r=await fetch(`${url}/rest/v1/spec_section_config`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify(data)});if(!r.ok)throw new Error("追加失敗");return(await r.json())[0];}}
// 画像ドラッグ&ドロップ用の共通ハンドラ（クリックでのファイル選択と併用可）
function dropZoneHandlers(onFile){
  return{
    onDragOver:e=>{e.preventDefault();e.stopPropagation();e.currentTarget.style.borderColor="#3a5a8a";e.currentTarget.style.background="#eef2fb";},
    onDragLeave:e=>{e.preventDefault();e.stopPropagation();e.currentTarget.style.borderColor="";e.currentTarget.style.background="";},
    onDrop:e=>{
      e.preventDefault();e.stopPropagation();
      e.currentTarget.style.borderColor="";e.currentTarget.style.background="";
      const f=e.dataTransfer.files&&e.dataTransfer.files[0];
      if(f&&f.type.startsWith("image/"))onFile(f);
    },
  };
}
// 配列のidxToからidxToへ並び替え（ドラッグ&ドロップ用）
function reorderArray(arr,fromIdx,toIdx){
  const copy=[...arr];
  const[moved]=copy.splice(fromIdx,1);
  copy.splice(toIdx,0,moved);
  return copy;
}
// ドラッグ&ドロップ並び替え：つまみ（ハンドル）側に付与。ボタンや入力欄を巻き込まないよう、
// ドラッグの開始だけをハンドル要素に持たせ、ドロップ判定は行全体（dropRowHandlers）で受ける。
function dragHandleProps(index){
  return{
    draggable:true,
    onDragStart:e=>{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(index));},
  };
}
// ドラッグ&ドロップ並び替え：行（ドロップ先）側に付与。onDropはドラッグ元index,ドロップ先indexを受け取る
function dropRowHandlers(index,onDrop){
  return{
    onDragOver:e=>{e.preventDefault();e.dataTransfer.dropEffect="move";e.currentTarget.style.boxShadow="inset 0 0 0 2px #3a5a8a";},
    onDragLeave:e=>{e.currentTarget.style.boxShadow="";},
    onDrop:e=>{
      e.preventDefault();e.stopPropagation();
      e.currentTarget.style.boxShadow="";
      const from=Number(e.dataTransfer.getData("text/plain"));
      if(!Number.isNaN(from)&&from!==index)onDrop(from,index);
    },
  };
}

// ── 売土地（不動産情報）DB関数 ────────────────────────────────
async function sbGetProperties(url,key){const r=await fetch(`${url}/rest/v1/properties?select=*&order=id.desc`,{headers:sbHeaders(key)});if(!r.ok)throw new Error(`取得失敗: ${r.status}${r.status===404?" （propertiesテーブルが未作成の可能性があります）":""}`);return(await r.json()).map(r=>({...r.data,_sbId:r.id,_createdAt:r.created_at}));}
async function sbInsertProperty(url,key,d){const{_sbId,_createdAt,...data}=d;const r=await fetch(`${url}/rest/v1/properties`,{method:"POST",headers:sbHeaders(key),body:JSON.stringify({data})});if(!r.ok)throw new Error(`追加失敗: ${r.status}`);const rows=await r.json();return{...rows[0].data,_sbId:rows[0].id,_createdAt:rows[0].created_at};}
async function sbUpdateProperty(url,key,id,d){const{_sbId,_createdAt,...data}=d;const r=await fetch(`${url}/rest/v1/properties?id=eq.${id}`,{method:"PATCH",headers:sbHeaders(key),body:JSON.stringify({data})});if(!r.ok)throw new Error(`更新失敗: ${r.status}`);const rows=await r.json();return{...rows[0].data,_sbId:rows[0].id,_createdAt:rows[0].created_at};}
async function sbDeleteProperty(url,key,id){const r=await fetch(`${url}/rest/v1/properties?id=eq.${id}`,{method:"DELETE",headers:sbHeaders(key,{"Prefer":"return=minimal"})});if(!r.ok)throw new Error(`削除失敗: ${r.status}`);}

// ファイルをリサイズしてClaude API用のbase64画像コンテンツに変換
async function fileToImageContent(file, maxSize=1200) {
  return new Promise(resolve=>{
    (async()=>{
      try{
        const bmp=await createImageBitmap(file);
        const scale=Math.min(1,maxSize/Math.max(bmp.width,bmp.height));
        const w=Math.round(bmp.width*scale),h=Math.round(bmp.height*scale);
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        canvas.getContext('2d').drawImage(bmp,0,0,w,h);
        const b64=canvas.toDataURL('image/jpeg',0.8).split(',')[1];
        resolve({type:'image',source:{type:'base64',media_type:'image/jpeg',data:b64}});
      }catch{resolve(null);}
    })();
  });
}

function HouseIllust({style}){
  const si=STYLES_DEF[style]||STYLES_DEF["ナチュラル"];
  if(style==="ホテルライク")return(<svg viewBox="0 0 280 180" fill="none" style={{width:"100%",height:"100%"}}><rect width="280" height="180" fill={si.light}/><rect x="30" y="40" width="220" height="108" fill="#e8e4de"/><rect x="30" y="40" width="220" height="6" fill="#2a2218"/><rect x="55" y="56" width="70" height="50" fill="#c8c0b0" opacity="0.7"/><rect x="140" y="56" width="70" height="50" fill="#c8c0b0" opacity="0.7"/><rect x="120" y="86" width="22" height="62" fill="#2a2218"/></svg>);
  if(style==="和モダン")return(<svg viewBox="0 0 280 180" fill="none" style={{width:"100%",height:"100%"}}><rect width="280" height="180" fill={si.light}/><polygon points="15,72 140,38 265,72" fill="#3a2e24"/><rect x="25" y="73" width="230" height="75" fill="#d4c4b0"/><rect x="38" y="85" width="50" height="45" fill="#e8e0d0" opacity="0.9"/><rect x="103" y="85" width="50" height="45" fill="#e8e0d0" opacity="0.9"/></svg>);
  if(style==="インダストリアル")return(<svg viewBox="0 0 280 180" fill="none" style={{width:"100%",height:"100%"}}><rect width="280" height="180" fill={si.light}/><rect x="20" y="50" width="240" height="98" fill="#d8d4d0"/><rect x="20" y="50" width="240" height="10" fill="#4a4040"/><rect x="40" y="68" width="60" height="50" fill="#b8b0a8" opacity="0.8"/><rect x="120" y="68" width="60" height="50" fill="#b8b0a8" opacity="0.8"/></svg>);
  if(style==="シンプルモダン")return(<svg viewBox="0 0 280 180" fill="none" style={{width:"100%",height:"100%"}}><rect width="280" height="180" fill={si.light}/><rect x="35" y="48" width="210" height="100" fill="white" stroke="#d8d8d8" strokeWidth="1"/><rect x="35" y="48" width="210" height="5" fill="#4a4a4a"/><rect x="55" y="65" width="80" height="55" fill="#d0e0ec" opacity="0.8"/></svg>);
  if(style==="北欧")return(<svg viewBox="0 0 280 180" fill="none" style={{width:"100%",height:"100%"}}><rect width="280" height="180" fill={si.light}/><polygon points="50,78 140,22 230,78" fill="#4a6b7c"/><rect x="55" y="78" width="170" height="70" fill="#e8f0f5"/><rect x="68" y="86" width="36" height="28" rx="1" fill="white"/><rect x="70" y="88" width="32" height="24" fill="#9cc4d8" opacity="0.75"/></svg>);
  return(<svg viewBox="0 0 280 180" fill="none" style={{width:"100%",height:"100%"}}><rect width="280" height="180" fill={si.light}/><polygon points="30,80 140,25 250,80" fill="#a08050"/><rect x="30" y="78" width="220" height="72" fill="#d4b896"/><rect x="48" y="88" width="38" height="32" rx="2" fill="#c8d9c0" opacity="0.85"/><rect x="170" y="88" width="38" height="32" rx="2" fill="#c8d9c0" opacity="0.85"/><rect x="113" y="108" width="28" height="42" rx="14" fill="#a08050"/></svg>);
}

function CaseImage({c,height=200}){
  const [err,setErr]=useState(false);
  return(<div style={{height,overflow:"hidden",background:STYLES_DEF[c.style]?.light||"#f5f0e8"}}>{c.image&&!err?<img src={c.image} alt={c.title} onError={()=>setErr(true)} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<HouseIllust style={c.style}/>}</div>);
}

function Sec({title,children}){return(<div style={{background:"white",borderRadius:10,border:"1px solid #e8e2d8",overflow:"hidden"}}><div style={{background:"#f5f2ee",padding:"10px 18px",fontSize:12,fontWeight:700,color:"#3a3028",borderBottom:"1px solid #e8e2d8"}}>{title}</div><div style={{padding:18}}>{children}</div></div>);}
const inp={width:"100%",padding:"9px 12px",border:"1px solid #d4cfc5",borderRadius:7,fontSize:13,outline:"none",background:"white",boxSizing:"border-box"};
const sel={width:"100%",padding:"9px 8px",border:"1px solid #d4cfc5",borderRadius:7,fontSize:12,background:"white",boxSizing:"border-box"};
function Lbl({children}){return <div style={{fontSize:11,color:"#6a5a4a",marginBottom:5}}>{children}</div>;}

// プルダウン+自由入力コンボ
function SpecSelect({value,onChange,opts,placeholder=""}){
  const hasOpt=opts.includes(value);
  return(
    <div>
      <select value={hasOpt?value:""} onChange={e=>onChange(e.target.value)} style={sel}>
        <option value="">選択してください</option>
        {opts.map(o=><option key={o} value={o}>{o}</option>)}
        <option value="__custom__">その他（直接入力）</option>
      </select>
      {(!hasOpt&&value)||value==="__custom__"?
        <input value={value==="__custom__"?"":value} onChange={e=>onChange(e.target.value)} style={{...inp,marginTop:4}} placeholder={placeholder||"直接入力"}/>
      :null}
    </div>
  );
}

const SQL_SETUP=`create table cases (
  id bigint generated always as identity primary key,
  data jsonb not null,
  created_at timestamptz default now()
);
alter table cases enable row level security;
create policy "Allow all" on cases
  for all using (true) with check (true);`;

function SetupScreen({onSave}){
  const [url,setUrl]=useState("");const [key,setKey]=useState("");
  const [testing,setTesting]=useState(false);const [status,setStatus]=useState(null);
  const [errMsg,setErrMsg]=useState("");const [copied,setCopied]=useState(false);
  function cleanUrl(raw){let u=raw.trim().replace(/\/$/,"");if(!u.startsWith("http")&&u.length>10)u=`https://${u}.supabase.co`;try{const p=new URL(u);u=p.origin;}catch{}return u;}
  async function handleTest(){if(!url||!key)return;setTesting(true);setStatus(null);const cu=cleanUrl(url);try{await sbTestConnection(cu,key.trim());setStatus("ok");setUrl(cu);}catch(e){setStatus("error");setErrMsg(`試行URL: ${cu}\n${e.message}`);}finally{setTesting(false);}}
  function handleSave(){if(status!=="ok")return;onSave({url:cleanUrl(url),key:key.trim()});}
  return(
    <div style={{minHeight:"100vh",background:"#faf8f5",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"40px 20px",fontFamily:"'Noto Serif JP','Georgia',serif"}}>
      <div style={{width:"100%",maxWidth:600}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <svg width="48" height="48" viewBox="0 0 28 28" fill="none" style={{margin:"0 auto 12px",display:"block"}}><path d="M14 3L3 11v14h8v-8h6v8h8V11L14 3z" stroke="#c9a96e" strokeWidth="1.5" fill="none" strokeLinejoin="round"/></svg>
          <h1 style={{margin:0,fontSize:22,fontWeight:700}}>間取り検索</h1>
        </div>
        <div style={{background:"white",borderRadius:12,border:"1px solid #e8e2d8",padding:"20px 24px",marginBottom:14}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:10}}>① Supabase SQL Editorで実行</div>
          <div style={{position:"relative"}}>
            <pre style={{background:"#1a1612",color:"#c9a96e",padding:"14px 16px",borderRadius:8,fontSize:11,lineHeight:1.7,overflow:"auto",margin:0}}>{SQL_SETUP}</pre>
            <button onClick={()=>{navigator.clipboard.writeText(SQL_SETUP).then(()=>setCopied(true));setTimeout(()=>setCopied(false),2000);}} style={{position:"absolute",top:8,right:8,background:copied?"#4caf50":"#c9a96e",color:"white",border:"none",borderRadius:5,padding:"3px 10px",fontSize:11,cursor:"pointer"}}>{copied?"✓":"コピー"}</button>
          </div>
        </div>
        <div style={{background:"white",borderRadius:12,border:"1px solid #e8e2d8",padding:"20px 24px"}}>
          <div style={{fontSize:13,fontWeight:700,marginBottom:14}}>② APIキーを入力</div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            <div><Lbl>Project URL</Lbl><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://xxxx.supabase.co" style={inp}/></div>
            <div><Lbl>anon key（eyJ...）</Lbl><input value={key} onChange={e=>setKey(e.target.value)} type="password" style={inp}/></div>
          </div>
          {status==="ok"&&<div style={{marginTop:10,padding:"8px 14px",background:"#e8f5e9",borderRadius:6,color:"#2e7d32",fontSize:13}}>✓ 接続成功！</div>}
          {status==="error"&&<div style={{marginTop:10,padding:"8px 14px",background:"#fce4e4",borderRadius:6,color:"#c0392b",fontSize:12,whiteSpace:"pre-wrap"}}>✕ {errMsg}</div>}
          <div style={{display:"flex",gap:10,marginTop:14}}>
            <button onClick={handleTest} disabled={!url||!key||testing} style={{padding:"10px 20px",border:"1px solid #c9b89a",borderRadius:7,background:"white",cursor:"pointer",fontSize:13}}>{testing?"確認中...":"接続テスト"}</button>
            <button onClick={handleSave} disabled={status!=="ok"} style={{flex:1,padding:"10px",background:status==="ok"?"#1a1612":"#d4cfc5",color:status==="ok"?"#c9a96e":"#9a9090",border:"none",borderRadius:7,fontSize:14,fontWeight:700,cursor:status==="ok"?"pointer":"not-allowed"}}>始める →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureFilter({selected,onChange}){
  const [open,setOpen]=useState({});
  return(
    <div style={{borderTop:"1px solid #f0ebe0",paddingTop:14,marginTop:6}}>
      <div style={{fontSize:11,color:"#8a7a6a",marginBottom:10,fontWeight:600}}>こだわり条件</div>
      {FEAT_CATEGORIES.map(cat=>(
        <div key={cat.label} style={{border:"1px solid #e8e2d8",borderRadius:8,overflow:"hidden",marginBottom:5}}>
          <button onClick={()=>setOpen(p=>({...p,[cat.label]:!p[cat.label]}))} style={{width:"100%",padding:"8px 12px",background:open[cat.label]?"#f5f2ee":"white",border:"none",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:12,fontWeight:600,color:"#3a3028",fontFamily:"inherit"}}>
            <span>{cat.label}{cat.items.some(i=>selected.includes(i))&&<span style={{marginLeft:6,background:"#c9a96e",color:"white",borderRadius:20,padding:"1px 6px",fontSize:10}}>{cat.items.filter(i=>selected.includes(i)).length}</span>}</span>
            <span style={{fontSize:10,color:"#a89a8a"}}>{open[cat.label]?"▲":"▼"}</span>
          </button>
          {open[cat.label]&&(
            <div style={{padding:"8px 12px",display:"flex",flexWrap:"wrap",gap:4,background:"white",borderTop:"1px solid #f0ebe0"}}>
              {cat.items.map(item=>{const a=selected.includes(item);return(<button key={item} onClick={()=>onChange(item)} style={{padding:"4px 10px",borderRadius:20,border:`1px solid ${a?"#c9a96e":"#e0d8cc"}`,background:a?"#fff8ee":"white",color:a?"#7a5a2a":"#5a4a3a",fontSize:11,fontWeight:a?700:400,cursor:"pointer",fontFamily:"inherit"}}>{item}</button>);})}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ライトボックス
function Lightbox({images,idx,onClose,onPrev,onNext}){
  useEffect(()=>{const h=e=>{if(e.key==="Escape")onClose();if(e.key==="ArrowLeft")onPrev();if(e.key==="ArrowRight")onNext();};window.addEventListener("keydown",h);return()=>window.removeEventListener("keydown",h);},[]);
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.9)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <img src={images[idx]} onClick={e=>e.stopPropagation()} style={{maxWidth:"90vw",maxHeight:"90vh",objectFit:"contain",borderRadius:8}}/>
      {images.length>1&&<>
        <button onClick={e=>{e.stopPropagation();onPrev();}} style={{position:"absolute",left:20,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.2)",border:"none",borderRadius:"50%",width:44,height:44,color:"white",fontSize:20,cursor:"pointer"}}>‹</button>
        <button onClick={e=>{e.stopPropagation();onNext();}} style={{position:"absolute",right:20,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.2)",border:"none",borderRadius:"50%",width:44,height:44,color:"white",fontSize:20,cursor:"pointer"}}>›</button>
        <div style={{position:"absolute",bottom:20,color:"rgba(255,255,255,.7)",fontSize:13}}>{idx+1} / {images.length}</div>
      </>}
      <button onClick={onClose} style={{position:"absolute",top:16,right:20,background:"none",border:"none",color:"white",fontSize:28,cursor:"pointer"}}>✕</button>
    </div>
  );
}


/* ══════════════════════════════════
   PDF プレゼン資料モーダル
══════════════════════════════════ */
function PdfSelectModal({onClose, onGenerate}) {
  const [name, setName] = useState("");
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:500,fontFamily:"'Noto Serif JP','Georgia',serif"}}>
      <div style={{background:"white",borderRadius:16,padding:"36px 40px",width:380,textAlign:"center"}}>
        <div style={{fontSize:32,marginBottom:12}}>📄</div>
        <h2 style={{margin:"0 0 6px",fontSize:19}}>プレゼン資料を作成</h2>
        <p style={{margin:"0 0 22px",color:"#8a7a6a",fontSize:13}}>お客様名を入力してください</p>
        <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&name.trim())onGenerate(name.trim());}}
          placeholder="例: 田中" style={{width:"100%",padding:"10px 14px",border:"1px solid #d4cfc5",borderRadius:8,fontSize:15,outline:"none",marginBottom:20,boxSizing:"border-box",textAlign:"center"}}
          autoFocus/>
        <div style={{fontSize:12,color:"#a89a8a",marginBottom:16}}>「◯◯様邸おすすめプラン」の形式で表紙に表示されます</div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{flex:1,padding:"10px",border:"1px solid #d4cfc5",borderRadius:8,background:"white",cursor:"pointer",fontSize:13}}>キャンセル</button>
          <button onClick={()=>{if(name.trim())onGenerate(name.trim());}} disabled={!name.trim()}
            style={{flex:2,padding:"10px",background:name.trim()?"#1a1612":"#d4cfc5",color:name.trim()?"#c9a96e":"#9a9090",border:"none",borderRadius:8,fontSize:14,fontWeight:700,cursor:name.trim()?"pointer":"not-allowed"}}>
            PDF を作成 →
          </button>
        </div>
      </div>
    </div>
  );
}

function PdfPrintModal({c, customerName, similarCases, onClose, priceItemsForPdf=[]}) {
  // ── v0デザイントークン（globals.cssから忠実に変換）──────────
  // oklch(0.98 0.005 250)=背景, oklch(0.30 0.08 250)=primary(navy)
  const V = {
    bg:        "#f5f7fa",   // background (secondary も同系)
    card:      "#ffffff",   // card
    fg:        "#252d3d",   // foreground
    primary:   "#1e3a5f",   // primary (navy)
    primaryFg: "#f5f7fa",   // primary-foreground
    secondary: "#edf0f5",   // secondary (薄い青グレー)
    muted:     "#5c6b7a",   // muted-foreground
    border:    "#d0d8e4",   // border
    accent:    "#3a6090",   // accent
  };
  const SERIF = "Georgia,'Noto Serif JP','Times New Roman',serif";
  const SANS  = "'Hiragino Kaku Gothic ProN','Meiryo','Yu Gothic',sans-serif";

  const mainImage   = c.image||"";
  const floorImages = (c.floorImages||[]).filter(Boolean);  // 間取り画像
  const parsImages  = (c.images||[]).filter(Boolean);       // パース・内観
  const subImages   = floorImages; // 後方互換: floorCardで使用
  const f1rooms    = (c.rooms||[]).filter(r=>r.floor===1);
  const f2rooms    = (c.rooms||[]).filter(r=>r.floor===2);
  const today      = new Date().toLocaleDateString('ja-JP',{year:'numeric',month:'long',day:'numeric'});
  const sp         = c.specs||{};

  // 予算→万円
  function parseMid(str) {
    if(!str) return 0;
    const n=(str.match(/[\d,]+/g)||[]).map(s=>parseInt(s.replace(/,/g,""),10));
    if(!n.length) return 0;
    if(str.startsWith("〜")) return n[0];
    if(str.endsWith("〜"))   return n[0]*1.1;
    return (n[0]+(n[1]||n[0]))/2;
  }
  const midMan = parseMid(c.budget);
  const fmtYen = v => v>0 ? "¥"+Math.round(v*10000).toLocaleString() : "—";

  // ── 共通HTML部品 ─────────────────────────────────────────
  function hdr() {
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 44px;background:#ffffff;border-bottom:2px solid ${V.border};flex-shrink:0;position:relative;z-index:10;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:38px;height:38px;background:${V.primary};border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:20px;color:white;">🏠</div>
        <div>
          <p style="font-size:15px;font-weight:700;letter-spacing:.12em;color:${V.fg};font-family:${SANS};margin:0 0 2px;">Tatsuken Archi Design</p>
          <p style="font-size:12px;color:${V.muted};font-family:${SANS};margin:0;">Architectural Presentation</p>
        </div>
      </div>
      <div style="text-align:right;font-family:${SANS};">
        <p style="font-size:10px;color:${V.muted};margin:0 0 2px;">作成日</p>
        <p style="font-size:14px;font-weight:600;color:${V.fg};margin:0;">${today}</p>
      </div>
    </div>`;
  }

  // P2以降: ヘッダーなし（空）
  function pageHdr(title) {
    return "";
  }

  function secTitle(text) {
    return `<div style="display:flex;align-items:center;gap:16px;margin-bottom:28px;">
      <h3 style="font-family:${SERIF};font-size:22px;font-weight:500;color:${V.fg};white-space:nowrap;">${text}</h3>
      <div style="flex:1;height:1px;background:${V.border};"></div>
    </div>`;
  }

  // ── P1: Header + Hero + Specs ─────────────────────────────
  function p1Html() {
    const landArea  = c.area?.land||"";
    const totalArea = c.area?.total||"";
    const tsuboLand  = landArea  ? "（"+(Number(landArea) /3.306).toFixed(2)+"坪）":"";
    const tsuboTotal = c.tsubo   ? "（"+c.tsubo+"坪）"
                     : totalArea ? "（"+(Number(totalArea)/3.306).toFixed(2)+"坪）":"";
    return `
    ${hdr()}
    <!-- P1: 左テキスト+面積カード / 右2×2写真グリッド -->
    <div style="flex:1;background:white;display:flex;flex-direction:column;padding:20px 36px;gap:16px;overflow:hidden;position:relative;z-index:1;">
      <div style="display:grid;grid-template-columns:45% 55%;gap:20px;flex:1;min-height:0;">
        <!-- 左: テキスト + 面積カード -->
        <div style="display:flex;flex-direction:column;gap:16px;">
          <div style="background:transparent;border-radius:6px;padding:32px 36px;flex:1;display:flex;flex-direction:column;justify-content:center;">
            <p style="font-size:13px;letter-spacing:.22em;color:${V.primary};text-transform:uppercase;margin-bottom:12px;font-family:${SANS};">${customerName}様邸</p>
            <h2 style="font-family:${SERIF};font-size:38px;font-weight:500;letter-spacing:-.01em;color:${V.fg};line-height:1.3;margin:0 0 18px;">${c.title||""}</h2>
            <p style="font-size:14px;line-height:1.85;color:${V.muted};margin:0 0 24px;font-family:${SANS};white-space:pre-line;">${c.subtitle||""}</p>
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:44px;height:1px;background:${V.primary};"></div>
              <span style="font-size:11px;letter-spacing:.28em;color:${V.muted};text-transform:uppercase;font-family:${SANS};">Design Concept</span>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div style="background:${V.secondary};border-radius:6px;padding:16px 20px;display:flex;align-items:center;gap:12px;">
              <span style="color:${V.primary};font-size:20px;">📐</span>
              <div>
                <p style="font-size:10px;letter-spacing:.12em;color:${V.muted};font-family:${SANS};margin-bottom:3px;">敷地面積</p>
                <p style="font-size:16px;font-weight:600;color:${V.fg};font-family:${SANS};">${landArea?landArea+"m²":"—"} <span style="font-size:12px;font-weight:400;color:${V.muted};">${tsuboLand}</span></p>
              </div>
            </div>
            <div style="background:${V.secondary};border-radius:6px;padding:16px 20px;display:flex;align-items:center;gap:12px;">
              <span style="color:${V.primary};font-size:20px;">🏠</span>
              <div>
                <p style="font-size:10px;letter-spacing:.12em;color:${V.muted};font-family:${SANS};margin-bottom:3px;">延床面積</p>
                <p style="font-size:16px;font-weight:600;color:${V.fg};font-family:${SANS};">${totalArea?totalArea+"m²":"—"} <span style="font-size:12px;font-weight:400;color:${V.muted};">${tsuboTotal}</span></p>
              </div>
            </div>
          </div>
        </div>
        <!-- 右: 写真2×2グリッド（最大4枚） -->
        <div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:8px;min-height:0;">
          ${[mainImage,...parsImages.slice(0,3)].filter(Boolean).slice(0,4).map(img=>`
            <div style="border-radius:5px;overflow:hidden;background:#c5d5e5;">
              <img src="${img}" style="width:100%;height:100%;object-fit:cover;display:block;"/>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  // ── 間取りカード共通 ─────────────────────────────────────
  function floorCard(img,label,rooms) {
    const jyouTotal = rooms.reduce((s,r)=>s+(parseFloat(r.jyou)||0),0);
    const tags = rooms.map(r=>`<span style="background:${V.card};color:${V.fg};padding:4px 10px;border-radius:3px;font-size:12px;display:inline-block;margin:0 5px 5px 0;font-family:${SANS};">${r.name}${r.jyou?"（"+r.jyou+"帖）":""}</span>`).join('');
    return `<div style="background:${V.secondary};border-radius:6px;overflow:hidden;flex:1;display:flex;flex-direction:column;min-height:0;">
      <div style="flex:1;overflow:hidden;background:${V.secondary};position:relative;min-height:0;display:flex;align-items:center;justify-content:center;">
        ${img?`<img src="${img}" style="max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;"/>`:`<div style="display:flex;align-items:center;justify-content:center;font-size:80px;">🏠</div>`}
        <div style="position:absolute;bottom:12px;left:12px;background:${V.primary};padding:5px 14px;border-radius:3px;">
          <span style="color:white;font-size:13px;font-weight:600;font-family:${SANS};">${label}</span>
        </div>
      </div>
      <div style="padding:14px 18px;background:${V.secondary};flex-shrink:0;">
        ${jyouTotal>0?`<p style="font-size:12px;color:${V.muted};font-family:${SANS};margin-bottom:8px;">床面積: <span style="font-weight:600;color:${V.fg};font-size:14px;">${jyouTotal.toFixed(1)}㎡</span></p>`:""}
        <div style="display:flex;flex-wrap:wrap;">${tags}</div>
      </div>
    </div>`;
  }

  // ── P2: 1F間取り（1枚フル） ───────────────────────────────
  function p2Html() {
    const label1 = c.floors==="平屋"?"平屋":"1階";
    return `
    <div style="flex:1;background:${V.card};display:flex;flex-direction:column;padding:16px 32px 16px;gap:0;overflow:hidden;">
      ${secTitle("間取りプラン")}
      ${floorCard(subImages[0],label1,f1rooms)}
    </div>`;
  }

  // ── P2b: 2F間取り（2階建てのみ追加） ─────────────────────
  function p2bHtml() {
    return `
    <div style="flex:1;background:${V.card};display:flex;flex-direction:column;padding:16px 32px 16px;gap:0;overflow:hidden;">
      ${secTitle("間取りプラン（2階）")}
      ${floorCard(subImages[1],"2階",f2rooms)}
    </div>`;
  }

  // ── P3: インテリア + 設備 ─────────────────────────────────
  function p3Html() {
    const iImgs   = parsImages.slice(0,4);  // パース画像を使用
    const iLabels = ["リビング・ダイニング","キッチン","主寝室","バスルーム"];
    const imgCards = iImgs.map((img,i)=>`
      <div>
        <div style="border-radius:4px;overflow:hidden;aspect-ratio:4/3;background:#c5d5e5;">
          <img src="${img}" style="width:100%;height:100%;object-fit:cover;display:block;"/>
        </div>
        <p style="margin:12px 0 0;font-size:14px;font-weight:500;color:${V.fg};font-family:${SANS};">${iLabels[i]||"写真"+(i+1)}</p>
      </div>`).join('');

    const specCats = [
      {icon:"🌡",label:"断熱・気密",items:[
        sp.floorInsulation&&`床断熱: ${sp.floorInsulation}`,
        sp.wallInsulation&&`壁断熱: ${sp.wallInsulation}`,
        sp.ceilingInsulation&&`天井: ${sp.ceilingInsulation}`,
        sp.sash&&sp.sash,
        sp.insulationGrade&&`断熱等級${sp.insulationGrade}`,
        sp.ventilation&&`全熱交換換気（${sp.ventilation}種）`,
      ].filter(Boolean)},
      {icon:"🏗",label:"構造・耐震",items:[
        sp.quakeGrade&&`耐震等級${sp.quakeGrade}相当`,
        sp.damper==="有"&&"制震ダンパー採用",
        c.structure&&`${c.structure}工法`,
        sp.longLife==="有"&&"長期優良住宅対応",
      ].filter(Boolean)},
      {icon:"🔧",label:"設備・内装",items:[
        sp.kitchen&&`システムキッチン（${sp.kitchen}）`,
        sp.bath&&`ユニットバス（${sp.bath}）`,
        sp.washroom&&`洗面台（${sp.washroom}）`,
        sp.toilet&&`トイレ（${sp.toilet}）`,
        sp.floorMaterial&&sp.floorMaterial,
      ].filter(Boolean)},
      {icon:"⚡",label:"省エネ・スマート",items:[
        sp.solarKw&&`太陽光発電（${sp.solarKw}kW）`,
        sp.batteryKwh&&`蓄電池（${sp.batteryKwh}kWh）`,
      ].filter(Boolean)},
    ];
    const specCards = specCats.map(cat=>`
      <div style="border:1px solid ${V.border};border-radius:6px;background:${V.card};padding:20px 18px;display:flex;flex-direction:column;">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
          <div style="width:40px;height:40px;border-radius:5px;background:${V.primary}18;display:flex;align-items:center;justify-content:center;font-size:20px;">${cat.icon}</div>
          <h4 style="font-size:15px;font-weight:600;color:${V.fg};font-family:${SANS};">${cat.label}</h4>
        </div>
        <ul style="list-style:none;margin:0;padding:0;flex:1;">
          ${cat.items.length>0
            ?cat.items.map(it=>`<li style="display:flex;align-items:flex-start;gap:8px;font-size:13px;color:${V.muted};padding:7px 0;border-bottom:1px solid ${V.border}30;font-family:${SANS};"><span style="margin-top:7px;width:6px;height:6px;min-width:6px;border-radius:50%;background:${V.primary}60;"></span>${it}</li>`).join('')
            :`<li style="font-size:13px;color:#b0bec5;font-family:${SANS};">未設定</li>`}
        </ul>
      </div>`).join('');

    const highlights = (c.highlights||[]).filter(Boolean);
    const hlHtml = highlights.map((h,i)=>`
      <div style="display:flex;align-items:flex-start;gap:12px;padding:12px 16px;background:${V.card};border-radius:4px;border:1px solid ${V.border};">
        <div style="width:26px;height:26px;min-width:26px;border-radius:50%;background:${V.primary};color:white;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;font-family:${SANS};">${i+1}</div>
        <p style="font-size:15px;line-height:1.75;color:${V.fg};margin:0;padding-top:3px;font-family:${SANS};">${h}</p>
      </div>`).join('');
    return `
    <div style="flex:1;background:${V.card};display:flex;flex-direction:column;padding:22px 36px 22px;gap:0;overflow:hidden;">
      ${c.concept?`
      <div style="margin-bottom:16px;min-height:86mm;display:flex;flex-direction:column;justify-content:center;">
        ${secTitle("コンセプト")}
        <p style="font-size:18px;line-height:2.2;color:${V.fg};margin:0;font-family:${SANS};">${c.concept}</p>
      </div>`:""}
      ${highlights.length>0?`
      <div style="margin-bottom:14px;">
        ${secTitle("デザインハイライト")}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${hlHtml}</div>
      </div>`:""}
      <div style="flex:1;display:flex;flex-direction:column;min-height:0;">
        ${secTitle("標準設備・仕様")}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:14px;flex:1;min-height:0;">${specCards}</div>
      </div>
    </div>`;
  }

  // ── P4: 見積り + フッター ─────────────────────────────────
  function p4Html() {
    // 金額管理データ優先、なければ予算から自動計算
    function calcAmt(item){ return item.calc_type==="unit_price"?(Number(item.unit_price)||0)*(Number(item.quantity)||1):(Number(item.amount)||0); }
    // この事例専用 or グローバルテンプレートのみ
    const clientItems = (priceItemsForPdf||[]).filter(p=>p.display_client&&(p.case_id===c._sbId||!p.case_id));
    const hasPriceData = clientItems.length>0;
    const pdfTotal = hasPriceData ? clientItems.reduce((s,p)=>s+calcAmt(p),0) : (()=>{
      const honTai=midMan>0?Math.round(midMan*0.78):0;
      const futai=midMan>0?Math.round(midMan*0.09):0;
      const shohi=midMan>0?Math.round(midMan*0.07):0;
      const option=Math.round((Number(sp.solarKw||0)*30)+(Number(sp.batteryKwh||0)*15));
      return honTai+futai+shohi+option;
    })();

    // 行HTML生成
    let rowHtml = "";
    if(hasPriceData) {
      // カテゴリ別に集計
      const cats=[...new Set(clientItems.map(p=>p.category))];
      rowHtml = cats.map(cat=>{
        const items=clientItems.filter(p=>p.category===cat);
        const catTotal=items.reduce((s,p)=>s+calcAmt(p),0);
        return `<div style="display:flex;align-items:center;justify-content:space-between;padding:16px 24px;border-bottom:1px solid ${V.border};">
          <p style="font-size:15px;font-weight:500;color:${V.fg};font-family:${SANS};">${cat}</p>
          <p style="font-size:16px;font-weight:600;color:${V.fg};font-family:${SANS};">¥${catTotal.toLocaleString()}</p>
        </div>`;
      }).join('');
    } else {
      const honTai=midMan>0?Math.round(midMan*0.78):0;
      const futai=midMan>0?Math.round(midMan*0.09):0;
      const shohi=midMan>0?Math.round(midMan*0.07):0;
      const option=Math.round((Number(sp.solarKw||0)*30)+(Number(sp.batteryKwh||0)*15));
      rowHtml=[
        {label:"本体工事費",note:"建物本体・標準設備含む",val:honTai},
        {label:"付帯工事費",note:"外構・地盤改良・給排水等",val:futai},
        {label:"諸費用",note:"登記・ローン諸費用・各種申請等",val:shohi},
        {label:"オプション費",note:"太陽光・蓄電池・採用設備等",val:option},
      ].map(r=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:16px 24px;border-bottom:1px solid ${V.border};">
        <div>
          <p style="font-size:15px;font-weight:500;color:${V.fg};font-family:${SANS};">${r.label}</p>
          <p style="font-size:11px;color:${V.muted};margin-top:2px;font-family:${SANS};">${r.note}</p>
        </div>
        <p style="font-size:16px;font-weight:500;color:${V.fg};font-family:${SANS};">${r.val>0?"¥"+r.val.toLocaleString():"—"}</p>
      </div>`).join('');
    }

    return `

    <section style="background:${V.card};padding:40px 40px 28px;">
      ${secTitle("概算建築費")}
      <div style="border:1px solid ${V.border};border-radius:6px;overflow:hidden;background:${V.bg};">
        <div>${rowHtml}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:22px 28px;background:${V.primary};">
          <p style="font-size:16px;font-weight:600;color:white;font-family:${SANS};">合計金額</p>
          <p style="font-size:28px;font-weight:800;color:white;font-family:${SANS};">¥${pdfTotal>0?pdfTotal.toLocaleString():(c.budget||"—")}</p>
        </div>
      </div>
      <p style="font-size:11px;color:${V.muted};margin-top:12px;font-family:${SANS};">※本価格は概算です。敷地条件・仕様選定・法規条件・施工条件により変動する場合があります。</p>
    </section>
    <!-- Footer -->
    <section style="background:${V.card};border-top:1px solid ${V.border};padding:32px 40px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-bottom:28px;">
        <div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
            <div style="width:38px;height:38px;background:${V.primary};border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:18px;color:white;">🏠</div>
            <div>
              <p style="font-size:12px;color:${V.muted};font-family:${SANS};">タツケン</p>
              <p style="font-size:16px;font-weight:500;color:${V.fg};font-family:${SANS};">Tatsuken Archi Design</p>
            </div>
          </div>
          <p style="font-size:13px;color:${V.muted};font-family:${SANS};">担当：${customerName}様邸 担当者</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;padding-top:4px;">
          <div style="display:flex;align-items:center;gap:10px;font-size:13px;color:${V.muted};font-family:${SANS};">📍 兵庫県姫路市南条639</div>
          <div style="display:flex;align-items:center;gap:10px;font-size:13px;color:${V.muted};font-family:${SANS};">📞 079-280-3181</div>
        </div>
      </div>
      <div style="border-top:1px solid ${V.border};padding-top:20px;text-align:center;">
        <p style="font-size:11px;color:${V.muted};font-family:${SANS};">本プレゼンテーションボードの内容は企画段階のものであり、実際の仕様と異なる場合があります。</p>
      </div>
    </section>`;
  }

  // ── 新ウィンドウ印刷 ──────────────────────────────────────
  function doPrint() {
    const isTwoStory = c.floors==="2階建て" || f2rooms.length>0;
    const pages = [p1Html(),p2Html(),...(isTwoStory?[p2bHtml()]:[]),p3Html(),p4Html(priceItemsForPdf)];
    const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"/>
<style>@media print{*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}}</style>
<style>
  @page{size:A3 landscape;margin:0}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Hiragino Kaku Gothic ProN','Meiryo','Yu Gothic',sans-serif;background:white;}
  .page{width:420mm;height:297mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column;background:white;position:relative;}
  section{flex-shrink:0;}
  img{display:block;}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important;}
</style></head><body>
${pages.map(p=>`<div class="page">${p}</div>`).join('\n')}
</body></html>`;
    const win = window.open('','_blank','width=1500,height=960');
    if(!win){alert('ポップアップを許可してから再試行してください');return;}
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.onload = ()=>{ setTimeout(()=>{ win.focus(); win.print(); }, 1500); };
  }

  // ── JSXプレビュー ─────────────────────────────────────────
  const SCALE = 0.34;
  const PW = Math.round(420*3.7795*SCALE);
  const PH = Math.round(297*3.7795*SCALE);

  // P1用ヘッダー（写真背景スタイル）
  const HDR = ()=>(
    <div style={{position:"relative",height:68,overflow:"hidden",flexShrink:0}}>
      {mainImage&&<img src={mainImage} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>}
      <div style={{position:"absolute",inset:0,background:"#ffffff"}}/>
      <div style={{position:"relative",height:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0 44px"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:36,height:36,background:V.primary,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:"white"}}>🏠</div>
          <p style={{fontSize:16,fontWeight:700,letterSpacing:".12em",color:"white",margin:0}}>Tatsuken Archi Design</p>
        </div>
        <div style={{textAlign:"right"}}>
          <p style={{fontSize:10,color:"rgba(255,255,255,.6)",marginBottom:2}}>作成日</p>
          <p style={{fontSize:14,fontWeight:600,color:"white",margin:0}}>{today}</p>
        </div>
      </div>
    </div>
  );
  // P2以降: ヘッダーなし
  const PhotoHDR = ()=>null;
  const SecTitle = ({text})=>(
    <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
      <h3 style={{fontFamily:SERIF,fontSize:22,fontWeight:500,color:V.fg,whiteSpace:"nowrap"}}>{text}</h3>
      <div style={{flex:1,height:1,background:V.border}}/>
    </div>
  );

  const previews = [
    {label:"P1 表紙",node:(
      <div style={{width:"420mm",height:"297mm",background:"white",display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <HDR/>
        <div style={{flex:1,background:"white",display:"flex",flexDirection:"column",padding:"20px 36px",gap:16,overflow:"hidden"}}>
          {/* ヒーロー: secondaryブロックの上下が画像に合う */}
          <div style={{display:"grid",gridTemplateColumns:"50% 50%",background:V.secondary,borderRadius:6,overflow:"hidden",flex:1,minHeight:0}}>
            <div style={{display:"flex",flexDirection:"column",justifyContent:"center",padding:"44px 44px 40px 44px"}}>
              <p style={{fontSize:15,letterSpacing:".22em",color:V.primary,textTransform:"uppercase",marginBottom:14}}>{customerName}様邸</p>
              <h2 style={{fontFamily:SERIF,fontSize:44,fontWeight:500,color:V.fg,lineHeight:1.3,margin:"0 0 22px"}}>{c.title||""}</h2>
              <p style={{fontSize:16,lineHeight:1.85,color:V.muted,margin:"0 0 32px",whiteSpace:"pre-line"}}>{c.subtitle||""}</p>
              <div style={{display:"flex",alignItems:"center",gap:16}}>
                <div style={{width:52,height:1,background:V.primary}}/>
                <span style={{fontSize:12,letterSpacing:".28em",color:V.muted}}>Design Concept</span>
              </div>
            </div>
            <div style={{overflow:"hidden",display:"flex",alignItems:"stretch"}}>
              {mainImage
                ?<img src={mainImage} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                :<div style={{width:"100%",background:"#c5d5e5",display:"flex",alignItems:"center",justifyContent:"center",fontSize:80}}>🏠</div>}
            </div>
          </div>
          {/* 面積: 個別にsecondaryカード・周囲は白余白 */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,flexShrink:0}}>
            {[
              {icon:"📐",label:"敷地面積",v:c.area?.land?c.area.land+"m²":"—",t:c.area?.land?"（"+(Number(c.area.land)/3.306).toFixed(2)+"坪）":""},
              {icon:"🏠",label:"延床面積",v:c.area?.total?c.area.total+"m²":"—",t:c.tsubo?"（"+c.tsubo+"坪）":c.area?.total?"（"+(Number(c.area.total)/3.306).toFixed(2)+"坪）":""}
            ].map((s,i)=>(
              <div key={i} style={{background:V.secondary,borderRadius:6,padding:"22px 32px",display:"flex",alignItems:"center",gap:18}}>
                <span style={{color:V.primary,fontSize:26}}>{s.icon}</span>
                <div>
                  <p style={{fontSize:12,letterSpacing:".14em",color:V.muted,marginBottom:5}}>{s.label}</p>
                  <p style={{fontSize:22,fontWeight:600,color:V.fg}}>{s.v} <span style={{fontSize:15,fontWeight:400,color:V.muted}}>{s.t}</span></p>
                </div>
              </div>
            ))}
          </div>
          {/* パース4枚 */}
          {subImages.slice(2,6).length>0&&(
            <div style={{display:"grid",gridTemplateColumns:`repeat(${Math.min(parsImages.slice(0,4).length,4)},1fr)`,gap:10,flexShrink:0}}>
              {parsImages.slice(0,3).filter(Boolean).map((img,i)=>(
                <div key={i} style={{borderRadius:5,overflow:"hidden",aspectRatio:"4/3",background:"#c5d5e5"}}>
                  <img src={img} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )},
    {label:"P2 1F間取り",node:(
      <div style={{width:"420mm",height:"297mm",background:V.card,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{flex:1,background:V.card,display:"flex",flexDirection:"column",padding:"20px 32px 20px",overflow:"hidden"}}>
          <SecTitle text="間取りプラン"/>
          <div style={{background:V.secondary,borderRadius:6,overflow:"hidden",flex:1,display:"flex",flexDirection:"column",minHeight:0}}>
            <div style={{flex:1,overflow:"hidden",background:"#c5d5e5",position:"relative",minHeight:0}}>
              {floorImages[0]?<img src={floorImages[0]} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:80}}>🏠</div>}
              <div style={{position:"absolute",bottom:14,left:14,background:V.primary,padding:"6px 18px",borderRadius:3}}><span style={{color:"white",fontSize:14,fontWeight:600}}>{c.floors==="平屋"?"平屋":"1階"}</span></div>
            </div>
            <div style={{padding:"20px 24px",background:V.secondary}}>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{f1rooms.map((r,j)=><span key={j} style={{background:V.card,color:V.fg,padding:"5px 12px",borderRadius:3,fontSize:12}}>{r.name}{r.jyou?"（"+r.jyou+"帖）":""}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    )},
    ...(c.floors==="2階建て"?[{label:"P3 2F間取り",node:(
      <div style={{width:"420mm",height:"297mm",background:V.card,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{flex:1,background:V.card,display:"flex",flexDirection:"column",padding:"20px 32px 20px",overflow:"hidden"}}>
          <SecTitle text="間取りプラン（2階）"/>
          <div style={{background:V.secondary,borderRadius:6,overflow:"hidden",flex:1,display:"flex",flexDirection:"column",minHeight:0}}>
            <div style={{flex:1,overflow:"hidden",background:"#c5d5e5",position:"relative",minHeight:0}}>
              {floorImages[1]?<img src={floorImages[1]} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:80}}>🏠</div>}
              <div style={{position:"absolute",bottom:14,left:14,background:V.primary,padding:"6px 18px",borderRadius:3}}><span style={{color:"white",fontSize:14,fontWeight:600}}>2階</span></div>
            </div>
            <div style={{padding:"20px 24px",background:V.secondary}}>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>{f2rooms.map((r,j)=><span key={j} style={{background:V.card,color:V.fg,padding:"5px 12px",borderRadius:3,fontSize:12}}>{r.name}{r.jyou?"（"+r.jyou+"帖）":""}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    )}]:[]),
    {label:"P(n) コンセプト+ハイライト+設備",node:(
      <div style={{width:"420mm",height:"297mm",background:V.bg,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {/* P2以降ヘッダーなし */}
        <div style={{flex:1,background:V.card,display:"flex",flexDirection:"column",padding:"20px 36px 20px",gap:0,overflow:"hidden"}}>
          {c.concept&&(
            <div style={{marginBottom:14}}>
              <SecTitle text="コンセプト"/>
              <p style={{fontSize:17,lineHeight:2.1,color:V.fg,margin:0}}>{c.concept}</p>
            </div>
          )}
          {(c.highlights||[]).filter(Boolean).length>0&&(
            <div style={{marginBottom:14}}>
              <SecTitle text="デザインハイライト"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
                {(c.highlights||[]).filter(Boolean).map((h,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"10px 13px",background:V.secondary,borderRadius:4}}>
                    <div style={{width:24,height:24,minWidth:24,borderRadius:"50%",background:V.primary,color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700}}>{i+1}</div>
                    <p style={{fontSize:13,lineHeight:1.7,color:V.fg,margin:0,paddingTop:2}}>{h}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div style={{flex:1,display:"flex",flexDirection:"column",minHeight:0}}>
            <SecTitle text="標準設備・仕様"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:12,flex:1}}>
              {[{icon:"🌡",l:"断熱・気密"},{icon:"🏗",l:"構造・耐震"},{icon:"🔧",l:"設備・内装"},{icon:"⚡",l:"省エネ"}].map((cat,i)=>(
                <div key={i} style={{border:`1px solid ${V.border}`,borderRadius:5,background:V.card,padding:"16px 14px",display:"flex",flexDirection:"column"}}>
                  <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:12}}>
                    <div style={{width:34,height:34,borderRadius:4,background:V.primary+"20",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>{cat.icon}</div>
                    <h4 style={{fontSize:13,fontWeight:600,color:V.fg,margin:0}}>{cat.l}</h4>
                  </div>
                  <div style={{fontSize:11,color:V.muted}}>各種仕様</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )},
    {label:"P(n+1) 概算建築費+フッター",node:(
      <div style={{width:"420mm",height:"297mm",background:V.card,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <PhotoHDR/>
        <div style={{background:V.card,padding:"28px 36px 20px",flex:1}}>
          <SecTitle text="概算建築費"/>
          <div style={{border:`1px solid ${V.border}`,borderRadius:6,overflow:"hidden",background:V.bg}}>
            {(()=>{
              function ca(item){return item.calc_type==="unit_price"?(Number(item.unit_price)||0)*(Number(item.quantity)||1):(Number(item.amount)||0);}
              const ci=(priceItemsForPdf||[]).filter(p=>p.display_client);
              const hasPD=ci.length>0;
              const total=hasPD?ci.reduce((s,p)=>s+ca(p),0):0;
              const rows=hasPD?[...new Set(ci.map(p=>p.category))].map(cat=>({label:cat,val:ci.filter(p=>p.category===cat).reduce((s,p)=>s+ca(p),0)}))
                :[{label:"本体工事費",val:0},{label:"付帯工事費",val:0},{label:"諸費用",val:0}];
              return(<>
                {rows.map((r,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 22px",borderBottom:`1px solid ${V.border}`,background:V.bg}}>
                    <span style={{fontSize:14,fontWeight:500,color:V.fg}}>{r.label}</span>
                    <span style={{fontSize:14,fontWeight:600,color:V.fg}}>{r.val>0?"¥"+r.val.toLocaleString():"—"}</span>
                  </div>
                ))}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 22px",background:V.primary}}>
                  <span style={{fontSize:15,color:"white",fontWeight:600}}>合計金額</span>
                  <span style={{fontSize:24,color:"white",fontWeight:800}}>{total>0?"¥"+total.toLocaleString():(c.budget||"—")}</span>
                </div>
              </>);
            })()}
          </div>
          <p style={{fontSize:11,color:V.muted,marginTop:10}}>※本価格は概算です。敷地条件・仕様・法規条件により変動する場合があります。</p>
        </div>
        <div style={{background:V.card,borderTop:`1px solid ${V.border}`,padding:"24px 40px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:36,height:36,background:V.primary,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:18}}>🏠</div>
            <div><p style={{fontSize:12,color:V.muted}}>タツケン</p><p style={{fontSize:15,fontWeight:500,color:V.fg}}>Tatsuken Archi Design</p></div>
          </div>
          <div style={{textAlign:"right",fontSize:12,color:V.muted,lineHeight:1.9}}>
            <div>📍 兵庫県姫路市南条639</div><div>📞 079-280-3181</div>
          </div>
        </div>
        <div style={{background:V.bg,borderTop:`1px solid ${V.border}`,padding:"10px 40px",textAlign:"center",fontSize:10,color:V.muted}}>
          本プレゼンテーションボードの内容は企画段階のものであり、実際の仕様と異なる場合があります。
        </div>
      </div>
    )},
  ];
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(5,15,35,.90)",zIndex:600,overflowY:"auto",display:"flex",flexDirection:"column",alignItems:"center",padding:"20px 16px",fontFamily:SANS}}>
      <div style={{background:"white",borderRadius:10,padding:"16px 24px",width:"100%",maxWidth:1000,marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
        <div>
          <h2 style={{margin:0,fontSize:16,fontWeight:600,color:V.fg}}>プレゼン資料プレビュー</h2>
          <p style={{margin:"3px 0 0",fontSize:12,color:V.muted}}>A3横 / {previews.length}ページ / {customerName}様邸</p>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{padding:"8px 18px",border:`1px solid ${V.border}`,borderRadius:6,background:"white",cursor:"pointer",fontSize:13,color:V.fg}}>閉じる</button>
          <button onClick={doPrint} style={{padding:"8px 26px",background:V.primary,color:"white",border:"none",borderRadius:6,fontSize:14,fontWeight:600,cursor:"pointer"}}>📥 PDF保存 / 印刷</button>
        </div>
      </div>
      <div style={{background:"rgba(30,58,95,.2)",border:"1px solid rgba(100,160,230,.3)",borderRadius:7,padding:"9px 16px",width:"100%",maxWidth:1000,marginBottom:14,fontSize:12,color:"#90c0f0",flexShrink:0}}>
        💡 「PDF保存 / 印刷」→ 新ウィンドウ → 用紙 <b>A3</b>・向き <b>横</b>・余白 <b>なし</b>・「PDFに保存」
      </div>
      <div style={{display:"flex",gap:16,overflowX:"auto",padding:"4px 4px 14px",width:"100%",maxWidth:1000,flexShrink:0}}>
        {previews.map((page,i)=>(
          <div key={i} style={{flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
            <div style={{fontSize:11,color:"rgba(255,255,255,.65)"}}>{page.label}</div>
            <div style={{width:PW+"px",height:PH+"px",overflow:"hidden",borderRadius:6,border:"1px solid rgba(255,255,255,.2)",background:V.bg}}>
              <div style={{transform:`scale(${SCALE})`,transformOrigin:"top left",pointerEvents:"none"}}>{page.node}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{height:16}}/>
    </div>
  );
}



// ══════════════════════════════════════════════════════════
// 金額管理コンポーネント
// ══════════════════════════════════════════════════════════

const PRICE_CATEGORIES = ["建物本体","付帯工事","外構","カーテン","エアコン","TVアンテナ","地盤改良工事","オプション","設計申請","その他"];
const CALC_TYPES = [{v:"fixed",l:"固定金額"},{v:"unit_price",l:"数量×単価"},{v:"differential",l:"標準差額"},{v:"manual",l:"手入力"}];

const EMPTY_PRICE_ITEM = {
  category:"建物本体", name:"", calc_type:"fixed",
  amount:0, unit_price:0, quantity:1,
  display_client:true, display_internal:true,
  sort_order:0, note:"", valid_from:"", valid_to:""
};

function PriceAdmin({config, priceItems, setPriceItems}) {
  const [editItem, setEditItem] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const [delConfirm, setDelConfirm] = React.useState(null);
  const inp = {padding:"7px 10px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:13,width:"100%",boxSizing:"border-box"};
  const sel = {...inp};

  function openNew(cat) {
    setEditItem({...EMPTY_PRICE_ITEM, category:cat||"建物本体", sort_order:priceItems.filter(p=>p.category===(cat||"建物本体")).length*10});
  }
  function openEdit(item) { setEditItem({...item}); }

  async function save() {
    if(!editItem.name.trim()){alert("項目名を入力してください");return;}
    setSaving(true);
    try {
      const saved = await sbUpsertPriceItem(config.url,config.key,editItem);
      if(editItem.id) {
        setPriceItems(prev=>prev.map(p=>p.id===saved.id?saved:p));
      } else {
        setPriceItems(prev=>[...prev,saved]);
      }
      setEditItem(null);
    } catch(e){alert("保存失敗: "+e.message);}
    finally{setSaving(false);}
  }

  async function del(id) {
    try{await sbDeletePriceItem(config.url,config.key,id);setPriceItems(prev=>prev.filter(p=>p.id!==id));setDelConfirm(null);}
    catch(e){alert("削除失敗: "+e.message);}
  }

  // カテゴリ別に集計
  const grouped = PRICE_CATEGORIES.reduce((acc,cat)=>{
    const items = priceItems.filter(p=>p.category===cat);
    if(items.length>0) acc[cat]=items;
    return acc;
  },{});
  // 登録済みでないカテゴリも
  const allCats = [...new Set([...PRICE_CATEGORIES,...priceItems.map(p=>p.category)])];

  function calcAmount(item) {
    if(item.calc_type==="unit_price") return (Number(item.unit_price)||0)*(Number(item.quantity)||1);
    return Number(item.amount)||0;
  }
  const totalClient = priceItems.filter(p=>p.display_client).reduce((s,p)=>s+calcAmount(p),0);

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
        <div>
          <h2 style={{margin:"0 0 4px",fontSize:20}}>金額内訳の管理</h2>
          <div style={{fontSize:13,color:"#8a7a6a"}}>お客様表示合計: <strong>¥{totalClient.toLocaleString()}</strong></div>
        </div>
        <button onClick={()=>openNew()} style={{padding:"9px 20px",background:"#1e3a5f",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>＋ 項目追加</button>
      </div>

      {/* Supabaseテーブル作成SQL案内 */}
      {priceItems.length===0&&(
        <div style={{background:"#f0f4ff",border:"1px solid #c0d0f0",borderRadius:8,padding:"14px 18px",marginBottom:20,fontSize:12,color:"#3a5a8a"}}>
          <strong>📋 初回セットアップ</strong>: SupabaseのSQL Editorで以下を実行してください:<br/>
          <code style={{display:"block",marginTop:8,padding:"8px",background:"white",borderRadius:4,fontSize:11,whiteSpace:"pre",overflowX:"auto"}}>
{`-- 既にテーブルがある場合はこちらを実行:
ALTER TABLE price_items ADD COLUMN IF NOT EXISTS case_id TEXT;

-- 新規作成の場合:
CREATE TABLE price_items (
  id BIGSERIAL PRIMARY KEY,
  category TEXT NOT NULL DEFAULT '建物本体',
  name TEXT NOT NULL,
  calc_type TEXT DEFAULT 'fixed',
  amount NUMERIC DEFAULT 0,
  unit_price NUMERIC DEFAULT 0,
  quantity NUMERIC DEFAULT 1,
  display_client BOOLEAN DEFAULT true,
  display_internal BOOLEAN DEFAULT true,
  sort_order INT DEFAULT 0,
  note TEXT DEFAULT '',
  valid_from DATE,
  valid_to DATE,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE price_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON price_items FOR ALL USING (true) WITH CHECK (true);`}
          </code>
        </div>
      )}

      {/* カテゴリ別リスト */}
      {allCats.map(cat=>{
        const items = priceItems.filter(p=>p.category===cat);
        if(items.length===0&&!PRICE_CATEGORIES.includes(cat)) return null;
        const catTotal = items.filter(p=>p.display_client).reduce((s,p)=>s+calcAmount(p),0);
        return(
          <div key={cat} style={{background:"white",borderRadius:10,border:"1px solid #e8e2d8",marginBottom:14,overflow:"hidden"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",background:"#f5f0e8",borderBottom:"1px solid #e8e2d8"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontWeight:700,fontSize:14}}>{cat}</span>
                <span style={{fontSize:12,color:"#8a7a6a"}}>{items.length}項目</span>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                {catTotal>0&&<span style={{fontSize:13,fontWeight:700,color:"#1a1612"}}>¥{catTotal.toLocaleString()}</span>}
                <button onClick={()=>openNew(cat)} style={{padding:"4px 12px",border:"1px solid #c9b89a",borderRadius:5,background:"white",cursor:"pointer",fontSize:12,color:"#6a5a4a"}}>＋ 追加</button>
              </div>
            </div>
            {items.length===0?(
              <div style={{padding:"12px 16px",fontSize:12,color:"#b0a090"}}>項目なし</div>
            ):(
              <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
                <thead><tr style={{background:"#faf8f5"}}>
                  {["項目名","計算方式","金額","お客様表示","社内表示","操作"].map(h=>(
                    <th key={h} style={{padding:"7px 10px",textAlign:"left",color:"#8a7a6a",fontWeight:600,borderBottom:"1px solid #e8e2d8"}}>{h}</th>
                  ))}
                </tr></thead>
                <tbody>
                  {items.sort((a,b)=>a.sort_order-b.sort_order).map(item=>(
                    <tr key={item.id} style={{borderBottom:"1px solid #f0ebe0"}}>
                      <td style={{padding:"8px 10px",fontWeight:500}}>{item.name}</td>
                      <td style={{padding:"8px 10px",color:"#8a7a6a"}}>{CALC_TYPES.find(c=>c.v===item.calc_type)?.l||item.calc_type}</td>
                      <td style={{padding:"8px 10px",fontWeight:600}}>¥{calcAmount(item).toLocaleString()}</td>
                      <td style={{padding:"8px 10px",textAlign:"center"}}>
                        <span style={{background:item.display_client?"#d4edda":"#f8d7da",color:item.display_client?"#155724":"#721c24",padding:"2px 8px",borderRadius:10,fontSize:11}}>
                          {item.display_client?"表示":"非表示"}
                        </span>
                      </td>
                      <td style={{padding:"8px 10px",textAlign:"center"}}>
                        <span style={{background:item.display_internal?"#cce5ff":"#f8d7da",color:item.display_internal?"#004085":"#721c24",padding:"2px 8px",borderRadius:10,fontSize:11}}>
                          {item.display_internal?"表示":"非表示"}
                        </span>
                      </td>
                      <td style={{padding:"8px 10px"}}>
                        <div style={{display:"flex",gap:5}}>
                          <button onClick={()=>openEdit(item)} style={{padding:"3px 10px",border:"1px solid #c9b89a",borderRadius:4,background:"white",cursor:"pointer",fontSize:11}}>編集</button>
                          <button onClick={()=>setDelConfirm(item.id)} style={{padding:"3px 8px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:11}}>削除</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}

      {/* 編集モーダル */}
      {editItem&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300}}>
          <div style={{background:"white",borderRadius:12,padding:"28px 32px",width:540,maxHeight:"90vh",overflowY:"auto"}}>
            <h3 style={{margin:"0 0 20px",fontSize:17}}>{editItem.id?"項目を編集":"新規項目を追加"}</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div style={{gridColumn:"1/-1"}}>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>項目名 *</label>
                <input value={editItem.name} onChange={e=>setEditItem(p=>({...p,name:e.target.value}))} style={inp} placeholder="例: 木造軸組工法　本体工事"/>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>カテゴリ</label>
                <select value={editItem.category} onChange={e=>setEditItem(p=>({...p,category:e.target.value}))} style={sel}>
                  {PRICE_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>計算方式</label>
                <select value={editItem.calc_type} onChange={e=>setEditItem(p=>({...p,calc_type:e.target.value}))} style={sel}>
                  {CALC_TYPES.map(c=><option key={c.v} value={c.v}>{c.l}</option>)}
                </select>
              </div>
              {editItem.calc_type==="unit_price"?(
                <>
                  <div>
                    <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>単価（円）</label>
                    <input type="number" value={editItem.unit_price} onChange={e=>setEditItem(p=>({...p,unit_price:Number(e.target.value)}))} style={inp}/>
                  </div>
                  <div>
                    <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>数量</label>
                    <input type="number" value={editItem.quantity} onChange={e=>setEditItem(p=>({...p,quantity:Number(e.target.value)}))} style={inp}/>
                  </div>
                </>
              ):(
                <div style={{gridColumn:"1/-1"}}>
                  <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>金額（円）</label>
                  <input type="number" value={editItem.amount} onChange={e=>setEditItem(p=>({...p,amount:Number(e.target.value)}))} style={inp} placeholder="例: 25000000"/>
                </div>
              )}
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>表示順</label>
                <input type="number" value={editItem.sort_order} onChange={e=>setEditItem(p=>({...p,sort_order:Number(e.target.value)}))} style={inp}/>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8,justifyContent:"flex-end"}}>
                <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"}}>
                  <input type="checkbox" checked={editItem.display_client} onChange={e=>setEditItem(p=>({...p,display_client:e.target.checked}))}/>
                  お客様に表示
                </label>
                <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"}}>
                  <input type="checkbox" checked={editItem.display_internal} onChange={e=>setEditItem(p=>({...p,display_internal:e.target.checked}))}/>
                  社内のみ表示
                </label>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>有効開始日</label>
                <input type="date" value={editItem.valid_from||""} onChange={e=>setEditItem(p=>({...p,valid_from:e.target.value}))} style={inp}/>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>有効終了日</label>
                <input type="date" value={editItem.valid_to||""} onChange={e=>setEditItem(p=>({...p,valid_to:e.target.value}))} style={inp}/>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:4}}>備考</label>
                <input value={editItem.note||""} onChange={e=>setEditItem(p=>({...p,note:e.target.value}))} style={inp} placeholder="社内メモ"/>
              </div>
            </div>
            <div style={{padding:"10px 14px",background:"#f5f0e8",borderRadius:6,fontSize:13,marginBottom:16,color:"#6a5a4a"}}>
              <strong>計算金額プレビュー:</strong> ¥{(editItem.calc_type==="unit_price"?(Number(editItem.unit_price)||0)*(Number(editItem.quantity)||1):(Number(editItem.amount)||0)).toLocaleString()}
            </div>
            <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
              <button onClick={()=>setEditItem(null)} style={{padding:"9px 20px",border:"1px solid #d4cfc5",borderRadius:7,background:"white",cursor:"pointer",fontSize:13}}>キャンセル</button>
              <button onClick={save} disabled={saving} style={{padding:"9px 24px",background:"#1e3a5f",color:"white",border:"none",borderRadius:7,fontSize:14,fontWeight:700,cursor:saving?"not-allowed":"pointer"}}>
                {saving?"保存中...":"保存"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 削除確認 */}
      {delConfirm&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300}}>
          <div style={{background:"white",borderRadius:12,padding:"28px 32px",textAlign:"center",maxWidth:300}}>
            <div style={{fontSize:32,marginBottom:10}}>🗑️</div>
            <h3 style={{margin:"0 0 8px"}}>削除しますか？</h3>
            <p style={{color:"#6a5a4a",fontSize:13,margin:"0 0 20px"}}>この操作は取り消せません。</p>
            <div style={{display:"flex",gap:10,justifyContent:"center"}}>
              <button onClick={()=>setDelConfirm(null)} style={{padding:"8px 18px",border:"1px solid #d4cfc5",borderRadius:6,background:"white",cursor:"pointer"}}>キャンセル</button>
              <button onClick={()=>del(delConfirm)} style={{padding:"8px 18px",background:"#c0392b",color:"white",border:"none",borderRadius:6,cursor:"pointer",fontWeight:700}}>削除する</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── 事例専用金額エディタ（管理フォーム内） ────────────────────
function CasePriceEditor({config, caseId, priceItems, setPriceItems}) {
  const [editItem, setEditItem] = React.useState(null);
  const [saving, setSaving] = React.useState(false);
  const inp = {padding:"7px 10px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:13,width:"100%",boxSizing:"border-box"};
  const sel = {...inp};

  // この事例に紐づく項目
  const caseId_str = caseId ? String(caseId) : null;
  const caseItems = priceItems.filter(p=>String(p.case_id)===caseId_str);

  function calcAmt(item){ return item.calc_type==="unit_price"?(Number(item.unit_price)||0)*(Number(item.quantity)||1):(Number(item.amount)||0); }
  const total = caseItems.filter(p=>p.display_client).reduce((s,p)=>s+calcAmt(p),0);

  function openNew() {
    setEditItem({category:"建物本体",name:"",calc_type:"fixed",amount:0,unit_price:0,quantity:1,display_client:true,display_internal:true,sort_order:caseItems.length*10,note:"",case_id:caseId_str});
  }

  async function save() {
    if(!editItem.name.trim()){alert("項目名を入力してください");return;}
    if(!caseId){alert("先に事例を保存してから金額を登録してください");return;}
    if(!config?.url||!config?.key){alert("設定エラー: Supabase接続情報がありません");return;}
    setSaving(true);
    try {
      // case_idを文字列として確実に設定
      const item = {...editItem, case_id:String(caseId)};
      // amountを確実に数値に
      if(item.calc_type!=="unit_price"){item.amount=Number(item.amount)||0;}
      console.log("Saving price item:", item);
      const saved = await sbUpsertPriceItem(config.url,config.key,item);
      console.log("Saved:", saved);
      if(!saved){throw new Error("保存結果が空です");}
      if(editItem.id){setPriceItems(prev=>prev.map(p=>p.id===saved.id?saved:p));}
      else{setPriceItems(prev=>[...prev,saved]);}
      // 保存後に全件再読み込みして確実に反映
      sbGetPriceItems(config.url,config.key).then(all=>setPriceItems(all)).catch(()=>{});
      setEditItem(null);
    } catch(e){
      console.error("Price save error:", e);
      alert("保存失敗: "+e.message+" ※SupabaseのSQL Editor: ALTER TABLE price_items ADD COLUMN IF NOT EXISTS case_id TEXT;");
    }
    finally{setSaving(false);}
  }

  async function del(id) {
    if(!window.confirm("削除しますか？"))return;
    try{await sbDeletePriceItem(config.url,config.key,id);setPriceItems(prev=>prev.filter(p=>p.id!==id));}
    catch(e){alert("削除失敗: "+e.message);}
  }

  if(!caseId) return(
    <div style={{padding:"12px 14px",background:"#fff3cd",borderRadius:7,fontSize:12,color:"#856404",border:"1px solid #ffc107"}}>
      💡 まず右上の「登録する」ボタンで事例を保存してください。保存後に金額を登録できます。
    </div>
  );

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <div style={{fontSize:13,color:"#3a3028"}}>
          合計: <strong>¥{total.toLocaleString()}</strong>
          <span style={{fontSize:11,color:"#8a7a6a",marginLeft:8}}>（お客様表示分）</span>
        </div>
        <button onClick={openNew} style={{padding:"6px 14px",background:"#1e3a5f",color:"white",border:"none",borderRadius:6,fontSize:12,cursor:"pointer",fontWeight:700}}>＋ 追加</button>
      </div>

      {caseItems.length===0?(
        <div style={{padding:"12px",background:"#faf8f5",borderRadius:6,fontSize:12,color:"#a89a8a",textAlign:"center"}}>まだ金額項目がありません</div>
      ):(
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,marginBottom:8}}>
          <thead><tr style={{background:"#f5f0e8"}}>
            {["カテゴリ","項目名","金額","表示","操作"].map(h=>(
              <th key={h} style={{padding:"6px 8px",textAlign:"left",color:"#8a7a6a",fontWeight:600,borderBottom:"1px solid #e8e2d8"}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {caseItems.sort((a,b)=>a.sort_order-b.sort_order).map(item=>(
              <tr key={item.id} style={{borderBottom:"1px solid #f0ebe0"}}>
                <td style={{padding:"6px 8px",color:"#8a7a6a"}}>{item.category}</td>
                <td style={{padding:"6px 8px",fontWeight:500}}>{item.name}</td>
                <td style={{padding:"6px 8px",fontWeight:600}}>¥{calcAmt(item).toLocaleString()}</td>
                <td style={{padding:"6px 8px",textAlign:"center"}}>
                  <span style={{background:item.display_client?"#d4edda":"#f8d7da",color:item.display_client?"#155724":"#721c24",padding:"2px 7px",borderRadius:9,fontSize:10}}>
                    {item.display_client?"表示":"非表示"}
                  </span>
                </td>
                <td style={{padding:"6px 8px"}}>
                  <div style={{display:"flex",gap:4}}>
                    <button onClick={()=>setEditItem({...item})} style={{padding:"2px 8px",border:"1px solid #c9b89a",borderRadius:4,background:"white",cursor:"pointer",fontSize:11}}>編集</button>
                    <button onClick={()=>del(item.id)} style={{padding:"2px 7px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:11}}>削除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* 編集モーダル */}
      {editItem&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400}}>
          <div style={{background:"white",borderRadius:12,padding:"24px 28px",width:480,maxHeight:"85vh",overflowY:"auto"}}>
            <h3 style={{margin:"0 0 16px",fontSize:16}}>{editItem.id?"金額項目を編集":"金額項目を追加"}</h3>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
              <div style={{gridColumn:"1/-1"}}>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>項目名 *</label>
                <input value={editItem.name} onChange={e=>setEditItem(p=>({...p,name:e.target.value}))} style={inp} placeholder="例: 木造軸組工法 本体工事"/>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>カテゴリ</label>
                <select value={editItem.category} onChange={e=>setEditItem(p=>({...p,category:e.target.value}))} style={sel}>
                  {["建物本体","付帯工事","外構","カーテン","エアコン","TVアンテナ","地盤改良工事","オプション","設計申請","その他"].map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>計算方式</label>
                <select value={editItem.calc_type} onChange={e=>setEditItem(p=>({...p,calc_type:e.target.value}))} style={sel}>
                  <option value="fixed">固定金額</option>
                  <option value="unit_price">数量×単価</option>
                  <option value="manual">手入力</option>
                </select>
              </div>
              {editItem.calc_type==="unit_price"?(
                <>
                  <div>
                    <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>単価（円）</label>
                    <input type="number" value={editItem.unit_price} onChange={e=>setEditItem(p=>({...p,unit_price:Number(e.target.value)}))} style={inp}/>
                  </div>
                  <div>
                    <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>数量</label>
                    <input type="number" step="0.1" value={editItem.quantity} onChange={e=>setEditItem(p=>({...p,quantity:Number(e.target.value)}))} style={inp}/>
                  </div>
                </>
              ):(
                <div style={{gridColumn:"1/-1"}}>
                  <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>金額（円）</label>
                  <input type="number" value={editItem.amount} onChange={e=>setEditItem(p=>({...p,amount:Number(e.target.value)}))} style={inp} placeholder="例: 25000000"/>
                </div>
              )}
              <div>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>表示順</label>
                <input type="number" value={editItem.sort_order} onChange={e=>setEditItem(p=>({...p,sort_order:Number(e.target.value)}))} style={inp}/>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8,justifyContent:"flex-end"}}>
                <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"}}>
                  <input type="checkbox" checked={editItem.display_client} onChange={e=>setEditItem(p=>({...p,display_client:e.target.checked}))}/>
                  お客様に表示
                </label>
                <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer"}}>
                  <input type="checkbox" checked={editItem.display_internal} onChange={e=>setEditItem(p=>({...p,display_internal:e.target.checked}))}/>
                  社内のみ表示
                </label>
              </div>
              <div style={{gridColumn:"1/-1"}}>
                <label style={{display:"block",fontSize:11,color:"#8a7a6a",marginBottom:3}}>備考</label>
                <input value={editItem.note||""} onChange={e=>setEditItem(p=>({...p,note:e.target.value}))} style={inp} placeholder="社内メモ"/>
              </div>
            </div>
            <div style={{padding:"8px 12px",background:"#f5f0e8",borderRadius:5,fontSize:12,marginBottom:14,color:"#6a5a4a"}}>
              金額: ¥{(editItem.calc_type==="unit_price"?(Number(editItem.unit_price)||0)*(Number(editItem.quantity)||1):(Number(editItem.amount)||0)).toLocaleString()}
            </div>
            <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
              <button onClick={()=>setEditItem(null)} style={{padding:"8px 16px",border:"1px solid #d4cfc5",borderRadius:6,background:"white",cursor:"pointer",fontSize:13}}>キャンセル</button>
              <button onClick={save} disabled={saving} style={{padding:"8px 20px",background:"#1e3a5f",color:"white",border:"none",borderRadius:6,fontSize:13,fontWeight:700,cursor:saving?"not-allowed":"pointer"}}>
                {saving?"保存中...":"保存"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



// ══════════════════════════════════════════════════════════
// その他費用計算コンポーネント
// ══════════════════════════════════════════════════════════
// ── OtherCosts共通定数 ────────────────────────────────────
const OC_V={fg:"#252d3d",primary:"#1e3a5f",secondary:"#edf0f5",muted:"#5c6b7a",border:"#d0d8e4",card:"#ffffff",bg:"#f5f7fa"};

function OCSel({value,onChange,opts}){
  return(<select value={value} onChange={e=>onChange(Number(e.target.value))}
    style={{padding:"7px 10px",border:`1px solid ${OC_V.border}`,borderRadius:5,fontSize:13,background:"white",width:"100%"}}>
    {opts.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
  </select>);
}
function OCInp({value,onChange,placeholder=""}){
  return(<input type="text" inputMode="numeric" value={value}
    onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"");onChange(v);}}
    placeholder={placeholder}
    style={{padding:"7px 10px",border:`1px solid ${OC_V.border}`,borderRadius:5,fontSize:13,
      background:"white",width:"100%",boxSizing:"border-box"}}/>);
}
function OCRow({label,amt,children}){
  const nv=Number(amt)||0;
  return(
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",
      padding:"10px 0",borderBottom:`1px solid ${OC_V.border}50`,gap:12}}>
      <div style={{fontSize:13,color:OC_V.fg,flex:"0 0 auto",maxWidth:"55%"}}>{label}</div>
      <div style={{flex:"0 0 200px",minWidth:0}}>
        {children}
        {nv>0&&<div style={{fontSize:11,color:OC_V.muted,marginTop:3,textAlign:"right"}}>¥{nv.toLocaleString()}</div>}
      </div>
    </div>
  );
}
function OCSubTotal({label,total}){
  return(
    <div style={{display:"flex",justifyContent:"space-between",padding:"12px 16px",
      background:OC_V.primary+"18",borderRadius:6,marginTop:12}}>
      <span style={{fontSize:13,fontWeight:700,color:OC_V.primary}}>{label}</span>
      <span style={{fontSize:15,fontWeight:800,color:OC_V.primary}}>¥{total.toLocaleString()}</span>
    </div>
  );
}

// ── 土地代金入力セクション ─────────────────────────────────
function LandPriceSection({landPrice='', onChange}) {
  const V = OC_V;
  const SANS = "'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif";
  const SERIF = "Georgia,'Noto Serif JP',serif";
  const nv = Number(landPrice)||0;
  return(
    <section style={{background:V.card,padding:"28px 32px",fontFamily:SANS,borderTop:`1px solid ${V.border}`}}>
      <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:20}}>
        <h3 style={{fontFamily:SERIF,fontSize:20,fontWeight:500,color:V.fg,margin:0,whiteSpace:"nowrap"}}>土地代金</h3>
        <div style={{flex:1,height:1,background:V.border}}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,alignItems:"end"}}>
        <div>
          <label style={{display:"block",fontSize:12,color:V.muted,marginBottom:6}}>土地代金（円）</label>
          <input type="text" inputMode="numeric" value={landPrice}
            onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"");onChange(v);}}
            placeholder="例: 15000000"
            style={{width:"100%",padding:"10px 14px",border:`2px solid ${nv>0?V.primary:V.border}`,
              borderRadius:7,fontSize:16,boxSizing:"border-box",
              outline:"none",transition:"border-color .15s"}}/>
          {nv>0&&<div style={{fontSize:12,color:V.muted,marginTop:5}}>
            約 {Math.round(nv/10000).toLocaleString()}万円
          </div>}
        </div>
        <div style={{background:V.secondary,borderRadius:8,padding:"16px 20px"}}>
          <div style={{fontSize:11,color:V.muted,marginBottom:4}}>入力中の土地代金</div>
          <div style={{fontSize:24,fontWeight:800,color:nv>0?V.primary:V.muted}}>
            {nv>0 ? `¥${nv.toLocaleString()}` : "未入力"}
          </div>
          <div style={{fontSize:11,color:V.muted,marginTop:4}}>
            ※その他費用の土地・諸費用タブと連動しています
          </div>
        </div>
      </div>
    </section>
  );
}

function OCLoanCalc({basePriceTotal=0, otherTotal=0, landPrice=0}) {
  const [loanRate,  setLoanRate]  = React.useState(1.5);
  const [loanYears, setLoanYears] = React.useState(35);
  const [downPay,   setDownPay]   = React.useState("");
  const V = OC_V;
  const SANS = "'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif";

  const combined = basePriceTotal + landPrice + otherTotal;
  // 100万単位で切り上げ
  const roundedUp = combined>0 ? Math.ceil(combined/1000000)*1000000 : 0;
  const loanBase = Math.max(0, roundedUp - (Number(downPay)||0)*10000);
  const monthRate = loanRate/100/12;
  const months = loanYears*12;
  const [bonusTimes, setBonusTimes] = React.useState(2); // 年2回
  const [bonusAmt,   setBonusAmt]   = React.useState(""); // 1回あたり手入力
  // ボーナス分を除いた毎月元利均等
  const bonusAnnual = (Number(bonusAmt)||0) * bonusTimes;
  const bonusTotal = bonusAnnual * loanYears;
  const loanBaseAdj = Math.max(0, loanBase - bonusTotal);
  const monthly = loanBaseAdj>0&&monthRate>0
    ? Math.round(loanBaseAdj*(monthRate*Math.pow(1+monthRate,months))/(Math.pow(1+monthRate,months)-1))
    : loanBaseAdj>0 ? Math.round(loanBaseAdj/months) : 0;

  if(combined===0) return null;

  return(
    <div style={{marginTop:20,fontFamily:SANS}}>
      {/* 合計表示 */}
      <div style={{background:V.secondary,borderRadius:8,padding:"16px 20px",marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:6}}>
          <span style={{fontSize:13,color:V.muted}}>本体価格</span>
          <span style={{fontSize:14,fontWeight:600,color:V.fg}}>¥{basePriceTotal.toLocaleString()}</span>
        </div>
        {landPrice>0&&(
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:6}}>
            <span style={{fontSize:13,color:V.muted}}>土地代金</span>
            <span style={{fontSize:14,fontWeight:600,color:V.fg}}>¥{landPrice.toLocaleString()}</span>
          </div>
        )}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:8,paddingBottom:8,borderBottom:`1px solid ${V.border}`}}>
          <span style={{fontSize:13,color:V.muted}}>その他費用（諸経費）</span>
          <span style={{fontSize:14,fontWeight:600,color:V.fg}}>¥{otherTotal.toLocaleString()}</span>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:6}}>
          <span style={{fontSize:14,fontWeight:700,color:V.fg}}>合計金額</span>
          <span style={{fontSize:18,fontWeight:800,color:V.primary}}>¥{combined.toLocaleString()}</span>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline"}}>
          <span style={{fontSize:12,color:V.muted}}>借入額（100万単位切り上げ）</span>
          <span style={{fontSize:16,fontWeight:700,color:V.primary}}>¥{roundedUp.toLocaleString()}</span>
        </div>
      </div>

      {/* ローン試算 */}
      <div style={{background:V.secondary,borderRadius:8,padding:"18px 20px"}}>
        <div style={{fontSize:14,fontWeight:700,color:V.fg,marginBottom:14}}>🏦 月々の返済目安</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:10}}>
          <div>
            <label style={{display:"block",fontSize:11,color:V.muted,marginBottom:4}}>頭金（万円）</label>
            <input type="text" inputMode="numeric" value={downPay}
              onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"");setDownPay(v);}}
              placeholder="0"
              style={{width:"100%",padding:"7px 10px",border:`1px solid ${V.border}`,borderRadius:5,fontSize:13,boxSizing:"border-box"}}/>
          </div>
          <div>
            <label style={{display:"block",fontSize:11,color:V.muted,marginBottom:4}}>金利（%）</label>
            <input type="number" step="0.001" value={loanRate}
              onChange={e=>setLoanRate(Number(e.target.value))}
              style={{width:"100%",padding:"7px 10px",border:`1px solid ${V.border}`,borderRadius:5,fontSize:13}}/>
          </div>
          <div>
            <label style={{display:"block",fontSize:11,color:V.muted,marginBottom:4}}>返済年数</label>
            <select value={loanYears} onChange={e=>setLoanYears(Number(e.target.value))}
              style={{width:"100%",padding:"7px 10px",border:`1px solid ${V.border}`,borderRadius:5,fontSize:13}}>
              {[10,15,20,25,30,35,40,45,50].map(y=><option key={y} value={y}>{y}年</option>)}
            </select>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          <div>
            <label style={{display:"block",fontSize:11,color:V.muted,marginBottom:4}}>ボーナス払い（1回あたり・円）</label>
            <input type="text" inputMode="numeric" value={bonusAmt}
              onChange={e=>{const v=e.target.value.replace(/[^0-9]/g,"");setBonusAmt(v);}}
              placeholder="例: 100000（0なら毎月のみ）"
              style={{width:"100%",padding:"7px 10px",border:`1px solid ${V.border}`,borderRadius:5,fontSize:13,boxSizing:"border-box"}}/>
          </div>
          <div>
            <label style={{display:"block",fontSize:11,color:V.muted,marginBottom:4}}>ボーナス回数（年）</label>
            <select value={bonusTimes} onChange={e=>setBonusTimes(Number(e.target.value))}
              style={{width:"100%",padding:"7px 10px",border:`1px solid ${V.border}`,borderRadius:5,fontSize:13}}>
              <option value={1}>年1回</option>
              <option value={2}>年2回（夏・冬）</option>
            </select>
          </div>
        </div>
        {monthly>0&&(
          <div style={{background:V.primary,borderRadius:7,padding:"16px 20px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginBottom:4}}>月々返済目安</div>
              <div style={{fontSize:30,fontWeight:800,color:"white"}}>¥{monthly.toLocaleString()}<span style={{fontSize:14,fontWeight:400}}>/ 月</span></div>
            </div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.5)",textAlign:"right"}}>
              借入: ¥{loanBase.toLocaleString()}<br/>
              金利{loanRate}% · {loanYears}年
            </div>
          </div>
        )}
        <div style={{marginTop:10,fontSize:11,color:V.muted}}>※金利・借入条件・諸費用により実際の返済額は異なります</div>
      </div>
    </div>
  );
}

function OtherCosts({basePriceTotal=0, landPrice='', onLandPriceChange=null}) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState("futai");

  // ── 付帯工事 ── 初期値設定
  const [gaiko,      setGaiko]      = React.useState(2000000);
  const [curtain,    setCurtain]    = React.useState(300000);
  const [aircon,     setAircon]     = React.useState(500000);
  const [antenna,    setAntenna]    = React.useState(100000);
  const [jiban,      setJiban]      = React.useState(800000);
  const [futaiOther, setFutaiOther] = React.useState("");

  // ── 土地・諸費用 ──
  // landPriceは外部から管理（概算建築費と合計するため）
  const [brokerAmt,  setBrokerAmt]  = React.useState(""); // 手入力
  const [landTax,    setLandTax]    = React.useState("");
  const [fixedTax,   setFixedTax]   = React.useState("");
  const [waterFee,   setWaterFee]   = React.useState("");
  const [sewerFee,   setSewerFee]   = React.useState("");
  const [stamp,      setStamp]      = React.useState(0); // 選択

  // ── 銀行諸費用 ── (登記費用もここへ)
  const [bankFee,    setBankFee]    = React.useState("55000");
  const [bankStamp,  setBankStamp]  = React.useState("20200");
  const [guarantee,  setGuarantee]  = React.useState("800000");
  const [tsunagi,    setTsunagi]    = React.useState("300000");
  const [insurance,  setInsurance]  = React.useState(250000);
  const [regTransfer,setRegTransfer]= React.useState(150000);
  const [regBuild,   setRegBuild]   = React.useState(200000);
  const [regMortgage,setRegMortgage]= React.useState(150000);
  const [regOther,   setRegOther]   = React.useState("");

  const V=OC_V;
  const SANS="'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif";
  const SERIF="Georgia,'Noto Serif JP',serif";
  const Sel=OCSel; const Inp=OCInp; const Row=OCRow; const SubTotal=OCSubTotal;

  const n = v => Number(v)||0;
  const futaiTotal  = gaiko+curtain+aircon+antenna+jiban+n(futaiOther);
  const landTotal   = n(brokerAmt)+n(landTax)+n(fixedTax)+n(waterFee)+n(sewerFee)+stamp; // 土地代金は除く（上の入力欄で管理）
  const regTotal    = regTransfer+regBuild+regMortgage+n(regOther);
  const bankTotal   = n(bankFee)+n(bankStamp)+n(guarantee)+n(tsunagi)+insurance+regTotal;
  const grandTotal  = futaiTotal+landTotal+bankTotal;

  const tabs=[{k:"futai",l:"付帯工事"},{k:"land",l:"土地関連費用"},{k:"bank",l:"銀行諸費用"}];
  const stampOpts=[{v:0,l:"0円"},{v:200,l:"200円"},{v:500,l:"500円"},{v:1000,l:"1,000円"},
    {v:5000,l:"5,000円"},{v:10000,l:"10,000円"}];
  const regOpts=[{v:0,l:"0円（含まない）"},...[5,10,15,20,25,30,35,40,45,50].map(n=>({v:n*10000,l:`${n}万円`}))];

  return(
    <section style={{background:V.card,padding:"32px 32px",fontFamily:SANS,borderTop:`1px solid ${V.border}`}}>
      {/* その他費用ヘッダー */}
      <div>
        <button onClick={()=>setOpen(!open)}
          style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",
            background:"none",border:"none",cursor:"pointer",padding:0,marginBottom:open?20:0}}>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <h3 style={{fontFamily:SERIF,fontSize:20,fontWeight:500,color:V.fg,margin:0}}>その他費用の目安</h3>
            <div style={{height:1,width:60,background:V.border}}/>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            {grandTotal>0&&!open&&<span style={{fontSize:14,fontWeight:700,color:V.primary}}>合計 ¥{grandTotal.toLocaleString()}</span>}
            <span style={{fontSize:20,color:V.muted}}>{open?"▲":"▼"}</span>
          </div>
        </button>
      </div>

      {open&&(
        <>
          {/* タブ */}
          <div style={{display:"flex",gap:0,borderBottom:`2px solid ${V.border}`,marginBottom:20}}>
            {tabs.map(t=>(
              <button key={t.k} onClick={()=>setTab(t.k)}
                style={{padding:"9px 22px",border:"none",background:"transparent",cursor:"pointer",
                  fontSize:13,fontWeight:tab===t.k?700:400,color:tab===t.k?V.primary:V.muted,
                  borderBottom:tab===t.k?`3px solid ${V.primary}`:"3px solid transparent",marginBottom:-2}}>
                {t.l}
              </button>
            ))}
          </div>

          {/* 付帯工事 */}
          {tab==="futai"&&(
            <div>
              <Row label="外構工事" amt={gaiko}>
                <Sel value={gaiko} onChange={setGaiko} opts={[{v:0,l:"0万円（含まない）"},...[10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250,260,270,280,290,300,350,400,450,500].map(n=>({v:n*10000,l:`${n}万円`}))]}/>
              </Row>
              <Row label="カーテン・ブラインド" amt={curtain}>
                <Sel value={curtain} onChange={setCurtain} opts={[{v:0,l:"0万円（含まない）"},...[5,10,15,20,25,30,35,40,45,50].map(n=>({v:n*10000,l:`${n}万円`}))]}/>
              </Row>
              <Row label="エアコン" amt={aircon}>
                <Sel value={aircon} onChange={setAircon} opts={[{v:0,l:"0万円（含まない）"},...[10,20,30,40,50,60,70,80,90,100].map(n=>({v:n*10000,l:`${n}万円`}))]}/>
              </Row>
              <Row label="TVアンテナ" amt={antenna}>
                <Sel value={antenna} onChange={setAntenna} opts={[{v:0,l:"なし（0円）"},{v:100000,l:"10万円"}]}/>
              </Row>
              <Row label="地盤改良工事" amt={jiban}>
                <Sel value={jiban} onChange={setJiban} opts={[{v:0,l:"0万円（不要）"},...[10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,170,180,190,200].map(n=>({v:n*10000,l:`${n}万円`}))]}/>
              </Row>
              <Row label="その他" amt={n(futaiOther)}>
                <Inp value={futaiOther} onChange={setFutaiOther} placeholder="直接入力（円）"/>
              </Row>
              <SubTotal label="付帯工事　小計" total={futaiTotal}/>
            </div>
          )}

          {/* 土地・諸費用 */}
          {tab==="land"&&(
            <div>

              <Row label="仲介手数料" amt={n(brokerAmt)}>
                <Inp value={brokerAmt} onChange={setBrokerAmt} placeholder="手入力（円）"/>
              </Row>
              <Row label="不動産取得税" amt={n(landTax)}>
                <Inp value={landTax} onChange={setLandTax} placeholder="概算（円）"/>
              </Row>
              <Row label="固定資産税（精算分）" amt={n(fixedTax)}>
                <Inp value={fixedTax} onChange={setFixedTax} placeholder="概算（円）"/>
              </Row>
              <Row label="水道分担金" amt={n(waterFee)}>
                <Inp value={waterFee} onChange={setWaterFee} placeholder="概算（円）"/>
              </Row>
              <Row label="下水道受益者負担金" amt={n(sewerFee)}>
                <Inp value={sewerFee} onChange={setSewerFee} placeholder="概算（円）"/>
              </Row>
              <Row label="契約印紙代" amt={stamp}>
                <Sel value={stamp} onChange={setStamp} opts={stampOpts}/>
              </Row>
              <SubTotal label="土地関連費用（仲介・税金等）　小計" total={landTotal}/>
            </div>
          )}

          {/* 銀行諸費用 + 登記費用 */}
          {tab==="bank"&&(
            <div>
              <Row label="事務手数料" amt={n(bankFee)}>
                <Inp value={bankFee} onChange={setBankFee} placeholder="例: 55000"/>
              </Row>
              <Row label="印紙代" amt={n(bankStamp)}>
                <Inp value={bankStamp} onChange={setBankStamp} placeholder="例: 20200"/>
              </Row>
              <Row label="保証料（借入金額の2.2%目安）" amt={n(guarantee)}>
                <Inp value={guarantee} onChange={setGuarantee} placeholder="保証料（円）"/>
              </Row>
              <Row label="つなぎ融資手数料・利息" amt={n(tsunagi)}>
                <Inp value={tsunagi} onChange={setTsunagi} placeholder="例: 300000"/>
              </Row>
              <Row label="火災保険" amt={insurance}>
                <Sel value={insurance} onChange={setInsurance} opts={[{v:0,l:"0万円（別途）"},...[5,10,15,20,25,30,35,40,45,50].map(n=>({v:n*10000,l:`${n}万円`}))]}/>
              </Row>
              <div style={{padding:"8px 0 4px",borderBottom:`1px solid ${V.border}50`}}>
                <div style={{fontSize:13,fontWeight:600,color:V.fg,marginBottom:8}}>登記費用</div>
                {[
                  {label:"所有権移転登記",val:regTransfer,set:setRegTransfer},
                  {label:"建物表示保存登記",val:regBuild,set:setRegBuild},
                  {label:"抵当権設定登記",val:regMortgage,set:setRegMortgage},
                ].map(({label,val,set})=>(
                  <Row key={label} label={label} amt={val}>
                    <Sel value={val} onChange={set} opts={regOpts}/>
                  </Row>
                ))}
                <Row label="その他" amt={n(regOther)}>
                  <Inp value={regOther} onChange={setRegOther} placeholder="直接入力（円）"/>
                </Row>
              </div>
              <SubTotal label="銀行諸費用・登記費用　小計" total={bankTotal}/>
            </div>
          )}

          {/* 全体合計 */}
          <div style={{marginTop:20,padding:"20px 24px",background:V.primary,borderRadius:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.6)",marginBottom:4}}>その他費用（土地含む）　合計</div>
            </div>
            <div style={{fontSize:28,fontWeight:800,color:"white"}}>¥{grandTotal.toLocaleString()}</div>
          </div>
          <div style={{marginTop:10,fontSize:11,color:V.muted}}>※上記はあくまで目安です。実際の費用は条件により異なります。</div>

          {/* 本体+諸費用 合計 → 借入額 → ローン試算 */}
          <OCLoanCalc basePriceTotal={basePriceTotal} otherTotal={grandTotal} landPrice={n(landPrice)}/>
        </>
      )}
    </section>
  );
}

// ── お客様向け金額表示コンポーネント ─────────────────────────
function PriceSection({priceItems, totalOverride, productName='', tsubo, buildingArea, totalArea}) {
  const [expanded, setExpanded] = React.useState(false);

  const V = {fg:"#252d3d",primary:"#1e3a5f",secondary:"#edf0f5",muted:"#5c6b7a",border:"#d0d8e4",card:"#ffffff"};
  const SANS = "'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif";
  const SERIF = "Georgia,'Noto Serif JP',serif";

  function calcAmt(item){
    if(item.calc_type==="unit_price") return (Number(item.unit_price)||0)*(Number(item.quantity)||1);
    return Number(item.amount)||0;
  }

  const clientItems = priceItems.filter(p=>p.display_client);
  const total = clientItems.reduce((s,p)=>s+calcAmt(p),0);

  // カテゴリ別集計
  const cats = [...new Set(clientItems.map(p=>p.category))];
  const catTotals = cats.map(cat=>({
    cat, total:clientItems.filter(p=>p.category===cat).reduce((s,p)=>s+calcAmt(p),0),
    items:clientItems.filter(p=>p.category===cat)
  })).filter(c=>c.total>0);

  // 坪単価計算: 本体価格 / 延床坪数
  const tsuboNum = Number(tsubo)||0;
  const totalAreaNum = Number(totalArea)||0;
  const tsuboForCalc = tsuboNum>0 ? tsuboNum : (totalAreaNum>0 ? totalAreaNum/3.306 : 0);
  // 本体(建物本体カテゴリ)の金額
  const honTaiItems = clientItems.filter(p=>p.category==="建物本体");
  const honTaiTotal = honTaiItems.reduce((s,p)=>s+calcAmt(p),0);
  const tsuboPriceMan = (honTaiTotal>0 && tsuboForCalc>0) ? Math.round(honTaiTotal/tsuboForCalc/10000) : 0;
  // 施工面積坪数
  const buildingAreaNum = Number(buildingArea)||0;
  const buildingTsubo = buildingAreaNum>0 ? (buildingAreaNum/3.306).toFixed(1) : "";

  // priceItemsが登録されていればそれを使う、なければtotalOverrideを使う
  const displayTotal = total>0 ? total : 0;


  if(displayTotal===0&&priceItems.length===0) return null;

  return(
    <section style={{background:V.card,padding:"40px 32px",fontFamily:SANS}}>
      <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:28}}>
        <h3 style={{fontFamily:SERIF,fontSize:22,fontWeight:500,color:V.fg,margin:0,whiteSpace:"nowrap"}}>概算建築費</h3>
        <div style={{flex:1,height:1,background:V.border}}/>
      </div>

      {/* メイン合計: 左=商品情報 右=金額 */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
        {/* 左: 商品名・面積情報 */}
        <div style={{background:V.secondary,borderRadius:10,padding:"24px 28px",display:"flex",flexDirection:"column",justifyContent:"center"}}>
          {productName&&(
            <div style={{marginBottom:14}}>
              <div style={{fontSize:11,color:V.muted,letterSpacing:".1em",marginBottom:4}}>商品名</div>
              <div style={{fontSize:28,fontWeight:800,color:V.primary,letterSpacing:".05em"}}>{productName}</div>
            </div>
          )}
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {tsuboForCalc>0&&(
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"6px 0",borderBottom:`1px solid ${V.border}`}}>
                <span style={{fontSize:12,color:V.muted}}>延床面積</span>
                <span style={{fontSize:15,fontWeight:700,color:V.fg}}>
                  {totalAreaNum>0&&<span style={{fontSize:12,fontWeight:400,color:V.muted,marginRight:4}}>{totalAreaNum}㎡</span>}
                  {tsuboForCalc.toFixed(1)}<span style={{fontSize:12,fontWeight:400}}>坪</span>
                </span>
              </div>
            )}
            {buildingTsubo&&(
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"6px 0",borderBottom:`1px solid ${V.border}`}}>
                <span style={{fontSize:12,color:V.muted}}>施工面積</span>
                <span style={{fontSize:15,fontWeight:700,color:V.fg}}>
                  {buildingAreaNum>0&&<span style={{fontSize:12,fontWeight:400,color:V.muted,marginRight:4}}>{buildingAreaNum}㎡</span>}
                  {buildingTsubo}<span style={{fontSize:12,fontWeight:400}}>坪</span>
                </span>
              </div>
            )}
            {tsuboPriceMan>0&&(
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",padding:"6px 0"}}>
                <span style={{fontSize:12,color:V.muted}}>坪単価</span>
                <span style={{fontSize:15,fontWeight:700,color:V.primary}}>{tsuboPriceMan}<span style={{fontSize:12,fontWeight:400}}>万円</span></span>
              </div>
            )}
          </div>
        </div>
        {/* 右: 合計金額 */}
        <div style={{background:V.primary,borderRadius:10,padding:"24px 28px",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:12,color:"rgba(255,255,255,.6)",letterSpacing:".1em",marginBottom:8}}>合計金額（税込概算）</div>
            <div style={{fontSize:36,fontWeight:800,color:"white"}}>¥{displayTotal.toLocaleString()}</div>

          </div>
          {catTotals.length>0&&(
            <button onClick={()=>setExpanded(!expanded)} style={{marginTop:16,padding:"9px 16px",background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.3)",borderRadius:7,color:"white",cursor:"pointer",fontSize:13,fontWeight:600,alignSelf:"flex-start"}}>
              {expanded?"▲ 閉じる":"▼ 内訳を見る"}
            </button>
          )}
        </div>
      </div>

      {/* カテゴリ大分類（常時表示） */}
      <div style={{background:V.secondary,borderRadius:8,overflow:"hidden",marginBottom:16}}>
        {catTotals.map((c,i)=>(
          <div key={c.cat} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 20px",borderBottom:i<catTotals.length-1?`1px solid ${V.border}`:"none"}}>
            <span style={{fontSize:15,fontWeight:500,color:V.fg}}>{c.cat}</span>
            <span style={{fontSize:15,fontWeight:700,color:V.fg}}>¥{c.total.toLocaleString()}</span>
          </div>
        ))}
      </div>

      {/* 詳細内訳（展開時） */}
      {expanded&&catTotals.length>0&&(
        <div style={{border:`1px solid ${V.border}`,borderRadius:8,overflow:"hidden",marginBottom:16}}>
          {catTotals.map((c,ci)=>(
            <div key={c.cat}>
              <div style={{padding:"10px 18px",background:"#f8f9fa",borderBottom:`1px solid ${V.border}`,fontWeight:700,fontSize:13,color:V.primary}}>
                {c.cat}
              </div>
              {c.items.map((item,ii)=>(
                <div key={item.id||ii} style={{display:"flex",justifyContent:"space-between",padding:"11px 18px 11px 28px",borderBottom:`1px solid ${V.border}40`,background:V.card}}>
                  <div>
                    <div style={{fontSize:13,color:V.fg}}>{item.name}</div>
                    {item.calc_type==="unit_price"&&<div style={{fontSize:11,color:V.muted}}>¥{Number(item.unit_price).toLocaleString()} × {item.quantity}</div>}
                    {item.note&&<div style={{fontSize:11,color:V.muted}}>{item.note}</div>}
                  </div>
                  <span style={{fontSize:13,fontWeight:600,color:V.fg}}>¥{calcAmt(item).toLocaleString()}</span>
                </div>
              ))}
            </div>
          ))}
          <div style={{display:"flex",justifyContent:"space-between",padding:"16px 18px",background:V.primary}}>
            <span style={{fontSize:15,fontWeight:700,color:"white"}}>合計</span>
            <span style={{fontSize:18,fontWeight:800,color:"white"}}>¥{displayTotal.toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* 注意文言 */}
      <div style={{padding:"12px 16px",background:"#fffbe6",border:"1px solid #ffe082",borderRadius:6,fontSize:12,color:"#7a6a3a"}}>
        ※本価格は概算です。敷地条件・仕様選定・法規条件・施工条件により変動する場合があります。詳細はご相談ください。
      </div>
    </section>
  );
}

// ═══════════════════════════════════════════════════════════════
// 売土地管理（不動産情報の収集・管理）
// ═══════════════════════════════════════════════════════════════
const PROP_SQL_SETUP=`create table properties (
  id bigint generated always as identity primary key,
  data jsonb not null,
  created_at timestamptz default now()
);
alter table properties enable row level security;
create policy "Allow all" on properties
  for all using (true) with check (true);`;

const PROP_AI_PROMPT=`このコンテンツは不動産（売土地・分譲地など）の物件情報です。以下のJSONオブジェクトのみを返してください（説明文・コードブロック記号なし）。
{"title":"物件名・見出し","address":"所在地（都道府県から）","price":"販売価格を万円単位の数値のみで（例: 1580）","landAreaM2":"土地面積の㎡数値のみ","landTsubo":"土地面積の坪数値のみ","youto":"用途地域","kenpei":"建ぺい率の数値のみ(%)","yoseki":"容積率の数値のみ(%)","road":"接道状況（方位・幅員など）","genkyo":"現況（更地・古家あり・造成中など）","infra":"インフラ（上下水道・ガスなど）","station":"交通・最寄り駅とアクセス","source":"情報元（不動産会社名など）"}
不明な項目は空文字""にしてください。複数区画がある場合は代表的な1区画分にしてください。`;

function PropertyAdmin({config,onBack}){
  const [items,setItems]=useState([]);
  const [loading,setLoading]=useState(false);
  const [loadErr,setLoadErr]=useState("");
  const [form,setForm]=useState(null);
  const [editingId,setEditingId]=useState(null);
  const [saving,setSaving]=useState(false);
  const [delConfirm,setDelConfirm]=useState(null);
  const [fStatus,setFStatus]=useState("");
  const [aiText,setAiText]=useState("");
  const [aiBusy,setAiBusy]=useState(false);
  const [imgUploading,setImgUploading]=useState(false);
  const imgRef=useRef();
  const aiImgRef=useRef();

  const load=useCallback(async()=>{
    if(!config)return;
    setLoading(true);setLoadErr("");
    try{setItems(await sbGetProperties(config.url,config.key));}
    catch(e){setLoadErr(e.message);}
    finally{setLoading(false);}
  },[config]);
  useEffect(()=>{load();},[load]);

  function tsuboOf(p){const t=Number(p.landTsubo);if(t>0)return t;const m=Number(p.landAreaM2);return m>0?m*0.3025:0;}
  function tsuboPrice(p){const t=tsuboOf(p),pr=Number(p.price);return t>0&&pr>0?pr/t:0;}
  const fmtNum=(n,d=1)=>n>0?Number(n.toFixed(d)).toLocaleString():"−";

  function applyExtracted(obj){
    setForm(f=>{
      const base={...(f||{...EMPTY_PROPERTY})};
      Object.keys(EMPTY_PROPERTY).forEach(k=>{
        if(k==="images"||k==="status")return;
        const v=obj[k];
        if(v!==undefined&&v!==null&&String(v).trim()!=="")base[k]=String(v);
      });
      if(base.landAreaM2&&!base.landTsubo)base.landTsubo=(Number(base.landAreaM2)*0.3025).toFixed(1);
      if(base.landTsubo&&!base.landAreaM2)base.landAreaM2=(Number(base.landTsubo)/0.3025).toFixed(1);
      return base;
    });
  }

  async function runAI(contents){
    setAiBusy(true);
    try{
      const res=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,messages:[{role:'user',content:contents}]})});
      if(!res.ok){const t=await res.text();throw new Error(`APIエラー(${res.status}): ${t.slice(0,200)}`);}
      const data=await res.json();
      if(data.error)throw new Error(data.error.message||JSON.stringify(data.error));
      const text=data.content?.[0]?.text||'';
      const m=text.match(/\{[\s\S]*\}/);
      if(!m)throw new Error('解析結果を取得できませんでした');
      applyExtracted(JSON.parse(m[0]));
    }catch(e){alert('AI解析エラー: '+e.message);}
    finally{setAiBusy(false);}
  }
  async function aiFromText(){
    if(!aiText.trim()){alert('物件情報のテキストを貼り付けてください');return;}
    await runAI([{type:'text',text:`${PROP_AI_PROMPT}\n\n--- 物件情報 ---\n${aiText.slice(0,8000)}`}]);
  }
  async function aiFromImage(e){
    const file=e.target.files?.[0];if(!file)return;
    const img=await fileToImageContent(file,1400);
    if(aiImgRef.current)aiImgRef.current.value="";
    if(!img){alert('画像の読み込みに失敗しました');return;}
    await runAI([img,{type:'text',text:PROP_AI_PROMPT}]);
  }
  async function handleImgUpload(e){
    const file=e.target.files?.[0];if(!file)return;
    setImgUploading(true);
    try{const u=await sbUploadImage(config.url,config.key,file);setForm(f=>({...f,images:[...(f.images||[]),u]}));}
    catch(err){alert(err.message);}
    finally{setImgUploading(false);if(imgRef.current)imgRef.current.value="";}
  }
  async function handleSave(){
    if(!form.address&&!form.title){alert('物件名か所在地を入力してください');return;}
    setSaving(true);
    try{
      if(editingId){const saved=await sbUpdateProperty(config.url,config.key,editingId,form);setItems(p=>p.map(x=>x._sbId===editingId?saved:x));}
      else{const saved=await sbInsertProperty(config.url,config.key,form);setItems(p=>[saved,...p]);}
      setForm(null);setEditingId(null);setAiText("");
    }catch(e){alert('保存失敗: '+e.message);}
    finally{setSaving(false);}
  }
  async function quickStatus(p,status){
    try{const saved=await sbUpdateProperty(config.url,config.key,p._sbId,{...p,status});setItems(prev=>prev.map(x=>x._sbId===p._sbId?saved:x));}
    catch(e){alert('更新失敗: '+e.message);}
  }
  async function handleDelete(id){
    try{await sbDeleteProperty(config.url,config.key,id);setItems(p=>p.filter(x=>x._sbId!==id));setDelConfirm(null);}
    catch(e){alert(e.message);}
  }

  const shown=fStatus?items.filter(p=>(p.status||"新規")===fStatus):items;
  const statusCounts={};items.forEach(p=>{const s=p.status||"新規";statusCounts[s]=(statusCounts[s]||0)+1;});
  const btnS={padding:"8px 16px",border:"none",borderRadius:7,fontSize:13,cursor:"pointer",fontWeight:700};

  // ── 編集フォーム ──
  if(form){
    return(
      <div style={{maxWidth:900,margin:"0 auto",padding:"28px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <h2 style={{margin:0,fontSize:20}}>{editingId?"物件情報を編集":"物件情報を登録"}</h2>
          <button onClick={()=>{setForm(null);setEditingId(null);}} style={{...btnS,background:"white",border:"1px solid #d4cfc5",color:"#5a4a3a"}}>← 一覧へ戻る</button>
        </div>

        <div style={{background:"#eef4fb",border:"1px solid #c5d8ee",borderRadius:10,padding:"16px 20px",marginBottom:18}}>
          <div style={{fontSize:13,fontWeight:700,color:"#1e3a5f",marginBottom:8}}>🤖 AI読み取り登録（ポータルサイトの物件ページ文面やマイソク画像から自動入力）</div>
          <textarea value={aiText} onChange={e=>setAiText(e.target.value)} placeholder="SUUMO等の物件ページの文章をコピーしてここに貼り付け（所在地・価格・面積などを自動で読み取ります）" rows={4} style={{...inp,fontSize:12,resize:"vertical",marginBottom:8}}/>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <button onClick={aiFromText} disabled={aiBusy} style={{...btnS,background:aiBusy?"#a8b8c8":"#1e3a5f",color:"white"}}>{aiBusy?"⏳ 解析中...":"📝 テキストから読み取り"}</button>
            <button onClick={()=>aiImgRef.current?.click()} disabled={aiBusy} style={{...btnS,background:aiBusy?"#a8b8c8":"#3a5a8a",color:"white"}}>🖼 マイソク・チラシ画像から読み取り</button>
            <input ref={aiImgRef} type="file" accept="image/*" onChange={aiFromImage} style={{display:"none"}}/>
          </div>
          <div style={{fontSize:11,color:"#5c6b7a",marginTop:8}}>※ポータルサイトの自動巡回（スクレイピング）は各サイトの規約で禁止されているため、ページを開いてコピー＆貼り付けする方式です。</div>
        </div>

        <Sec title="基本情報">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
            <div style={{gridColumn:"1/-1"}}><Lbl>物件名・見出し</Lbl><input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} style={inp} placeholder="例: ○○町 売土地 60坪"/></div>
            <div style={{gridColumn:"1/-1"}}><Lbl>所在地</Lbl><input value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} style={inp} placeholder="例: ○○県○○市○○町1-2-3"/></div>
            <div><Lbl>価格（万円）</Lbl><input type="number" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} style={inp} placeholder="1580"/></div>
            <div><Lbl>土地面積（㎡）</Lbl><input type="number" value={form.landAreaM2} onChange={e=>{const v=e.target.value;setForm(f=>({...f,landAreaM2:v,landTsubo:v?(Number(v)*0.3025).toFixed(1):f.landTsubo}));}} style={inp} placeholder="198.3"/></div>
            <div><Lbl>土地面積（坪）</Lbl><input type="number" value={form.landTsubo} onChange={e=>setForm(f=>({...f,landTsubo:e.target.value}))} style={inp} placeholder="60.0"/></div>
            <div><Lbl>坪単価（自動計算）</Lbl><div style={{...inp,background:"#f5f2ee",color:"#3a3028",fontWeight:700}}>{tsuboPrice(form)>0?`${fmtNum(tsuboPrice(form))} 万円/坪`:"−"}</div></div>
            <div><Lbl>ステータス</Lbl><select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} style={inp}>{PROP_STATUS_LIST.map(s=><option key={s} value={s}>{s}</option>)}</select></div>
          </div>
        </Sec>
        <div style={{height:14}}/>
        <Sec title="法規制・現況">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
            <div><Lbl>用途地域</Lbl><input value={form.youto} onChange={e=>setForm(f=>({...f,youto:e.target.value}))} style={inp} placeholder="第一種低層住居専用地域"/></div>
            <div><Lbl>建ぺい率（%）</Lbl><input value={form.kenpei} onChange={e=>setForm(f=>({...f,kenpei:e.target.value}))} style={inp} placeholder="60"/></div>
            <div><Lbl>容積率（%）</Lbl><input value={form.yoseki} onChange={e=>setForm(f=>({...f,yoseki:e.target.value}))} style={inp} placeholder="200"/></div>
            <div><Lbl>接道状況</Lbl><input value={form.road} onChange={e=>setForm(f=>({...f,road:e.target.value}))} style={inp} placeholder="南側 公道 幅員6m"/></div>
            <div><Lbl>現況</Lbl><input value={form.genkyo} onChange={e=>setForm(f=>({...f,genkyo:e.target.value}))} style={inp} placeholder="更地 / 古家あり"/></div>
            <div><Lbl>インフラ</Lbl><input value={form.infra} onChange={e=>setForm(f=>({...f,infra:e.target.value}))} style={inp} placeholder="公営水道・本下水・都市ガス"/></div>
            <div style={{gridColumn:"1/-1"}}><Lbl>交通・最寄り駅</Lbl><input value={form.station} onChange={e=>setForm(f=>({...f,station:e.target.value}))} style={inp} placeholder="○○線「○○」駅 徒歩12分"/></div>
          </div>
        </Sec>
        <div style={{height:14}}/>
        <Sec title="情報元・メモ">
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12}}>
            <div><Lbl>情報元（不動産会社名など）</Lbl><input value={form.source} onChange={e=>setForm(f=>({...f,source:e.target.value}))} style={inp} placeholder="○○不動産"/></div>
            <div><Lbl>情報元URL</Lbl><input value={form.sourceUrl} onChange={e=>setForm(f=>({...f,sourceUrl:e.target.value}))} style={inp} placeholder="https://suumo.jp/..."/></div>
            <div style={{gridColumn:"1/-1"}}><Lbl>メモ（現地確認の所感・交渉状況など）</Lbl><textarea value={form.memo} onChange={e=>setForm(f=>({...f,memo:e.target.value}))} rows={3} style={{...inp,resize:"vertical"}}/></div>
          </div>
        </Sec>
        <div style={{height:14}}/>
        <Sec title="写真・資料画像">
          <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:10}}>
            {(form.images||[]).map((u,i)=>(
              <div key={i} style={{position:"relative"}}>
                <img src={u} alt="" style={{width:120,height:90,objectFit:"cover",borderRadius:8,border:"1px solid #e8e2d8"}}/>
                <button onClick={()=>setForm(f=>({...f,images:f.images.filter((_,j)=>j!==i)}))} style={{position:"absolute",top:-6,right:-6,width:22,height:22,borderRadius:"50%",border:"none",background:"#c0392b",color:"white",cursor:"pointer",fontSize:11,lineHeight:"22px",padding:0}}>×</button>
              </div>
            ))}
          </div>
          <button onClick={()=>imgRef.current?.click()} disabled={imgUploading} style={{...btnS,background:"white",border:"1px dashed #c9b89a",color:"#8a7a6a"}}>{imgUploading?"アップロード中...":"＋ 画像を追加"}</button>
          <input ref={imgRef} type="file" accept="image/*" onChange={handleImgUpload} style={{display:"none"}}/>
        </Sec>
        <div style={{display:"flex",gap:10,marginTop:22,justifyContent:"flex-end"}}>
          <button onClick={()=>{setForm(null);setEditingId(null);}} style={{...btnS,background:"white",border:"1px solid #d4cfc5",color:"#5a4a3a"}}>キャンセル</button>
          <button onClick={handleSave} disabled={saving} style={{...btnS,background:saving?"#a89a8a":"#c9a96e",color:"white",padding:"8px 32px"}}>{saving?"保存中...":"💾 保存する"}</button>
        </div>
      </div>
    );
  }

  // ── 一覧 ──
  return(
    <div style={{maxWidth:1100,margin:"0 auto",padding:"28px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <button onClick={onBack} style={{...btnS,background:"white",border:"1px solid #d4cfc5",color:"#5a4a3a",padding:"6px 12px"}}>←</button>
          <h2 style={{margin:0,fontSize:20}}>🏞 売土地管理（仕入れ情報）</h2>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={load} style={{...btnS,background:"white",border:"1px solid #c9b89a",color:"#5a4a3a",padding:"7px 14px"}}>↺</button>
          <button onClick={()=>{setForm({...EMPTY_PROPERTY});setEditingId(null);}} style={{...btnS,background:"#c9a96e",color:"white"}}>＋ 物件を登録</button>
        </div>
      </div>

      {loadErr&&(
        <div style={{margin:"0 0 16px",padding:"14px 18px",background:"#fce4e4",borderRadius:8,color:"#c0392b",fontSize:13}}>
          <div style={{marginBottom:8}}>⚠ {loadErr}</div>
          {/(404|400)/.test(loadErr)&&(
            <div>
              <div style={{color:"#3a3028",marginBottom:6}}>初回はSupabaseの SQL Editor で以下を実行して properties テーブルを作成してください：</div>
              <textarea readOnly value={PROP_SQL_SETUP} rows={8} style={{...inp,fontFamily:"monospace",fontSize:11,background:"#faf8f5"}} onFocus={e=>e.target.select()}/>
            </div>
          )}
        </div>
      )}
      {loading&&<div style={{textAlign:"center",padding:40,color:"#8a7a6a"}}>読み込み中...</div>}

      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
        <button onClick={()=>setFStatus("")} style={{padding:"5px 14px",borderRadius:20,border:`1px solid ${!fStatus?"#c9a96e":"#e0d8cc"}`,background:!fStatus?"#fff8ee":"white",cursor:"pointer",fontSize:12,fontWeight:!fStatus?700:400}}>すべて {items.length}</button>
        {PROP_STATUS_LIST.map(s=>(
          <button key={s} onClick={()=>setFStatus(fStatus===s?"":s)} style={{padding:"5px 14px",borderRadius:20,border:`1px solid ${fStatus===s?PROP_STATUS_COLOR[s]:"#e0d8cc"}`,background:fStatus===s?"#fff8ee":"white",cursor:"pointer",fontSize:12,color:PROP_STATUS_COLOR[s],fontWeight:fStatus===s?700:400}}>{s} {statusCounts[s]||0}</button>
        ))}
      </div>

      {!loading&&shown.length===0&&!loadErr&&(
        <div style={{textAlign:"center",padding:"60px",color:"#8a7a6a",background:"white",borderRadius:10,border:"1px solid #e8e2d8"}}>
          <div style={{fontSize:40,opacity:.3,marginBottom:10}}>🏞</div>
          <div>物件情報がまだありません。「＋ 物件を登録」から追加してください。</div>
        </div>
      )}

      {shown.length>0&&(
        <div style={{background:"white",borderRadius:10,border:"1px solid #e8e2d8",overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:820}}>
            <thead>
              <tr style={{background:"#f5f2ee",color:"#6a5a4a"}}>
                {["物件名 / 所在地","価格","面積","坪単価","用途地域","建ぺい/容積","ステータス","登録日",""].map((h,i)=><th key={i} style={{padding:"10px 12px",textAlign:"left",fontWeight:700,whiteSpace:"nowrap",borderBottom:"1px solid #e8e2d8"}}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.map(p=>(
                <tr key={p._sbId} style={{borderBottom:"1px solid #f0ece5"}}>
                  <td style={{padding:"10px 12px",maxWidth:260}}>
                    <div style={{fontWeight:700,color:"#3a3028"}}>{p.title||"（無題）"}</div>
                    <div style={{color:"#8a7a6a",fontSize:11}}>{p.address}</div>
                    {p.sourceUrl&&<a href={p.sourceUrl} target="_blank" rel="noreferrer" style={{fontSize:11,color:"#3a7abd"}}>情報元ページ ↗</a>}
                  </td>
                  <td style={{padding:"10px 12px",fontWeight:700,whiteSpace:"nowrap"}}>{Number(p.price)>0?`${Number(p.price).toLocaleString()}万円`:"−"}</td>
                  <td style={{padding:"10px 12px",whiteSpace:"nowrap"}}>{tsuboOf(p)>0?`${fmtNum(tsuboOf(p))}坪`:"−"}</td>
                  <td style={{padding:"10px 12px",whiteSpace:"nowrap"}}>{tsuboPrice(p)>0?`${fmtNum(tsuboPrice(p))}万円`:"−"}</td>
                  <td style={{padding:"10px 12px"}}>{p.youto||"−"}</td>
                  <td style={{padding:"10px 12px",whiteSpace:"nowrap"}}>{p.kenpei||"−"}% / {p.yoseki||"−"}%</td>
                  <td style={{padding:"10px 12px"}}>
                    <select value={p.status||"新規"} onChange={e=>quickStatus(p,e.target.value)} style={{padding:"4px 6px",border:`1px solid ${PROP_STATUS_COLOR[p.status||"新規"]}`,borderRadius:6,fontSize:11,color:PROP_STATUS_COLOR[p.status||"新規"],fontWeight:700,background:"white",cursor:"pointer"}}>
                      {PROP_STATUS_LIST.map(s=><option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{padding:"10px 12px",whiteSpace:"nowrap",color:"#8a7a6a"}}>{p._createdAt?String(p._createdAt).slice(0,10):"−"}</td>
                  <td style={{padding:"10px 12px",whiteSpace:"nowrap"}}>
                    <button onClick={()=>{setForm({...EMPTY_PROPERTY,...p});setEditingId(p._sbId);}} style={{padding:"5px 10px",border:"1px solid #c9b89a",borderRadius:6,background:"white",cursor:"pointer",fontSize:11,marginRight:6}}>✏ 編集</button>
                    <button onClick={()=>setDelConfirm(p._sbId)} style={{padding:"5px 10px",border:"1px solid #f5c6cb",borderRadius:6,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:11}}>削除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {delConfirm&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}}>
          <div style={{background:"white",borderRadius:12,padding:"32px 36px",textAlign:"center",maxWidth:320,width:"90%"}}>
            <div style={{fontSize:36,marginBottom:12}}>🗑️</div>
            <h3 style={{margin:"0 0 6px"}}>削除しますか？</h3>
            <p style={{color:"#6a5a4a",fontSize:13,margin:"0 0 20px"}}>この物件情報は完全に削除されます。</p>
            <div style={{display:"flex",gap:10,justifyContent:"center"}}>
              <button onClick={()=>setDelConfirm(null)} style={{padding:"9px 20px",border:"1px solid #d4cfc5",borderRadius:7,background:"white",cursor:"pointer"}}>キャンセル</button>
              <button onClick={()=>handleDelete(delConfirm)} style={{padding:"9px 20px",background:"#c0392b",color:"white",border:"none",borderRadius:7,cursor:"pointer",fontWeight:700}}>削除する</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// 相場・地価（国土交通省 不動産情報ライブラリAPI）
// ═══════════════════════════════════════════════════════════════
function MarketView({onBack}){
  const nowYear=new Date().getFullYear();
  const TRADE_YEARS=Array.from({length:nowYear-2004},(_,i)=>String(nowYear-i));
  const [tab,setTab]=useState("trade");
  // 取引価格
  const [pref,setPref]=useState("");
  const [cities,setCities]=useState([]);
  const [city,setCity]=useState("");
  const [year,setYear]=useState(String(nowYear-1));
  const [quarter,setQuarter]=useState("all");
  const [typeFilter,setTypeFilter]=useState("宅地(土地)");
  const [rows,setRows]=useState(null);
  const [busy,setBusy]=useState(false);
  const [err,setErr]=useState("");
  // 地価公示・地価調査
  const [addr,setAddr]=useState("");
  const [chikaYear,setChikaYear]=useState(String(nowYear-1));
  const [chikaBusy,setChikaBusy]=useState(false);
  const [chikaErr,setChikaErr]=useState("");
  const [chikaPoints,setChikaPoints]=useState(null);
  const [chikaPlace,setChikaPlace]=useState("");

  useEffect(()=>{
    setCities([]);setCity("");
    if(!pref)return;
    (async()=>{
      try{
        const r=await fetch(`/api/reinfolib?endpoint=XIT002&area=${pref}`);
        const d=await r.json();
        if(!r.ok)throw new Error(d.error||`エラー ${r.status}`);
        setCities(d.data||[]);
      }catch(e){setErr(String(e.message||e));}
    })();
  },[pref]);

  async function searchTrade(){
    if(!pref){alert('都道府県を選択してください');return;}
    setBusy(true);setErr("");setRows(null);
    try{
      const quarters=quarter==="all"?[1,2,3,4]:[Number(quarter)];
      const results=await Promise.all(quarters.map(async q=>{
        const p=new URLSearchParams({endpoint:'XIT001',year,quarter:String(q)});
        if(city)p.set('city',city);else p.set('area',pref);
        const r=await fetch(`/api/reinfolib?${p}`);
        const d=await r.json().catch(()=>({}));
        if(!r.ok)throw new Error(d.error||`エラー ${r.status}`);
        return d.data||[];
      }));
      setRows(results.flat());
    }catch(e){setErr(String(e.message||e));}
    finally{setBusy(false);}
  }

  const types=rows?[...new Set(rows.map(r=>r.Type).filter(Boolean))]:[];
  const effType=types.includes(typeFilter)?typeFilter:"";
  const filtered=(rows||[]).filter(r=>!effType||r.Type===effType);
  const tsuboPrices=filtered.map(r=>Number(r.PricePerUnit)).filter(n=>n>0).sort((a,b)=>a-b);
  const manTsubo=n=>`${(n/10000).toFixed(1)}万円/坪`;
  const stats=tsuboPrices.length>0?{
    count:filtered.length,
    avg:tsuboPrices.reduce((s,n)=>s+n,0)/tsuboPrices.length,
    med:tsuboPrices[Math.floor(tsuboPrices.length/2)],
    avgArea:(()=>{const a=filtered.map(r=>Number(r.Area)).filter(n=>n>0);return a.length?a.reduce((s,n)=>s+n,0)/a.length:0;})(),
  }:null;

  async function searchChika(){
    if(!addr.trim()){alert('住所を入力してください');return;}
    setChikaBusy(true);setChikaErr("");setChikaPoints(null);
    try{
      const gr=await fetch(`https://msearch.gsi.go.jp/address-search/AddressSearch?q=${encodeURIComponent(addr)}`);
      const list=await gr.json();
      if(!Array.isArray(list)||list.length===0)throw new Error('住所が見つかりませんでした。市区町村名から入力してください。');
      const [lon,lat]=list[0].geometry.coordinates;
      setChikaPlace(list[0].properties?.title||addr);
      const z=13,n=2**z,latR=lat*Math.PI/180;
      const cx=Math.floor((lon+180)/360*n);
      const cy=Math.floor((1-Math.log(Math.tan(latR)+1/Math.cos(latR))/Math.PI)/2*n);
      const fetchTile=async(x,y)=>{
        const r=await fetch(`/api/reinfolib?endpoint=XPT002&response_format=geojson&z=${z}&x=${x}&y=${y}&year=${chikaYear}`);
        if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.error||`エラー ${r.status}`);}
        const d=await r.json();
        return d.features||[];
      };
      let feats=await fetchTile(cx,cy);
      if(feats.length===0){
        const neighbors=[[cx-1,cy],[cx+1,cy],[cx,cy-1],[cx,cy+1],[cx-1,cy-1],[cx+1,cy-1],[cx-1,cy+1],[cx+1,cy+1]];
        feats=(await Promise.all(neighbors.map(([x,y])=>fetchTile(x,y)))).flat();
      }
      if(feats.length===0)throw new Error('周辺に地価公示・地価調査の地点が見つかりませんでした（年を変えて試してください）');
      const withDist=feats.map(f=>{
        const c=f.geometry?.coordinates||[0,0];
        const dLat=(c[1]-lat)*111320;
        const dLon=(c[0]-lon)*111320*Math.cos(latR);
        return{...f,_dist:Math.sqrt(dLat*dLat+dLon*dLon)};
      }).sort((a,b)=>a._dist-b._dist);
      setChikaPoints(withDist.slice(0,30));
    }catch(e){setChikaErr(String(e.message||e));}
    finally{setChikaBusy(false);}
  }

  const chikaPriceMan=props=>{
    const raw=props?.u_current_years_price_ja??props?.current_years_price??"";
    const yen=Number(String(raw).replace(/[^\d]/g,""));
    return yen>0?yen*3.30578/10000:0; // 円/㎡ → 万円/坪
  };
  const th={padding:"9px 10px",textAlign:"left",fontWeight:700,whiteSpace:"nowrap",borderBottom:"1px solid #e8e2d8",background:"#f5f2ee",color:"#6a5a4a"};
  const td={padding:"8px 10px",borderBottom:"1px solid #f0ece5"};
  const btnS={padding:"8px 16px",border:"none",borderRadius:7,fontSize:13,cursor:"pointer",fontWeight:700};
  const statCard=(label,value)=>(
    <div style={{background:"white",border:"1px solid #e8e2d8",borderRadius:10,padding:"14px 20px",minWidth:140}}>
      <div style={{fontSize:11,color:"#8a7a6a",marginBottom:4}}>{label}</div>
      <div style={{fontSize:18,fontWeight:700,color:"#1e3a5f"}}>{value}</div>
    </div>
  );

  return(
    <div style={{maxWidth:1100,margin:"0 auto",padding:"28px"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:6}}>
        <button onClick={onBack} style={{...btnS,background:"white",border:"1px solid #d4cfc5",color:"#5a4a3a",padding:"6px 12px"}}>←</button>
        <h2 style={{margin:0,fontSize:20}}>📈 相場・地価情報</h2>
      </div>
      <div style={{fontSize:11,color:"#8a7a6a",marginBottom:16}}>出典: 国土交通省「不動産情報ライブラリ」（不動産取引価格情報・地価公示・都道府県地価調査）</div>

      <div style={{display:"flex",gap:8,marginBottom:18}}>
        <button onClick={()=>setTab("trade")} style={{...btnS,background:tab==="trade"?"#1e3a5f":"white",color:tab==="trade"?"white":"#5a4a3a",border:tab==="trade"?"none":"1px solid #d4cfc5"}}>取引価格（実際の売買事例）</button>
        <button onClick={()=>setTab("chika")} style={{...btnS,background:tab==="chika"?"#1e3a5f":"white",color:tab==="chika"?"white":"#5a4a3a",border:tab==="chika"?"none":"1px solid #d4cfc5"}}>地価公示・地価調査</button>
      </div>

      {tab==="trade"&&(
        <div>
          <div style={{background:"white",border:"1px solid #e8e2d8",borderRadius:10,padding:"16px 20px",marginBottom:16,display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
            <div><Lbl>都道府県</Lbl><select value={pref} onChange={e=>setPref(e.target.value)} style={{...inp,width:150}}><option value="">選択</option>{PREF_LIST.map(([c,n])=><option key={c} value={c}>{n}</option>)}</select></div>
            <div><Lbl>市区町村</Lbl><select value={city} onChange={e=>setCity(e.target.value)} style={{...inp,width:180}} disabled={!cities.length}><option value="">全域</option>{cities.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><Lbl>年</Lbl><select value={year} onChange={e=>setYear(e.target.value)} style={{...inp,width:100}}>{TRADE_YEARS.map(y=><option key={y} value={y}>{y}年</option>)}</select></div>
            <div><Lbl>四半期</Lbl><select value={quarter} onChange={e=>setQuarter(e.target.value)} style={{...inp,width:130}}><option value="all">通年（1〜4Q）</option>{[1,2,3,4].map(q=><option key={q} value={q}>第{q}四半期</option>)}</select></div>
            <button onClick={searchTrade} disabled={busy} style={{...btnS,background:busy?"#a8b8c8":"#1e3a5f",color:"white",padding:"9px 28px"}}>{busy?"⏳ 取得中...":"🔍 検索"}</button>
          </div>
          {err&&<div style={{padding:"12px 16px",background:"#fce4e4",borderRadius:8,color:"#c0392b",fontSize:13,marginBottom:16}}>⚠ {err}</div>}

          {rows&&(
            <div>
              {types.length>0&&(
                <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:14}}>
                  <button onClick={()=>setTypeFilter("")} style={{padding:"5px 14px",borderRadius:20,border:`1px solid ${!effType?"#1e3a5f":"#e0d8cc"}`,background:!effType?"#eef4fb":"white",cursor:"pointer",fontSize:12}}>すべて {rows.length}</button>
                  {types.map(t=><button key={t} onClick={()=>setTypeFilter(t)} style={{padding:"5px 14px",borderRadius:20,border:`1px solid ${effType===t?"#1e3a5f":"#e0d8cc"}`,background:effType===t?"#eef4fb":"white",cursor:"pointer",fontSize:12,fontWeight:effType===t?700:400}}>{t} {rows.filter(r=>r.Type===t).length}</button>)}
                </div>
              )}
              {stats?(
                <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:16}}>
                  {statCard("取引件数",`${stats.count}件`)}
                  {statCard("平均坪単価",manTsubo(stats.avg))}
                  {statCard("中央値坪単価",manTsubo(stats.med))}
                  {statCard("平均面積",stats.avgArea>0?`${Math.round(stats.avgArea)}㎡（${(stats.avgArea*0.3025).toFixed(1)}坪）`:"−")}
                </div>
              ):(
                <div style={{padding:"14px",color:"#8a7a6a",fontSize:13,marginBottom:12}}>該当する取引データがありません。条件を変えて検索してください。</div>
              )}
              {filtered.length>0&&(
                <div style={{background:"white",borderRadius:10,border:"1px solid #e8e2d8",overflowX:"auto",maxHeight:520,overflowY:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:900}}>
                    <thead><tr>{["取引時点","種類","地区","取引価格","面積","坪単価","㎡単価","都市計画","建ぺい/容積","前面道路"].map((h,i)=><th key={i} style={th}>{h}</th>)}</tr></thead>
                    <tbody>
                      {filtered.slice(0,500).map((r,i)=>(
                        <tr key={i}>
                          <td style={{...td,whiteSpace:"nowrap"}}>{r.Period||"−"}</td>
                          <td style={td}>{r.Type||"−"}</td>
                          <td style={td}>{r.Municipality||""}{r.DistrictName||""}</td>
                          <td style={{...td,fontWeight:700,whiteSpace:"nowrap"}}>{Number(r.TradePrice)>0?`${(Number(r.TradePrice)/10000).toLocaleString()}万円`:"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{Number(r.Area)>0?`${Number(r.Area).toLocaleString()}㎡`:"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{Number(r.PricePerUnit)>0?manTsubo(Number(r.PricePerUnit)):"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{Number(r.UnitPrice)>0?`${(Number(r.UnitPrice)/10000).toFixed(1)}万円`:"−"}</td>
                          <td style={td}>{r.CityPlanning||"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{r.CoverageRatio||"−"}% / {r.FloorAreaRatio||"−"}%</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{[r.Direction,r.Classification,r.Breadth?`${r.Breadth}m`:""].filter(Boolean).join(" ")||"−"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filtered.length>500&&<div style={{padding:10,fontSize:11,color:"#8a7a6a",textAlign:"center"}}>※表示は500件まで（全{filtered.length}件）。市区町村や四半期で絞り込んでください。</div>}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab==="chika"&&(
        <div>
          <div style={{background:"white",border:"1px solid #e8e2d8",borderRadius:10,padding:"16px 20px",marginBottom:16,display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
            <div style={{flex:"1 1 280px"}}><Lbl>住所（市区町村・町名まででOK）</Lbl><input value={addr} onChange={e=>setAddr(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")searchChika();}} style={inp} placeholder="例: ○○県○○市○○町"/></div>
            <div><Lbl>年</Lbl><select value={chikaYear} onChange={e=>setChikaYear(e.target.value)} style={{...inp,width:100}}>{Array.from({length:15},(_,i)=>String(nowYear-i)).map(y=><option key={y} value={y}>{y}年</option>)}</select></div>
            <button onClick={searchChika} disabled={chikaBusy} style={{...btnS,background:chikaBusy?"#a8b8c8":"#1e3a5f",color:"white",padding:"9px 28px"}}>{chikaBusy?"⏳ 取得中...":"🔍 周辺の地価を検索"}</button>
          </div>
          {chikaErr&&<div style={{padding:"12px 16px",background:"#fce4e4",borderRadius:8,color:"#c0392b",fontSize:13,marginBottom:16}}>⚠ {chikaErr}</div>}
          {chikaPoints&&(
            <div>
              <div style={{fontSize:13,color:"#3a3028",marginBottom:12}}>「<b>{chikaPlace}</b>」周辺の地価地点（近い順・最大30件）</div>
              <div style={{background:"white",borderRadius:10,border:"1px solid #e8e2d8",overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:12,minWidth:800}}>
                  <thead><tr>{["距離","所在地","用途","価格（円/㎡）","坪単価換算","前年比","最寄り駅"].map((h,i)=><th key={i} style={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {chikaPoints.map((f,i)=>{
                      const p=f.properties||{};
                      const man=chikaPriceMan(p);
                      return(
                        <tr key={i}>
                          <td style={{...td,whiteSpace:"nowrap"}}>{f._dist>=1000?`${(f._dist/1000).toFixed(1)}km`:`${Math.round(f._dist)}m`}</td>
                          <td style={td}>{p.standard_lot_number_ja||p.location||"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{p.use_category_name_ja||"−"}</td>
                          <td style={{...td,fontWeight:700,whiteSpace:"nowrap"}}>{p.u_current_years_price_ja||p.current_years_price||"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{man>0?`${man.toFixed(1)}万円/坪`:"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{p.year_on_year_change_rate!=null&&p.year_on_year_change_rate!==""?`${p.year_on_year_change_rate}%`:"−"}</td>
                          <td style={{...td,whiteSpace:"nowrap"}}>{[p.nearest_station_name_ja,p.u_road_distance_to_nearest_station_name_ja].filter(Boolean).join(" ")||"−"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function App(){
  const envConfig=SUPABASE_URL&&SUPABASE_KEY?{url:SUPABASE_URL,key:SUPABASE_KEY}:null;
  const [config,setConfig]=useState(envConfig);
  const [cases,setCases]=useState([]);const [loading,setLoading]=useState(false);const [loadErr,setLoadErr]=useState("");
  const [view,setView]=useState("gallery");const [selectedCase,setSelected]=useState(null);
  const [priceItems,setPriceItems]=useState([]);
  const [priceLoaded,setPriceLoaded]=useState(false);
  const [priceFormOpen,setPriceFormOpen]=useState(false);
  const [editingPrice,setEditingPrice]=useState(null);
  const [loanRate,setLoanRate]=useState(1.5);
  const [loanYears,setLoanYears]=useState(35);
  const [favorites,setFavorites]=useState(new Set());
  const [specPrices,setSpecPrices]=useState([]);
  const [customerSpecs,setCustomerSpecs]=useState(null);
  const [specPriceAdminOpen,setSpecPriceAdminOpen]=useState(false);
  const [specPriceSaving,setSpecPriceSaving]=useState({});
  const [localPrices,setLocalPrices]=useState({});
  const [specSelectTab,setSpecSelectTab]=useState(0);
  const [wizardLevel,setWizardLevel]=useState(0);
  const [menuCategory,setMenuCategoryRaw]=useState(null);
  // メニュー型カテゴリ内のグループ（例：扉カラー › 鏡面 › 色）。カテゴリを切り替えたら必ず解除する
  const [menuGroup,setMenuGroup]=useState(null);
  const setMenuCategory=v=>{setMenuCategoryRaw(v);setMenuGroup(null);};
  const [sideGroupOpen,setSideGroupOpen]=useState({});// 左カテゴリ欄の大分類の開閉（未指定は現在の項目を含む分類だけ開く）
  const menuDrillAt=useRef(0);// 階層を開いた直後のクリック（ダブルクリックの2回目）で誤選択しないためのガード
  const [newOptField,setNewOptField]=useState("");
  const [newOptValue,setNewOptValue]=useState("");
  const [newOptAdding,setNewOptAdding]=useState(false);
  const [editingOptKey,setEditingOptKey]=useState("");
  const [editOptDraft,setEditOptDraft]=useState("");
  const [subOptions,setSubOptions]=useState([]);
  const [subOptAdminField,setSubOptAdminField]=useState("");
  const [subOptForm,setSubOptForm]=useState({spec_field:"",parent_value:"",value:"",label:"",price_delta:"0",sort_order:"0"});
  const [subOptSaving,setSubOptSaving]=useState(false);
  const [editingSubOptId,setEditingSubOptId]=useState(null);
  const [editSubOptDraft,setEditSubOptDraft]=useState({value:"",label:"",price_delta:"0"});
  const [subOptImgUploading,setSubOptImgUploading]=useState(null);
  const [specImgUploading,setSpecImgUploading]=useState(null);
  const [fieldConfigs,setFieldConfigs]=useState([]);
  const [fieldConfigForm,setFieldConfigForm]=useState({field_key:"",label:"",question:""});
  const [fieldConfigSaving,setFieldConfigSaving]=useState(false);
  const [sectionConfigs,setSectionConfigs]=useState([]);
  useEffect(()=>{
    if(specPriceAdminOpen){
      const map={};
      specPrices.forEach(p=>{map[`${p.spec_field}__${p.spec_value}`]={price:String(p.price),id:p.id,note:p.note||"",image_url:p.image_url||""};});
      setLocalPrices(map);
    }
  },[specPriceAdminOpen]);
  const [winW,setWinW]=useState(window.innerWidth);
  useEffect(()=>{const h=()=>setWinW(window.innerWidth);window.addEventListener("resize",h);return()=>window.removeEventListener("resize",h);},[]);

  // PDF プレゼン
  const [pdfSelectModal,setPdfSelectModal]=useState(null);
  const [pdfModal,setPdfModal]=useState(null);
  const [pdfCustomerName,setPdfCustomerName]=useState("");

  // フィルター（複数選択対応）
  const [filterBuildType,setFBuildType]=useState("");
  const [filterStyles,setFStyles]=useState([]);    // 複数選択
  const [filterLayouts,setFLayouts]=useState([]);  // 複数選択
  const [filterFloor,setFFloor]=useState("");
  const [filterBudget,setFBudget]=useState("");
  const [filterTsubo,setFTsubo]=useState("");
  const [filterFeatures,setFFeatures]=useState([]);
  const [showFavs,setShowFavs]=useState(false);

  // 詳細
  const [detailTab,setDetailTab]=useState("concept");
  const [lightbox,setLightbox]=useState(null); // {images, idx}
  const [landPriceInput,setLandPriceInput]=useState(""); // 土地代金（詳細ページ用）

  // 管理
  const [adminUnlocked,setAdminUnlocked]=useState(false);
  const [pwInput,setPwInput]=useState("");const [pwError,setPwError]=useState(false);
  const [editingCase,setEditingCase]=useState(null);const [formData,setFormData]=useState(EMPTY_CASE);
  const [saveStatus,setSaveStatus]=useState("");const [saveErr,setSaveErr]=useState("");
  const [deleteConfirm,setDeleteConfirm]=useState(null);
  const [imgUploading,setImgUploading]=useState(false);const [addImgUploading,setAddImgUploading]=useState(false);const [floorImgUploading,setFloorImgUploading]=useState(false);const [aiAnalyzing,setAiAnalyzing]=useState(false);const [aiFloor,setAiFloor]=useState(null);const [aiGenerating,setAiGenerating]=useState(false);
  const [batchProcessing,setBatchProcessing]=useState(false);const [batchProgress,setBatchProgress]=useState({done:0,total:0,errors:0});
  const imgRef=useRef();const addImgRef=useRef();const floorImgRef=useRef();
  const [dragIdx,setDragIdx]=useState(null);
  const [imgDragIdx,setImgDragIdx]=useState(null);

  useEffect(()=>{if(envConfig)return;try{const s=localStorage.getItem(CONFIG_KEY);if(s)setConfig(JSON.parse(s));}catch{}},[]);
  const fetchCases=useCallback(async cfg=>{if(!cfg)return;setLoading(true);setLoadErr("");try{setCases(await sbGetCases(cfg.url,cfg.key));}catch(e){setLoadErr(e.message);}finally{setLoading(false);}},[]); 
  useEffect(()=>{fetchCases(config);},[config,fetchCases]);

  // price_items: configが変わるたびに全件再取得
  useEffect(()=>{
    if(config?.url&&config?.key){
      sbGetPriceItems(config.url,config.key)
        .then(items=>{ setPriceItems(items); setPriceLoaded(true); })
        .catch(()=>setPriceLoaded(true));
    }
  },[config]);

  // spec_prices: configが変わるたびに再取得
  useEffect(()=>{
    if(config?.url&&config?.key){
      sbGetSpecPrices(config.url,config.key).then(setSpecPrices).catch(()=>{});
    }
  },[config]);
  useEffect(()=>{
    if(config?.url&&config?.key){
      sbGetSubOptions(config.url,config.key).then(setSubOptions).catch(()=>{});
    }
  },[config]);
  useEffect(()=>{
    if(config?.url&&config?.key){
      sbGetFieldConfig(config.url,config.key).then(setFieldConfigs).catch(()=>{});
    }
  },[config]);
  useEffect(()=>{
    if(config?.url&&config?.key){
      sbGetSectionConfig(config.url,config.key).then(setSectionConfigs).catch(()=>{});
    }
  },[config]);

  function saveConfig(cfg){localStorage.setItem(CONFIG_KEY,JSON.stringify(cfg));setConfig(cfg);}

  const filtered=cases.filter(c=>{
    if(filterBuildType&&c.buildType!==filterBuildType)return false;
    if(filterStyles.length>0&&!filterStyles.includes(c.style))return false;
    if(filterLayouts.length>0&&!filterLayouts.includes(c.layout))return false;
    if(filterFloor&&c.floors!==filterFloor)return false;
    if(filterBudget&&!matchBudget(c.budget,filterBudget))return false;
    if(filterTsubo){const t=Number(c.tsubo)||0;
      if(filterTsubo==="〜20坪"&&t>=20)return false;
      else if(filterTsubo==="20〜25坪"&&(t<20||t>=25))return false;
      else if(filterTsubo==="25〜30坪"&&(t<25||t>=30))return false;
      else if(filterTsubo==="30〜35坪"&&(t<30||t>=35))return false;
      else if(filterTsubo==="35〜40坪"&&(t<35||t>=40))return false;
      else if(filterTsubo==="40〜45坪"&&(t<40||t>=45))return false;
      else if(filterTsubo==="45〜50坪"&&(t<45||t>=50))return false;
      else if(filterTsubo==="50坪〜"&&t<50)return false;
    }
    if(filterFeatures.length>0&&!filterFeatures.every(f=>c.features?.includes(f)))return false;
    if(showFavs&&!favorites.has(c._sbId))return false;
    return true;
  });

  function toggleFav(sbId,e){e?.stopPropagation();setFavorites(p=>{const s=new Set(p);s.has(sbId)?s.delete(sbId):s.add(sbId);return s;});}
  function toggleFF(item){setFFeatures(p=>p.includes(item)?p.filter(x=>x!==item):[...p,item]);}
  function toggleStyle(s){setFStyles(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);}
  function toggleLayout(s){setFLayouts(p=>p.includes(s)?p.filter(x=>x!==s):[...p,s]);}
  function clearFilters(){setFBuildType("");setFStyles([]);setFLayouts([]);setFFloor("");setFBudget("");setFTsubo("");setFFeatures([]);}
  const hasFilter=filterBuildType||filterStyles.length>0||filterLayouts.length>0||filterFloor||filterBudget||filterTsubo||filterFeatures.length>0;

  function openNew(){setEditingCase(null);setFormData({...EMPTY_CASE,highlights:["","","",""],rooms:[{name:"LDK",floor:1,jyou:""}],features:[],images:[],image:"",youtube:"",specs:{...DEFAULT_SPECS}});setSaveErr("");setView("adminForm");}
  function openEdit(c){setEditingCase(c._sbId);const d=JSON.parse(JSON.stringify({...EMPTY_CASE,...c,specs:Object.fromEntries(Object.keys(DEFAULT_SPECS).map(k=>[k,(c.specs||{})[k]||(DEFAULT_SPECS[k]||"")]))}));if(d.rooms&&d.rooms[0]&&d.rooms[0].area!==undefined&&d.rooms[0].jyou===undefined){d.rooms=d.rooms.map(r=>({...r,jyou:r.area||""}))}if(!d.floorImages||d.floorImages.length===0){d.floorImages=[];d.images=d.images||[];}setFormData(d);setSaveErr("");setView("adminForm");}

  async function handleSaveCase(){
    if(!formData.title){setSaveErr("タイトルを入力してください");return;}
    setSaveStatus("saving");setSaveErr("");
    try{
      let result;
      if(editingCase!=null){result=await sbUpdateCase(config.url,config.key,editingCase,formData);setCases(p=>p.map(c=>c._sbId===editingCase?result:c));}
      else{result=await sbInsertCase(config.url,config.key,formData);setCases(p=>[...p,result]);}
      setSaveStatus("saved");setTimeout(()=>{setSaveStatus("");setView("admin");},800);
    }catch(e){setSaveStatus("error");setSaveErr(e.message);}
  }
  async function handleDelete(sbId){
    try{await sbDeleteCase(config.url,config.key,sbId);setCases(p=>p.filter(c=>c._sbId!==sbId));}catch(e){alert(`削除失敗: ${e.message}`);}
    setDeleteConfirm(null);if(selectedCase?._sbId===sbId)setView("admin");
  }
  async function handleMainImg(e){const file=e.target.files?.[0];if(!file)return;setImgUploading(true);try{const u=await sbUploadImage(config.url,config.key,file);setFormData(f=>({...f,image:u}));}catch(e){alert(e.message);}finally{setImgUploading(false);if(imgRef.current)imgRef.current.value="";}}
  async function handleAddImg(e){const file=e.target.files?.[0];if(!file)return;setAddImgUploading(true);try{const u=await sbUploadImage(config.url,config.key,file);setFormData(f=>({...f,images:[...(f.images||[]),u]}));}catch(e){alert(e.message);}finally{setAddImgUploading(false);if(addImgRef.current)addImgRef.current.value="";}}
  async function handleFloorImg(e){const file=e.target.files?.[0];if(!file)return;setFloorImgUploading(true);try{const u=await sbUploadImage(config.url,config.key,file);setFormData(f=>({...f,floorImages:[...(f.floorImages||[]),u]}));}catch(e){alert(e.message);}finally{setFloorImgUploading(false);if(floorImgRef.current)floorImgRef.current.value="";}}
  async function analyzeFloorPlan(imgUrl, floorNum) {
    setAiAnalyzing(true); setAiFloor(floorNum);
    try {
      // 画像をbase64に変換
      const imgContent = await resizeImageToBase64(imgUrl, 1000);
      if(!imgContent) throw new Error('画像の読み込みに失敗しました');
      const base64 = imgContent.source.data;
      const mediaType = 'image/jpeg';

      const res = await fetch('/api/analyze',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens:1000,
          messages:[{
            role:'user',
            content:[
              imgContent,
              {type:'text',text:`この間取り図を見て、各部屋の名前と帖数を抽出してください。
必ずJSON配列のみを返してください（説明文なし）。
形式: [{"name":"LDK","jyou":"19"},{"name":"洋室1","jyou":"6"},...]
- nameは日本語の部屋名（LDK、洋室、主寝室、和室、玄関、洗面、浴室、トイレ、書斎、WICLなど）
- jyouは帖数の数値文字列（不明な場合は""）
- 廊下・収納等の小さなスペースは省略可
- 帖数が書いてない場合は""とする`}
            ]
          }]
        })
      });
      if(!res.ok){const t=await res.text();throw new Error(`APIエラー(${res.status}): ${t.slice(0,200)}`);}
      const data = await res.json();
      if(data.error) throw new Error(`APIエラー: ${data.error.message||JSON.stringify(data.error)}`);
      const text = data.content?.[0]?.text||'';
      // JSONを抽出
      const match = text.match(/\[.*\]/s);
      if(!match) throw new Error('解析結果を取得できませんでした');
      const rooms = JSON.parse(match[0]);
      // 既存の対象階の部屋を削除して新規追加
      setFormData(f=>{
        const kept = (f.rooms||[]).filter(r=>r.floor!==floorNum);
        const newRooms = rooms.map(r=>({name:r.name||'',floor:floorNum,jyou:r.jyou||''}));
        return {...f, rooms:[...kept,...newRooms]};
      });
      alert(`${floorNum===1?'1階':'2階'}の部屋を${rooms.length}件自動入力しました。内容を確認してください。`);
    } catch(e) {
      alert('AI解析エラー: '+e.message);
    } finally {
      setAiAnalyzing(false); setAiFloor(null);
    }
  }

  // 画像URLをリサイズしてbase64に変換（最大800px・品質0.7）
  async function resizeImageToBase64(url, maxSize=800) {
    return new Promise(async (resolve) => {
      try {
        const r = await fetch(url);
        const b = await r.blob();
        const bmp = await createImageBitmap(b);
        const scale = Math.min(1, maxSize / Math.max(bmp.width, bmp.height));
        const w = Math.round(bmp.width * scale);
        const h = Math.round(bmp.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(bmp, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        const b64 = dataUrl.split(',')[1];
        resolve({type:'image', source:{type:'base64', media_type:'image/jpeg', data:b64}});
      } catch(e) { resolve(null); }
    });
  }

  // AI全自動生成: 画像から タイトル・サブタイトル・コンセプト・ハイライトを生成
  async function autoGenerateAll() {
    const allImgs = [formData.image,...(formData.floorImages||[]),...(formData.images||[])].filter(Boolean);
    if(allImgs.length===0){ alert('先にメイン画像・間取り画像・パース画像を登録してください'); return; }
    setAiGenerating(true);
    try {
      // 外観/パース画像（最大2枚）+ 間取り画像（最大2枚）をbase64変換
      const perspTargets = [formData.image,...(formData.images||[])].filter(Boolean).slice(0,2);
      const floorTargets = (formData.floorImages||[]).filter(Boolean).slice(0,2);
      const [perspImgs, floorImgs] = await Promise.all([
        Promise.all(perspTargets.map(url=>resizeImageToBase64(url, 800))),
        Promise.all(floorTargets.map(url=>resizeImageToBase64(url, 800))),
      ]);
      const validImgs = [...perspImgs.filter(Boolean), ...floorImgs.filter(Boolean)];

      const styleInfo = `建物タイプ:${formData.buildType||''} スタイル:${formData.style||''} 間取り:${formData.layout||''} 階数:${formData.floors||''}`;
      const roomInfo = (formData.rooms||[]).filter(r=>r.name).map(r=>`${r.name}${r.jyou?r.jyou+'帖':''}`).join('・');
      const allFeatures = FEAT_CATEGORIES.flatMap(c=>c.items).join('・');

      const res = await fetch('/api/analyze',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          model:'claude-sonnet-4-20250514',
          max_tokens:2000,
          messages:[{
            role:'user',
            content:[
              ...validImgs,
              {type:'text',text:`あなたは住宅プレゼンのプロライターです。
画像と以下の情報から、住宅のプレゼン資料用テキストを生成してください。

建物情報: ${styleInfo}
部屋構成: ${roomInfo||'不明'}
選択可能なこだわりタグ: ${allFeatures}

【面積の読み取り方】
間取り図に「1F 67.23㎡」「延床面積 123.45㎡」「敷地面積 200.00㎡」などの数値が記載されていればそれを読み取ってください。
記載がない場合は "" にしてください。数値のみ（単位なし）で返してください。

以下のJSON形式のみで返してください（余計な文字一切不要）:
{
  "title": "キャッチーで詩的な住宅タイトル（15文字以内）",
  "subtitle": "暮らしの魅力を伝えるサブタイトル（30文字以内）",
  "concept": "この家のコンセプトや設計の想いを3〜5文（200文字程度・です・ます調）",
  "highlights": ["特徴1（20文字以内）","特徴2","特徴3","特徴4","特徴5"],
  "features": ["タグ1","タグ2"],
  "area": { "floor1": "67.23", "floor2": "55.00", "land": "200.00" }
}
※ area の値は数値文字列（例: "67.23"）または不明なら ""。絶対に説明文を入れないこと。`}
            ]
          }]
        })
      });
      if(!res.ok){const t=await res.text();throw new Error(`APIエラー(${res.status}): ${t.slice(0,200)}`);}
      const data = await res.json();
      if(data.error) throw new Error(`APIエラー: ${data.error.message||JSON.stringify(data.error)}`);
      const text = data.content?.[0]?.text||'';
      const match = text.match(/\{[\s\S]*\}/);
      if(!match) throw new Error('生成結果を取得できませんでした');
      const result = JSON.parse(match[0]);
      setFormData(f=>{
        const f1 = result.area?.floor1 || f.area?.floor1 || "";
        const f2 = result.area?.floor2 || f.area?.floor2 || "";
        const land = result.area?.land || f.area?.land || "";
        const total = f1 && f2 ? (Number(f1)+Number(f2)).toFixed(2) : f1||f2||f.area?.total||"";
        const tsubo = total ? (Number(total)/3.306).toFixed(1) : f.tsubo||"";
        return {
          ...f,
          title: result.title||f.title,
          subtitle: result.subtitle||f.subtitle,
          concept: result.concept||f.concept,
          highlights: result.highlights?.length>0 ? result.highlights : f.highlights,
          features: result.features?.length>0 ? result.features : f.features,
          area: { ...f.area, floor1: f1, floor2: f2, land, total },
          tsubo,
        };
      });
      alert('タイトル・コンセプト・こだわり・面積を生成しました！内容を確認して必要に応じて修正してください。');
    } catch(e) {
      alert('AI生成エラー: '+e.message);
    } finally {
      setAiGenerating(false);
    }
  }

  async function batchAutoGenerate() {
    const targets = cases.filter(c=>{
      const hasImg = !!(c.image||(c.images||[]).length>0||(c.floorImages||[]).length>0);
      const missingData = !c.concept || !(c.features||[]).length || !c.area?.floor1;
      return hasImg && missingData;
    });
    if(targets.length===0){ alert('未入力の物件（画像あり）が見つかりませんでした'); return; }
    if(!window.confirm(`${targets.length}件の物件にAI自動入力を行います。しばらく時間がかかります。よろしいですか？`)) return;
    setBatchProcessing(true);
    setBatchProgress({done:0,total:targets.length,errors:0});
    const allFeatures = FEAT_CATEGORIES.flatMap(c=>c.items).join('・');
    let errors = 0;
    for(let i=0;i<targets.length;i++){
      const c = targets[i];
      try {
        const perspTargets = [c.image,...(c.images||[])].filter(Boolean).slice(0,2);
        const floorTargets = (c.floorImages||[]).filter(Boolean).slice(0,2);
        const [perspImgs, floorImgs] = await Promise.all([
          Promise.all(perspTargets.map(url=>resizeImageToBase64(url, 800))),
          Promise.all(floorTargets.map(url=>resizeImageToBase64(url, 800))),
        ]);
        const validImgs = [...perspImgs.filter(Boolean), ...floorImgs.filter(Boolean)];
        if(validImgs.length===0){ errors++; setBatchProgress(p=>({...p,done:p.done+1,errors:p.errors+1})); continue; }

        const styleInfo = `建物タイプ:${c.buildType||''} スタイル:${c.style||''} 間取り:${c.layout||''} 階数:${c.floors||''}`;
        const roomInfo = (c.rooms||[]).filter(r=>r.name).map(r=>`${r.name}${r.jyou?r.jyou+'帖':''}`).join('・');

        const res = await fetch('/api/analyze',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            model:'claude-sonnet-4-20250514',
            max_tokens:2000,
            messages:[{
              role:'user',
              content:[
                ...validImgs,
                {type:'text',text:`あなたは住宅プレゼンのプロライターです。
画像と以下の情報から、住宅のプレゼン資料用テキストを生成してください。

建物情報: ${styleInfo}
部屋構成: ${roomInfo||'不明'}
選択可能なこだわりタグ: ${allFeatures}

【面積の読み取り方】
間取り図に「1F 67.23㎡」「延床面積 123.45㎡」「敷地面積 200.00㎡」などの数値が記載されていればそれを読み取ってください。
記載がない場合は "" にしてください。数値のみ（単位なし）で返してください。

以下のJSON形式のみで返してください（余計な文字一切不要）:
{
  "title": "キャッチーで詩的な住宅タイトル（15文字以内）",
  "subtitle": "暮らしの魅力を伝えるサブタイトル（30文字以内）",
  "concept": "この家のコンセプトや設計の想いを3〜5文（200文字程度・です・ます調）",
  "highlights": ["特徴1（20文字以内）","特徴2","特徴3","特徴4","特徴5"],
  "features": ["タグ1","タグ2"],
  "area": { "floor1": "67.23", "floor2": "55.00", "land": "200.00" }
}
※ area の値は数値文字列（例: "67.23"）または不明なら ""。絶対に説明文を入れないこと。`}
              ]
            }]
          })
        });
        if(!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if(data.error) throw new Error(data.error.message||'APIエラー');
        const text = data.content?.[0]?.text||'';
        const match = text.match(/\{[\s\S]*\}/);
        if(!match) throw new Error('生成結果を取得できませんでした');
        const result = JSON.parse(match[0]);

        const f1 = result.area?.floor1 || c.area?.floor1 || "";
        const f2 = result.area?.floor2 || c.area?.floor2 || "";
        const land = result.area?.land || c.area?.land || "";
        const total = f1 && f2 ? (Number(f1)+Number(f2)).toFixed(2) : f1||f2||c.area?.total||"";
        const tsubo = total ? (Number(total)/3.306).toFixed(1) : c.tsubo||"";

        const updated = {
          ...c,
          title: result.title||c.title,
          subtitle: result.subtitle||c.subtitle,
          concept: result.concept||c.concept,
          highlights: result.highlights?.length>0 ? result.highlights : (c.highlights||[]),
          features: result.features?.length>0 ? result.features : (c.features||[]),
          area: { ...(c.area||{}), floor1: f1, floor2: f2, land, total },
          tsubo,
        };
        await sbUpdateCase(config.url, config.key, c._sbId, updated);
        setCases(p=>p.map(x=>x._sbId===c._sbId?{...updated,_sbId:c._sbId}:x));
      } catch(e) {
        errors++;
      }
      setBatchProgress({done:i+1,total:targets.length,errors});
      if(i<targets.length-1) await new Promise(r=>setTimeout(r,500));
    }
    setBatchProcessing(false);
    alert(`一括AI自動入力が完了しました。\n成功: ${targets.length-errors}件 / エラー: ${errors}件`);
  }

  async function batchApplyDefaultSpecs() {
    const targets = cases.filter(c => {
      const sp = c.specs || {};
      return Object.keys(DEFAULT_SPECS).some(k => DEFAULT_SPECS[k] && !sp[k]);
    });
    if(targets.length===0){ alert('仕様が未入力の物件が見つかりませんでした'); return; }
    if(!window.confirm(`${targets.length}件の物件の未入力仕様にデフォルト値を適用します。よろしいですか？`)) return;
    let errors = 0;
    for(const c of targets){
      try{
        const newSpecs = Object.fromEntries(Object.keys(DEFAULT_SPECS).map(k=>[k,(c.specs||{})[k]||(DEFAULT_SPECS[k]||"")]));
        const updated = {...c, specs: newSpecs};
        await sbUpdateCase(config.url, config.key, c._sbId, updated);
        setCases(p=>p.map(x=>x._sbId===c._sbId?{...updated,_sbId:c._sbId}:x));
      }catch(e){ errors++; }
    }
    alert(`仕様デフォルト適用が完了しました。\n成功: ${targets.length-errors}件 / エラー: ${errors}件`);
  }

  // ドラッグ＆ドロップ（部屋）
  function onDragStart(i){setDragIdx(i);}
  function onImgDragStart(i){setImgDragIdx(i);}
  function onImgDragOver(e,i){e.preventDefault();if(imgDragIdx===null||imgDragIdx===i)return;const imgs=[...(formData.images||[])];const[moved]=imgs.splice(imgDragIdx,1);imgs.splice(i,0,moved);setFormData(f=>({...f,images:imgs}));setImgDragIdx(i);}
  function onImgDragEnd(){setImgDragIdx(null);}
  function onDragOver(e,i){e.preventDefault();if(dragIdx===null||dragIdx===i)return;const rs=[...formData.rooms];const[moved]=rs.splice(dragIdx,1);rs.splice(i,0,moved);setFormData(f=>({...f,rooms:rs}));setDragIdx(i);}
  function onDragEnd(){setDragIdx(null);}

  function setSpec(k,v){setFormData(f=>({...f,specs:{...f.specs,[k]:v}}));}

  const currentCase=selectedCase?(cases.find(c=>c._sbId===selectedCase._sbId)||selectedCase):null;
  if(!config)return <SetupScreen onSave={saveConfig}/>;

  return(
    <div style={{fontFamily:"'Noto Serif JP','Georgia',serif",background:"#faf8f5",minHeight:"100vh",color:"#1a1612"}}>
      <style>{`*{box-sizing:border-box}button,input,textarea,select{font-family:inherit}.card{transition:transform .2s,box-shadow .2s;cursor:pointer}.card:hover{transform:translateY(-3px);box-shadow:0 12px 36px rgba(0,0,0,.1)!important}@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}.thumb-img{cursor:pointer;transition:opacity .15s}.thumb-img:hover{opacity:.8}.pdf-print-area{display:none}.pdf-page{page-break-after:always}`}</style>

      {pdfSelectModal&&<PdfSelectModal onClose={()=>{setPdfSelectModal(null);setPdfCustomerName("");}} onGenerate={name=>{setPdfModal({c:pdfSelectModal,customerName:name});setPdfSelectModal(null);}}/>}
      {pdfModal&&<PdfPrintModal c={pdfModal.c} customerName={pdfModal.customerName} similarCases={cases.filter(x=>x._sbId!==pdfModal.c._sbId&&(x.layout===pdfModal.c.layout||x.style===pdfModal.c.style)).slice(0,3)} onClose={()=>setPdfModal(null)} priceItemsForPdf={priceItems}/>}
      {lightbox&&<Lightbox images={lightbox.images} idx={lightbox.idx} onClose={()=>setLightbox(null)} onPrev={()=>setLightbox(l=>({...l,idx:(l.idx-1+l.images.length)%l.images.length}))} onNext={()=>setLightbox(l=>({...l,idx:(l.idx+1)%l.images.length}))}/>}

      <header style={{background:"white",borderBottom:"1px solid #e8e2d8",position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 28px",height:58}}>
          <div onClick={()=>setView("gallery")} style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none"><path d="M14 3L3 11v14h8v-8h6v8h8V11L14 3z" stroke="#c9a96e" strokeWidth="1.5" fill="none" strokeLinejoin="round"/></svg>
            <div><div style={{fontSize:15,fontWeight:700,letterSpacing:".04em"}}>間取り検索</div><div style={{fontSize:9,color:"#a89a8a",letterSpacing:".12em"}}>Powered by Supabase</div></div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            {favorites.size>0&&<button onClick={()=>{setShowFavs(!showFavs);setView("gallery");}} style={{padding:"5px 12px",border:`1px solid ${showFavs?"#c9a96e":"#e0d8cc"}`,borderRadius:20,background:showFavs?"#fff8ee":"white",cursor:"pointer",fontSize:12,color:showFavs?"#c9a96e":"#5a4a3a"}}>♥ {favorites.size}</button>}
            <button onClick={()=>setView(["admin","adminForm","landAdmin","market","subOptionAdmin","fieldOrderAdmin"].includes(view)?"gallery":(adminUnlocked?"admin":"adminLogin"))} style={{padding:"5px 12px",border:"1px solid #e0d8cc",borderRadius:20,background:["admin","adminForm","landAdmin","market","subOptionAdmin","fieldOrderAdmin"].includes(view)?"#fff8ee":"white",cursor:"pointer",fontSize:12,color:"#8a7a6a"}}>{["admin","adminForm","landAdmin","market","subOptionAdmin","fieldOrderAdmin"].includes(view)?"← ギャラリーへ":"⚙ 管理"}</button>
          </div>
        </div>
      </header>

      {loading&&<div style={{textAlign:"center",padding:"60px",color:"#8a7a6a"}}>読み込み中...</div>}
      {loadErr&&<div style={{margin:"20px 28px",padding:"12px 16px",background:"#fce4e4",borderRadius:8,color:"#c0392b",fontSize:13,display:"flex",justifyContent:"space-between",alignItems:"center"}}><span>⚠ {loadErr}</span><button onClick={()=>fetchCases(config)} style={{padding:"4px 12px",border:"1px solid #c0392b",borderRadius:5,background:"white",color:"#c0392b",cursor:"pointer",fontSize:12}}>再試行</button></div>}

      {/* ── ADMIN LOGIN ── */}
      {view==="adminLogin"&&(
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"80vh"}}>
          <div style={{background:"white",borderRadius:14,padding:"36px 44px",border:"1px solid #e8e2d8",textAlign:"center",width:340}}>
            <div style={{fontSize:32,marginBottom:14}}>🔐</div>
            <h2 style={{margin:"0 0 16px",fontSize:18}}>管理パネル</h2>
            <input type="password" value={pwInput} onChange={e=>setPwInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){if(pwInput===ADMIN_PASSWORD){setAdminUnlocked(true);setView("admin");setPwError(false);}else setPwError(true);}}} placeholder="パスワード" style={{...inp,marginBottom:8,border:`1px solid ${pwError?"#e74c3c":"#d4cfc5"}`}}/>
            {pwError&&<div style={{color:"#e74c3c",fontSize:12,marginBottom:8}}>パスワードが違います</div>}
            <button onClick={()=>{if(pwInput===ADMIN_PASSWORD){setAdminUnlocked(true);setView("admin");setPwError(false);}else setPwError(true);}} style={{width:"100%",padding:10,background:"#1a1612",color:"#c9a96e",border:"none",borderRadius:8,fontSize:14,cursor:"pointer",fontWeight:700}}>ログイン</button>
          </div>
        </div>
      )}

      {/* ── ADMIN PANEL ── */}
      {view==="admin"&&adminUnlocked&&(
        <div style={{maxWidth:1100,margin:"0 auto",padding:"28px 28px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
              <h2 style={{margin:0,fontSize:20}}>間取り事例の管理</h2>
              <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"flex-end"}}>
                <button onClick={batchAutoGenerate} disabled={batchProcessing} style={{padding:"9px 16px",background:batchProcessing?"#a89a8a":"#1e3a5f",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:batchProcessing?"not-allowed":"pointer",fontWeight:700}}>
                  {batchProcessing?`⏳ 処理中... ${batchProgress.done}/${batchProgress.total}件`:"🤖 未入力物件を一括AI自動入力"}
                </button>
                <button onClick={batchApplyDefaultSpecs} style={{padding:"9px 16px",background:"#5a7a5a",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>⚙ 仕様デフォルト一括適用</button>
                <button onClick={()=>setSpecPriceAdminOpen(true)} style={{padding:"9px 16px",background:"#3a5a8a",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>💰 仕様価格設定</button>
                <button onClick={()=>setView("subOptionAdmin")} style={{padding:"9px 16px",background:"#5a3a8a",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>🔧 サブオプション管理</button>
                <button onClick={()=>setView("fieldOrderAdmin")} style={{padding:"9px 16px",background:"#2a6a6a",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>📋 項目の並び順・表示設定</button>
                <button onClick={()=>setView("landAdmin")} style={{padding:"9px 16px",background:"#5a7a3a",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>🏞 売土地管理</button>
                <button onClick={()=>setView("market")} style={{padding:"9px 16px",background:"#8a5a3a",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>📈 相場・地価</button>
                <button onClick={()=>fetchCases(config)} style={{padding:"7px 14px",border:"1px solid #c9b89a",borderRadius:7,background:"white",cursor:"pointer",fontSize:12}}>↺</button>
                <button onClick={openNew} style={{padding:"9px 20px",background:"#c9a96e",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>＋ 新規追加</button>
              </div>
          </div>
          {cases.length===0&&!loading&&<div style={{textAlign:"center",padding:"60px",color:"#8a7a6a"}}><div style={{fontSize:40,opacity:.3,marginBottom:10}}>🏠</div><div>事例がまだありません</div></div>}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:18}}>
            {cases.map(c=>{const csi=STYLES_DEF[c.style]||STYLES_DEF["ナチュラル"];return(
              <div key={c._sbId} style={{background:"white",borderRadius:11,overflow:"hidden",border:"1px solid #e8e2d8"}}>
                <div style={{position:"relative"}}><CaseImage c={c} height={120}/><div style={{position:"absolute",top:7,left:7,background:csi.accent,color:"white",padding:"2px 9px",borderRadius:20,fontSize:10,fontWeight:700}}>{c.style}</div></div>
                <div style={{padding:"12px 14px"}}>
                  <div style={{fontWeight:700,fontSize:12,marginBottom:2}}>{c.title||"（未設定）"}</div>
                  <div style={{fontSize:11,color:"#8a7a6a",marginBottom:10}}>{c.buildType} / {c.layout} / {c.floors}</div>
                  <div style={{display:"flex",gap:7}}><button onClick={()=>openEdit(c)} style={{flex:1,padding:"6px",border:"1px solid #c9b89a",borderRadius:6,background:"white",cursor:"pointer",fontSize:12}}>✏ 編集</button><button onClick={()=>setDeleteConfirm(c._sbId)} style={{padding:"6px 11px",border:"1px solid #f5c6cb",borderRadius:6,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:12}}>削除</button></div>
                </div>
              </div>
            );})}
          </div>
          {deleteConfirm&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200}}><div style={{background:"white",borderRadius:12,padding:"32px 36px",textAlign:"center",maxWidth:320,width:"90%"}}><div style={{fontSize:36,marginBottom:12}}>🗑️</div><h3 style={{margin:"0 0 6px"}}>削除しますか？</h3><p style={{color:"#6a5a4a",fontSize:13,margin:"0 0 20px"}}>データも削除されます。</p><div style={{display:"flex",gap:10,justifyContent:"center"}}><button onClick={()=>setDeleteConfirm(null)} style={{padding:"9px 20px",border:"1px solid #d4cfc5",borderRadius:7,background:"white",cursor:"pointer"}}>キャンセル</button><button onClick={()=>handleDelete(deleteConfirm)} style={{padding:"9px 20px",background:"#c0392b",color:"white",border:"none",borderRadius:7,cursor:"pointer",fontWeight:700}}>削除する</button></div></div></div>}

          {/* 仕様価格設定モーダル */}
          {specPriceAdminOpen&&(()=>{
            const solarOpts=SOLAR_KW.map(v=>v+"kW");
            const batteryOpts=BATTERY_KWH.map(v=>v+"kWh");
            const orderedFieldDefs=adminFieldDefs(fieldConfigs);
            const allFields=orderedFieldDefs.map(f=>{
              if(f.key==="solarKw")return{key:f.key,label:f.label,opts:allOptsWithMeta(f.key,specPrices,solarOpts)};
              if(f.key==="batteryKwh")return{key:f.key,label:f.label,opts:allOptsWithMeta(f.key,specPrices,batteryOpts)};
              return{key:f.key,label:f.label,opts:allOptsWithMeta(f.key,specPrices)};
            });
            async function persistOptOrder(field,list){
              for(let i=0;i<list.length;i++){
                const o=list[i];
                const item={spec_field:field,spec_value:o.value,price:o.row?o.row.price:0,note:o.row?.note||"",sort_order:i*10,hidden:!!o.hidden,is_option:!!o.row?.is_option,...(o.row?.image_url?{image_url:o.row.image_url}:{}),...(o.row?.id?{id:o.row.id}:{})};
                const saved=await sbUpsertSpecPrice(config.url,config.key,item);
                setSpecPrices(prev=>{const next=prev.filter(p=>!(p.spec_field===field&&p.spec_value===o.value));return[...next,saved];});
              }
            }
            async function handleDropOpt(field,list,fromIdx,toIdx){
              try{await persistOptOrder(field,reorderArray(list,fromIdx,toIdx));}catch(e){alert("並び替え失敗: "+e.message);}
            }
            async function handleToggleHidden(field,opt){
              try{
                const item={spec_field:field,spec_value:opt.value,price:opt.row?opt.row.price:0,note:opt.row?.note||"",sort_order:opt.sort,hidden:!opt.hidden,is_option:!!opt.row?.is_option,...(opt.row?.image_url?{image_url:opt.row.image_url}:{}),...(opt.row?.id?{id:opt.row.id}:{})};
                const saved=await sbUpsertSpecPrice(config.url,config.key,item);
                setSpecPrices(prev=>{const next=prev.filter(p=>!(p.spec_field===field&&p.spec_value===opt.value));return[...next,saved];});
              }catch(e){alert("更新失敗: "+e.message);}
            }
            async function setStandard(field,val){
              const k=`${field}__${val}`;
              const entry=localPrices[k]||{price:"0",note:""};
              setSpecPriceSaving(s=>({...s,[k]:true}));
              try{
                const item={spec_field:field,spec_value:val,price:0,note:entry.note||"",is_option:false,...(entry.id?{id:entry.id}:{})};
                const saved=await sbUpsertSpecPrice(config.url,config.key,item);
                setLocalPrices(p=>({...p,[k]:{price:"0",id:saved.id,note:saved.note||"",image_url:saved.image_url||""}}));
                setSpecPrices(prev=>{const next=prev.filter(p=>!(p.spec_field===field&&p.spec_value===val));return[...next,saved];});
              }catch(e){alert("保存失敗: "+e.message);}
              finally{setSpecPriceSaving(s=>({...s,[k]:false}));}
            }
            async function setOption(field,val){
              const k=`${field}__${val}`;
              const entry=localPrices[k]||{price:"0",note:""};
              setSpecPriceSaving(s=>({...s,[k]:true}));
              try{
                const item={spec_field:field,spec_value:val,price:Number(entry.price)||0,note:entry.note||"",is_option:true,...(entry.id?{id:entry.id}:{})};
                const saved=await sbUpsertSpecPrice(config.url,config.key,item);
                setLocalPrices(p=>({...p,[k]:{price:String(saved.price),id:saved.id,note:saved.note||"",image_url:saved.image_url||""}}));
                setSpecPrices(prev=>{const next=prev.filter(p=>!(p.spec_field===field&&p.spec_value===val));return[...next,saved];});
              }catch(e){alert("保存失敗: "+e.message);}
              finally{setSpecPriceSaving(s=>({...s,[k]:false}));}
            }
            async function addNewOpt(){
              const field=newOptField.trim();const val=newOptValue.trim();
              if(!field||!val)return;
              const baseOpts=SPEC_OPTS[field]||[];
              const k=`${field}__${val}`;
              if(localPrices[k]||baseOpts.includes(val)){alert("このオプションは既に存在します");return;}
              setNewOptAdding(true);
              try{
                const item={spec_field:field,spec_value:val,price:0,note:""};
                const saved=await sbUpsertSpecPrice(config.url,config.key,item);
                setLocalPrices(p=>({...p,[k]:{price:"0",id:saved.id,note:""}}));
                setSpecPrices(prev=>[...prev,saved]);
                setNewOptValue("");
              }catch(e){alert("追加失敗: "+e.message);}
              finally{setNewOptAdding(false);}
            }
            async function handleUploadSpecImage(field,val,file){
              const k=`${field}__${val}`;
              setSpecImgUploading(k);
              try{
                file=await resizeImageFile(file);
                const ext=file.name.split(".").pop()||"jpg";
                const filename=`spec_${field}_${val}.${ext}`.replace(/[^\w.\-]/g,"_");
                const upRes=await fetch(`${config.url}/storage/v1/object/case-images/theme-images/${filename}`,{
                  method:"POST",
                  headers:{"apikey":config.key,"Authorization":`Bearer ${config.key}`,"Content-Type":file.type,"x-upsert":"true"},
                  body:file,
                });
                if(!upRes.ok){const t=await upRes.text();throw new Error(`アップロード失敗: ${t}`);}
                const publicUrl=`${config.url}/storage/v1/object/public/case-images/theme-images/${filename}`;
                const entry=localPrices[k]||{price:"0",note:""};
                const item={spec_field:field,spec_value:val,price:Number(entry.price)||0,note:entry.note||"",image_url:publicUrl,...(entry.id?{id:entry.id}:{})};
                const saved=await sbUpsertSpecPrice(config.url,config.key,item);
                setLocalPrices(p=>({...p,[k]:{price:String(saved.price),id:saved.id,note:saved.note||"",image_url:saved.image_url||""}}));
                setSpecPrices(prev=>{const next=prev.filter(p=>!(p.spec_field===field&&p.spec_value===val));return[...next,saved];});
              }catch(e){alert("エラー: "+e.message);}
              finally{setSpecImgUploading(null);}
            }
            async function renameOpt(field,opt){
              const oldVal=opt.value;
              const newVal=editOptDraft.trim();
              if(!newVal){setEditingOptKey("");return;}
              if(newVal===oldVal){setEditingOptKey("");return;}
              const current=allOptsWithMeta(field,specPrices).map(o=>o.value).filter(v=>v!==oldVal);
              if(current.includes(newVal)){alert("その名前は既に使われています");return;}
              const k=`${field}__${oldVal}`;
              setSpecPriceSaving(s=>({...s,[k]:true}));
              try{
                let savedActive;
                if(opt.isDbOnly){
                  const item={id:opt.row.id,spec_field:field,spec_value:newVal,price:opt.row.price,note:opt.row.note||"",sort_order:opt.row.sort_order,hidden:!!opt.row.hidden,is_option:!!opt.row.is_option,...(opt.row.image_url?{image_url:opt.row.image_url}:{})};
                  savedActive=await sbUpsertSpecPrice(config.url,config.key,item);
                  setSpecPrices(prev=>{const next=prev.filter(p=>p.id!==opt.row.id);return[...next,savedActive];});
                }else{
                  const oldRow=opt.row;
                  const hideItem={spec_field:field,spec_value:oldVal,price:oldRow?oldRow.price:0,note:oldRow?.note||"",sort_order:oldRow?.sort_order??opt.sort,hidden:true,is_option:!!oldRow?.is_option,...(oldRow?.image_url?{image_url:oldRow.image_url}:{}),...(oldRow?.id?{id:oldRow.id}:{})};
                  const savedHide=await sbUpsertSpecPrice(config.url,config.key,hideItem);
                  const newItem={spec_field:field,spec_value:newVal,price:oldRow?oldRow.price:0,note:oldRow?.note||"",sort_order:savedHide.sort_order,hidden:false,is_option:!!oldRow?.is_option,...(oldRow?.image_url?{image_url:oldRow.image_url}:{})};
                  savedActive=await sbUpsertSpecPrice(config.url,config.key,newItem);
                  setSpecPrices(prev=>{const next=prev.filter(p=>p.id!==savedHide.id);return[...next,savedHide,savedActive];});
                }
                const affectedSubs=subOptions.filter(s=>s.spec_field===field&&s.parent_value===oldVal);
                for(const s of affectedSubs){
                  const savedSub=await sbUpsertSubOption(config.url,config.key,{...s,parent_value:newVal});
                  setSubOptions(prev=>prev.map(p=>p.id===s.id?savedSub:p));
                }
                setLocalPrices(p=>{const n={...p};delete n[k];n[`${field}__${newVal}`]={price:String(savedActive.price),id:savedActive.id,note:savedActive.note||"",image_url:savedActive.image_url||""};return n;});
                setEditingOptKey("");
              }catch(e){alert("名前の変更に失敗しました: "+e.message);}
              finally{setSpecPriceSaving(s=>({...s,[k]:false}));}
            }
            async function deleteOpt(field,opt){
              const val=opt.value;
              const msg=opt.isDbOnly?`「${val}」を完全に削除しますか？この操作は元に戻せません。`:`「${val}」を削除しますか？（一覧から非表示になります。必要であれば後で管理者が復元できます）`;
              if(!window.confirm(msg))return;
              const k=`${field}__${val}`;
              try{
                if(opt.isDbOnly&&opt.row?.id){
                  await sbDeleteSpecPrice(config.url,config.key,opt.row.id);
                  setSpecPrices(prev=>prev.filter(p=>p.id!==opt.row.id));
                  setLocalPrices(p=>{const n={...p};delete n[k];return n;});
                }else{
                  await handleToggleHidden(field,opt);
                }
              }catch(e){alert("削除に失敗しました: "+e.message);}
            }
            return(
              <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",display:"flex",alignItems:"flex-start",justifyContent:"center",zIndex:300,overflowY:"auto",padding:"40px 20px"}}>
                <div style={{background:"white",borderRadius:12,width:"100%",maxWidth:860,padding:"28px 32px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
                    <h3 style={{margin:0,fontSize:18}}>💰 仕様価格設定</h3>
                    <button onClick={()=>setSpecPriceAdminOpen(false)} style={{background:"none",border:"none",fontSize:22,cursor:"pointer",color:"#888"}}>✕</button>
                  </div>
                  <p style={{fontSize:12,color:"#6a5a4a",marginTop:0,marginBottom:20}}>各仕様オプションが「標準」か「オプション」かを設定してください。金額はここでは設定しません（必要であればサブオプション管理の差額で設定してください）。</p>
                  {allFields.map(({key,label,opts})=>(
                    <div key={key} style={{marginBottom:20,padding:16,border:"1px solid #e8e2d8",borderRadius:8}}>
                      <div style={{fontSize:13,fontWeight:700,color:"#3a3028",marginBottom:10}}>{label}</div>
                      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:8}}>
                        {opts.map((o,idx)=>{
                          const opt=o.value;
                          const k=`${key}__${opt}`;
                          const entry=localPrices[k]||{price:"",note:"",image_url:""};
                          const isDbOnly=o.isDbOnly;
                          return(
                            <div key={opt} {...dropRowHandlers(idx,(from,to)=>handleDropOpt(key,opts,from,to))} style={{background:o.hidden?"#f2f2f0":"#faf8f5",opacity:o.hidden?0.6:1,border:`1px solid ${isDbOnly?"#f5c6cb":"#e0d8d0"}`,borderRadius:6,padding:"8px 12px"}}>
                              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6,gap:4}}>
                                {editingOptKey===k?(
                                  <div style={{display:"flex",gap:4,flex:1,alignItems:"center"}}>
                                    <input autoFocus value={editOptDraft} onChange={e=>setEditOptDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing)renameOpt(key,o);if(e.key==="Escape")setEditingOptKey("");}} style={{flex:1,fontSize:12,padding:"3px 6px",border:"1px solid #3a5a8a",borderRadius:4,minWidth:0}}/>
                                    <button onClick={()=>renameOpt(key,o)} disabled={specPriceSaving[k]} style={{fontSize:11,padding:"3px 8px",border:"none",borderRadius:4,background:"#3a5a8a",color:"white",cursor:"pointer",flexShrink:0}}>✓</button>
                                    <button onClick={()=>setEditingOptKey("")} style={{fontSize:11,padding:"3px 8px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",cursor:"pointer",flexShrink:0}}>✕</button>
                                  </div>
                                ):(
                                  <div style={{fontSize:12,color:"#5a4a3a",display:"flex",alignItems:"center",gap:4,minWidth:0}}>
                                    <span>{opt}</span>
                                    {isDbOnly&&<span style={{fontSize:10,background:"#fce4ec",color:"#c62828",padding:"1px 5px",borderRadius:4,flexShrink:0}}>追加</span>}
                                    {o.hidden&&<span style={{fontSize:10,background:"#eee",color:"#888",padding:"1px 5px",borderRadius:4,flexShrink:0}}>非表示</span>}
                                    <button onClick={()=>{setEditingOptKey(k);setEditOptDraft(opt);}} title="名前を編集" style={{fontSize:11,background:"none",border:"none",cursor:"pointer",color:"#8a7a6a",padding:0,flexShrink:0}}>✏️</button>
                                  </div>
                                )}
                                <div {...dragHandleProps(idx)} title="ドラッグで並び替え" style={{fontSize:14,color:"#a89a8a",cursor:"grab",userSelect:"none",flexShrink:0}}>⠿</div>
                              </div>
                              <div {...dropZoneHandlers(file=>handleUploadSpecImage(key,opt,file))} style={{display:"flex",gap:8,alignItems:"center",marginBottom:6,padding:"4px 6px",border:"1px dashed #cfc4b4",borderRadius:6}}>
                                <div style={{width:44,height:32,borderRadius:4,overflow:"hidden",flexShrink:0,background:"#eee",display:"flex",alignItems:"center",justifyContent:"center"}}>
                                  {entry.image_url?<img src={entry.image_url} style={{width:"100%",height:"100%",objectFit:opt==="FourS"?"contain":"cover"}} onError={e=>e.currentTarget.style.display="none"}/>:<span style={{fontSize:14}}>📷</span>}
                                </div>
                                <label style={{padding:"3px 8px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",color:"#5a4a3a",cursor:specImgUploading===k?"not-allowed":"pointer",fontSize:10,whiteSpace:"nowrap"}}>
                                  {specImgUploading===k?"⏳":"画像を選ぶ"}
                                  <input type="file" accept="image/*" style={{display:"none"}} disabled={specImgUploading===k} onChange={e=>{if(e.target.files[0])handleUploadSpecImage(key,opt,e.target.files[0]);e.target.value="";}}/>
                                </label>
                                <span style={{fontSize:9,color:"#a89a8a"}}>またはドラッグ&ドロップ</span>
                              </div>
                              {(()=>{
                                const optionMode=!!o.row?.is_option;
                                return(
                                  <div style={{display:"flex",gap:6,marginBottom:6}}>
                                    <button onClick={()=>setStandard(key,opt)} disabled={specPriceSaving[k]} style={{flex:1,padding:"5px 8px",border:!optionMode?"1px solid #1e7c3f":"1px solid #d4cfc5",borderRadius:5,background:!optionMode?"#1e7c3f":"white",color:!optionMode?"white":"#6a5a4a",cursor:specPriceSaving[k]?"not-allowed":"pointer",fontSize:11,fontWeight:700}}>標準</button>
                                    <button onClick={()=>setOption(key,opt)} disabled={specPriceSaving[k]} style={{flex:1,padding:"5px 8px",border:optionMode?"1px solid #c65a00":"1px solid #d4cfc5",borderRadius:5,background:optionMode?"#c65a00":"white",color:optionMode?"white":"#6a5a4a",cursor:specPriceSaving[k]?"not-allowed":"pointer",fontSize:11,fontWeight:700}}>オプション</button>
                                  </div>
                                );
                              })()}
                              <button onClick={()=>{setSubOptAdminField(key);setSubOptForm(f=>({...f,spec_field:key,parent_value:opt}));setSpecPriceAdminOpen(false);setView("subOptionAdmin");}} style={{width:"100%",padding:"5px 8px",border:"1px solid #d8cdf0",borderRadius:5,background:"#f5f0fc",color:"#5a3a8a",cursor:"pointer",fontSize:11,fontWeight:600,marginBottom:6}}>🔧 「{opt}」のテーマ違い・シリーズを追加</button>
                              <div style={{display:"flex",gap:6}}>
                                {o.hidden?(
                                  <button onClick={()=>handleToggleHidden(key,o)} style={{flex:1,padding:"4px 8px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",color:"#6a5a4a",cursor:"pointer",fontSize:10}}>復元する</button>
                                ):(
                                  <button onClick={()=>deleteOpt(key,o)} style={{flex:1,padding:"4px 8px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:10}}>{isDbOnly?"完全に削除":"削除"}</button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {/* 新規オプション追加フォーム */}
                  <div style={{marginTop:24,padding:20,border:"2px dashed #c9b89a",borderRadius:8,background:"#fffdf8"}}>
                    <div style={{fontSize:13,fontWeight:700,color:"#3a3028",marginBottom:6}}>＋ 新しい仕様オプションを追加</div>
                    <p style={{fontSize:11,color:"#8a7a6a",margin:"0 0 14px"}}>標準選択肢にないメーカー・仕様を追加できます。追加後は上の欄で価格設定できます。</p>
                    <div style={{display:"flex",gap:10,alignItems:"flex-end",flexWrap:"wrap"}}>
                      <div style={{flex:"0 0 200px"}}>
                        <div style={{fontSize:11,color:"#6a5a4a",marginBottom:4}}>カテゴリ</div>
                        <select value={newOptField} onChange={e=>setNewOptField(e.target.value)} style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,background:"white"}}>
                          <option value="">選択してください</option>
                          {orderedFieldDefs.map(f=><option key={f.key} value={f.key}>{f.label}</option>)}
                        </select>
                      </div>
                      <div style={{flex:"1 1 180px"}}>
                        <div style={{fontSize:11,color:"#6a5a4a",marginBottom:4}}>オプション名（メーカー名など）</div>
                        <input value={newOptValue} onChange={e=>setNewOptValue(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing)addNewOpt();}} placeholder="例：パナソニック" style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,boxSizing:"border-box"}}/>
                      </div>
                      <button onClick={addNewOpt} disabled={newOptAdding||!newOptField||!newOptValue.trim()} style={{padding:"8px 20px",background:newOptAdding||!newOptField||!newOptValue.trim()?"#aaa":"#c9a96e",color:"white",border:"none",borderRadius:6,fontSize:13,cursor:newOptAdding||!newOptField||!newOptValue.trim()?"not-allowed":"pointer",fontWeight:700,whiteSpace:"nowrap"}}>
                        {newOptAdding?"追加中…":"追加する"}
                      </button>
                    </div>
                  </div>
                  <div style={{textAlign:"right",marginTop:16}}>
                    <button onClick={()=>setSpecPriceAdminOpen(false)} style={{padding:"10px 24px",background:"#1e3a5f",color:"white",border:"none",borderRadius:8,fontSize:13,cursor:"pointer",fontWeight:700}}>閉じる</button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ── ADMIN FORM ── */}
      {view==="adminForm"&&adminUnlocked&&(
        <div style={{maxWidth:840,margin:"0 auto",padding:"28px 28px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
            <div><button onClick={()=>setView("admin")} style={{background:"none",border:"none",cursor:"pointer",color:"#8a7a6a",fontSize:13,padding:0,marginBottom:3}}>← 一覧へ</button><h2 style={{margin:0,fontSize:19}}>{editingCase!=null?"事例を編集":"新規事例を追加"}</h2></div>
            <button onClick={handleSaveCase} disabled={saveStatus==="saving"} style={{padding:"9px 24px",background:saveStatus==="saving"?"#8a7a6a":"#1a1612",color:"#c9a96e",border:"none",borderRadius:8,fontSize:14,cursor:saveStatus==="saving"?"not-allowed":"pointer",fontWeight:700}}>{saveStatus==="saving"?"保存中...":saveStatus==="saved"?"✓ 保存済み":"保存する"}</button>
          </div>
          {saveErr&&<div style={{marginBottom:14,padding:"10px 14px",background:"#fce4e4",borderRadius:8,color:"#c0392b",fontSize:13}}>⚠ {saveErr}</div>}

          <div style={{display:"flex",flexDirection:"column",gap:16}}>

            {/* メイン写真 */}
            <Sec title="📷 メイン写真">
              <div style={{display:"flex",gap:18,alignItems:"flex-start"}}>
                <div style={{width:180,height:120,borderRadius:9,overflow:"hidden",border:"1px solid #e0d8cc",flexShrink:0,background:"#f5f0e8"}}>{formData.image?<img src={formData.image} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",color:"#a89a8a",fontSize:12}}>プレビュー</div>}</div>
                <div style={{flex:1}}>
                  <label style={{display:"inline-block",padding:"9px 16px",background:imgUploading?"#a89a8a":"#c9a96e",color:"white",borderRadius:7,cursor:imgUploading?"not-allowed":"pointer",fontSize:13,fontWeight:600}}>{imgUploading?"アップ中...":"📁 写真を選ぶ"}<input ref={imgRef} type="file" accept="image/*" onChange={handleMainImg} style={{display:"none"}} disabled={imgUploading}/></label>
                  {formData.image&&<button onClick={()=>setFormData(f=>({...f,image:""}))} style={{marginTop:7,display:"block",padding:"4px 10px",border:"1px solid #f5c6cb",borderRadius:5,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:11}}>削除</button>}
                </div>
              </div>
            </Sec>

            {/* 間取り画像 */}
            <Sec title="📐 間取り画像（平屋・1F・2F）">
              <div style={{fontSize:11,color:"#a89a8a",marginBottom:8}}>間取り図を登録後、🤖 ボタンでAIが部屋名・帖数を自動入力します</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:10}}>
                {(formData.floorImages||[]).map((img,i)=>{
                  const floorNum = i===0?1:2;
                  const floorLabel = i===0?(formData.floors==="平屋"?"平屋":"1F"):"2F";
                  const isAnalyzing = aiAnalyzing&&aiFloor===floorNum;
                  return(
                    <div key={i} style={{display:"flex",flexDirection:"column",gap:5,flexShrink:0}}>
                      <div style={{position:"relative",width:120,height:84,borderRadius:7,overflow:"hidden",border:"2px solid #b8d4e8"}}>
                        <img src={img} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                        <div style={{position:"absolute",bottom:2,left:4,color:"white",fontSize:10,background:"rgba(30,58,95,.7)",padding:"1px 5px",borderRadius:3}}>{floorLabel}</div>
                        <button onClick={()=>setFormData(f=>({...f,floorImages:f.floorImages.filter((_,j)=>j!==i)}))} style={{position:"absolute",top:3,right:3,background:"rgba(192,57,43,.85)",border:"none",borderRadius:"50%",width:18,height:18,color:"white",fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
                      </div>
                      <button onClick={()=>analyzeFloorPlan(img,floorNum)} disabled={isAnalyzing||aiAnalyzing}
                        style={{width:120,padding:"5px 0",border:"none",borderRadius:6,background:isAnalyzing?"#a89a8a":"#1e3a5f",color:"white",fontSize:11,cursor:isAnalyzing||aiAnalyzing?"not-allowed":"pointer",fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:4}}>
                        {isAnalyzing?<><span style={{animation:"spin 1s linear infinite",display:"inline-block"}}>⏳</span>解析中...</>:<>🤖 AI自動入力</>}
                      </button>
                    </div>
                  );
                })}
                {(formData.floorImages||[]).length<2&&(
                  <div style={{display:"flex",flexDirection:"column",gap:5}}>
                    <label style={{width:120,height:84,borderRadius:7,border:"2px dashed #b8d4e8",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:floorImgUploading?"not-allowed":"pointer",background:"white",color:"#5a8aaa",fontSize:11,gap:3}}>
                      {floorImgUploading?"...":<><span style={{fontSize:22}}>＋</span><span>間取り追加</span></>}
                      <input ref={floorImgRef} type="file" accept="image/*" onChange={handleFloorImg} style={{display:"none"}} disabled={floorImgUploading}/>
                    </label>
                  </div>
                )}
              </div>
            </Sec>

            {/* パース・内観画像 */}
            <Sec title="🖼 パース・内観画像（外観・室内・パースなど）">
              <div style={{fontSize:11,color:"#a89a8a",marginBottom:8}}>☰ でドラッグ並び替え可能</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:10}}>
                {(formData.images||[]).map((img,i)=>(
                  <div key={i} draggable onDragStart={()=>onImgDragStart(i)} onDragOver={e=>onImgDragOver(e,i)} onDragEnd={onImgDragEnd}
                    style={{position:"relative",width:120,height:84,borderRadius:7,overflow:"hidden",border:`2px solid ${imgDragIdx===i?"#c9a96e":"#e0d8cc"}`,cursor:"grab",opacity:imgDragIdx===i?0.5:1,flexShrink:0}}>
                    <img src={img} style={{width:"100%",height:"100%",objectFit:"cover",pointerEvents:"none"}}/>
                    <div style={{position:"absolute",top:2,left:3,color:"rgba(255,255,255,.8)",fontSize:12,pointerEvents:"none"}}>☰</div>
                    <button onClick={()=>setFormData(f=>({...f,images:f.images.filter((_,j)=>j!==i)}))} style={{position:"absolute",top:3,right:3,background:"rgba(192,57,43,.85)",border:"none",borderRadius:"50%",width:18,height:18,color:"white",fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
                  </div>
                ))}
                <label style={{width:120,height:84,borderRadius:7,border:"2px dashed #c9b89a",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:addImgUploading?"not-allowed":"pointer",background:"white",color:"#8a7a6a",fontSize:11,gap:3}}>
                  {addImgUploading?"...":<><span style={{fontSize:22}}>＋</span><span>追加</span></>}
                  <input ref={addImgRef} type="file" accept="image/*" onChange={handleAddImg} style={{display:"none"}} disabled={addImgUploading}/>
                </label>
              </div>
            </Sec>

            {/* YouTube */}
            <Sec title="▶ YouTubeリンク">
              <input value={formData.youtube||""} onChange={e=>setFormData(f=>({...f,youtube:e.target.value}))} style={inp} placeholder="https://www.youtube.com/watch?v=..."/>
            </Sec>

            {/* AI一括生成 */}
            <div style={{background:"linear-gradient(135deg,#1e3a5f,#2d5a8e)",borderRadius:10,padding:"18px 20px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div>
                <div style={{color:"white",fontWeight:700,fontSize:15,marginBottom:4}}>🤖 AI一括自動生成</div>
                <div style={{color:"rgba(255,255,255,.7)",fontSize:12}}>画像からタイトル・サブタイトル・コンセプト・ハイライトを自動生成</div>
                <div style={{color:"rgba(255,255,255,.55)",fontSize:11,marginTop:3}}>※ メイン画像またはパース画像を先に登録してください</div>
              </div>
              <button onClick={autoGenerateAll} disabled={aiGenerating}
                style={{padding:"10px 20px",background:aiGenerating?"rgba(255,255,255,.2)":"rgba(255,255,255,.95)",color:aiGenerating?"rgba(255,255,255,.6)":"#1e3a5f",border:"none",borderRadius:8,fontSize:14,fontWeight:700,cursor:aiGenerating?"not-allowed":"pointer",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:6,minWidth:140,justifyContent:"center"}}>
                {aiGenerating?<><span>⏳</span>生成中...</>:<><span>✨</span>自動生成</>}
              </button>
            </div>

            {/* 基本情報 */}
            <Sec title="📋 基本情報">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:11}}>
                <div style={{gridColumn:"1/-1",marginBottom:4}}>
                  <Lbl>商品名</Lbl>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:6}}>
                    {["FourS","Poche","colore","racie","stela"].map(p=>(
                      <button type="button" key={p} onClick={()=>setFormData(f=>({...f,productName:f.productName===p?"":p}))}
                        style={{padding:"6px 16px",border:`1px solid ${formData.productName===p?"#1e3a5f":"#d4cfc5"}`,borderRadius:20,background:formData.productName===p?"#1e3a5f":"white",color:formData.productName===p?"white":"#5a4a3a",cursor:"pointer",fontSize:13,fontWeight:formData.productName===p?700:400}}>
                        {p}
                      </button>
                    ))}
                  </div>
                  <input value={formData.productName||""} onChange={e=>setFormData(f=>({...f,productName:e.target.value}))} style={{...inp}} placeholder="その他の場合は直接入力"/>
                </div>
                <div style={{gridColumn:"1/-1"}}><Lbl>タイトル *</Lbl><input value={formData.title} onChange={e=>setFormData(f=>({...f,title:e.target.value}))} style={inp} placeholder="例: 光と緑に包まれる、家族の居場所"/></div>
                <div style={{gridColumn:"1/-1"}}><Lbl>サブタイトル</Lbl><input value={formData.subtitle} onChange={e=>setFormData(f=>({...f,subtitle:e.target.value}))} style={inp}/></div>
                {[{l:"建物タイプ",k:"buildType",opts:BUILD_TYPE_LIST},{l:"スタイル",k:"style",opts:STYLE_LIST},{l:"間取り",k:"layout",opts:LAYOUT_LIST},{l:"階数",k:"floors",opts:FLOOR_LIST},{l:"構造",k:"structure",opts:STRUCT_LIST},{l:"向き",k:"direction",opts:DIR_LIST}].map(({l,k,opts})=>(
                  <div key={k}><Lbl>{l}</Lbl><select value={formData[k]} onChange={e=>setFormData(f=>({...f,[k]:e.target.value}))} style={sel}>{opts.map(o=><option key={o}>{o}</option>)}</select></div>
                ))}
                <div><Lbl>竣工年</Lbl><input type="number" value={formData.year} onChange={e=>setFormData(f=>({...f,year:Number(e.target.value)}))} style={inp}/></div>
                <div><Lbl>施工地</Lbl><input value={formData.location} onChange={e=>setFormData(f=>({...f,location:e.target.value}))} style={inp}/></div>
                <div><Lbl>予算目安</Lbl>
                  <select value={BUDGET_LIST.includes(formData.budget)?formData.budget:""} onChange={e=>setFormData(f=>({...f,budget:e.target.value}))} style={sel}>
                    <option value="">選択してください</option>
                    {BUDGET_LIST.map(b=><option key={b} value={b}>{b}</option>)}
                  </select>
                  {!BUDGET_LIST.includes(formData.budget)&&formData.budget&&<input value={formData.budget} onChange={e=>setFormData(f=>({...f,budget:e.target.value}))} style={{...inp,marginTop:4}} placeholder="直接入力"/>}
                </div>
              </div>
            </Sec>

            {/* 面積・坪数 */}
            <Sec title="📐 面積・坪数">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:11,marginBottom:12}}>
                <div>
                  <Lbl>1階面積(㎡)</Lbl>
                  <input type="number" step="0.01" value={formData.area?.floor1||""} onChange={e=>{
                    const f1=e.target.value;
                    const f2=formData.area?.floor2||"";
                    const total=f1&&f2?(Number(f1)+Number(f2)).toFixed(2):f1?f1:f2?f2:"";
                    const tsubo=total?(Number(total)/3.306).toFixed(1):"";
                    setFormData(f=>({...f,area:{...f.area,floor1:f1,total},tsubo}));
                  }} style={inp} placeholder="例: 60.66"/>
                </div>
                <div>
                  <Lbl>2階面積(㎡)　{formData.floors==="平屋"?"（平屋は不要）":""}</Lbl>
                  <input type="number" step="0.01" value={formData.area?.floor2||""} onChange={e=>{
                    const f2=e.target.value;
                    const f1=formData.area?.floor1||"";
                    const total=f1&&f2?(Number(f1)+Number(f2)).toFixed(2):f1?f1:f2?f2:"";
                    const tsubo=total?(Number(total)/3.306).toFixed(1):"";
                    setFormData(f=>({...f,area:{...f.area,floor2:f2,total},tsubo}));
                  }} style={{...inp,background:formData.floors==="平屋"?"#f5f0e8":"white"}} placeholder="例: 60.66" disabled={formData.floors==="平屋"}/>
                </div>
                <div>
                  <Lbl>敷地面積(㎡)</Lbl>
                  <input type="number" step="0.01" value={formData.area?.land||""} onChange={e=>setFormData(f=>({...f,area:{...f.area,land:e.target.value}}))} style={inp} placeholder="例: 200"/>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
                <div style={{background:"#f5f0e8",borderRadius:7,padding:"10px 14px"}}>
                  <div style={{fontSize:11,color:"#8a7a6a",marginBottom:3}}>延床面積（自動計算）</div>
                  <div style={{fontSize:18,fontWeight:700,color:"#1a1612"}}>{formData.area?.total?`${formData.area.total}㎡`:"—"}</div>
                </div>
                <div style={{background:"#f5f0e8",borderRadius:7,padding:"10px 14px"}}>
                  <div style={{fontSize:11,color:"#8a7a6a",marginBottom:3}}>坪数（自動計算）</div>
                  <div style={{fontSize:18,fontWeight:700,color:"#1a1612"}}>{formData.tsubo?`${formData.tsubo}坪`:"—"}</div>
                </div>
              </div>
            </Sec>

            {/* コンセプト */}
            <Sec title="💬 コンセプト"><textarea rows={4} value={formData.concept} onChange={e=>setFormData(f=>({...f,concept:e.target.value}))} style={{...inp,resize:"vertical"}} placeholder="この住まいのコンセプトや設計の想いを記入してください"/></Sec>

            {/* ハイライト */}
            <Sec title="✦ ハイライト（最大5項目）">
              {(formData.highlights||[]).map((h,i)=>(
                <div key={i} style={{display:"flex",gap:7,marginBottom:7,alignItems:"center"}}>
                  <div style={{width:22,height:22,borderRadius:"50%",background:"#1a1612",color:"#c9a96e",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,flexShrink:0}}>{i+1}</div>
                  <input value={h} onChange={e=>{const hl=[...formData.highlights];hl[i]=e.target.value;setFormData(f=>({...f,highlights:hl}));}} style={{...inp,flex:1}} placeholder={`ハイライト ${i+1}`}/>
                  {formData.highlights.length>1&&<button onClick={()=>setFormData(f=>({...f,highlights:f.highlights.filter((_,j)=>j!==i)}))} style={{padding:"5px 9px",border:"1px solid #f5c6cb",borderRadius:5,background:"#fff5f5",color:"#c0392b",cursor:"pointer"}}>×</button>}
                </div>
              ))}
              {(formData.highlights||[]).length<5&&<button onClick={()=>setFormData(f=>({...f,highlights:[...f.highlights,""]}))} style={{padding:"6px 12px",border:"1px dashed #c9b89a",borderRadius:6,background:"transparent",cursor:"pointer",fontSize:12,color:"#6a5a4a"}}>＋ 追加</button>}
            </Sec>

            {/* 金額内訳（この事例専用） */}
            <Sec title="💴 金額内訳（この事例専用）">
              <div style={{fontSize:11,color:"#a89a8a",marginBottom:10}}>
                この事例専用の金額内訳を登録します。登録するとプレゼンと詳細ページに反映されます。
              </div>
              <CasePriceEditor config={config} caseId={editingCase} priceItems={priceItems} setPriceItems={setPriceItems}/>
            </Sec>

            {/* 部屋構成 - 1F/2F分割表示 */}
            <Sec title="🛋 部屋構成">
              {[{floorNum:1,label:"1階",addLabel:"＋ 1階に部屋を追加"},{...(formData.floors!=="平屋"?{floorNum:2,label:"2階",addLabel:"＋ 2階に部屋を追加"}:{floorNum:null})}].filter(f=>f.floorNum).map(({floorNum,label,addLabel})=>{
                const floorRooms=(formData.rooms||[]).filter(r=>r.floor===floorNum);
                const floorBg=floorNum===1?"#f0f4ff":"#fff8f0";
                const floorAccent=floorNum===1?"#3a6aaa":"#aa6a3a";
                return(
                  <div key={floorNum} style={{marginBottom:16,border:`1px solid ${floorAccent}30`,borderRadius:8,overflow:"hidden"}}>
                    <div style={{background:floorNum===1?"#1e3a5f":"#5a3a1e",padding:"8px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{color:"white",fontSize:13,fontWeight:700}}>{label}</span>
                      <span style={{color:"rgba(255,255,255,.6)",fontSize:11}}>{floorRooms.length}部屋</span>
                    </div>
                    <div style={{padding:"10px 12px",background:floorBg}}>
                      {floorRooms.length===0&&<div style={{fontSize:12,color:"#a89a8a",padding:"6px 0"}}>部屋が未登録です</div>}
                      {(formData.rooms||[]).map((r,i)=>r.floor!==floorNum?null:(
                        <div key={i} draggable onDragStart={()=>onDragStart(i)} onDragOver={e=>onDragOver(e,i)} onDragEnd={onDragEnd}
                          style={{display:"grid",gridTemplateColumns:"auto 2fr 1.5fr auto",gap:7,marginBottom:7,alignItems:"center",opacity:dragIdx===i?0.5:1,background:dragIdx===i?"#f5f0e8":"white",borderRadius:6,padding:"8px 10px",boxShadow:"0 1px 3px rgba(0,0,0,.05)"}}>
                          <div style={{cursor:"grab",color:"#a89a8a",fontSize:16,userSelect:"none"}}>☰</div>
                          <div>
                            <select value={ROOM_NAMES.includes(r.name)?r.name:"__custom__"} onChange={e=>{const rs=[...formData.rooms];rs[i]={...rs[i],name:e.target.value==="__custom__"?"":e.target.value};setFormData(f=>({...f,rooms:rs}));}} style={{...sel,fontSize:13}}>
                              {ROOM_NAMES.map(n=><option key={n} value={n}>{n}</option>)}
                              <option value="__custom__">その他</option>
                            </select>
                            {(!ROOM_NAMES.includes(r.name)||r.name==="")&&<input value={r.name} onChange={e=>{const rs=[...formData.rooms];rs[i]={...rs[i],name:e.target.value};setFormData(f=>({...f,rooms:rs}));}} style={{...inp,marginTop:4,fontSize:12}} placeholder="部屋名を入力"/>}
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:4}}>
                            <input type="number" min="0.5" max="50" step="0.5" value={r.jyou||""}
                              onChange={e=>{const rs=[...formData.rooms];rs[i]={...rs[i],jyou:e.target.value};setFormData(f=>({...f,rooms:rs}));}}
                              placeholder="帖" style={{...inp,width:60,textAlign:"center",fontSize:13}}/>
                            <span style={{fontSize:12,color:"#8a7a6a"}}>帖</span>
                          </div>
                          <button onClick={()=>setFormData(f=>({...f,rooms:f.rooms.filter((_,j)=>j!==i)}))} style={{padding:"6px 8px",border:"1px solid #f5c6cb",borderRadius:5,background:"#fff5f5",color:"#c0392b",cursor:"pointer"}}>×</button>
                        </div>
                      ))}
                      <button onClick={()=>setFormData(f=>({...f,rooms:[...f.rooms,{name:"LDK",floor:floorNum,jyou:""}]}))} style={{padding:"5px 12px",border:"1px dashed #c9b89a",borderRadius:6,background:"transparent",cursor:"pointer",fontSize:12,color:"#6a5a4a",marginTop:2}}>{addLabel}</button>
                    </div>
                  </div>
                );
              })}
            </Sec>

            {/* こだわり */}
            <Sec title="⊕ こだわり">
              <div style={{marginBottom:10,display:"flex",flexWrap:"wrap",gap:5}}>{(formData.features||[]).map(f=>(<span key={f} style={{display:"inline-flex",alignItems:"center",gap:3,padding:"3px 10px",borderRadius:20,border:"1px solid #c9b89a",fontSize:12,background:"#fff8ee"}}>{f}<button onClick={()=>setFormData(fd=>({...fd,features:fd.features.filter(x=>x!==f)}))} style={{background:"none",border:"none",color:"#c0392b",cursor:"pointer",padding:0,fontSize:13}}>×</button></span>))}</div>
              {FEAT_CATEGORIES.map(cat=>(
                <div key={cat.label} style={{marginBottom:9}}>
                  <div style={{fontSize:11,color:"#8a7a6a",marginBottom:4,fontWeight:600}}>{cat.label}</div>
                  <div style={{display:"flex",flexWrap:"wrap",gap:4}}>{cat.items.filter(f=>!(formData.features||[]).includes(f)).map(f=>(<button key={f} onClick={()=>setFormData(fd=>({...fd,features:[...(fd.features||[]),f]}))} style={{padding:"3px 10px",border:"1px dashed #c9b89a",borderRadius:20,background:"white",cursor:"pointer",fontSize:11,color:"#6a5a4a"}}>＋{f}</button>))}</div>
                </div>
              ))}
            </Sec>

            {/* 設備仕様（セクション順は管理画面「項目の並び順・表示設定」で変更可） */}
            <Sec title="🔧 設備仕様">
              {mergedSectionDefs(sectionConfigs).filter(s=>s.enabled!==false).map(s=>{
                if(s.key==="customFields"){
                  const knownKeys=["kitchen","bath","washroom","toilet","floorInsulation","wallInsulation","ceilingInsulation","outerWall","roof","sash","floorMaterial","stair","handrailCap","sashColor","eaveGutter","entranceDoor","porchTile","interiorDoor","trim","wallpaper","washroomFloor","ventilation","longLife","insulationGrade","quakeGrade","solarKw","batteryKwh","damper"];
                  const customFields=mergedFieldDefs(fieldConfigs).filter(f=>f.is_custom&&!knownKeys.includes(f.key));
                  if(customFields.length===0)return null;
                  return(
                    <div key={s.key} style={{marginBottom:14}}>
                      <div style={{fontSize:12,fontWeight:700,color:"#5a4a3a",marginBottom:8,paddingBottom:5,borderBottom:"1px solid #f0ebe0"}}>{s.title}</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                        {customFields.map(f=>(<div key={f.key}><Lbl>{f.label}</Lbl><SpecSelect value={formData.specs?.[f.key]||""} onChange={v=>setSpec(f.key,v)} opts={effectiveOpts(f.key,specPrices)}/></div>))}
                      </div>
                    </div>
                  );
                }
                if(s.key==="solarBattery"){
                  return(
                    <div key={s.key} style={{marginBottom:14}}>
                      <div style={{fontSize:12,fontWeight:700,color:"#5a4a3a",marginBottom:8,paddingBottom:5,borderBottom:"1px solid #f0ebe0"}}>{s.title}</div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                        <div><Lbl>太陽光（kW）</Lbl>
                          <select value={formData.specs?.solarKw||""} onChange={e=>setSpec("solarKw",e.target.value)} style={sel}>
                            <option value="">なし</option>
                            {SOLAR_KW.map(v=><option key={v} value={v}>{v}kW</option>)}
                          </select>
                        </div>
                        <div><Lbl>蓄電池（kWh）</Lbl>
                          <select value={formData.specs?.batteryKwh||""} onChange={e=>setSpec("batteryKwh",e.target.value)} style={sel}>
                            <option value="">なし</option>
                            {BATTERY_KWH.map(v=><option key={v} value={v}>{v}kWh</option>)}
                          </select>
                        </div>
                        <div><Lbl>制震ダンパー</Lbl>
                          <select value={formData.specs?.damper||""} onChange={e=>setSpec("damper",e.target.value)} style={sel}>
                            <option value="">-</option>
                            {SPEC_OPTS.damper.map(v=><option key={v} value={v}>{v}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                }
                return(
                  <div key={s.key} style={{marginBottom:14}}>
                    <div style={{fontSize:12,fontWeight:700,color:"#5a4a3a",marginBottom:8,paddingBottom:5,borderBottom:"1px solid #f0ebe0"}}>{s.title}</div>
                    <div style={{display:"grid",gridTemplateColumns:s.cols,gap:10}}>
                      {s.fields.map(([k,l])=>(<div key={k}><Lbl>{l}</Lbl><SpecSelect value={formData.specs?.[k]||""} onChange={v=>setSpec(k,v)} opts={effectiveOpts(k,specPrices)}/></div>))}
                    </div>
                    {s.note&&<div style={{fontSize:11,color:"#a89a8a",marginTop:6}}>{s.note}</div>}
                  </div>
                );
              })}
            </Sec>

            <div style={{display:"flex",justifyContent:"flex-end",gap:10,paddingTop:4}}>
              <button onClick={()=>setView("admin")} style={{padding:"9px 20px",border:"1px solid #d4cfc5",borderRadius:7,background:"white",cursor:"pointer",fontSize:13}}>キャンセル</button>
              <button onClick={handleSaveCase} disabled={saveStatus==="saving"} style={{padding:"9px 26px",background:saveStatus==="saving"?"#8a7a6a":"#1a1612",color:"#c9a96e",border:"none",borderRadius:7,cursor:saveStatus==="saving"?"not-allowed":"pointer",fontSize:14,fontWeight:700}}>{editingCase!=null?"更新する":"登録する"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── GALLERY ── */}
      {view==="gallery"&&!loading&&(
        <div style={{maxWidth:1440,margin:"0 auto",padding:"24px 28px",display:"flex",gap:22,alignItems:"flex-start"}}>
          {/* 左サイドバー */}
          <div style={{width:230,flexShrink:0,background:"white",borderRadius:12,padding:"16px 14px",border:"1px solid #e8e2d8",position:"sticky",top:66,maxHeight:"calc(100vh - 90px)",overflowY:"auto"}}>
            <div style={{fontSize:10,color:"#a89a8a",letterSpacing:".18em",marginBottom:12,fontWeight:600}}>絞り込む</div>

            <div style={{marginBottom:13}}>
              <div style={{fontSize:11,color:"#8a7a6a",marginBottom:5,fontWeight:600}}>建物タイプ</div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>{BUILD_TYPE_LIST.map(s=>{const a=filterBuildType===s;return(<button key={s} onClick={()=>setFBuildType(a?"":s)} style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${a?"#c9a96e":"#e0d8cc"}`,background:a?"#fff8ee":"white",color:a?"#7a5a2a":"#5a4a3a",fontSize:12,fontWeight:a?700:400,textAlign:"left",cursor:"pointer"}}>{a?"✓ ":""}{s}</button>);})}</div>
            </div>

            <div style={{borderTop:"1px solid #f0ebe0",marginBottom:13}}/>
            <div style={{marginBottom:13}}>
              <div style={{fontSize:11,color:"#8a7a6a",marginBottom:5,fontWeight:600}}>スタイル <span style={{fontSize:10,color:"#a89a8a"}}>(複数選択可)</span></div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>{STYLE_LIST.map(s=>{const a=filterStyles.includes(s);const csi=STYLES_DEF[s];return(<button key={s} onClick={()=>toggleStyle(s)} style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${a?(csi?.accent||"#c9a96e"):"#e0d8cc"}`,background:a?(csi?.light||"#fff8ee"):"white",color:a?(csi?.accent||"#7a5a2a"):"#5a4a3a",fontSize:12,fontWeight:a?700:400,textAlign:"left",cursor:"pointer"}}>{a?"✓ ":""}{s}</button>);})}</div>
            </div>

            <div style={{borderTop:"1px solid #f0ebe0",marginBottom:13}}/>
            <div style={{marginBottom:13}}>
              <div style={{fontSize:11,color:"#8a7a6a",marginBottom:5,fontWeight:600}}>間取り <span style={{fontSize:10,color:"#a89a8a"}}>(複数選択可)</span></div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>{LAYOUT_LIST.map(s=>{const a=filterLayouts.includes(s);return(<button key={s} onClick={()=>toggleLayout(s)} style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${a?"#c9a96e":"#e0d8cc"}`,background:a?"#fff8ee":"white",color:a?"#7a5a2a":"#5a4a3a",fontSize:12,fontWeight:a?700:400,textAlign:"left",cursor:"pointer"}}>{a?"✓ ":""}{s}</button>);})}</div>
            </div>

            <div style={{borderTop:"1px solid #f0ebe0",marginBottom:13}}/>
            <div style={{marginBottom:13}}>
              <div style={{fontSize:11,color:"#8a7a6a",marginBottom:5,fontWeight:600}}>階数</div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>{FLOOR_LIST.map(s=>{const a=filterFloor===s;return(<button key={s} onClick={()=>setFFloor(a?"":s)} style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${a?"#c9a96e":"#e0d8cc"}`,background:a?"#fff8ee":"white",color:a?"#7a5a2a":"#5a4a3a",fontSize:12,fontWeight:a?700:400,textAlign:"left",cursor:"pointer"}}>{a?"✓ ":""}{s}</button>);})}</div>
            </div>

            <div style={{borderTop:"1px solid #f0ebe0",marginBottom:13}}/>
            <div style={{marginBottom:13}}>
              <div style={{fontSize:11,color:"#8a7a6a",marginBottom:5,fontWeight:600}}>坪数</div>
              <select value={filterTsubo} onChange={e=>setFTsubo(e.target.value)} style={{width:"100%",padding:"7px 9px",border:"1px solid #d4cfc5",borderRadius:7,fontSize:12,background:"white",outline:"none"}}>
                <option value="">指定なし</option>
                {TSUBO_LIST.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div style={{borderTop:"1px solid #f0ebe0",marginBottom:13}}/>
            <div style={{marginBottom:6}}>
              <div style={{fontSize:11,color:"#8a7a6a",marginBottom:5,fontWeight:600}}>予算目安</div>
              <select value={filterBudget} onChange={e=>setFBudget(e.target.value)} style={{width:"100%",padding:"7px 9px",border:"1px solid #d4cfc5",borderRadius:7,fontSize:12,background:"white",outline:"none"}}>
                <option value="">指定なし</option>
                {BUDGET_LIST.map(b=><option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            <FeatureFilter selected={filterFeatures} onChange={toggleFF}/>
            {hasFilter&&<button onClick={clearFilters} style={{marginTop:12,width:"100%",padding:"6px",border:"1px dashed #c9b89a",borderRadius:7,background:"transparent",color:"#8a7a6a",fontSize:11,cursor:"pointer"}}>✕ リセット</button>}
          </div>

          {/* 右：カード */}
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:13,color:"#8a7a6a",marginBottom:16}}><span style={{fontWeight:700,color:"#1a1612",fontSize:20}}>{filtered.length}</span> 件</div>
            {filtered.length===0?<div style={{textAlign:"center",padding:"80px 0",color:"#8a7a6a"}}><div style={{fontSize:44,marginBottom:14,opacity:.3}}>🏠</div><div>条件に合う事例が見つかりません</div></div>
            :<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:20}}>
              {filtered.map((c,idx)=>{
                const csi=STYLES_DEF[c.style]||STYLES_DEF["ナチュラル"];const isFav=favorites.has(c._sbId);
                return(<div key={c._sbId} className="card" onClick={()=>{setSelected(c);setDetailTab("concept");setView("detail");window.scrollTo(0,0);}} style={{background:"white",borderRadius:13,overflow:"hidden",border:"1px solid #e8e2d8",boxShadow:"0 2px 8px rgba(0,0,0,.05)",animation:`fadeUp .3s ease ${idx*.04}s both`}}>
                  <div style={{position:"relative"}}>
                    <CaseImage c={c} height={190}/>
                    <div style={{position:"absolute",top:10,left:10,display:"flex",gap:4}}>
                      <span style={{background:csi.accent,color:"white",padding:"3px 10px",borderRadius:20,fontSize:10,fontWeight:700}}>{c.style}</span>
                      {c.buildType&&<span style={{background:"rgba(0,0,0,.45)",color:"white",padding:"3px 9px",borderRadius:20,fontSize:10}}>{c.buildType}</span>}
                    </div>
                    <button onClick={e=>toggleFav(c._sbId,e)} style={{position:"absolute",top:7,right:9,background:"white",border:"none",borderRadius:"50%",width:30,height:30,fontSize:16,cursor:"pointer",boxShadow:"0 2px 7px rgba(0,0,0,.12)",color:isFav?"#e05050":"#ccc"}}>{isFav?"♥":"♡"}</button>
                  </div>
                  <div style={{padding:"16px 18px 18px"}}>
                    <div style={{display:"flex",gap:5,marginBottom:9,flexWrap:"wrap"}}>{[c.layout,c.floors,c.tsubo?`${c.tsubo}坪`:null].filter(Boolean).map(t=><span key={t} style={{padding:"2px 8px",background:"#f5f0e8",borderRadius:20,fontSize:10,color:"#6a5a4a"}}>{t}</span>)}</div>
                    <h3 style={{margin:"0 0 3px",fontSize:15,fontWeight:700,lineHeight:1.4}}>{c.title}</h3>
                    <p style={{margin:"0 0 12px",fontSize:11,color:"#7a6a5a",lineHeight:1.6}}>{c.subtitle}</p>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",borderTop:"1px solid #f0ebe0",paddingTop:10}}>
                      <div><div style={{fontSize:10,color:"#a89a8a",marginBottom:1}}>{c.tsubo?"坪数":"延床"}</div><div style={{fontWeight:700,fontSize:14}}>{c.tsubo||c.area?.total}<span style={{fontSize:10,color:"#8a7a6a",fontWeight:400}}>{c.tsubo?"坪":"㎡"}</span></div></div>
                      <div style={{textAlign:"right"}}><div style={{fontSize:10,color:"#a89a8a",marginBottom:1}}>予算</div><div style={{fontWeight:700,fontSize:11,color:"#5a4a3a"}}>{c.budget}</div></div>
                      <div style={{display:"flex",gap:5}}>
                        <button onClick={e=>{e.stopPropagation();setPdfSelectModal(c);}} style={{padding:"5px 8px",background:"#f5f0e8",border:"1px solid #e0d8cc",borderRadius:5,fontSize:10,color:"#7a6a5a",cursor:"pointer",fontWeight:600,whiteSpace:"nowrap"}}>📄</button>
                        <div style={{background:csi.accent,color:"white",borderRadius:6,padding:"6px 12px",fontSize:11,fontWeight:700}}>詳しく →</div>
                      </div>
                    </div>
                  </div>
                </div>);
              })}
            </div>}
          </div>
        </div>
      )}

      {/* ── DETAIL（v0デザイン準拠） ── */}
      {view==="detail"&&currentCase&&(()=>{
        const c=currentCase;
        const csi=STYLES_DEF[c.style]||STYLES_DEF["ナチュラル"];
        const isFav=favorites.has(c._sbId);
        const f1=(c.rooms||[]).filter(r=>r.floor===1);
        const f2=(c.rooms||[]).filter(r=>r.floor===2);
        const floorImages=(c.floorImages||[]).filter(Boolean);
        const parsImages=(c.images||[]).filter(Boolean);
        const subImages=floorImages; // 間取り画像（後方互換）
        const allImages=[c.image,...parsImages].filter(Boolean);
        const sp=c.specs||{};
        let ytId=null;if(c.youtube){const m=c.youtube.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);if(m)ytId=m[1];}

        // v0デザイントークン
        const V={bg:"#f5f7fa",card:"#ffffff",fg:"#252d3d",primary:"#1e3a5f",secondary:"#edf0f5",muted:"#5c6b7a",border:"#d0d8e4"};
        const SERIF="'Noto Serif JP',Georgia,'Times New Roman',serif";
        const SANS="'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif";

        function SecTitle({text}){return(
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
            <h3 style={{fontFamily:SERIF,fontSize:22,fontWeight:500,color:V.fg,whiteSpace:"nowrap",margin:0}}>{text}</h3>
            <div style={{flex:1,height:1,background:V.border}}/>
          </div>
        );}

        const landArea=c.area?.land||"";
        const totalArea=c.area?.total||"";
        const tsuboLand=landArea?"（"+(Number(landArea)/3.306).toFixed(2)+"坪）":"";
        const tsuboTotal=c.tsubo?"（"+c.tsubo+"坪）":totalArea?"（"+(Number(totalArea)/3.306).toFixed(2)+"坪）":"";

        // 見積もり計算
        function parseMid(str){if(!str)return 0;const n=(str.match(/[\d,]+/g)||[]).map(s=>parseInt(s.replace(/,/g,""),10));if(!n.length)return 0;if(str.startsWith("〜"))return n[0];if(str.endsWith("〜"))return n[0]*1.1;return(n[0]+(n[1]||n[0]))/2;}
        const midMan=parseMid(c.budget);
        const fmtYen=v=>v>0?"¥"+Math.round(v*10000).toLocaleString():"—";
        const honTai=midMan>0?Math.round(midMan*0.78):0;
        const futai=midMan>0?Math.round(midMan*0.09):0;
        const shohi=midMan>0?Math.round(midMan*0.07):0;
        const option=Math.round((Number(sp.solarKw||0)*30)+(Number(sp.batteryKwh||0)*15));
        const total=honTai+futai+shohi+option;

        const specCats=[
          {icon:"🌡",label:"断熱・気密",items:[sp.floorInsulation&&`床断熱: ${sp.floorInsulation}`,sp.wallInsulation&&`壁断熱: ${sp.wallInsulation}`,sp.ceilingInsulation&&`天井: ${sp.ceilingInsulation}`,sp.sash&&sp.sash,sp.insulationGrade&&`断熱等級${sp.insulationGrade}`,sp.ventilation&&`換気（${sp.ventilation}種）`].filter(Boolean)},
          {icon:"🏗",label:"構造・耐震",items:[sp.quakeGrade&&`耐震等級${sp.quakeGrade}相当`,sp.damper==="有"&&"制震ダンパー採用",c.structure&&`${c.structure}工法`,sp.longLife==="有"&&"長期優良住宅対応"].filter(Boolean)},
          {icon:"🔧",label:"設備・内装",items:[sp.kitchen&&`キッチン: ${sp.kitchen}`,sp.bath&&`浴室: ${sp.bath}`,sp.washroom&&`洗面: ${sp.washroom}`,sp.toilet&&`トイレ: ${sp.toilet}`,sp.floorMaterial&&sp.floorMaterial].filter(Boolean)},
          {icon:"⚡",label:"省エネ・スマート",items:[sp.solarKw&&`太陽光（${sp.solarKw}kW）`,sp.batteryKwh&&`蓄電池（${sp.batteryKwh}kWh）`,sp.damper==="有"&&"制震ダンパー"].filter(Boolean)},
        ];
        const iLabels=["リビング・ダイニング","キッチン","主寝室","バスルーム"];

        return(
          <div style={{fontFamily:SANS,background:V.bg,minHeight:"100vh",color:V.fg}}>

            {/* ── ヘッダー（v0準拠） ── */}
            <div style={{background:V.card,borderBottom:`1px solid ${V.border}`,padding:"16px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:40,height:40,background:V.primary,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,color:"white"}}>🏠</div>
                <div>
                  <p style={{fontSize:14,fontWeight:700,letterSpacing:".12em",color:V.fg,margin:0}}>Tatsuken Archi Design</p>
                  <p style={{fontSize:12,color:V.muted,margin:0}}>Architectural Presentation</p>
                </div>
              </div>
              <div style={{display:"flex",gap:10,alignItems:"center"}}>
                <button onClick={e=>toggleFav(c._sbId,e)} style={{width:36,height:36,borderRadius:"50%",border:`1px solid ${V.border}`,background:V.card,cursor:"pointer",fontSize:18,color:isFav?"#e05050":"#ccc",display:"flex",alignItems:"center",justifyContent:"center"}}>{isFav?"♥":"♡"}</button>
                <button onClick={()=>{setPdfSelectModal(c);}} style={{padding:"8px 16px",background:V.primary,color:"white",border:"none",borderRadius:4,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:SANS}}>📄 プレゼン資料</button>
                <button onClick={()=>{setCustomerSpecs({...(c.specs||{})});setSpecSelectTab(0);setWizardLevel(0);setMenuCategory(null);setView("specSelect");window.scrollTo(0,0);}} style={{padding:"8px 16px",background:"#1e7c3f",color:"white",border:"none",borderRadius:4,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:SANS}}>📋 お見積りページへ</button>
                <button onClick={()=>{setView("gallery");setSelected(null);window.scrollTo(0,0);}} style={{padding:"8px 16px",border:`1px solid ${V.border}`,borderRadius:4,background:V.card,cursor:"pointer",fontSize:13,color:V.muted,fontFamily:SANS}}>← 一覧へ戻る</button>
              </div>
            </div>

            <div style={{maxWidth:1100,margin:"0 auto"}}>

              {/* ── ヒーローセクション（v0準拠） ── */}
              <section style={{background:V.secondary,overflow:"hidden"}}>
                <div style={{padding:"0 32px"}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr"}}>
                    <div style={{display:"flex",flexDirection:"column",justifyContent:"center",padding:"48px 24px 48px 0"}}>
                      <p style={{fontSize:13,letterSpacing:".2em",color:V.primary,textTransform:"uppercase",marginBottom:10,margin:"0 0 10px"}}>{c.buildType||""} {c.style}</p>
                      <h2 style={{fontFamily:SERIF,fontSize:"clamp(20px,3vw,38px)",fontWeight:500,letterSpacing:"-.01em",color:V.fg,lineHeight:1.2,margin:"0 0 18px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.title}</h2>
                      <p style={{fontSize:16,lineHeight:1.75,color:V.muted,margin:"0 0 24px",whiteSpace:"pre-line"}}>{c.subtitle}</p>
                      <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
                        <div style={{width:48,height:1,background:V.primary}}/>
                        <span style={{fontSize:11,letterSpacing:".25em",color:V.muted,textTransform:"uppercase"}}>Design Concept</span>
                      </div>
                      <p style={{fontSize:15,lineHeight:2.0,color:V.fg,margin:0}}>{c.concept}</p>
                    </div>
                    <div style={{overflow:"hidden",position:"relative",display:"flex",alignItems:"center",justifyContent:"center",background:V.secondary}}>
                      {c.image
                        ?<img src={c.image} alt={c.title} style={{width:"100%",height:"auto",maxHeight:"100%",objectFit:"contain",display:"block"}}/>
                        :<div style={{width:"100%",height:"100%",background:"#c5d5e5",display:"flex",alignItems:"center",justifyContent:"center"}}><HouseIllust style={c.style}/></div>
                      }
                    </div>
                  </div>
                </div>
              </section>

              {/* ── 物件概要（敷地・延床） ── */}
              <section style={{background:V.card,padding:"24px 32px"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                  {[{icon:"📐",label:"敷地面積",v:landArea?landArea+"m² "+tsuboLand:"—"},{icon:"🏠",label:"延床面積",v:totalArea?totalArea+"m² "+tsuboTotal:"—"},{icon:"📋",label:"間取り",v:c.layout||"—"},{icon:"🏗",label:"構造",v:c.structure||"—"},{icon:"📅",label:"竣工年",v:c.year?c.year+"年":""},{icon:"📍",label:"施工地",v:c.location||"—"}].map((s,i)=>(
                    <div key={i} style={{display:"flex",flexDirection:"column",gap:6,borderRadius:4,border:`1px solid ${V.border}`,background:V.bg,padding:"14px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{fontSize:15}}>{s.icon}</span>
                        <span style={{fontSize:11,letterSpacing:".1em",color:V.muted}}>{s.label}</span>
                      </div>
                      <p style={{fontSize:15,fontWeight:500,color:V.fg,margin:0}}>{s.v}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* ── 写真ギャラリー ── */}
              {parsImages.length>0&&(
                <section style={{background:V.secondary,padding:"40px 32px"}}>
                  <SecTitle text="フォトギャラリー"/>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:12}}>
                    {parsImages.map((img,i)=>(
                      <div key={i} onClick={()=>setLightbox({images:parsImages,idx:i})} style={{borderRadius:4,overflow:"hidden",aspectRatio:"4/3",cursor:"pointer",background:"#c5d5e5",transition:"opacity .15s"}}
                        onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
                        <img src={img} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                      </div>
                    ))}
                  </div>

                </section>
              )}


              {/* ── ハイライト ── */}
              {(c.highlights||[]).filter(Boolean).length>0&&(
                <section style={{background:V.bg,padding:"40px 32px"}}>
                  <SecTitle text="デザインハイライト"/>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                    {(c.highlights||[]).filter(Boolean).map((h,i)=>(
                      <div key={i} style={{display:"flex",alignItems:"flex-start",gap:14,padding:"16px",background:V.card,borderRadius:4,border:`1px solid ${V.border}`}}>
                        <div style={{width:32,height:32,minWidth:32,borderRadius:"50%",background:V.primary,color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700}}>{i+1}</div>
                        <p style={{fontSize:14,lineHeight:1.7,color:V.fg,margin:0,paddingTop:5}}>{h}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ── こだわりタグ ── */}
              {(c.features||[]).length>0&&(
                <section style={{background:V.secondary,padding:"32px 32px"}}>
                  <SecTitle text="こだわりポイント"/>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                    {(c.features||[]).map(f=>(
                      <span key={f} style={{background:V.card,color:V.primary,border:`1px solid ${V.border}`,padding:"6px 16px",borderRadius:2,fontSize:13,fontWeight:500}}>{f}</span>
                    ))}
                  </div>
                </section>
              )}

              {/* ── 間取りプラン: 登録した全画像を表示 ── */}
              <section style={{background:V.bg,padding:"40px 32px"}}>
                <SecTitle text="間取りプラン"/>
                {(()=>{
                  const maxImgs=c.floors==="平屋"?1:2;
                  const floorImgs=floorImages.slice(0,maxImgs);
                  if(floorImgs.length>0) return(
                  <div style={{display:"grid",gridTemplateColumns:floorImgs.length===1?"1fr":"1fr 1fr",gap:20}}>
                    {floorImgs.map((img,i)=>{
                      const floorLabel=i===0?(c.floors==="平屋"?"平屋":"1階"):"2階";
                      const roomsForFloor=i===0?f1:f2;
                      return(
                        <div key={i} style={{overflow:"hidden",borderRadius:4,border:`1px solid ${V.border}`,background:V.card,display:"flex",flexDirection:"column"}}>
                          <div style={{position:"relative",overflow:"hidden",background:"#c5d5e5"}}>
                            <img src={img} style={{width:"100%",height:"auto",display:"block",objectFit:"cover",cursor:"zoom-in"}}
                              onClick={()=>setLightbox({images:floorImgs.map(x=>x),idx:i})}/>
                            <div style={{position:"absolute",bottom:14,left:14,background:V.primary,padding:"5px 14px",borderRadius:2}}>
                              <span style={{color:"white",fontSize:13,fontWeight:500}}>{floorLabel}</span>
                            </div>
                            <div style={{position:"absolute",top:10,right:10,background:"rgba(0,0,0,.45)",borderRadius:4,padding:"3px 7px",fontSize:11,color:"white",cursor:"pointer"}}
                              onClick={()=>setLightbox({images:floorImgs,idx:i})}>🔍 拡大</div>
                          </div>
                          {roomsForFloor.length>0&&(
                            <div style={{padding:"16px 18px"}}>
                              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                                {roomsForFloor.map((r,j)=><span key={j} style={{background:V.secondary,color:V.fg,padding:"4px 10px",borderRadius:2,fontSize:12}}>{r.name}{r.jyou?"（"+r.jyou+"帖）":""}</span>)}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>);
                  return(
                  <div style={{display:"grid",gridTemplateColumns:f2.length>0?"1fr 1fr":"1fr",gap:20}}>
                    {[{label:c.floors==="平屋"?"平屋":"1階",rooms:f1},...(f2.length>0?[{label:"2階",rooms:f2}]:[])].map((fl,i)=>(
                      <div key={i} style={{overflow:"hidden",borderRadius:4,border:`1px solid ${V.border}`,background:V.card}}>
                        <div style={{padding:"60px",background:V.secondary,display:"flex",alignItems:"center",justifyContent:"center"}}><HouseIllust style={c.style}/></div>
                        <div style={{padding:"16px 18px",display:"flex",flexWrap:"wrap",gap:6}}>{fl.rooms.map((r,j)=><span key={j} style={{background:V.secondary,color:V.fg,padding:"4px 10px",borderRadius:2,fontSize:12}}>{r.name}{r.jyou?"（"+r.jyou+"帖）":""}</span>)}</div>
                      </div>
                    ))}
                  </div>
                  );
                })()}
              </section>

              {/* ── 内外観イメージ ── */}
              {parsImages.slice(0,4).length>0&&(
                <section style={{background:V.secondary,padding:"40px 32px"}}>
                  <SecTitle text="内外観イメージ"/>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20}}>
                    {parsImages.slice(0,4).map((img,i)=>(
                      <div key={i} style={{cursor:"pointer",borderRadius:4,overflow:"hidden",aspectRatio:"4/3",background:"#c5d5e5"}} onClick={()=>setLightbox({images:parsImages,idx:i})}>
                        <img src={img} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* ── 標準設備・仕様 ── */}
              <section style={{background:V.bg,padding:"40px 32px"}}>
                <SecTitle text="標準設備・仕様"/>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
                  {specCats.map((cat,i)=>(
                    <div key={i} style={{borderRadius:4,border:`1px solid ${V.border}`,background:V.card,padding:"18px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
                        <div style={{width:36,height:36,borderRadius:4,background:V.primary+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{cat.icon}</div>
                        <h4 style={{fontSize:14,fontWeight:500,color:V.fg,margin:0}}>{cat.label}</h4>
                      </div>
                      <ul style={{listStyle:"none",margin:0,padding:0}}>
                        {cat.items.length>0
                          ?cat.items.map((it,j)=>(
                            <li key={j} style={{display:"flex",alignItems:"flex-start",gap:8,fontSize:13,color:V.muted,padding:"5px 0",borderBottom:`1px solid ${V.border}40`}}>
                              <span style={{marginTop:7,width:5,height:5,minWidth:5,borderRadius:"50%",background:V.primary+"60"}}/>
                              {it}
                            </li>
                          ))
                          :<li style={{fontSize:12,color:"#b0bec5"}}>未設定</li>
                        }
                      </ul>
                    </div>
                  ))}
                </div>
              </section>


              {/* ── 本体価格に含まれるもの ── */}
              <section style={{background:V.card,padding:"40px 32px"}}>
                <SecTitle text="本体価格に含まれるもの"/>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
                  {[
                    {icon:"🏠",label:"住宅性能・品質",items:[
                      "断熱等性能等級 5以上 / 一次エネルギー消費量等級 5以上",
                      "ZEH基準採用およびBELS評価基準採用",
                      "高気密・高断熱仕様",
                      "長期優良住宅対応およびフラット35S対応",
                      "高耐久・高耐雪仕様、シロアリ・防火対策",
                    ]},
                    {icon:"🛡",label:"保証・アフターサポート",items:[
                      "構造保証・雨漏り保証・地盤品質：各20年間",
                      "住宅設備保証：10年間",
                      "アフターサービス（24時間365日受付）",
                    ]},
                    {icon:"🔨",label:"工事・施工関連",items:[
                      "ベタ基礎",
                      "電気配線工事、配管工事、屋内外給排水工事",
                      "外部コンセント、散水栓",
                      "仮設工事",
                    ]},
                    {icon:"📋",label:"調査・管理・申請",items:[
                      "現地調査・地盤調査",
                      "建築確認申請",
                      "設計費、現場管理費",
                    ]},
                    {icon:"⚙",label:"設備・仕様",items:[
                      "システムキッチン、システムバス、洗面化粧台、節水トイレ",
                      "オール電化（エコキュート含む）",
                      "LED照明、高性能サッシ＋網戸",
                      "24時間換気システム、収納棚",
                    ]},
                  ].map((cat,i)=>(
                    <div key={i} style={{borderRadius:6,border:`1px solid ${V.border}`,background:V.bg,padding:"18px 16px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                        <div style={{width:34,height:34,borderRadius:4,background:V.primary+"18",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17}}>{cat.icon}</div>
                        <h4 style={{fontSize:13,fontWeight:700,color:V.fg,margin:0}}>{cat.label}</h4>
                      </div>
                      <ul style={{listStyle:"none",margin:0,padding:0}}>
                        {cat.items.map((it,j)=>(
                          <li key={j} style={{display:"flex",alignItems:"flex-start",gap:7,fontSize:12,color:V.muted,padding:"5px 0",borderBottom:`1px solid ${V.border}40`}}>
                            <span style={{marginTop:6,width:5,height:5,minWidth:5,borderRadius:"50%",background:V.primary+"60",flexShrink:0}}/>
                            {it}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
              {/* ── YouTube ── */}
              {ytId&&(
                <section style={{background:V.bg,padding:"40px 32px"}}>
                  <SecTitle text="動画"/>
                  <div style={{position:"relative",paddingBottom:"56.25%",height:0,borderRadius:4,overflow:"hidden"}}>
                    <iframe src={`https://www.youtube.com/embed/${ytId}`} title="YouTube" frameBorder="0" allowFullScreen style={{position:"absolute",top:0,left:0,width:"100%",height:"100%"}}/>
                  </div>
                </section>
              )}

              {/* ── 概算建築費 ── */}
              {(()=>{
                const casePI = priceItems.filter(p=>p.display_client&&String(p.case_id)===String(c._sbId));
                const bpTotal = casePI.reduce((s,p)=>s+(p.calc_type==="unit_price"?(Number(p.unit_price)||0)*(Number(p.quantity)||1):(Number(p.amount)||0)),0);
                const baseSpecs=c.specs||{};
                const specAdj=customerSpecs?Object.keys(customerSpecs).reduce((sum,field)=>{
                  const newVal=customerSpecs[field];const baseVal=baseSpecs[field];
                  const newP=specPrices.find(p=>p.spec_field===field&&p.spec_value===newVal)?.price||0;
                  const baseP=specPrices.find(p=>p.spec_field===field&&p.spec_value===baseVal)?.price||0;
                  return sum+(newP-baseP);
                },0):0;
                return(<>
                  {customerSpecs&&specAdj!==0&&(
                    <div style={{background:specAdj>0?"#fff3e0":"#e8f5e9",border:`1px solid ${specAdj>0?"#ffb74d":"#66bb6a"}`,borderRadius:4,padding:"12px 24px",margin:"0 32px 8px",fontSize:14,color:specAdj>0?"#e65100":"#1b5e20",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <span>仕様カスタマイズ調整: <strong>{specAdj>0?"+":""}{specAdj.toLocaleString()}円</strong></span>
                      <button onClick={()=>setCustomerSpecs(null)} style={{fontSize:12,color:"#888",background:"none",border:"1px solid #ccc",borderRadius:4,padding:"2px 10px",cursor:"pointer"}}>リセット</button>
                    </div>
                  )}
                  <PriceSection
                    priceItems={casePI}
                    caseId={c._sbId}
                    totalOverride={0}
                    productName={c.productName||""}
                    tsubo={c.tsubo}
                    buildingArea={c.area?.building}
                    totalArea={c.area?.total}
                  />
                  {/* ── 土地代金 ── */}
                  <LandPriceSection landPrice={landPriceInput} onChange={setLandPriceInput}/>
                  {/* ── その他費用 ── */}
                  <OtherCosts basePriceTotal={bpTotal} landPrice={landPriceInput} onLandPriceChange={setLandPriceInput}/>
                </>);
              })()}

              {/* ── フッター ── */}
              <section style={{background:V.card,borderTop:`1px solid ${V.border}`,padding:"36px 32px"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,marginBottom:28}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                      <div style={{width:38,height:38,background:V.primary,borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:18}}>🏠</div>
                      <div><p style={{fontSize:12,color:V.muted,margin:0}}>タツケン</p><p style={{fontSize:16,fontWeight:500,color:V.fg,margin:0}}>Tatsuken Archi Design</p></div>
                    </div>
                    <p style={{fontSize:13,color:V.muted,margin:0}}>担当：佐藤 太郎</p>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",gap:10,paddingTop:4}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,fontSize:13,color:V.muted}}>📍 兵庫県姫路市南条639</div>
                    <div style={{display:"flex",alignItems:"center",gap:10,fontSize:13,color:V.muted}}>📞 079-280-3181</div>
                  </div>
                </div>
                <div style={{borderTop:`1px solid ${V.border}`,paddingTop:20,textAlign:"center"}}>
                  <p style={{fontSize:12,color:V.muted,margin:0}}>本ページの内容は企画段階のものであり、実際の仕様と異なる場合があります。</p>
                </div>
              </section>

              {/* ── 他の施工事例 ── */}
              <section style={{background:V.bg,padding:"40px 32px"}}>
                <SecTitle text="他の施工事例"/>
                <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
                  {cases.filter(x=>x._sbId!==c._sbId).slice(0,3).map(rc=>{
                    const rsi=STYLES_DEF[rc.style]||STYLES_DEF["ナチュラル"];
                    return(
                      <div key={rc._sbId} className="card" onClick={()=>{setSelected(rc);setView("detail");window.scrollTo(0,0);}} style={{background:V.card,borderRadius:4,overflow:"hidden",border:`1px solid ${V.border}`}}>
                        <div style={{position:"relative",aspectRatio:"16/9",overflow:"hidden",background:"#c5d5e5"}}>
                          <CaseImage c={rc} height={160}/>
                          <div style={{position:"absolute",top:8,left:8,background:rsi.accent,color:"white",padding:"2px 10px",borderRadius:2,fontSize:11,fontWeight:700}}>{rc.style}</div>
                        </div>
                        <div style={{padding:"14px 16px"}}>
                          <h4 style={{fontSize:14,fontWeight:600,margin:"0 0 4px",color:V.fg}}>{rc.title}</h4>
                          <p style={{fontSize:12,color:V.muted,margin:0}}>{rc.layout} / {rc.tsubo?rc.tsubo+"坪":(rc.area?.total||"—")+"㎡"} / {rc.budget}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

            </div>
          </div>
        );
      })()}

      {/* ── お客様専用ページ（ウィザード形式 仕様選択） ── */}
      {view==="specSelect"&&selectedCase&&(()=>{
        const c=selectedCase;
        const isMobile=winW<640;
        const V={bg:"#f8f9fb",card:"#ffffff",fg:"#1a2233",primary:"#1e3a5f",secondary:"#edf2f9",muted:"#5c6b7a",border:"#d5dce8",accent:"#2a5fa8"};
        const SANS="'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif";
        const SERIF="'Noto Serif JP',Georgia,'Times New Roman',serif";

        // 項目の並び順・表示/非表示・追加項目は管理画面（項目の並び替え）で設定可能
        // 大分類ごとにまとめて並べる（左カテゴリ欄の並びと「次へ」の順番を一致させる）
        const GROUP_ORDER=[...SPEC_GROUPS.map(g=>g.key),"other"];
        const ALL_FIELDS=visibleFieldDefs(fieldConfigs).map((f,i)=>({key:f.key,label:f.label,q:f.q,opts:BUILTIN_SPEC_FIELDS.find(b=>b.key===f.key)?.opts,isMenu:!!f.isMenu,group:specGroupOf(f.key),_i:i}))
          .sort((a,b)=>GROUP_ORDER.indexOf(a.group.key)-GROUP_ORDER.indexOf(b.group.key)||a._i-b._i);
        const FIELD_GROUPS=GROUP_ORDER.map(gk=>{const items=ALL_FIELDS.map((f,i)=>({f,i})).filter(x=>x.f.group.key===gk);return items.length?{...items[0].f.group,items}:null;}).filter(Boolean);

        const baseSpecs=c.specs||{};
        const cs=customerSpecs||{...baseSpecs};
        const fi=specSelectTab;
        const lv=wizardLevel;
        const field=ALL_FIELDS[Math.min(fi,ALL_FIELDS.length-1)];

        function getOpts(fkey){
          const f=ALL_FIELDS.find(x=>x.key===fkey);
          if(f?.opts)return f.opts;
          return effectiveOpts(fkey,specPrices);
        }
        function getPrice(fkey,val){const sp=specPrices.find(p=>p.spec_field===fkey&&p.spec_value===val);return sp?sp.price:null;}
        function getIsOption(fkey,val){const sp=specPrices.find(p=>p.spec_field===fkey&&p.spec_value===val);return!!sp?.is_option;}
        function getDelta(fkey,val){const bv=baseSpecs[fkey]||"";const np=getPrice(fkey,val);const bp=getPrice(fkey,bv);if(np===null&&bp===null)return null;return(np||0)-(bp||0);}
        function hasL2(fkey,val){if(!val)return false;return subOptions.some(o=>o.spec_field===fkey&&o.parent_value===val);}
        function hasL3(fkey,sub1){if(!sub1)return false;return subOptions.some(o=>o.spec_field===fkey&&o.parent_value===sub1);}
        function hasL4(fkey,sub2){if(!sub2)return false;return subOptions.some(o=>o.spec_field===fkey&&o.parent_value===sub2);}
        // メニュー型：カテゴリ内で選ばれた値と、その値が属するグループ（扉カラーのグレード等）を探す
        function catChoice(fkey,catVal,val){
          if(!val)return{opt:null,group:null};
          const direct=subOptions.find(o=>o.spec_field===fkey&&o.parent_value===catVal&&o.value===val);
          if(direct)return{opt:direct,group:null};
          for(const g of subOptions.filter(o=>o.spec_field===fkey&&o.parent_value===catVal)){
            const o=subOptions.find(x=>x.spec_field===fkey&&x.parent_value===g.value&&x.value===val);
            if(o)return{opt:o,group:g};
          }
          return{opt:null,group:null};
        }
        function choiceLabel(ch,fallback){if(!ch.opt)return fallback||"";const l=ch.opt.label||ch.opt.value;return ch.group?`${ch.group.label||ch.group.value} › ${l}`:l;}

        function goNext(){
          const fkey=field.key;
          const cur=cs[fkey]||"";
          const sub1=cs[fkey+"_sub1"]||"";
          const sub2=cs[fkey+"_sub2"]||"";
          const nextFi=fi+1;
          if(field.isMenu&&lv===2){
            if(menuCategory){setMenuCategory(null);return;}
            // メニュー画面：カテゴリ未選択があっても次のフィールドへ進む
            if(nextFi<ALL_FIELDS.length){setSpecSelectTab(nextFi);setWizardLevel(0);window.scrollTo(0,0);}
            else{setWizardLevel(99);window.scrollTo(0,0);}
            return;
          }
          if(lv===0){
            if(hasL2(fkey,cur)){setWizardLevel(1);window.scrollTo(0,0);return;}
          }else if(lv===1){
            if(hasL3(fkey,sub1)){setWizardLevel(2);window.scrollTo(0,0);return;}
          }else if(lv===2){
            if(hasL4(fkey,sub2)){setWizardLevel(3);window.scrollTo(0,0);return;}
          }
          if(nextFi<ALL_FIELDS.length){setSpecSelectTab(nextFi);setWizardLevel(0);window.scrollTo(0,0);}
          else{setWizardLevel(99);window.scrollTo(0,0);}// 完了画面
        }
        function levelFor(fkey,cur,sub1,sub2){
          if(hasL4(fkey,sub2))return 3;
          if(hasL3(fkey,sub1))return 2;
          if(hasL2(fkey,cur))return 1;
          return 0;
        }
        function goPrev(){
          if(field.isMenu&&lv===2&&menuCategory&&menuGroup){setMenuGroup(null);window.scrollTo(0,0);return;}
          if(field.isMenu&&lv===2&&menuCategory){setMenuCategory(null);window.scrollTo(0,0);return;}
          if(lv===3){setWizardLevel(2);window.scrollTo(0,0);return;}
          if(lv===2){setWizardLevel(1);window.scrollTo(0,0);return;}
          if(lv===1){setWizardLevel(0);window.scrollTo(0,0);return;}
          if(lv===99){
            // 最後のフィールドに戻る
            const lastFi=ALL_FIELDS.length-1;
            const lastF=ALL_FIELDS[lastFi];
            const lCur=cs[lastF.key]||"";
            const lSub1=cs[lastF.key+"_sub1"]||"";
            const lSub2=cs[lastF.key+"_sub2"]||"";
            setMenuCategory(null);
            setSpecSelectTab(lastFi);
            setWizardLevel(levelFor(lastF.key,lCur,lSub1,lSub2));
            window.scrollTo(0,0);return;
          }
          if(fi===0){return;}
          const prevFi=fi-1;
          const pf=ALL_FIELDS[prevFi];
          const pCur=cs[pf.key]||"";
          const pSub1=cs[pf.key+"_sub1"]||"";
          const pSub2=cs[pf.key+"_sub2"]||"";
          setMenuCategory(null);
          setSpecSelectTab(prevFi);
          setWizardLevel(levelFor(pf.key,pCur,pSub1,pSub2));
          window.scrollTo(0,0);
        }

        // 価格計算
        const totalAdj=Object.keys(cs).reduce((sum,k)=>{
          if(k.endsWith("_sub1")||k.endsWith("_sub2")||k.endsWith("_sub3")){const val=cs[k];if(!val)return sum;const bf=k.replace(/_sub[123]$/,"");const opt=subOptions.find(o=>o.spec_field===bf&&o.value===val);return sum+(opt?opt.price_delta:0);}
          if(k.endsWith("_cats")){const catsObj=cs[k]||{};const bf=k.slice(0,-5);return sum+Object.entries(catsObj).reduce((s2,[catVal,val])=>{if(!val)return s2;const ch=catChoice(bf,catVal,val);return s2+(ch.opt?ch.opt.price_delta||0:0)+(ch.group?ch.group.price_delta||0:0);},0);}
          const d=getDelta(k,cs[k]);return sum+(d||0);
        },0);
        const casePI=priceItems.filter(p=>p.display_client&&String(p.case_id)===String(c._sbId));
        const bpTotal=casePI.reduce((s,p)=>s+(p.calc_type==="unit_price"?(Number(p.unit_price)||0)*(Number(p.quantity)||1):(Number(p.amount)||0)),0);
        const grandTotal=bpTotal+totalAdj;

        // カード背景色
        const CARD_COLORS={
          "タカラスタンダード":["#7B1A1A","#c0392b"],"TOTO":["#0a2456","#1a4a9f"],"LIXIL":["#9B1A2A","#c0392b"],
          "クリナップ":["#0a3a7a","#1a65c0"],"Panasonic":["#0a3a6a","#0061A1"],"造作":["#4a3a1a","#7a6a3a"],
          "アクリア":["#1a4a2a","#2e7d32"],"アクアフォーム":["#1a3a6a","#1565c0"],"アクアフォーム（屋根）":["#1a3a6a","#1565c0"],
          "アルミ樹脂複合サッシ（ペアガラス）":["#3a3a5a","#5a5a8a"],"樹脂サッシ（ペアガラス）":["#2a4a3a","#3a7a5a"],"樹脂サッシ（トリプルガラス）":["#1a2a4a","#2a4a7a"],
          "窯業系サイディング":["#5a4a3a","#8a7a6a"],"ガルバリウム鋼板":["#2a2a3a","#4a4a5a"],"スレート":["#3a3a4a","#6a6a7a"],"瓦":["#6a3a1a","#9a5a2a"],
          "コンビットリアージュ":["#6a5a2a","#9a8a4a"],"コンビットグラード":["#5a4a1a","#8a7a3a"],"コンビットランダム":["#7a6a2a","#aa9a5a"],
          "1種":["#1a3a5a","#2e5d8a"],"3種":["#2a4a2a","#4a7a5a"],"有":["#1a4a2a","#2e7d32"],"無":["#4a4a4a","#7a7a7a"],
        };
        function cardGrad(val){const c=CARD_COLORS[val];if(c)return`linear-gradient(135deg,${c[0]},${c[1]})`;const h=(val||"").split("").reduce((a,b)=>a+b.charCodeAt(0),0);const hues=["#1e3a5f","#2d5016","#5a2d00","#4a0e5a","#0a4a4a","#4a2020","#1a4a3a"];return hues[h%hues.length];}
        function fmtD(d){if(d===null||d===undefined)return null;if(d===0)return{t:"標準",c:"#1e7c3f"};return{t:(d>0?"+":"")+Math.round(d/10000)+"万円",c:d>0?"#c65a00":"#1e7c3f"};}

        // 完了画面
        if(lv===99){
          const LMAP={kitchen:"キッチン",bath:"浴室",washroom:"洗面台",toilet:"トイレ",sash:"サッシ",wallInsulation:"壁断熱",ceilingInsulation:"天井断熱",floorInsulation:"床断熱",insulationGrade:"断熱等級",ventilation:"換気",longLife:"長期優良",floorMaterial:"床材",outerWall:"外壁",roof:"屋根",damper:"制震",solarKw:"太陽光",batteryKwh:"蓄電池"};
          const changed=ALL_FIELDS.filter(f=>cs[f.key]&&cs[f.key]!==(baseSpecs[f.key]||""));
          return(
            <div style={{fontFamily:SANS,background:V.bg,minHeight:"100vh",color:V.fg}}>
              <div style={{background:V.primary,padding:"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:20,color:"white"}}>🏠</span>
                  <span style={{fontSize:14,fontWeight:600,color:"white"}}>{c.title||"物件"}</span>
                </div>
                <button onClick={()=>{setView("gallery");window.scrollTo(0,0);}} style={{padding:"6px 12px",border:"1px solid rgba(255,255,255,.4)",borderRadius:6,background:"rgba(255,255,255,.1)",cursor:"pointer",fontSize:12,color:"white",fontFamily:SANS}}>← 一覧へ</button>
              </div>
              <div style={{maxWidth:680,margin:"0 auto",padding:isMobile?"24px 16px 100px":"48px 24px 100px",textAlign:"center"}}>
                <div style={{fontSize:56,marginBottom:16}}>✅</div>
                <h2 style={{fontFamily:SERIF,fontSize:isMobile?22:28,fontWeight:500,color:V.fg,margin:"0 0 8px"}}>仕様選択が完了しました</h2>
                <p style={{fontSize:14,color:V.muted,margin:"0 0 32px"}}>選択された仕様をご確認ください</p>
                {bpTotal>0&&(
                  <div style={{background:V.primary,borderRadius:16,padding:"24px 32px",marginBottom:28,color:"white",textAlign:"center"}}>
                    <div style={{fontSize:12,opacity:.8,marginBottom:4}}>お客様概算合計</div>
                    <div style={{fontSize:isMobile?28:36,fontWeight:700}}>¥{grandTotal.toLocaleString()}</div>
                    {totalAdj!==0&&<div style={{fontSize:13,opacity:.8,marginTop:6}}>カスタマイズ差額: {totalAdj>0?"+":""}{totalAdj.toLocaleString()}円</div>}
                  </div>
                )}
                {changed.length>0&&(
                  <div style={{background:V.card,border:`1px solid ${V.border}`,borderRadius:12,padding:20,marginBottom:24,textAlign:"left"}}>
                    <div style={{fontSize:13,fontWeight:700,color:V.primary,marginBottom:12}}>選択済み仕様</div>
                    {ALL_FIELDS.map(f=>{
                      const v=cs[f.key];if(!v)return null;
                      const s1=cs[f.key+"_sub1"];const s2=cs[f.key+"_sub2"];const s3=cs[f.key+"_sub3"];
                      const catsObj=f.isMenu?(cs[f.key+"_cats"]||{}):{};
                      const catEntries=Object.keys(catsObj).filter(k=>catsObj[k]);
                      const d=getDelta(f.key,v);const df=fmtD(d);
                      return(
                        <div key={f.key} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"8px 0",borderBottom:`1px solid ${V.border}`}}>
                          <div>
                            <div style={{fontSize:12,color:V.muted}}>{f.label}</div>
                            <div style={{fontSize:14,fontWeight:600,color:V.fg}}>{v}</div>
                            {s1&&<div style={{fontSize:12,color:V.muted,marginTop:2}}>シリーズ: {s1}{s2&&` / ${s2}`}{s3&&` / ${s3}`}</div>}
                            {catEntries.map(catVal=>{
                              const catOpt=subOptions.find(o=>o.spec_field===f.key&&o.value===catVal);
                              const ch=catChoice(f.key,catVal,catsObj[catVal]);
                              return <div key={catVal} style={{fontSize:12,color:V.muted,marginTop:2}}>{catOpt?.label||catVal}：{choiceLabel(ch,catsObj[catVal])}</div>;
                            })}
                          </div>
                          {df&&<span style={{fontSize:12,fontWeight:600,color:df.c,marginLeft:8,whiteSpace:"nowrap"}}>{df.t}</span>}
                        </div>
                      );
                    })}
                  </div>
                )}
                <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
                  <button onClick={goPrev} style={{padding:"12px 28px",border:`1px solid ${V.border}`,borderRadius:8,background:V.card,cursor:"pointer",fontSize:14,color:V.muted,fontFamily:SANS}}>← 戻って修正</button>
                  <button onClick={()=>{setSpecSelectTab(0);setWizardLevel(0);setMenuCategory(null);setCustomerSpecs({...baseSpecs});window.scrollTo(0,0);}} style={{padding:"12px 28px",border:`1px solid ${V.border}`,borderRadius:8,background:V.card,cursor:"pointer",fontSize:14,color:V.muted,fontFamily:SANS}}>最初からやり直す</button>
                </div>
                <p style={{fontSize:11,color:V.muted,marginTop:24}}>※本価格は概算です。敷地条件・法規条件・施工条件により変動する場合があります。</p>
              </div>
            </div>
          );
        }

        // 現在ステップのカード生成
        const currentVal=cs[field.key]||"";
        const currentSub1=cs[field.key+"_sub1"]||"";
        const currentSub2=cs[field.key+"_sub2"]||"";
        const currentSub3=cs[field.key+"_sub3"]||"";
        // L1メーカー画像（カテゴリ別代表画像）
        const L1_IMGS={
          kitchen:{
            "LIXIL":"https://storage.googleapis.com/lixil-wp/sites/1/2026/03/1b2987ee-26cc_r0504ap_g4_c60-default-pc-img01.jpg",
            "クリナップ":"https://cleanup.jp/kitchen/stedia/img/intro_slider01_01.jpg",
          },
          bath:{
            "LIXIL":"https://www.lixil.co.jp/lineup/bathroom/spage/pic/spage-img-01.jpg",
          },
          washroom:{
            "TOTO":"https://toto.imagewave.pictures/14022206D302_web000.jpg",
          },
          toilet:{
            "TOTO":"https://toto.imagewave.pictures/neoNX_webPC001.jpg",
            "LIXIL":"https://storage.googleapis.com/lixil-wp/sites/1/2026/03/f3c4d65f-01_26satis_fix_tk26-default_keyvisual_img_02-pc.jpg",
          },
        };

        let cards=[];
        let stepQ=field.q;
        let menuMode=false;
        let menuList=[];
        let menuCategoryLabel=null;
        let menuGroupLabel=null;
        if(field.isMenu&&lv===2){
          const categories=subOptions.filter(o=>o.spec_field===field.key&&o.parent_value===currentSub1).sort((a,b)=>a.sort_order-b.sort_order);
          if(!menuCategory){
            stepQ=`「${currentSub1}」のカテゴリを選んでください`;
            menuMode=true;
            const catsObj=cs[field.key+"_cats"]||{};
            menuList=categories.map(cat=>{
              const chosenVal=catsObj[cat.value]||"";
              const ch=catChoice(field.key,cat.value,chosenVal);
              return{value:cat.value,label:cat.label||cat.value,chosenLabel:choiceLabel(ch,""),imageUrl:ch.opt?.image_url||cat.image_url||null};
            });
          }else{
            const catOpt=categories.find(o=>o.value===menuCategory);
            menuCategoryLabel=catOpt?(catOpt.label||catOpt.value):menuCategory;
            const chosenVal=(cs[field.key+"_cats"]||{})[menuCategory]||"";
            const ch=catChoice(field.key,menuCategory,chosenVal);
            const l4=subOptions.filter(o=>o.spec_field===field.key&&o.parent_value===menuCategory).sort((a,b)=>a.sort_order-b.sort_order);
            const groupOpt=menuGroup?l4.find(o=>o.value===menuGroup):null;
            if(groupOpt){
              // グループ（例：鏡面）内の色一覧
              menuGroupLabel=groupOpt.label||groupOpt.value;
              stepQ=`「${menuGroupLabel}」の色を選んでください`;
              const l5=subOptions.filter(o=>o.spec_field===field.key&&o.parent_value===groupOpt.value).sort((a,b)=>a.sort_order-b.sort_order);
              cards=l5.map(o=>({value:o.value,label:o.label||o.value,isSelected:chosenVal===o.value,isBase:o.price_delta===0,delta:o.price_delta,rawDelta:true,imageUrl:o.image_url||null}));
            }else{
              const hasGroups=l4.some(o=>subOptions.some(x=>x.spec_field===field.key&&x.parent_value===o.value));
              stepQ=hasGroups?`「${menuCategoryLabel}」の種類を選んでください`:`「${menuCategoryLabel}」を選んでください`;
              cards=l4.map(o=>{
                const kids=subOptions.filter(x=>x.spec_field===field.key&&x.parent_value===o.value);
                if(kids.length){
                  const inThis=ch.group?.value===o.value;
                  return{value:o.value,label:o.label||o.value,isGroup:true,groupCount:kids.length,isSelected:inThis,groupChosen:inThis?(ch.opt.label||ch.opt.value):"",isBase:false,delta:null,rawDelta:true,imageUrl:(inThis&&ch.opt.image_url)||o.image_url||kids.find(k=>k.image_url)?.image_url||null};
                }
                return{value:o.value,label:o.label||o.value,isSelected:chosenVal===o.value,isBase:o.price_delta===0,delta:o.price_delta,rawDelta:true,imageUrl:o.image_url||null};
              });
            }
          }
        }else if(lv===0){
          const opts=getOpts(field.key);
          cards=opts.map(opt=>({value:opt,label:opt,isSelected:currentVal===opt,isBase:(baseSpecs[field.key]||"")===opt,delta:getDelta(field.key,opt),rawDelta:false,isOption:getIsOption(field.key,opt),imageUrl:(L1_IMGS[field.key]||{})[opt]||specPrices.find(p=>p.spec_field===field.key&&p.spec_value===opt)?.image_url||null}));
        }else if(lv===1){
          stepQ=`「${currentVal}」のシリーズを選んでください`;
          const l2=subOptions.filter(o=>o.spec_field===field.key&&o.parent_value===currentVal).sort((a,b)=>a.sort_order-b.sort_order);
          cards=l2.map(o=>({value:o.value,label:o.label||o.value,isSelected:currentSub1===o.value,isBase:o.price_delta===0,delta:o.price_delta,rawDelta:true,imageUrl:o.image_url||null}));
        }else if(lv===2){
          stepQ=`「${currentSub1}」の詳細を選んでください`;
          const l3=subOptions.filter(o=>o.spec_field===field.key&&o.parent_value===currentSub1).sort((a,b)=>a.sort_order-b.sort_order);
          cards=l3.map(o=>({value:o.value,label:o.label||o.value,isSelected:currentSub2===o.value,isBase:o.price_delta===0,delta:o.price_delta,rawDelta:true,imageUrl:o.image_url||null}));
        }else{
          stepQ=`「${currentSub2}」の色を選んでください`;
          const l4=subOptions.filter(o=>o.spec_field===field.key&&o.parent_value===currentSub2).sort((a,b)=>a.sort_order-b.sort_order);
          cards=l4.map(o=>({value:o.value,label:o.label||o.value,isSelected:currentSub3===o.value,isBase:o.price_delta===0,delta:o.price_delta,rawDelta:true,imageUrl:o.image_url||null}));
        }

        // 進捗（概算）
        const totalSteps=ALL_FIELDS.length;
        const progressPct=Math.round((fi/totalSteps)*100);
        const isAtStart=fi===0&&lv===0;

        // カード選択ハンドラ
        function selectCard(val){
          if(field.isMenu&&lv===2&&menuCategory){
            if(Date.now()-menuDrillAt.current<450)return;// 階層を開いた直後のクリックは無視
            const card=cards.find(c=>c.value===val);
            if(card?.isGroup){menuDrillAt.current=Date.now();setMenuGroup(val);window.scrollTo(0,0);return;}
            setCustomerSpecs(prev=>{
              const base=prev||cs;
              const catKey=field.key+"_cats";
              return{...base,[catKey]:{...(base[catKey]||{}),[menuCategory]:val}};
            });
            menuDrillAt.current=Date.now();setMenuCategory(null);
            return;
          }
          if(lv===0)setCustomerSpecs(prev=>({...(prev||cs),[field.key]:val,[field.key+"_sub1"]:"",[field.key+"_sub2"]:"",[field.key+"_sub3"]:"",[field.key+"_cats"]:{}}));
          else if(lv===1)setCustomerSpecs(prev=>({...(prev||cs),[field.key+"_sub1"]:val,[field.key+"_sub2"]:"",[field.key+"_sub3"]:"",[field.key+"_cats"]:{}}));
          else if(lv===2)setCustomerSpecs(prev=>({...(prev||cs),[field.key+"_sub2"]:val,[field.key+"_sub3"]:""}));
          else setCustomerSpecs(prev=>({...(prev||cs),[field.key+"_sub3"]:val}));
        }
        function selectMenuCategory(catValue){if(Date.now()-menuDrillAt.current<450)return;menuDrillAt.current=Date.now();setMenuCategory(catValue);window.scrollTo(0,0);}
        // 選んだ値を前提に次の画面へ（stateの反映を待たずに、選んだ値で判定する）
        function advanceAfter(val){
          const fkey=field.key;
          if(field.isMenu&&lv===2)return;// メニュー内の値選択は選択後に自動でカテゴリ一覧へ戻る
          const toNextField=()=>{const n=fi+1;setMenuCategory(null);if(n<ALL_FIELDS.length){setSpecSelectTab(n);setWizardLevel(0);}else setWizardLevel(99);window.scrollTo(0,0);};
          if(lv===0&&val&&hasL2(fkey,val)){setWizardLevel(1);window.scrollTo(0,0);return;}
          if(lv===1&&hasL3(fkey,val)){setWizardLevel(2);window.scrollTo(0,0);return;}
          if(lv===2&&hasL4(fkey,val)){setWizardLevel(3);window.scrollTo(0,0);return;}
          toNextField();
        }
        // スマホ：タップで選択＋次へ／PC：クリックで選択、ダブルクリックで次へ
        function tapCard(val){selectCard(val);if(isMobile)advanceAfter(val);}
        function dblCard(val){if(isMobile)return;selectCard(val);advanceAfter(val);}
        // 左カテゴリナビ：任意の項目へ直接ジャンプ
        function jumpToField(i){setMenuCategory(null);setSpecSelectTab(i);setWizardLevel(0);window.scrollTo(0,0);}
        function fieldSummary(f){
          const v=cs[f.key]||"";if(!v)return"";
          const lb=val=>{if(!val)return"";const o=subOptions.find(x=>x.spec_field===f.key&&x.value===val);return o?.label||val;};
          const s1=lb(cs[f.key+"_sub1"]);
          if(f.isMenu){const n=Object.values(cs[f.key+"_cats"]||{}).filter(Boolean).length;return[v,s1].filter(Boolean).join(" / ")+(n?`（${n}項目選択）`:"");}
          return[v,s1,lb(cs[f.key+"_sub2"]),lb(cs[f.key+"_sub3"])].filter(Boolean).join(" / ");
        }
        // 選択中の内容を表す小さな画像（一番深い階層の画像を優先、無ければ色ブロック）
        function fieldThumb(f){
          const v=cs[f.key]||"";if(!v)return null;
          const findImg=val=>val?subOptions.find(o=>o.spec_field===f.key&&o.value===val&&o.image_url)?.image_url:null;
          const deep=f.isMenu?Object.values(cs[f.key+"_cats"]||{}).filter(Boolean):[cs[f.key+"_sub3"],cs[f.key+"_sub2"]];
          for(const val of [...deep,cs[f.key+"_sub1"]]){const u=findImg(val);if(u)return{img:u};}
          const u=(L1_IMGS[f.key]||{})[v]||specPrices.find(p=>p.spec_field===f.key&&p.spec_value===v)?.image_url;
          if(u)return{img:u};
          const last=[...deep,cs[f.key+"_sub1"],v].find(Boolean);
          return{grad:cardGrad(last)};
        }
        const showSide=!isMobile;

        // カード列数：3列以上だとモバイルで小さすぎる
        const cols=isMobile?(cards.length<=2?"repeat(2,1fr)":"1fr"):(cards.length<=3?"repeat(3,1fr)":cards.length<=4?"repeat(2,1fr)":"repeat(3,1fr)");

        return(
          <div style={{fontFamily:SANS,background:V.bg,minHeight:"100vh",color:V.fg}}>

            {/* ヘッダー */}
            <div style={{background:V.primary,padding:isMobile?"12px 16px":"14px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 8px rgba(0,0,0,.18)"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:20,color:"white"}}>🏠</span>
                <div>
                  <div style={{fontSize:isMobile?10:12,color:"rgba(255,255,255,.65)",letterSpacing:".1em"}}>仕様選択</div>
                  <div style={{fontSize:isMobile?13:15,fontWeight:600,color:"white"}}>{c.title||"物件名未設定"}</div>
                </div>
              </div>
              <button onClick={()=>{setView("gallery");window.scrollTo(0,0);}} style={{padding:"6px 12px",border:"1px solid rgba(255,255,255,.35)",borderRadius:6,background:"rgba(255,255,255,.1)",cursor:"pointer",fontSize:12,color:"white",fontFamily:SANS}}>← 一覧</button>
            </div>

            {/* プログレスバー */}
            <div style={{height:4,background:"#d5dce8"}}>
              <div style={{height:4,background:V.accent,width:`${progressPct}%`,transition:"width .3s ease"}}/>
            </div>
            <div style={{background:"#edf2f9",padding:"6px 24px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:11,color:V.muted}}>{field.label}{field.isMenu&&lv===2?(menuCategory?` › ${menuCategoryLabel}${menuGroupLabel?` › ${menuGroupLabel}`:""}`:" › カテゴリ選択"):lv===1?" › シリーズ":lv===2?" › 詳細":lv===3?" › 色":""}</span>
              <span style={{fontSize:11,color:V.muted}}>{fi+1} / {totalSteps}</span>
            </div>

            {/* モバイル：横スクロールのカテゴリタブ */}
            {isMobile&&(
              <div style={{display:"flex",gap:6,overflowX:"auto",padding:"10px 14px",background:V.card,borderBottom:`1px solid ${V.border}`,position:"sticky",top:56,zIndex:90}}>
                {FIELD_GROUPS.map(g=>(<React.Fragment key={g.key}>
                <span style={{flex:"0 0 auto",alignSelf:"center",fontSize:11,fontWeight:700,color:V.muted,padding:"0 2px 0 6px",whiteSpace:"nowrap"}}>{g.icon}{g.label}</span>
                {g.items.map(({f,i})=>{const active=i===fi;const done=!!cs[f.key];return(
                  <button key={f.key} ref={el=>{if(!el)return;if(active&&!el.dataset.centered){el.dataset.centered="1";const p=el.parentElement;p.scrollLeft=el.offsetLeft-p.clientWidth/2+el.clientWidth/2;}else if(!active)delete el.dataset.centered;}} onClick={()=>jumpToField(i)} style={{flex:"0 0 auto",padding:"6px 12px",borderRadius:16,border:`1px solid ${active?V.accent:V.border}`,background:active?V.accent:done?"#e8f0fb":V.card,color:active?"white":V.fg,fontSize:12,fontWeight:active?700:500,fontFamily:SANS,cursor:"pointer",whiteSpace:"nowrap",display:"inline-flex",alignItems:"center",gap:5}}>{(()=>{const th=fieldThumb(f);return th?<span style={{width:16,height:16,borderRadius:"50%",overflow:"hidden",position:"relative",flexShrink:0,background:th.img?"#e8ecf0":th.grad,border:"1px solid rgba(0,0,0,.1)"}}>{th.img&&<img src={th.img} alt="" loading="lazy" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/>}</span>:null;})()}{f.label}{cs[f.key]&&cs[f.key]!==(baseSpecs[f.key]||"")&&<span style={{width:6,height:6,borderRadius:"50%",background:"#c65a00",flexShrink:0}}/>}</button>
                );})}
                </React.Fragment>))}
                <button onClick={()=>{setMenuCategory(null);setWizardLevel(99);window.scrollTo(0,0);}} style={{flex:"0 0 auto",padding:"6px 12px",borderRadius:16,border:`1px solid ${V.border}`,background:V.card,color:"#1e7c3f",fontSize:12,fontWeight:700,fontFamily:SANS,cursor:"pointer",whiteSpace:"nowrap"}}>確認 ✓</button>
              </div>
            )}

            <div style={{display:"flex",alignItems:"flex-start",maxWidth:showSide?1180:undefined,margin:"0 auto"}}>
            {/* PC：左カテゴリメニュー */}
            {showSide&&(
              <aside style={{width:260,flexShrink:0,position:"sticky",top:68,maxHeight:`calc(100vh - ${bpTotal>0?220:150}px)`,overflowY:"auto",padding:"24px 0 24px 20px"}}>
                <div style={{fontSize:11,fontWeight:700,color:V.muted,letterSpacing:".1em",margin:"0 0 8px 4px"}}>カテゴリ</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {FIELD_GROUPS.map(g=>{
                    const activeGroup=ALL_FIELDS[fi]?.group.key===g.key;
                    const open=sideGroupOpen[g.key]??activeGroup;
                    const doneN=g.items.filter(({f})=>!!cs[f.key]).length;
                    const changedN=g.items.filter(({f})=>cs[f.key]&&cs[f.key]!==(baseSpecs[f.key]||"")).length;
                    return(
                      <div key={g.key}>
                        {/* 大分類の見出し（クリックで開閉） */}
                        <div onClick={()=>setSideGroupOpen(s=>({...s,[g.key]:!open}))} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 10px",borderRadius:8,cursor:"pointer",background:activeGroup?"#e3ebf7":"#eef1f5",userSelect:"none"}}>
                          <span style={{fontSize:15}}>{g.icon}</span>
                          <span style={{flex:1,fontSize:13,fontWeight:700,color:V.primary}}>{g.label}</span>
                          {changedN>0&&<span title="標準から変更した項目数" style={{fontSize:10,fontWeight:700,color:"white",background:"#c65a00",borderRadius:8,padding:"1px 6px"}}>{changedN}</span>}
                          <span style={{fontSize:11,color:V.muted}}>{doneN}/{g.items.length}</span>
                          <span style={{fontSize:11,color:V.muted,transform:open?"rotate(90deg)":"none",transition:"transform .15s"}}>▶</span>
                        </div>
                        {open&&(
                          <div style={{display:"flex",flexDirection:"column",gap:2,margin:"4px 0 0 8px",paddingLeft:8,borderLeft:`2px solid ${V.border}`}}>
                            {g.items.map(({f,i})=>{
                              const active=i===fi;const sum=fieldSummary(f);const changed=!!cs[f.key]&&cs[f.key]!==(baseSpecs[f.key]||"");const th=fieldThumb(f);
                              // 水回り（メニュー型）は商品を選ぶと詳細カテゴリ（扉カラー・ワークトップ等）を入れ子で表示
                              const prod=f.isMenu?(cs[f.key+"_sub1"]||""):"";
                              const subCats=prod?subOptions.filter(o=>o.spec_field===f.key&&o.parent_value===prod).sort((a,b)=>a.sort_order-b.sort_order):[];
                              const catsObj=cs[f.key+"_cats"]||{};
                              return(
                                <div key={f.key}>
                                  <div onClick={()=>jumpToField(i)} title={sum||f.label} style={{padding:"7px 8px 7px 8px",borderRadius:8,cursor:"pointer",background:active?V.accent:"transparent",transition:"background .12s",display:"flex",alignItems:"center",gap:6}}
                                    onMouseEnter={e=>{if(!active)e.currentTarget.style.background="#e8eef7";}} onMouseLeave={e=>{if(!active)e.currentTarget.style.background="transparent";}}>
                                    <span style={{width:14,fontSize:12,color:active?"white":sum?"#1e7c3f":"#c0c8d4",flexShrink:0,alignSelf:"flex-start",marginTop:1}}>{sum?"✓":"○"}</span>
                                    <div style={{flex:1,minWidth:0}}>
                                      <div style={{fontSize:13,fontWeight:active?700:500,color:active?"white":V.fg}}>{f.label}</div>
                                      {sum&&<div style={{fontSize:11,color:active?"rgba(255,255,255,.8)":V.muted,marginTop:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{sum}</div>}
                                    </div>
                                    {changed&&<span title="標準から変更" style={{width:7,height:7,borderRadius:"50%",background:active?"#ffc070":"#c65a00",flexShrink:0}}/>}
                                    {th&&(
                                      <span style={{width:30,height:30,borderRadius:6,overflow:"hidden",flexShrink:0,position:"relative",background:th.img?"#e8ecf0":th.grad,border:`1px solid ${active?"rgba(255,255,255,.6)":V.border}`}}>
                                        {th.img&&<img src={th.img} alt="" loading="lazy" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}} onError={e=>{e.currentTarget.style.display="none";}}/>}
                                      </span>
                                    )}
                                  </div>
                                  {subCats.length>0&&(
                                    <div style={{display:"flex",flexDirection:"column",gap:1,margin:"2px 0 4px 22px",paddingLeft:8,borderLeft:`1px dashed ${V.border}`}}>
                                      {subCats.map(cat=>{
                                        const ch=catChoice(f.key,cat.value,catsObj[cat.value]);
                                        const subActive=active&&lv===2&&menuCategory===cat.value;
                                        const img=ch.opt?.image_url;
                                        return(
                                          <div key={cat.value} onClick={e=>{e.stopPropagation();setSpecSelectTab(i);setWizardLevel(2);setMenuCategory(cat.value);window.scrollTo(0,0);}} title={choiceLabel(ch,"未選択")}
                                            style={{display:"flex",alignItems:"center",gap:6,padding:"5px 6px",borderRadius:6,cursor:"pointer",background:subActive?"#dbe6f6":"transparent"}}
                                            onMouseEnter={e=>{if(!subActive)e.currentTarget.style.background="#eef2f8";}} onMouseLeave={e=>{if(!subActive)e.currentTarget.style.background="transparent";}}>
                                            <span style={{fontSize:10,color:ch.opt?"#1e7c3f":"#c0c8d4",width:10}}>{ch.opt?"✓":"・"}</span>
                                            <div style={{flex:1,minWidth:0}}>
                                              <div style={{fontSize:12,fontWeight:subActive?700:500,color:V.fg}}>{cat.label||cat.value}</div>
                                              {ch.opt&&<div style={{fontSize:10,color:V.muted,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{choiceLabel(ch,"")}</div>}
                                            </div>
                                            {img&&<span style={{width:20,height:20,borderRadius:4,overflow:"hidden",flexShrink:0,position:"relative",border:`1px solid ${V.border}`}}><img src={img} alt="" loading="lazy" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/></span>}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div onClick={()=>{setMenuCategory(null);setWizardLevel(99);window.scrollTo(0,0);}} style={{marginTop:8,padding:"10px 12px",borderRadius:8,cursor:"pointer",border:`1px solid ${V.border}`,background:V.card,fontSize:13,fontWeight:700,color:"#1e7c3f",textAlign:"center"}}>選択内容を確認 ✓</div>
                </div>
              </aside>
            )}

            {/* ステップ本体 */}
            <div style={{flex:1,minWidth:0,maxWidth:760,margin:"0 auto",padding:isMobile?"24px 14px 200px":"36px 24px 180px"}}>
              {field.isMenu&&lv===2&&menuCategory&&(
                <div onClick={()=>{if(menuGroup)setMenuGroup(null);else setMenuCategory(null);window.scrollTo(0,0);}} style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:12,color:V.accent,cursor:"pointer",marginBottom:10,fontWeight:600}}>{menuGroup?`‹ 「${menuCategoryLabel}」の種類に戻る`:"‹ カテゴリ一覧に戻る"}</div>
              )}
              <h2 style={{fontFamily:SERIF,fontSize:isMobile?20:26,fontWeight:500,color:V.fg,margin:"0 0 6px",lineHeight:1.4}}>{stepQ}</h2>
              {lv===0&&<p style={{fontSize:12,color:V.muted,margin:"0 0 24px"}}>「標準」か「オプション」かを表示しています。選択しない場合はスキップできます。{isMobile?"タップすると次へ進みます。":"ダブルクリックで次へ進みます。"}</p>}
              {field.isMenu&&lv===2&&!menuCategory&&<p style={{fontSize:12,color:V.muted,margin:"0 0 24px"}}>気になる項目をタップして、順番は自由に選んでください。未選択の項目があっても「次へ」で進めます。</p>}
              {!(field.isMenu&&lv===2)&&lv>0&&<p style={{fontSize:12,color:V.muted,margin:"0 0 24px"}}>選択したメーカー・シリーズのオプションを選んでください。{isMobile?"タップすると次へ進みます。":"ダブルクリックで次へ進みます。"}</p>}

              {/* メニュー一覧（住設4項目のカテゴリ選択） */}
              {menuMode&&(
                <div style={{display:"flex",flexDirection:"column",gap:10}}>
                  {menuList.map(item=>(
                    <div key={item.value} onClick={()=>selectMenuCategory(item.value)} style={{display:"flex",alignItems:"center",gap:14,padding:"14px 16px",borderRadius:12,border:`1px solid ${V.border}`,background:V.card,cursor:"pointer",boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
                      <div style={{width:56,height:56,borderRadius:8,overflow:"hidden",background:item.imageUrl?"#e8ecf0":cardGrad(item.value),flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
                        {item.imageUrl&&<img src={item.imageUrl} alt="" style={{width:"100%",height:"100%",objectFit:"cover",position:"absolute",inset:0}} onError={e=>{e.currentTarget.style.display="none";}}/>}
                        {!item.imageUrl&&<span style={{fontSize:22,opacity:.8,position:"relative",zIndex:1}}>🔧</span>}
                      </div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:14,fontWeight:600,color:V.fg}}>{item.label}</div>
                        <div style={{fontSize:12,color:item.chosenLabel?V.accent:V.muted,marginTop:2}}>{item.chosenLabel||"未選択"}</div>
                      </div>
                      <span style={{fontSize:18,color:V.muted}}>›</span>
                    </div>
                  ))}
                </div>
              )}

              {/* カードグリッド */}
              {!menuMode&&<div style={{display:"grid",gridTemplateColumns:cols,gap:isMobile?12:16}}>
                {cards.map(card=>{
                  const df=lv===0?(card.isOption?{t:"オプション",c:"#c65a00"}:{t:"標準",c:"#1e7c3f"}):fmtD(card.delta);
                  const imgH=isMobile?120:150;
                  const emoji=field.key==="kitchen"?"🍳":field.key==="bath"?"🛁":field.key==="washroom"?"🪥":field.key==="toilet"?"🚽":field.key==="sash"?"🪟":field.key==="floorMaterial"?"🪵":field.key==="outerWall"?"🧱":field.key==="roof"?"🏠":field.key==="solarKw"?"☀️":field.key==="batteryKwh"?"🔋":field.key==="damper"?"⚡":field.key==="eaveGutter"?"☔":field.key==="entranceDoor"?"🚪":field.key==="porchTile"?"🔲":field.key==="interiorDoor"?"🚪":field.key==="trim"?"📏":field.key==="wallpaper"?"🖼️":field.key==="washroomFloor"?"🚿":lv===1?"📦":lv===2?"📐":lv===3?"🎨":"⚙️";
                  return(
                    <div key={card.value} onClick={()=>tapCard(card.value)} onDoubleClick={()=>dblCard(card.value)} style={{userSelect:"none",borderRadius:14,overflow:"hidden",border:`3px solid ${card.isSelected?V.accent:"transparent"}`,boxShadow:card.isSelected?"0 0 0 1px "+V.accent+",0 4px 20px rgba(42,95,168,.18)":"0 2px 8px rgba(0,0,0,.08)",cursor:"pointer",background:V.card,transition:"box-shadow .15s,border-color .15s",position:"relative"}}>
                      {/* 画像 or カラーブロック */}
                      <div style={{height:imgH,position:"relative",overflow:"hidden",background:card.imageUrl?"#e8ecf0":cardGrad(card.value),display:"flex",alignItems:"center",justifyContent:"center"}}>
                        {card.imageUrl&&<img src={card.imageUrl} alt={card.label} style={{width:"100%",height:"100%",objectFit:card.value==="FourS"?"contain":"cover",position:"absolute",inset:0}} onError={e=>{e.currentTarget.style.display="none";}}/>}
                        {!card.imageUrl&&<span style={{fontSize:isMobile?28:36,opacity:.85,filter:"drop-shadow(0 2px 4px rgba(0,0,0,.3))",position:"relative",zIndex:1}}>{emoji}</span>}
                        {card.isSelected&&(
                          <div style={{position:"absolute",top:8,right:8,width:28,height:28,borderRadius:"50%",background:V.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"white",fontWeight:700,zIndex:2,boxShadow:"0 2px 6px rgba(0,0,0,.3)"}}>✓</div>
                        )}
                        {df&&<div style={{position:"absolute",bottom:8,left:8,background:"rgba(0,0,0,.55)",color:df.c==="#1e7c3f"?"#7fffb0":df.c==="#c65a00"?"#ffc070":"white",fontSize:11,fontWeight:700,padding:"2px 8px",borderRadius:6,zIndex:2,backdropFilter:"blur(4px)"}}>{df.t}</div>}
                      </div>
                      {/* テキストエリア */}
                      <div style={{padding:isMobile?"10px 12px":"12px 16px"}}>
                        <div style={{fontSize:isMobile?13:14,fontWeight:600,color:V.fg,lineHeight:1.4}}>{card.label}{card.isGroup&&<span style={{color:V.muted,fontWeight:400}}> ›</span>}</div>
                        {card.isGroup&&<div style={{fontSize:11,color:card.groupChosen?V.accent:V.muted,marginTop:4}}>{card.groupChosen?`選択中：${card.groupChosen}`:`${card.groupCount}色から選ぶ`}</div>}
                        {card.isBase&&<span style={{display:"inline-block",marginTop:4,fontSize:10,background:"#e8f5e9",color:"#2e7d32",padding:"2px 8px",borderRadius:10,fontWeight:600}}>標準</span>}
                      </div>
                    </div>
                  );
                })}
                {/* L1のみ「選択しない」カード */}
                {lv===0&&(
                  <div onClick={()=>tapCard("")} onDoubleClick={()=>dblCard("")} style={{userSelect:"none",borderRadius:14,overflow:"hidden",border:`3px solid ${currentVal===""?V.accent:"transparent"}`,boxShadow:currentVal===""?"0 0 0 1px "+V.accent+",0 4px 20px rgba(42,95,168,.18)":"0 2px 8px rgba(0,0,0,.06)",cursor:"pointer",background:V.card,transition:"box-shadow .15s,border-color .15s"}}>
                    <div style={{height:isMobile?90:110,background:"linear-gradient(135deg,#c8d0da,#a8b0ba)",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
                      {currentVal===""&&<div style={{position:"absolute",top:8,right:8,width:26,height:26,borderRadius:"50%",background:"white",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:V.accent,fontWeight:700}}>✓</div>}
                      <span style={{fontSize:isMobile?26:32,opacity:.7}}>➖</span>
                    </div>
                    <div style={{padding:isMobile?"10px 12px":"12px 16px"}}>
                      <div style={{fontSize:isMobile?13:14,fontWeight:600,color:V.muted}}>選択しない</div>
                      <div style={{fontSize:11,color:"#aaa",marginTop:4}}>スキップ</div>
                    </div>
                  </div>
                )}
              </div>}
            </div>
            </div>

            {/* 固定フッター */}
            <div style={{position:"fixed",bottom:0,left:0,right:0,zIndex:200,background:V.card,borderTop:`1px solid ${V.border}`,boxShadow:"0 -4px 20px rgba(0,0,0,.1)"}}>
              {/* 価格サマリー */}
              {bpTotal>0&&(
                <div style={{background:V.primary,padding:isMobile?"8px 16px":"10px 28px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
                  {isMobile?(
                    <div style={{minWidth:0}}>
                      <div style={{fontSize:11,color:"rgba(255,255,255,.7)",whiteSpace:"nowrap"}}>
                        本体 ¥{bpTotal.toLocaleString()}　カスタマイズ <span style={{fontWeight:600,color:totalAdj>0?"#ffb347":totalAdj<0?"#7fff7f":"rgba(255,255,255,.85)"}}>{totalAdj===0?"±0":(totalAdj>0?"+":"")+totalAdj.toLocaleString()}円</span>
                      </div>
                      <div style={{display:"flex",alignItems:"baseline",gap:8,marginTop:2}}>
                        <span style={{fontSize:11,color:"rgba(255,255,255,.7)",whiteSpace:"nowrap"}}>概算合計</span>
                        <span style={{fontSize:18,fontWeight:700,color:"white",whiteSpace:"nowrap"}}>¥{grandTotal.toLocaleString()}</span>
                      </div>
                    </div>
                  ):(
                  <div style={{display:"flex",alignItems:"center",gap:24}}>
                    <div>
                      <div style={{fontSize:10,color:"rgba(255,255,255,.65)"}}>本体（概算）</div>
                      <div style={{fontSize:isMobile?13:15,fontWeight:600,color:"white"}}>¥{bpTotal.toLocaleString()}</div>
                    </div>
                    <div style={{color:"rgba(255,255,255,.5)"}}>+</div>
                    <div>
                      <div style={{fontSize:10,color:"rgba(255,255,255,.65)"}}>カスタマイズ</div>
                      <div style={{fontSize:isMobile?13:15,fontWeight:600,color:totalAdj>0?"#ffb347":totalAdj<0?"#7fff7f":"rgba(255,255,255,.8)"}}>{totalAdj===0?"± 0":(totalAdj>0?"+":"")+totalAdj.toLocaleString()}円</div>
                    </div>
                    <div style={{color:"rgba(255,255,255,.5)"}}>=</div>
                    <div>
                      <div style={{fontSize:10,color:"rgba(255,255,255,.65)"}}>概算合計</div>
                      <div style={{fontSize:isMobile?16:20,fontWeight:700,color:"white"}}>¥{grandTotal.toLocaleString()}</div>
                    </div>
                  </div>
                  )}
                  <button onClick={()=>{setCustomerSpecs({...baseSpecs});setMenuCategory(null);}} style={{padding:"5px 10px",border:"1px solid rgba(255,255,255,.3)",borderRadius:6,background:"rgba(255,255,255,.1)",cursor:"pointer",fontSize:11,color:"rgba(255,255,255,.8)",fontFamily:SANS,whiteSpace:"nowrap",flexShrink:0}}>リセット</button>
                </div>
              )}
              {/* ナビゲーション */}
              <div style={{maxWidth:760,margin:"0 auto",padding:isMobile?"12px 16px":"14px 24px",display:"flex",alignItems:"center",gap:12}}>
                <button onClick={goPrev} disabled={isAtStart} style={{flex:"0 0 auto",padding:isMobile?"12px 18px":"13px 28px",border:`1px solid ${V.border}`,borderRadius:8,background:isAtStart?"#f0f0f0":V.card,cursor:isAtStart?"default":"pointer",fontSize:13,color:isAtStart?"#bbb":V.muted,fontFamily:SANS,fontWeight:500}}>← 戻る</button>
                <div style={{flex:1,minWidth:0,display:"flex",justifyContent:"center",overflow:"hidden"}}>
                  {isMobile?<span style={{fontSize:12,color:V.muted}}>{fi+1} / {ALL_FIELDS.length}</span>:
                  <div style={{display:"flex",gap:4}}>
                    {ALL_FIELDS.map((_,i)=><div key={i} style={{width:i===fi?16:6,height:6,borderRadius:3,background:i<fi?"#2a5fa8":i===fi?"#2a5fa8":"#d5dce8",transition:"width .2s,background .2s"}}/>)}
                  </div>}
                </div>
                <button onClick={goNext} style={{flex:"0 0 auto",padding:isMobile?"12px 22px":"13px 36px",border:"none",borderRadius:8,background:V.accent,cursor:"pointer",fontSize:13,color:"white",fontFamily:SANS,fontWeight:700,boxShadow:"0 2px 8px rgba(42,95,168,.35)"}}>
                  {fi===ALL_FIELDS.length-1?"完了 ✓":"次へ →"}
                </button>
              </div>
            </div>

          </div>
        );
      })()}

      {/* ── サブオプション管理 ── */}
      {view==="subOptionAdmin"&&adminUnlocked&&(()=>{
        const isMobile=winW<640;
        const orderedFieldDefs=adminFieldDefs(fieldConfigs);
        const SLABELS=Object.fromEntries(orderedFieldDefs.map(f=>[f.key,f.label]));
        const allFieldKeys=orderedFieldDefs.map(f=>f.key);
        function getL1Values(field){const fromOpts=SPEC_OPTS[field]||[];const fromDB=specPrices.filter(p=>p.spec_field===field).map(p=>p.spec_value);return[...new Set([...fromOpts,...fromDB])];}
        function getChildOpts(field,parentValue){return subOptions.filter(o=>o.spec_field===field&&o.parent_value===parentValue).sort((a,b)=>a.sort_order-b.sort_order);}
        async function handleAddSubOpt(){
          const{spec_field,parent_value,value,label,price_delta,sort_order}=subOptForm;
          if(!spec_field||!parent_value||!value){alert("カテゴリ・親値・値は必須です");return;}
          setSubOptSaving(true);
          try{
            const item={spec_field,parent_value,value,label:label||null,price_delta:Number(price_delta)||0,sort_order:Number(sort_order)||0};
            const saved=await sbUpsertSubOption(config.url,config.key,item);
            setSubOptions(prev=>[...prev,saved]);
            setSubOptForm(f=>({...f,parent_value:"",value:"",label:"",price_delta:"0",sort_order:"0"}));
          }catch(e){alert("追加失敗: "+e.message);}
          finally{setSubOptSaving(false);}
        }
        async function handleDeleteSubOpt(id){
          if(!window.confirm("このサブオプションを削除しますか？"))return;
          try{await sbDeleteSubOption(config.url,config.key,id);setSubOptions(prev=>prev.filter(o=>o.id!==id));}
          catch(e){alert("削除失敗: "+e.message);}
        }
        function startEditSubOpt(opt){setEditingSubOptId(opt.id);setEditSubOptDraft({value:opt.value,label:opt.label||"",price_delta:String(opt.price_delta)});}
        async function handleSaveSubOptEdit(opt,siblings){
          const newValue=editSubOptDraft.value.trim();
          const newLabel=editSubOptDraft.label.trim();
          const newDelta=Number(editSubOptDraft.price_delta)||0;
          if(!newValue){alert("valueは必須です");return;}
          if(siblings.some(s=>s.id!==opt.id&&s.value===newValue)){alert("同じ値が既に存在します");return;}
          setSubOptSaving(true);
          try{
            const item={id:opt.id,value:newValue,label:newLabel||null,price_delta:newDelta};
            const saved=await sbUpsertSubOption(config.url,config.key,item);
            setSubOptions(prev=>prev.map(o=>o.id===opt.id?saved:o));
            if(newValue!==opt.value){
              const children=subOptions.filter(o=>o.spec_field===opt.spec_field&&o.parent_value===opt.value);
              for(const c of children){
                const savedChild=await sbUpsertSubOption(config.url,config.key,{id:c.id,parent_value:newValue});
                setSubOptions(prev=>prev.map(o=>o.id===c.id?savedChild:o));
              }
            }
            setEditingSubOptId(null);
          }catch(e){alert("更新失敗: "+e.message);}
          finally{setSubOptSaving(false);}
        }
        async function handleDropSubOpt(siblings,fromIdx,toIdx){
          const newSiblings=reorderArray(siblings,fromIdx,toIdx);
          try{
            for(let i=0;i<newSiblings.length;i++){
              const o=newSiblings[i];
              if(o.sort_order===i)continue;
              const saved=await sbUpsertSubOption(config.url,config.key,{id:o.id,sort_order:i});
              setSubOptions(prev=>prev.map(x=>x.id===saved.id?saved:x));
            }
          }catch(e){alert("並び替え失敗: "+e.message);}
        }
        async function handleUploadSubOptImage(opt,file){
          setSubOptImgUploading(opt.id);
          try{
            file=await resizeImageFile(file);
            const ext=file.name.split(".").pop()||"jpg";
            const filename=`spec_${opt.spec_field}_id${opt.id}.${ext}`;
            const upRes=await fetch(`${config.url}/storage/v1/object/case-images/spec-images/${filename}`,{
              method:"POST",
              headers:{"apikey":config.key,"Authorization":`Bearer ${config.key}`,"Content-Type":file.type,"x-upsert":"true"},
              body:file,
            });
            if(!upRes.ok){const t=await upRes.text();throw new Error(`アップロード失敗: ${t}`);}
            const publicUrl=`${config.url}/storage/v1/object/public/case-images/spec-images/${filename}`;
            const patchQ=new URLSearchParams({id:`eq.${opt.id}`});
            await fetch(`${config.url}/rest/v1/spec_sub_options?${patchQ}`,{
              method:"PATCH",
              headers:{"apikey":config.key,"Authorization":`Bearer ${config.key}`,"Content-Type":"application/json","Prefer":"return=minimal"},
              body:JSON.stringify({image_url:publicUrl}),
            });
            setSubOptions(prev=>prev.map(o=>o.id===opt.id?{...o,image_url:publicUrl}:o));
          }catch(e){alert("エラー: "+e.message);}
          setSubOptImgUploading(null);
        }
        function getParentCandidates(field){if(!field)return[];const l1=getL1Values(field);const l2vals=subOptions.filter(o=>o.spec_field===field).map(o=>o.value);return[...new Set([...l1,...l2vals])];}
        function focusAddForm(patch){setSubOptForm(f=>({...f,...patch}));document.getElementById("subopt-add-form")?.scrollIntoView({behavior:"smooth",block:"center"});}
        const displayFields=subOptAdminField?[subOptAdminField]:allFieldKeys;
        return(
          <div style={{maxWidth:1000,margin:"0 auto",padding:isMobile?"16px 12px":"28px 28px"}}>
            {/* ヘッダー */}
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
              <div>
                <button onClick={()=>setView("admin")} style={{background:"none",border:"none",cursor:"pointer",color:"#8a7a6a",fontSize:13,padding:0,marginBottom:4}}>← 管理画面へ戻る</button>
                <h2 style={{margin:0,fontSize:19}}>🔧 サブオプション管理</h2>
              </div>
              <button onClick={()=>sbGetSubOptions(config.url,config.key).then(setSubOptions).catch(()=>{})} style={{padding:"7px 14px",border:"1px solid #c9b89a",borderRadius:7,background:"white",cursor:"pointer",fontSize:12}}>↺ 再読み込み</button>
            </div>
            <div style={{fontSize:12,color:"#6a5a4a",marginTop:0,marginBottom:20,background:"#f5f2ee",border:"1px solid #e8e2d8",borderRadius:8,padding:"10px 14px"}}>
              <b>構造：</b> カテゴリ（例：屋根） → <b>L1</b>メーカー名（仕様価格設定で登録） → <b>L2</b>シリーズ（ここで登録） → <b>L3</b>商品名（必要な場合のみ） → <b>L4</b>色（必要な場合のみ）
              <br/>下の一覧で「＋シリーズを追加」「＋商品名を追加」「＋色を追加」を押すと、親値が自動で入った状態で下の追加フォームに移動します。
            </div>
            {/* フィールドタブ */}
            <div style={{display:"flex",gap:4,marginBottom:20,borderBottom:"2px solid #e8e2d8",paddingBottom:0,overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
              <button onClick={()=>setSubOptAdminField("")} style={{padding:isMobile?"7px 10px":"9px 16px",border:"none",borderBottom:subOptAdminField===""?"2px solid #1e3a5f":"2px solid transparent",marginBottom:-2,background:"none",cursor:"pointer",fontSize:12,fontWeight:subOptAdminField===""?700:400,color:subOptAdminField===""?"#1e3a5f":"#5c6b7a",whiteSpace:"nowrap"}}>すべて</button>
              {allFieldKeys.map(k=>(
                <button key={k} onClick={()=>{setSubOptAdminField(k);setSubOptForm(f=>({...f,spec_field:k}));}} style={{padding:isMobile?"7px 10px":"9px 16px",border:"none",borderBottom:subOptAdminField===k?"2px solid #1e3a5f":"2px solid transparent",marginBottom:-2,background:"none",cursor:"pointer",fontSize:12,fontWeight:subOptAdminField===k?700:400,color:subOptAdminField===k?"#1e3a5f":"#5c6b7a",whiteSpace:"nowrap",flexShrink:0}}>
                  {SLABELS[k]||k}
                  {subOptions.filter(o=>o.spec_field===k).length>0&&<span style={{marginLeft:4,background:"#5a3a8a",color:"white",borderRadius:20,padding:"1px 5px",fontSize:10}}>{subOptions.filter(o=>o.spec_field===k).length}</span>}
                </button>
              ))}
            </div>
            {/* オプション一覧 */}
            {displayFields.map(field=>{
              const l1Values=getL1Values(field);
              const fieldSubOpts=subOptions.filter(o=>o.spec_field===field);
              if(fieldSubOpts.length===0&&subOptAdminField)return null;
              return(
                <div key={field} style={{marginBottom:20,background:"white",borderRadius:10,border:"1px solid #e8e2d8",overflow:"hidden"}}>
                  <div style={{background:"#f5f2ee",padding:"10px 18px",fontSize:13,fontWeight:700,color:"#3a3028",borderBottom:"1px solid #e8e2d8"}}>{SLABELS[field]||field}</div>
                  <div style={{padding:16}}>
                    {l1Values.length===0&&<div style={{fontSize:12,color:"#a89a8a"}}>L1オプションが未設定です（仕様価格設定でメーカーを追加してください）</div>}
                    {l1Values.map(l1=>{
                      const l2Opts=getChildOpts(field,l1);
                      return(
                        <div key={l1} style={{marginBottom:12,paddingBottom:12,borderBottom:"1px solid #f0ebe0"}}>
                          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
                            <div style={{fontSize:13,fontWeight:700,color:"#1e3a5f"}}>■ {l1}</div>
                            <button onClick={()=>focusAddForm({spec_field:field,parent_value:l1,value:"",label:"",sort_order:String(l2Opts.length+1)})} style={{padding:"3px 10px",border:"1px solid #c8d4f0",borderRadius:12,background:"#f0f4ff",color:"#1e3a5f",cursor:"pointer",fontSize:11,fontWeight:600}}>＋シリーズを追加</button>
                          </div>
                          {l2Opts.length===0&&<div style={{fontSize:11,color:"#a89a8a",marginLeft:16}}>L2なし</div>}
                          {l2Opts.map((l2,l2idx)=>{
                            const l3Opts=getChildOpts(field,l2.value);
                            return(
                              <div key={l2.id} style={{marginLeft:16,marginBottom:6}}>
                                <div {...dropRowHandlers(l2idx,(from,to)=>handleDropSubOpt(l2Opts,from,to))} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",background:"#f0f4ff",borderRadius:6,border:"1px dashed #c8d4f0"}}>
                                  {/* 並び替え */}
                                  <div {...dragHandleProps(l2idx)} title="ドラッグで並び替え" style={{fontSize:16,color:"#1e3a5f",cursor:"grab",userSelect:"none",flexShrink:0}}>⠿</div>
                                  {/* サムネイル（クリック or ドラッグ&ドロップで画像設定） */}
                                  <div {...dropZoneHandlers(file=>handleUploadSubOptImage(l2,file))} style={{width:48,height:36,borderRadius:4,overflow:"hidden",flexShrink:0,background:"#d8e4f8",display:"flex",alignItems:"center",justifyContent:"center"}}>
                                    {l2.image_url?<img src={l2.image_url} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/>:<span style={{fontSize:16}}>📷</span>}
                                  </div>
                                  {editingSubOptId===l2.id?(
                                    <div style={{flex:1,display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                                      <input value={editSubOptDraft.value} onChange={e=>setEditSubOptDraft(d=>({...d,value:e.target.value}))} placeholder="value（識別値）" style={{width:120,padding:"4px 6px",border:"1px solid #1e3a5f",borderRadius:4,fontSize:11}}/>
                                      <input value={editSubOptDraft.label} onChange={e=>setEditSubOptDraft(d=>({...d,label:e.target.value}))} placeholder="表示名（省略可）" style={{width:140,padding:"4px 6px",border:"1px solid #1e3a5f",borderRadius:4,fontSize:11}}/>
                                      <input type="number" value={editSubOptDraft.price_delta} onChange={e=>setEditSubOptDraft(d=>({...d,price_delta:e.target.value}))} placeholder="差額(円)" style={{width:90,padding:"4px 6px",border:"1px solid #1e3a5f",borderRadius:4,fontSize:11}}/>
                                      <button onClick={()=>handleSaveSubOptEdit(l2,l2Opts)} disabled={subOptSaving} style={{fontSize:11,padding:"4px 10px",border:"none",borderRadius:4,background:"#1e3a5f",color:"white",cursor:"pointer"}}>✓</button>
                                      <button onClick={()=>setEditingSubOptId(null)} style={{fontSize:11,padding:"4px 10px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",cursor:"pointer"}}>✕</button>
                                    </div>
                                  ):(
                                    <>
                                      <div style={{flex:1,fontSize:12}}>
                                        <span style={{fontWeight:600}}>{l2.label||l2.value}</span>
                                        {l2.label&&l2.label!==l2.value&&<span style={{marginLeft:6,fontSize:11,color:"#5c6b7a"}}>[{l2.value}]</span>}
                                        <span style={{marginLeft:8,fontSize:11,color:l2.price_delta>0?"#c65a00":l2.price_delta<0?"#1e7c3f":"#888"}}>{l2.price_delta>0?"+":""}{Math.round(l2.price_delta/10000)}万円</span>
                                      </div>
                                      {/* 画像アップロード（クリック or ドラッグ&ドロップ） */}
                                      <label style={{padding:"2px 8px",border:"1px solid #b8c8e8",borderRadius:4,background:"white",color:"#1e3a5f",cursor:subOptImgUploading===l2.id?"not-allowed":"pointer",fontSize:10,whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4}}>
                                        {subOptImgUploading===l2.id?"⏳":"📷 画像"}
                                        <input type="file" accept="image/*" style={{display:"none"}} disabled={subOptImgUploading===l2.id} onChange={e=>{if(e.target.files[0])handleUploadSubOptImage(l2,e.target.files[0]);e.target.value="";}}/>
                                      </label>
                                      <button onClick={()=>startEditSubOpt(l2)} style={{padding:"2px 8px",border:"1px solid #c8d4f0",borderRadius:4,background:"white",color:"#1e3a5f",cursor:"pointer",fontSize:10,whiteSpace:"nowrap"}}>編集</button>
                                      <button onClick={()=>focusAddForm({spec_field:field,parent_value:l2.value,value:"",label:"",sort_order:String(l3Opts.length+1)})} style={{padding:"2px 8px",border:"1px solid #c8d4f0",borderRadius:4,background:"white",color:"#1e3a5f",cursor:"pointer",fontSize:10,whiteSpace:"nowrap"}}>＋商品名を追加</button>
                                      <button onClick={()=>handleDeleteSubOpt(l2.id)} style={{padding:"2px 8px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:10}}>削除</button>
                                    </>
                                  )}
                                </div>
                                {l3Opts.map((l3,l3idx)=>{
                                  const l4Opts=getChildOpts(field,l3.value);
                                  return(
                                  <div key={l3.id}>
                                  <div {...dropRowHandlers(l3idx,(from,to)=>handleDropSubOpt(l3Opts,from,to))} style={{marginLeft:24,marginTop:4,display:"flex",alignItems:"center",gap:8,padding:"5px 10px",background:"#fafafa",borderRadius:6,border:"1px dashed #e8e8e8"}}>
                                    <div {...dragHandleProps(l3idx)} title="ドラッグで並び替え" style={{fontSize:14,color:"#555",cursor:"grab",userSelect:"none",flexShrink:0}}>⠿</div>
                                    <div {...dropZoneHandlers(file=>handleUploadSubOptImage(l3,file))} style={{width:40,height:30,borderRadius:4,overflow:"hidden",flexShrink:0,background:"#eee",display:"flex",alignItems:"center",justifyContent:"center"}}>
                                      {l3.image_url?<img src={l3.image_url} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/>:<span style={{fontSize:13}}>📷</span>}
                                    </div>
                                    {editingSubOptId===l3.id?(
                                      <div style={{flex:1,display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                                        <input value={editSubOptDraft.value} onChange={e=>setEditSubOptDraft(d=>({...d,value:e.target.value}))} placeholder="value（識別値）" style={{width:110,padding:"4px 6px",border:"1px solid #555",borderRadius:4,fontSize:11}}/>
                                        <input value={editSubOptDraft.label} onChange={e=>setEditSubOptDraft(d=>({...d,label:e.target.value}))} placeholder="表示名（省略可）" style={{width:130,padding:"4px 6px",border:"1px solid #555",borderRadius:4,fontSize:11}}/>
                                        <input type="number" value={editSubOptDraft.price_delta} onChange={e=>setEditSubOptDraft(d=>({...d,price_delta:e.target.value}))} placeholder="差額(円)" style={{width:85,padding:"4px 6px",border:"1px solid #555",borderRadius:4,fontSize:11}}/>
                                        <button onClick={()=>handleSaveSubOptEdit(l3,l3Opts)} disabled={subOptSaving} style={{fontSize:11,padding:"4px 10px",border:"none",borderRadius:4,background:"#555",color:"white",cursor:"pointer"}}>✓</button>
                                        <button onClick={()=>setEditingSubOptId(null)} style={{fontSize:11,padding:"4px 10px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",cursor:"pointer"}}>✕</button>
                                      </div>
                                    ):(
                                      <>
                                        <div style={{flex:1,fontSize:11}}>
                                          <span>{l3.label||l3.value}</span>
                                          {l3.label&&l3.label!==l3.value&&<span style={{marginLeft:6,fontSize:10,color:"#5c6b7a"}}>[{l3.value}]</span>}
                                          <span style={{marginLeft:8,fontSize:11,color:l3.price_delta>0?"#c65a00":l3.price_delta<0?"#1e7c3f":"#888"}}>{l3.price_delta>0?"+":""}{Math.round(l3.price_delta/10000)}万円</span>
                                        </div>
                                        <label style={{padding:"2px 8px",border:"1px solid #ddd",borderRadius:4,background:"white",color:"#555",cursor:subOptImgUploading===l3.id?"not-allowed":"pointer",fontSize:10,whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4}}>
                                          {subOptImgUploading===l3.id?"⏳":"📷 画像"}
                                          <input type="file" accept="image/*" style={{display:"none"}} disabled={subOptImgUploading===l3.id} onChange={e=>{if(e.target.files[0])handleUploadSubOptImage(l3,e.target.files[0]);e.target.value="";}}/>
                                        </label>
                                        <button onClick={()=>startEditSubOpt(l3)} style={{padding:"2px 8px",border:"1px solid #ddd",borderRadius:4,background:"white",color:"#555",cursor:"pointer",fontSize:10}}>編集</button>
                                        <button onClick={()=>focusAddForm({spec_field:field,parent_value:l3.value,value:"",label:"",sort_order:String(l4Opts.length+1)})} style={{padding:"2px 8px",border:"1px solid #ddd",borderRadius:4,background:"white",color:"#555",cursor:"pointer",fontSize:10,whiteSpace:"nowrap"}}>＋色を追加</button>
                                        <button onClick={()=>handleDeleteSubOpt(l3.id)} style={{padding:"2px 8px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:10}}>削除</button>
                                      </>
                                    )}
                                  </div>
                                  {l4Opts.map((l4,l4idx)=>{const l5Opts=getChildOpts(field,l4.value);return(<React.Fragment key={l4.id}>
                                    <div {...dropRowHandlers(l4idx,(from,to)=>handleDropSubOpt(l4Opts,from,to))} style={{marginLeft:40,marginTop:4,display:"flex",alignItems:"center",gap:8,padding:"4px 10px",background:"#fcfbf8",borderRadius:6,border:"1px dashed #e0d8cc"}}>
                                      <div {...dragHandleProps(l4idx)} title="ドラッグで並び替え" style={{fontSize:13,color:"#8a7a6a",cursor:"grab",userSelect:"none",flexShrink:0}}>⠿</div>
                                      <div {...dropZoneHandlers(file=>handleUploadSubOptImage(l4,file))} style={{width:36,height:26,borderRadius:4,overflow:"hidden",flexShrink:0,background:"#eee",display:"flex",alignItems:"center",justifyContent:"center"}}>
                                        {l4.image_url?<img src={l4.image_url} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/>:<span style={{fontSize:12}}>📷</span>}
                                      </div>
                                      {editingSubOptId===l4.id?(
                                        <div style={{flex:1,display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                                          <input value={editSubOptDraft.value} onChange={e=>setEditSubOptDraft(d=>({...d,value:e.target.value}))} placeholder="value（識別値）" style={{width:100,padding:"4px 6px",border:"1px solid #8a7a6a",borderRadius:4,fontSize:11}}/>
                                          <input value={editSubOptDraft.label} onChange={e=>setEditSubOptDraft(d=>({...d,label:e.target.value}))} placeholder="表示名（省略可）" style={{width:120,padding:"4px 6px",border:"1px solid #8a7a6a",borderRadius:4,fontSize:11}}/>
                                          <input type="number" value={editSubOptDraft.price_delta} onChange={e=>setEditSubOptDraft(d=>({...d,price_delta:e.target.value}))} placeholder="差額(円)" style={{width:80,padding:"4px 6px",border:"1px solid #8a7a6a",borderRadius:4,fontSize:11}}/>
                                          <button onClick={()=>handleSaveSubOptEdit(l4,l4Opts)} disabled={subOptSaving} style={{fontSize:11,padding:"4px 10px",border:"none",borderRadius:4,background:"#8a7a6a",color:"white",cursor:"pointer"}}>✓</button>
                                          <button onClick={()=>setEditingSubOptId(null)} style={{fontSize:11,padding:"4px 10px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",cursor:"pointer"}}>✕</button>
                                        </div>
                                      ):(
                                        <>
                                          <div style={{flex:1,fontSize:11}}>
                                            <span>{l4.label||l4.value}</span>
                                            {l4.label&&l4.label!==l4.value&&<span style={{marginLeft:6,fontSize:10,color:"#8a7a6a"}}>[{l4.value}]</span>}
                                            <span style={{marginLeft:8,fontSize:11,color:l4.price_delta>0?"#c65a00":l4.price_delta<0?"#1e7c3f":"#888"}}>{l4.price_delta>0?"+":""}{Math.round(l4.price_delta/10000)}万円</span>
                                          </div>
                                          <label style={{padding:"2px 8px",border:"1px solid #e0d8cc",borderRadius:4,background:"white",color:"#8a7a6a",cursor:subOptImgUploading===l4.id?"not-allowed":"pointer",fontSize:10,whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4}}>
                                            {subOptImgUploading===l4.id?"⏳":"📷 画像"}
                                            <input type="file" accept="image/*" style={{display:"none"}} disabled={subOptImgUploading===l4.id} onChange={e=>{if(e.target.files[0])handleUploadSubOptImage(l4,e.target.files[0]);e.target.value="";}}/>
                                          </label>
                                          <button onClick={()=>startEditSubOpt(l4)} style={{padding:"2px 8px",border:"1px solid #e0d8cc",borderRadius:4,background:"white",color:"#8a7a6a",cursor:"pointer",fontSize:10}}>編集</button>
                                          <button onClick={()=>focusAddForm({spec_field:field,parent_value:l4.value,value:"",label:"",sort_order:String(l5Opts.length+1)})} style={{padding:"2px 8px",border:"1px solid #e0d8cc",borderRadius:4,background:"white",color:"#8a7a6a",cursor:"pointer",fontSize:10,whiteSpace:"nowrap"}}>＋色を追加</button>
                                          <button onClick={()=>handleDeleteSubOpt(l4.id)} style={{padding:"2px 8px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:10}}>削除</button>
                                        </>
                                      )}
                                    </div>
                                    {/* L5（例：扉カラー › グレード › 色） */}
                                    {l5Opts.map((l5,l5idx)=>(
                                      <div key={l5.id} {...dropRowHandlers(l5idx,(from,to)=>handleDropSubOpt(l5Opts,from,to))} style={{marginLeft:58,marginTop:3,display:"flex",alignItems:"center",gap:8,padding:"3px 10px",background:"#fffdf9",borderRadius:6,border:"1px dotted #e6dccd"}}>
                                        <div {...dragHandleProps(l5idx)} title="ドラッグで並び替え" style={{fontSize:12,color:"#a89a8a",cursor:"grab",userSelect:"none",flexShrink:0}}>⠿</div>
                                        <div {...dropZoneHandlers(file=>handleUploadSubOptImage(l5,file))} style={{width:30,height:22,borderRadius:4,overflow:"hidden",flexShrink:0,background:"#eee",display:"flex",alignItems:"center",justifyContent:"center"}}>
                                          {l5.image_url?<img src={l5.image_url} style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.currentTarget.style.display="none"}/>:<span style={{fontSize:11}}>📷</span>}
                                        </div>
                                        {editingSubOptId===l5.id?(
                                          <div style={{flex:1,display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                                            <input value={editSubOptDraft.value} onChange={e=>setEditSubOptDraft(d=>({...d,value:e.target.value}))} placeholder="value（識別値）" style={{width:100,padding:"4px 6px",border:"1px solid #a89a8a",borderRadius:4,fontSize:11}}/>
                                            <input value={editSubOptDraft.label} onChange={e=>setEditSubOptDraft(d=>({...d,label:e.target.value}))} placeholder="表示名（省略可）" style={{width:120,padding:"4px 6px",border:"1px solid #a89a8a",borderRadius:4,fontSize:11}}/>
                                            <input type="number" value={editSubOptDraft.price_delta} onChange={e=>setEditSubOptDraft(d=>({...d,price_delta:e.target.value}))} placeholder="差額(円)" style={{width:80,padding:"4px 6px",border:"1px solid #a89a8a",borderRadius:4,fontSize:11}}/>
                                            <button onClick={()=>handleSaveSubOptEdit(l5,l5Opts)} disabled={subOptSaving} style={{fontSize:11,padding:"4px 10px",border:"none",borderRadius:4,background:"#a89a8a",color:"white",cursor:"pointer"}}>✓</button>
                                            <button onClick={()=>setEditingSubOptId(null)} style={{fontSize:11,padding:"4px 10px",border:"1px solid #d4cfc5",borderRadius:4,background:"white",cursor:"pointer"}}>✕</button>
                                          </div>
                                        ):(
                                          <>
                                            <div style={{flex:1,fontSize:11}}>
                                              <span>{l5.label||l5.value}</span>
                                              <span style={{marginLeft:8,fontSize:11,color:l5.price_delta>0?"#c65a00":l5.price_delta<0?"#1e7c3f":"#888"}}>{l5.price_delta>0?"+":""}{Math.round(l5.price_delta/10000)}万円</span>
                                            </div>
                                            <label style={{padding:"2px 8px",border:"1px solid #e6dccd",borderRadius:4,background:"white",color:"#8a7a6a",cursor:subOptImgUploading===l5.id?"not-allowed":"pointer",fontSize:10,whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4}}>
                                              {subOptImgUploading===l5.id?"⏳":"📷 画像"}
                                              <input type="file" accept="image/*" style={{display:"none"}} disabled={subOptImgUploading===l5.id} onChange={e=>{if(e.target.files[0])handleUploadSubOptImage(l5,e.target.files[0]);e.target.value="";}}/>
                                            </label>
                                            <button onClick={()=>startEditSubOpt(l5)} style={{padding:"2px 8px",border:"1px solid #e6dccd",borderRadius:4,background:"white",color:"#8a7a6a",cursor:"pointer",fontSize:10}}>編集</button>
                                            <button onClick={()=>handleDeleteSubOpt(l5.id)} style={{padding:"2px 8px",border:"1px solid #f5c6cb",borderRadius:4,background:"#fff5f5",color:"#c0392b",cursor:"pointer",fontSize:10}}>削除</button>
                                          </>
                                        )}
                                      </div>
                                    ))}
                                  </React.Fragment>);})}
                                  </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            {/* 追加フォーム */}
            <div id="subopt-add-form" style={{background:"white",borderRadius:10,border:"2px dashed #c9b89a",padding:"20px 24px",marginTop:8}}>
              <div style={{fontSize:13,fontWeight:700,color:"#3a3028",marginBottom:6}}>＋ サブオプションを追加</div>
              <p style={{fontSize:11,color:"#8a7a6a",margin:"0 0 14px"}}>「親値」は一つ上の階層の値です（シリーズを追加する場合はメーカー名、商品名を追加する場合はシリーズ名、色を追加する場合は商品名）。入力欄をクリックすると候補が出ます。</p>
              <datalist id="subopt-parent-candidates">
                {getParentCandidates(subOptForm.spec_field).map(v=><option key={v} value={v}/>)}
              </datalist>
              <div style={{display:"grid",gridTemplateColumns:isMobile?"1fr":"repeat(3,1fr)",gap:10,marginBottom:12}}>
                {[["spec_field","① カテゴリ"],["parent_value","② 親値（メーカー名・シリーズ名・商品名のいずれか）"],["value","③ value（識別値：シリーズ名/商品名/色名・一意にする）"],["label","label（お客様向け表示名・省略可）"],["price_delta","price_delta（標準との差額・円）"],["sort_order","sort_order（表示順）"]].map(([fk,fl])=>(
                  <div key={fk}>
                    <div style={{fontSize:11,color:"#6a5a4a",marginBottom:4}}>{fl}</div>
                    {fk==="spec_field"?(
                      <select value={subOptForm.spec_field} onChange={e=>setSubOptForm(f=>({...f,spec_field:e.target.value,parent_value:""}))} style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,background:"white"}}>
                        <option value="">選択してください</option>
                        {allFieldKeys.map(k=><option key={k} value={k}>{SLABELS[k]||k}</option>)}
                      </select>
                    ):fk==="parent_value"?(
                      <input list="subopt-parent-candidates" value={subOptForm.parent_value} onChange={e=>{const pv=e.target.value;const nextSort=subOptForm.spec_field&&pv?getChildOpts(subOptForm.spec_field,pv).length+1:subOptForm.sort_order;setSubOptForm(f=>({...f,parent_value:pv,sort_order:String(nextSort)}));}} placeholder="例: タカラスタンダード" style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,boxSizing:"border-box"}}/>
                    ):(
                      <input type={fk==="price_delta"||fk==="sort_order"?"number":"text"} value={subOptForm[fk]} onChange={e=>setSubOptForm(f=>({...f,[fk]:e.target.value}))} placeholder={fk==="value"?"例: レミュー":""} style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,boxSizing:"border-box"}}/>
                    )}
                  </div>
                ))}
              </div>
              <button onClick={handleAddSubOpt} disabled={subOptSaving||!subOptForm.spec_field||!subOptForm.parent_value||!subOptForm.value} style={{padding:"9px 24px",background:subOptSaving||!subOptForm.spec_field||!subOptForm.parent_value||!subOptForm.value?"#aaa":"#5a3a8a",color:"white",border:"none",borderRadius:7,fontSize:13,cursor:subOptSaving?"not-allowed":"pointer",fontWeight:700}}>
                {subOptSaving?"追加中…":"追加する"}
              </button>
            </div>
          </div>
        );
      })()}

      {/* ── 項目の並び順・表示設定 ── */}
      {view==="fieldOrderAdmin"&&adminUnlocked&&(()=>{
        const list=mergedFieldDefs(fieldConfigs);
        async function persistFieldOrder(newList){
          for(let i=0;i<newList.length;i++){
            const f=newList[i];
            const item={field_key:f.key,label:f.label,question:f.q,sort_order:i*10,enabled:f.enabled!==false,is_custom:!!f.is_custom,...(f._configId?{id:f._configId}:{})};
            const saved=await sbUpsertFieldConfig(config.url,config.key,item);
            setFieldConfigs(prev=>{const next=prev.filter(c=>c.field_key!==f.key);return[...next,saved];});
          }
        }
        async function handleDropField(fromIdx,toIdx){
          try{await persistFieldOrder(reorderArray(list,fromIdx,toIdx));}catch(e){alert("並び替え失敗: "+e.message);}
        }
        async function handleToggleField(f){
          try{
            const item={field_key:f.key,label:f.label,question:f.q,sort_order:f.sort_order,enabled:!(f.enabled!==false),is_custom:!!f.is_custom,...(f._configId?{id:f._configId}:{})};
            const saved=await sbUpsertFieldConfig(config.url,config.key,item);
            setFieldConfigs(prev=>{const next=prev.filter(c=>c.field_key!==f.key);return[...next,saved];});
          }catch(e){alert("更新失敗: "+e.message);}
        }
        async function handleDeleteCustomField(f){
          if(!f.is_custom){alert("組み込み項目のため削除はできません。非表示には変更できます。");return;}
          if(!window.confirm(`「${f.label}」を削除しますか？\n（既に登録した選択肢データは残りますが、画面には出なくなります）`))return;
          try{await sbDeleteFieldConfig(config.url,config.key,f._configId);setFieldConfigs(prev=>prev.filter(c=>c.field_key!==f.key));}
          catch(e){alert("削除失敗: "+e.message);}
        }
        async function handleAddField(){
          const key=fieldConfigForm.field_key.trim();
          const label=fieldConfigForm.label.trim();
          if(!key||!label){alert("項目キー・表示名は必須です");return;}
          if(!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)){alert("項目キーは半角英数字・アンダースコアのみ、先頭は英字にしてください（例：genkanStorage）");return;}
          if(list.some(f=>f.key===key)||NON_WIZARD_SPEC_FIELDS.some(f=>f.key===key)){alert("そのキーは既に使われています");return;}
          setFieldConfigSaving(true);
          try{
            const nextSort=(list.reduce((m,f)=>Math.max(m,f.sort_order),0))+10;
            const item={field_key:key,label,question:fieldConfigForm.question.trim()||`${label}を選んでください`,sort_order:nextSort,enabled:true,is_custom:true};
            const saved=await sbUpsertFieldConfig(config.url,config.key,item);
            setFieldConfigs(prev=>[...prev,saved]);
            setFieldConfigForm({field_key:"",label:"",question:""});
          }catch(e){alert("追加失敗: "+e.message);}
          finally{setFieldConfigSaving(false);}
        }
        const sectionList=mergedSectionDefs(sectionConfigs);
        async function persistSectionOrder(newList){
          for(let i=0;i<newList.length;i++){
            const s=newList[i];
            const item={section_key:s.key,sort_order:i*10,enabled:s.enabled!==false,...(s._configId?{id:s._configId}:{})};
            const saved=await sbUpsertSectionConfig(config.url,config.key,item);
            setSectionConfigs(prev=>{const next=prev.filter(c=>c.section_key!==s.key);return[...next,saved];});
          }
        }
        async function handleDropSection(fromIdx,toIdx){
          try{await persistSectionOrder(reorderArray(sectionList,fromIdx,toIdx));}catch(e){alert("並び替え失敗: "+e.message);}
        }
        async function handleToggleSection(s){
          try{
            const item={section_key:s.key,sort_order:s.sort_order,enabled:!(s.enabled!==false),...(s._configId?{id:s._configId}:{})};
            const saved=await sbUpsertSectionConfig(config.url,config.key,item);
            setSectionConfigs(prev=>{const next=prev.filter(c=>c.section_key!==s.key);return[...next,saved];});
          }catch(e){alert("更新失敗: "+e.message);}
        }
        return(
          <div style={{maxWidth:760,margin:"0 auto",padding:"28px 28px"}}>
            <button onClick={()=>setView("admin")} style={{background:"none",border:"none",cursor:"pointer",color:"#8a7a6a",fontSize:13,padding:0,marginBottom:4}}>← 管理画面へ戻る</button>
            <h2 style={{margin:"0 0 10px",fontSize:19}}>📋 項目の並び順・表示設定</h2>
            <h3 style={{margin:"0 0 8px",fontSize:15}}>事例編集フォームのセクション見出しの順番</h3>
            <p style={{fontSize:12,color:"#6a5a4a",marginTop:0,marginBottom:12}}>事例編集フォームの「🔧 設備仕様」内にある大枠のセクション（キッチン・水回り／内外装仕様／外観ディテール…）の並び順・表示/非表示です。「⠿」を掴んで上下にドラッグすると、好きな位置に動かせます。</p>
            <div style={{background:"white",border:"1px solid #e8e2d8",borderRadius:10,overflow:"hidden",marginBottom:28}}>
              {sectionList.map((s,idx)=>(
                <div key={s.key} {...dropRowHandlers(idx,handleDropSection)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderBottom:idx<sectionList.length-1?"1px solid #f0ebe0":"none",background:s.enabled===false?"#f7f5f2":"white",opacity:s.enabled===false?0.65:1}}>
                  <div {...dragHandleProps(idx)} style={{fontSize:18,color:"#a89a8a",lineHeight:1,userSelect:"none",cursor:"grab"}}>⠿</div>
                  <div style={{flex:1,fontSize:13,fontWeight:600,color:"#3a3028"}}>{s.title}</div>
                  <button onClick={()=>handleToggleSection(s)} style={{padding:"5px 12px",border:`1px solid ${s.enabled===false?"#d4cfc5":"#b8d8c8"}`,borderRadius:20,background:s.enabled===false?"#f0f0f0":"#eafaf0",color:s.enabled===false?"#888":"#1e7c3f",cursor:"pointer",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>{s.enabled===false?"非表示中":"表示中"}</button>
                </div>
              ))}
            </div>
            <h3 style={{margin:"0 0 8px",fontSize:15}}>お客様向け仕様選択ウィザードの項目の順番</h3>
            <p style={{fontSize:12,color:"#6a5a4a",marginTop:0,marginBottom:18}}>お客様向け仕様選択ウィザードに出す項目の順番（打ち合わせで案内する順番）・表示/非表示・追加/削除を設定します。「⠿」を掴んで上下にドラッグすると好きな位置に動かせます。トグルで非表示、＋で新しいカテゴリを追加できます。</p>
            <div style={{background:"white",border:"1px solid #e8e2d8",borderRadius:10,overflow:"hidden",marginBottom:20}}>
              {list.map((f,idx)=>(
                <div key={f.key} {...dropRowHandlers(idx,handleDropField)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderBottom:idx<list.length-1?"1px solid #f0ebe0":"none",background:f.enabled===false?"#f7f5f2":"white",opacity:f.enabled===false?0.65:1}}>
                  <div {...dragHandleProps(idx)} style={{fontSize:18,color:"#a89a8a",lineHeight:1,userSelect:"none",cursor:"grab"}}>⠿</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:600,color:"#3a3028"}}>{f.label}{f.is_custom&&<span style={{marginLeft:6,fontSize:10,background:"#eafaf0",color:"#1e7c3f",padding:"1px 6px",borderRadius:4}}>追加項目</span>}</div>
                    <div style={{fontSize:10,color:"#a89a8a"}}>{f.key}</div>
                  </div>
                  <button onClick={()=>handleToggleField(f)} style={{padding:"5px 12px",border:`1px solid ${f.enabled===false?"#d4cfc5":"#b8d8c8"}`,borderRadius:20,background:f.enabled===false?"#f0f0f0":"#eafaf0",color:f.enabled===false?"#888":"#1e7c3f",cursor:"pointer",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>{f.enabled===false?"非表示中":"表示中"}</button>
                  <button onClick={()=>handleDeleteCustomField(f)} disabled={!f.is_custom} style={{padding:"5px 10px",border:"1px solid "+(f.is_custom?"#f5c6cb":"#e5e0d8"),borderRadius:6,background:f.is_custom?"#fff5f5":"#f7f5f2",color:f.is_custom?"#c0392b":"#ccc",cursor:f.is_custom?"pointer":"not-allowed",fontSize:11}}>削除</button>
                </div>
              ))}
            </div>
            <div style={{background:"white",borderRadius:10,border:"2px dashed #c9b89a",padding:"18px 20px"}}>
              <div style={{fontSize:13,fontWeight:700,color:"#3a3028",marginBottom:10}}>＋ 新しいカテゴリを追加</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
                <div>
                  <div style={{fontSize:11,color:"#6a5a4a",marginBottom:4}}>項目キー（半角英数字）</div>
                  <input value={fieldConfigForm.field_key} onChange={e=>setFieldConfigForm(f=>({...f,field_key:e.target.value}))} placeholder="例：genkanStorage" style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,boxSizing:"border-box"}}/>
                </div>
                <div>
                  <div style={{fontSize:11,color:"#6a5a4a",marginBottom:4}}>表示名</div>
                  <input value={fieldConfigForm.label} onChange={e=>setFieldConfigForm(f=>({...f,label:e.target.value}))} placeholder="例：玄関収納" style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,boxSizing:"border-box"}}/>
                </div>
              </div>
              <div style={{marginBottom:12}}>
                <div style={{fontSize:11,color:"#6a5a4a",marginBottom:4}}>お客様への質問文（省略可）</div>
                <input value={fieldConfigForm.question} onChange={e=>setFieldConfigForm(f=>({...f,question:e.target.value}))} placeholder="例：玄関収納を選んでください" style={{width:"100%",padding:"8px",border:"1px solid #d4cfc5",borderRadius:6,fontSize:12,boxSizing:"border-box"}}/>
              </div>
              <p style={{fontSize:11,color:"#8a7a6a",margin:"0 0 10px"}}>追加後、選択肢（メーカー名など）は「💰 仕様価格設定」のカテゴリ一覧から登録してください。</p>
              <button onClick={handleAddField} disabled={fieldConfigSaving||!fieldConfigForm.field_key.trim()||!fieldConfigForm.label.trim()} style={{padding:"9px 22px",background:fieldConfigSaving||!fieldConfigForm.field_key.trim()||!fieldConfigForm.label.trim()?"#aaa":"#2a6a6a",color:"white",border:"none",borderRadius:7,fontSize:13,cursor:"pointer",fontWeight:700}}>{fieldConfigSaving?"追加中…":"追加する"}</button>
            </div>
          </div>
        );
      })()}

      {/* ── 売土地管理 ── */}
      {view==="landAdmin"&&adminUnlocked&&<PropertyAdmin config={config} onBack={()=>setView("admin")}/>}

      {/* ── 相場・地価 ── */}
      {view==="market"&&adminUnlocked&&<MarketView onBack={()=>setView("admin")}/>}
    </div>
  );
}
