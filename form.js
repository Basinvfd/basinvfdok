// Where finished forms are sent. Leave empty until the department chooses an email form service.
var SEND_TO="";
(function(){
var f=document.getElementById("subform");if(!f)return;
var msg=document.getElementById("formmsg"),go=document.getElementById("formgo");
var printNote="Online sending is not turned on yet. Print the completed form and bring it to the station, or mail it to P.O. Box 683, Mannford, OK 74044.";
if(!SEND_TO){go.textContent="Print form";msg.textContent=printNote;}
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
 if(!SEND_TO){window.print();return}
 go.disabled=true;msg.textContent="Sending.";
 fetch(SEND_TO,{method:"POST",headers:{Accept:"application/json"},body:new FormData(f)})
 .then(function(r){return r.json().then(function(j){if(!r.ok||String(j.success)==="false")throw 0})})
 .then(function(){f.reset();update();msg.textContent="Your form was sent."})
 .catch(function(){msg.textContent="Your form was not sent. Print it, or call 918-865-3488."})
 .then(function(){go.disabled=false});
});
})();
