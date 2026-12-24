// Finished forms are emailed to the chief by a Google Apps Script in the department's Google account.
var SEND_TO="https://script.google.com/macros/s/AKfycbwM0rhRXDRxDmmQ96w_8kuEuk8pkTIveXz8g-kF9O1prHVUcHPl4xQ8Xa6_tuDxTG1_/exec";
(function(){
var f=document.getElementById("subform");if(!f)return;
var msg=document.getElementById("formmsg"),go=document.getElementById("formgo");
var next=document.getElementById("paynext");
var wanted=new URLSearchParams(location.search).get("type");
var names={noncommercial:"Non-commercial",commercial:"Commercial",rvpark:"RV park"};
if(names[wanted])f.querySelector('[name="type"][value="'+names[wanted]+'"]').checked=true;
function add(tag,text){var el=document.createElement(tag);el.textContent=text;next.appendChild(el);return el}
// What to show after the form: the matching payment page, or Indian Electric for monthly payers.
function payStep(data,sent,why){
 next.textContent="";next.hidden=false;
 add("h2",sent?"Your form was sent":"Your form was not sent");
 if(!sent){
  add("p","Reason: "+why);
  add("p","Print the form and mail it to P.O. Box 683, Mannford, OK 74044, or call 918-865-3488. You can still pay below.");
  var pr=add("button","Print form");pr.type="button";pr.className="btn";pr.onclick=function(){window.print()};
 }
 if(data.payment&&data.payment.indexOf("Monthly")===0){add("p","To pay monthly, contact Indian Electric and ask them to add the fire subscription to your account. There is nothing to pay here.");return}
 var key=Object.keys(names).filter(function(k){return names[k]===data.type})[0];
 if(data.type==="RV park")add("p","Enter $"+(225+5*Number(data.rv_spots)).toLocaleString("en-US")+" as the amount on the payment page.");
 add("p","This payment renews automatically every year until you cancel.");
 var a=add("a","Continue to payment");a.className="btn";a.href=PAY[key];
}
function update(){
 f.querySelectorAll("[data-if]").forEach(function(box){
  var p=box.getAttribute("data-if").split(":"),picked=f.querySelector('[name="'+p[0]+'"]:checked');
  var on=!!picked&&picked.value===p[1]&&!picked.closest("[hidden]");
  box.hidden=!on;
  box.querySelectorAll("input").forEach(function(i){i.disabled=!on;if(i.hasAttribute("data-req")||i.name==="gate_locked")i.required=on});
 });
}
f.addEventListener("change",update);update();
document.getElementById("locate").onclick=function(){
 var say=document.getElementById("locmsg");
 if(!navigator.geolocation){say.textContent="Your browser cannot share a location. Type the numbers in.";return}
 say.textContent="Finding your location.";
 navigator.geolocation.getCurrentPosition(function(p){
  f.elements.shelter_latitude.value=p.coords.latitude.toFixed(6);f.elements.shelter_longitude.value=p.coords.longitude.toFixed(6);
  say.textContent="Filled in, accurate to about "+Math.round(p.coords.accuracy*3.28)+" feet.";
 },function(){say.textContent="We could not get your location. Type the numbers in."},{enableHighAccuracy:true,timeout:15000});
};
f.addEventListener("submit",function(e){
 e.preventDefault();
 var body=new FormData(f),data=Object.fromEntries(body);
 go.disabled=true;msg.textContent="Sending.";
 function done(sent,why){msg.textContent="";go.disabled=false;f.hidden=sent;payStep(data,sent,why);next.scrollIntoView()}
 var stop=new AbortController();setTimeout(function(){stop.abort()},30000);
 fetch(SEND_TO,{method:"POST",body:new URLSearchParams(body),signal:stop.signal})
 .then(function(r){return r.json().then(function(j){if(!r.ok||String(j.success)==="false")throw new Error(j.message||"The email service returned error "+r.status)},function(){throw new Error("The email service returned error "+r.status)})})
 .then(function(){done(true)},function(e){done(false,e.name==="AbortError"?"The email service did not answer":e.message)});
});
})();
