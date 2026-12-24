(function(){
var LC='https://lunaceram.com',P=null;
function db(){return P||(P=window.fetch.call(window,'lc-produkte.json').then(function(r){return r.json()}).catch(function(){return {}}))}
var of=window.fetch.bind(window);
window.fetch=function(u,o){
  var s=typeof u=='string'?u:(u&&u.url)||'';
  var m=s.match(/^\/products\/([^/?#]+)\.js/);
  if(m)return db().then(function(d){var p=d[decodeURIComponent(m[1])];return new Response(p?JSON.stringify(p):'null',{status:p?200:404,headers:{'Content-Type':'application/json'}})});
  if(s.charAt(0)=='/'&&s.charAt(1)!='/')return of(LC+s,o);
  return of(u,o);
};
function ext(h){return /^\/(products|collections|pages|search|cart|account|blogs)(\/|$|\?)/.test(h)}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href');if(h&&/^\/pages\/konfigurator-waschtisch-arbeitsplatte/.test(h)){e.preventDefault();location.href='waschtisch-konfigurator.html'+h.replace(/^[^?#]*/,'');return}if(h&&ext(h)){e.preventDefault();window.open(LC+h,'_blank','noopener')}
},true);
var SIP=Event.prototype.stopImmediatePropagation;Event.prototype.stopImmediatePropagation=function(){this.__lcStop=1;return SIP.apply(this,arguments)};
document.addEventListener('submit',function(e){
  var f=e.target;if(!f||!/\/contact/.test(f.getAttribute('action')||''))return;
  e.preventDefault();
  setTimeout(function(){
    if(e.__lcStop)return;
    var t=['Anfrage über fliesenleger-rheine.de',''],body='';
    Array.prototype.forEach.call(f.elements,function(el){
      if(!el.name||el.type=='submit'||el.type=='button')return;
      if((el.type=='checkbox'||el.type=='radio')&&!el.checked)return;
      var v=(el.value||'').trim();if(!v)return;
      var n=el.name.replace(/^contact\[|\]$/g,'');if(n=='form_type'||n=='utf8')return;
      if(n=='body'){body=v;return}
      t.push(n.charAt(0).toUpperCase()+n.slice(1)+': '+v);
    });
    if(body)t.push('',body);
    location.href='mailto:info@fliesen-unik.de?subject='+encodeURIComponent('Anfrage Konfigurator')+'&body='+encodeURIComponent(t.join('\n').slice(0,1800));
  },0);
},true);
window.Shopify=window.Shopify||{designMode:false};
})();
