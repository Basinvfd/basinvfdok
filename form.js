// Finished forms are emailed to the chief by a Google Apps Script in the department's Google account.
var SEND_TO="https://script.google.com/macros/s/AKfycbwM0rhRXDRxDmmQ96w_8kuEuk8pkTIveXz8g-kF9O1prHVUcHPl4xQ8Xa6_tuDxTG1_/exec";
(function(){
var f=document.getElementById("subform");if(!f)return;
var next=document.getElementById("paynext");
var wanted=new URLSearchParams(location.search).get("type");
var names={noncommercial:"Non-commercial",commercial:"Commercial",rvpark:"RV park"};
if(names[wanted]){
 var picked=f.querySelector('[name="type"][value="'+names[wanted]+'"]');picked.checked=true;
 f.querySelectorAll('[name="type"]').forEach(function(i){if(i!==picked)i.closest("label").hidden=true});
 var other=document.createElement("a");other.href="subscriptions.html";other.textContent="Choose a different subscription";
 picked.closest("fieldset").appendChild(other);
}else if(!document.querySelector(".page"))location.replace("subscriptions.html");
function add(tag,text){var el=document.createElement(tag);el.textContent=text;next.appendChild(el);return el}
function button(text,cls,act){var b=add("button",text);b.type="button";b.className=cls;b.onclick=act;return b}
function rvTotal(n){return (225+5*Number(n)).toLocaleString("en-US")}
function keyOf(type){return Object.keys(names).filter(function(k){return names[k]===type})[0]}
function show(){next.hidden=false;next.textContent="";f.hidden=true}
// Non-commercial subscribers choose how to pay once the form is filled out.
function choose(){
 show();add("h2","How will you pay?");
 add("h3","Through Indian Electric (IEC), monthly");
 add("p","You are not covered until IEC sends us the verification list. Contact IEC to have the subscription added to your account.");
 button("Pay through IEC","btn",function(){send("Monthly through IEC. NOT covered until IEC sends the verification list.")});
 add("h3","Pay now, $150 per year");
 add("p","Pay online through Square. It renews automatically every year until you cancel.");
 button("Pay now","btn",function(){send("Pay now through Square (check Square for the payment)")});
 add("p","");button("Go back to the form","btn alt",function(){next.hidden=true;f.hidden=false});
 next.scrollIntoView();
}
function result(data,sent,why){
 show();f.hidden=sent;
 var iec=data.payment.indexOf("IEC")>-1,key=keyOf(data.type);
 add("h2",sent?"Your form was sent":"Your form was not sent");
 if(!sent){
  add("p","Reason: "+why);
  add("p","Print the form and mail it to P.O. Box 683, Mannford, OK 74044, or call 918-865-3488.");
  f.hidden=false;button("Print form","btn",function(){window.print()});
 }
 if(iec){
  add("p","You are not covered until IEC sends us the verification list.");
  add("p","Contact Indian Electric and ask them to add the fire subscription to your account. There is nothing to pay here.");
 }else if(data.type==="RV park"){
  add("p",(sent?"We will email your Square invoice to "+data.email+". ":"Once we have your form, we will email you a Square invoice. ")+"Your total is $"+rvTotal(data.rv_spots)+" per year. There is nothing to pay here.");
 }else{
  add("p","This payment renews automatically every year until you cancel.");
  var go2=sent;
  if(go2){add("p","Taking you to Square to pay.");setTimeout(function(){location.href=PAY[key]},2000)}
  var a=add("a",go2?"Go to payment now":"Continue to payment");a.className="btn";a.href=PAY[key];
 }
 next.scrollIntoView();
}
function send(payment){
 f.elements.payment.value=payment;
 var body=new FormData(f),data=Object.fromEntries(body);
 show();add("h2","Sending your form.");next.scrollIntoView();
 var stop=new AbortController();setTimeout(function(){stop.abort()},30000);
 fetch(SEND_TO,{method:"POST",body:new URLSearchParams(body),signal:stop.signal})
 .then(function(r){return r.json().then(function(j){if(!r.ok||String(j.success)==="false")throw new Error(j.message||"The email service returned error "+r.status)},function(){throw new Error("The email service returned error "+r.status)})})
 .then(function(){result(data,true)},function(e){result(data,false,e.name==="AbortError"?"The email service did not answer":e.message)});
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
 if(f.querySelector('[name="type"]:checked').value==="Non-commercial")choose();
 else if(f.querySelector('[name="type"]:checked').value==="RV park")send("SEND A SQUARE INVOICE for $"+rvTotal(f.elements.rv_spots.value)+" per year");
 else send("Pay now through Square (check Square for the payment)");
});
})();
