'use strict';
{
const CFG=window.GB_CONFIG||{};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>Math.round(n).toLocaleString('ko-KR');
const man=n=>Math.abs(n)>=1e4?(Math.round(n/1e3)/10).toLocaleString('ko-KR')+'만':won(n);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const BASE_CARDS=[
 {id:'hana',name:'하나 MG새마을금고',re:/하나|MG/i,main:1,card:1},
 {id:'woori',name:'우리 - 카드의정석2',re:/우리|카드의정석/,card:1},
 {id:'samsung',name:'삼성 무신사',re:/삼성/,card:1},
 {id:'hyundai',name:'현대 마일리지',re:/현대/,card:1},
 {id:'etc',name:'기타 카드',re:/국민|KB|신한|롯데|비씨|BC|NH|농협|씨티|카카오|토스|케이뱅크/i,card:1},
 {id:'cash',name:'현금',re:/현금/},
 {id:'acct',name:'계좌이체',re:/계좌|이체/}];
let CARDS=BASE_CARDS;
const SHORT={hana:'하나',woori:'우리',samsung:'삼성',hyundai:'현대',etc:'기타카드',cash:'현금',acct:'계좌'};
const BASE_OUT=['식비','유흥비','카페','배달','장보기','편의점','주거','생활','가족','교통','주유','쇼핑','건강','문화·여가','여행','구독','통신','경조사','금융','기타'];
const BASE_IN=['급여','부수입','환급·이자','기타수입'];
const BASE_NEED=new Set(['식비','장보기','주거','생활','교통','주유','건강','통신','금융']);
const LEGACY={'의료':'건강','문화':'문화·여가','고정비':'주거','음식점(약속)':'유흥비'};
const PAL=['#6f8f6a','#9bb5c4','#a9b59c','#d6a29c','#e2c08d','#b9c99a','#a7a0c9','#c9b38f','#8fb1a5','#d9b8c4','#9aa5b8','#c4c79a'];
const BASE_INFO={'가족':['👨‍👩‍👧','#d6a29c'],'식비':['🍽️','#8ba37a'],'유흥비':['🍻','#e0a35a'],'카페':['☕','#b08b6e'],'배달':['🛵','#e58a73'],'장보기':['🛒','#7fb07a'],'편의점':['🏪','#6fb3b8'],'주거':['🏠','#a3ae96'],'생활':['🧺','#e2c08d'],'교통':['🚌','#7aa0c9'],'주유':['⛽','#8b8fa8'],'쇼핑':['🛍️','#d99a9a'],'건강':['🌿','#9fcf9a'],'문화·여가':['🎧','#a99ad0'],'여행':['✈️','#62b0d9'],'구독':['📺','#c9a0c9'],'통신':['📱','#90a8c0'],'경조사':['💐','#e6a6bd'],'금융':['₩','#a9c0cc'],'기타':['📦','#bdb7a8'],'급여':['💰','#6f9a5e'],'부수입':['💵','#7fae6c'],'환급·이자':['🪙','#c9b36a'],'기타수입':['🎁','#9bbf8a']};
const BASE_AS={'주식(미장)':['🇺🇸','#62b0d9',0],'주식(국장)':['🇰🇷','#7aa0c9',0],'연금저축':['🧓','#a99ad0',0],'현금':['💵','#8ba37a',0],'예적금':['🏦','#9fcf9a',0],'전세보증금':['🏠','#e2c08d',0],'기타자산':['📦','#bdb7a8',0],'전세대출':['🏛️','#d99a9a',1],'기타부채':['💳','#e58a73',1]};
let CATS=BASE_OUT,INCATS=BASE_IN,ESSENTIAL=BASE_NEED,CINFO=BASE_INFO,ASCAT=BASE_AS,CAT_ALIAS={},AS_ALIAS={};
const defOut=()=>BASE_OUT.map(n=>({n,e:BASE_INFO[n][0],c:BASE_INFO[n][1],need:BASE_NEED.has(n)?1:0}));
const defIn=()=>BASE_IN.map(n=>({n,e:BASE_INFO[n][0],c:BASE_INFO[n][1]}));
const defAs=()=>Object.entries(BASE_AS).map(([n,v])=>({n,e:v[0],c:v[1],d:v[2]}));
const hashCol=n=>PAL[Math.abs([...n].reduce((h,ch)=>h*31+ch.charCodeAt(0),7))%PAL.length];
let taxSig='';
function syncTax(s){const sig=JSON.stringify([s.outCats,s.inCats,s.asCats,s.catAlias,s.asAlias]);if(sig===taxSig)return;taxSig=sig;
 const O=Array.isArray(s.outCats)?s.outCats:defOut(),I=Array.isArray(s.inCats)?s.inCats:defIn(),A=Array.isArray(s.asCats)?s.asCats:defAs();
 CATS=O.map(x=>x.n);INCATS=I.map(x=>x.n);ESSENTIAL=new Set(O.filter(x=>x.need).map(x=>x.n));
 CINFO={};for(const x of [...O,...I])CINFO[x.n]=[x.e||x.n[0],x.c||hashCol(x.n)];
 ASCAT={};for(const x of A)ASCAT[x.n]=[x.e||'📦',x.c||hashCol(x.n),x.d?1:0];
 CAT_ALIAS=s.catAlias||{};AS_ALIAS=s.asAlias||{}}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function canon(c){c=LEGACY[c]||c;for(let i=0;i<10&&c&&own(CAT_ALIAS,c);i++)c=CAT_ALIAS[c];return c||''}
function asCanon(c,debt){for(let i=0;i<10&&c&&own(AS_ALIAS,c);i++)c=AS_ALIAS[c];if(c&&ASCAT[c])return c;
 const k=Object.keys(ASCAT);return k.find(x=>!!ASCAT[x][2]===!!debt&&/기타/.test(x))||k.find(x=>!!ASCAT[x][2]===!!debt)||k[0]||'기타'}
const cColor=c=>(CINFO[c]||[0,PAL[Math.abs([...c].reduce((h,ch)=>h*31+ch.charCodeAt(0),7))%PAL.length]])[1];
const KW=[
 [/숙취|컨디션|여명|상쾌환|헛개|술집|호프|포차|이자카야|노래|주점|와인바|칵테일|펍|PUB/i,'유흥비'],
 [/스타벅스|커피|카페|이디야|투썸|메가MGC|메가커피|컴포즈|빽다방|폴바셋|블루보틀|할리스|파스쿠찌|공차|베이커리|파리바게뜨|뚜레쥬르/i,'카페'],
 [/GS25|씨유|^CU|세븐일레븐|이마트24|미니스톱|편의점/i,'편의점'],
 [/배달의민족|배민|쿠팡이츠|요기요|땡겨요/,'배달'],
 [/이마트|홈플러스|롯데마트|코스트코|트레이더스|마트|하나로|컬리|오아시스|정육|청과/,'장보기'],
 [/무신사|29CM|지그재그|에이블리|쿠팡|11번가|G마켓|지마켓|옥션|SSG|네이버페이|올리브영|다이소|알리|테무|유니클로|자라/i,'쇼핑'],
 [/택시|카카오T|티머니|코레일|SRT|버스|지하철|따릉이|쏘카|그린카/i,'교통'],
 [/주유|SK에너지|GS칼텍스|S-OIL|에쓰오일|현대오일|오일뱅크|충전소/i,'주유'],
 [/넷플릭스|NETFLIX|유튜브|YOUTUBE|APPLE\.COM|애플|스포티파이|멜론|디즈니|티빙|웨이브|와우|CHATGPT|OPENAI|CLAUDE|ANTHROPIC|구글|GOOGLE/i,'구독'],
 [/^SKT|^KT|LGU|유플러스|알뜰폰|통신/i,'통신'],
 [/병원|의원|약국|치과|한의원|안과|피부과/,'건강'],
 [/CGV|메가박스|롯데시네마|교보|YES24|알라딘|영풍|티켓|인터파크/i,'문화·여가'],
 [/호텔|항공|대한항공|아시아나|제주항공|진에어|티웨이|에어비앤비|야놀자|여기어때|아고다|트립/i,'여행'],
 [/관리비|월세|전기|가스|수도|아파트/,'주거'],[/보험|대출|이자/,'금융'],[/축의|조의|부조/,'경조사'],
 [/김밥|맥도날드|버거|롯데리아|치킨|피자|국밥|분식|맘스터치|서브웨이|본죽|반점|냉면|라멘|돈까스|푸드|도시락/,'식비']];

// ---------- state & storage (Supabase) ----------
let S={docs:{}},sb=null,HH=null,ready=false,mode='loading';
let view=(()=>{const t=today();return{y:t.getFullYear(),m:t.getMonth()}})();
const LK='gb-web-cache-v1';
try{const c=JSON.parse(localStorage.getItem(LK)||'null');if(c&&c.docs)S.docs=c.docs}catch(e){}
let cacheT;const saveCache=()=>{clearTimeout(cacheT);cacheT=setTimeout(()=>{try{localStorage.setItem(LK,JSON.stringify({docs:S.docs}))}catch(e){}},300)};
const all=k=>Object.entries(S.docs).filter(([id,d])=>d&&d.kind===k).map(([id,d])=>({...d,id}));
let extraSig='';
function syncCards(s){const ex=Array.isArray(s.extraCards)?s.extraCards:[];const sig=JSON.stringify(ex);if(sig===extraSig)return;extraSig=sig;
 const reEsc=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const custom=ex.filter(c=>c&&c.id&&c.name).map(c=>{const kw=String(c.kw||c.name.split(/[\s-]+/)[0]||'').trim();SHORT[c.id]=c.name;
  return c.type==='acct'?{id:c.id,name:c.name,re:/$^/,card:0,custom:1,acct:1}:{id:c.id,name:c.name,re:kw?new RegExp(reEsc(kw),'i'):/$^/,card:1,custom:1}});
 const ci=custom.filter(c=>c.card),ai=custom.filter(c=>c.acct);
 const i=BASE_CARDS.findIndex(c=>c.id==='etc');CARDS=[...BASE_CARDS.slice(0,i),...ci,...BASE_CARDS.slice(i),...ai]}
function settings(){const s=S.docs.settings||{};syncTax(s);syncCards(s);const cards={};for(const c of CARDS)cards[c.id]={name:c.name,pay:'',goal:'',active:c.card&&c.id!=='hyundai'&&c.id!=='etc',...(c.custom?{name:c.name}:{}),...(s.cards||{})[c.id]};
 if(!cards.woori.name||cards.woori.name==='우리 생활쇼핑')cards.woori.name='우리 - 카드의정석2';
 const users=(s.users&&s.users.length?s.users:['공동','남편','아내']);return{budget:+s.budget||0,def:s.def||'hana',cards,users,name:s.name||'우리 집',catBudget:s.catBudget||{},mixed:Array.isArray(s.mixed)?s.mixed:['쿠팡']}}

// who spent (a person) and whose money (공동 joint / 개인 personal) are two separate axes
const people=()=>{const u=settings().users.filter(x=>x!=='공동');return u.length?u:['남편','아내']};
const cardOwner=id=>((settings().cards[id]||{}).owner)||'';
const cardShare=id=>((settings().cards[id]||{}).share)||'';
const shareOf=x=>x.share==='personal'||x.share==='joint'?x.share:x.who==='공동'?'joint':cardShare(x.card)||'joint';
const whoOf=x=>(x.who&&x.who!=='공동'&&people().includes(x.who))?x.who:cardOwner(x.card)||'';
const shareChip=x=>shareOf(x)==='joint'?'<span class="chip joint">공동</span>':`<span class="chip pers">개인${whoOf(x)?' · '+esc(whoOf(x)):''}</span>`;

// writes are batched: many put() calls in a row become one upsert
const pendingPut=new Map(),pendingDel=new Set();let flushT=null,flushing=Promise.resolve();
function scheduleFlush(){clearTimeout(flushT);flushT=setTimeout(()=>{flushing=flushing.then(flush)},60);return new Promise(r=>setTimeout(()=>flushing.then(r),80))}
async function flush(){if(!sb||!HH)return;
 const ups=[...pendingPut].map(([id,data])=>({hh:HH.id,id,data,updated_at:new Date().toISOString()}));pendingPut.clear();
 const dels=[...pendingDel];pendingDel.clear();
 for(let i=0;i<ups.length;i+=400){const {error}=await sb.from('docs').upsert(ups.slice(i,i+400));if(error){flash('저장하지 못했어요: '+error.message);ups.slice(i).forEach(u=>pendingPut.set(u.id,u.data));return}}
 if(dels.length){const {error}=await sb.from('docs').delete().eq('hh',HH.id).in('id',dels);if(error)flash('삭제하지 못했어요: '+error.message)}}
function put(id,data){S.docs[id]=data;saveCache();pendingDel.delete(id);pendingPut.set(id,data);return scheduleFlush()}
function del(id){delete S.docs[id];saveCache();pendingPut.delete(id);pendingDel.add(id);return scheduleFlush()}

// ---------- parsing ----------
function fnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return(h>>>0).toString(36)+s.length.toString(36)}
const isSms=s=>/원/.test(s)&&/(승인|취소|일시불|할부|누적|Web발신|사용)/.test(s);
function cardOf(s){for(const c of CARDS)if(c.card&&c.re.test(s))return c.id;return null}
function fixYear(y,m,d){const t=today();let dt=new Date(y,m-1,d);if(dt-t>40*864e5)dt=new Date(y-1,m-1,d);return dt}
function parseSms(text,stamp){
 const s=text.replace(/\[Web발신\]/g,' ').replace(/\s+/g,' ').trim();
 const am=s.match(/(-?\d{1,3}(?:,\d{3})+|-?\d+)\s*원/);if(!am)return null;
 const pre=s.slice(0,am.index);let amt=+am[1].replace(/,/g,'');if(!amt)return null;
 if(/취소/.test(s))amt=-Math.abs(amt);
 const card=cardOf(pre)||cardOf(s.slice(0,30))||'etc';
 const after=s.slice(am.index+am[0].length);
 const dm=after.match(/(\d{1,2})\/(\d{1,2})\s*(\d{1,2}):(\d{2})/)||s.match(/(\d{1,2})\/(\d{1,2})\s*(\d{1,2}):(\d{2})/);
 const base=stamp?stamp.date:today();let d=base,t=stamp?stamp.time:'',m='';
 if(dm){d=fixYear(base.getFullYear(),+dm[1],+dm[2]);t=pad(dm[3])+':'+dm[4];m=s.slice(s.indexOf(dm[0])+dm[0].length)}
 if(!m.trim())m=after;
 m=m.replace(/(누적|잔액|사용가능|한도|잔여).*$/,'').replace(/일시불|\(?\d+개월\)?|할부|승인취소|승인|취소|\d{1,2}\/\d{1,2}\s*\d{1,2}:\d{2}/g,' ').replace(/[\(\)]/g,' ').replace(/\s+/g,' ').trim()||'알 수 없는 가맹점';
 return{d:ymd(d),t,amt,m:m.slice(0,40),card,src:'sms',key:fnv(s)}}
function parseLine(line,def){
 let s=line.trim();if(!s)return null;let d=today(),type='out';
 const rel=s.match(/^(오늘|어제|그제|그저께)\s*/);if(rel){d.setDate(d.getDate()-({오늘:0,어제:1,그제:2,그저께:2}[rel[1]]));s=s.slice(rel[0].length)}
 const md=s.match(/(?:^|\s)(?:(\d{4})[./-])?(\d{1,2})[./](\d{1,2})(?=\s|$)/);
 if(md){d=md[1]?new Date(+md[1],md[2]-1,+md[3]):fixYear(d.getFullYear(),+md[2],+md[3]);s=(s.slice(0,md.index)+' '+s.slice(md.index+md[0].length)).trim()}
 let share='',who='';const shm=s.match(/(?:^|\s)(공동|개인)(?=\s|$)/);if(shm){share=shm[1]==='공동'?'joint':'personal';s=(s.slice(0,shm.index)+' '+s.slice(shm.index+shm[0].length)).trim()}
 for(const pn of people()){const re=new RegExp('(?:^|\\s)'+pn.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=\\s|$)');const pm=s.match(re);if(pm){who=pn;s=(s.slice(0,pm.index)+' '+s.slice(pm.index+pm[0].length)).trim();break}}
 let split=0;const sp=s.match(/(?:^|\s)(?:엔빵\s*(\d+)|(\d+)\s*(?:빵|명)|\/\s*(\d+))(?=\s|$)/);
 if(sp){split=+(sp[1]||sp[2]||sp[3]);s=(s.slice(0,sp.index)+' '+s.slice(sp.index+sp[0].length)).trim()}
 const ms=[...s.matchAll(/(-?\d[\d,]*(?:\.\d+)?)\s*(만|천)?\s*원?(?=\s|$)/g)];if(!ms.length)return null;
 const a=ms[ms.length-1];let amt=parseFloat(a[1].replace(/,/g,''))*(a[2]==='만'?1e4:a[2]==='천'?1e3:1);if(!amt)return null;
 s=(s.slice(0,a.index)+' '+s.slice(a.index+a[0].length)).trim();
 let toks=s.split(/\s+/).filter(Boolean),card=null;
 const CW={하나:'hana',MG:'hana',mg:'hana',우리:'woori',삼성:'samsung',현대:'hyundai',현금:'cash',이체:'acct',계좌:'acct',계좌이체:'acct'};
 for(let k=0;k<2;k++){const lt=toks[toks.length-1];if(toks.length>1&&lt==='수입'){type='in';toks.pop()}else if(toks.length>1&&CW[lt]){card=CW[toks.pop()]}}
 if(!card&&toks.length>1&&CW[toks[0]])card=CW[toks.shift()];
 let m=toks.join(' ')||'기타';
 if(type==='out'&&/^(월급|급여|상여|보너스)/.test(m))type='in';
 if(type==='out'&&/환불|취소/.test(m))amt=-Math.abs(amt);
 if(!card)card=type==='in'?'acct':/무신사/.test(m)?'samsung':def;
 const o={d:ymd(d),t:'',amt:Math.round(amt),m:m.slice(0,40),card,src:'manual'};
 if(type!=='out')o.type=type;if(share)o.share=share;if(who)o.who=who;
 if(split>1&&amt>0&&type==='out'){o.back=Math.round(amt*(split-1)/split);o.n=split}return o}
const net=x=>x.amt-(+x.back||0);
const typ=x=>x.type||'out';

// ---------- categories ----------
const mkey=m=>{const n=String(m).replace(/\s+|\(주\)|주식회사|㈜/g,'').toUpperCase();return n.length>4?n.slice(0,4):n};
// stores that sell many kinds of things (e.g. 쿠팡): each entry is categorised on its own, default 생활
const MIXED_DEFAULT='생활';
function isMixed(m){const n=String(m||'').replace(/\s+/g,'').toUpperCase();if(!n)return false;
 return settings().mixed.some(w=>{const k=String(w).replace(/\s+/g,'').toUpperCase();if(!k||!n.includes(k))return false;
  return !(k==='쿠팡'&&/쿠팡이츠/.test(n))})}
function autoCat(m,type){if(type==='in')return/월급|급여|상여/.test(m)?'급여':'';if(isMixed(m))return canon(MIXED_DEFAULT);const r=S.docs['r_'+fnv(mkey(m))];if(r&&r.kind==='rule'&&canon(r.cat))return canon(r.cat);
 for(const [re,c] of KW)if(re.test(m)&&canon(c))return canon(c);return''}
const catOf=x=>{if(typ(x)==='move')return'이체';const c=canon(x.cat);if(!c||(c==='기타'&&!x.catSet))return'';return c};
const needOf=x=>x.need||(ESSENTIAL.has(catOf(x))?'필수':'선택');

// ---------- add ----------
function exists(t){if(t.key&&S.docs['t_'+t.key])return true;
 return all('tx').some(x=>!x.del&&x.d===t.d&&Math.abs(x.amt)===Math.abs(t.amt)&&x.card===t.card&&Math.sign(x.amt)===Math.sign(t.amt))}
async function addMany(items,{dedupe}){let n=0,skip=0;const st=settings();let last;
 for(const t of items){if(!t)continue;if(dedupe&&exists(t)){skip++;continue}
  const id='t_'+(t.key||('m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)));
  last=put(id,{kind:'tx',...t,who:t.who||cardOwner(t.card),share:t.share||cardShare(t.card)||'joint',cat:t.cat||autoCat(t.m,typ(t)),ts:Date.now()});n++}
 if(last)await last;render();return{n,skip}}
function splitSmsBlocks(text){
 const lines=text.split(/\r?\n/);const re=/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})\s*\|\s*/;
 if(lines.some(l=>re.test(l))){const out=[];for(const l of lines){const m=l.match(re);
   if(m)out.push({stamp:{date:new Date(+m[1],m[2]-1,+m[3]),time:pad(m[4])+':'+m[5]},text:l.slice(m[0].length)});
   else if(out.length&&l.trim())out[out.length-1].text+=' '+l}return out}
 if(/Web발신/.test(text))return text.split(/(?=\[Web발신\])/).filter(x=>x.trim()).map(t=>({text:t}));
 return null}
async function ingest(text,def,{fromFile}={}){
 const blocks=splitSmsBlocks(text);let items;
 if(blocks)items=blocks.map(b=>parseSms(b.text,b.stamp));
 else if(isSms(text)&&!/\n.*\n/.test(text.trim())&&!fromFile)items=[parseSms(text)];
 else items=text.split(/\r?\n/).filter(l=>l.trim()).map(l=>isSms(l)?parseSms(l):parseLine(l,def));
 const bad=items.filter(x=>!x).length,ok=items.filter(Boolean);
 const single=ok.length===1&&!fromFile&&!blocks;
 const r=await addMany(ok,{dedupe:!single||ok[0].src==='sms'});return{...r,bad,last:ok[ok.length-1]}}
function loadXlsx(){return new Promise((res,rej)=>{if(window.XLSX)return res(window.XLSX);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=()=>res(window.XLSX);s.onerror=()=>rej(new Error('엑셀 도구를 불러오지 못했어요'));document.head.appendChild(s)})}
async function importSheet(file,card){
 const X=await loadXlsx();const wb=X.read(await file.arrayBuffer(),{type:'array'});const items=[];
 for(const name of wb.SheetNames){const rows=X.utils.sheet_to_json(wb.Sheets[name],{header:1,raw:false,defval:''});
  const hi=rows.findIndex(r=>r.some(c=>/가맹점|이용처|사용처|이용하신|상호/.test(c))&&r.some(c=>/금액/.test(c)));if(hi<0)continue;
  const h=rows[hi].map(String);const fi=re=>h.findIndex(c=>re.test(c));
  const di=fi(/이용일|승인일|거래일|일자|일시|날짜/),mi=fi(/가맹점|이용처|사용처|이용하신|상호/);let ai=fi(/이용금액|승인금액|결제금액|사용금액/);if(ai<0)ai=fi(/금액/);const ci=fi(/취소|상태|구분/);
  for(const r of rows.slice(hi+1)){const ds=String(r[di]||''),a=String(r[ai]||'').replace(/[^\d.-]/g,'');if(!ds||!a||!+a)continue;
   const dm=ds.match(/(?:(\d{2,4})[./-])?(\d{1,2})[./-](\d{1,2})/);if(!dm)continue;
   const y=dm[1]?(+dm[1]<100?2000+ +dm[1]:+dm[1]):null;const dt=y?new Date(y,dm[2]-1,+dm[3]):fixYear(today().getFullYear(),+dm[2],+dm[3]);
   let amt=+a;if(ci>=0&&/취소/.test(r[ci]))amt=-Math.abs(amt);const tm=ds.match(/(\d{1,2}):(\d{2})/);
   items.push({d:ymd(dt),t:tm?pad(tm[1])+':'+tm[2]:'',amt:Math.round(amt),m:String(r[mi]||'기타').trim().slice(0,40),card,src:'file'})}}
 return addMany(items,{dedupe:true})}

// ---------- inbox: SMS sent by the iPhone Shortcut ----------
let inboxBusy=false,inboxAgain=false;
async function processInbox(){if(!sb||!HH||!ready)return;if(inboxBusy){inboxAgain=true;return}inboxBusy=true;
 try{do{inboxAgain=false;
  const {data,error}=await sb.from('inbox').select('n,body,created_at').eq('hh',HH.id).order('n').limit(200);
  if(error||!data||!data.length)break;
  const text=data.map(r=>{const d=new Date(r.created_at);return ymd(d)+' '+pad(d.getHours())+':'+pad(d.getMinutes())+'|'+String(r.body).replace(/\s+/g,' ')}).join('\n');
  const r=await ingest(text,settings().def,{fromFile:true});
  await sb.from('inbox').delete().eq('hh',HH.id).in('n',data.map(x=>x.n));
  if(r.n||r.bad)flash(`단축어에서 ${r.n}건 들어왔어요${r.skip?' · 이미 있는 '+r.skip+'건 건너뜀':''}${r.bad?' · 못 읽은 문자 '+r.bad+'개':''}`);
  if(data.length<200&&!inboxAgain)break}while(true)}
 catch(e){console.error(e)}finally{inboxBusy=false}}

// ---------- compute ----------
function stats(y,m){
 const k=y+'-'+pad(m+1),last=new Date(y,m+1,0).getDate();
 const tx=all('tx').filter(t=>!t.del&&t.d.startsWith(k)).sort((a,b)=>(b.d+b.t).localeCompare(a.d+a.t)||b.ts-a.ts);
 const outs=tx.filter(t=>typ(t)==='out'),fxTx=new Set();
 const due=f=>{const e=+f.every||1;if(e<=1)return true;const st0=(+f.month||1)-1;return((m-st0)%e+e)%e===0};
 const fx=all('fixed').filter(due).sort((a,b)=>a.day-b.day).map(f=>{const kw=(f.kw||f.name).replace(/\s+/g,'').toUpperCase();
  const hit=outs.filter(t=>kw&&t.amt>0&&t.m.replace(/\s+/g,'').toUpperCase().includes(kw));hit.forEach(t=>fxTx.add(t.id));
  const paid=hit.length>0||!!(f.paid||{})[k];return{...f,hit,paid,real:hit.length?hit.reduce((s,t)=>s+net(t),0):(f.amts&&f.amts[k]!=null?+f.amts[k]:f.amt),dd:Math.min(f.day,last)}});
 const fixedTotal=fx.reduce((s,f)=>s+f.real,0);
 const free=outs.filter(t=>!fxTx.has(t.id));
 const spend=free.reduce((s,t)=>s+net(t),0)+fixedTotal;
 const income=tx.filter(t=>typ(t)==='in').reduce((s,t)=>s+t.amt,0);
 const cats={};for(const t of free){const c=catOf(t)||'분류 필요';cats[c]=(cats[c]||0)+net(t)}
 for(const f of fx){const c=canon(f.cat||'주거')||'분류 필요';cats[c]=(cats[c]||0)+f.real}
 const nat={fixed:fixedTotal,var:0,need:0,opt:0};for(const t of free){if(t.nature==='fixed')nat.fixed+=net(t);else nat.var+=net(t);if(needOf(t)==='필수')nat.need+=net(t);else nat.opt+=net(t)}nat.need+=fixedTotal;
 const sh={joint:0,personal:0},pp={};const addP=(w,k,v)=>{w=w||'미정';pp[w]=pp[w]||{joint:0,personal:0};pp[w][k]+=v};
 for(const t of free){const v=net(t),k=shareOf(t);sh[k]+=v;addP(whoOf(t),k,v)}
 for(const f of fx){const k=f.share||cardShare(f.card)||'joint';sh[k]+=f.real;addP(f.who||cardOwner(f.card),k,f.real)}
 const who=pp;
 const need=outs.filter(t=>!fxTx.has(t.id)&&!catOf(t)&&t.amt>0).length;
 return{k,last,tx,outs,fx,fxTx,spend,income,cats,nat,who,sh,need,fixedTotal}}

// ---------- render helpers ----------
const badge=(c,type)=>{const col=type==='move'?'var(--blue)':c?cColor(c):type==='in'?'var(--g)':'var(--mut)';const ch=type==='move'?'⇄':c?(CINFO[c]?CINFO[c][0]:c[0]):type==='in'?'💰':'❔';return`<span class="badge" style="background:color-mix(in srgb,${col} 22%,transparent);color:${col}">${esc(ch)}</span>`};
function donut(cats,total,full){const e=Object.entries(cats).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);if(!e.length)return'<div class="empty">이번 달 지출이 아직 없어요</div>';
 const sum=e.reduce((s,x)=>s+x[1],0);let off=0;const C=2*Math.PI*40;
 const arcs=e.map(([c,v])=>{const l=v/sum*C;const s=`<circle r="40" cx="60" cy="60" fill="none" stroke="${c==='분류 필요'?'#c9ccc4':cColor(c)}" stroke-width="18" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`;off+=l;return s}).join('');
 const top=e.slice(0,6);
 return`<div class="donut"><div class="dw"><svg viewBox="0 0 120 120" aria-hidden="true">${arcs}</svg><div class="dc">지출<b class="num">${man(total)}</b></div></div><div class="leg">${top.map(([c,v])=>`<span><i class="dot" style="background:${c==='분류 필요'?'#c9ccc4':cColor(c)}"></i>${esc(c)} ${Math.round(v/sum*100)}%</span>`).join('')}</div></div>`+
  e.slice(0,full?99:5).map(([c,v])=>`<div class="cat">${badge(c==='분류 필요'?'':c)}<span style="font-weight:700">${esc(c)}</span><b class="num">${won(v)}원</b><span class="t"><i style="width:${v/e[0][1]*100}%;background:${c==='분류 필요'?'#c9ccc4':cColor(c)}"></i></span></div>`).join('')}
function txRow(x,M){const t=typ(x),c=catOf(x),st=settings();const d=pd(x.d);
 const fxd=M&&M.fxTx.has(x.id),pick=t==='out'&&!c&&!fxd&&x.amt>0,mix=t==='out'&&c&&!fxd&&isMixed(x.m);
 const sub=[pick?`<select class="pick" data-pick="${esc(x.id)}" aria-label="분류 선택"><option value="" selected disabled>분류 선택</option>${CATS.map(o=>`<option>${o}</option>`).join('')}</select>`:mix?`<select class="pick" data-pick="${esc(x.id)}" aria-label="분류 바꾸기">${CATS.map(o=>`<option${o===c?' selected':''}>${o}</option>`).join('')}</select>`:esc(M&&M.fxTx.has(x.id)?'고정비':c||'수입'),
  t!=='move'&&shareOf(x)==='joint'&&whoOf(x)?esc(whoOf(x))+' 결제':'',(d.getMonth()+1)+'/'+d.getDate()+(x.t?' '+esc(x.t):'')].filter(Boolean).join(' · ');
 const amtTxt=t==='in'?`<span class="in">+${won(x.amt)}</span>`:t==='move'?`<span style="color:var(--blue)">⇄ ${won(x.amt)}</span>`:`<span class="${x.amt<0?'in':'out'}">${x.amt<0?'+':'−'}${won(Math.abs(net(x)))}</span>`;
 return`<div class="row" role="button" tabindex="0" data-open="${esc(x.id)}">${badge(c,t)}<div><div class="m">${esc(x.m)}</div><div class="s">${t!=='move'?shareChip(x):''}${sub}${x.memo?`<span>· ${esc(x.memo)}</span>`:''}${x.back?`<span class="chip g">엔빵${x.n?' '+x.n+'명':''}</span>`:''}</div></div><div class="a num">${amtTxt}<small>${esc((SHORT[x.card]||'')+((k=>k&&k.card&&!k.custom&&x.card!=='etc')(CARDS.find(c=>c.id===x.card))?'카드':''))}${x.back?' · 결제 '+won(x.amt):''}</small></div></div>`}

// ---------- render ----------
let filt='all',editCB=false,renderT=null;
const renderSoon=()=>{clearTimeout(renderT);renderT=setTimeout(render,80)};
function render(){
 const st=settings(),t=today(),M=stats(view.y,view.m);
 const isCur=view.y===t.getFullYear()&&view.m===t.getMonth();
 $('#mlabel').textContent=view.y+'년 '+(view.m+1)+'월';
 $('#hhName').textContent=st.name;$('#eyebrow').textContent=st.name;
 const syncTxt=mode==='db'?(ready?(navigator.onLine===false?'오프라인 · 연결되면 저장':'저장됨 · 같이 보는 중'):'불러오는 중…'):'연결 중…';
 $('#sync').textContent=syncTxt;$('#sideSync').textContent=syncTxt;
 $('#remLab').textContent=(isCur?'이번 달':(view.m+1)+'월')+' 남은 예산';
 const big=$('#big');
 if(st.budget){const rem=st.budget-M.spend;big.textContent=(rem<0?'-':'')+won(Math.abs(rem))+'원';big.classList.toggle('over',rem<0);
  const p=M.spend/st.budget;$('#prog i').style.width=Math.min(p*100,100)+'%';$('#prog').classList.toggle('over',p>1);
  $('#used').textContent=won(M.spend)+'원 사용';$('#pct').textContent=Math.round(p*100)+'% · '+won(st.budget)+'원';
  const dl=isCur?M.last-t.getDate()+1:0;$('#perday').textContent=isCur&&rem>0?won(rem/dl)+'원 · '+dl+'일 남음':'—'}
 else{big.textContent=won(M.spend)+'원 씀';big.classList.remove('over');$('#prog i').style.width='0';$('#used').textContent='설정에서 월 예산을 정하면 남은 돈을 계산해요';$('#pct').textContent='';$('#perday').textContent='—'}
 $('#inc').textContent=won(M.income);$('#homeShare').innerHTML=`<span><span class="chip joint">공동</span> <b class="num">${won(M.sh.joint)}원</b></span><span><span class="chip pers">개인</span> <b class="num">${won(M.sh.personal)}원</b></span>`;$('#exp').textContent=won(M.spend);
 const sur=M.income-M.spend;$('#surplus').textContent=won(sur)+'원';$('#s_surplus').textContent=won(sur)+'원';
 $('#rate').textContent=M.income?(sur/M.income*100).toFixed(1)+'%':'—';
 $('#needH').hidden=!M.need;$('#needH').innerHTML=`<span>분류를 골라야 하는 내역 ${M.need}건</span><a href="#list" data-f="need"><button class="link" tabindex="-1">고르기</button></a>`;
 $('#homeDonut').innerHTML=donut(M.cats,M.spend);
 $('#statDonut').innerHTML=donut(M.cats,M.spend,1);
 $('#recent').innerHTML=M.tx.slice(0,5).map(x=>txRow(x,M)).join('')||'<div class="empty">아직 거래가 없어요. 위에 <b>스타벅스 5600</b>처럼 적어 보세요.</div>';
 const up=[];if(isCur){for(const f of M.fx)if(!f.paid&&f.dd>=t.getDate()&&f.dd-t.getDate()<=10)up.push({d:f.dd-t.getDate(),n:f.name,v:f.amt,k:'고정비'});
  for(const c of CARDS){const cf=st.cards[c.id];if(!c.card||!cf.active||!+cf.pay)continue;const p=Math.min(+cf.pay,M.last);if(p>=t.getDate()&&p-t.getDate()<=10)up.push({d:p-t.getDate(),n:(cf.name||c.name)+' 결제일',v:null,k:'카드'})}}
 up.sort((a,b)=>a.d-b.d);
 $('#upcoming').innerHTML=up.length?up.map(u=>`<div class="fl"><div class="r"><span class="d">${u.d?'D-'+u.d:'오늘'}</span><span><b>${esc(u.n)}</b><br><span class="note">${u.k}</span></span><span class="num">${u.v?won(u.v)+'원':''}</span></div></div>`).join(''):'<div class="note">앞으로 10일 안에 예정된 고정비나 카드 결제일이 없어요. 카드 결제일은 설정에서 넣을 수 있어요.</div>';
 const F=[['all','전체'],['joint','공동'],['personal','개인'],['out','지출'],['in','수입'],['move','이체'],['need','분류 필요 '+M.need]];
 $('#filters').innerHTML=F.map(([k,l])=>`<button data-filt="${k}" aria-pressed="${filt===k}">${l}</button>`).join('');
 const tw=$('#txs');if(!tw.contains(document.activeElement)){const qs=$('#search').value.trim().toUpperCase();
  const L=M.tx.filter(x=>(filt==='all'||((filt==='joint'||filt==='personal')?typ(x)!=='move'&&shareOf(x)===filt:(filt==='need'?typ(x)==='out'&&!catOf(x)&&!M.fxTx.has(x.id)&&x.amt>0:typ(x)===filt)))&&(!qs||(x.m+' '+(x.memo||'')).toUpperCase().includes(qs)));
  let h='',cur='';const byDay={};for(const x of L)if(typ(x)==='out')byDay[x.d]=(byDay[x.d]||0)+net(x);
  for(const x of L){if(x.d!==cur){cur=x.d;const dd=pd(x.d);h+=`<div class="day"><span>${dd.getMonth()+1}월 ${dd.getDate()}일 ${'일월화수목금토'[dd.getDay()]}요일</span><span>${byDay[x.d]?'−'+won(byDay[x.d]):''}</span></div>`}h+=txRow(x,M)}
  tw.innerHTML=h||'<div class="empty">해당하는 거래가 없어요</div>'}
 const six=[];for(let i=5;i>=0;i--){const d=new Date(view.y,view.m-i,1);const s=stats(d.getFullYear(),d.getMonth());six.push({l:(d.getMonth()+1)+'월',i:s.income,o:s.spend})}
 const mx=Math.max(1,...six.map(x=>Math.max(x.i,x.o)));
 $('#bars6').innerHTML=six.map(x=>`<div title="수입 ${won(x.i)}원 / 지출 ${won(x.o)}원"><div class="pair"><i style="height:${x.i/mx*100}%;background:var(--g)"></i><i style="height:${x.o/mx*100}%;background:var(--red)"></i></div><span>${x.l}</span></div>`).join('');
 const cb=st.catBudget;$('#catBud').innerHTML=(editCB?CATS:CATS.filter(c=>cb[c]||M.cats[c])).map(c=>{const v=M.cats[c]||0,b=+cb[c]||0;
  return`<div class="hbar${b&&v>b?' over':''}"><div class="l"><span>${esc(c)}</span>${editCB?`<input data-cb="${esc(c)}" inputmode="numeric" value="${b||''}" placeholder="예산" aria-label="${esc(c)} 예산">`:`<span class="num">${won(v)} / ${b?won(b):'—'}</span>`}</div>${editCB?'':`<div class="t"><i style="width:${b?Math.min(v/b*100,100):0}%"></i></div>`}</div>`}).join('')+(editCB?'<button class="pri" id="cbSave" style="width:100%">예산 저장</button>':'')||'<div class="note">‘예산 수정’에서 분류별 예산을 넣으면 실적과 비교해요.</div>';
 const N=M.nat,ns=Math.max(1,N.fixed+N.var),ne=Math.max(1,N.need+N.opt);
 $('#nature').innerHTML=[['고정비',N.fixed,ns],['변동비',N.var,ns],['필수 소비',N.need,ne],['선택 소비',N.opt,ne]].map(([l,v,s])=>`<div class="hbar"><div class="l"><span>${l}</span><span class="num">${won(v)}원</span></div><div class="t"><i style="width:${v/s*100}%"></i></div></div>`).join('');
 const shT=Math.max(1,M.sh.joint+M.sh.personal);
 $('#shareBox').innerHTML=[['joint','공동'],['personal','개인']].map(([k,l])=>`<div class="hbar ${k}"><div class="l"><span><span class="chip ${k==='joint'?'joint':'pers'}">${l}</span></span><span class="num">${won(M.sh[k])}원 · ${Math.round(M.sh[k]/shT*100)}%</span></div><div class="t"><i style="width:${M.sh[k]/shT*100}%"></i></div></div>`).join('');
 const W=Object.entries(M.who).sort((a,b)=>(b[1].joint+b[1].personal)-(a[1].joint+a[1].personal)),ws=Math.max(1,...W.map(x=>x[1].joint+x[1].personal));
 $('#who').innerHTML=W.length?W.map(([w,v])=>`<div class="hbar"><div class="l"><span>${esc(w)}</span><span class="num">${won(v.joint+v.personal)}원</span></div><div class="t st2"><i class="j" style="width:${v.joint/ws*100}%"></i><i class="p" style="width:${v.personal/ws*100}%"></i></div><div class="pl" style="margin:0"><span>공동 ${won(v.joint)}원</span><span>개인 ${won(v.personal)}원</span></div></div>`).join('')+'<p class="note">공동은 그 사람이 결제한 공동 지출이에요. 사람은 결제수단의 주인으로 정해지고, 거래에서 바꿀 수 있어요.</p>':'<div class="note">아직 지출이 없어요</div>';
 const used={};for(const x of M.outs)used[x.card]=(used[x.card]||0)+x.amt;
 $('#cardTiles').innerHTML=CARDS.filter(c=>c.card&&(st.cards[c.id].active||used[c.id])).concat(CARDS.filter(c=>!c.card&&used[c.id])).map(c=>{const cf=st.cards[c.id],u=used[c.id]||0,g=+cf.goal||0,p=+cf.pay||0;
  let pay=c.card?'결제일을 설정해 주세요':'카드 사용액에는 들어가지 않아요';if(c.card&&p){const lm=(y,m)=>new Date(y,m+1,0).getDate();let nd=new Date(t.getFullYear(),t.getMonth(),Math.min(p,lm(t.getFullYear(),t.getMonth())));if(nd<t)nd=new Date(t.getFullYear(),t.getMonth()+1,Math.min(p,lm(t.getFullYear(),t.getMonth()+1)));const dd=Math.round((nd-t)/864e5);pay=`다음 결제일 ${nd.getMonth()+1}/${nd.getDate()} · ${dd?'D-'+dd:'오늘'}`}
  return`<div class="cc${c.main?' main':''}"><span class="n">${esc(cf.name||c.name)}</span><span class="v num">${won(u)}원</span><span class="p">${esc(pay)}</span>${g?`<span class="prog"><i style="width:${Math.min(u/g*100,100)}%"></i></span><span class="p">실적 ${won(g)}원 중 ${Math.round(u/g*100)}%${u<g?' · '+won(g-u)+'원 더':' · 달성'}</span>`:''}</div>`}).join('');
 const first=new Date(view.y,view.m,1).getDay();let cal='일월화수목금토'.split('').map(d=>`<div class="h">${d}</div>`).join('');
 for(let i=0;i<first;i++)cal+='<div class="c o"></div>';
 for(let d=1;d<=M.last;d++){const fs=M.fx.filter(f=>f.dd===d),dt=new Date(view.y,view.m,d);cal+=`<div class="c${isCur&&d===t.getDate()?' td':''}"><b>${d}</b>${fs.map(f=>`<span class="f ${f.paid?'paid':dt<t?'late':''}">${esc(f.name)}</span>`).join('')}</div>`}
 $('#cal').innerHTML=cal;$('#fixTitle').textContent='고정비 '+won(M.fixedTotal)+'원';
 const fl=$('#fixList');if(!fl.contains(document.activeElement))fl.innerHTML=M.fx.length?M.fx.map(f=>{const dt=new Date(view.y,view.m,f.dd);
  return`<div class="r" data-id="${esc(f.id)}"><span class="d">${f.day}일</span><span><b>${esc(f.name)}</b><br><span class="note">${(f.share||cardShare(f.card)||'joint')==='joint'?'<span class="chip joint">공동</span>':'<span class="chip pers">개인</span>'} ${esc(f.who||cardOwner(f.card)||'')} · ${esc((settings().cards[f.card]||{}).name||SHORT[f.card]||'')} · ${won(f.real)}원${(+f.every||1)>1?' · '+(+f.every===12?'1년':f.every+'개월')+'마다':''} · <span class="st ${f.paid?'ok':dt<t?'no':''}">${f.paid?'냄':dt<t?'확인 필요':'예정'}</span></span></span><span><button class="link" data-act="fxpaid">${f.paid&&!f.hit.length?'취소':'냄'}</button><button class="link" data-act="fxedit">수정</button><button class="link" data-act="fxdel">삭제</button></span></div>`}).join(''):'<div class="empty">월세, 통신비, 보험처럼 매달 나가는 돈을 등록하면 달력에 표시되고 남은 예산에서 미리 빠져요.</div>';
 const ppl=st.users.filter(u=>u!=='공동');const owners=ppl.length?[...ppl,...(st.users.includes('공동')?['공동']:[])]:st.users;
 const A=all('asset').map(a=>({...a,cat:asCanon(a.cat,a.debt),owner:a.owner||(owners.includes('공동')?'공동':owners[0])}));
 const isDebt=a=>ASCAT[a.cat]?ASCAT[a.cat][2]:!!a.debt;
 const sumA=L=>{const ta=L.filter(a=>!isDebt(a)).reduce((s,a)=>s+a.amt,0),td=L.filter(isDebt).reduce((s,a)=>s+a.amt,0);return{ta,td,nw:ta-td}};
 const T=sumA(A);$('#nw').textContent=won(T.nw)+'원';$('#ta').textContent=won(T.ta);$('#td').textContent=won(T.td);
 const snaps=all('nw').sort((a,b)=>a.id.localeCompare(b.id)).slice(-6);const prev=snaps.filter(s=>s.id<'nw_'+ymd(t).slice(0,7)).pop();
 $('#nwChg').textContent=prev&&prev.v?'지난 기록 대비 '+((T.nw-prev.v)/Math.abs(prev.v)*100).toFixed(1)+'%':'';
 const nmx=Math.max(1,...snaps.map(s=>Math.abs(s.v)));
 $('#nwBars').innerHTML=snaps.length?snaps.map(s=>`<div title="${won(s.v)}원"><div class="pair"><i style="height:${Math.abs(s.v)/nmx*100}%;background:var(--g);width:min(28px,60%)"></i></div><span>${esc(s.id.slice(5,7))}.${esc(s.id.slice(8))}</span></div>`).join(''):'<div class="note" style="grid-column:1/-1;align-self:center">아직 기록이 없어요</div>';
 const asRow=a=>{const c=ASCAT[a.cat]||['📦','#bdb7a8'];return`<div class="r" data-id="${esc(a.id)}"><span class="badge" style="grid-row:auto;background:color-mix(in srgb,${c[1]} 22%,transparent)">${c[0]}</span><span><b>${esc(a.name&&a.name!==a.cat?a.name:a.cat)}</b><br><span class="note">${esc(a.cat)}${isDebt(a)?' · 부채':''}</span></span><span style="display:flex;gap:6px;align-items:center"><input data-asamt value="${a.amt}" inputmode="numeric" style="width:8.5em;text-align:end" class="num" aria-label="금액"><button class="link" data-act="asdel" aria-label="삭제">✕</button></span></div>`};
 const ow=$('#owners');if(!ow.contains(document.activeElement))ow.innerHTML=owners.map(o=>{const L=A.filter(a=>a.owner===o).sort((a,b)=>isDebt(a)-isDebt(b)||b.amt-a.amt);const S2=sumA(L);
  return`<div class="card as"><div class="ch"><h2>${esc(o)}</h2><span class="num" style="font-weight:800;font-size:20px">${won(S2.nw)}원</span></div><div class="pl" style="margin:0 0 6px"><span>자산 <b class="in num">${won(S2.ta)}</b></span><span>부채 <b class="out num">${won(S2.td)}</b></span></div>${L.map(asRow).join('')||'<div class="note" style="padding:10px 0">아직 항목이 없어요</div>'}</div>`}).join('');
 const bc={};for(const a of A)bc[a.cat]=(bc[a.cat]||0)+a.amt;const be=Object.entries(bc).sort((x,y)=>y[1]-x[1]),bm=Math.max(1,...be.map(x=>x[1]));
 $('#asCats').innerHTML=be.length?be.map(([c,v])=>{const i=ASCAT[c]||['📦','#bdb7a8'];return`<div class="cat"><span class="badge" style="background:color-mix(in srgb,${i[1]} 22%,transparent)">${i[0]}</span><span style="font-weight:700">${esc(c)}</span><b class="num${ASCAT[c]&&ASCAT[c][2]?' out':''}">${won(v)}원</b><span class="t"><i style="width:${v/bm*100}%;background:${i[1]}"></i></span></div>`}).join(''):'<div class="note">항목을 추가하면 분류별로 모아 보여 줘요.</div>';
 if(!$('#asForm').contains(document.activeElement)){$('#asCat').innerHTML=Object.keys(ASCAT).map(c=>`<option>${c}</option>`).join('');$('#asOwner').innerHTML=owners.map(o=>`<option>${esc(o)}</option>`).join('')}
 const co=sel=>payOpts(sel);
 if(document.activeElement!==$('#impCard'))$('#impCard').innerHTML=co($('#impCard').value||'woori');
 if(!$('#fixForm').contains(document.activeElement)){const v={c:$('#fxCard').value,k:$('#fxCat').value,w:$('#fxWho').value};const first=!$('#fxCat').options.length;
  $('#fxCard').innerHTML=payOpts(v.c&&!v.c.startsWith('__')?v.c:'woori');$('#fxCat').innerHTML=CATS.map(c=>`<option${c===(first?'주거':v.k)?' selected':''}>${esc(c)}</option>`).join('');
  $('#fxWho').innerHTML='<option value="">결제수단 주인</option>'+people().map(u=>`<option${u===v.w?' selected':''}>${esc(u)}</option>`).join('')}
 if(!$('#v-setup').contains(document.activeElement)){
  $('#sName').value=st.name;$('#sBudget').value=st.budget||'';$('#sUsers').value=st.users.join(', ');$('#sMixed').value=st.mixed.join(', ');$('#sDef').innerHTML=co(st.def);
  }
 renderManage()
 if(HH){$('#hhCode').textContent=HH.code;$('#cTok').textContent=HH.sms_token}
}

// ---------- routing ----------
const VIEWS={home:'이번 달 가계부',list:'거래 내역',stats:'소비 분석',cards:'카드·고정비',assets:'우리의 자산',setup:'설정·단축어',manage:'카테고리 관리'};
let curView='home';
function route(force){let h=typeof force==='string'?force:(location.hash||'#home').slice(1);if(h==='add'){openEntry();try{history.replaceState(null,'','#'+(curView||'home'))}catch(e){}h=curView||'home'}
 const v=VIEWS[h]?h:'home';curView=v;
 for(const k in VIEWS)$('#v-'+k).hidden=k!==v;$('#title').textContent=VIEWS[v];$('#mbar').hidden=v==='assets'||v==='setup'||v==='manage';
 $$('#snav a,#tnav a').forEach(a=>{if(a.getAttribute('href')==='#'+v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});scrollTo(0,0);if(v==='manage')renderManage()}
function go(v){if(v==='add'){openEntry();return}if(!VIEWS[v])return;try{history.replaceState(null,'','#'+v)}catch(e){}route(v)}
addEventListener('hashchange',()=>route());
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();if(a.dataset.f==='need')filt='need';go(a.getAttribute('href').slice(1))},true);

let mt;function flash(t){const m=$('#msg');m.textContent=t;clearTimeout(mt);mt=setTimeout(()=>m.textContent='',7000)}

// ---------- entry dialog ----------
let editId=null,eType='out';
function setType(t){eType=t;$$('#eType button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
 $('#eCatL').hidden=t==='move';$('#eOutOnly').hidden=t!=='out';$('#eSplit').hidden=t!=='out';
 const cur=$('#eCat').value;const list=t==='in'?INCATS:CATS;$('#eCat').innerHTML='<option value="">분류 선택</option>'+list.map(c=>`<option${c===cur?' selected':''}>${esc(c)}</option>`).join('')+'<option value="__addcat">＋ 카테고리 추가…</option>'}
function openEntry(id){const st=settings();editId=id||null;const x=id?S.docs[id]:null;
 $('#eT').textContent=x?'거래 수정':'새로운 거래';$('#eDel').hidden=!x;$('#eMsg').textContent='';
 const w0=x?whoOf(x):cardOwner(st.def);$('#eWho').innerHTML='<option value="">정하지 않음</option>'+people().map(u=>`<option${u===w0?' selected':''}>${esc(u)}</option>`).join('');setShare(x?shareOf(x):cardShare(st.def)||'joint');
 $('#eCard').innerHTML=payOpts(x?.card||st.def);
 $('#eCat').innerHTML='';setType(x?typ(x):'out');$('#eCat').value=x?catOf(x)==='이체'?'':catOf(x):'';
 $('#eAmt').value=x?x.amt:'';$('#eMemo').value=x?.memo||'';$('#eM').value=x?x.m:'';$('#eD').value=x?x.d:ymd(today());
 $('#eNat').value=x?.nature||'var';$('#eNeed').value=x?needOf(x):'필수';$('#eN').value=x?.n||'';$('#eBack').value=x?.back||'';$('#eSplit').open=!!x?.back;
 $('#eDlg').classList.add('on');setTimeout(()=>(x?$('#eM'):$('#eAmt')).focus(),50)}
let eShare='joint';
function setShare(v){eShare=v==='personal'?'personal':'joint';$$('#eShare button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===eShare))}
$('#eShare').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setShare(b.dataset.s)});
$('#eCard').addEventListener('change',()=>{const id=$('#eCard').value;if(id.startsWith('__')||editId)return;const o=cardOwner(id);if(o)$('#eWho').value=o;const sh=cardShare(id);if(sh)setShare(sh)});
$('#eType').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setType(b.dataset.t)});
$('#eSave').onclick=()=>{const amt=Math.round(+$('#eAmt').value.replace(/[^\d.-]/g,''));const d=$('#eD').value;const cat=$('#eCat').value;
 if(!amt||!d){$('#eMsg').textContent='금액과 날짜를 넣어 주세요';return}
 if(eType==='out'&&!cat){$('#eMsg').textContent='카테고리를 골라 주세요';$('#eCat').focus();return}
 const m=$('#eM').value.trim()||(cat||'기타');const n=+$('#eN').value.replace(/\D/g,'')||0;let back=+$('#eBack').value.replace(/\D/g,'')||0;
 const x=editId?S.docs[editId]:null;if(n>1&&(!back||(x&&x.n!==n&&back===(+x.back||0))))back=Math.round(amt*(n-1)/n);if(back>amt)back=amt;
 const data={...(x||{kind:'tx',src:'manual',t:'',ts:Date.now()}),kind:'tx',type:eType,amt,m:m.slice(0,40),d,card:$('#eCard').value,who:$('#eWho').value,share:eShare,cat:eType==='move'?'':cat,catSet:1,nature:$('#eNat').value,need:$('#eNeed').value,back:eType==='out'?back:0,memo:$('#eMemo').value.trim().slice(0,100),n:eType==='out'&&n>1?n:0};
 const id=editId||'t_m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 put(id,data);if(eType==='out'&&cat&&(!x||catOf(x)!==cat))learn(data.m,cat,id);
 $('#eDlg').classList.remove('on');const dd=pd(d);view={y:dd.getFullYear(),m:dd.getMonth()};flash(x?'고쳤어요':'기록했어요');render()};
$('#eDel').onclick=()=>{const x=S.docs[editId];if(!x)return;put(editId,{...x,del:true});$('#eDlg').classList.remove('on');flash('삭제했어요');render()};
function learn(m,cat,skip){if(isMixed(m))return 0;const k=mkey(m);put('r_'+fnv(k),{kind:'rule',k,cat});let n=0;
 for(const x of all('tx'))if(x.id!==skip&&!x.del&&typ(x)==='out'&&!x.catSet&&mkey(x.m)===k&&catOf(x)!==cat){const {id,...r}=x;put(id,{...r,cat});n++}return n}

// ---------- events ----------
$('#prev').onclick=()=>{view.m--;if(view.m<0){view.m=11;view.y--}render()};
$('#next').onclick=()=>{view.m++;if(view.m>11){view.m=0;view.y++}render()};
$('#openAdd').onclick=()=>openEntry();
$('#qf').addEventListener('submit',async e=>{e.preventDefault();const v=$('#q').value;if(!v.trim())return;
 const r=await ingest(v,settings().def);if(!r.n&&!r.skip){flash('금액을 못 찾았어요. 예: 스타벅스 5600 하나');return}
 $('#q').value='';
 if(r.n===1&&r.last){const d=pd(r.last.d);view={y:d.getFullYear(),m:d.getMonth()};const c=autoCat(r.last.m,typ(r.last));
  flash(`${r.last.m} ${won(Math.abs(r.last.amt))}원 · ${SHORT[r.last.card]}${r.last.back?' · 내 몫 '+won(net(r.last))+'원':''} · ${typ(r.last)==='in'?'수입':c||'분류를 골라 주세요'}`)}
 else flash(`${r.n}건 추가${r.skip?' · 이미 있는 '+r.skip+'건 건너뜀':''}${r.bad?' · 못 읽은 '+r.bad+'건':''}`);render()});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#qf').requestSubmit()}});
$('#search').addEventListener('input',()=>render());
async function addCard(sel,type){const isA=type==='acct';const name=(prompt(isA?'추가할 계좌 이름을 적어 주세요 (예: 국민 월급통장)':'추가할 카드 이름을 적어 주세요 (예: 신한 딥드림)')||'').trim().slice(0,30);
 if(!name){if(sel)sel.value=sel.dataset.prev||settings().def;return null}
 const kw=isA?'':(prompt('결제 문자에서 이 카드를 알아볼 단어 (예: 신한). 비우면 이름의 첫 단어를 써요',name.split(/[\s-]+/)[0])||'').trim().slice(0,20);
 const cur=S.docs.settings||{kind:'settings'};const id='c_'+Date.now().toString(36);
 const extra=[...(Array.isArray(cur.extraCards)?cur.extraCards:[]),isA?{id,name,type:'acct'}:{id,name,kw}];
 put('settings',{...cur,kind:'settings',extraCards:extra,cards:{...(cur.cards||{}),[id]:{name,pay:'',goal:'',active:!isA}}});settings();document.activeElement?.blur();
 if(sel){const keep=sel.id;render();const s2=$('#'+keep);if(keep==='eCard'){openEntryCardRefresh(id)}else if(s2)s2.value=id}
 else render();flash(`${name} ${isA?'계좌':'카드'}를 추가했어요`);return id}
function openEntryCardRefresh(id){$('#eCard').innerHTML=payOpts(id)}
function payOpts(sel){const st=settings();return CARDS.filter(c=>c.id===sel||!(st.cards[c.id]||{}).hide).map(c=>`<option value="${c.id}"${c.id===sel?' selected':''}>${esc(st.cards[c.id].name||c.name)}</option>`).join('')+'<option value="__add">＋ 카드 추가…</option><option value="__addacct">＋ 계좌 추가…</option>'}
document.addEventListener('focusin',e=>{if(e.target.tagName==='SELECT')e.target.dataset.prev=e.target.value});
document.addEventListener('change',e=>{const el=e.target;
 if(el.tagName==='SELECT'&&(el.value==='__add'||el.value==='__addacct')){addCard(el,el.value==='__addacct'?'acct':'card');return}
 if(el.id==='eCat'&&el.value==='__addcat'){const n=addCat(eType==='in'?'in':'out');setType(eType);$('#eCat').value=n||'';return}
 if(el.closest&&el.closest('#v-manage')){manageChange(el);return}
 if(el.dataset.pick){const x=S.docs[el.dataset.pick];if(!x||!el.value)return;put(el.dataset.pick,{...x,cat:el.value,catSet:1});const mixd=isMixed(x.m);const n=learn(x.m,el.value,el.dataset.pick);el.blur();flash(mixd?`${x.m} → ${el.value} · 이 건만 바꿨어요`:`${x.m} → ${el.value}${n?' · 같은 가게 '+n+'건도 바꿨어요':''}. 다음부터 자동으로 들어가요`);render()}
 if(el.hasAttribute('data-asamt')){const id=el.closest('.r').dataset.id,a=S.docs[id];const v=+el.value.replace(/\D/g,'');if(a&&v>=0){put(id,{...a,amt:v});el.blur();render()}}});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-pick]'))return;
 const cp=e.target.closest('[data-copy]');if(cp){const t=$('#'+cp.dataset.copy).textContent;navigator.clipboard.writeText(t).then(()=>{cp.textContent='복사됨';setTimeout(()=>cp.textContent='복사',1500)},()=>{cp.textContent='길게 눌러 복사'});return}
 const cl=e.target.closest('[data-close]');if(cl){cl.closest('.dlg').classList.remove('on');return}
 if(e.target.classList.contains('dlg')){e.target.classList.remove('on');return}
 const op=e.target.closest('[data-open]');if(op){openEntry(op.dataset.open);return}
 const f=e.target.closest('[data-filt]');if(f){filt=f.dataset.filt;render();return}
 const nf=e.target.closest('[data-f="need"]');if(nf){filt='need'}
 const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='new')openEntry();
 if(a==='cardadd')addCard(null,'card');if(a==='acctadd')addCard(null,'acct');
 if(a==='catadd')addCat(b.dataset.k);
 if(a==='catdel')delCat(b.dataset.k,b.dataset.n);
 if(a==='carddel'){const id=b.dataset.cardId;const cur=S.docs.settings||{};const nm=(cur.extraCards||[]).find(c=>c.id===id)?.name||'';
  if(!confirm(`${nm}을(를) 결제수단에서 뺄까요? 이미 적힌 내역은 그대로 남아요.`))return;
  put('settings',{...cur,kind:'settings',extraCards:(cur.extraCards||[]).filter(c=>c.id!==id),def:cur.def===id?'hana':cur.def});render()}
 if(a==='fxdel'){const id=b.closest('.r').dataset.id;const f=S.docs[id];if(f&&!confirm(`${f.name} 고정비를 지울까요?`))return;del(id);render()}
 if(a==='fxedit')editFixed(b.closest('.r').dataset.id);
 if(a==='fxpaid'){const id=b.closest('.r').dataset.id,fx=S.docs[id];if(!fx)return;const k=view.y+'-'+pad(view.m+1),p={...(fx.paid||{})};if(p[k])delete p[k];else p[k]=true;put(id,{...fx,paid:p});render()}
 if(a==='asdel'){del(b.closest('.r').dataset.id);render()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-open]')){e.preventDefault();openEntry(e.target.dataset.open)}if(e.key==='Escape')$$('.dlg.on').forEach(d=>d.classList.remove('on'))});
$('#editCB').onclick=()=>{editCB=!editCB;$('#editCB').textContent=editCB?'취소':'예산 수정';render()};
$('#catBud').addEventListener('click',e=>{if(e.target.id!=='cbSave')return;const cb={};$$('[data-cb]').forEach(i=>{const v=+i.value.replace(/\D/g,'');if(v)cb[i.dataset.cb]=v});saveSettings({catBudget:cb});editCB=false;$('#editCB').textContent='예산 수정';render()});
function saveSettings(p){if(!ready){flash('아직 불러오는 중이에요. 잠시 후 다시 눌러 주세요');return}const cur=S.docs.settings||{kind:'settings'};put('settings',{...cur,kind:'settings',...p});render()}
$('#sSave').onclick=()=>{
 const users=$('#sUsers').value.split(',').map(s=>s.trim()).filter(Boolean).slice(0,6);document.activeElement?.blur();
 saveSettings({mixed:$('#sMixed').value.split(',').map(s=>s.trim()).filter(Boolean).slice(0,20),name:$('#sName').value.trim()||'우리 집',budget:+$('#sBudget').value.replace(/\D/g,'')||0,users,def:$('#sDef').value});flash('설정을 저장했어요');go('home')};
$('#backup').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S.docs));$('#backup').textContent='복사했어요'}catch(e){$('#backup').textContent='복사할 수 없는 환경이에요'}};
$('#restoreBtn').onclick=()=>{$('#resMsg').textContent='';$('#resDlg').classList.add('on')};
$('#resGo').onclick=async()=>{const m=$('#resMsg');let o;try{o=JSON.parse($('#resText').value.trim())}catch(e){m.textContent='백업 글자를 알아보지 못했어요. 처음부터 끝까지 그대로 붙여 넣어 주세요';return}
 if(!o||typeof o!=='object'||Array.isArray(o)){m.textContent='백업 형식이 아니에요';return}
 if(o.docs&&typeof o.docs==='object')o=o.docs;
 let n=0,last;for(const [id,d] of Object.entries(o)){if(!d||typeof d!=='object'||!d.kind||typeof id!=='string'||id.length>80)continue;
  if(id==='settings'&&S.docs.settings){const cur=S.docs.settings;const ex=[...(cur.extraCards||[])];for(const c of (d.extraCards||[]))if(c&&c.id&&!ex.some(x=>x.id===c.id))ex.push(c);
   const cards={...(cur.cards||{})};for(const [k,v] of Object.entries(d.cards||{}))cards[k]={...(cards[k]||{}),...v};
   const merged={...d,...cur,kind:'settings',extraCards:ex,cards};last=put(id,merged);n++;continue}
  last=put(id,d);n++}
 m.textContent='옮기는 중…';await last;m.textContent=`${n}개 기록을 가져왔어요`;$('#resText').value='';render()};
let fxEditId=null;
function fillFixedSelects(f){const st=settings();$('#fxCard').innerHTML=payOpts(f?f.card:'woori');$('#fxCat').innerHTML=CATS.map(c=>`<option${c===(f?canon(f.cat):'주거')?' selected':''}>${esc(c)}</option>`).join('');
 $('#fxWho').innerHTML='<option value="">결제수단 주인</option>'+people().map(u=>`<option${f&&f.who===u?' selected':''}>${esc(u)}</option>`).join('');
 $('#fxShare').value=f&&f.share?f.share:'';$('#fxEvery').value=String(f?(+f.every||1):1);$('#fxMonth').value=String(f&&f.month?f.month:today().getMonth()+1);$('#fxMonthL').hidden=$('#fxEvery').value==='1'}
function editFixed(id){const f=S.docs[id];if(!f)return;fxEditId=id;fillFixedSelects(f);
 $('#fxName').value=f.name||'';$('#fxAmt').value=f.amt||'';$('#fxDay').value=f.day||'';$('#fxKw').value=f.kw||'';
 $('#fxSubmit').textContent='고정비 수정 저장';$('#fxCancel').hidden=false;$('#fixForm').scrollIntoView({behavior:'smooth',block:'center'});$('#fxAmt').focus()}
function resetFixedForm(){fxEditId=null;$('#fixForm').reset();$('#fxSubmit').textContent='고정비 추가';$('#fxCancel').hidden=true;fillFixedSelects(null)}
$('#fxEvery').addEventListener('change',()=>{$('#fxMonthL').hidden=$('#fxEvery').value==='1'});
$('#fxCancel').onclick=()=>{resetFixedForm();document.activeElement?.blur();render()};
$('#fixForm').addEventListener('submit',e=>{e.preventDefault();const amt=+$('#fxAmt').value.replace(/\D/g,''),day=+$('#fxDay').value.replace(/\D/g,'');
 if(!amt||day<1||day>31){flash('금액과 날짜(1~31)를 넣어 주세요');return}
 const card=$('#fxCard').value;if(card.startsWith('__'))return;const every=+$('#fxEvery').value||1;
 const data={kind:'fixed',name:$('#fxName').value.trim(),amt,day,card,cat:$('#fxCat').value,kw:$('#fxKw').value.trim(),who:$('#fxWho').value,share:$('#fxShare').value,every,month:every>1?+$('#fxMonth').value||1:0};
 const id=fxEditId||'f_'+Date.now().toString(36);const old=fxEditId?S.docs[fxEditId]:null;put(id,{...(old||{}),...data});
 flash(old?`${data.name} 고정비를 고쳤어요`:`${data.name} 고정비를 추가했어요`);resetFixedForm();document.activeElement?.blur();render()});
$('#asForm').addEventListener('submit',e=>{e.preventDefault();const amt=+$('#asAmt').value.replace(/\D/g,'');if(!amt)return;const cat=$('#asCat').value;
 put('a_'+Date.now().toString(36),{kind:'asset',cat,owner:$('#asOwner').value,name:$('#asName').value.trim()||cat,amt,debt:!!(ASCAT[cat]&&ASCAT[cat][2])});$('#asAmt').value='';$('#asName').value='';document.activeElement?.blur();render()});
$('#snap').onclick=()=>{const A=all('asset');const v=A.reduce((s,a)=>s+((ASCAT[a.cat]?ASCAT[a.cat][2]:a.debt)?-a.amt:a.amt),0);put('nw_'+ymd(today()).slice(0,7),{kind:'nw',v});flash('이번 달 순자산을 기록했어요');render()};
$('#impBtn').onclick=()=>{$('#impMsg').textContent='';$('#impDlg').classList.add('on')};
$('#file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;const m=$('#impMsg');m.textContent='읽는 중…';
 try{const r=/\.(xlsx|xls|csv)$/i.test(f.name)?await importSheet(f,$('#impCard').value):await ingest(await f.text(),settings().def,{fromFile:true});
  m.textContent=`${r.n}건 새로 추가${r.skip?' · 이미 있는 '+r.skip+'건 건너뜀':''}${r.bad?' · 못 읽은 줄 '+r.bad+'개':''}`+(!r.n&&!r.skip?' · 형식을 알아보지 못했어요':'')}
 catch(err){m.textContent='가져오지 못했어요: '+err.message}e.target.value='';render()});

// ---------- category management page ----------
function taxLists(){const cur=S.docs.settings||{};const cl=a=>JSON.parse(JSON.stringify(a));
 return{cur,out:cl(Array.isArray(cur.outCats)?cur.outCats:defOut()),inc:cl(Array.isArray(cur.inCats)?cur.inCats:defIn()),as:cl(Array.isArray(cur.asCats)?cur.asCats:defAs()),
  catAlias:{...(cur.catAlias||{})},asAlias:{...(cur.asAlias||{})}}}
function saveTax(p){if(!ready){flash('아직 불러오는 중이에요. 잠시 후 다시 해 주세요');return false}const cur=S.docs.settings||{kind:'settings'};put('settings',{...cur,kind:'settings',...p});settings();document.activeElement?.blur();render();return true}
const listKey={out:'outCats',in:'inCats',as:'asCats'};
function pickList(L,k){return k==='out'?L.out:k==='in'?L.inc:L.as}
function usage(k,n){if(k==='as')return all('asset').filter(a=>asCanon(a.cat,a.debt)===n).length;
 return all('tx').filter(x=>!x.del&&catOf(x)===n).length+all('fixed').filter(f=>canon(f.cat||'주거')===n).length}
function addCat(k){const L=taxLists(),list=pickList(L,k);
 const n=(prompt(k==='as'?'추가할 자산 분류 이름 (예: 코인, 자동차)':k==='in'?'추가할 수입 카테고리 이름':'추가할 지출 카테고리 이름 (예: 가족, 반려동물)')||'').trim().slice(0,20);
 if(!n)return null;if(list.some(x=>x.n===n)){flash(`${n}은(는) 이미 있어요`);return n}
 const item={n,e:k==='as'?'📦':'🏷️',c:hashCol(n)};if(k==='as')item.d=confirm(`${n}은(는) 부채(빚)인가요?\n확인 = 부채, 취소 = 자산`)?1:0;
 list.push(item);const al=k==='as'?L.asAlias:L.catAlias;delete al[n];
 saveTax({[listKey[k]]:list,[k==='as'?'asAlias':'catAlias']:al});flash(`${n}을(를) 추가했어요. 카테고리 관리에서 아이콘을 바꿀 수 있어요`);return n}
function delCat(k,n){const L=taxLists(),list=pickList(L,k);if(list.length<=1){flash('하나는 남겨 두어야 해요');return}
 const u=usage(k,n);
 if(!confirm(`${n}을(를) 지울까요?`+(u?`\n이 분류의 기록 ${u}건은 ${k==='as'?'기타 항목':'분류 필요'}으로 바뀌어요. 기록 자체는 지워지지 않아요.`:'')))return;
 const al=k==='as'?L.asAlias:L.catAlias;al[n]='';
 const p={[listKey[k]]:list.filter(x=>x.n!==n),[k==='as'?'asAlias':'catAlias']:al};
 if(k==='out'){const cb={...(L.cur.catBudget||{})};delete cb[n];p.catBudget=cb}
 saveTax(p);flash(`${n}을(를) 지웠어요`)}
function renameCat(k,old,nn,el){const L=taxLists(),list=pickList(L,k),it=list.find(x=>x.n===old);if(!it)return;
 nn=nn.trim().slice(0,20);if(!nn||nn===old){el.value=old;return}
 const al=k==='as'?L.asAlias:L.catAlias;const p={};
 if(list.some(x=>x.n===nn)){if(!confirm(`${nn}은(는) 이미 있어요. ${old}을(를) ${nn}에 합칠까요?`)){el.value=old;return}p[listKey[k]]=list.filter(x=>x.n!==old)}
 else{it.n=nn;p[listKey[k]]=list}
 for(const a in al)if(al[a]===old)al[a]=nn;al[old]=nn;delete al[nn];p[k==='as'?'asAlias':'catAlias']=al;
 if(k==='out'){const cb={...(L.cur.catBudget||{})};if(cb[old]!=null){cb[nn]=(+cb[nn]||0)+(+cb[old]||0);delete cb[old]}p.catBudget=cb}
 saveTax(p);flash(`${old} → ${nn}으로 바꿨어요. 예전 기록도 같이 바뀌어요`)}
function manageChange(el){const row=el.closest('.mrow');if(!row)return;const k=row.dataset.k,n=row.dataset.n,f=el.dataset.f;if(!f)return;
 if(k==='pay'){const cur=S.docs.settings||{kind:'settings'};const cards={...(cur.cards||{})};const st=settings();const c={...(st.cards[n]||{}),...(cards[n]||{})};
  let extra=Array.isArray(cur.extraCards)?cur.extraCards.map(x=>({...x})):[];const ex=extra.find(x=>x.id===n);
  if(f==='name'){const v=el.value.trim().slice(0,30);if(!v){el.value=c.name||'';return}c.name=v;if(ex){ex.name=v;SHORT[n]=v}}
  else if(f==='pay'){const v=el.value.replace(/\D/g,'');c.pay=v&&+v>=1&&+v<=31?v:''}
  else if(f==='goal')c.goal=el.value.replace(/\D/g,'');
  else if(f==='kw'){if(ex)ex.kw=el.value.trim().slice(0,20)}
  else if(f==='active')c.active=el.checked;
  else if(f==='show')c.hide=!el.checked;
  else if(f==='owner')c.owner=el.value;
  else if(f==='share')c.share=el.value==='personal'?'personal':'joint';
  cards[n]=c;const p={cards};if(ex)p.extraCards=extra;if(f==='show'&&!el.checked&&cur.def===n)p.def='hana';saveTax(p);return}
 const L=taxLists(),list=pickList(L,k),it=list.find(x=>x.n===n);if(!it)return;
 if(f==='n'){renameCat(k,n,el.value,el);return}
 if(f==='e'){it.e=[...el.value.trim()].slice(0,2).join('')||it.e}
 if(f==='need')it.need=el.checked?1:0;
 if(f==='d')it.d=el.checked?1:0;
 saveTax({[listKey[k]]:list})}
function renderManage(){const box=$('#v-manage');if(!box||box.hidden||box.contains(document.activeElement))return;const st=settings();
 const catRow=(k,x)=>`<div class="mrow" data-k="${k}" data-n="${esc(x.n)}"><input class="emo" data-f="e" value="${esc(x.e||'')}" aria-label="아이콘"><input class="nm" data-f="n" value="${esc(x.n)}" aria-label="이름">${k==='out'?`<label class="chk"><input type="checkbox" data-f="need"${x.need?' checked':''}>필수</label>`:''}${k==='as'?`<label class="chk"><input type="checkbox" data-f="d"${x.d?' checked':''}>부채</label>`:''}<span class="note">${usage(k,x.n)}건</span><button class="link" data-act="catdel" data-k="${k}" data-n="${esc(x.n)}">삭제</button></div>`;
 const L=taxLists();
 $('#mgOut').innerHTML=L.out.map(x=>catRow('out',x)).join('');
 $('#mgIn').innerHTML=L.inc.map(x=>catRow('in',x)).join('');
 $('#mgAs').innerHTML=L.as.map(x=>catRow('as',x)).join('');
 const kind=c=>c.card?'카드':c.acct||c.id==='acct'?'계좌':'현금';
 $('#mgPay').innerHTML=CARDS.map(c=>{const cf=st.cards[c.id]||{};const ex=(S.docs.settings?.extraCards||[]).find(x=>x.id===c.id);
  return`<div class="mrow pay" data-k="pay" data-n="${esc(c.id)}"><span class="chip${c.card?' g':''}">${kind(c)}</span><input class="nm" data-f="name" value="${esc(cf.name||c.name)}" aria-label="이름">`+
  (c.card?`<label class="sm">결제일<input data-f="pay" inputmode="numeric" value="${esc(cf.pay||'')}" placeholder="14"></label><label class="sm">실적 목표<input data-f="goal" inputmode="numeric" value="${esc(cf.goal||'')}" placeholder="300000"></label>`:'')+
  (ex&&c.card?`<label class="sm">문자 속 단어<input data-f="kw" value="${esc(ex.kw||'')}" placeholder="예: 신한"></label>`:'')+
  (c.card?`<label class="chk"><input type="checkbox" data-f="active"${cf.active?' checked':''}>카드 탭</label>`:'')+
  `<label class="sm">주인<select data-f="owner"><option value="">정하지 않음</option>${people().map(u=>`<option${u===cf.owner?' selected':''}>${esc(u)}</option>`).join('')}</select></label><label class="sm">기본<select data-f="share"><option value="joint"${cf.share!=='personal'?' selected':''}>공동</option><option value="personal"${cf.share==='personal'?' selected':''}>개인</option></select></label>`+
  `<label class="chk"><input type="checkbox" data-f="show"${cf.hide?'':' checked'}>입력 목록</label>`+
  (c.custom?`<button class="link" data-act="carddel" data-card-id="${esc(c.id)}">삭제</button>`:'')+`</div>`}).join('')}

// household sharing & account
$('#joinForm').addEventListener('submit',async e=>{e.preventDefault();const c=$('#joinCode').value.trim();if(!c)return;
 if(!confirm('배우자의 가계부로 들어갈까요? 지금 이 계정의 가계부가 비어 있지 않으면 그 기록은 보이지 않게 돼요.'))return;
 const {data,error}=await sb.rpc('join_household',{p_code:c});if(error){flash(/code not found/.test(error.message)?'코드를 찾지 못했어요. 다시 확인해 주세요':'들어가지 못했어요: '+error.message);return}
 $('#joinCode').value='';await startData(data);flash('같은 가계부로 들어왔어요');go('home')});
$('#logout').onclick=async()=>{await sb.auth.signOut();try{localStorage.removeItem(LK)}catch(e){}location.reload()};
$('#rotate').onclick=async()=>{if(!confirm('새 토큰을 받으면 지금 단축어는 멈춰요. 단축어의 token 값도 바꿔야 해요. 계속할까요?'))return;
 const {data,error}=await sb.rpc('rotate_sms_token');if(error){flash('바꾸지 못했어요');return}HH.sms_token=data;render();flash('새 토큰을 받았어요. 단축어의 token 값을 바꿔 주세요')};

// ---------- boot ----------
let channel=null;
function migrateMixed(){const st=S.docs.settings||{};if(st.mixedV>=1)return;let n=0;
 for(const x of all('tx'))if(!x.del&&typ(x)==='out'&&!x.catSet&&isMixed(x.m)&&x.cat!==MIXED_DEFAULT){const {id,...r}=x;put(id,{...r,cat:canon(MIXED_DEFAULT)});n++}
 put('settings',{...st,kind:'settings',mixedV:1});if(n)flash(`쿠팡 내역 ${n}건을 생활로 바꿨어요. 건마다 따로 바꿀 수 있어요`)}
async function loadAll(){const out={};let from=0;const N=1000;
 for(;;){const {data,error}=await sb.from('docs').select('id,data').eq('hh',HH.id).order('id').range(from,from+N-1);if(error)throw error;
  for(const r of data)out[r.id]=r.data;if(data.length<N)break;from+=N}
 return out}
async function startData(h){HH=h;ready=false;mode='db';render();
 if(channel){await sb.removeChannel(channel);channel=null}
 channel=sb.channel('hh-'+h.id)
  .on('postgres_changes',{event:'*',schema:'public',table:'docs',filter:'hh=eq.'+h.id},p=>{
   if(p.eventType==='DELETE'){const id=p.old&&p.old.id;if(id&&!pendingPut.has(id)){delete S.docs[id]}}
   else if(p.new&&!pendingPut.has(p.new.id))S.docs[p.new.id]=p.new.data;saveCache();renderSoon()})
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'inbox',filter:'hh=eq.'+h.id},()=>processInbox())
  .subscribe();
 try{const docs=await loadAll();for(const [id,d] of pendingPut)docs[id]=d;S.docs=docs;saveCache();ready=true;migrateMixed()}
 catch(e){flash('불러오지 못했어요. 보이는 내용은 이 기기에 저장된 것이에요');console.error(e)}
 render();processInbox()}
async function boot(user){
 $('#auth').hidden=true;$('#app').hidden=false;$('#tnav').hidden=false;
 $('#acct').textContent=user.email+' 으로 로그인됨';route();render();
 const {data,error}=await sb.rpc('my_household');if(error){flash('가계부를 열지 못했어요: '+error.message);return}
 await startData(data)}
function showLogin(){$('#auth').hidden=false;$('#app').hidden=true;$('#tnav').hidden=true}

$('#cUrl').textContent=(CFG.url||'').replace(/\/$/,'')+'/rest/v1/rpc/add_sms';$('#cKey').textContent=CFG.anonKey||'';
if(!CFG.url||!CFG.anonKey||!window.supabase){showLogin();$('#cfgMissing').hidden=false;$('#loginForm').hidden=true}
else{
 sb=window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 let booted=false;
 sb.auth.onAuthStateChange((ev,session)=>{if(session&&!booted){booted=true;setTimeout(()=>boot(session.user),0)}else if(!session&&ev==='SIGNED_OUT'){booted=false;showLogin()}});
 sb.auth.getSession().then(({data})=>{if(!data.session)showLogin()});
 const authMsg=e=>{const m=String(e&&e.message||e);return/Invalid login/i.test(m)?'이메일이나 비밀번호가 맞지 않아요':/already registered/i.test(m)?'이미 가입된 이메일이에요. 로그인을 눌러 주세요':/Email not confirmed/i.test(m)?'메일함에서 가입 확인 링크를 먼저 눌러 주세요':/Password/i.test(m)?'비밀번호는 6자 이상이어야 해요':m};
 $('#loginForm').addEventListener('submit',async e=>{e.preventDefault();$('#lErr').textContent='';$('#lMsg').textContent='';
  const {error}=await sb.auth.signInWithPassword({email:$('#lEmail').value.trim(),password:$('#lPw').value});if(error)$('#lErr').textContent=authMsg(error)});
 $('#lUp').onclick=async()=>{$('#lErr').textContent='';$('#lMsg').textContent='';const email=$('#lEmail').value.trim(),password=$('#lPw').value;
  if(!email||password.length<6){$('#lErr').textContent='이메일과 6자 이상 비밀번호를 넣어 주세요';return}
  const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
  if(error){$('#lErr').textContent=authMsg(error);return}
  if(!data.session)$('#lMsg').textContent='가입 확인 메일을 보냈어요. 메일의 링크를 누른 뒤 여기서 로그인해 주세요'};
 addEventListener('online',()=>{render();flushing=flushing.then(flush)});addEventListener('offline',render);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&HH){processInbox();loadAll().then(d=>{for(const [id,v] of pendingPut)d[id]=v;S.docs=d;saveCache();ready=true;render()}).catch(()=>{})}});
}
}
