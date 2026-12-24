/* Burn ban boxes. Reads the Oklahoma Forestry Services burn ban map and refreshes every 10 minutes. */
(function(){
var wrap=document.getElementById("bans");if(!wrap)return;
var LAYER="https://services3.arcgis.com/yrIZ0Nv0mSGTWJsH/arcgis/rest/services/OklahomaBurnBan__Data_Layer__v_9_0__View/FeatureServer/0";
var SHOW={"None":["ok","No burn ban listed"],"County Burn Ban":["red","Burn ban in effect"],"Governor's Burn Ban":["red","Governor's burn ban in effect"],"Ozone Alert":["high","Ozone alert"]};
var boxes=wrap.querySelectorAll("[data-county]"),stamp=document.getElementById("banstamp"),busy=false,last=0,blocked=false;
function get(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(j.error)throw 0;return j})}
function set(box,level,text){box.setAttribute("data-level",level);box.querySelector("strong").textContent=text}
function fail(){boxes.forEach(function(b){set(b,"wait",blocked?"Shows on your own web address":"Status unavailable, check the state map")});stamp.textContent=""}
function load(){
 if(busy)return;busy=true;last=Date.now();
 var q=LAYER+"/query?where="+encodeURIComponent("CountyName IN ('Pawnee','Creek')")+"&outFields=CountyName,Burn_Ban_Status&returnGeometry=false&f=json";
 get(q).then(function(d){
  boxes.forEach(function(b){
   var f=d.features.filter(function(x){return x.attributes.CountyName===b.getAttribute("data-county")})[0];
   var s=f&&SHOW[f.attributes.Burn_Ban_Status];
   if(s)set(b,s[0],s[1]);else set(b,"wait","Check the state map");
  });
  var t=new Date().toLocaleTimeString("en-US",{timeZone:"America/Chicago",hour:"numeric",minute:"2-digit"});
  stamp.textContent="Checked at "+t+".";
  return get(LAYER+"?f=json").then(function(m){var e=m.editingInfo&&(m.editingInfo.dataLastEditDate||m.editingInfo.lastEditDate);
   if(e)stamp.textContent+=" State list last changed "+new Date(e).toLocaleDateString("en-US",{timeZone:"America/Chicago",month:"long",day:"numeric"})+"."},function(){});
 }).catch(fail).then(function(){busy=false});
}
document.addEventListener("securitypolicyviolation",function(e){if(e.blockedURI.indexOf("arcgis")>-1){blocked=true;fail()}});
load();setInterval(load,600000);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&Date.now()-last>300000)load()});
})();
