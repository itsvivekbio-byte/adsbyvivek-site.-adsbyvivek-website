'use strict';
// Three specific openings for each industry. These are creative prompts, not results.
const openings=[
  ['realestate','Know the full move-in cost before you book a site visit.','What does this home look like at 8 in the morning?','Here’s the walk from the front door to the nearest café.'],
  ['kandivali','What’s included in your moving quote? Check before you pack.','Before the truck arrives, see how we protect your TV.','Moving out of Mumbai? Start with your two PIN codes.'],
  ['dalia','Here’s how this product fits into a busy morning.','What’s actually inside the pack? Let’s open one.','Choosing between two sizes? See them side by side.'],
  ['ayurveda','Planning your first visit? Here’s what to expect.','Meet the people who’ll welcome you at your appointment.','Three things to ask before you book a consultation.'],
  ['solar','Is there enough space for solar on your roof?','What does a rooftop solar quote actually include?','Here’s what an installer checks on a first visit.'],
  ['karma','A mountain escape, from pickup to the last night’s stay.','Before you book that trip, check what the fare includes.','How much time will you spend on the road? See the route.'],
  ['aakruti','Need a local quote? Start with your area and preferred date.','Here’s what happens after you request a visit.','What’s included in the price? Let’s walk through the job.'],
  ['businessos','Here’s how it works, from the first call to delivery.','Three questions to ask before you choose a provider.','Compare your options with this simple checklist.']
];
const challenges=[
  ['I’m starting from scratch','Start with one offer and one audience. Show a specific detail in the opening shot, then ask for one simple action.'],
  ['People scroll past','Open with the question a customer asks before buying. Test two first shots with the same offer, audience and budget. Compare the enquiries each brings in.'],
  ['Clicks, but few enquiries','Match the ad to the first line of your form or WhatsApp chat. Ask one easy question before requesting more details.'],
  ['Too many poor-fit leads','State who the offer suits, where it’s available and the starting price. Ask one qualifying question and compare cost per qualified lead.'],
  ['Enquiries, but few sales','Review your last ten conversations for the first unanswered objection. Answer it in your next ad and offer one clear way to book.']
];
const qualifiers=[
  'Which area and price range are you considering?',
  'Which two PIN codes are you moving between, and when?',
  'Which size or variant are you looking for?',
  'Which location and appointment time would suit you?',
  'Where is the property, and how much roof space is available?',
  'Which dates and how many travellers?',
  'Which area and date do you need service for?',
  'What would you like help with, and by when?'
];
const niche=query('#niche'),issue=query('#issue'),hook=query('#hook'),screenImage=query('#conceptImage');
industries.forEach(([name],i)=>niche.add(new Option(name,i)));
challenges.forEach(([name],i)=>issue.add(new Option(name,i)));
// Industry links set a local default only. No tracking service or third-party scripts.
const sectorKeys=['real-estate','movers','ecommerce','wellness','solar','travel','local','other'];
const initialIndustry=sectorKeys.indexOf(new URLSearchParams(location.search).get('industry'));
if(initialIndustry>=0){
  niche.value=String(initialIndustry);
  selected.industry=initialIndustry;
  drawStep(0,false);
}
let hookIndex=0, copyTimer=0;
function updateAudit(changeImage){
  const industry=Number(niche.value), problem=Number(issue.value);
  const opening=openings[industry][hookIndex+1];
  const tip=challenges[problem][1]+([0,2,3].includes(problem)?' Try “'+qualifiers[industry]+'”':'');
  if(changeImage){
    screenImage.src='assets/v/'+openings[industry][0]+'.jpg';
    screenImage.alt='';
  }
  query('#firstTest').textContent=tip;
  hook.textContent=opening;
  query('#hookNumber').textContent='Idea '+(hookIndex+1)+' of 3';
  clearTimeout(copyTimer);
  query('#copyHook span').textContent='Copy text';
  query('#freeRequest').href=whatsapp(['Hi Vivek, I’d like a free Meta ad audit.','Industry: '+industries[industry][0],'Challenge: '+challenges[problem][0],'Opening I’m considering: “'+opening+'”','What would you test first for my business?'].join('\n'));
  const intro=query('.demoCopy');
  if(document.documentElement.classList.contains('moves')){
    intro.animate([{opacity:.3,transform:'translateY(20px) rotateX(7deg)'},{opacity:1,transform:'none'}],{duration:460,easing:'cubic-bezier(.22,.8,.22,1)'});
    if(changeImage)query('.demoScreen').animate([{opacity:.75,clipPath:'inset(0 0 12% 0 round 28px)'},{opacity:1,clipPath:'inset(0 0 0 0 round 28px)'}],{duration:430});
    query('.advice').animate([{backgroundColor:'#ffede3'},{backgroundColor:'transparent'}],{duration:850});
  }
}
niche.onchange=()=>{
  hookIndex=0;
  updateAudit(true);
  if(selected.goal===null && query('input[name=industry]',wizard)){
    selected.industry=Number(niche.value);
    drawStep(0,false);
  }
};
issue.onchange=()=>{hookIndex=[0,1,0,2,1][Number(issue.value)];updateAudit(false)};
query('#nextHook').onclick=()=>{hookIndex=(hookIndex+1)%3;updateAudit(false)};
query('#copyHook').onclick=async()=>{
  const title=query('#copyHook span');
  try{
    await navigator.clipboard.writeText(hook.textContent);
    title.textContent='Copied';
  }catch{
    const range=document.createRange();range.selectNodeContents(hook);
    const selection=window.getSelection();
    selection.removeAllRanges();selection.addRange(range);
    title.textContent=document.execCommand('copy')?'Copied':'Text selected';
  }
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>title.textContent='Copy text',2400);
};
updateAudit(true);
