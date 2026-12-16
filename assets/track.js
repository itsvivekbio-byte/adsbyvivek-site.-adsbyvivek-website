(()=>{const t=(e,o)=>{try{window.fbq&&fbq("track",e,o||{});}catch(x){}};
document.addEventListener("click",e=>{const a=e.target.closest("a,button");if(!a)return;
 if(a.id==="send"){t("Lead",{content_name:"Consultation request"});return;}
 if(a.id==="sendDetails")return;
 const h=a.getAttribute("href")||"";
 if(h.includes("wa.me")||a.hasAttribute("data-wa")||h.startsWith("tel:"))t("Contact",{content_name:h.startsWith("tel:")?"Phone":"WhatsApp"});
},true);})();