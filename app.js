(function(){
'use strict';
var BASE=(document.documentElement.getAttribute('data-base')||'').replace(/\/$/,'');
function U(p){return (p&&p.charAt(0)==='/'&&p.charAt(1)!=='/')?BASE+p:p}
var KEY='jaysalgado_cart_v1', CATALOG=null, CATP=null;
var peso=function(n){n=Math.round(n*100)/100;return '\u20B1'+n.toLocaleString('en-PH',Number.isInteger(n)?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2})};
function load(){try{var c=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(c)?c.filter(function(x){return x&&x.id&&x.qty>0}):[]}catch(e){return []}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}badge();document.dispatchEvent(new CustomEvent('cart:change'))}
function getCatalog(){if(CATALOG)return Promise.resolve(CATALOG);if(!CATP)CATP=fetch(U('/data/catalog.json')).then(function(r){return r.json()}).then(function(j){CATALOG={};j.forEach(function(b){CATALOG[b.id]=b});return CATALOG});return CATP}
function count(){return load().reduce(function(a,x){return a+x.qty},0)}
function badge(){var n=count();document.querySelectorAll('[data-cartcount]').forEach(function(e){e.textContent=n;e.dataset.n=n});document.querySelectorAll('[data-cartbtn]').forEach(function(b){b.setAttribute('aria-label','Cart, '+n+(n===1?' item':' items'))})}
function add(id,q){var c=load(),f=c.find(function(x){return x.id===id});if(f)f.qty+=q||1;else c.push({id:id,qty:q||1});save(c)}
function setQty(id,q){var c=load();c.forEach(function(x){if(x.id===id)x.qty=q});save(c.filter(function(x){return x.qty>0}))}
function totals(lines){var sub=0,tba=false,n=0;lines.forEach(function(l){n+=l.qty;if(l.b.price_php==null)tba=true;else sub+=Math.round(l.b.price_php*100)*l.qty});return{sub:sub/100,tba:tba,n:n}}
function subText(t){if(!t.n)return peso(0);if(t.tba)return t.sub?peso(t.sub)+' + price coming soon':'Price coming soon';return peso(t.sub)}
function linesOf(cat){return load().map(function(x){return{b:cat[x.id],qty:x.qty}}).filter(function(l){return l.b})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function itemHref(b){return b.slug?U('/book/'+b.slug+'/'):(b.link||U('/books/'))}
function thumb(b){return b.cover?'<img src="'+(function(c){var i=c.indexOf('?');return i<0?c+'-s.jpg':c.slice(0,i)+'-s.jpg'+c.slice(i)})(b.cover)+'" width="64" height="102" alt="Cover of '+esc(b.title)+'" loading="lazy">':'<span class="nothumb" aria-hidden="true" style="display:flex;width:64px;height:86px;align-items:center;justify-content:center;background:#001449;color:#F5C518;border-radius:4px;font-weight:800;font-size:12px;text-align:center">'+(b.kind==='vault'?'60-BOOK<br>VAULT':'BUNDLE')+'</span>'}
function lineHTML(l,withCtl){var b=l.b,p=b.price_php==null?'Price coming soon':peso(b.price_php*l.qty);
return '<li class="line"><a href="'+itemHref(b)+'">'+thumb(b)+'</a><div><h3><a href="'+itemHref(b)+'">'+esc(b.title)+'</a></h3><p class="meta">'+(b.kind==='book'?'PDF ebook':(b.kind==='vault'?'Complete collection':'Pillar bundle'))+' \u00B7 '+(b.price_php==null?'Price coming soon':peso(b.price_php)+' each')+'</p>'+
(withCtl?'<div class="lrow"><div class="qty" role="group" aria-label="Quantity for '+esc(b.title)+'"><button type="button" data-dec="'+b.id+'" aria-label="Decrease quantity">\u2212</button><span aria-live="polite">'+l.qty+'</span><button type="button" data-inc="'+b.id+'" aria-label="Increase quantity">+</button></div><strong>'+p+'</strong><button type="button" class="rm" data-rm="'+b.id+'">Remove</button></div>':'<div class="lrow"><span class="meta">Qty '+l.qty+'</span><strong>'+p+'</strong></div>')+'</div></li>'}
function bindCtl(root){root.addEventListener('click',function(e){var t=e.target.closest('[data-inc],[data-dec],[data-rm]');if(!t)return;var id=+(t.dataset.inc||t.dataset.dec||t.dataset.rm),cur=(load().find(function(x){return x.id===id})||{}).qty||0;
if(t.dataset.inc)setQty(id,cur+1);else if(t.dataset.dec)setQty(id,cur-1);else setQty(id,0)})}
var tt;function toast(m){var t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2200)}
var drawer,ovl,lastF;
function renderDrawer(){if(!drawer)return;getCatalog().then(function(cat){var ls=linesOf(cat),body=drawer.querySelector('.dbody'),t=totals(ls);
body.innerHTML=ls.length?'<ul>'+ls.map(function(l){return lineHTML(l,true)}).join('')+'</ul>':'<div class="emptycart" style="border:0"><h3 class="hf" style="font-size:24px">Your cart is empty</h3><p>Browse the ebooks and add the ones you want.</p><a class="btn btn-gold" href="'+U('/books/')+'">Browse all books</a></div>';
drawer.querySelector('[data-sub]').textContent=subText(t);drawer.querySelector('.dfoot').hidden=!ls.length})}
function openD(){if(!drawer)return;lastF=document.activeElement;renderDrawer();drawer.classList.add('on');ovl.classList.add('on');drawer.setAttribute('aria-hidden','false');drawer.querySelector('.x').focus();document.body.style.overflow='hidden'}
function closeD(){if(!drawer)return;drawer.classList.remove('on');ovl.classList.remove('on');drawer.setAttribute('aria-hidden','true');document.body.style.overflow='';if(lastF)lastF.focus()}
document.addEventListener('keydown',function(e){if(!drawer||!drawer.classList.contains('on'))return;if(e.key==='Escape')closeD();if(e.key==='Tab'){var f=drawer.querySelectorAll('button,a[href]'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});

function initCatalog(grid){
var cards=[].slice.call(grid.querySelectorAll('.card')),q='',cat='All',sort='featured',qi=document.getElementById('q'),sel=document.getElementById('sort'),cnt=document.getElementById('count'),empty=document.getElementById('empty'),chips=document.querySelectorAll('.chip');
function pv(c,hi){var p=c.dataset.p;return p===''?(hi?-1:1e9):+p}
function apply(){var s=q.trim().toLowerCase(),vis=[];cards.forEach(function(c){var ok=(cat==='All'||c.dataset.cat===cat)&&(!s||c.dataset.s.indexOf(s)>-1);c.hidden=!ok;if(ok)vis.push(c)});
var key={title:function(a,b){return a.dataset.t.localeCompare(b.dataset.t)},plo:function(a,b){return pv(a)-pv(b)},phi:function(a,b){return pv(b,1)-pv(a,1)},featured:function(a,b){return a.dataset.o-b.dataset.o}}[sort]||function(a,b){return a.dataset.o-b.dataset.o};
vis.sort(key).forEach(function(c){c.parentNode.appendChild(c)});
if(cnt)cnt.textContent=vis.length+(vis.length===1?' book':' books');if(empty)empty.hidden=vis.length>0}
if(qi)qi.addEventListener('input',function(){q=qi.value;apply()});
if(sel)sel.addEventListener('change',function(){sort=sel.value;apply()});
chips.forEach(function(ch){ch.addEventListener('click',function(){cat=ch.dataset.cat;chips.forEach(function(c){c.setAttribute('aria-pressed',c===ch?'true':'false')});apply()})});
var m=/[?&]pillar=([^&]+)/.exec(location.search);if(m){var want=decodeURIComponent(m[1]);chips.forEach(function(c){if(c.dataset.cat===want){cat=want;chips.forEach(function(d){d.setAttribute('aria-pressed',d===c?'true':'false')})}})}
apply()}

function initCart(cp){
bindCtl(cp);
function paint(){getCatalog().then(function(cat){var ls=linesOf(cat),t=totals(ls);
cp.innerHTML=ls.length?'<ul class="lines">'+ls.map(function(l){return lineHTML(l,true)}).join('')+'</ul><div class="csum"><a href="'+U('/books/')+'">\u2190 Continue shopping</a><div><strong>Subtotal: <span>'+subText(t)+'</span></strong> <a class="btn btn-gold" href="'+U('/checkout/')+'">Checkout</a></div></div>':'<div class="emptycart"><h2 class="hf" style="font-size:28px">Your cart is empty</h2><p>Browse the ebooks and add the ones you want.</p><a class="btn btn-gold" href="'+U('/books/')+'">Browse all books</a></div>'})}
document.addEventListener('cart:change',paint);paint()}

function initCheckout(cop){var box=document.getElementById('cosummary');if(!box)return;
function paint(){getCatalog().then(function(cat){var ls=linesOf(cat),t=totals(ls);box.innerHTML=ls.length?'<ul class="lines">'+ls.map(function(l){return lineHTML(l,false)}).join('')+'</ul><div class="row"><span>Total</span><span>'+subText(t)+'</span></div>':'<p>Your cart is empty. <a href="'+U('/books/')+'">Browse all books</a></p>'})}
document.addEventListener('cart:change',paint);paint();
var f=document.getElementById('coform');if(f)f.addEventListener('submit',function(e){e.preventDefault()})}

function initNewsletter(){var f=document.getElementById('newsform');if(!f)return;var msg=document.getElementById('newsmsg');
f.addEventListener('submit',function(e){e.preventDefault();var em=document.getElementById('nemail');
if(!em.value||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value)){msg.textContent='Please enter a valid email address.';em.focus();return}
fetch(U('/data/site.json')).then(function(r){return r.json()}).catch(function(){return {}}).then(function(s){
if(s&&s.newsletter_endpoint){return fetch(s.newsletter_endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({email:em.value})}).then(function(){msg.textContent='Thanks for subscribing!';f.reset()})}
msg.textContent='Thanks! Newsletter signup opens soon.';f.reset()})})}

document.addEventListener('DOMContentLoaded',function(){
drawer=document.getElementById('drawer');ovl=document.getElementById('ovl');badge();
if(drawer){bindCtl(drawer);drawer.querySelector('.x').addEventListener('click',closeD);ovl.addEventListener('click',closeD);document.addEventListener('cart:change',function(){if(drawer.classList.contains('on'))renderDrawer()})}
document.addEventListener('click',function(e){var a=e.target.closest('[data-add]');if(!a)return;add(+a.dataset.add,1);if(a.dataset.open==='1')openD();else toast('Added to cart: '+a.dataset.title)});
var mb=document.getElementById('menubtn'),mn=document.getElementById('mnav');if(mb)mb.addEventListener('click',function(){var o=mn.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
var grid=document.getElementById('grid');if(grid&&document.querySelector('.tools'))initCatalog(grid);
var cp=document.getElementById('cartpage');if(cp)initCart(cp);
var cop=document.getElementById('checkoutpage');if(cop)initCheckout(cop);
initNewsletter();
});
})();
/* Reader Testimonials carousel (book pages only; no-op elsewhere) */
(function(){
'use strict';
var cars=document.querySelectorAll('[data-tcar]');if(!cars.length)return;
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
Array.prototype.forEach.call(cars,function(car){
var track=car.querySelector('.ttrack'),ctl=car.querySelector('.tctl');
if(!track||!ctl||track.children.length<2)return;
var n=track.children.length,dots=ctl.querySelectorAll('[data-tdot]'),count=ctl.querySelector('.tcount'),cur=-1,raf=0;
ctl.hidden=false;
function idx(){var w=track.clientWidth||1;return Math.max(0,Math.min(n-1,Math.round(track.scrollLeft/w)))}
function paint(i){if(i===cur)return;cur=i;
Array.prototype.forEach.call(dots,function(d,k){if(k===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')});
if(count)count.textContent=(i+1)+' / '+n}
function go(i){i=(i+n)%n;track.scrollTo({left:i*track.clientWidth,behavior:reduce?'auto':'smooth'});paint(i)}
track.addEventListener('scroll',function(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;paint(idx())})},{passive:true});
ctl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
if(b.hasAttribute('data-tprev'))go(cur-1);else if(b.hasAttribute('data-tnext'))go(cur+1);else if(b.hasAttribute('data-tdot'))go(+b.getAttribute('data-tdot'))});
track.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}});
window.addEventListener('resize',function(){track.scrollLeft=cur*track.clientWidth});
paint(idx());
});
})();
