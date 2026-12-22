// Small drawn pieces: status badges, resource health scoring and the QR code.
import { ACC, DATA, h } from "./data.js";

function shape(status){
  const b={display:'inline-flex',alignItems:'center',justifyContent:'center',width:14,height:14,borderRadius:'50%',border:'2px solid #011A3C',boxSizing:'border-box',flex:'none',fontSize:10,fontWeight:800};
  if(status==='Offered')return h('span',{style:b});
  if(status==='Sent')return h('span',{style:{...b,background:'linear-gradient(90deg,#011A3C 50%,transparent 50%)'}});
  if(status==='Picked up')return h('span',{style:{...b,width:16,height:16,border:'none',background:ACC,color:'#fff'}},'✓');
  if(status==='Rematched')return h('span',{style:{...b,width:16,height:16,border:'none',background:'#011A3C',color:'#fff',fontSize:11}},'↻');
  return h('span',{style:{...b,borderRadius:3,width:16,height:16}},'✕');
}
const statusOf=p=>p.status==='Sent'&&p.rematched?'Rematched':p.status;
const STATUS_LABEL={'Offered':'Needs match'};
const badge=s=>h('span',{style:{display:'inline-flex',alignItems:'center',gap:8,fontWeight:600,whiteSpace:'nowrap'}},shape(s),STATUS_LABEL[s]||s);
const fmtDate=d=>new Date(2026,9,12-d).toLocaleDateString('en-US',{month:'short',day:'numeric'});
// Sample referral history for the Pitt County sites (illustrative): most reliable, a few dropping, three paused, a few new
const W_=[[5,2,2,18],[6,6,25,59]],P_=[[6,1,3,28],[3,3,35,59]];
const PITT_HIST={S9:[[12,11,8,59]],S10:[[10,9,8,59]],S11:[[11,10,8,59]],S12:[[9,8,8,59]],S13:[[10,8,8,59]],S15:[[8,7,8,59]],S16:[[12,11,8,59]],S18:[[7,6,8,59]],S20:[[6,5,8,59]],S21:[[6,6,8,59]],S27:[[5,5,8,59]],
  S14:W_,S17:W_,S23:W_,S25:W_,S26:W_,S22:P_,S24:P_,S31:P_,S19:[[3,3,10,50]],S28:[[2,2,14,40]],S30:[[4,3,10,50]]};
const HSPEC={S6:[22,21,6,6],S2:[14,13,5,5],S4:[11,10,4,4],S7:[9,6,4,2],S1:[10,5,5,3],S8:[8,4,3,2],S5:[1,1,0,0,9,9],S3:[8,1,4,3,8,30]};
DATA.history=(()=>{const out=[];let n=0;
  Object.entries(HSPEC).forEach(([sid,g])=>{
    const add=(R,K,near,far)=>{const fails=new Set();for(let j=0;j<R-K;j++)fails.add(Math.min(R-1,Math.round((j+0.5)*R/(R-K))));
      for(let i=0;i<R;i++){n++;out.push({src:sid,patient:'H-'+(1000+n),daysAgo:far-Math.round(i*(far-near)/Math.max(R-1,1)),outcome:fails.has(i)?(n%2?'none':'failed'):'picked'});}};
    add(g[0],g[1],g[4]??8,g[5]??59);if(g[2])add(g[2],g[3],62,90);});
  Object.entries(PITT_HIST).forEach(([sid,list])=>list.forEach(([R,K,near,far])=>{const fails=new Set();for(let j=0;j<R-K;j++)fails.add(Math.min(R-1,Math.round((j+0.5)*R/(R-K))));
    for(let i=0;i<R;i++){n++;out.push({src:sid,patient:'H-'+(1000+n),daysAgo:far-Math.round(i*(far-near)/Math.max(R-1,1)),outcome:fails.has(i)?'failed':'picked'});}}));
  out.push({src:'S7',patient:'H-2001',daysAgo:10,outcome:'none'},{src:'S7',patient:'H-2002',daysAgo:17,outcome:'failed'});
  return out;})();
function computeHealth(P,verif,extra){
  const recs=DATA.history.concat(extra||[],P.filter(p=>p.sourceId&&p.sentAgo!=null&&p.status!=='Offered').map(p=>({src:p.sourceId,patient:p.id,daysAgo:p.sentAgo,outcome:p.status==='Picked up'?'picked':p.status==="Couldn't fill"?'failed':'pending'})));
  const out={};
  DATA.sources.forEach(s=>{
    const mine=recs.filter(x=>x.src===s.id).map(x=>({...x,res:x.outcome==='pending'?(x.daysAgo>7?'none':'pending'):x.outcome}));
    const win=mine.filter(x=>x.daysAgo<=60&&x.res!=='pending'),R=win.length,K=win.filter(x=>x.res==='picked').length,score=(K+1)/(R+2);
    const picks=mine.filter(x=>x.res==='picked').map(x=>x.daysAgo),last=picks.length?Math.min(...picks):null;
    const v=verif[s.id],since=v?win.filter(x=>x.daysAgo<v.daysAgo).length:R;
    const recent=d=>{const w=win.filter(x=>x.daysAgo<=d&&(!v||x.daysAgo<v.daysAgo)),n=w.length,k=w.filter(x=>x.res==='picked').length;return {n,k,s:(k+1)/(n+2)};};
    const p30=recent(30),w20=recent(20);
    let status=R<5?'New':(p30.n>=5&&p30.s<0.30?'Needs recheck':'Active');
    if(status==='Active'&&w20.n>=4&&w20.s<0.5)status='Watch';
    out[s.id]={R,K,score,last,v,R30:p30.n,K30:p30.k,R20:w20.n,K20:w20.k,status};});
  return out;
}
const H_TONE={'Active':['#E2F4F7','#017A8F'],'Watch':['#FFF3CC','#8A6100'],'New':['#EEF2F6','#46566B'],'Needs recheck':['#FDE8E8','#C0392B']};
function hStatus(s,count){
  const [bg,c]=H_TONE[s]||H_TONE.New;
  const b={display:'inline-flex',alignItems:'center',justifyContent:'center',width:12,height:12,borderRadius:'50%',boxSizing:'border-box',flex:'none'};
  const shape=s==='Active'?h('span',{style:{...b,background:c}}):s==='Watch'?h('span',{style:{...b,border:'2px solid '+c,background:'linear-gradient(90deg,'+c+' 50%,transparent 50%)'}}):s==='New'?h('span',{style:{...b,border:'2px solid '+c}}):
    h('span',{style:{...b,width:14,height:12,borderRadius:0,background:c,clipPath:'polygon(50% 0,100% 100%,0 100%)',color:'#fff',fontSize:8,fontWeight:800,alignItems:'flex-end',lineHeight:1.4}},'!');
  const chip=h('span',{style:{display:'inline-flex',alignItems:'center',justifyContent:'center',width:26,height:26,borderRadius:8,background:bg,flex:'none'}},shape);
  return h('span',{style:{display:'inline-flex',alignItems:'center',gap:8,fontWeight:600,whiteSpace:'nowrap',color:'#011A3C'}},chip,s,count!=null?h('span',{style:{fontWeight:500,color:'#5F6E82'}},'· '+count):null);
}
function qrMatrix(text){
  const size=21,bytes=Array.from(new TextEncoder().encode(text)),bits=[];
  const put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1);};
  put(4,4);put(bytes.length,8);bytes.forEach(b=>put(b,8));
  put(0,Math.min(4,152-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8){let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i+j];data.push(v);}
  for(let p=0xEC;data.length<19;p^=0xEC^0x11)data.push(p);
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z;};
  const deg=7,div=new Array(deg).fill(0);div[deg-1]=1;let root=1;
  for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){div[j]=mul(div[j],root);if(j+1<deg)div[j]^=div[j+1];}root=mul(root,2);}
  const ec=new Array(deg).fill(0);
  data.forEach(b=>{const f=b^ec.shift();ec.push(0);for(let i=0;i<deg;i++)ec[i]^=mul(div[i],f);});
  const all=data.concat(ec);
  const M=[...Array(size)].map(()=>Array(size).fill(false)),F=[...Array(size)].map(()=>Array(size).fill(false));
  const set=(x,y,d)=>{M[y][x]=d;F[y][x]=true;};
  for(let i=0;i<size;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  [[3,3],[size-4,3],[3,size-4]].forEach(([cx,cy])=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=size||y>=size)continue;const d=Math.max(Math.abs(dx),Math.abs(dy));set(x,y,d!==2&&d!==4);}});
  const fd=1<<3;let rem=fd;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);
  const fb=((fd<<10)|rem)^0x5412,bit=i=>((fb>>>i)&1)===1;
  for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
  for(let i=9;i<15;i++)set(14-i,8,bit(i));
  for(let i=0;i<8;i++)set(size-1-i,8,bit(i));
  for(let i=8;i<15;i++)set(8,size-15+i,bit(i));
  set(8,size-8,true);
  let k=0;
  for(let right=size-1;right>=1;right-=2){if(right===6)right=5;
    for(let v=0;v<size;v++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-v:v;
      if(!F[y][x]&&k<all.length*8){M[y][x]=((all[k>>>3]>>>(7-(k&7)))&1)===1;k++;}}}
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&(x+y)%2===0)M[y][x]=!M[y][x];
  return M;
}
function qrSvg(text){
  const M=qrMatrix(text);let d='';
  M.forEach((row,y)=>row.forEach((on,x)=>{if(on)d+=`M${x+4} ${y+4}h1v1h-1z`;}));
  return h('svg',{viewBox:'0 0 29 29',width:'100%',style:{display:'block'},shapeRendering:'crispEdges'},[h('rect',{key:'b',width:29,height:29,fill:'#fff'}),h('path',{key:'p',d,fill:'#000'})]);
}

export { shape, statusOf, STATUS_LABEL, badge, fmtDate, W_, PITT_HIST, HSPEC, computeHealth, H_TONE, hStatus, qrMatrix, qrSvg };
