

(function(){
  "use strict";
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* ---------- lift header, drawer, footer and floaters out of the page builder's
     container so they span the full width and the sticky header works ---------- */
  (function(){
    var B=document.body, first=B.firstChild;
    ['zp-top','zp-hdr','zp-scrim','zp-drw'].forEach(function(id){var el=document.getElementById(id);if(el)B.insertBefore(el,first)});
    var f=document.querySelector('.zp-ftr');if(f)B.appendChild(f);
    ['zp-wa','zp-totop'].forEach(function(c){var el=document.querySelector('.'+c);if(el)B.appendChild(el)});
    var sp=document.querySelector('svg[data-zp-sprite]');if(sp)B.insertBefore(sp,B.firstChild);
  })();

  /* ---------- header: scroll state, progress, drawer ---------- */
  var hdr=$('#zp-hdr'), prog=$('#zp-progress'), totop=$('#zp-totop');
  function onScroll(){
    var y=window.scrollY||0, h=document.documentElement.scrollHeight-window.innerHeight;
    hdr&&hdr.classList.toggle('scrolled',y>10);
    prog&&(prog.style.width=(h>0?(y/h*100):0)+'%');
    totop&&totop.classList.toggle('show',y>900);
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  totop&&totop.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
  var body=document.body;
  function drw(o){body.classList.toggle('zp-open',o)}
  $('#zp-burger')&&$('#zp-burger').addEventListener('click',function(){drw(true)});
  $('#zp-x')&&$('#zp-x').addEventListener('click',function(){drw(false)});
  $('#zp-scrim')&&$('#zp-scrim').addEventListener('click',function(){drw(false)});
  $$('#zp-drw nav a').forEach(function(a){a.addEventListener('click',function(){drw(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')drw(false)});



  /* ---------- mark the current page in the menus ---------- */
  (function(){
    var norm=function(p){p=(p||'/').split('#')[0].split('?')[0];if(!/\/$/.test(p)&&!/\.html?$/.test(p))p+='/';return p};
    var cur=norm(location.pathname);
    $$('[data-path]').forEach(function(el){var p=norm(el.getAttribute('data-path'));if(p===cur||(p!=='/'&&cur.indexOf(p)===0))el.classList.add('on')});
  })();
  /* ---------- header: hide on scroll down, show on scroll up; mega panels ---------- */
  (function(){
    var h=document.getElementById('zp-hdr'); if(!h)return;
    var last=window.scrollY||0, btns=$$('.zh .nav>button[data-mm]'), panels=$$('.zh .mm'), openId=null, tOut=null, tOpen=0;
    function close(){openId=null;btns.forEach(function(b){b.setAttribute('aria-expanded','false')});panels.forEach(function(p){p.classList.remove('open')});h.classList.remove('menu-open')}
    function open(id){clearTimeout(tOut);if(openId!==id)tOpen=Date.now();openId=id;btns.forEach(function(b){b.setAttribute('aria-expanded',b.getAttribute('data-mm')===id?'true':'false')});panels.forEach(function(p){p.classList.toggle('open',p.id===id)});h.classList.add('menu-open')}
    btns.forEach(function(b){var id=b.getAttribute('data-mm');
      b.addEventListener('mouseenter',function(){open(id)});
      b.addEventListener('click',function(e){e.preventDefault();if(openId===id&&Date.now()-tOpen>600)close();else open(id)});
      b.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();open(id);var f=document.querySelector('#'+id+' a');f&&f.focus()}});
    });
    h.addEventListener('mouseleave',function(){tOut=setTimeout(close,220)});
    h.addEventListener('mouseenter',function(){clearTimeout(tOut)});
    $$('.zh .nav>a').forEach(function(a){a.addEventListener('mouseenter',close)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
    document.addEventListener('click',function(e){if(openId&&!h.contains(e.target))close()});
    window.addEventListener('scroll',function(){var y=window.scrollY||0;
      if(!openId&&y>320&&y>last+4)h.classList.add('hide');
      else if(y<last-4||y<320)h.classList.remove('hide');
      document.body.classList.toggle('zh-hidden',h.classList.contains('hide'));
      last=y;},{passive:true});
  })();
  /* active nav */
  var navLinks=$$('.zp-nav>a[href^="#"]');
  if('IntersectionObserver' in window){
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){navLinks.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    ['zp-about','zp-projects','zp-network','zp-leadership','zp-voice'].forEach(function(id){var el=document.getElementById(id);el&&so.observe(el)});
  }

  /* ---------- reveal + counters ---------- */
  function fmt(n){return n>=1000?n.toLocaleString('en-US'):String(n)}
  function count(el){
    if(el.__done)return; el.__done=1;
    var to=+el.getAttribute('data-count'), suf=el.getAttribute('data-suf')||'', sup=el.querySelector('sup,small'), keep=sup?sup.outerHTML:'';
    var t0=null, d=1600;
    function step(t){ if(!t0)t0=t; var p=Math.min((t-t0)/d,1), e=1-Math.pow(1-p,3);
      el.innerHTML=fmt(Math.round(to*e))+(suf?'<sup>'+suf+'</sup>':'')+keep; if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  function fill(root){$$('b[data-w]',root).forEach(function(b){b.style.width=b.getAttribute('data-w')+'%'})}
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');$$('[data-count]',e.target).forEach(count);if(e.target.hasAttribute('data-count'))count(e.target);fill(e.target);io.unobserve(e.target)}})},{threshold:.12});
    $$('.zp-page .rv').forEach(function(el){io.observe(el)});
    $$('.zp-page [data-count]').forEach(function(el){if(!el.closest('.rv'))io.observe(el)});
  } else { $$('.zp-page .rv').forEach(function(el){el.classList.add('in')}); $$('[data-count]').forEach(count); fill(document); }

  /* ---------- hero slider + rotating word ---------- */
  var slides=$$('#zp-slides .slide'), pager=$('#zp-pager'), cap=$('#zp-cap'), si=0, sT;
  slides.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Slide '+(i+1));b.addEventListener('click',function(){go(i)});pager.appendChild(b)});
  function go(i){slides[si].classList.remove('on');pager.children[si].classList.remove('on');si=i;slides[si].classList.add('on');var pb=pager.children[si];pb.classList.remove('on');void pb.offsetWidth;pb.classList.add('on');cap&&(cap.textContent=slides[si].getAttribute('data-cap'));clearTimeout(sT);sT=setTimeout(function(){go((si+1)%slides.length)},7000)}
  if(slides.length){go(0)}
  var rot=$('#zp-rot'), words=rot?JSON.parse(rot.getAttribute('data-words')||'[]'):[], colors=rot?JSON.parse(rot.getAttribute('data-colors')||'[]'):[], wi=0;
  if(rot&&words.length){setInterval(function(){var sp=rot.firstElementChild;sp.classList.add('out');setTimeout(function(){wi=(wi+1)%words.length;sp.textContent=words[wi];rot.style.color=colors[wi%colors.length]||'';sp.classList.remove('out');sp.classList.add('in');void sp.offsetWidth;sp.classList.remove('in')},420)},2600)}

  /* ---------- spheres: tap to open on touch, link from hero bar ---------- */
  var sph=$$('.zp-sph');
  sph.forEach(function(s){s.addEventListener('click',function(){sph.forEach(function(x){x.classList.toggle('on',x===s&&!s.classList.contains('on'))})})});
  $$('.zp-spherebar a').forEach(function(a){a.addEventListener('click',function(){var i=+a.getAttribute('data-sph');setTimeout(function(){sph.forEach(function(x,j){x.classList.toggle('on',j===i)})},500)})});

  /* ---------- services tabs ---------- */
  var tabs=$$('#zp-svc .tab'), panes=$$('#zp-svc .pane');
  function svc(i){tabs.forEach(function(t,j){t.classList.toggle('on',j===i);t.setAttribute('aria-selected',j===i)});panes.forEach(function(p,j){p.classList.toggle('on',j===i)})}
  tabs.forEach(function(t,i){t.addEventListener('click',function(){svc(i)})});
  $$('[data-svc]').forEach(function(a){a.addEventListener('click',function(){svc(+a.getAttribute('data-svc'))})});

  /* ---------- projects: filter, featured slideshow, season toggle ---------- */
  var fbtn=$$('#zp-filters button'), cards=$$('#zp-pgrid .zp-pc'), feat=$('.zp-feature');
  fbtn.forEach(function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f');fbtn.forEach(function(x){x.classList.toggle('on',x===b)});
    cards.forEach(function(c){var show=f==='all'||(' '+c.getAttribute('data-s')+' ').indexOf(' '+f+' ')>-1;c.classList.toggle('hide',!show);if(show)c.classList.add('in')});
    if(feat){var fs=f==='all'||(' '+feat.getAttribute('data-s')+' ').indexOf(' '+f+' ')>-1;feat.style.display=fs?'':'none'}})});
  var fph=$$('#zp-fmedia .ph'), fi=0; if(fph.length>1)setInterval(function(){fph[fi].classList.remove('on');fi=(fi+1)%fph.length;fph[fi].classList.add('on')},4200);
  var sbtn=$$('#zp-season button');
  function season(k){sbtn.forEach(function(b){b.classList.toggle('on',b.getAttribute('data-k')===k)});$$('#zp-cover .row').forEach(function(r){var b=r.querySelector('b'),em=r.querySelector('em');b.style.width=b.getAttribute('data-'+k)+'%';em.textContent=em.getAttribute('data-'+k)})}
  sbtn.forEach(function(b){b.addEventListener('click',function(){season(b.getAttribute('data-k'))})});
  if('IntersectionObserver' in window&&feat){var fo=new IntersectionObserver(function(es){if(es[0].isIntersecting){season('dry');setTimeout(function(){season('wet')},2200);fo.disconnect()}},{threshold:.4});fo.observe(feat)} else season('dry');

  /* ---------- contact form (mailto) ---------- */
  var form=$('#zp-form');
  form&&form.addEventListener('submit',function(e){e.preventDefault();
    var f=form.elements, sp=$$('.sph-pick input:checked',form).map(function(i){return i.value}).join(', ');
    if(!f.name.value||!f.email.value||!f.msg.value){[f.name,f.email,f.msg].forEach(function(x){if(!x.value)x.style.borderColor='#C0392B'});return}
    var subj=(form.getAttribute('data-subj')||'Enquiry')+': '+f.svc.value+(f.org.value?' — '+f.org.value:'');
    var bodyTxt='Name: '+f.name.value+'\n'+(form.getAttribute('data-org')||'Organisation')+': '+f.org.value+'\nEmail: '+f.email.value+'\nService: '+f.svc.value+'\n'+(form.getAttribute('data-pick')||'Areas')+': '+(sp||'—')+'\n\n'+f.msg.value;
    window.location.href='mailto:'+(form.getAttribute('data-to')||'')+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(bodyTxt);
  });
  var yr=$('#zp-yr'); yr&&(yr.textContent=new Date().getFullYear());

  if(document.getElementById('zp-clist')){
  /* =========================================================
     GLOBAL NETWORK: globe + reach + journey
  ========================================================= */
  var NET={};try{NET=JSON.parse(document.getElementById('zp-net-data').textContent)}catch(e){}
  var COUNTRIES=NET.countries||[], JOURNEY=NET.journey||[], HOME=NET.home||[36.82,-1.29], HOMES=NET.homes||[], HOMETXT=NET.homeText||'', UNIT=NET.unit||'';
  /* reach list */
  var clist=$('#zp-clist'), maxV=Math.max.apply(null,COUNTRIES.map(function(c){return c.v||0}).concat([1]));
  COUNTRIES.forEach(function(c,i){
    var b=document.createElement('button');b.type='button';b.className='zp-crow';
    b.innerHTML='<span class="rk">'+String(i+1).padStart(2,'0')+'</span><span>'+c.n+'</span>'+(c.v?'<i><b data-w="'+Math.max(6,c.v/maxV*100)+'"></b></i>':'<span class="rg">'+(c.r||'')+'</span>')+'<em>'+(c.lbl||'')+'</em>';
    b.addEventListener('click',function(){selectCountry(i)});clist.appendChild(b);
  });
  /* journey list */
  var jl=$('#zp-journey');
  JOURNEY.forEach(function(s,i){
    var b=document.createElement('button');b.type='button';b.className='zp-jstep';
    b.innerHTML='<span class="dt"><i></i></span><span><span class="yr">'+s.y+'</span><b>'+s.t+'</b><span class="tx" style="display:block">'+s.d+'</span></span>';
    b.addEventListener('click',function(){stopPlay();selectStep(i)});jl.appendChild(b);
  });
  /* tabs */
  var ntabs=$$('.zp-ntabs button'), npanes=$$('.zp-npane'), mode=0;
  ntabs.forEach(function(t){t.addEventListener('click',function(){mode=+t.getAttribute('data-p');ntabs.forEach(function(x){x.classList.toggle('on',x===t)});npanes.forEach(function(p){p.classList.toggle('on',+p.getAttribute('data-p')===mode)});
    if(mode===0){fill(clist);drawMode='reach'}else if(mode===1){drawMode='journey';if(curStep<0)selectStep(0)}else{drawMode='reach'} render();})});
  fill(clist);

  var now=$('#zp-gnow');
  function setNow(k,t){if(now)now.innerHTML='<small>'+k+'</small>'+t}

  /* globe */
  var gEl=$('#zp-globe'), fb=$('#zp-gfb'), svg,proj,path,gLand,gArc,gPin,feats=null,drawMode='reach',sel=-1,curStep=-1,spinning=true,rotTarget=null;
  function initGlobe(world){
    if(fb)fb.remove();
    feats=topojson.feature(world,world.objects.countries).features;
    svg=d3.select(gEl).insert('svg',':first-child').attr('aria-label','Interactive globe');
    var defs=svg.append('defs'), rg=defs.append('radialGradient').attr('id','zpOcean').attr('cx','40%').attr('cy','35%');
    var cs=getComputedStyle(document.documentElement);rg.append('stop').attr('offset','0').attr('stop-color',cs.getPropertyValue('--g-oc1').trim()||'#16506E');rg.append('stop').attr('offset','1').attr('stop-color',cs.getPropertyValue('--g-oc2').trim()||'#0B2C3E');
    var glow=defs.append('radialGradient').attr('id','zpGlow');var gc=cs.getPropertyValue('--g-glow').trim()||'86,180,229';glow.append('stop').attr('offset','.82').attr('stop-color','rgba('+gc+',0)');glow.append('stop').attr('offset','.9').attr('stop-color','rgba('+gc+',.22)');glow.append('stop').attr('offset','1').attr('stop-color','rgba('+gc+',0)');
    proj=d3.geoOrthographic().clipAngle(90).rotate([-HOME[0]+20,-HOME[1]+5,0]);
    path=d3.geoPath(proj);
    svg.append('circle').attr('class','glow').attr('fill','url(#zpGlow)');
    svg.append('path').datum({type:'Sphere'}).attr('class','ocean');
    svg.append('path').datum(d3.geoGraticule10()).attr('class','grat');
    gLand=svg.append('g');gArc=svg.append('g');gPin=svg.append('g');
    gLand.selectAll('path').data(feats).enter().append('path').attr('class','land');
    size();render();
    /* drag */
    var r0,p0;
    d3.select(gEl).call(d3.drag().on('start',function(e){spinning=false;rotTarget=null;r0=proj.rotate();p0=[e.x,e.y]}).on('drag',function(e){var k=70/proj.scale();proj.rotate([r0[0]+(e.x-p0[0])*k,Math.max(-60,Math.min(60,r0[1]-(e.y-p0[1])*k)),0]);render()}));
    d3.timer(tick);
  }
  function size(){var w=gEl.clientWidth,h=gEl.clientHeight,s=Math.min(w,h)/2*0.86;proj.translate([w/2,h/2-10]).scale(s);svg.attr('viewBox','0 0 '+w+' '+h);svg.select('.glow').attr('cx',w/2).attr('cy',h/2-10).attr('r',s*1.12)}
  window.addEventListener('resize',function(){if(proj){size();render()}});
  function visible(ll){var r=proj.rotate(),c=[-r[0],-r[1]];return d3.geoDistance(ll,c)<Math.PI/2-0.02}
  function render(){
    if(!proj)return;
    svg.selectAll('.ocean,.grat').attr('d',path);
    var hot={};COUNTRIES.forEach(function(c){hot[c.id]=1});
    gLand.selectAll('path').attr('d',path).attr('class',function(d){var id=+d.id;var s=(drawMode==='reach'&&sel>-1&&COUNTRIES[sel].id===id);return 'land'+(s?' sel':(drawMode==='reach'&&hot[id]?' hot':''))});
    var arcs=[],pins=[];
    if(drawMode==='reach'){
      COUNTRIES.forEach(function(c,i){arcs.push({type:'LineString',coordinates:[HOME,c.ll],j:0,i:i});pins.push({ll:c.ll,cls:'pin'+(i===sel?' sel':''),i:i})});
      pins.push({ll:HOME,cls:'pin home'});
      HOMES.forEach(function(h){pins.push({ll:h,cls:'pin home'})});
    } else {
      for(var k=1;k<=Math.max(curStep,0);k++){arcs.push({type:'LineString',coordinates:[JOURNEY[k-1].ll,JOURNEY[k].ll],j:1})}
      JOURNEY.forEach(function(s,i){if(i<=curStep)pins.push({ll:s.ll,cls:'pin j'+(s.home?' home':''),i:i})});
    }
    var a=gArc.selectAll('path').data(arcs);a.exit().remove();a.enter().append('path').merge(a).attr('class',function(d){return 'arc'+(d.j?' j':'')}).attr('d',path).attr('opacity',function(d){return (drawMode==='reach'&&sel>-1&&d.i!==sel)?.25:.9});
    var vp=pins.filter(function(p){return visible(p.ll)});
    var p=gPin.selectAll('g').data(vp);p.exit().remove();
    var pe=p.enter().append('g');pe.append('circle').attr('class','pulse').attr('r',4);pe.append('circle').attr('class','dot').attr('r',5);
    p=pe.merge(p);p.attr('transform',function(d){var xy=proj(d.ll);return 'translate('+xy[0]+','+xy[1]+')'});
    p.select('.dot').attr('class',function(d){return 'dot '+d.cls}).attr('r',function(d){return d.cls.indexOf('home')>-1?6:4.5});
    p.select('.pulse').style('display',function(d){return (d.cls.indexOf('home')>-1||(drawMode==='reach'&&d.i===sel)||(drawMode==='journey'&&d.i===curStep))?null:'none'});
  }
  function tick(){
    if(!proj)return;
    if(rotTarget){var r=proj.rotate(),dx=((rotTarget[0]-r[0]+540)%360)-180,dy=rotTarget[1]-r[1];
      if(Math.abs(dx)<.3&&Math.abs(dy)<.3){proj.rotate(rotTarget);rotTarget=null}else proj.rotate([r[0]+dx*.08,r[1]+dy*.08,0]);render()}
    else if(spinning){var r2=proj.rotate();proj.rotate([r2[0]+.12,r2[1],0]);render()}
  }
  function flyTo(ll){spinning=false;rotTarget=[-ll[0],Math.max(-50,Math.min(50,-ll[1]+8)),0]}
  function selectCountry(i){sel=i;drawMode='reach';$$('.zp-crow').forEach(function(b,j){b.classList.toggle('on',j===i)});flyTo(COUNTRIES[i].ll);setNow(COUNTRIES[i].k||COUNTRIES[i].n,COUNTRIES[i].d||((COUNTRIES[i].lbl||'')+' '+UNIT));render()}
  function selectStep(i){curStep=i;drawMode='journey';$$('.zp-jstep').forEach(function(b,j){b.classList.toggle('on',j===i)});flyTo(JOURNEY[i].ll);setNow(JOURNEY[i].y,JOURNEY[i].t);render()}
  var playT=null,playBtn=$('#zp-jplay');
  function stopPlay(){if(playT){clearInterval(playT);playT=null;playBtn.innerHTML='<svg width="14" height="14"><use href="#zi-play"/></svg>Play the journey'}}
  playBtn&&playBtn.addEventListener('click',function(){if(playT){stopPlay();return}var i=curStep>=JOURNEY.length-1?0:curStep+1;selectStep(i);playBtn.textContent='Pause';playT=setInterval(function(){if(curStep>=JOURNEY.length-1){stopPlay();return}selectStep(curStep+1)},2600)});
  $('#zp-gspin')&&$('#zp-gspin').addEventListener('click',function(){spinning=!spinning;rotTarget=null});
  $('#zp-greset')&&$('#zp-greset').addEventListener('click',function(){sel=-1;$$('.zp-crow').forEach(function(b){b.classList.remove('on')});flyTo(HOME);setNow('Home base',HOMETXT);render()});

  function boot(){
    if(!window.d3||!window.topojson){if(fb)fb.textContent='The interactive globe could not load. The network figures alongside are still accurate.';return}
    d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json').then(initGlobe).catch(function(){if(fb)fb.textContent='The interactive globe could not load right now. The network figures alongside are still accurate.'});
  }
  if('IntersectionObserver' in window){var go2=new IntersectionObserver(function(es){if(es[0].isIntersecting){boot();go2.disconnect()}},{rootMargin:'400px'});go2.observe(gEl)} else boot();
  }
})();

/* ---------- shared components: playable process, tabs, media pulse ---------- */
(function(){
  "use strict";
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var PLAY='<svg><use href="#zi-play"/></svg>';

  /* playable process */
  $$('.zx-player').forEach(function(pl){
    var st=$$('.zx-st',pl), pn=$$('.zx-pane',pl), btn=pl.querySelector('.zx-ctl button'), bar=pl.querySelector('.zx-ctl .bar i'), ct=pl.querySelector('.zx-ctl .ct'), cur=0, t=null, dur=+(pl.getAttribute('data-ms')||4200), label=btn?btn.getAttribute('data-label')||'Play':'Play';
    function go(i){cur=i;st.forEach(function(s,j){s.classList.toggle('on',j===i);s.classList.toggle('done',j<i)});pn.forEach(function(p,j){p.classList.toggle('on',j===i)});
      if(bar)bar.style.width=((i+1)/st.length*100)+'%'; if(ct)ct.textContent=(i+1)+' / '+st.length;}
    function stop(){if(t){clearInterval(t);t=null}if(btn)btn.innerHTML=PLAY+label}
    function play(){stop();if(cur>=st.length-1)go(0);if(btn)btn.textContent='Pause';t=setInterval(function(){if(cur>=st.length-1){stop();return}go(cur+1)},dur)}
    st.forEach(function(s,i){s.addEventListener('click',function(){stop();go(i)})});
    btn&&btn.addEventListener('click',function(){t?stop():play()});
    go(0);
    if('IntersectionObserver' in window&&pl.hasAttribute('data-auto')){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){play();o.disconnect()}},{threshold:.35});o.observe(pl)}
  });

  /* generic tabs */
  $$('.zx-tabset').forEach(function(ts){
    var b=$$('.zx-tabs button',ts), p=$$('.zx-tp',ts);
    b.forEach(function(x){x.addEventListener('click',function(){var k=x.getAttribute('data-t');b.forEach(function(y){y.classList.toggle('on',y===x)});p.forEach(function(q){q.classList.toggle('on',q.getAttribute('data-t')===k)})})});
  });

  /* media pulse demo */
  $$('.zx-pulse').forEach(function(el){
    var D={};try{D=JSON.parse(el.getAttribute('data-sets'))}catch(e){return}
    var keys=Object.keys(D), btns=$$('.ch button',el), auto=null, k=0;
    var big=el.querySelector('[data-f=big]'), sub=el.querySelector('[data-f=sub]'), sp=el.querySelector('svg.spark'), sent=el.querySelector('.sent'), leg=el.querySelector('.leg'), th=el.querySelector('.themes'), sov=el.querySelector('[data-f=sov]'), sovs=el.querySelector('[data-f=sovs]');
    function line(v){var w=300,h=90,mx=Math.max.apply(null,v)*1.15,mn=Math.min.apply(null,v)*.8,step=w/(v.length-1);
      var pts=v.map(function(y,i){return [i*step,h-((y-mn)/(mx-mn))*(h-10)-5]});
      var d='M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' L');
      var last=pts[pts.length-1];
      sp.innerHTML='<defs><linearGradient id="zxSpark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--gold)"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></linearGradient></defs>'+
        [22,45,68].map(function(y){return '<line x1="0" x2="300" y1="'+y+'" y2="'+y+'"/>'}).join('')+
        '<path class="a" d="'+d+' L300 90 L0 90Z"/><path class="l" d="'+d+'"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="4.5"/>';}
    function show(key){var s=D[key];btns.forEach(function(b){b.classList.toggle('on',b.getAttribute('data-k')===key)});
      big.innerHTML=s.mentions.toLocaleString('en-US')+'<small>'+s.delta+'</small>'; sub.textContent=s.note;
      line(s.trend);
      var c=['#2FBF71','var(--od-lo)','#F0646A'];
      sent.innerHTML=s.sent.map(function(v,i){return '<i style="width:'+v+'%;background:'+c[i]+'"></i>'}).join('');
      leg.innerHTML=['Positive','Neutral','Negative'].map(function(n,i){return '<div><span><i style="background:'+c[i]+'"></i>'+n+'</span><b>'+s.sent[i]+'%</b></div>'}).join('');
      th.innerHTML=s.themes.map(function(t){return '<span>'+t[0]+'<em>'+t[1]+'</em></span>'}).join('');
      if(sov)sov.textContent=s.sov+'%'; if(sovs)sovs.textContent=s.sovNote||'';
    }
    btns.forEach(function(b){b.addEventListener('click',function(){clearInterval(auto);auto=null;show(b.getAttribute('data-k'))})});
    show(keys[0]);
    if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){auto=setInterval(function(){k=(k+1)%keys.length;show(keys[k])},3800);o.disconnect()}},{threshold:.4});o.observe(el)}
  });
})();

(function(){var els=document.querySelectorAll('.zv-bars,.zv-gauge');if(!els.length)return;
function go(e){e.classList.add('in');var a=e.querySelector('.arc');if(a)a.setAttribute('stroke-dasharray',a.getAttribute('data-d'));}
if(!('IntersectionObserver' in window)){els.forEach(go);return;}
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){go(x.target);io.unobserve(x.target);}})},{threshold:.25});
els.forEach(function(e){io.observe(e)});})();


/* Heroes fit the screen: height of the top bar + header, measured on load and resize */
(function(){function m(){var h=document.getElementById('zp-hdr'),mn=document.querySelector('main');if(!h||!mn)return;var y=Math.max(mn.getBoundingClientRect().top+window.scrollY,h.offsetHeight+((document.getElementById('zp-top')||{}).offsetHeight||0));if(y>40)document.documentElement.style.setProperty('--sm-top',Math.round(y)+'px');}
m();window.addEventListener('resize',m);window.addEventListener('load',m);})();
