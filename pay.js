// Paste each secure checkout link between the quotes. An empty link shows the phone message.
var PAY={noncommercial:"https://square.link/u/aewbWUbK",commercial:"https://square.link/u/hUFzHBIw",rvpark:"https://square.link/u/QMzL7bfe",donate:"https://square.link/u/eW4UWB7m"};
(function(){
Object.keys(PAY).forEach(function(k){
 var box=document.querySelector('[data-pay="'+k+'"]');if(!box||PAY[k].indexOf("https://")!==0)return;
 var a=document.createElement("a");a.className="btn";
 if(k==="donate"){a.href=PAY[k];a.target="_blank";a.rel="noopener";a.textContent="Donate"}
 else{a.href=document.querySelector(".page")?"#subscribe":"subscribe.html?type="+k;a.textContent="Subscribe"}
 box.textContent="";box.appendChild(a);
});
var spots=document.getElementById("spots"),out=document.getElementById("rvtotal");if(!spots)return;
spots.addEventListener("input",function(){
 var n=Number(spots.value);
 out.textContent=spots.value!==""&&Number.isInteger(n)&&n>=0?"Your total: $"+(225+5*n).toLocaleString("en-US")+" per year":"Enter your spots to see the total.";
});
})();
