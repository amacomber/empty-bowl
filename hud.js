// Quest tracker card and Nora's Quest Book menu.
export function createHud({hero,quests,story,bag,drawMap,clearMovement,onClose,explore}){
 const $=id=>document.getElementById(id);
 let tracked=null,openedAt=null,tab='quests',last='',goal=null;
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const quest=id=>quests().find(q=>q.id===id);

 function renderQuests(){
  const list=$('questList');list.replaceChildren();
  const main=el('section');main.append(el('h3','','👑 The story'));
  const steps=story(),next=steps.findIndex(s=>!s.done);
  steps.forEach((s,i)=>{if(next>=0&&i>next)return;main.append(el('div',s.done?'step done':'step now',(s.done?'✓ '+s.name:'➤ '+s.text())))});
  if(next>=0&&next<steps.length-1)main.append(el('div','step',(steps.length-next-1)+' more secrets to discover'));
  if(tracked){const b=el('button','follow','Follow the story');b.onclick=()=>{tracked=null;close()};main.append(b)}
  list.append(main);
  const fun=el('section');fun.append(el('h3','','⭐ Fun quests'));
  for(const q of quests()){
   const done=q.total&&q.have>=q.total,row=el('div','quest'+(done?' done':'')+(tracked===q.id?' tracked':''));row.dataset.quest=q.id;
   const text=el('div','questText');
   text.append(el('b','',q.icon+' '+q.name),el('span','count',q.total?(done?'✓ Done!':q.have+' of '+q.total):q.score),el('small','',q.hint));
   if(q.total){const bar=el('i','bar'),fill=el('i');fill.style.width=Math.min(100,q.have/q.total*100)+'%';bar.append(fill);text.append(bar)}
   const go=el('button','',tracked===q.id?'Following':'Show me');go.onclick=()=>{tracked=q.id;close()};
   row.append(text,go);fun.append(row);
  }
  list.append(fun);
 }
 function renderBag(){
  const list=$('bagList');list.replaceChildren();
  for(const item of bag()){const card=el('div','item'+(item.have?'':' empty'));card.append(el('span','',item.have?item.icon:'?'),el('small','',item.have?item.name:'Not found yet'));list.append(card)}
 }
 function show(name){
  tab=name;
  for(const b of document.querySelectorAll('#tabs button'))b.classList.toggle('on',b.dataset.tab===name);
  $('questList').hidden=name!=='quests';$('mapPanel').hidden=name!=='map';$('bagList').hidden=name!=='bag';
  if(name==='quests')renderQuests();else if(name==='bag')renderBag();else drawMap(true);
 }
 function open(name=tab){if(openedAt===null)openedAt=performance.now();clearMovement();$('menu').hidden=false;show(name)}
 function close(){
  if(openedAt===null)return;
  const paused=performance.now()-openedAt;openedAt=null;$('menu').hidden=true;$('mapPanel').hidden=true;clearMovement();onClose(paused);
 }
 $('menuButton').onclick=()=>open();$('questCard').onclick=()=>open('quests');$('menuClose').onclick=close;
 for(const b of document.querySelectorAll('#tabs button'))b.onclick=()=>show(b.dataset.tab);
 addEventListener('keydown',e=>{if(e.key==='Escape')close()});

 return {
  isOpen:()=>openedAt!==null,
  target:()=>goal,
  status:()=>({open:openedAt!==null,tracked,goal}),
  // hidden: true while the player is somewhere the arrow cannot point from, such as a ride or Cloud Island.
  update(hidden){
   let q=tracked&&quest(tracked);
   if(q&&q.total&&q.have>=q.total){tracked=null;q=null}
   const step=story().find(s=>!s.done);
   const icon=q?q.icon:'👑',count=q?(q.total?q.have+' of '+q.total:q.score):'';
   const line=q?q.name:step?step.text():explore();
   goal=hidden?null:q?q.target():step?step.target:null;
   const key=icon+line+count;
   if(key!==last){last=key;$('questIcon').textContent=icon;$('quest').textContent=line;$('questCount').textContent=count}
   const arrow=$('questArrow');
   const dx=goal?goal.x-hero.position.x:0,dz=goal?goal.z-hero.position.z:0,near=Math.hypot(dx,dz)<3.5;
   arrow.hidden=!goal;
   if(goal){arrow.textContent=near?'●':'▲';arrow.style.transform=near?'none':'rotate('+Math.atan2(dx,-dz)+'rad)'}
  }
 };
}
