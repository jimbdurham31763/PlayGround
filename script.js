const $=(s)=>document.querySelector(s);
const playerCards=[
 {name:'MONKEY D. LUFFY',power:7000,cost:6,color:'linear-gradient(135deg,#b42e28,#ef7a58)',initial:'R',rarity:'SR'},
 {name:'RORONOA ZORO',power:5000,cost:4,color:'linear-gradient(135deg,#3d8065,#7cc69c)',initial:'Z',rarity:'R'},
 {name:'NAMI — NAVIGATOR',power:3000,cost:2,color:'linear-gradient(135deg,#dc8438,#f5c34f)',initial:'N',rarity:'UC'},
 {name:'GOD USOPP',power:4000,cost:3,color:'linear-gradient(135deg,#d8af35,#f0df68)',initial:'S',rarity:'C'},
 {name:'VINSMOKE SANJI',power:6000,cost:5,color:'linear-gradient(135deg,#6a3c8e,#b96d91)',initial:'K',rarity:'SR'},
 {name:'TONY TONY CHOPPER',power:2000,cost:1,color:'linear-gradient(135deg,#3d6a86,#78aeb7)',initial:'T',rarity:'C'},
];
const enemyCards=[
 {name:'SAKAZUKI — FLEET ADMIRAL',power:7000,cost:6,color:'linear-gradient(135deg,#355c75,#809bac)',initial:'A',rarity:'SR'},
 {name:'KUZAN — ADMIRAL',power:5000,cost:4,color:'linear-gradient(135deg,#6d727c,#bac1c8)',initial:'J',rarity:'R'},
 {name:'WATER VICE',power:4000,cost:3,color:'linear-gradient(135deg,#2e7182,#67bed2)',initial:'V',rarity:'UC'},
 {name:'PACIFISTA',power:3000,cost:2,color:'linear-gradient(135deg,#8b8e93,#c7cbc9)',initial:'P',rarity:'C'},
];
const state={turn:'player',playerDon:7,enemyDon:7,playerLife:5,enemyLife:5,selected:null,hand:[],playerField:[],enemyField:[],turnNo:1,playerLeader:{name:'MONKEY D. LUFFY',power:5000,exhausted:false}};
function cardHTML(c,owner,index,leader=false){const ready=owner==='player'&&state.turn==='player'&&!c.exhausted&&leader===false?' attacker-ready':'';return `<div class="card ${ready} ${c.exhausted?'locked':''}" data-owner="${owner}" data-index="${index}" style="--art:${c.color}"><div class="cost">${c.cost}</div><div class="card-art" data-initial="${c.initial}"></div><div class="card-info"><div class="card-name">${c.name}</div><div class="card-stats"><span class="power">${c.power}</span><span class="counter">COUNTER +1000</span></div></div></div>`}
function leaderHTML(c,owner){let html=cardHTML(c,owner,0,true).replace('class="card ','class="card leader-card ');if(owner==='player'&&!state.playerLeader.exhausted)html=html.replace('leader-card ','leader-card attacker-ready ');return html }
function lifeTrack(id,n){const el=$(id);el.innerHTML='';for(let i=0;i<5;i++){const d=document.createElement('div');d.className='life-card'+(i>=n?' empty':'');el.appendChild(d)}}
function render(){lifeTrack('#playerLife',state.playerLife);lifeTrack('#enemyLife',state.enemyLife);$('#playerDon').textContent=state.playerDon;$('#enemyDon').textContent=state.enemyDon;$('#handCount').textContent=state.hand.length;
 $('#playerLeader').innerHTML=leaderHTML({name:state.playerLeader.name,power:state.playerLeader.power,cost:0,color:'linear-gradient(135deg,#a82c29,#ed6b4e)',initial:'L',exhausted:state.playerLeader.exhausted},'player');
 $('#enemyLeader').innerHTML=leaderHTML({name:'MARINE LEADER',power:5000,cost:0,color:'linear-gradient(135deg,#284f68,#7897ab)',initial:'M'},'enemy');
 $('#enemyCharacters').innerHTML=state.enemyField.map((c,i)=>cardHTML(c,'enemy',i)).join('')||'';
 $('#playerCharacters').innerHTML=state.playerField.map((c,i)=>cardHTML(c,'player',i)).join('')||'';
 $('#hand').innerHTML=state.hand.map((c,i)=>cardHTML(c,'hand',i)).join('');
 $('#turnRibbon').textContent=state.turn==='player'?'YOUR TURN':"OPPONENT'S TURN";
 $('#endTurnBtn').disabled=state.turn!=='player';
}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(el._timer);el._timer=setTimeout(()=>el.classList.remove('show'),1400)}
function addToField(card,owner){card.exhausted=false;if(owner==='player')state.playerField.push(card);else state.enemyField.push(card)}
function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function reset(){Object.assign(state,{turn:'player',playerDon:7,enemyDon:7,playerLife:5,enemyLife:5,selected:null,playerField:[],enemyField:[],turnNo:1,hand:shuffle(playerCards).slice(0,5).map(c=>({...c,exhausted:false}))});state.playerLeader.exhausted=false;render();toast('MATCH START — YOUR TURN')}
function attack(attacker,sourceIndex){if(state.turn!=='player'||!attacker||attacker.exhausted)return;state.selected={attacker,sourceIndex};document.querySelectorAll('.card.selected').forEach(c=>c.classList.remove('selected'));const el=document.querySelector(`.character-row #${''}`);const cards=document.querySelectorAll('#playerCharacters .card');if(sourceIndex<0)document.querySelector('#playerLeader .card').classList.add('selected');else if(cards[sourceIndex])cards[sourceIndex].classList.add('selected');toast('CHOOSE A TARGET')}
function resolveAttack(attacker,defenderEl){const a=attacker.attacker;
 if(defenderEl&&defenderEl.dataset.owner==='enemy'){const i=Number(defenderEl.dataset.index);if(Number.isInteger(i)&&i>=0){const d=state.enemyField[i];if(!d)return;if(a.power>=d.power){state.enemyField.splice(i,1);toast(`${a.name} K.O.'ed ${d.name}`)}else{toast(`${d.name} blocks the attack`);d.exhausted=true}}else{state.enemyLife=Math.max(0,state.enemyLife-1);toast(`DIRECT HIT — LIFE ${state.enemyLife}`)}}
 a.exhausted=true;state.selected=null;if(state.enemyLife<=0)return endGame(true);render()}
function endGame(win){setTimeout(()=>{toast(win?'VICTORY — YOU RULE THE GRAND LINE!':'DEFEAT — THE MARINES HOLD THE FIELD');document.querySelectorAll('.end-turn').forEach(b=>b.disabled=true)},100)}
function enemyTurn(){state.turn='enemy';state.enemyDon=Math.min(10,state.enemyDon+2);state.enemyField.forEach(c=>c.exhausted=false);render();toast("OPPONENT'S TURN");setTimeout(()=>{
 const affordable=enemyCards.filter(c=>c.cost<=state.enemyDon).sort((a,b)=>b.cost-a.cost);if(affordable.length&&state.enemyField.length<3){const c={...affordable[0],exhausted:false};state.enemyDon-=c.cost;addToField(c,'enemy');toast(`${c.name} enters the field`);render();}
 setTimeout(()=>{
 if(state.enemyField.length){const attacker=[...state.enemyField].reverse().find(c=>!c.exhausted);if(attacker){attacker.exhausted=true;if(state.playerField.length){const target=[...state.playerField].sort((a,b)=>a.power-b.power)[0];if(attacker.power>=target.power){const i=state.playerField.indexOf(target);state.playerField.splice(i,1);toast(`${attacker.name} K.O.'ed ${target.name}`)}else toast(`${target.name} guards!`)}else{state.playerLife=Math.max(0,state.playerLife-1);toast(`DIRECT HIT — LIFE ${state.playerLife}`)}render();if(state.playerLife<=0)return endGame(false)}}
 setTimeout(startPlayerTurn,800)},700)},700)}
function startPlayerTurn(){state.turn='player';state.playerLeader.exhausted=false;state.turnNo++;state.playerDon=Math.min(10,state.playerDon+2);state.playerField.forEach(c=>c.exhausted=false);if(state.hand.length<7){const newCard={...playerCards[Math.floor(Math.random()*playerCards.length)],exhausted:false};state.hand.push(newCard)}render();toast('YOUR TURN — DON! '+state.playerDon)}
$('#hand').addEventListener('click',(e)=>{const el=e.target.closest('.card');if(!el||state.turn!=='player')return;const i=+el.dataset.index,c=state.hand[i];if(c.cost>state.playerDon){toast(`NEED ${c.cost-cost(state.playerDon)} MORE DON!`);return}if(state.playerField.length>=3){toast('FIELD FULL');return}state.playerDon-=c.cost;state.hand.splice(i,1);addToField(c,'player');c.exhausted=true;render();toast(`${c.name} DEPLOYED`)});
function cost(n){return n}
$('#playerCharacters').addEventListener('click',(e)=>{const el=e.target.closest('.card');if(!el||state.turn!=='player')return;const i=+el.dataset.index;attack(state.playerField[i],i)});$('#playerLeader').addEventListener('click',()=>{if(state.turn==='player')attack(state.playerLeader,-1)});
$('#enemyCharacters').addEventListener('click',(e)=>{const el=e.target.closest('.card');if(state.selected)resolveAttack(state.selected,el)});
$('#enemyLeader').addEventListener('click',(e)=>{const el=e.target.closest('.card');if(state.selected)resolveAttack(state.selected,el.closest('#enemyLeader')?{dataset:{owner:'enemy',index:-1},closest:()=>true}:el)});
$('#endTurnBtn').addEventListener('click',()=>{if(state.turn==='player')enemyTurn()});
$('#restartBtn').addEventListener('click',reset);$('#helpBtn').addEventListener('click',()=>$('#helpModal').classList.add('open'));$('#closeHelp').addEventListener('click',()=>$('#helpModal').classList.remove('open'));$('#helpModal').addEventListener('click',(e)=>{if(e.target.id==='helpModal')e.target.classList.remove('open')});reset();