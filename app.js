(function(){
'use strict';
var BASE=(document.documentElement.getAttribute('data-base')||'').replace(/\/$/,'');
function U(p){return (p&&p.charAt(0)==='/'&&p.charAt(1)!=='/')?BASE+p:p}
var KEY='jaysalgado_cart_v1', CATALOG=null, CATP=null;
var peso=function(n){n=Math.round(n*100)/100;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
function usdTotal(t){return subText(t)+(t&&!t.tba?' USD':'')}
function load(){try{var c=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(c)?c.filter(function(x){return x&&x.id&&x.qty>0}):[]}catch(e){return []}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}badge();document.dispatchEvent(new CustomEvent('cart:change'))}
function getCatalog(){if(CATALOG)return Promise.resolve(CATALOG);if(!CATP)CATP=fetch(U('/data/catalog.json'),{cache:'no-cache'}).then(function(r){return r.json()}).then(function(j){CATALOG={};j.forEach(function(b){CATALOG[b.id]=b});return CATALOG});return CATP}
function count(){return load().reduce(function(a,x){return a+x.qty},0)}
function badge(){var n=count();document.querySelectorAll('[data-cartcount]').forEach(function(e){e.textContent=n;e.dataset.n=n});document.querySelectorAll('[data-cartbtn]').forEach(function(b){b.setAttribute('aria-label','Cart, '+n+(n===1?' item':' items'))})}
function add(id,q){var c=load(),f=c.find(function(x){return x.id===id});if(f)f.qty+=q||1;else c.push({id:id,qty:q||1});save(c)}
function setQty(id,q){var c=load();c.forEach(function(x){if(x.id===id)x.qty=q});save(c.filter(function(x){return x.qty>0}))}
function totals(lines){var sub=0,tba=false,n=0;lines.forEach(function(l){n+=l.qty;if(l.b.price_usd==null)tba=true;else sub+=Math.round(l.b.price_usd*100)*l.qty});return{sub:sub/100,tba:tba,n:n}}
function subText(t){if(!t.n)return peso(0);if(t.tba)return t.sub?peso(t.sub)+' + price coming soon':'Price coming soon';return peso(t.sub)}
function linesOf(cat){return load().map(function(x){return{b:cat[x.id],qty:x.qty}}).filter(function(l){return l.b})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function itemHref(b){return b.slug?U('/book/'+b.slug+'/'):(b.link||U('/books/'))}
function thumb(b){return b.cover?'<img src="'+(function(c){var i=c.indexOf('?');return i<0?c+'-s.jpg':c.slice(0,i)+'-s.jpg'+c.slice(i)})(b.cover)+'" width="64" height="102" alt="Cover of '+esc(b.title)+'" loading="lazy">':'<span class="nothumb" aria-hidden="true" style="display:flex;width:64px;height:86px;align-items:center;justify-content:center;background:#17212d;color:#F6C431;border-radius:4px;font-weight:800;font-size:12px;text-align:center">'+(b.kind==='vault'?'60-BOOK<br>VAULT':'BUNDLE')+'</span>'}
function lineHTML(l,withCtl){var b=l.b,p=b.price_usd==null?'Price coming soon':peso(Math.round(b.price_usd*100)*l.qty/100);
return '<li class="line"><a href="'+itemHref(b)+'">'+thumb(b)+'</a><div><h3><a href="'+itemHref(b)+'">'+esc(b.title)+'</a></h3><p class="meta">'+(b.kind==='book'?'PDF ebook':(b.kind==='vault'?'Complete collection':'Pillar bundle'))+' \u00B7 '+(b.price_usd==null?'Price coming soon':peso(b.price_usd)+' each'+(b.regular_price_usd!=null?' | Launch Price (regular <del>'+peso(b.regular_price_usd)+'</del>)':''))+'</p>'+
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

function orderRef(){
var k='jaysalgado_order_ref_v1';
try{var s=sessionStorage.getItem(k);if(s&&/^AG-\d{8}-[A-Z0-9]{4}$/.test(s))return s}catch(e){}
var day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/-/g,'');
var chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',x='',buf=new Uint8Array(4);
(window.crypto||window.msCrypto).getRandomValues(buf);
for(var i=0;i<4;i++)x+=chars[buf[i]%chars.length];
var r='AG-'+day+'-'+x;
try{sessionStorage.setItem(k,r)}catch(e){}
return r}
function initThanks(){
try{localStorage.removeItem(KEY);sessionStorage.removeItem('jaysalgado_order_ref_v1')}catch(e){}
badge();document.dispatchEvent(new CustomEvent('cart:change'))}
function initCheckout(root){
var MAX=5*1024*1024,ACCEPT={'image/jpeg':1,'image/png':1,'image/webp':1,'image/gif':1,'image/jpg':1};
var f=document.getElementById('coform'),msg=document.getElementById('coMsg'),btn=document.getElementById('pay');
var file=document.getElementById('slip'),prev=document.getElementById('slipprev'),ferr=document.getElementById('sliperr');
var refEl=document.getElementById('oref'),amtEl=document.getElementById('oamt'),box=document.getElementById('cosummary'),pwarn=document.getElementById('pricewarn');
var fileOk=false,prevUrl=null,ref=orderRef(),lastT=null,lastLs=[];
if(refEl)refEl.textContent=ref;
function currentMethod(){
var on=document.querySelector('.paymethod[aria-selected="true"]')||document.querySelector('.paymethod');
if(!on)return{id:'',label:'',qr:'',note:'',download:'',openUrl:'',openLabel:''};
return{id:on.getAttribute('data-method')||'',label:on.getAttribute('data-label')||on.textContent.trim(),qr:on.getAttribute('data-qr')||'',note:on.getAttribute('data-note')||'',download:on.getAttribute('data-download')||'',openUrl:on.getAttribute('data-open-url')||'',openLabel:on.getAttribute('data-open-label')||''}}
function applyMethod(b){
document.querySelectorAll('.paymethod').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});
var m=currentMethod(),img=document.getElementById('payqr'),save=document.getElementById('saveqr'),note=document.getElementById('paynote'),hid=document.getElementById('fomethod'),openp=document.getElementById('openpay');
if(img&&m.qr){img.src=m.qr;img.alt=m.label+' QR code. Scan to pay. '+(m.note||'Transfer fees may apply.')}
if(save&&m.qr){save.href=m.qr;save.setAttribute('download',m.download||('afam-guide-'+m.id+'-qr.jpg'))}
if(note){note.textContent=m.note||'';note.hidden=!m.note}
if(openp){
if(m.openUrl){openp.href=m.openUrl;openp.textContent=m.openLabel||('Open in '+m.label);openp.hidden=false}
else{openp.removeAttribute('href');openp.hidden=true}}
if(hid)hid.value=m.label}
document.querySelectorAll('.paymethod').forEach(function(b){b.addEventListener('click',function(){applyMethod(b)})});
function setErr(t){if(!ferr)return;if(!t){ferr.hidden=true;ferr.textContent='';return}ferr.hidden=false;ferr.textContent=t}
function digitsPlus(s){return String(s||'').trim().replace(/[\s\-]/g,'')}
function validEmail(s){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)}
function emailsMatch(){
var a=(document.getElementById('em')&&document.getElementById('em').value||'').trim();
var b=(document.getElementById('em2')&&document.getElementById('em2').value||'').trim();
return !!a&&!!b&&a.toLowerCase()===b.toLowerCase()}
function validMobile(raw){
var s=digitsPlus(raw);
if(/^09\d{9}$/.test(s))return true;
if(/^\+\d{7,15}$/.test(s))return true;
return false}
function canonicalMobile(raw){
var s=digitsPlus(raw);
if(/^09\d{9}$/.test(s))return '+63'+s.slice(1);
return s}
function val(id){var e=document.getElementById(id);return(e&&e.value||'').trim()}
function giftState(){
var c=document.getElementById('isgift');
return{on:!!(c&&c.checked),name:val('gnm'),email:val('gem'),message:val('gmsg')}}
function applyGift(){
var c=document.getElementById('isgift'),gb=document.getElementById('giftfields');
if(!c||!gb)return;
var on=c.checked;gb.hidden=!on;
['gnm','gem','gmsg'].forEach(function(id){var e=document.getElementById(id);if(e){e.disabled=!on;if(id!=='gmsg')e.required=on}})}
var giftChk=document.getElementById('isgift');
if(giftChk)giftChk.addEventListener('change',function(){applyGift();checkReady()});
applyGift();
function checkReady(){
if(!f||!btn)return false;
var nm=val('nm'),em=val('em'),em2=val('em2'),mob=val('mob');
var emOk=validEmail(em),match=emailsMatch(),mobOk=validMobile(mob);
var em2err=document.getElementById('em2err');
if(em2err)em2err.hidden=!(em2&&!match);
var moberr=document.getElementById('moberr');
if(moberr){
if(mob&&!mobOk){moberr.hidden=false;moberr.textContent='Enter a Philippine number (09\u2026 or +63 9\u2026) or an international number starting with +.'}
else{moberr.hidden=true;moberr.textContent=''}}
var cartOk=lastLs.length>0&&!!lastT&&!lastT.tba;
if(pwarn)pwarn.hidden=!(lastLs.length>0&&lastT&&lastT.tba);
var g=giftState(),gerr=document.getElementById('gemerr');
if(gerr)gerr.hidden=!(g.on&&g.email&&!validEmail(g.email));
var giftOk=!g.on||(g.name.length>1&&validEmail(g.email));
var ok=cartOk&&nm.length>1&&emOk&&match&&mobOk&&fileOk&&giftOk;
btn.disabled=!ok;return ok}
function itemsText(ls,t,rf,buyer){
var lines=ls.map(function(l){
var unit=l.b.price_usd==null?'Price coming soon':peso(l.b.price_usd);
var lineTot=l.b.price_usd==null?'\u2014':peso(Math.round(l.b.price_usd*100)*l.qty/100);
return l.qty+' \u00d7 '+l.b.title+' \u2014 '+lineTot+(l.qty>1?' ('+unit+' each)':'')+(l.b.regular_price_usd!=null?' [launch price; regular '+peso(l.b.regular_price_usd)+']':'')});
buyer=buyer||{};
var head=[];
if(buyer.name)head.push('Buyer name: '+buyer.name);
if(buyer.email)head.push('Email: '+buyer.email);
if(buyer.mobile)head.push('Mobile: '+buyer.mobile);
if(buyer.gift&&buyer.gift.on){head.push('GIFT ORDER: Yes');head.push('Gift for: '+buyer.gift.name+' <'+buyer.gift.email+'>, from '+(buyer.name||'the buyer'));if(buyer.gift.message)head.push('Gift message: '+buyer.gift.message)}
head.push('Payment method: '+currentMethod().label);
head.push('Reference: '+rf);
head.push('');
head.push('Order:');
return head.concat(lines,['Total: '+usdTotal(t)]).join('\n')}
function paint(){
getCatalog().then(function(cat){
var ls=linesOf(cat),t=totals(ls);lastLs=ls;lastT=t;
if(amtEl)amtEl.textContent=ls.length?usdTotal(t):'\u2014';
if(!ls.length){root.innerHTML='<div class="emptycart"><h2 class="hf" style="font-size:28px">Your cart is empty</h2><p>Add a book before you check out.</p><a class="btn btn-gold" href="'+U('/books/')+'">Browse all books</a></div>';return}
if(box)box.innerHTML='<ul class="lines">'+ls.map(function(l){return lineHTML(l,false)}).join('')+'</ul><div class="row"><span>Total</span><span>'+usdTotal(t)+'</span></div>'+(t.tba?'<p class="note">Some prices are still to be announced ("Price coming soon"), so this order cannot be completed yet.</p>':'');
checkReady()})}
function onFile(){
fileOk=false;if(prevUrl){URL.revokeObjectURL(prevUrl);prevUrl=null}
if(prev){prev.hidden=true;prev.innerHTML=''}
var fl=file.files&&file.files[0];
if(!fl){setErr('');checkReady();return}
var typ=(fl.type||'').toLowerCase(),name=(fl.name||'').toLowerCase(),byExt=/\.(jpe?g|png|webp|gif)$/.test(name);
if(!(ACCEPT[typ]||(!typ&&byExt))){setErr('Please upload an image file (JPG, PNG or WebP).');file.value='';checkReady();return}
if(fl.size>MAX){setErr('That image is too large. Please use a file of 5 MB or less.');file.value='';checkReady();return}
setErr('');fileOk=true;prevUrl=URL.createObjectURL(fl);
if(prev){prev.hidden=false;prev.innerHTML='<img src="'+prevUrl+'" alt="Preview of your payment screenshot">'}
checkReady()}
if(file)file.addEventListener('change',onFile);
if(f){
f.addEventListener('input',checkReady);
f.addEventListener('change',checkReady);
f.addEventListener('submit',function(e){
e.preventDefault();
if(!checkReady()){if(f.reportValidity)f.reportValidity();return}
var buyerName=val('nm'),buyerEmail=val('em'),buyerMobile=canonicalMobile(val('mob'));
document.getElementById('em').value=buyerEmail;
document.getElementById('mob').value=buyerMobile;
if(document.getElementById('foref'))document.getElementById('foref').value=ref;
if(document.getElementById('fotot'))document.getElementById('fotot').value=usdTotal(lastT);
if(document.getElementById('foitems'))document.getElementById('foitems').value=itemsText(lastLs,lastT,ref,{name:buyerName,email:buyerEmail,mobile:buyerMobile,gift:giftState()});
if(document.getElementById('fomethod'))document.getElementById('fomethod').value=currentMethod().label;
var mock=!!window.__JS_MOCK_SUBMIT__||f.getAttribute('data-mock')==='1';
if(mock){
if(msg){msg.hidden=false;msg.textContent='Order ready (test). Nothing was sent.'}
document.dispatchEvent(new CustomEvent('checkout:mocksubmit',{detail:{ref:ref,total:usdTotal(lastT),method:currentMethod().label,email:buyerEmail,mobile:buyerMobile,name:buyerName}}));
location.href=U('/checkout/thanks/');return}
btn.disabled=true;btn.textContent='Sending\u2026';
f.submit()})}
document.addEventListener('cart:change',paint);paint()}

function initNewsletter(){var f=document.getElementById('newsform');if(!f)return;var msg=document.getElementById('newsmsg');
f.addEventListener('submit',function(e){var em=document.getElementById('nemail');
if(!em.value||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value)){e.preventDefault();msg.textContent='Please enter a valid email address.';em.focus();return}
var fr=document.getElementById('newsframe');if(!fr)return;
e.preventDefault();var btn=f.querySelector('button[type=submit]');if(btn)btn.disabled=true;msg.textContent='Subscribing\u2026';
var done=false;fr.onload=function(){if(done)return;done=true;msg.textContent='Thanks for subscribing!';f.reset();if(btn)btn.disabled=false};
f.submit()})}
if(location.search.indexOf('subscribed=1')>=0){var m0=document.getElementById('newsmsg');if(m0)m0.textContent='Thanks for subscribing!'}

document.addEventListener('DOMContentLoaded',function(){
drawer=document.getElementById('drawer');ovl=document.getElementById('ovl');badge();
if(drawer){bindCtl(drawer);drawer.querySelector('.x').addEventListener('click',closeD);ovl.addEventListener('click',closeD);document.addEventListener('cart:change',function(){if(drawer.classList.contains('on'))renderDrawer()})}
document.addEventListener('click',function(e){var a=e.target.closest('[data-add]');if(!a)return;add(+a.dataset.add,1);if(a.dataset.open==='1')openD();else toast('Added to cart: '+a.dataset.title)});
var mb=document.getElementById('menubtn'),mn=document.getElementById('mnav');if(mb)mb.addEventListener('click',function(){var o=mn.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
var grid=document.getElementById('grid');if(grid&&document.querySelector('.tools'))initCatalog(grid);
var cp=document.getElementById('cartpage');if(cp)initCart(cp);
var cop=document.getElementById('checkoutpage');if(cop)initCheckout(cop);
var th=document.getElementById('thankspage');if(th)initThanks();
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
