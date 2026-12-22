// Sample data and matching constants, copied from the TrueMatch prototype. All patients and numbers are made up.
import React from "react";

const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const FULL={Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};
const ACC='#017A8F';
const LK='low potassium',LP='low phosphorus',LS='low sodium';
const DATA={
  targets:[{name:'Potassium',unit:'mEq/L',lo:3.5,hi:5.0},{name:'Phosphorus',unit:'mg/dL',lo:3.5,hi:5.5},{name:'Albumin',unit:'g/dL',lo:3.5,hi:5.0}],
  patients:[
    {id:'P-101',first:'Denise',code:'R-4821',days:['Mon','Wed','Fri'],limits:[LK,LP],pref:'pickup',status:'Offered',sentAgo:null,sourceId:null,failed:[],labs:[[5.8,6.4,3.2],[5.3,5.9,3.4],[4.8,5.3,3.6]]},
    {id:'P-102',first:'Marcus',code:'R-3307',days:['Tue','Thu','Sat'],limits:[LS,LK],pref:'delivery',status:"Couldn't fill",sentAgo:6,sourceId:'S6',failed:['S6'],labs:[[5.4,5.9,3.4],[5.5,6.0,3.3],[5.6,6.1,3.3]]},
    {id:'P-103',first:'Linda',code:'R-5590',days:['Mon','Wed','Fri'],limits:[LS,LP],pref:'pickup',status:'Picked up',sentAgo:14,sourceId:'S7',failed:[],labs:[[5.2,6.0,3.3],[5.0,5.8,3.4],[4.9,5.7,3.5]]},
    {id:'P-104',first:'Robert',code:'R-6142',days:['Tue','Thu','Sat'],limits:[LK],pref:'delivery',status:'Sent',sentAgo:2,sourceId:'S6',failed:[],labs:[[5.9,5.8,3.1],null,null]},
    {id:'P-105',first:'Angela',code:'R-2768',days:['Mon','Wed','Fri'],limits:[LS,LP],pref:'pickup',status:'Sent',sentAgo:5,sourceId:'S7',failed:[],labs:[[5.3,6.2,3.4],null,null]},
    {id:'P-106',first:'James',code:'R-1935',days:['Mon','Wed','Fri'],limits:[LK],pref:'pickup',status:'Picked up',sentAgo:16,sourceId:'S4',failed:[],labs:[[5.6,6.0,3.3],[5.1,5.6,3.4],[4.7,5.2,3.6]]},
    {id:'P-107',first:'Gloria',code:'R-7204',days:['Tue','Thu','Sat'],limits:[LK,LP],pref:'pickup',status:'Picked up',sentAgo:15,sourceId:'S6',failed:[],labs:[[5.5,6.1,3.4],[5.2,5.7,3.5],[4.9,5.4,3.7]]},
    {id:'P-108',first:'Terrence',code:'R-4417',days:['Mon','Wed','Fri'],limits:[LS],pref:'pickup',status:'Sent',sentAgo:1,sourceId:'S8',failed:[],labs:[[5.4,5.9,3.4],null,null]},
    {id:'P-109',first:'Patricia',code:'R-8853',days:['Tue','Thu','Sat'],limits:[LS,LP],pref:'delivery',status:'Picked up',sentAgo:18,sourceId:'S5',failed:[],labs:[[5.0,6.3,3.2],[4.9,6.0,3.3],[4.8,5.8,3.4]]},
    {id:'P-110',first:'Willie',code:'R-3062',days:['Mon','Wed','Fri'],limits:[LK,LS],pref:'pickup',status:'Picked up',sentAgo:13,sourceId:'S8',failed:[],labs:[[5.7,5.6,3.5],[5.3,5.4,3.6],[4.9,5.1,3.7]]},
    {id:'P-111',first:'Dorothy',code:'R-6690',days:['Tue','Thu','Sat'],limits:[LP],pref:'delivery',status:'Sent',sentAgo:4,sourceId:'S6',failed:[],labs:[[5.6,6.3,3.2],null,null]},
    {id:'P-112',first:'Harold',code:'R-2519',days:['Mon','Wed','Fri'],limits:[LK,LP],pref:'delivery',status:'Offered',sentAgo:null,sourceId:null,failed:[],labs:[[5.8,6.0,3.3],null,null]},
    {id:'P-113',first:'Shirley',code:'R-9146',days:['Tue','Thu','Sat'],limits:[LS],pref:'pickup',status:'Picked up',sentAgo:20,sourceId:'S1',failed:[],labs:[[5.1,5.9,3.6],[4.9,5.6,3.7],[4.7,5.3,3.8]]},
    {id:'P-114',first:'Curtis',code:'R-5378',days:['Mon','Wed','Fri'],limits:[LP],pref:'pickup',status:"Couldn't fill",sentAgo:4,sourceId:'S7',failed:['S7'],labs:[[5.2,5.8,3.4],[5.3,6.0,3.3],[5.4,6.2,3.2]]},
    {id:'P-115',first:'Brenda',code:'R-7781',days:['Tue','Thu','Sat'],limits:[LK],pref:'delivery',status:'Picked up',sentAgo:17,sourceId:'S6',failed:[],labs:[[6.0,5.4,3.3],[5.4,5.3,3.5],[4.9,5.2,3.6]]},
    {id:'P-116',first:'Earl',code:'R-1408',days:['Mon','Wed','Fri'],limits:[LS,LK],pref:'delivery',status:'Sent',sentAgo:2,sourceId:'S6',failed:[],labs:[[5.5,5.7,3.4],null,null]},
    {id:'P-117',first:'Yvonne',code:'R-6023',days:['Tue','Thu','Sat'],limits:[LS,LK,LP],pref:'pickup',status:'Picked up',sentAgo:14,sourceId:'S6',failed:[],labs:[[5.9,6.5,3.0],[5.5,6.1,3.2],[5.2,5.8,3.3]]},
    {id:'P-118',first:'Calvin',code:'R-8297',days:['Mon','Wed','Fri'],limits:[LK,LP],pref:'pickup',status:'Offered',sentAgo:null,sourceId:null,failed:[],labs:[[6.1,6.6,3.1],null,null]},
    {id:'P-119',first:'Rosa',code:'R-3654',days:['Tue','Thu','Sat'],limits:[LS,LP],pref:'pickup',status:'Picked up',sentAgo:12,sourceId:'S1',failed:[],labs:[[5.3,6.1,3.5],[5.0,5.7,3.6],[4.8,5.4,3.7]]},
    {id:'P-120',first:'Leon',code:'R-4960',days:['Mon','Wed','Fri'],limits:[LP,LS],pref:'pickup',status:'Sent',sentAgo:6,sourceId:'S7',failed:[],labs:[[5.2,6.4,3.3],null,null]}
  ],
  sources:[
    {id:'S1',name:'Edgecombe County Health Dept. Pantry',addr:'122 E. St. James St., Tarboro',open:['Mon','Tue','Wed','Thu'],mode:'pickup',hours:'8 am–5 pm',kind:'pantry',tags:[LS,LP,LK]},
    {id:'S2',name:'Homestyle Direct',addr:'Ships to your home',open:['Mon','Tue','Thu','Sat'],mode:'delivery',hours:'by 6 pm',kind:'renal',elig:'Needs a Medicaid or Medicare meal benefit',tags:[LK,LP,LS]},
    {id:'S3',name:'Ripe for Revival Mobile Market – Tarboro',addr:'400 Hope Lodge St., Tarboro',open:['Wed'],mode:'pickup',hours:'3–4:30 pm',kind:'fresh',tags:[LS,LP]},
    {id:'S4',name:'Living Waters Ministries of Pinetops',addr:'Pinetops',open:['Sat'],openText:'1st & 3rd Sat',mode:'pickup',hours:'9 am–12 pm',kind:'pantry',tags:[LK,LP]},
    {id:'S5',name:'Meals on Wheels of Rocky Mount',addr:'153 N. Church St., Rocky Mount',open:['Mon','Tue','Wed','Thu','Fri'],mode:'delivery',hours:'11 am–1 pm',kind:'meals',elig:'For homebound adults 60+',tags:[LS,LP]},
    {id:'S6',name:"Mom's Meals",addr:'Ships to your home',open:['Mon','Tue','Wed','Thu','Fri','Sat'],mode:'delivery',hours:'by 8 pm',kind:'renal',elig:'Needs a Medicaid or Medicare meal benefit',tags:[LK,LP,LS]},
    {id:'S7',name:'Ripe for Revival Mobile Market – Basset Center',addr:'Basset Center parking lot, Rocky Mount',open:['Thu'],mode:'pickup',hours:'3–4:30 pm',kind:'fresh',tags:[LS,LP,LK]},
    {id:'S8',name:'Hobgood Citizens Group',addr:'Hobgood',open:['Mon','Tue','Wed','Thu'],mode:'pickup',hours:'3–6 pm',kind:'pantry',tags:[LS,LK]},
    // Pitt County: the 23 sites on Pitt County's food resources page (Greenville Branch Referral Network, updated June 2026)
    {id:'S9',name:'Catholic Charities',addr:'1746 Union St, Greenville',open:['Tue'],openText:'Tuesdays',mode:'pickup',hours:'10 am–12 pm & 1–3:30 pm',kind:'pantry',elig:'One visit per 30 days · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S10',name:'Emmanuel Community FWB',addr:'3501 Speight Seed Farm Rd, Winterville',open:['Tue','Fri'],openText:'Tuesdays and Fridays',mode:'pickup',hours:'12:30–1:30 pm',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S11',name:'Grifton Missions Ministries',addr:'6499 Highland Blvd, Grifton',open:['Mon','Thu'],openText:'Mondays and Thursdays',mode:'pickup',hours:'9:30 am–3 pm',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S12',name:'JOY Soup Kitchen',addr:'700 Albemarle Ave, Greenville',open:['Mon','Tue','Wed','Thu','Fri'],openText:'Weekdays',mode:'pickup',hours:'Lunch 10:30 am–12:30 pm weekdays; dinner 5–6 pm Mon–Thu',kind:'meals',elig:'Serves meals, not groceries · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S13',name:'Paradise Christian Center',addr:'908 W. Star St, Greenville',open:['Tue'],openText:'Tuesdays',mode:'pickup',hours:'11:30 am–12:30 pm; line starts 9:30 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S14',name:'Pentecostal Temple',addr:'2753 W. 5th St, Greenville',open:['Thu'],openText:'Thursdays',mode:'pickup',hours:'2 pm',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S15',name:'St. Paul\'s Episcopal Church',addr:'401 E. 4th St, Greenville',open:['Thu'],openText:'Thursdays',mode:'pickup',hours:'1–3 pm',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S16',name:'The Anointed One\'s Church',addr:'4271 N. Edge Rd, Ayden',open:['Mon','Tue','Thu','Fri','Sat'],openText:'Mon, Tue, Fri weekly · 1st Thu · 1st, 3rd & 4th Sat',mode:'pickup',hours:'11:30 am–12:15 pm (Thu 1–3 pm, Sat 9–11 am)',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S17',name:'Word of Truth Anointed Ministries',addr:'7227 Stantonsburg Rd, Farmville',open:['Fri'],openText:'Fridays',mode:'pickup',hours:'1–6 pm',kind:'pantry',elig:'By appointment · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S18',name:'Zion Chapel Food Pantry',addr:'377 Planters St, Ayden',open:['Wed'],openText:'Wednesdays',mode:'pickup',hours:'10 am–12 pm',kind:'pantry',elig:'By appointment · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S19',name:'Antioch United Holy Church',addr:'2659 Railroad St, Bell Arthur',open:['Fri'],openText:'4th Fri',mode:'pickup',hours:'9 am',kind:'pantry',elig:'By appointment · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S20',name:'Bread of Life Gospel Tabernacle',addr:'406 Cannon Blvd, Grifton',open:['Thu'],openText:'4th Thu',mode:'pickup',hours:'6–10 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S21',name:'Greater Judah Corporation',addr:'2047 South Park Dr, Winterville',open:['Tue'],openText:'1st & 3rd Tue',mode:'pickup',hours:'12–2 pm',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S22',name:'Joseph Provisions',addr:'703 Howell St, Greenville',open:['Sat'],openText:'3rd Sat',mode:'pickup',hours:'10 am–12 pm',kind:'pantry',elig:'By appointment · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S23',name:'Koinonia Christian Center',addr:'1405 SW Greenville Blvd, Greenville',open:['Tue','Wed'],openText:'2nd Tue & 4th Wed',mode:'pickup',hours:'2nd Tue 12–2:30 pm; 4th Wed 7:30–9 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S24',name:'Kingdom Care, Inc.',addr:'1701 Stanton Mill Rd, Greenville',open:['Sat'],openText:'3rd Sat',mode:'pickup',hours:'10 am–12 pm',kind:'pantry',elig:'By appointment · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S25',name:'Memorial Baptist Church',addr:'1510 Greenville Blvd, Greenville',open:['Tue'],openText:'2nd & 4th Tue',mode:'pickup',hours:'1–2 pm',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S26',name:'Philippi Church of Christ',addr:'3760 Philippi Dr, Greenville',open:['Wed'],openText:'2nd & 3rd Wed',mode:'pickup',hours:'9–11 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S27',name:'Salem United Methodist Church',addr:'785 McDonald St, Simpson',open:['Sat'],openText:'1st & 3rd Sat',mode:'pickup',hours:'9–11 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S28',name:'St. James UMC',addr:'2006 E. 6th St, Greenville',open:['Sat'],openText:'2nd & 4th Sat (1st & 3rd in Nov–Dec)',mode:'pickup',hours:'8:45–9:30 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S29',name:'St. Peter\'s Catholic Church',addr:'2700 E. 4th St, Greenville',open:[],openText:'Set dates only',mode:'pickup',hours:'11 am–12 pm on listed dates (last listed: Mar 19)',kind:'pantry',elig:'Pitt County ID required · schedule needs checking · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S30',name:'St. Peter\'s Development Center',addr:'1295 E. Mumford Rd, Greenville',open:['Sat'],openText:'2nd & 4th Sat',mode:'pickup',hours:'9–11 am',kind:'pantry',elig:'Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'},
    {id:'S31',name:'Stanton Mill Rd. Community Outreach',addr:'1251 Fleming School Rd, Greenville',open:['Fri'],openText:'4th Fri',mode:'pickup',hours:'5–7 pm',kind:'pantry',elig:'By appointment · Food on hand not confirmed yet',tags:[LK,LP,LS],county:'Pitt'}
  ],
  foods:{
    [LK]:{choose:['apples','berries','cabbage','white rice'],skip:['potatoes','bananas','tomatoes']},
    [LP]:{choose:['white rice','fresh chicken or fish'],skip:['dried beans','processed cheese','deli meats','dark colas','canned soups']},
    'fluid limit':{choose:['ice chips','frozen grapes','cucumber'],skip:['soups','popsicles','gelatin','watermelon']},
    'diabetes-friendly':{choose:['unsweetened cereals','fresh berries','lean chicken'],skip:['regular soda','sweet tea','candy','white bread']},
    [LS]:{choose:['fresh chicken or fish','green beans','unsalted crackers'],skip:['canned soups','deli meats','frozen dinners','salty snacks']}
  },
  cohort:{n:125,otherSent:0,otherConfirmed:0,medianDays:2,labsOtherBack:0,labsOtherTotal:0,tmPerPatient:30,tmMonths:3,
    prior:{stays:58,er:75,missed:113},enrolled:{stays:50,er:64,missed:90},comparison:{stays:56,er:73,missed:110}}
};
const ZIPS={'27886':{town:'Tarboro',lat:35.90,lon:-77.53},'27801':{town:'Rocky Mount',lat:35.95,lon:-77.78},'27804':{town:'Rocky Mount',lat:35.98,lon:-77.85},'27864':{town:'Pinetops',lat:35.79,lon:-77.64},'27843':{town:'Hobgood',lat:36.03,lon:-77.40},'27819':{town:'Conetoe',lat:35.82,lon:-77.46},'27881':{town:'Speed',lat:35.97,lon:-77.44},'27852':{town:'Macclesfield',lat:35.75,lon:-77.67},'27809':{town:'Battleboro',lat:36.04,lon:-77.75},'27834':{town:'Greenville',lat:35.62,lon:-77.38},'27858':{town:'Greenville',lat:35.58,lon:-77.33},'28590':{town:'Winterville',lat:35.53,lon:-77.40},'28530':{town:'Grifton',lat:35.37,lon:-77.44},'28513':{town:'Ayden',lat:35.47,lon:-77.42},'27828':{town:'Farmville',lat:35.60,lon:-77.59},'27811':{town:'Bell Arthur',lat:35.59,lon:-77.51},'27879':{town:'Simpson',lat:35.57,lon:-77.28}};
const MAX_MILES=25;
const PZ={'P-101':'27886','P-102':'27801','P-103':'27801','P-104':'27886','P-105':'27804','P-106':'27864','P-107':'27819','P-108':'27843','P-109':'27804','P-110':'27881','P-111':'27852','P-112':'27809','P-113':'27886','P-114':'27801','P-115':'27864','P-116':'27843','P-117':'27819','P-118':'27852','P-119':'27886','P-120':'27804'};
const SZ={S9:{zip:'27834'},S10:{zip:'28590'},S11:{zip:'28530'},S12:{zip:'27834'},S13:{zip:'27834'},S14:{zip:'27834'},S15:{zip:'27858'},S16:{zip:'28513'},S17:{zip:'27828'},S18:{zip:'28513'},S19:{zip:'27811'},S20:{zip:'28530'},S21:{zip:'28590'},S22:{zip:'27834'},S23:{zip:'27858'},S24:{zip:'27834'},S25:{zip:'27858'},S26:{zip:'27834'},S27:{zip:'27879'},S28:{zip:'27858'},S29:{zip:'27858'},S30:{zip:'27834'},S31:{zip:'27834'},S1:{zip:'27886'},S3:{zip:'27886'},S4:{zip:'27864'},S5:{zip:'27804',deliverZips:['27801','27803','27804']},S7:{zip:'27801'},S8:{zip:'27843'}};
const LAST_NAMES={'P-101':'Carter','P-102':'Bell','P-103':'Howard','P-104':'Pittman','P-105':'Speight','P-106':'Battle','P-107':'Knight','P-108':'Bullock','P-109':'Whitaker','P-110':'Joyner','P-111':'Staton','P-112':'Barnes','P-113':'Mayo','P-114':'Wiggins','P-115':'Lynch','P-116':'Dancy','P-117':'Hines','P-118':'Moye','P-119':'Ruffin','P-120':'Pender'};
const HAS_BENEFIT=['P-102','P-104','P-107','P-111','P-112','P-115','P-116','P-117'];
const TODAY_D=12;
const PANTRY_KINDS=['pantry','fresh'];
const HAVE_ITEMS=['Fresh produce','Chicken, turkey or fish','Eggs','White rice, pasta or bread','No-salt-added canned goods','Unsalted crackers or snacks'];
const HAVE_HINTS={'Fresh produce':'like apples, berries, cabbage, green beans, peppers','Chicken, turkey or fish':'fresh or frozen, not processed','White rice, pasta or bread':'white, not whole grain'};
const LBS_CATS=[{k:'meat',t:'Meat & poultry',hint:'chicken, pork, fish'},{k:'produce',t:'Produce',hint:'potatoes, apples, greens'},{k:'bread',t:'Bread & bakery',hint:''},{k:'dairy',t:'Dairy & eggs',hint:''},{k:'frozen',t:'Frozen',hint:''},{k:'dry',t:'Dry & canned goods',hint:'rice, pasta, canned vegetables'},{k:'nonfood',t:'Non-food items',hint:'diapers, soap, paper goods'}];
const LBS_HIST={S1:{meat:110,produce:260,bread:90,dairy:45,frozen:30,dry:340,nonfood:20},S3:{produce:420},S4:{meat:60,produce:120,bread:55,dry:180},S7:{produce:380,dairy:35},S8:{meat:40,produce:90,bread:70,dry:150,nonfood:15}};
const VNAMES=['Mary Johnson','Tasha Williams','Gary Brown','Lorraine Davis','Kevin Moore','Annie Taylor','Roy Thomas','Bettye Jackson','Darnell White','Carol Harris','Jerome Martin','Edna Thompson','Luis Garcia','Faye Robinson','Otis Clark','Wanda Lewis','Tony Walker','Hattie Hall','Ray Allen','Monique Young','Frank King','Pearl Wright','Andre Scott','Iris Green','Carl Baker','Gail Adams','Hector Nelson','Joyce Hill','Larry Campbell','Ruby Mitchell','Sam Roberts','Vera Carter','Will Phillips','Opal Evans','Dale Turner'];
const VDAYS=[1,2,3,5,6,7,8,9];
function seedVisitors(){const out={};['S1','S3','S4','S7','S8'].forEach((sid,i)=>{out[sid]=[];for(let k=0;k<7;k++){const n=(i*7+k)%VNAMES.length;
  const visits=[VDAYS[(k+i)%8]];if(k%2===0)visits.push(VDAYS[(k+i+3)%8]);if(k%3===0)visits.push(VDAYS[(k+i+5)%8]);if(k===1||k===4)visits.push(TODAY_D);
  out[sid].push({id:sid+'-v'+k,name:VNAMES[n],phone:'252-555-0'+(110+i*10+k),size:1+((k*7+i*3)%5),visits:visits.filter((d,j,a)=>a.indexOf(d)===j).sort((a,b)=>a-b)});}});return out;}
// Foods to choose: each lists the limits it is fine for. A patient sees only foods that fit ALL their limits, about 10, balanced across groups.
const ALL3=[LK,LP,LS];
const FOOD_POOL=[
  {t:'apples',g:'fv',ok:ALL3},{t:'berries',g:'fv',ok:ALL3},{t:'cabbage',g:'fv',ok:ALL3},{t:'green beans',g:'fv',ok:ALL3},
  {t:'grapes',g:'fv',ok:ALL3},{t:'canned pears or peaches, drained',g:'fv',ok:ALL3,no:['diabetes-friendly']},{t:'pineapple',g:'fv',ok:ALL3},
  {t:'green or red peppers',g:'fv',ok:ALL3},{t:'onions',g:'fv',ok:ALL3},{t:'cauliflower',g:'fv',ok:ALL3},{t:'cucumbers',g:'fv',ok:ALL3},{t:'lettuce',g:'fv',ok:ALL3},
  {t:'frozen vegetables, no sauce',g:'fv',ok:[LP,LS]},{t:'no-salt-added canned vegetables',g:'fv',ok:[LP,LS]},
  {t:'fresh chicken or fish',g:'pr',ok:ALL3},{t:'eggs',g:'pr',ok:ALL3},{t:'fresh or frozen turkey',g:'pr',ok:ALL3},
  {t:'white rice',g:'gr',ok:ALL3},{t:'white pasta',g:'gr',ok:ALL3},{t:'white bread',g:'gr',ok:[LK,LP],no:['diabetes-friendly']},{t:'rice cereal or corn flakes',g:'gr',ok:[LK,LP],no:['diabetes-friendly']},
  {t:'unsalted crackers',g:'sn',ok:ALL3}];
const FOOD_G={};FOOD_POOL.forEach(f=>FOOD_G[f.t]=f.g);
const FOOD_QUOTA={fv:4,pr:3,gr:2,sn:1};
function chooseFor(limits,seed){
  const rot=(arr,k)=>arr.length?arr.slice(k%arr.length).concat(arr.slice(0,k%arr.length)):arr;const n=seed||0;
  const core=limits.filter(l=>ALL3.includes(l)),other=limits.filter(l=>!ALL3.includes(l));
  const skipOther=new Set([].concat(...other.map(l=>((DATA.foods[l]||{}).skip||[]))));
  const fit=FOOD_POOL.filter(f=>core.every(l=>f.ok.includes(l))&&!(f.no||[]).some(l=>other.includes(l))&&!skipOther.has(f.t));
  const out=[];Object.keys(FOOD_QUOTA).forEach((g,gi)=>rot(fit.filter(f=>f.g===g),g==='fv'?n:g==='gr'?n>>2:0).slice(0,FOOD_QUOTA[g]).forEach(f=>out.push(f.t)));
  fit.forEach(f=>{if(out.length<10&&!out.includes(f.t))out.push(f.t);});
  other.forEach(l=>((DATA.foods[l]||{}).choose||[]).forEach(t=>{if(out.length<12&&!out.some(o=>t.includes(o)||o.includes(t)))out.push(t);}));
  return out;
}
const siteCode=sv=>{const w=(sv.name.replace(/[^A-Za-z ]/g,' ').split(/\s+/).find(x=>x.length>=3&&!/^(the|of|and|inc)$/i.test(x))||'SITE').slice(0,5).toUpperCase();const n=parseInt(sv.id.replace(/\D/g,''),10)||1;return w+'-'+(1000+(n*7919)%9000);};
const sitePin0=sv=>{const n=parseInt(sv.id.replace(/\D/g,''),10)||1;return String(1000+(n*4271)%9000);};
const patPhone=pp=>'(252) 555-0'+String(100+(parseInt(pp.id.slice(2),10)%900)).padStart(3,'0');
const SURVEY=[
  {k:'get',q:'How easy was getting the food?',head:'Getting the food',opts:['Easy','Manageable','Hard']},
  {k:'cook',q:'How was cooking it?',head:'Cooking it',opts:['Easy to make','Some of it was hard to make','Too hard to make',"It didn't need cooking"]},
  {k:'diet',q:'Did the food help you eat for your health?',head:'Helped their diet',opts:['Yes, a lot','Some','Not really']},
  {k:'who',q:'Who did this food help?',head:'Who it helped',opts:['Just me','Me and others','Just others']}];
const SHARES_LIST=['P-102','P-104','P-107','P-109','P-111','P-113','P-115','P-116','P-117'];
// ---- Pilot roster: 105 more sample patients (P-121 to P-225), generated the same way every time ----
const GEN_IDWG={};
(()=>{let seed=125;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
  const pick=a=>a[Math.floor(rnd()*a.length)];const r1=(lo,hi)=>Math.round((lo+rnd()*(hi-lo))*10)/10;
  const FN=['Alice','Bernard','Cynthia','Darryl','Ella','Floyd','Geneva','Herbert','Irene','Jesse','Katherine','Lamont','Mildred','Nathaniel','Ophelia','Percy','Queen','Reginald','Sylvia','Tyrone','Ursula','Vernon','Wilma','Alfred','Beatrice','Clarence','Delores','Eugene','Frances','Gerald','Hazel','Isaac','Joyce','Kenneth','Lillian','Marvin','Nellie','Oscar','Priscilla','Raymond','Sadie','Theodore','Viola','Walter','Annette','Barbara','Cedric','Dianne','Ernest','Felicia','Grady','Helen','Ivory','Jackie','Lula','Melvin','Norma','Odell','Phyllis','Ronald','Sharon','Thelma','Vincent','Wendell'];
  const LN=['Armstrong','Bryant','Cobb','Daniels','Edmonds','Fields','Gaskins','Harrell','Ingram','Jenkins','Keel','Lassiter','McNair','Newsome','Outlaw','Parker','Quinn','Respass','Sessoms','Tillery','Vick','Ward','Atkinson','Boone','Cherry','Dixon','Everett','Faison','Gay','Hardy','Ivey','Jones','Kearney','Lucas','Mobley','Nobles','Overton','Pitt','Rawls','Sharpe','Taylor','Underwood','Vines','Wooten','Barnhill','Coley','Draughn','Exum','Farmer','Griffin','Holloway','Joyner','Kornegay','Lewis','Manning','Norville','Perry','Riddick','Smallwood','Thorne','Upchurch','Whitley'];
  const used=new Set(DATA.patients.map(p=>p.first+' '+LAST_NAMES[p.id])),codes=new Set(DATA.patients.map(p=>p.code));
  const zips=['27886','27801','27804','27864','27843','27819','27881','27852','27809'];
  const pittZips=['27834','27834','27858','27858','28590','28513','28530','27828'];
  const pittPickup=['S9','S10','S11','S13','S14','S15','S16','S17','S18'];
  const pickupSrc=['S1','S4','S8'],delivSrc=['S5','S6'];
  const T=DATA.targets;
  const inR=(i)=>r1(T[i].lo+0.2,T[i].hi-0.2),outHi=(i)=>r1(T[i].hi+0.2,T[i].hi+1.1),albLo=()=>r1(2.9,3.4);
  for(let k=0;k<105;k++){
    const id='P-'+(121+k);let first,last;do{first=pick(FN);last=pick(LN);}while(used.has(first+' '+last));used.add(first+' '+last);
    let code;do{code='R-'+(1000+Math.floor(rnd()*9000));}while(codes.has(code));codes.add(code);
    const days=rnd()<0.5?['Mon','Wed','Fri']:['Tue','Thu','Sat'];
    const lim=[LK,LP,LS].filter(()=>rnd()<0.55);if(!lim.length)lim.push(pick([LK,LP,LS]));
    const pref=rnd()<0.7?'pickup':'delivery';
    const u=rnd();const status=u<0.66?'Picked up':u<0.82?'Sent':'Offered';
    const sentAgo=status==='Picked up'?31+Math.floor(rnd()*29):status==='Sent'?Math.floor(rnd()*3):null;
    const inPitt=k%5<2;const sourceId=status==='Offered'?null:inPitt?(pref==='pickup'?pick(pittPickup):'S6'):pick(pref==='pickup'?pickupSrc:delivSrc);
    const base=[outHi(0),outHi(1),albLo()];
    let labs;
    if(status!=='Picked up')labs=[base,null,null];
    else{const roll=rnd();
      if(roll<0.08){labs=[base,base.map((v,i)=>i===2?r1(v-0.1,v):r1(v+0.1,v+0.2)),base.map((v,i)=>i===2?r1(v-0.2,v-0.1):r1(v+0.2,v+0.4))];} // drifting
      else if(roll<0.55){const a=[inR(0),inR(1),r1(3.5,3.9)];labs=[base,base.map((v,i)=>Math.round((v+a[i])/2*10)/10),a];} // back in range
      else{const a=base.map((v,i)=>i===2?r1(v,v+0.2):r1(v-0.4,v-0.1));labs=[base,base.map((v,i)=>Math.round((v+a[i])/2*10)/10),a];}} // better, not yet in range
    const wb=r1(3.0,4.3),wa=status==='Picked up'?(rnd()<0.07?r1(3.2,3.8):r1(2.3,3.0)):null;GEN_IDWG[id]=[wb,wa];
    DATA.patients.push({id,first,code,days,limits:lim,pref,status,sentAgo,sourceId,failed:[],labs});
    PZ[id]=inPitt?pick(pittZips):pick(zips);LAST_NAMES[id]=last;
    if(pref==='delivery'&&rnd()<0.45)HAS_BENEFIT.push(id);
    if(rnd()<0.4)SHARES_LIST.push(id);
  }})();
DATA.patients.forEach(p=>{p.last=LAST_NAMES[p.id];p.full=p.first+' '+p.last;p.zip=PZ[p.id];p.benefit=HAS_BENEFIT.includes(p.id);p.share=true;});
DATA.sources.forEach(s=>Object.assign(s,SZ[s.id]||{}));
const BASE_SRC_N=DATA.sources.length;
const PITT_ZIPS=['27834','27858','28590','28530','28513','27828','27811','27879'];
const DAY_WORDS={Mon:/\bmon(day)?s?\b/i,Tue:/\btue(s|sday)?s?\b/i,Wed:/\bwed(nesday)?s?\b/i,Thu:/\bthu(r|rs|rsday)?s?\b/i,Fri:/\bfri(day)?s?\b/i,Sat:/\bsat(urday)?s?\b/i,Sun:/\bsun(day)?s?\b/i};
const daysFrom=t=>{t=t||'';if(/weekdays|mon\s*[–-]\s*fri/i.test(t))return ['Mon','Tue','Wed','Thu','Fri'];return DAYS.filter(d=>DAY_WORDS[d].test(t));};
const LIST_SAMPLE=[{name:'Catholic Charities',city:'Greenville',hours:'Tuesdays 10–12 & 1–3:30'},{name:'JOY Soup Kitchen',city:'Greenville',hours:'Weekday lunch'},
  {name:'Riverside Community Food Closet',city:'Greenville',hours:'Wednesdays 4–6 pm'},{name:'New Hope Fellowship Pantry',city:'Winterville',hours:'2nd Saturday 9–11 am'},
  {name:'Eastside Senior Lunch Program',city:'Greenville',hours:'Weekdays 11:30–12:30'},{name:'Bethany Outreach Food Shelf',city:'Ayden',hours:'Thursdays 1–3 pm'},
  {name:'Farmville Community Table',city:'Farmville',hours:'Mondays 5–6:30 pm'},{name:'Grace Street Mobile Market',city:'Greenville',hours:'Fridays 3–5 pm'}];
const KIND_OPTS=[['pantry','Food pantry'],['fresh','Fresh food market'],['meals','Hot meals'],['renal','Renal meal delivery']];
const SURVEY_SEED=(()=>{const out={};let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
  const w=(opts,ws)=>{let x=rnd()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<opts.length;i++){x-=ws[i];if(x<0)return opts[i];}return opts[opts.length-1];};
  DATA.patients.filter(p=>p.status==='Picked up').forEach(p=>{if(rnd()<0.42)out[p.id]={get:w(SURVEY[0].opts,[5,4,1]),cook:w(SURVEY[1].opts,[5,2,1,2]),diet:w(SURVEY[2].opts,[6,3,1]),who:w(SURVEY[3].opts,[5,4,1])};});
  return out;})();
const miles=(a,b)=>{const A=ZIPS[a],B=ZIPS[b];if(!A||!B)return null;return Math.max(1,Math.round(Math.hypot((A.lat-B.lat)*69,(A.lon-B.lon)*55.8)));};
const h=React.createElement;
const KIND={renal:'Renal menu',fresh:'Fresh food · use Choose/Skip',pantry:'Pantry · use Choose/Skip',meals:'Hot meals · ask about diet'};
const ALL_LIMITS=[LK,LP,LS,'fluid limit','diabetes-friendly'];
const INFO_LIMITS=['fluid limit','diabetes-friendly'];
const RECIPES=[
  {id:'r1',name:'Egg and cabbage fried rice',time:'20 min',how:'Stovetop',fits:ALL_LIMITS,
    ing:['2 cups cooked white rice','2 eggs','2 cups shredded cabbage','1 tbsp vegetable oil','½ tsp garlic powder','Black pepper'],
    steps:['Heat the oil in a big pan over medium heat.','Cook the cabbage about 5 minutes, until soft.','Push the cabbage to one side. Scramble the eggs in the pan.','Stir in the rice, garlic powder and pepper. Cook until hot.'],
    tip:'Leave out soy sauce. It has a lot of salt.'},
  {id:'r2',name:'Chicken, rice and green beans',time:'15 min',how:'Stovetop',fits:ALL_LIMITS,
    ing:['1 can chicken (5 oz)','1 can green beans','2 cups cooked white rice','1 tbsp oil or butter','½ tsp garlic powder','½ tsp onion powder','Lemon juice, if you have it'],
    steps:['Drain the chicken and green beans. Rinse both under the tap.','Heat the oil in a pan. Add the chicken and green beans.','Add the garlic and onion powder. Cook 5 minutes.','Serve over rice. Squeeze a little lemon on top.'],
    tip:'Rinsing canned food washes off some of the salt.'},
  {id:'r3',name:'Chicken salad on crackers',time:'10 min',how:'No stove',fits:ALL_LIMITS,
    ing:['1 can chicken (5 oz)','2 tbsp mayonnaise','1 apple, chopped small','Unsalted crackers'],
    steps:['Drain and rinse the chicken. Break it up with a fork.','Mix in the mayonnaise and apple.','Spoon onto crackers.'],
    tip:'No cooking needed. Keeps 2 days in the fridge.'},
  {id:'r4',name:'Buttered noodles and cabbage',time:'20 min',how:'Stovetop',fits:ALL_LIMITS,
    ing:['8 oz egg noodles or pasta','3 cups chopped cabbage','1 small onion, sliced','2 tbsp butter or oil','Black pepper'],
    steps:['Boil the noodles. Do not salt the water. Drain.','Melt the butter in a pan. Cook the onion and cabbage 10 minutes, until soft.','Stir in the noodles and pepper.'],
    tip:'Pepper, garlic and onion add flavor without salt.'},
  {id:'r5',name:'Scrambled eggs with peppers',time:'10 min',how:'Stovetop',fits:ALL_LIMITS,
    ing:['3 eggs','½ bell pepper, chopped','½ onion, chopped','1 tbsp oil','Black pepper'],
    steps:['Heat the oil in a pan. Cook the pepper and onion 4 minutes.','Beat the eggs in a bowl. Pour into the pan.','Stir slowly until the eggs are set.'],
    tip:'Frozen peppers and onions work too. No need to thaw.'},
  {id:'r8',name:'Lemon garlic chicken with green beans',time:'35 min',how:'Oven',fits:ALL_LIMITS,
    ing:['2 boneless, skinless chicken breasts','2 cups fresh green beans, ends snapped off','2 tbsp olive oil','1 lemon','2 cloves garlic, chopped (or 1 tsp garlic powder)','Black pepper'],
    steps:['Heat the oven to 400°F.','Put the chicken and green beans on a baking pan.','Drizzle with oil. Add garlic, pepper and the juice of half the lemon.','Bake 25 to 30 minutes, until the chicken is white all the way through.','Squeeze the rest of the lemon on top.'],
    tip:'Buy plain fresh chicken. Some packs are "enhanced" with salt water. Check the label.'},
  {id:'r9',name:'Turkey, pepper and onion skillet',time:'20 min',how:'Stovetop',fits:ALL_LIMITS,
    ing:['1 lb lean ground turkey','1 bell pepper, sliced','1 onion, sliced','1 cup shredded cabbage','1 tbsp oil','1 tsp garlic powder','½ tsp paprika','Black pepper','Cooked white rice, to serve'],
    steps:['Heat the oil in a big pan over medium heat.','Brown the turkey, breaking it up with a spoon, about 8 minutes.','Add the pepper, onion and cabbage. Cook 6 minutes, until soft.','Stir in the garlic powder, paprika and pepper. Serve over rice.'],
    tip:'Leftovers keep 3 days in the fridge. Good in a tortilla too.'},
  {id:'r10',name:'Baked fish with cucumber salad',time:'25 min',how:'Oven',fits:ALL_LIMITS,
    ing:['2 white fish fillets (cod or tilapia)','1 tbsp olive oil','1 lemon','Black pepper','1 cucumber, sliced thin','¼ red onion, sliced thin','1 tbsp vinegar','1 tsp sugar (skip if you have diabetes)'],
    steps:['Heat the oven to 400°F.','Put the fish on a baking pan. Drizzle with oil, lemon juice and pepper.','Bake 12 to 15 minutes, until the fish flakes with a fork.','While it bakes, mix the cucumber, onion, vinegar and sugar in a bowl.'],
    tip:'Frozen fish fillets work too. Thaw them in the fridge overnight.'},
  {id:'r6',name:'Chicken and rice soup',time:'30 min',how:'Stovetop',fits:[LK,LP,LS,'diabetes-friendly'],
    ing:['1 can chicken (5 oz)','1 carton low-sodium chicken broth','½ cup white rice','1 carrot, sliced','1 stalk celery, sliced','Black pepper'],
    steps:['Bring the broth to a boil in a pot.','Add the rice, carrot and celery. Cook 15 minutes.','Drain and rinse the chicken. Add it with the pepper. Heat 5 minutes.'],
    tip:'Pick broth that says "low sodium" on the label.'},
  {id:'r7',name:'Warm cinnamon apples',time:'15 min',how:'Stovetop',fits:[LK,LP,LS,'fluid limit'],
    ing:['2 apples, sliced thin','1 tbsp butter','½ tsp cinnamon','1 tbsp brown sugar'],
    steps:['Melt the butter in a pan over medium heat.','Add the apples, cinnamon and sugar.','Cook about 8 minutes, stirring, until soft.'],
    tip:'Canned pears or peaches work too. Drain off the syrup first.'}
];
function recipesFor(limits){const known=limits.filter(l=>ALL_LIMITS.includes(l));return RECIPES.filter(r=>known.every(l=>r.fits.includes(l)));}
const IDWG_LIMIT=3.0;
const LAB_RED='#C0392B';
const LAB_GREEN='#017A8F';
const LAB_RED_T='#FDE8E8',LAB_GREEN_T='#E2F4F7';
const IDWG={'P-101':[3.9,2.7],'P-102':[3.6,3.8],'P-103':[3.4,2.9],'P-104':[4.1,null],'P-105':[3.7,null],'P-106':[3.5,2.8],'P-107':[3.8,2.9],'P-108':[3.2,null],'P-109':[4.0,3.3],'P-110':[3.6,2.6],'P-111':[3.3,null],'P-112':[4.2,null],'P-113':[3.1,2.5],'P-114':[3.4,3.7],'P-115':[3.7,2.9],'P-116':[3.9,null],'P-117':[4.4,3.4],'P-118':[4.0,null],'P-119':[3.5,2.7],'P-120':[3.6,null]};
Object.assign(IDWG,GEN_IDWG);
function idwgCard(id){const [b,a]=IDWG[id]||[null,null],bIn=b!=null&&b<=IDWG_LIMIT,aIn=a!=null&&a<=IDWG_LIMIT;
  return {name:'Weight gain between treatments',unit:'avg % of dry weight · limit '+IDWG_LIMIT.toFixed(1)+'%',before:b==null?'—':b.toFixed(1)+'%',after:a==null?'not yet':a.toFixed(1)+'%',
    bWord:bIn?'in range':'out of range',bColor:b==null?'#5F6E82':bIn?LAB_GREEN:LAB_RED,bFill:b==null?'transparent':bIn?LAB_GREEN:LAB_RED,
    aWord:a==null?'not measured yet':aIn?'in range':'out of range',aColor:a==null?'#5F6E82':aIn?LAB_GREEN:LAB_RED,aRing:a==null?'#C9D3DB':aIn?LAB_GREEN:LAB_RED,aFill:a==null?'transparent':aIn?LAB_GREEN:LAB_RED,aBg:a==null?'transparent':aIn?LAB_GREEN_T:LAB_RED_T,bBg:b==null?'transparent':bIn?LAB_GREEN_T:LAB_RED_T};}
const ORDER={'Offered':0,'Sent':1,'Picked up':2,"Couldn't fill":2};
const money=n=>(n<0?'−$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const uniq=a=>a.filter((x,i)=>a.indexOf(x)===i);

// The written spec asks for 80 picked up, 23 sent and 22 needing a match. The prototype's generator gives 79, 27 and 19,
// so four generated patients change status here. This runs last so every other number stays the same.
(() => {
  const sent = DATA.patients.slice(20).filter((p) => p.status === "Sent").slice(-4);
  sent.slice(0, 3).forEach((p) => Object.assign(p, { status: "Offered", sentAgo: null, sourceId: null }));
  Object.assign(sent[3], { status: "Picked up" }); // labs aren't back yet, so "39 of 82" doesn't move
})();

export { DAYS, FULL, ACC, LK, LP, LS, DATA, ZIPS, MAX_MILES, PZ, SZ, LAST_NAMES, HAS_BENEFIT, TODAY_D, PANTRY_KINDS, HAVE_ITEMS, HAVE_HINTS, LBS_CATS, LBS_HIST, VNAMES, VDAYS, seedVisitors, ALL3, FOOD_POOL, FOOD_G, FOOD_QUOTA, chooseFor, siteCode, sitePin0, patPhone, SURVEY, SHARES_LIST, GEN_IDWG, BASE_SRC_N, PITT_ZIPS, DAY_WORDS, daysFrom, LIST_SAMPLE, KIND_OPTS, SURVEY_SEED, miles, h, KIND, ALL_LIMITS, INFO_LIMITS, RECIPES, recipesFor, IDWG_LIMIT, LAB_RED, LAB_GREEN, LAB_RED_T, LAB_GREEN_T, IDWG, idwgCard, ORDER, money, uniq };
