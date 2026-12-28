// Shows the year's call count. The Google script sends numbers only.
(function(){
 var box=document.getElementById("calls"); if(!box||!window.fetch)return;
 fetch("https://script.google.com/macros/s/AKfycbypRrrX4FlJ_qrVBSWJ5J2zDhBlFLuoUFpjEcrEq4Z6_EAwQrMr_TShD4LgjkKhZQxbZA/exec")
 .then(function(r){return r.json()}).then(function(d){
  if(typeof d.calls!=="number")return;
  box.querySelector("b").textContent=d.calls;
  box.querySelector("span").textContent="calls run in "+d.year;
  box.hidden=false;
  var old=document.getElementById("lastcalls");
  if(old&&typeof d.last==="number"){
   old.querySelector("b").textContent=d.last;
   old.querySelector("span").textContent="calls run in "+(d.year-1);
   old.hidden=false;
  }
  var wrap=document.getElementById("types"); if(!wrap)return;
  [[d.year,d.types],[d.year-1,d.lastTypes]].forEach(function(y){
   var names=Object.keys(y[1]||{}); if(!names.length)return;
   var block=document.createElement("div"); block.className="w";
   block.appendChild(document.createElement("h2")).textContent=y[0]+" calls by type";
   var list=block.appendChild(document.createElement("ul"));
   names.sort(function(a,b){return y[1][b]-y[1][a]}).forEach(function(n){
    var li=list.appendChild(document.createElement("li"));
    li.appendChild(document.createElement("b")).textContent=y[1][n];
    li.appendChild(document.createElement("span")).textContent=n;
   });
   wrap.appendChild(block); wrap.hidden=false;
  });
 }).catch(function(){});  // if it cannot be reached, the box stays hidden
})();
