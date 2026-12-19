(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var G=window.gsap&&window.ScrollTrigger&&!reduce?window.gsap:null;
function $(s){return document.querySelector(s)}
function $$(s){return [].slice.call(document.querySelectorAll(s))}
function press(list,i){list.forEach(function(b,n){b.setAttribute('aria-pressed',n===i)})}
function seen(el,cb,th){if(!('IntersectionObserver' in window)){cb(true);return}new IntersectionObserver(function(e){cb(e[0].isIntersecting)},{threshold:th||.3}).observe(el)}
/* таймер, который идёт только пока блок на экране и замолкает после нажатия */
function cycle(el,n,show,ms){var t,i=0,stop=false;seen(el,function(v){clearInterval(t);if(v&&!stop&&!reduce)t=setInterval(function(){i=(i+1)%n;show(i)},ms)});return function(k){stop=true;clearInterval(t);i=k;show(k)}}

/* станции */
var sts=$$('.st'),cur=0,picked=false;
function station(i){
  if(i===cur)return;cur=i;press(sts,i);var d=sts[i].dataset;
  $('#dn').textContent=d.n;$('#dt').textContent=d.t;
  $('#dimg').hidden=!d.img;$('#dw').hidden=!!d.img;if(d.img)$('#dimg').src='media/'+d.img+'.jpg';
  if(G)G.fromTo('#det',{x:24,opacity:.3},{x:0,opacity:1,duration:.4,ease:'power2.out',overwrite:true});
}
var train=$('.train'),fill=$('#fill');
function place(i){var y=sts[i].offsetTop+sts[i].offsetHeight/2-18;fill.style.transform='scaleY('+(i/(sts.length-1))+')';train.style.transition='transform .35s';train.style.transform='translateY('+y+'px)'}
sts.forEach(function(b,i){b.addEventListener('click',function(){picked=true;station(i);place(i)})});

/* отзывы, мокап, гайды */
$$('#deck button').forEach(function(b){b.addEventListener('click',function(){$$('#deck button').forEach(function(x){x.classList.toggle('up',x===b)})})});
var panes=$$('.pane'),dots=$$('#dots .chip');
var goPane=cycle($('#phone'),3,function(i){panes.forEach(function(p,n){p.classList.toggle('on',n===i)});press(dots,i)},2800);
dots.forEach(function(b,i){b.addEventListener('click',function(){goPane(i)})});
var gm=$$('#gphone>*'),gl=$$('#gl .chip'),gi=0,gv=false;
function play(){gm.forEach(function(m,n){if(m.tagName!=='VIDEO')return;if(n===gi&&gv&&!reduce){var p=m.play();p&&p.catch(function(){})}else m.pause()})}
function guide(i){gi=i;gm.forEach(function(m,n){m.classList.toggle('on',n===i)});press(gl,i);play()}
var goGuide=cycle($('#gphone'),5,guide,4200);
gl.forEach(function(b,i){b.addEventListener('click',function(){goGuide(i)})});
seen($('#gphone'),function(v){gv=v;play()},.2);

/* табло */
var gs=$$('.board .g');
if(!reduce){var k=0;setInterval(function(){var g=gs[k++%gs.length];g.classList.remove('fl');void g.offsetWidth;g.classList.add('fl')},1500)}

if(!G){place(0);return}
G.registerPlugin(ScrollTrigger);window.SplitText&&G.registerPlugin(SplitText);
ScrollTrigger.config({ignoreMobileResize:true});
G.to('#prog',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});
G.from('.brow',{rotationX:-90,transformPerspective:500,duration:.7,stagger:.15,delay:.15,ease:'back.out(1.6)'});
G.from('.radio',{y:40,scale:.7,duration:.8,ease:'back.out(2.2)'});
document.fonts.ready.then(function(){
  $$('#h1,.h2').forEach(function(h){
    var t=h;if(window.SplitText){t=new SplitText(h,{type:'words',wordsClass:'wd'}).words}
    var o={yPercent:70,opacity:0,rotation:4,duration:.7,ease:'back.out(2)',stagger:.05};
    if(h.id!=='h1')o.scrollTrigger={trigger:h,start:'top 90%',once:true};
    G.from(t,o);
  });
  ScrollTrigger.refresh();
});
/* поезд идёт по станциям вместе с прокруткой */
ScrollTrigger.create({trigger:'#line',start:'top 70%',end:'bottom 45%',onUpdate:function(s){
  if(picked)return;var i=Math.round(s.progress*(sts.length-1));station(i);place(i);
}});
place(0);
/* шум превращается в слова */
G.fromTo('.fw .b',{rotationX:-90,opacity:0},{rotationX:0,opacity:1,stagger:.3,ease:'none',scrollTrigger:{trigger:'#noise',start:'top 85%',end:'top 40%',scrub:.4}});
G.fromTo('.fw .a',{opacity:1,rotationX:0},{opacity:0,rotationX:90,stagger:.3,ease:'none',scrollTrigger:{trigger:'#noise',start:'top 85%',end:'top 40%',scrub:.4}});
G.from('#phone',{rotation:-9,y:70,duration:1,ease:'back.out(1.5)',scrollTrigger:{trigger:'#phone',start:'top 88%',once:true}});
$$('[data-count]').forEach(function(b){var o={v:0},to=+b.dataset.count;G.to(o,{v:to,duration:1.5,ease:'power2.out',scrollTrigger:{trigger:b,start:'top 92%',once:true},onUpdate:function(){b.textContent=Math.round(o.v)+'+'}})});
G.from('#gl .chip',{scale:.4,opacity:0,stagger:.07,duration:.5,ease:'back.out(2.4)',scrollTrigger:{trigger:'#gl',start:'top 90%',once:true}});
G.from('#deck button',{x:function(i){return i?220:-220},rotation:function(i){return i?18:-18},opacity:0,duration:.9,stagger:.15,ease:'power3.out',scrollTrigger:{trigger:'#deck',start:'top 80%',once:true},clearProps:'all'});
G.from('.price',{rotationX:-60,transformPerspective:700,opacity:0,duration:.6,stagger:.14,ease:'back.out(1.7)',scrollTrigger:{trigger:'.prices',start:'top 90%',once:true},clearProps:'all'});
})();
