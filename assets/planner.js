'use strict';
// Fees and minimum spends come from the visible pricing section.
const tiers = all('.priceCard').map(el => ({
  name:el.dataset.name, fee:Number(el.dataset.price), minimum:Number(el.dataset.daily)
}));
const money = n => '₹'+Number(n).toLocaleString('en-IN');
const industries = [
  ['Real estate','Show the location, floor plan and price of one property.'],
  ['Packers & movers','Show how you pack fragile items and what a moving quote includes.'],
  ['E-commerce','Show your product in use, with price and delivery details.'],
  ['Health & wellness','Introduce one service, the team and the appointment process.'],
  ['Solar & energy','Show a rooftop installation and explain what a site survey covers.'],
  ['Travel','Show a specific itinerary, departure dates and what’s included.'],
  ['Local services','Introduce one service, the areas you cover and how you price it.'],
  ['Other industry','Start with one customer problem and demonstrate your offer.']
];
const goals = [
  ['WhatsApp enquiries','Invite people to message you on WhatsApp with a specific question.',0],
  ['Lead forms','Use a short instant form to capture contact details and a qualifying answer.',0],
  ['Website visits','Send people to the relevant page and track landing page views.',0],
  ['Calls & bookings','Feature one booking prompt and give people a direct way to call.',0],
  ['Online sales','Use a purchase campaign and follow up with shoppers who viewed the offer.',1],
  ['Reach past visitors','Show a follow-up ad to previous visitors and exclude existing buyers.',1]
];
const extras = [
  ['AI video ads',1,'video production'],
  ['Retargeting',1,'retargeting'],
  ['2–3 campaigns',1,'multiple campaigns'],
  ['4+ campaigns',2,'more than three campaigns'],
  ['Catalogue ads',2,'catalogue ads'],
  ['Landing page',0,'a separate landing page quote']
];
function recommendation(selection){
  const tierIndex = Math.max(goals[selection.goal][2],...selection.extras.map(i=>extras[i][1]));
  const tier=tiers[tierIndex];
  const spend=30*Math.max(tier.minimum,selection.daily);
  const reasons=selection.extras.filter(i=>extras[i][1]>0).map(i=>extras[i][2]);
  if(selection.goal===4)reasons.unshift('online sales');
  if(selection.goal===5 && !selection.extras.includes(1))reasons.unshift('retargeting');
  const needs=new Intl.ListFormat('en-IN').format(reasons);
  const reason=tierIndex===0?'One lead or traffic campaign with two static creatives fits your goal.':
    tier.name+' covers '+needs+'. '+(tierIndex===2?'It includes unlimited campaigns and eight AI video ads a month.':'It includes up to three campaigns and two AI video ads a month.');
  const warning=selection.daily>0 && selection.daily<tier.minimum;
  return {tier,spend,total:spend+tier.fee,reason,warning};
}
const wizard=query('#wizard');
const stepLabels=all('.planSteps span');
const emptySelection=()=>({industry:null,goal:null,extras:[],daily:0});
let selected=emptySelection();
let attached=null;

function drawStep(step,focus=true){
  stepLabels.forEach((el,index)=>{
    el.className=index===step?'active':(index<step?'done':'');
    if(index===step)el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
  if(step===3){
    drawRecommendation();
  }else{
    const kind=['industry','goal','extras'][step];
    const choices=[industries,goals,extras][step];
    const heading=['What’s your industry?','What’s your main goal?','What do you need?'][step];
    const options=choices.map(([text],i)=>{
      const isChecked=step<2?selected[kind]===i:selected.extras.includes(i);
      return '<label class="option"><input type="'+(step===2?'checkbox':'radio')+'" name="'+kind+'" value="'+i+'" '+(isChecked?'checked ':'')+(step<2?'required':'')+'><span>'+text+'</span></label>';
    }).join('');
    wizard.innerHTML=`<form class="wizardPage" aria-labelledby="question">
      <div class="stepLabel">Step ${step+1} of 3</div>
      <h3 id="question">${heading}</h3>
      ${step===2?'<p class="helper">Select any extras, or leave these blank for one standard campaign.</p>':''}
      <div class="options" role="group" aria-labelledby="question">${options}</div>
      ${step===2?`<label class="budget">Daily ad budget paid to Meta<select name="daily">
        ${[0,300,500,1000,1500,2500,5000].map(value=>'<option value="'+value+'" '+(selected.daily===value?'selected':'')+'>'+(value?money(value)+' per day':'Help me choose')+'</option>').join('')}
      </select></label>`:''}
      <div class="wizFoot">
        ${step>0?'<button type="button" class="textButton" id="back">Back</button>':''}
        <button class="btn primary" type="submit">${step===2?'Show my package':'Continue'}</button>
      </div>
    </form>`;
    const form=query('form',wizard);
    form.onchange=e=>{
      const field=e.target;
      if(field.name==='extras'){
        if(field.checked && ['2','3'].includes(field.value)) {
          query('[name=extras][value="'+(field.value==='2'?3:2)+'"]',form).checked=false;
        }
        selected.extras=all('[name=extras]:checked',form).map(input=>Number(input.value));
      } else selected[field.name]=Number(field.value);
    };
    if(step)query('#back',form).onclick=()=>drawStep(step-1);
    form.onsubmit=e=>{
      e.preventDefault();
      const data=new FormData(form);
      if(step<2)selected[kind]=Number(data.get(kind));
      else{
        selected.extras=data.getAll(kind).map(Number);
        selected.daily=Number(data.get('daily'));
      }
      drawStep(step+1);
    };
  }
  if(focus){
    wizard.focus({preventScroll:true});
    if(wizard.getBoundingClientRect().top<70 || innerWidth<=740 || wizard.getBoundingClientRect().bottom>innerHeight)wizard.scrollIntoView({block:'start'});
  }
}
function drawRecommendation(){
  const {tier,spend,total,reason,warning}=recommendation(selected);
  const [industry,idea]=industries[selected.industry];
  const [goal,direction]=goals[selected.goal];
  wizard.innerHTML=`<div class="wizardPage">
    <div class="stepLabel">Recommended package</div>
    <h3>${tier.name}</h3>
    <p class="explain">${reason}</p>
    <p class="suggestion"><b>${industry} · ${goal}</b><br>${idea} ${direction}</p>
    <div class="costLine"><span>Monthly management</span><strong>${money(tier.fee)}</strong></div>
    <div class="costLine"><span>Meta spend at ${money(spend/30)}/day</span><strong>${money(spend)}</strong></div>
    <div class="costLine total"><span>30-day estimate</span><strong>${money(total)}</strong></div>
    ${warning?`<p class="helper"><b>Above your budget</b> · You chose ${money(selected.daily)}/day. The estimate uses the ${tier.name} minimum of ${money(tier.minimum)}/day. Edit your requirements or discuss a smaller scope.</p>`:''}
    <p class="fine">${selected.extras.includes(5)?'Landing page quoted separately. ':''}Three-month minimum. ${!selected.daily?'This estimate uses the package’s minimum daily spend.':''}</p>
    <div class="wizFoot">
      <button class="textButton" id="revise">Edit answers</button>
      <button class="textButton" id="reset">Start over</button>
      <a class="btn primary" id="discuss" href="#consultation">Discuss ${tier.name}</a>
    </div></div>`;
  query('#revise').onclick=()=>{
    if(attached?.selection)setAttached(null);
    drawStep(0);
  };
  query('#reset').onclick=()=>{
    selected=emptySelection();
    if(attached?.selection)setAttached(null);
    drawStep(0);
  };
  query('#discuss').onclick=()=>setAttached({tier,selection:{...selected,extras:[...selected.extras]}});
}
const contactForm=query('#consult'), preview=query('#preview'), contactBudget=contactForm.elements.budget;
function editRequest(){
  contactForm.hidden=false;
  preview.hidden=true;
  query('#send').removeAttribute('href');
  query('#brief').textContent='';
}
function contactBudgetIndex(daily){
  const amount=daily*30;
  return !amount?5:amount<10000?1:amount<=30000?2:amount<=100000?3:4;
}
function setAttached(plan){
  editRequest();
  attached=plan;
  query('#attached').hidden=!plan;
  contactBudget.selectedIndex=0;
  if(!plan)return;
  const s=plan.selection;
  query('#attached span').textContent=plan.tier.name+' package'+(s?' · '+industries[s.industry][0]+' · '+goals[s.goal][0]:'');
  if(s){
    contactBudget.selectedIndex=contactBudgetIndex(s.daily);
  }
}
all('[data-tier]').forEach(el=>el.onclick=()=>setAttached({tier:tiers[Number(el.dataset.tier)]}));
query('#removePlan').onclick=()=>setAttached(null);
query('#edit').onclick=()=>{
  editRequest();
  contactForm.elements.person.focus({preventScroll:true});
  contactForm.scrollIntoView({block:'start'});
};
function validate(input){
  let message='';
  if(input.type==='tel'){
    const digits=input.value.replace(/\D/g,'');
    if(!/^\+?[\d ()-]+$/.test(input.value.trim()) || digits.length<10 || digits.length>15 || /^(.)\1+$/.test(digits)){
      message='Enter a phone number with 10 to 15 digits.';
    }
  }else if(input.required&&!input.value.trim())message='Please fill in this field.';
  input.setCustomValidity(message);
}
all('input',contactForm).forEach(input=>input.addEventListener('input',()=>validate(input)));
contactForm.addEventListener('submit',e=>{
  e.preventDefault();
  all('input',contactForm).forEach(validate);
  if(!contactForm.reportValidity())return;
  const data=Object.fromEntries(new FormData(contactForm));
  const lines=[
    'Hi Vivek, I’d like a free Meta ads consultation.','',
    'Name: '+data.person.trim(), 'Business: '+data.business.trim(),
    'WhatsApp: '+data.phone.trim(), 'City: '+data.city.trim(),
    'Monthly ad budget: '+data.budget
  ];
  if(attached){
    const {tier,selection:s}=attached;
    lines.push('', 'Package to discuss: '+tier.name+' ('+money(tier.fee)+'/month + ad spend)');
    if(s){
      lines.push('Industry: '+industries[s.industry][0], 'Goal: '+goals[s.goal][0]);
      if(s.daily && contactBudget.selectedIndex===contactBudgetIndex(s.daily)){
        lines.push('Planned daily spend: '+money(s.daily)+(s.daily<tier.minimum?' (below plan minimum, please advise)':''));
      }
      if(s.extras.length)lines.push('Requirements: '+s.extras.map(i=>extras[i][0]).join(', '));
    }
  }
  if(data.notes.trim())lines.push('',data.notes.trim());
  const message=lines.join('\n');
  query('#brief').textContent=message;
  query('#send').href=whatsapp(message);
  contactForm.hidden=true;
  preview.hidden=false;
  preview.focus({preventScroll:true});
  preview.scrollIntoView({block:'start'});
});
drawStep(0,false);
query('button[type=submit]',contactForm).disabled=false;
