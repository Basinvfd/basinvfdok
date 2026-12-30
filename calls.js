// Shows the year's calls, total and by type. The Google script sends numbers only.
(function(){
 var wrap=document.getElementById("types"); if(!wrap||!window.fetch)return;
 fetch("https://script.google.com/macros/s/AKfycbx1A1ogYg2N5OigIVO2ai9zKqkOHCubm8xotnpWi5ZDk9-othUhHOcwg5sRk9vmUnDk/exec")
 .then(function(r){return r.json()}).then(function(d){
  [[d.year,d.calls,d.types],[d.year-1,d.last,d.lastTypes]].forEach(function(y){
   if(typeof y[1]!=="number")return;
   var block=document.createElement("div"),types=y[2]||{}; block.className="w";
   block.appendChild(document.createElement("h2")).textContent=y[1]+(y[1]===1?" call":" calls")+" run in "+y[0];
   var list=block.appendChild(document.createElement("ul"));
   Object.keys(types).sort(function(a,b){return types[b]-types[a]}).forEach(function(n){
    var li=list.appendChild(document.createElement("li"));
    li.appendChild(document.createElement("b")).textContent=types[n];
    li.appendChild(document.createElement("span")).textContent=n;
   });
   wrap.appendChild(block); wrap.hidden=false;
  });
 }).catch(function(){});  // if it cannot be reached, the section stays hidden
})();
