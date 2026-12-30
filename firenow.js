/* Home page fire weather box. Reads the National Weather Service and refreshes every 10 minutes. */
(function(){
var box=document.getElementById("now");if(!box)return;
var LAT=36.13,LON=-96.35; /* Mannford area */
var API="https://api.weather.gov";
function get(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function $(id){return document.getElementById(id)}
function mph(q){if(!q||q.value==null)return null;return Math.round(q.value*(/m_s/.test(q.unitCode)?2.23694:0.621371))}
function observation(){
 return get(API+"/points/"+LAT+","+LON).then(function(p){return get(p.properties.observationStations)}).then(function(s){
  var ids=s.features.slice(0,5).map(function(f){return f.properties.stationIdentifier});
  return (function next(i){
   if(i>=ids.length)return null;
   return get(API+"/stations/"+ids[i]+"/observations/latest").then(function(o){
    var p=o.properties,fresh=Date.now()-Date.parse(p.timestamp)<2*3600e3;
    if(fresh&&p.relativeHumidity.value!=null&&mph(p.windSpeed)!=null)return{id:ids[i],p:p};
    return next(i+1);
   },function(){return next(i+1)});
  })(0);
 }).catch(function(){return null});
}
function alerts(){
 return get(API+"/alerts/active?point="+LAT+","+LON).then(function(a){
  return a.features.map(function(f){return f.properties}).filter(function(p){return p.event==="Red Flag Warning"||p.event==="Fire Weather Watch"});
 }).catch(function(){return null});
}
function when(t){return new Date(t).toLocaleString("en-US",{timeZone:"America/Chicago",weekday:"short",hour:"numeric",minute:"2-digit"})}
function show(o,al){
 var level="wait",head="Live fire weather is unavailable",note="Check OK-FIRE and the burn ban list before you burn.";
 var rh=o?Math.round(o.p.relativeHumidity.value):null,wind=o?mph(o.p.windSpeed):null,gust=o?mph(o.p.windGust):null,top=Math.max(wind||0,gust||0);
 var red=al&&al.filter(function(p){return p.event==="Red Flag Warning"})[0],watch=al&&al[0];
 function span(p){return p.onset&&Date.parse(p.onset)>Date.now()?" from "+when(p.onset):(p.ends?" until "+when(p.ends):"")}
 if(red){level="red";head="Red Flag Warning"+span(red);note="The National Weather Service warns of dangerous fire conditions. Do not burn."}
 else if(watch){level="high";head="Fire Weather Watch"+span(watch);note="Dangerous fire conditions are possible. Hold off on burning."}
 else if(o&&rh<20){level="red";head="Extreme fire weather";note="Very dry air. Fire can behave wildly and throw spot fires. Do not burn."}
 else if(o&&(rh<=35||top>20)){level="high";head="Elevated fire weather";note="Dry air or strong wind. Fires can spread fast and be hard to control."}
 else if(o&&al&&(rh<=50||top>=15)){level="mod";head="Use caution outdoors";note="Conditions can carry a fire. Watch any flame and check for a burn ban."}
 else if(o&&al){level="ok";head="No fire weather warning right now";note="Dry grass can still burn. Check for a burn ban first."}
 else if(o){head="Warnings could not be checked"}
 box.setAttribute("data-level",level);
 $("nowlevel").textContent={ok:"Low",mod:"Moderate",high:"High",red:"Extreme"}[level]||"Unknown";
 $("nowhead").textContent=head;$("nownote").textContent=note;
 $("nowrh").textContent=o?rh+"%":"--";
 $("nowwind").textContent=o?wind+" mph":"--";
 $("nowgust").textContent=gust!=null?gust+" mph":"--";
 $("nowtemp").textContent=o&&o.p.temperature.value!=null?Math.round(o.p.temperature.value*9/5+32)+"\u00B0F":"--";
 $("nowtime").textContent=o?"Reading from "+when(o.p.timestamp)+" at National Weather Service station "+o.id+".":"";
}
var busy=false,last=0,blocked=false;
function preview(){$("nowlevel").textContent="Unknown";$("nowhead").textContent="Live readings appear on your own web address";$("nownote").textContent="This preview cannot reach the National Weather Service."}
function load(){if(busy)return;busy=true;last=Date.now();Promise.all([observation(),alerts()]).then(function(r){show(r[0],r[1]);if(blocked)preview()}).finally(function(){busy=false})}
document.addEventListener("securitypolicyviolation",function(e){if(e.blockedURI.indexOf("weather.gov")>-1){blocked=true;preview()}});
load();setInterval(load,600000);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&Date.now()-last>300000)load()});
})();
