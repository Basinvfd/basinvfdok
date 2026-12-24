(function(){
var menu=document.querySelector(".menu"),burger=document.querySelector(".burger");
function closeAll(){document.querySelectorAll(".menu li.open").forEach(function(li){li.classList.remove("open");li.querySelector("button").setAttribute("aria-expanded","false")})}
function closeMenu(){closeAll();menu.classList.remove("open");burger.setAttribute("aria-expanded","false")}
document.addEventListener("click",function(e){
 var b=e.target.closest(".menu button");
 if(b){var li=b.parentNode,was=li.classList.contains("open");closeAll();if(!was){li.classList.add("open");b.setAttribute("aria-expanded","true")}return}
 if(e.target.closest(".burger")){burger.setAttribute("aria-expanded",menu.classList.toggle("open"));return}
 if(e.target.closest(".menu a")||!e.target.closest(".menu"))closeMenu();
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeMenu()});
if(window.RATING){
 var today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago"}).format(new Date()),box=document.querySelector('.lv[data-lv="'+RATING.level+'"]');
 if(box&&RATING.date===today){box.classList.add("on");box.querySelector("h3").insertAdjacentHTML("beforeend","<small>today</small>");
 document.getElementById("posted").textContent="Our daily rating, posted "+new Date(today+"T12:00:00").toLocaleDateString("en-US",{month:"long",day:"numeric"})+". Check the OK-FIRE maps below for details."}
}
document.addEventListener("securitypolicyviolation",function(e){if(e.blockedURI.indexOf("mesonet")<0)return;
 document.querySelectorAll(".wg iframe").forEach(function(f){var d=document.createElement("div");d.style.cssText="height:"+f.height+"px;display:flex;align-items:center;justify-content:center;text-align:center;padding:16px";d.textContent=f.title+" loads on your own web address.";f.replaceWith(d)})});
})();
(function(){
var cal=document.getElementById("cal");if(!cal)return;
var today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago"}).format(new Date());
var y=+today.slice(0,4),m=+today.slice(5,7)-1;
var pad=function(n){return(n<10?"0":"")+n};
function el(tag,text,cls){var e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function eventsOn(date,dow){
 var list=(window.EVENTS||[]).filter(function(e){return e.date===date});
 if(dow===1&&(window.NO_TRAINING||[]).indexOf(date)<0)list.unshift({title:"Training night",time:"6:30 to 9:30 pm"});
 return list;
}
function draw(){
 var first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
 document.getElementById("calmonth").textContent=new Date(y,m,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});
 var list=document.getElementById("callist");cal.textContent="";list.textContent="";
 ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].forEach(function(d){cal.appendChild(el("div",d,"dow"))});
 for(var i=0;i<first;i++)cal.appendChild(el("div",undefined,"blank"));
 for(var d=1;d<=days;d++){
  var date=y+"-"+pad(m+1)+"-"+pad(d),dow=new Date(y,m,d).getDay(),ev=eventsOn(date,dow),cell=el("div",undefined,"day"+(date===today?" today":""));
  cell.appendChild(el("b",d));
  ev.forEach(function(e){
   var own=e.title==="Training night"?"ev":"ev special";cell.appendChild(el("span",e.title,own));
   var li=el("li",undefined,own);li.appendChild(el("strong",new Date(y,m,d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})));
   li.appendChild(el("span",e.title+(e.time?", "+e.time:"")));list.appendChild(li);
  });
  cal.appendChild(cell);
 }
 while(cal.children.length%7)cal.appendChild(el("div",undefined,"blank"));
 if(!list.children.length)list.appendChild(el("li","Nothing listed this month."));
}
document.getElementById("calprev").onclick=function(){if(--m<0){m=11;y--}draw()};
document.getElementById("calnext").onclick=function(){if(++m>11){m=0;y++}draw()};
draw();
})();
