const el = id => document.getElementById(id);
const localClock = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bratislava',hour:'2-digit',minute:'2-digit'});
function updateClock(){el('clock').textContent=localClock.format(new Date())}
updateClock();
setInterval(updateClock,15000);
for(const stage of document.querySelectorAll('[data-demo]')){
 const buttons = stage.querySelectorAll('button');
 for(const b of buttons)b.addEventListener('click',()=>{
  const mode=b.dataset.mode;
  for(const other of buttons)other.setAttribute('aria-pressed',String(other===b));
  if(stage.dataset.demo==='send'){
   stage.classList.toggle('extra',mode==='usual');
   el('fee').textContent=mode==='usual'?'Separate token':'In USDC';
   el('sendStatus').textContent=mode==='usual'?'Buy a fee token first':'Ready to send';
  } else {
   stage.classList.toggle('basic',mode==='basic');
   el('comparison').textContent=mode==='basic'?'No recent prices shown':'€0.10 above the three-day low of €1.40';
  }
 });
}
function quote(){
 const age=Number(el('age').value);
 const label=age+' minute'+(age===1?'':'s');
 el('ageLabel').value=label;
 el('age').setAttribute('aria-valuetext',label);
 el('verdict').innerHTML=age>5?'<strong>Stop.</strong> Ask for a fresh price.':'<strong>Valid.</strong> Compare this offer.';
 el('age').closest('.stage').style.setProperty('--pos',age*10+'%');
}
el('age').addEventListener('input',quote);quote();
