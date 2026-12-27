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
 }).catch(function(){});  // if it cannot be reached, the box stays hidden
})();
