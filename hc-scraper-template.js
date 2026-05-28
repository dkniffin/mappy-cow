export const HC_SCRAPER_TEMPLATE = `(async function(){
  var latMin=LAT_MIN,latMax=LAT_MAX,lngMin=LNG_MIN,lngMax=LNG_MAX,step=STEP;
  var results={},done=0;
  var tot=Math.ceil((latMax-latMin)/step)*Math.ceil((lngMax-lngMin)/step);
  for(var lat=latMin;lat<latMax;lat=Math.round((lat+step)*1000)/1000){
    for(var lng=lngMin;lng<lngMax;lng=Math.round((lng+step)*1000)/1000){
      var clat=(lat+step/2).toFixed(4),clng=(lng+step/2).toFixed(4);
      var lax=Math.round((lat+step)*1000)/1000,lnx=Math.round((lng+step)*1000)/1000;
      var url="/ajax/venues/map?location=area&zoom=10&clat="+clat+"&clng="+clng+"&latMin="+lat+"&latMax="+lax+"&lngMin="+lng+"&lngMax="+lnx;
      try{
        var r=await fetch(url,{headers:{"x-requested-with":"XMLHttpRequest"}});
        var d=await r.json();
        var items=(d&&d.results&&d.results.items)?d.results.items:[];
        for(var i=0;i<items.length;i++){
          var it=items[i],ilat=parseFloat(it.lat),ilng=parseFloat(it.lng);
          if(ilat>=latMin&&ilat<=latMax&&ilng>=lngMin&&ilng<=lngMax&&!results[it.id]){
if(it.entrytype===1&&it.category===0){
            it.hc_category=(it.vegan===1&&it.vegonly===1)?'vegan-rest':(it.vegonly===1?'veg-rest':'veg-opt-rest');
          } else {
            var cm={1:'health-store',2:'veg-store',3:'bakery',4:'bnb',5:'delivery',6:'catering',7:'org',8:'farmers-mkt',10:'food-truck',11:'mkt-vendor',12:'ice-cream',13:'juice-bar',14:'professional',15:'coffee-tea',16:'spa',99:'other'};
            it.hc_category=cm[it.category]||('e'+it.entrytype+'c'+it.category);
          }
            results[it.id]=it;
          }
        }
        done++;
        var allVals=Object.values(results),catCounts={};
        allVals.forEach(function(x){catCounts[x.hc_category]=(catCounts[x.hc_category]||0)+1;});
        var HC_CAT_ORDER=[
    ['vegan-rest','Vegan restaurant'],['veg-rest','Vegetarian restaurant'],['veg-opt-rest','Veg-options restaurant'],
    ['health-store','Health store'],['veg-store','Veg store'],['bakery','Bakery'],['bnb','B&B'],
    ['delivery','Delivery'],['catering','Catering'],['org','Organization'],['farmers-mkt',"Farmer's market"],
    ['food-truck','Food truck'],['mkt-vendor','Market vendor'],['ice-cream','Ice cream'],
    ['juice-bar','Juice bar'],['professional','Professional'],['coffee-tea','Coffee & tea'],['spa','Spa'],['other','Other']
  ];
        var parts=HC_CAT_ORDER.filter(function(e){return catCounts[e[0]];}).map(function(e){return catCounts[e[0]]+" "+e[1];});
        console.log("Tile "+done+"/"+tot+" - "+allVals.length+" total: "+parts.join(", "));
      }catch(e){console.error("Tile error",lat,lng,e);}
      await new Promise(function(r){setTimeout(r,700);});
    }
  }
  var data=Object.values(results);
  var blob=new Blob([JSON.stringify(data)],{type:"application/json"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="happycow.json";a.click();
  var catCounts={};
  data.forEach(function(x){catCounts[x.hc_category]=(catCounts[x.hc_category]||0)+1;});
  var HC_CAT_ORDER=[
    ['vegan-rest','Vegan restaurant'],['veg-rest','Vegetarian restaurant'],['veg-opt-rest','Veg-options restaurant'],
    ['health-store','Health store'],['veg-store','Veg store'],['bakery','Bakery'],['bnb','B&B'],
    ['delivery','Delivery'],['catering','Catering'],['org','Organization'],['farmers-mkt',"Farmer's market"],
    ['food-truck','Food truck'],['mkt-vendor','Market vendor'],['ice-cream','Ice cream'],
    ['juice-bar','Juice bar'],['professional','Professional'],['coffee-tea','Coffee & tea'],['spa','Spa'],['other','Other']
  ];
  var parts=HC_CAT_ORDER.filter(function(e){return catCounts[e[0]];}).map(function(e){return catCounts[e[0]]+" "+e[1];});
  console.log("Done! "+data.length+" total: "+parts.join(", "));
})();`
