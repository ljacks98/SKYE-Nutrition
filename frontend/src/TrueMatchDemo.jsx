// The whole demo: state, matching logic and click handlers (renderVals), ported from the TrueMatch prototype.
// The sample data ships with the site. What people change is saved to the database and shared through sync.js.
// Who can open the screens is decided by the real sign-in and admin approval in Gate.jsx. Texts and emails are not sent.
import React from "react";
import { createSync, changesBetween, SHARED } from "./sync.js";
import { DAYS, FULL, ACC, LK, LP, LS, DATA, ZIPS, MAX_MILES, TODAY_D, PANTRY_KINDS, HAVE_ITEMS, HAVE_HINTS, LBS_CATS, LBS_HIST, seedVisitors, FOOD_G, chooseFor, siteCode, sitePin0, patPhone, SURVEY, BASE_SRC_N, PITT_ZIPS, daysFrom, LIST_SAMPLE, KIND_OPTS, SURVEY_SEED, miles, h, KIND, ALL_LIMITS, recipesFor, IDWG_LIMIT, LAB_RED, LAB_GREEN, LAB_RED_T, LAB_GREEN_T, IDWG, idwgCard, ORDER, money, uniq } from "./data.js";
import { statusOf, badge, fmtDate, computeHealth, hStatus, qrSvg } from "./marks.js";
import Sidebar from "./screens/Sidebar.jsx";
import Printout from "./screens/Printout.jsx";
import Clinic from "./screens/Clinic.jsx";
import FoodPartner from "./screens/FoodPartner.jsx";
import PatientCard from "./screens/PatientCard.jsx";
import ResourceHealth from "./screens/ResourceHealth.jsx";
import OrgResults from "./screens/OrgResults.jsx";

function initial(props){
  DATA.sources.length=BASE_SRC_N;
  return {contacts:{},ceVia:'text',patVia:null,patEmailIn:'',phoneEdit:null,phoneIn:'',phoneErr:'',phoneResent:null,patAuth:{},patStep:'phone',patPhoneIn:'',patCodeIn:'',faceAsk:false,joined:{},pins:{},joinCode:'',joinPin:'',joinErr:'',rf:null,sf:null,sugThanks:false,addedMsg:'',suggestions:[{id:'G1',name:'Hope Street Community Pantry',city:'Greenville, Pitt County',link:'',hours:'Wednesday evenings',by:'Dana R. · social worker, Greenville clinic',sample:true}],tab:props.startTab||'clinic',selId:'',partnerId:'',fpView:'list',fpCode:'',fpDone:null,cardId:'',cardTab:'card',attFilter:null,hFilter:null,survey:{},surveyOpen:false,surveyDraft:{},recipeId:'',recipeQuery:'',printOpen:false,
    fpSection:'home',visitors:seedVisitors(),ciQuery:'',ciForm:false,ciEdit:'',edName:'',edPhone:'',edSize:'',edExtra:[],nvExtra:[],nvName:'',nvPhone:'',nvSize:'',ciErr:'',reportOpen:false,
    lbsDraft:{},lbsSent:{S3:{produce:210},S4:{meat:80,produce:150,bread:65,dry:120},S7:{produce:95,dairy:40}},
    weekStatus:{},weekDraft:{},weekSent:{S3:{items:['Fresh produce'],when:'Sent this morning'},S4:{items:['Chicken, turkey or fish','Eggs','No-salt-added canned goods'],when:'Sent this morning'},S7:{items:['Fresh produce','Eggs'],when:'Sent this morning'}},cost:'15000',
    role:'cm',verif:{},extraRecs:[],feedback:{},foodEdits:{},addChoose:'',addSkip:'',limitMenu:false,limitTyped:'',guideOpen:props.guideOpen??true,sawCard:false,sawClinicAfter:false,costEdited:false,patients:JSON.parse(JSON.stringify(DATA.patients))};
}
// Suggested links open for admins, so only web addresses are kept.
const webLink=t=>{const l=(t||'').trim();return !l?'':/^https?:\/\//i.test(l)?l:/^[a-z][a-z0-9+.-]*:/i.test(l)?'':'https://'+l;};

export default class TrueMatchDemo extends React.Component {
  rankFor(p,H,S){
    const PITT_Z=['27834','27858','28590','28530','28513','27828','27811','27879'],inPitt=PITT_Z.includes(p.zip),local=s=>(s.county==='Pitt')===inPitt?0:1,monthly=s=>s.county==='Pitt'&&/(1st|2nd|3rd|4th)/.test(s.openText||'')&&!/weekly/.test(s.openText||'')?1:0;
    const needsBen=s=>s.kind==='renal'?1:0,band=s=>H[s.id].score>=0.5?0:1,have=s=>(((S.weekSent||{})[s.id]||{}).items||[]).length;
    return this.evaluate(p,H,S).filter(s=>s.pass).sort((a,b)=>(needsBen(a)-needsBen(b))||(local(a)-local(b))||(monthly(a)-monthly(b))||(band(a)-band(b))||(have(b)-have(a))||(b.prefMatch-a.prefMatch)||((a.dist||0)-(b.dist||0))||(a.nextIdx-b.nextIdx)||(H[b.id].score-H[a.id].score)||(a.order-b.order));
  }
  rematchIn(S,pid,reason,by){
    const p=S.patients.find(x=>x.id===pid);if(!p||!p.sourceId||!(p.status==='Sent'||p.status==="Couldn't fill"))return null;
    const from=DATA.sources.find(x=>x.id===p.sourceId);
    const failedP={...p,failed:p.failed.includes(p.sourceId)?p.failed:p.failed.concat(p.sourceId)};
    const rec={src:p.sourceId,patient:p.id,daysAgo:p.sentAgo||0,outcome:'failed'};
    const extra=S.extraRecs.concat(rec);
    const H=computeHealth(S.patients.map(x=>x.id===pid?{...failedP,status:'Offered',sourceId:null}:x),S.verif,extra);
    const next=this.rankFor(failedP,H,S)[0];
    const np=next?{...failedP,status:'Sent',sentAgo:0,sourceId:next.id,code:'R-'+(parseInt(p.code.slice(2),10)+12),tradeoff:'',rematched:{from:from.name,reason,by,to:next.name}}
      :{...failedP,status:"Couldn't fill",rematched:null,noMatchReason:reason,noMatchFrom:from.name};
    return {patients:S.patients.map(x=>x.id===pid?np:x),extraRecs:extra};
  }
  seedRematch(S0){let S=S0;
    S0.patients.filter(p=>p.status==="Couldn't fill").forEach(p=>{const r=this.rematchIn(S,p.id,"Couldn't fill",'partner');
      if(r){S={...S,...r};S.patients=S.patients.map(x=>x.id===p.id&&x.status==='Sent'?{...x,sentAgo:1}:x);}});
    return S;}
  autoRematch(pid,reason,by){this.setState(S=>this.rematchIn(S,pid,reason,by));}
  fresh=()=>({...this.seedRematch(initial(this.props)),addedSources:[],...this.props.start});
  state={...this.fresh(),saveText:'Loading…',saveProblem:false};
  sharedPart=s=>Object.fromEntries(SHARED.map(k=>[k,s[k]]));
  componentDidMount(){
    this.shared=this.sharedPart(this.state);
    this.sync=createSync({seed:this.shared,
      onRecords:next=>{this.shared=next;this.setState(next);},
      onStatus:(saveText,saveProblem)=>{if(this.state.saveText!==saveText)this.setState({saveText,saveProblem});}});
    this.sync.start();
  }
  componentDidUpdate(_,prev){ // send whatever this person just changed; what arrived from the database is already in this.shared
    const changes=changesBetween(this.shared,this.state);
    this.shared=this.sharedPart(this.state);
    this.sync.push(changes);
    if(prev.joined!==this.state.joined)this.props.onJoined?.(this.state.joined);
  }
  componentWillUnmount(){this.sync.stop();}
  resetAll=async()=>{
    if(!window.confirm('Reset the demo for everyone? This clears everything people have saved in these screens. Accounts are not affected.'))return;
    if(await this.sync.reset())this.setState(this.fresh());
  };
  costRef=React.createRef();
  update(id,fn){this.setState(s=>({patients:s.patients.map(p=>p.id===id?fn(p):p)}));}
  foodsOf(p){
    const e=this.state.foodEdits[p.id]||{};
    const base=k=>k==='choose'?chooseFor(p.limits,parseInt(p.id.slice(2),10)):uniq([].concat(...p.limits.map(l=>((DATA.foods[l]||{})[k]||[]))));
    const list=k=>{const rm=(e[k+'Rm']||[]);return base(k).filter(t=>!rm.includes(t)).concat((e[k+'Add']||[]).filter(t=>!rm.includes(t)));};
    return {choose:list('choose').map(t=>({t})),skip:list('skip').map(t=>({t}))};
  }
  editFood(pid,k,t,add){
    this.setState(s=>{const e={...(s.foodEdits[pid]||{})},A=(e[k+'Add']||[]).slice(),R=(e[k+'Rm']||[]).slice();
      if(add){const i=R.indexOf(t);if(i>=0)R.splice(i,1);else if(!A.includes(t))A.push(t);}
      else{const i=A.indexOf(t);if(i>=0)A.splice(i,1);else if(!R.includes(t))R.push(t);}
      e[k+'Add']=A;e[k+'Rm']=R;return {foodEdits:{...s.foodEdits,[pid]:e}};});
  }
  evaluate(p,H,S){
    const ST=S||this.state;
    const treat=new Set(p.days);
    return DATA.sources.map((s,order)=>{
      const nonTreat=s.open.filter(d=>!treat.has(d));
      const reasons=[];
      if(p.failed.includes(s.id))reasons.push("Couldn't fill last time");
      if(!s.open.length)reasons.push('No upcoming dates listed');else if(!nonTreat.length)reasons.push('Open only on treatment days');
      const dist=s.mode==='pickup'&&s.zip?miles(p.zip,s.zip):null;
      if(dist!=null&&dist>MAX_MILES)reasons.push(`Too far: about ${dist} miles`);
      if(s.deliverZips&&!s.deliverZips.includes(p.zip))reasons.push(`Doesn't deliver to ${p.zip}`);
      p.limits.filter(l=>[LK,LP,LS].includes(l)&&!s.tags.includes(l)).forEach(m=>reasons.push('No '+m.replace(' ','-')+' items'));
      if(p.pref==='delivery'&&s.mode==='pickup')reasons.push('Pickup only. Patient needs delivery');
      if(s.kind==='renal'&&!p.benefit)reasons.push('Needs a meal benefit. Patient has none');
      if(H&&H[s.id].status==='Needs recheck')reasons.push('Paused for a recheck');
      const ws=(ST.weekStatus||{})[s.id];
      if(ws==='low')reasons.push('Set to Low this week');
      if(ws==='closed')reasons.push('Closed this week');
      return {...s,order,pass:!reasons.length,reasons,nextIdx:Math.min(...nonTreat.map(d=>DAYS.indexOf(d)),99),prefMatch:s.mode===p.pref,dist};
    });
  }
  renderVals(){
    const st=this.state,P=st.patients,stale=this.props.staleDays??3;
    const src=id=>DATA.sources.find(s=>s.id===id);
    const dayAgo=n=>DAYS[((0-n)%7+7)%7];
    const nextDay=(p,s)=>{const d=s.open.filter(x=>!p.days.includes(x)).map(x=>DAYS.indexOf(x)).sort((a,b)=>a-b)[0];return d==null?(s.open.length?FULL[s.open[0]]:'—'):FULL[DAYS[d]];};
    const when=(p,s)=>`${nextDay(p,s)}, ${s.hours} · ${s.mode==='pickup'?'Pickup':'Delivery'}`;
    const sentText=p=>p.sentAgo==null?'':p.sentAgo===0?'Sent Mon (today)':`Sent ${dayAgo(p.sentAgo)}, ${p.sentAgo} day${p.sentAgo>1?'s':''} ago`;
    const isStale=p=>p.status==='Sent'&&p.sentAgo>stale;
    const T=DATA.targets;
    const dist=(v,t)=>v<t.lo?t.lo-v:v>t.hi?v-t.hi:0;
    const drifting=p=>{const a=p.labs[0],b=p.labs[2];return !!b&&T.some((t,i)=>dist(b[i],t)>0&&dist(b[i],t)>dist(a[i],t));};
    const goSel=id=>()=>this.setState(s=>({altPick:null,matchTab:null,whyAll:false,limitMenu:false,limitTyped:'',selId:id,sawClinicAfter:s.sawClinicAfter||(id==='P-101'&&P[0].status==='Picked up')}));

    const att=[];
    const TONE={red:['#FDE8E8','#C0392B'],yellow:['#FFF3CC','#8A6100'],orange:['#FFE8D6','#C2510C'],teal:['#E2F4F7','#017A8F']};
    const addAtt=(list,text,icon,tone)=>{if(!list.length)return;const more=list.length-1;const c=TONE[tone||'teal'];const on=st.attFilter===text;att.push({key:text,ids:list.map(p=>p.id),first:list[0].full+(more?` and ${more} more`:''),text,icon,chipBg:c[0],chipColor:c[1],cardBorder:on?'2px solid #2BC4DC':'2px solid transparent',cardShadow:on?'0 0 0 4px rgba(43,196,220,0.35),0 12px 32px rgba(1,26,60,0.22)':'0 12px 32px rgba(1,26,60,0.22)',pressed:on?'true':'false',pick:()=>{goSel(list[0].id)();this.setState({attFilter:text,query:''});}});};
    addAtt(P.filter(isStale),'No partner response in '+stale+' days','!','red');
    addAtt(P.filter(p=>p.status==='Sent'&&p.rematched),'Rematched automatically','↻');
    addAtt(P.filter(p=>p.status==="Couldn't fill"),'No new match found','!','red');
    addAtt(P.filter(drifting),'Labs drifting','↗','yellow');
    addAtt(P.filter(p=>{const w=IDWG[p.id];return w&&w[1]!=null&&w[1]>IDWG_LIMIT;}),'Weight gain over limit','⚖','orange');
    const attention=att;
    const af=att.find(a=>a.key===st.attFilter)||null;

    const actionFor=s=>s==='Offered'?'Match':s==="Couldn't fill"?'Rematch':'Check';
    const q=(st.query||'').trim().toLowerCase();
    const rows=P.filter(p=>(!af||af.ids.includes(p.id))&&(!q||p.full.toLowerCase().includes(q))).map(p=>({first:p.full,badge:badge(statusOf(p)),action:actionFor(p.status),pick:goSel(p.id),hasFb:!!st.feedback[p.id],bg:p.id===st.selId?'#EAF6F8':'#fff',edge:p.id===st.selId?ACC:'transparent'}));

    const selP=P.find(p=>p.id===st.selId),base=selP||P[0];
    const fmt=v=>v==null?'—':v.toFixed(1);
    const addTypedLimit=()=>{const t=(this.state.limitTyped||'').trim().toLowerCase();if(!t)return;
      this.update(base.id,p=>p.limits.includes(t)?p:({...p,limits:p.limits.concat(t),addedLimits:(p.addedLimits||[]).concat(t)}));
      this.setState({limitTyped:'',limitMenu:false});};
    const sel={zipText:base.zip+' · '+ZIPS[base.zip].town,first:base.full,badge:badge(statusOf(base)),hasFb:!!st.feedback[base.id],fbText:st.feedback[base.id]||'',limitsText:base.limits.join(', '),
      limitChips:base.limits.map(l=>{const added=(base.addedLimits||[]).includes(l);return {t:l,added,rm:()=>this.update(base.id,p=>({...p,limits:p.limits.filter(x=>x!==l),addedLimits:(p.addedLimits||[]).filter(x=>x!==l)}))};}),
      limitOptions:ALL_LIMITS.filter(l=>!base.limits.includes(l)).map(l=>({t:l,add:()=>{this.update(base.id,p=>({...p,limits:p.limits.concat(l),addedLimits:(p.addedLimits||[]).concat(l)}));this.setState({limitMenu:false});}})),
      limitMenu:st.limitMenu,canAddLimit:true,limitTyped:st.limitTyped,
      onLimitTyped:e=>this.setState({limitTyped:e.target.value}),
      addTyped:()=>addTypedLimit(),limitKey:e=>{if(e.key==='Enter')addTypedLimit();},
      limitAdded:base.limits.filter(l=>(base.addedLimits||[]).includes(l)).map(l=>({t:l,rm:()=>{this.update(base.id,p=>({...p,limits:p.limits.filter(x=>x!==l),addedLimits:(p.addedLimits||[]).filter(x=>x!==l)}));this.setState({limitMenu:false});}})),
      toggleLimitMenu:()=>this.setState(s=>({limitMenu:!s.limitMenu})),prefText:base.pref==='pickup'?'Pickup':'Delivery',prefOpts:[['pickup','Pickup'],['delivery','Delivery']].map(([k,l])=>{const on=base.pref===k;return {label:l,pressed:on?'true':'false',bg:on?'#017A8F':'#fff',color:on?'#fff':'#3B4A5E',border:on?'#017A8F':'#CFD8E0',pick:()=>this.update(base.id,p=>({...p,pref:k}))};}),
      benefitOn:base.benefit?'true':'false',benefitText:base.benefit?'Yes':'No',
      benefitTrack:base.benefit?ACC:'#fff',benefitKnobX:base.benefit?'22px':'2px',benefitKnob:base.benefit?'#fff':'#011A3C',
      toggleBenefit:()=>this.update(base.id,p=>({...p,benefit:!p.benefit})),
      shareOn:base.share?'true':'false',shareText:base.share?'Yes':'No',
      shareTrack:base.share?ACC:'#fff',shareKnobX:base.share?'22px':'2px',shareKnob:base.share?'#fff':'#011A3C',
      toggleShare:()=>this.update(base.id,p=>({...p,share:!p.share})),
      dayChips:DAYS.map(d=>{const on=base.days.includes(d);return {d,on:on?'true':'false',title:(on?'Remove ':'Add ')+FULL[d]+' as a treatment day',bg:on?'#011A3C':'#fff',color:on?'#fff':'#5F6E82',border:on?'#011A3C':'#DDE3E8',
        toggle:()=>this.update(base.id,p=>{const has=p.days.includes(d);if(has&&p.days.length<=1)return p;return {...p,days:has?p.days.filter(x=>x!==d):DAYS.filter(x=>x===d||p.days.includes(x))};})};}),
      labs:T.map((t,i)=>{const b=base.labs[0][i],a=base.labs[2]?base.labs[2][i]:null,bIn=dist(b,t)===0,aIn=a!=null&&dist(a,t)===0;
        return {name:t.name,unit:t.unit,before:fmt(b),after:a==null?'not yet':fmt(a),bWord:bIn?'in range':'out of range',bColor:bIn?LAB_GREEN:LAB_RED,bFill:bIn?LAB_GREEN:LAB_RED,
          aWord:a==null?'not drawn yet':aIn?'in range':'out of range',aColor:a==null?'#5F6E82':aIn?LAB_GREEN:LAB_RED,aRing:a==null?'#C9D3DB':aIn?LAB_GREEN:LAB_RED,aFill:a==null?'transparent':aIn?LAB_GREEN:LAB_RED,aBg:a==null?'transparent':aIn?LAB_GREEN_T:LAB_RED_T,bBg:bIn?LAB_GREEN_T:LAB_RED_T};}).concat([idwgCard(base.id)])};
    const H=computeHealth(P,st.verif,st.extraRecs);
    const ev=this.evaluate(base,H);
    const needsBen=s=>s.kind==='renal'?1:0;
    const band=s=>H[s.id].score>=0.5?0:1;
    const haveOf=s=>((st.weekSent[s.id]||{}).items||[]);
    const haveScore=s=>haveOf(s).length;
    const ranked=this.rankFor(base,H,st);
    const canSend=base.status==='Offered'||base.status==="Couldn't fill";
    const doSend=(s,trade,alt)=>{if(base.status==="Couldn't fill"&&base.sourceId)this.setState(s2=>({extraRecs:s2.extraRecs.concat({src:base.sourceId,patient:base.id,daysAgo:base.sentAgo,outcome:'failed'})}));this.update(base.id,p=>{if(!(p.status==='Offered'||p.status==="Couldn't fill"))return p;
        const code=p.status==="Couldn't fill"?'R-'+(parseInt(p.code.slice(2),10)+12):p.code;
        return {...p,status:'Sent',sentAgo:0,sourceId:s.id,code,tradeoff:trade||'',altNote:alt||'',rematched:null};});};
    const HARD=[/Couldn't fill last time/,/Paused for a recheck/,/Set to Low/,/Closed this week/,/Doesn't deliver/,/Needs a meal benefit/];
    const tip=(r,s)=>/treatment days/.test(r)?(s.mode==='delivery'?'Ask if someone at home can receive it, or if it can come after dialysis.':'Ask if someone can pick up for them.')
      :/^No /.test(r)?'Use their Choose/Skip list to pick safe items.'
      :/Pickup only/.test(r)?'Ask if a family member or neighbor can pick up for them.'
      :/Too far/.test(r)?'Check whether they have a ride.':'';
    const closest=ev.filter(s=>!s.pass&&!s.reasons.some(r=>HARD.some(h=>h.test(r))))
      .sort((a,b)=>(a.reasons.length-b.reasons.length)||(needsBen(a)-needsBen(b))||(b.prefMatch-a.prefMatch)||((a.dist||0)-(b.dist||0))||(a.order-b.order)).slice(0,3)
      .map(s=>({name:s.name,openText:s.openText||s.open.join(', '),modeText:s.mode==='pickup'?'Pickup':'Delivery',
        addr:s.addr+' · '+s.hours+(s.dist!=null?' · about '+s.dist+' mi':''),elig:s.elig||'',hasElig:!!s.elig,
        misses:s.reasons.map(r=>({r,t:tip(r,s),hasT:!!tip(r,s)})),send:()=>doSend(s,s.reasons.join(' · '))}));
    const top3=ranked.slice(0,3).map((s,i)=>({rank:i+1,name:s.name,openText:s.openText||s.open.join(', '),modeText:s.mode==='pickup'?'Pickup':'Delivery',
      tag:KIND[s.kind],addr:s.addr+' · '+s.hours+(s.dist!=null?' · about '+s.dist+' mi':''),elig:s.elig||'',hasElig:!!s.elig,
      hasHave:haveOf(s).length>0,haveText:'Has this week: '+haveOf(s).join(', ').toLowerCase(),
      isTop:i===0,bw:i===0?'2px':'1px',bc:i===0?ACC:'#E3E9EE',shadow:i===0?'0 1px 2px rgba(1,26,60,0.05),0 14px 30px -12px rgba(1,152,176,0.45),inset 0 1px 0 rgba(255,255,255,0.95)':'0 1px 2px rgba(1,26,60,0.05),0 8px 18px -8px rgba(1,26,60,0.16),inset 0 1px 0 rgba(255,255,255,0.95)',rankBg:i===0?ACC:'#EAEFF3',rankColor:i===0?'#fff':'#011A3C',
      send:()=>doSend(s,''),altOpen:st.altPick===i+1,altClosed:st.altPick!==i+1,pickAlt:()=>this.setState({altPick:i+1}),cancelAlt:()=>this.setState({altPick:null}),
      reasons:["Patient's choice",'Better day or time','Easier to get to','Other'].map(rz=>({r:rz,go:()=>{doSend(s,'',`Chose match #${i+1}: ${rz.toLowerCase()}`);this.setState({altPick:null});}})),
      sendNoReason:()=>{doSend(s,'',`Chose match #${i+1}`);this.setState({altPick:null});}}));
    const curS=base.sourceId?src(base.sourceId):null;
    const matchNote=base.status==="Couldn't fill"?`${base.noMatchFrom||curS.name}: ${(base.noMatchReason||"couldn't fill").toLowerCase()}. No other partner was free to rematch automatically.`:`Offer the #1 match to ${base.first}.`;
    const ref=curS?{code:base.code,sentText:sentText(base),stale:isStale(base),
      headline:base.status==='Picked up'?`Picked up · confirmed by ${curS.name}`:`Sent to ${curS.name}`,
      detail:base.status==='Picked up'?when(base,curS):`${when(base,curS)}. Waiting for the partner to confirm.`,
      hasTrade:!!base.tradeoff,tradeText:base.tradeoff||'',hasAlt:!!base.altNote&&base.status==='Sent',altText:base.altNote||'',
      hasRematch:base.status==='Sent'&&!!base.rematched,
      rematchText:base.rematched?`Rematched automatically. ${base.rematched.by==='patient'?`${base.first} reported “${base.rematched.reason}” at ${base.rematched.from}.`:`${base.rematched.from} couldn't fill the referral.`} The next best match, ${base.rematched.to}, was sent a new code.`:''}:{};
    if(curS){ref.canPrint=base.status==='Sent';ref.print=()=>this.setState({printOpen:true});
      const ct=(st.contacts||{})[base.id]||{via:'text',val:patPhone(base)},ed=st.phoneEdit===base.id,isSent=base.status==='Sent',em=ct.via==='email',re=st.phoneResent===base.id;
      const ceVia=st.ceVia||'text',ceEm=ceVia==='email';
      const pick=v=>this.setState({ceVia:v,phoneIn:v===ct.via?ct.val:'',phoneErr:''});
      Object.assign(ref,{showPhone:isSent&&!ed,editingPhone:isSent&&ed,phone:ct.val,
        phoneVerb:em?(re?'New link emailed to':'Link emailed to'):(re?'New text sent to':'Text sent to'),
        phoneIn:st.phoneIn||'',hasPhoneErr:!!st.phoneErr,phoneErr:st.phoneErr||'',
        ceLabel:ceEm?'Email (patient or family member)':"Patient's mobile number",ceType:ceEm?'email':'tel',ceHolder:ceEm?'name@email.com':'(252) 555-0100',
        viaOpts:[['text','Text'],['email','Email']].map(([k,l])=>{const on=ceVia===k;return {label:l,pressed:on?'true':'false',bg:on?'#017A8F':'#fff',color:on?'#fff':'#3B4A5E',border:on?'#017A8F':'#CFD8E0',pick:()=>pick(k)};}),
        editPhone:()=>this.setState({phoneEdit:base.id,ceVia:ct.via,phoneIn:ct.val,phoneErr:''}),onPhoneIn:e=>this.setState({phoneIn:e.target.value}),
        cancelPhone:()=>this.setState({phoneEdit:null,phoneErr:''}),
        savePhone:()=>{const raw=(this.state.phoneIn||'').trim();let val;
          if(ceEm){if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)){this.setState({phoneErr:'Enter an email address, like name@email.com.'});return;}val=raw;}
          else{const d=raw.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');if(d.length!==10){this.setState({phoneErr:'Enter a 10-digit mobile number.'});return;}val=`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;}
          this.setState(s2=>({contacts:{...(s2.contacts||{}),[base.id]:{via:ceVia,val}},phoneEdit:null,phoneResent:base.id,phoneErr:'',patVia:null}));}});}
    const prHas=!!curS&&base.status==='Sent'&&st.tab==='clinic';
    const pr=prHas?{has:true,first:base.full,code:base.code,qrPrint:qrSvg(base.code),
      where:curS.mode==='delivery'?`${curS.name} brings it to your home`:`${curS.name}, ${curS.addr}`,day:`${nextDay(base,curS)}, ${curS.hours}`,
      line:curS.mode==='delivery'?'Show this code at delivery.':'Show this code at pickup.',
      ...this.foodsOf(base)}:{has:false,choose:[],skip:[]};
    pr.shared=!!base.share;pr.split=!base.share;
    pr.place=prHas?curS.name:'';pr.addr=prHas?(curS.mode==='delivery'?'Delivered to your home':curS.addr):'';
    pr.dayText=prHas?nextDay(base,curS):'';pr.hours=prHas?curS.hours:'';pr.printed='Mon, Oct 12';
    {const notes=prHas?(curS.elig||'').split(' · ').filter(x=>x&&!/not confirmed|meal benefit|homebound/i.test(x)):[];
     const fixed=notes.map(x=>/appointment/i.test(x)?'Call first to make an appointment.':/ID required/i.test(x)?'Bring a Pitt County ID.':/schedule needs checking/i.test(x)?'Call to check the date.':/meal benefit/i.test(x)?'You need a Medicaid or Medicare meal benefit.':x+'.');
     pr.hasBefore=fixed.length>0;pr.beforeText=fixed.join(' ');}
    {const G=[['Fruit & vegetables',/apple|berr|cabbage|green bean|cucumber|grape|pepper|produce|carrot|lettuce|onion|veg/i],['Protein',/chicken|fish|turkey|egg|meat/i],['Grains & bread',/rice|bread|pasta|cereal|tortilla/i]];
     const ch=(pr.choose||[]).map(c=>c.t||c);const GK={'Fruit & vegetables':'fv','Protein':'pr','Grains & bread':'gr'};const out=G.map(([g,re])=>({g,items:ch.filter(t=>FOOD_G[t]?FOOD_G[t]===GK[g]:re.test(t)).map(t=>({t}))}));
     const used=new Set(out.flatMap(o=>o.items.map(i=>i.t)));const other=ch.filter(t=>!used.has(t)).map(t=>({t}));
     pr.groups=out.concat([{g:'Snacks & other',items:other}]).filter(o=>o.items.length);}

    pr.page1Label=base.share?'One page · Show at pickup':'Page 1 · Show at pickup';
    pr.listGap=base.share?'24px':'0';pr.brk=base.share?'auto':'page';pr.brkOld=base.share?'auto':'always';
    pr.open=prHas&&!!st.printOpen;pr.close=()=>this.setState({printOpen:false});
    const fz=this.foodsOf(base),bid=base.id;
    const addTo=k=>{const key=k==='choose'?'addChoose':'addSkip',t=(this.state[key]||'').trim().toLowerCase();if(!t)return;this.editFood(bid,k,t,true);this.setState({[key]:''});};
    const ed=this.state.foodEdits[bid]||{};
    const pick={choose:fz.choose.map(x=>({t:x.t,rm:()=>this.editFood(bid,'choose',x.t,false)})),skip:fz.skip.map(x=>({t:x.t,rm:()=>this.editFood(bid,'skip',x.t,false)})),
      addChoose:st.addChoose,addSkip:st.addSkip,
      onChoose:e=>this.setState({addChoose:e.target.value}),onSkip:e=>this.setState({addSkip:e.target.value}),
      plusChoose:()=>addTo('choose'),plusSkip:()=>addTo('skip'),
      keyChoose:e=>{if(e.key==='Enter')addTo('choose');},keySkip:e=>{if(e.key==='Enter')addTo('skip');},
      edited:['chooseAdd','chooseRm','skipAdd','skipRm'].some(k=>(ed[k]||[]).length),
      reset:()=>this.setState(s=>{const x={...s.foodEdits};delete x[bid];return {foodEdits:x};})};
    const failList=ev.filter(s=>!s.pass).map(s=>({name:s.name,reasonText:s.reasons.join(' · ')}));
    const mtab=k=>{const on=st.matchTab===k;return {on,open:on?'true':'false',bg:on?'#017A8F':'#fff',color:on?'#fff':'#017A8F',border:on?'#017A8F':'#CFE6EB',toggle:()=>this.setState({matchTab:on?null:k,whyAll:false})};};

    const defPartner=P[0].sourceId||'S4';
    const fpId=st.partnerId||defPartner,fpS=src(fpId);
    const mine=P.filter(p=>p.sourceId===fpId&&p.status!=='Offered');
    const foods=p=>this.foodsOf(p);
    const curP=mine.find(p=>p.code===st.fpCode&&p.status==='Sent');
    const finish=(kind)=>{if(!curP)return;const to='Picked up';
      if(kind==='fail'){this.autoRematch(curP.id,"Couldn't fill",'partner');this.setState({fpView:'done',fpDone:{kind,code:curP.code,word:"Couldn't fill"}});return;}
      this.update(curP.id,p=>p.status==='Sent'?{...p,status:to,failed:kind==='fail'?p.failed.concat(p.sourceId):p.failed}:p);
      this.setState({fpView:'done',fpDone:{kind,code:curP.code,word:kind==='fail'?"Couldn't fill":fpS.mode==='delivery'?'Delivered':'Picked up'}});};
    const view=(curP||st.fpView==='done')?st.fpView:'list';
    const dn=st.fpDone||{};
    const isPantry=PANTRY_KINDS.includes(fpS.kind);
    const sec=(!isPantry&&(st.fpSection==='checkin'||st.fpSection==='report'))?'home':(st.fpSection||'home');
    const inRefs=sec==='referrals';
    const goSec=k=>()=>this.setState({ciEdit:'',fpSection:k,fpView:'list',fpCode:'',fpDone:null,ciQuery:'',ciForm:false,ciErr:'',reportOpen:false});
    const wStatus=st.weekStatus[fpId]||'open';
    const wSent=st.weekSent[fpId];
    const wDraft=st.weekDraft[fpId]||(wSent?wSent.items:[]);
    const V=st.visitors[fpId]||[];
    const inToday=v=>v.visits.includes(TODAY_D);
    const todayV=V.filter(inToday),todayPeople=todayV.reduce((n,v)=>n+v.size,0);
    const totalVisits=V.reduce((n,v)=>n+v.visits.length,0);
    const plural=(n,w)=>n+' '+w+(n===1?'':'s');
    const waiting=mine.filter(p=>p.status==='Sent').length;
    const STAT={open:{label:'Open',bg:'#E2F4F7',color:'#015F70'},low:{label:'Low',bg:'#fdf0cf',color:'#5c4100'},closed:{label:'Closed',bg:'#011A3C',color:'#fff'}};
    const menu=(isPantry?[{icon:'✓',label:'Check in',sub:plural(todayV.length,'household')+' checked in today',k:'checkin'}]:[])
      .concat([{icon:'▣',label:'Referrals',sub:waiting?waiting+' waiting for '+(fpS.mode==='delivery'?'delivery':'pickup'):'None waiting',k:'referrals'},
        {icon:'☰',label:'This week',sub:'Status: '+STAT[wStatus].label+(isPantry?(wSent?' · checklist sent':' · checklist not sent'):''),k:'week'}])
      .concat(isPantry?[{icon:'↓',label:'Monthly report',sub:'October so far: '+plural(totalVisits,'visit'),k:'report'}]:[])
      .map(m=>({...m,go:goSec(m.k)}));
    const pinOf=id=>(st.pins||{})[id]||sitePin0(src(id));
    const joinedIds=Object.keys(st.joined||{}).filter(k=>st.joined[k]);
    const isJoined=!!(st.joined||{})[fpId];
    const doJoin=()=>{const code=(st.joinCode||siteCode(fpS)).trim().toUpperCase(),pin=(st.joinPin||pinOf(fpId)).trim();
      const site=DATA.sources.find(x=>siteCode(x)===code);
      if(!site){this.setState({joinErr:'That site code was not found. Check with your coordinator.'});return;}
      if(pin!==pinOf(site.id)){this.setState({joinErr:'That PIN does not match. Ask your coordinator for the current PIN.'});return;}
      this.setState(s2=>({joined:{...s2.joined,[site.id]:true},partnerId:site.id,joinCode:'',joinPin:'',joinErr:'',fpSection:'home',fpView:'list'}));};
    const fpAuth={needJoin:!isJoined,joined:isJoined,jCode:st.joinCode||siteCode(fpS),jPin:st.joinPin||pinOf(fpId),jErr:st.joinErr||'',jHasErr:!!st.joinErr,siteName:fpS.name,
      onJCode:e=>this.setState({joinCode:e.target.value,joinErr:''}),onJPin:e=>this.setState({joinPin:e.target.value,joinErr:''}),join:doJoin,
      multi:joinedIds.length>1,joinedOpts:joinedIds.map(id=>({id,name:src(id).name})),onSwitch:e=>this.setState({partnerId:e.target.value,fpSection:'home',fpView:'list'}),
      addSite:()=>this.setState({joinCode:' ',joinPin:' ',joinErr:'',addingSite:true}),
      isSettings:st.fpSection==='settings',openSettings:()=>this.setState({fpSection:'settings'}),
      code:siteCode(fpS),pin:pinOf(fpId),pinChanged:!!st.pinChanged,
      changePin:()=>this.setState(s2=>({pins:{...s2.pins,[fpId]:String(1000+Math.floor(Math.random()*9000))},pinChanged:true})),
      signOutAll:()=>this.setState(s2=>{const j={...s2.joined};delete j[fpId];return {joined:j,fpSection:'home',pinChanged:false,joinCode:'',joinPin:''};})};
    const fp={...fpAuth,id:fpId,name:fpS.name,isHome:sec==='home'&&st.fpSection!=='settings',isCheckin:sec==='checkin',isWeek:sec==='week',isReport:sec==='report',home:goSec('home'),menu,
      statusLabel:STAT[wStatus].label,pillBg:STAT[wStatus].bg,pillColor:STAT[wStatus].color,paused:wStatus!=='open',
      isList:inRefs&&view==='list',isDetail:inRefs&&view==='detail',isScan:inRefs&&view==='scan',isDone:inRefs&&view==='done',
      open:mine.filter(p=>p.status==='Sent').map(p=>({code:p.code,when:when(p,fpS),open:()=>this.setState({fpCode:p.code,fpView:'detail'})})),
      done:mine.filter(p=>p.status!=='Sent'&&(p.sentAgo==null||p.sentAgo<=21)).map(p=>({code:p.code,badge:badge(p.status)})),
      cur:curP?{code:curP.code,when:when(curP,fpS),...foods(curP),shared:!!curP.share,notShared:!curP.share,confirmLabel:fpS.mode==='delivery'?'Delivered':'Picked up'}:{choose:[],skip:[]},
      back:()=>this.setState({fpView:'list',fpCode:'',fpDone:null}),startScan:()=>this.setState({fpView:'scan'}),cancelScan:()=>this.setState({fpView:'detail'}),
      doScan:()=>finish('ok'),confirm:()=>finish('ok'),cantFill:()=>finish('fail'),
      doneWord:dn.word,doneCode:dn.code,doneIcon:dn.kind==='fail'?'✕':'✓',doneBg:dn.kind==='fail'?'#011A3C':ACC};
    fp.noneOpen=!fp.open.length;fp.hasDone=fp.done.length>0;

    const setVisitors=fn=>this.setState(s=>({visitors:{...s.visitors,[fpId]:fn(s.visitors[fpId]||[])}}));
    const cq=(st.ciQuery||'').trim().toLowerCase(),cDigits=cq.replace(/\D/g,'');
    const found=V.filter(v=>!cq||v.name.toLowerCase().includes(cq)||(cDigits.length>=3&&v.phone.replace(/\D/g,'').includes(cDigits)))
      .slice().sort((a,b)=>(inToday(a)-inToday(b))||a.name.localeCompare(b.name));
    const addVisitor=()=>{const name=(st.nvName||'').trim(),size=parseInt(st.nvSize,10);
      if(!name){this.setState({ciErr:'Enter a name.'});return;}
      if(!(size>=1)){this.setState({ciErr:'Enter how many people are in the household.'});return;}
      setVisitors(list=>list.concat({id:fpId+'-n'+Date.now(),name,phone:(st.nvPhone||'').trim(),size,extra:cleanEx(st.nvExtra),visits:[TODAY_D]}));
      this.setState({ciForm:false,ciQuery:'',nvName:'',nvPhone:'',nvSize:'',nvExtra:[],ciErr:''});};
    const exRows=key=>(st[key]||[]).map((x,i)=>({label:x.label,value:x.value,
      onLabel:e=>{const v=e.target.value;this.setState(s=>({[key]:(s[key]||[]).map((y,j)=>j===i?{...y,label:v}:y)}));},
      onValue:e=>{const v=e.target.value;this.setState(s=>({[key]:(s[key]||[]).map((y,j)=>j===i?{...y,value:v}:y)}));},
      rm:()=>this.setState(s=>({[key]:(s[key]||[]).filter((y,j)=>j!==i)}))}));
    const addEx=key=>()=>this.setState(s=>({[key]:(s[key]||[]).concat({label:'',value:''})}));
    const cleanEx=a=>(a||[]).map(x=>({label:(x.label||'').trim(),value:(x.value||'').trim()})).filter(x=>x.label);
    const edV=st.ciEdit?V.find(v=>v.id===st.ciEdit):null;
    const edChanged=!!edV&&((st.edName||'').trim()!==edV.name||(st.edPhone||'').trim()!==(edV.phone||'')||parseInt(st.edSize,10)!==edV.size||JSON.stringify(cleanEx(st.edExtra))!==JSON.stringify(edV.extra||[]));
    const saveEdit=check=>{if(!edV)return;const name=(st.edName||'').trim(),size=parseInt(st.edSize,10);
      if(!name){this.setState({ciErr:'Enter a name.'});return;}
      if(!(size>=1)){this.setState({ciErr:'Enter how many people are in the household.'});return;}
      setVisitors(list=>list.map(x=>x.id!==edV.id?x:{...x,name,phone:(st.edPhone||'').trim(),size,extra:cleanEx(st.edExtra),visits:check&&!x.visits.includes(TODAY_D)?x.visits.concat(TODAY_D):x.visits}));
      this.setState({ciEdit:'',ciErr:'',edExtra:[]});};
    const ci={query:st.ciQuery,onQuery:e=>this.setState({ciQuery:e.target.value}),
      todayHh:plural(todayV.length,'household'),todayPeople:plural(todayPeople,'person').replace('persons','people'),
      results:found.map(v=>{const prev=v.visits.filter(d=>d!==TODAY_D);const last=prev.length?'Last visit Oct '+prev[prev.length-1]:'First visit';
        return {name:v.name,sub:v.size+' in household · '+(v.phone||'no phone')+' · '+last,canCheck:!inToday(v),done:inToday(v),
          check:()=>setVisitors(list=>list.map(x=>x.id===v.id&&!x.visits.includes(TODAY_D)?{...x,visits:x.visits.concat(TODAY_D)}:x)),
          open:()=>this.setState({ciEdit:v.id,ciForm:false,ciErr:'',edName:v.name,edPhone:v.phone||'',edSize:String(v.size),edExtra:(v.extra||[]).map(x=>({...x}))})};}),
      noResults:!!cq&&!found.length,formOpen:!!st.ciForm&&!edV,formClosed:!st.ciForm&&!edV,
      listShown:!st.ciForm&&!edV,notEditing:!edV,editOpen:!!edV,closeEdit:()=>this.setState({ciEdit:'',ciErr:''}),
      ed:edV?{name:st.edName,phone:st.edPhone,size:st.edSize,canCheck:!inToday(edV),done:inToday(edV),
        checkLabel:edChanged?'Save and check in':'Check in',
        visitsText:(()=>{const pv=edV.visits.filter(d=>d!==TODAY_D);return (pv.length?'Earlier visits this month: '+pv.map(d=>'Oct '+d).join(', '):'No earlier visits this month')+(inToday(edV)?'. In today.':'.');})(),
        onName:e=>this.setState({edName:e.target.value}),onPhone:e=>this.setState({edPhone:e.target.value}),onSize:e=>this.setState({edSize:e.target.value}),
        save:()=>saveEdit(false),saveCheck:()=>saveEdit(true),extras:exRows('edExtra'),addField:addEx('edExtra')}:{extras:[]},
      openForm:()=>{const looksPhone=cDigits.length>=3&&cDigits.length>=cq.replace(/\s/g,'').length-3;
        this.setState({ciForm:true,ciErr:'',nvName:looksPhone?'':(st.ciQuery||'').trim(),nvPhone:looksPhone?(st.ciQuery||'').trim():'',nvSize:'',nvExtra:[]});},
      closeForm:()=>this.setState({ciForm:false,ciErr:''}),
      nvName:st.nvName,nvPhone:st.nvPhone,nvSize:st.nvSize,nvExtras:exRows('nvExtra'),addNvField:addEx('nvExtra'),
      onName:e=>this.setState({nvName:e.target.value}),onPhone:e=>this.setState({nvPhone:e.target.value}),onSize:e=>this.setState({nvSize:e.target.value}),
      add:addVisitor,err:st.ciErr,hasErr:!!st.ciErr};

    const lbNum=v=>{const n=parseFloat(v);return n>0?n:0;};
    const fmtLb=n=>Math.round(n).toLocaleString('en-US');
    const lbStrings=o=>Object.fromEntries(LBS_CATS.map(c=>[c.k,o&&o[c.k]!=null?String(o[c.k]):'']));
    const lCur=st.lbsDraft[fpId]||lbStrings(st.lbsSent[fpId]);
    const wk={opts:['open','low','closed'].map(k=>{const on=wStatus===k;return {label:STAT[k].label,on:on?'true':'false',bg:on?'#011A3C':'#fff',color:on?'#fff':'#011A3C',
        pick:()=>this.setState(s=>({weekStatus:{...s.weekStatus,[fpId]:k}}))};}),
      note:wStatus==='open'?'We send you referrals as usual.':wStatus==='low'?'Low: we pause new referrals this week.':'Closed: we pause new referrals this week.',
      showList:isPantry,
      items:HAVE_ITEMS.map(t=>({t,hint:HAVE_HINTS[t]||'',hasHint:!!HAVE_HINTS[t],on:wDraft.includes(t),toggle:()=>this.setState(s=>{const cur=s.weekDraft[fpId]||((s.weekSent[fpId]||{}).items||[]);
        return {weekDraft:{...s.weekDraft,[fpId]:cur.includes(t)?cur.filter(x=>x!==t):HAVE_ITEMS.filter(x=>x===t||cur.includes(x))}};})})),
      send:()=>this.setState(s=>{const cur=s.weekDraft[fpId]||((s.weekSent[fpId]||{}).items||[]);const d={...s.weekDraft};delete d[fpId];
        const lb=s.lbsDraft[fpId]?Object.fromEntries(LBS_CATS.map(c=>[c.k,lbNum(s.lbsDraft[fpId][c.k])]).filter(([k,v])=>v>0)):(s.lbsSent[fpId]||{});
        const ld={...s.lbsDraft};delete ld[fpId];
        return {weekSent:{...s.weekSent,[fpId]:{items:cur,when:'Sent just now'}},weekDraft:d,lbsSent:{...s.lbsSent,[fpId]:lb},lbsDraft:ld};}),
      lbs:LBS_CATS.map(c=>({t:c.t,hint:c.hint,hasHint:!!c.hint,val:lCur[c.k],
        onChange:e=>{const v=e.target.value;this.setState(s=>{const base=s.lbsDraft[fpId]||lbStrings(s.lbsSent[fpId]);return {lbsDraft:{...s.lbsDraft,[fpId]:{...base,[c.k]:v}}};});}})),
      lbsTotal:fmtLb(LBS_CATS.reduce((n,c)=>n+lbNum(lCur[c.k]),0)),
      sentText:wSent?((st.weekDraft[fpId]||st.lbsDraft[fpId])?wSent.when+'. You have changes. Tap Send to update.':'✓ '+wSent.when+'. Thank you.'):'Not sent yet this week.'};

    const range=(a,b)=>{const hh=V.filter(v=>v.visits.some(d=>d>=a&&d<=b));
      return {hh:hh.length,people:hh.reduce((n,v)=>n+v.size,0),visits:V.reduce((n,v)=>n+v.visits.filter(d=>d>=a&&d<=b).length,0)};};
    const all=range(1,TODAY_D);
    const hist=LBS_HIST[fpId]||{},curLb=st.lbsSent[fpId]||{};
    const sumLb=o=>LBS_CATS.reduce((n,c)=>n+(o[c.k]||0),0);
    const lbW1=sumLb(hist),lbW2=sumLb(curLb);
    const rp={tiles:[{v:all.hh,l:'Households'},{v:all.people,l:'Individuals'},{v:all.visits,l:'Visits'},{v:fmtLb(lbW1+lbW2),l:'Pounds'}],
      rows:[['Oct 1–7',1,7,lbW1],['Oct 8–12',8,TODAY_D,lbW2]].map(([label,a,b,lb])=>({label,...range(a,b),lbs:fmtLb(lb),w:'400'})).concat([{label:'October total',...all,lbs:fmtLb(lbW1+lbW2),w:'700'}]),
      cats:LBS_CATS.map(c=>({t:c.t,lbs:fmtLb((hist[c.k]||0)+(curLb[c.k]||0)),w:'400'})).concat([{t:'Total',lbs:fmtLb(lbW1+lbW2),w:'700'}]),
      isOpen:isPantry&&sec==='report'&&!!st.reportOpen,open:()=>this.setState({reportOpen:true}),close:()=>this.setState({reportOpen:false})};

    const cP=P.find(p=>p.id===(st.cardId||(selP?selP.id:'P-101')));
    const patIn=!!(st.patAuth||{})[cP.id];
    const patLogin=()=>this.setState(s2=>({patAuth:{...s2.patAuth,[cP.id]:true},patStep:'phone',patPhoneIn:'',patEmailIn:'',patVia:null,patCodeIn:'',faceAsk:false}));
    const cCt=(st.contacts||{})[cP.id]||{via:'text',val:patPhone(cP)},pVia=st.patVia||cCt.via,pEm=pVia==='email';
    const pPhone=st.patPhoneIn||(cCt.via==='text'?cCt.val:patPhone(cP)),pEmail=st.patEmailIn||(cCt.via==='email'?cCt.val:'');
    const pa={needSignIn:!patIn,signedIn:patIn,stepPhone:st.patStep!=='code'&&st.patStep!=='sent',stepSent:st.patStep==='sent',stepCode:st.patStep==='code',toCode:()=>this.setState({patStep:'code'}),
      isEmail:pEm,isText:!pEm,phone:pEm?(pEmail||'your email'):pPhone,val:pEm?pEmail:pPhone,code:st.patCodeIn||'482913',
      onPhone:e=>this.setState(pEm?{patEmailIn:e.target.value}:{patPhoneIn:e.target.value}),
      intro:pEm?"Enter your email. We'll email you a link to sign in.":"Enter your phone number. We'll text you a link to sign in.",
      fieldLabel:pEm?'Email':'Phone number',inputType:pEm?'email':'tel',autoc:pEm?'email':'tel',holder:pEm?'name@email.com':'',
      sendLabel:pEm?'Email me a sign-in link':'Text me a sign-in link',switchLabel:pEm?'Use my phone number instead':'Use email instead',
      switchVia:()=>this.setState({patVia:pEm?'text':'email'}),sentTitle:pEm?'Check your email':'Check your texts',
      resendLabel:pEm?'Email me a new link':'Text me a new link',againLabel:pEm?'Email me again':'Text me again',fromWhat:pEm?'email':'text',onCode:e=>this.setState({patCodeIn:e.target.value}),
      sendCode:()=>this.setState({patStep:'sent'}),back:()=>this.setState({patStep:'phone'}),verify:patLogin,fromLink:patLogin,
      faceAsk:patIn&&!!st.faceAsk,faceOn:()=>this.setState({faceAsk:false,faceOnMsg:true}),faceNo:()=>this.setState({faceAsk:false}),
      faceDone:patIn&&!!st.faceOnMsg&&!st.faceAsk,faceDismiss:()=>this.setState({faceOnMsg:false}),
      reset:()=>this.setState(s2=>{const a={...s2.patAuth};delete a[cP.id];return {patAuth:a,patStep:'phone',faceAsk:false,faceOnMsg:false};})};
    const cRecipes=recipesFor(cP.limits),cRc=cRecipes.find(r=>r.id===st.recipeId)||null;
    const rq=(st.recipeQuery||'').trim().toLowerCase();
    const cShown=rq?cRecipes.filter(r=>(r.name+' '+r.ing.join(' ')).toLowerCase().includes(rq)):cRecipes;
    const cS=cP.sourceId?src(cP.sourceId):null,has=cP.status==='Sent'||cP.status==='Picked up';
    const card={id:cP.id,first:cP.full,
      shareText:cP.share?'Your food partner can see this list.':'Only you can see this list.',
      shareBtn:cP.share?'Stop sharing with food partner':'Share with food partner',
      toggleShare:()=>this.update(cP.id,p=>({...p,share:!p.share})),heading:st.cardTab==='card'?'Pickup card':cP.full,has,none:!has,code:cP.code,qr:has?qrSvg(cP.code):null,
      where:has?(cS.mode==='delivery'?`${cS.name} brings it to your home`:`${cS.name}, ${cS.addr}`):'',day:has?`${nextDay(cP,cS)}, ${cS.hours}`:'',
      line:has&&cS.mode==='delivery'?'Show this code at delivery.':'Show this code at pickup.',
      ...foods(cP),showFood:st.cardTab==='food',showHas:st.cardTab==='card'&&has,showNone:st.cardTab==='card'&&!has,
      cardBg:st.cardTab==='card'?'#017A8F':'#fff',cardColor:st.cardTab==='card'?'#fff':'#011A3C',foodBg:st.cardTab==='food'?'#017A8F':'#fff',foodColor:st.cardTab==='food'?'#fff':'#011A3C',
      toCard:()=>this.setState({cardTab:'card'}),toFood:()=>this.setState({cardTab:'food'}),
      showFb:st.cardTab==='fb',
      tabFbBg:st.cardTab==='fb'?'#017A8F':'#fff',tabFbColor:st.cardTab==='fb'?'#fff':'#011A3C',
      toFb:()=>this.setState({cardTab:'fb'}),
      recBg:st.cardTab==='recipes'?'#017A8F':'#fff',recColor:st.cardTab==='recipes'?'#fff':'#011A3C',
      toRecipes:()=>this.setState({cardTab:'recipes',recipeId:'',recipeQuery:''}),
      recipeQuery:st.recipeQuery,onRecipeQuery:e=>this.setState({recipeQuery:e.target.value}),noRecipes:!cShown.length,
      showRecipes:st.cardTab==='recipes',recipeList:st.cardTab==='recipes'&&!cRc,recipeOpen:st.cardTab==='recipes'&&!!cRc,
      fitsText:cP.limits.length?cP.limits.join(', '):'no limits set yet',
      recipes:cShown.map(r=>({name:r.name,meta:r.time+' · '+r.how,open:()=>this.setState({recipeId:r.id})})),
      rc:cRc?{name:cRc.name,meta:'Kidney-friendly · '+cRc.time+' · '+cRc.how,tip:cRc.tip,ing:cRc.ing.map(t=>({t})),steps:cRc.steps.map((t,i)=>({t,n:i+1}))}:{ing:[],steps:[]},
      closeRecipe:()=>this.setState({recipeId:''}),
      fbNone:cP.status==='Offered',fbAsk:cP.status!=='Offered'&&!st.feedback[cP.id],fbSent:!!st.feedback[cP.id],fbText:st.feedback[cP.id]||'',
      fbRematched:!!(cP.rematched&&cP.rematched.by==='patient'&&cP.status==='Sent'),
      fbCanChange:!(cP.rematched&&cP.rematched.by==='patient')&&cP.status!=="Couldn't fill",
      fbNext:cP.rematched&&cP.rematched.by==='patient'&&cP.status==='Sent'?'We found you a new place: '+cP.rematched.to+'.':cP.status==="Couldn't fill"?'Your care team is finding a new place for you.':'Your care team will reach out.',
      fbOptions:['The place was closed',"They didn't have what I need",'The food was not right for my diet',"I couldn't get there",'Something else'].map(label=>({label,
        pick:()=>{this.setState(s=>({feedback:{...s.feedback,[cP.id]:label}}));if(label!=='Something else'&&cP.status==='Sent')this.autoRematch(cP.id,label,'patient');}})),
      fbChange:()=>this.setState(s=>{const f={...s.feedback};delete f[cP.id];return {feedback:f};}),
      openSurvey:()=>this.setState({surveyOpen:true,surveyDraft:{...(st.survey[cP.id]||{})}}),
      closeSurvey:()=>this.setState({surveyOpen:false,surveyDraft:{}}),
      surveyAsk:cP.status!=='Offered'&&st.surveyOpen,notSurvey:!st.surveyOpen,
      surveyDone:!!st.survey[cP.id],
      surveyQs:SURVEY.map(q=>({q:q.q,opts:q.opts.map(o=>{const on=(st.surveyDraft||{})[q.k]===o;return {label:o,bg:on?'#017A8F':'#fff',color:on?'#fff':'#011A3C',border:on?'2px solid #017A8F':'1px solid #DDE3E8',pressed:on?'true':'false',
        pick:()=>this.setState(s=>({surveyDraft:{...s.surveyDraft,[q.k]:o}}))};})})),
      surveyCanSend:Object.keys(st.surveyDraft||{}).length>0,
      surveySend:()=>this.setState(s=>Object.keys(s.surveyDraft||{}).length?{survey:{...s.survey,[cP.id]:{...s.surveyDraft}},surveyOpen:false,surveyDraft:{}}:{}),
      surveyBtn:st.survey[cP.id]?'Change my survey answers':'More: tell us how it went',
      emptyText:cP.status==="Couldn't fill"?'Your care team is finding a new place for you.':'Your care team will set this up with you.'};

    const C=DATA.cohort;
    const sent=C.otherSent+P.filter(p=>ORDER[p.status]>=1).length,conf=C.otherConfirmed+P.filter(p=>p.status==='Picked up').length;
    const withLabs=P.filter(p=>p.labs[2]),back=withLabs.filter(p=>T.every((t,i)=>dist(p.labs[2][i],t)===0)).length;
    const ans=Object.assign({},SURVEY_SEED,st.survey);const AL=Object.values(ans);
    const nQ=k=>AL.filter(a=>a[k]).length,cnt=(k,o)=>AL.filter(a=>a[k]===o).length,pct=(k,os)=>{const n=nQ(k);return n?Math.round(100*os.reduce((t,o)=>t+cnt(k,o),0)/n)+'%':'—';};
    const said={n:AL.length,
      bullets:[{b:pct('get',['Easy','Manageable']),t:' said getting their food was easy or manageable.'},
        {b:pct('cook',['Easy to make',"It didn't need cooking"]),t:" said the food was easy to make or didn't need cooking; ",b2:pct('cook',['Some of it was hard to make','Too hard to make']),t2:' found some or all of it hard.'},
        {b:pct('diet',['Yes, a lot','Some']),t:' said the food helped them eat for their health.'},
        {b:pct('who',['Just me','Me and others']),t:' said they ate the food themselves; ',b2:pct('who',['Just others']),t2:' said it went only to others.'}].map(x=>({...x,has2:!!x.b2})),
      tables:SURVEY.map(q=>({head:q.head,rows:q.opts.map(o=>({label:o,n:cnt(q.k,o)}))}))};

    const mkForm=key=>{const f=st[key]||{};const set=(k,v)=>this.setState(s=>({[key]:{...s[key],[k]:v,err:''}}));
      const days=f.days||[],tags=f.tags||[];
      return {open:!!st[key],name:f.name||'',addr:f.addr||'',zip:f.zip||'',hours:f.hours||'',notes:f.notes||'',how:f.how||'',kind:f.kind||'pantry',mode:f.mode||'pickup',
        err:f.err||'',hasErr:!!f.err,fromSug:!!f.fromSug,
        onName:e=>set('name',e.target.value),onAddr:e=>set('addr',e.target.value),onZip:e=>set('zip',e.target.value),onHours:e=>set('hours',e.target.value),
        onNotes:e=>set('notes',e.target.value),onHow:e=>set('how',e.target.value),onCity:e=>set('city',e.target.value),onLink:e=>set('link',e.target.value),city:f.city||'',link:f.link||'',onKind:e=>set('kind',e.target.value),onMode:e=>set('mode',e.target.value),
        zipOpts:[{v:'',t:'Choose a ZIP'}].concat(Object.keys(ZIPS).sort().map(z=>({v:z,t:z+' · '+ZIPS[z].town}))),
        kindOpts:KIND_OPTS.map(([v,t])=>({v,t})),
        days:DAYS.map(d=>{const on=days.includes(d);return {d,pressed:on?'true':'false',bg:on?'#017A8F':'#fff',color:on?'#fff':'#3B4A5E',border:on?'#017A8F':'#DDE3E8',
          toggle:()=>this.setState(s=>{const cur=(s[key]||{}).days||[];return {[key]:{...s[key],err:'',days:cur.includes(d)?cur.filter(x=>x!==d):DAYS.filter(x=>x===d||cur.includes(x))}};})};}),
        tags:[LK,LP,LS].map(t=>{const on=tags.includes(t);return {label:t.replace('low ','Low-')+' items',pressed:on?'true':'false',bg:on?'#E2F4F7':'#fff',color:on?'#015F70':'#3B4A5E',border:on?'#0198B0':'#DDE3E8',
          toggle:()=>this.setState(s=>{const cur=(s[key]||{}).tags||[];return {[key]:{...s[key],tags:cur.includes(t)?cur.filter(x=>x!==t):cur.concat([t])}};})};}),
        cancel:()=>this.setState({[key]:null})};};
    const rf=mkForm('rf'),sf=mkForm('sf');
    {const f=st.sf||{};sf.isList=f.mode==='list';sf.isOne=f.mode!=='list';sf.fileName=f.fileName||'';sf.hasFile=!!f.fileName;sf.listNote=f.listNote||'';
     sf.toList=()=>this.setState(s=>({sf:{...s.sf,mode:'list',err:''}}));sf.toOne=()=>this.setState(s=>({sf:{...s.sf,mode:'one',err:''}}));
     sf.onFile=e=>{const fl=e.target.files&&e.target.files[0];this.setState(s=>({sf:{...s.sf,fileName:fl?fl.name:'',err:''}}));};
     sf.onListNote=e=>{const v=e.target.value;this.setState(s=>({sf:{...s.sf,listNote:v}}));};
     sf.sendList=()=>{const f2=st.sf||{};if(!f2.fileName){this.setState({sf:{...f2,err:'Choose a file to send.'}});return;}
       this.setState(s=>({sf:null,sugThanks:true,suggestions:(s.suggestions||[]).concat([{id:'L'+Date.now(),at:Date.now(),isList:true,name:f2.fileName,note:(f2.listNote||'').trim(),by:'Jordan · social worker',rows:LIST_SAMPLE.map(x=>({...x}))}])}));};}

    rf.save=()=>{const f=st.rf||{};const name=(f.name||'').trim();
      if(!name||!f.zip||!(f.days||[]).length){this.setState({rf:{...f,err:'Add a name, a ZIP and at least one open day.'}});return;}
      const id='N'+(100000+Date.now()%900000),tags=f.tags||[];
      const elig=[(f.notes||'').trim(),tags.length?'':'Food on hand not confirmed yet'].filter(Boolean).join(' · ');
      const added={id,at:Date.now(),name,addr:(f.addr||'').trim()||ZIPS[f.zip].town,open:DAYS.filter(d=>f.days.includes(d)),mode:f.kind==='renal'?'delivery':(f.mode||'pickup'),
        hours:(f.hours||'').trim()||'Hours not listed',kind:f.kind||'pantry',elig,tags:tags.length?tags:[LK,LP,LS],zip:f.zip,county:PITT_ZIPS.includes(f.zip)?'Pitt':undefined,added:true};
      DATA.sources.push(added);
      this.setState(s=>({addedSources:s.addedSources.concat(added),rf:null,addedMsg:name+' was added. It shows as New until it has a few referrals.',suggestions:f.fromSug?(f.fromRow!=null?resolveList((s.suggestions||[]).map(x=>x.id===f.fromSug?{...x,rows:x.rows.map((y,yi)=>yi===f.fromRow?{...y,st:'added'}:y)}:x),f.fromSug):(s.suggestions||[]).map(x=>x.id===f.fromSug?{...x,status:'added'}:x)):s.suggestions}));};
    rf.start=()=>this.setState({rf:{kind:'pantry',mode:'pickup',days:[],tags:[]},addedMsg:''});
    sf.send=()=>{const f=st.sf||{};const name=(f.name||'').trim();
      const city=(f.city||'').trim();
      if(!name||!city){this.setState({sf:{...f,err:'Add the name and the city or county.'}});return;}
      this.setState(s=>({sf:null,sugThanks:true,suggestions:(s.suggestions||[]).concat([{id:'G'+Date.now(),at:Date.now(),name,city,link:webLink(f.link),hours:(f.hours||'').trim(),by:'Jordan · social worker'}])}));};
    sf.start=()=>this.setState({sf:{kind:'pantry',mode:'pickup',days:[],tags:[]},sugThanks:false});
    const known=n=>DATA.sources.some(x=>x.name.toLowerCase()===n.toLowerCase());
    const resolveList=(sugList,id)=>sugList.map(x=>{if(x.id!==id||!x.rows)return x;const open=x.rows.some(rw=>!rw.st&&!known(rw.name));if(open)return x;
      return {...x,status:x.rows.some(rw=>rw.st==='added')?'added':'dismissed'};});
    const sugs=(st.suggestions||[]).filter(g=>!g.status).map(g=>({name:g.name,sample:!!g.sample,isList:!!g.isList,isOne:!g.isList,
      reviewing:st.reviewList===g.id,review:()=>this.setState(s=>({reviewList:s.reviewList===g.id?null:g.id})),reviewLabel:st.reviewList===g.id?'Close list':'Review list',
      listDetails:g.isList?((g.rows||[]).length+' places found'+(g.note?' · “'+g.note+'”':'')):'',
      rows:(g.rows||[]).map((rw,ri)=>{const ex=known(rw.name);return {name:rw.name,where:rw.city+(rw.hours?' · '+rw.hours:''),
        existing:ex,isNew:!ex&&!rw.st,added:rw.st==='added',dismissed:rw.st==='dismissed',
        verify:()=>this.setState({rf:{name:rw.name,addr:rw.city,zip:Object.keys(ZIPS).find(k=>rw.city.toLowerCase().includes(ZIPS[k].town.toLowerCase()))||'',days:daysFrom(rw.hours),hours:rw.hours,notes:'From a care team list',kind:'pantry',mode:'pickup',tags:[],fromSug:g.id,fromRow:ri},addedMsg:''}),
        dismiss:()=>this.setState(s=>({suggestions:resolveList((s.suggestions||[]).map(x=>x.id===g.id?{...x,rows:x.rows.map((y,yi)=>yi===ri?{...y,st:'dismissed'}:y)}:x),g.id)}))};}),
      dismissAll:()=>this.setState(s=>({suggestions:(s.suggestions||[]).map(x=>x.id===g.id?{...x,status:'dismissed'}:x),reviewList:null})),
      details:[g.city,g.hours?'Hours: '+g.hours:'Hours unknown'].filter(Boolean).join(' · '),link:g.link||'',hasLink:/^https?:\/\//i.test(g.link||''),
      by:'Suggested by '+g.by,
      verify:()=>{const z=Object.keys(ZIPS).find(k=>g.city&&g.city.toLowerCase().includes(ZIPS[k].town.toLowerCase()))||'';
        this.setState({rf:{name:g.name,addr:g.city,zip:z,days:daysFrom(g.hours),hours:g.hours||'',notes:g.link?'Source: '+g.link:'',kind:'pantry',mode:'pickup',tags:[],fromSug:g.id},addedMsg:''});},
      dismiss:()=>this.setState(s=>({suggestions:(s.suggestions||[]).map(x=>x.id===g.id?{...x,status:'dismissed'}:x)}))}));
    const SUG_ST={undefined:['Waiting for review','#FFF3CC','#8A6100'],added:['Added to matches','#E2F4F7','#015F70'],dismissed:['Not added','#EEF2F6','#46566B']};
    const mySugs=(st.suggestions||[]).filter(g=>/Jordan/.test(g.by)).map(g=>{const t=SUG_ST[g.status];return {name:g.name,city:g.isList?((g.rows||[]).length+' places'):(g.city||''),label:t[0],bg:t[1],color:t[2]};});
    const big=[
      {value:String(C.n),label:'Patients enrolled',sub:'Getting help with groceries'},
      {value:Math.round(conf/sent*100)+'%',label:'Pickups confirmed by food partners',sub:`${conf} of ${sent} referrals · median ${C.medianDays} days from request to pickup`},
      {value:`${C.labsOtherBack+back} of ${C.labsOtherTotal+withLabs.length}`,label:'Patients with labs back in range',sub:'All three labs in range at 4 weeks'},
      {value:String(C.enrolled.stays),label:'Hospital stays, last 12 weeks',sub:`Compared with ${C.prior.stays} for the same patients before (12-week average)`},
      {value:String(C.enrolled.er),label:'Emergency visits, last 12 weeks',sub:`Compared with ${C.prior.er} for the same patients before (12-week average)`}];
    const avoided=(C.prior.stays-C.enrolled.stays)-(C.prior.stays-C.comparison.stays);
    const cost=Number(String(st.cost).replace(/[^0-9.]/g,''))||0,saved=avoided*cost;
    const tmCost=C.n*C.tmPerPatient*C.tmMonths,net=saved-tmCost;
    const sv={line:`${avoided} × ${money(cost)} = ${money(saved)}`,saved:money(saved)+' saved',
      tmLine:`TrueMatch cost: ${C.n} patients × ${money(C.tmPerPatient)} × ${C.tmMonths} months = ${money(tmCost)}`,
      netLine:`Net savings: ${money(net)} · about ${money(Math.round(net/tmCost))} kept for every $1 spent`,
      method:`(${C.prior.stays} − ${C.enrolled.stays}) − (${C.prior.stays} − ${C.comparison.stays}) = ${avoided}`};
    const moreRows=[['stays','Hospital stays'],['er','Emergency visits'],['missed','Missed treatments']].map(([k,label])=>({label,prior:C.prior[k],e:C.enrolled[k],c:C.comparison[k]}));

    const rank={'Needs recheck':0,'Watch':1,'Active':2,'New':3};
    const health=DATA.sources.map(s=>{const x=H[s.id],rc=x.status==='Needs recheck';
      return {name:s.name,kind:KIND[s.kind],pct:Math.round(x.score*100)+'%',barColor:rc?'#011A3C':ACC,R:x.R,K:x.K,
        last:x.last==null?'None yet':`${fmtDate(x.last)} · ${x.last} days ago`,badge:hStatus(x.status),
        note:rc?'Hidden from matches':x.status==='Watch'?`Dropping: ${x.K20} of ${x.R20} picked up in last 20 days`:x.status==='New'?'Fewer than 5 referrals':'',
        canVerify:!x.v,hasV:!!x.v,vText:x.v?`Verified ${fmtDate(x.v.daysAgo)} by ${x.v.by}`:'',
        btnBg:rc?'#011A3C':'#fff',btnColor:rc?'#fff':'#011A3C',btnBorder:rc||x.status==='Watch'?'2px solid #011A3C':'1.5px solid #CFD8E0',bg:rc||x.status==='Watch'?'#F4F7F9':'#fff',
        verify:()=>this.setState(s2=>({verif:{...s2.verif,[s.id]:{daysAgo:0,by:'Pat Lee'}}})),_st:x.status,_r:rank[x.status],_s:x.score};})
      .sort((a,b)=>(a._r)-(b._r)||(b._s-a._s));
    const hCount=k=>DATA.sources.filter(s=>H[s.id].status===k).length;
    const healthLegend=['Active','Watch','New','Needs recheck'].map(k=>{const on=st.hFilter===k;return {badge:hStatus(k,hCount(k)),pressed:on?'true':'false',
      bg:on?'#E2F4F7':'transparent',border:on?'2px solid #0198B0':'2px solid transparent',pick:()=>this.setState({hFilter:on?null:k})};});
    const healthShown=st.hFilter?health.filter(x=>x._st===st.hFilter):health;
    const hAlerts=[];
    DATA.sources.forEach(s=>{const x=H[s.id];
      if(x.status==='Needs recheck')hAlerts.push({chipBg:'#FDE8E8',chipColor:'#C0392B',icon:'!',name:s.name.replace(/\.$/,''),text:`Paused. Only ${x.K30} of ${x.R30} picked up in the last 30 days (below 30%). Verify to restore.`,_o:0});
      if(x.status==='Watch')hAlerts.push({chipBg:'#FFF3CC',chipColor:'#8A6100',icon:'◐',name:s.name.replace(/\.$/,''),text:`Recheck likely soon. Only ${x.K20} of ${x.R20} picked up in the last 20 days.`,_o:1});});
    hAlerts.sort((a,b)=>a._o-b._o);
    const D=P[0];
    const steps=[
      {text:'Plan or clinic: pick Denise, see the top 3 matches, tap Send.',done:ORDER[D.status]>=1,goLabel:'Go to Plan or clinic',go:()=>this.setState({tab:'clinic',selId:'P-101'})},
      {text:'Patient card: show her QR code.',done:st.sawCard,goLabel:'Go to Patient card',go:()=>this.setState({tab:'card',cardId:'P-101',sawCard:ORDER[D.status]>=1})},
      {text:"Food partner: open her code and tap “Scan patient's QR.”",done:D.status==='Picked up',goLabel:'Go to Food partner',go:()=>this.setState({tab:'partner',partnerId:D.sourceId||'S4',fpSection:'referrals',fpCode:D.code,fpView:D.status==='Sent'?'detail':'list',fpDone:null})},
      {text:'Plan or clinic: status now says Picked up. Her labs show before and after.',done:st.sawClinicAfter,goLabel:'Back to Plan or clinic',go:()=>this.setState({tab:'clinic',selId:'P-101',sawClinicAfter:D.status==='Picked up'})},
      {text:'Organization results: read the four numbers, then type a cost per stay.',done:st.costEdited,goLabel:'Go to results',go:()=>{this.setState({tab:'org'});setTimeout(()=>{const el=this.costRef.current;if(el){el.focus();el.select();}},80);}},
      {text:'Sign in as Admin. Resource health shows partners paused for a recheck. Tap Verified today on Ripe for Revival – Tarboro.',done:!!st.verif.S3,goLabel:'Go to Resource health',go:()=>this.setState({role:'admin',tab:'health'})}
    ].map((s,i)=>({...s,mark:s.done?'✓':String(i+1),ring:s.done?'#2BC4DC':'rgba(255,255,255,0.45)',fill:s.done?'#2BC4DC':'transparent',numColor:s.done?'#011A3C':'#fff'}));

    const tabs=[['clinic','Plan or clinic'],['partner','Food partner'],['card','Patient card'],['org','Organization results']].filter(([k])=>this.props.presenter||k==='clinic'||k==='org').concat(st.role==='admin'?[['health','Resource health'+(hAlerts.length?` (${hAlerts.length})`:'')]]:[]).map(([k,label])=>{const on=st.tab===k;
      return {label,bar:on?'#2BC4DC':'transparent',bg:on?'rgba(43,196,220,0.16)':'transparent',color:on?'#FFFFFF':'#B9C7D6',
        go:()=>this.setState(s=>({tab:k,sawCard:s.sawCard||(k==='card'&&(s.cardId||s.selId||'P-101')==='P-101'&&ORDER[D.status]>=1),
          sawClinicAfter:s.sawClinicAfter||(k==='clinic'&&s.selId==='P-101'&&D.status==='Picked up')}))};});

    return {tabs,reset:this.resetAll,saveText:st.saveText,saveProblem:st.saveProblem,signOut:this.props.signOut,presenter:!!this.props.presenter,userLabel:this.props.userLabel,openAccount:this.props.openAccount,openRequests:this.props.openRequests,
      guideOpen:st.guideOpen,guideArrow:st.guideOpen?'▾':'▸',toggleGuide:()=>this.setState(s=>({guideOpen:!s.guideOpen})),guide:steps,guideDone:steps.filter(s=>s.done).length,guideTotal:steps.length,
      role:st.role,onRole:e=>{const role=e.target.value;this.setState(s=>({role,tab:role!=='admin'&&s.tab==='health'?'clinic':s.tab}));},
      isHealth:st.tab==='health'&&st.role==='admin',health:healthShown,healthLegend,hFiltered:!!st.hFilter,hFilterText:st.hFilter?`Showing ${healthShown.length} ${st.hFilter} of ${health.length} food resources`:'',hNone:!healthShown.length,hClear:()=>this.setState({hFilter:null}),hAlerts,hasAlerts:hAlerts.length>0,
      isClinic:st.tab==='clinic',isPartner:st.tab==='partner',isCard:st.tab==='card',isOrg:st.tab==='org',
      pr,pick,attention,noAttention:!attention.length,rows,rowCount:(q||af)?`${rows.length} of ${P.length}`:P.length,hasAttFilter:!!af,attLabel:af?af.text:'',attCount:af?af.ids.length+(af.ids.length===1?' patient':' patients'):'',clearAtt:()=>this.setState({attFilter:null,query:''}),noRows:!rows.length,query:st.query||'',onQuery:e=>this.setState({query:e.target.value}),hasSel:!!selP,noSel:!selP,sel,
      showMatches:canSend,hasFail:failList.length>0,failCount:failList.length,failShown:st.whyAll?failList:failList.slice(0,6),failMore:failList.length>6,failToggle:()=>this.setState(s=>({whyAll:!s.whyAll})),failToggleLabel:st.whyAll?'Show fewer':'Show all '+failList.length,mtMore:mtab('more'),mtWhy:mtab('why'),top1:top3.slice(0,1),topRest:top3.slice(1),hasTopRest:top3.length>1,topRestLabel:top3.length>2?'2 more matches':'1 more match',hasTop:top3.length>0,noTop:!top3.length,closest,hasClosest:closest.length>0,noClosest:!closest.length,showReferral:!canSend&&!!curS,top3,matchNote,ref,failList,
      fp,ci,wk,rp,onPartner:e=>this.setState({ciEdit:'',partnerId:e.target.value,fpSection:'home',fpView:'list',fpCode:'',fpDone:null,ciQuery:'',ciForm:false,ciErr:'',reportOpen:false}),
      partnerOptions:DATA.sources.map(x=>({id:x.id,name:x.county?x.name+' (Pitt)':x.name})),pa,card,cardOptions:P.map(p=>({id:p.id,name:p.full})),onCard:e=>this.setState({surveyOpen:false,surveyDraft:{},cardId:e.target.value,recipeId:'',recipeQuery:'',sawCard:st.sawCard||(e.target.value==='P-101'&&ORDER[D.status]>=1)}),
      rf,sf,sugs,mySugs,hasMySugs:mySugs.length>0,mySugCount:mySugs.length,mySugOpen:!!st.mySugOpen&&mySugs.length>0,mySugExpanded:st.mySugOpen?'true':'false',toggleMySugs:()=>this.setState(s=>({mySugOpen:!s.mySugOpen})),hasSugs:sugs.length>0,sugCount:sugs.length,addedMsg:st.addedMsg,hasAdded:!!st.addedMsg,sugThanks:st.sugThanks,closeThanks:()=>this.setState({sugThanks:false}),
      said,big:big.map(b=>{const m=/^(\S+)( of .+)$/.exec(b.value);return {...b,main:m?m[1]:b.value,rest:m?m[2]:'',hasRest:!!m};}),sv,moreRows,cost:st.cost,costRef:this.costRef,
      onCost:e=>this.setState({cost:e.target.value,costEdited:true})};
  }
  render() {
    const v = this.renderVals();
    // Food partner and patient accounts see only their own app.
    if (this.props.solo) return <div className="shell solo"><div className="content">{v.isPartner ? <FoodPartner v={v} /> : <PatientCard v={v} />}<p className={v.saveProblem ? "save-note problem" : "save-note"} role="status">{v.saveText}</p></div></div>;
    return (
      <div className="shell">
        <Sidebar v={v} />
        <div className="content">
          <Printout v={v} />
          {v.isClinic && <Clinic v={v} />}
          {v.isPartner && <FoodPartner v={v} />}
          {v.isCard && <PatientCard v={v} />}
          {v.isHealth && <ResourceHealth v={v} />}
          {v.isOrg && <OrgResults v={v} />}
        </div>
      </div>
    );
  }
}
