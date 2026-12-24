(function(){
  document.querySelectorAll("[data-pay]").forEach(function(el){
    var url=PAY[el.getAttribute("data-pay")]||"";
    if(url.indexOf("https://")!==0)return;
    var a=document.createElement("a");
    a.className="btn";a.href=url;a.target="_blank";a.rel="noopener";
    a.textContent=el.getAttribute("data-pay")==="rvpark"?"Pay RV park total":"Pay online";
    el.textContent="";el.appendChild(a);
  });
  var spots=document.getElementById("spots"),out=document.getElementById("rvtotal");
  if(spots)spots.addEventListener("input",function(){
    var n=Number(spots.value);
    out.textContent=spots.value!==""&&Number.isInteger(n)&&n>=0
      ?"Your total: $"+(200+5*n).toLocaleString("en-US")+" per year"
      :"Enter your spots to see the total.";
  });
})();
