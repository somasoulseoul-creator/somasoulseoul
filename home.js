/* 행동 다시 읽기 */
(function(){
  var t=[].slice.call(document.querySelectorAll('[role=tab]'));
  function show(n){t.forEach(function(b,i){var on=i===n;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;document.getElementById('p'+i).hidden=!on})}
  t.forEach(function(b,i){b.onclick=function(){show(i);if(innerWidth<861)document.querySelector('.panels').scrollIntoView({block:'nearest'})};b.onkeydown=function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();var n=(i+d+t.length)%t.length;show(n);t[n].focus()}}});
})();
/* 금빛 나선: 움직이면 흔들리고, 멈추면 가라앉습니다 */
(function(){
  var c=document.getElementById('spiral'); if(!c) return;
  var x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var S=0,E=still?0:.45,raf=0,last=0,T=0,seen=false,B=[],N=84,P=360,seed=7,D=[];
  function R(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var tones=['#8f6a24','#a88034','#b98f3e','#c9a24e','#d9b867','#f0dca0','#9d7730'];
  for(var i=0;i<N;i++){var a=R()*.5,b=1-R()*R()*.35;B.push({o:(i/N-.5),w:.5+R()*2.4,c:tones[R()*7|0],s:a*(R()<.5?.15:1),e:b,f:2+R()*5,h:R()*6.28,k:.4+R()*.9,al:.35+R()*.6})}
  for(i=0;i<260;i++){var g=R();D.push({t:.15+g*.95,j:(R()-.5)*.2,r:.5+R()*R()*2.2,al:.25+R()*.7,h:R()*6.28})}
  function size(){var d=Math.min(devicePixelRatio||1,2);S=c.clientWidth;c.width=c.height=S*d;x.setTransform(d,0,0,d,0,0);draw()}
  function draw(){
    x.clearRect(0,0,S,S);x.lineCap='round';x.lineJoin='round';var m=S/2,turn=6.28*3.15;
    for(var i=0;i<N;i++){var b=B[i];x.beginPath();x.strokeStyle=b.c;x.globalAlpha=b.al;x.lineWidth=b.w*S/900;
      for(var j=0;j<=P;j++){var t=b.s*.3+(b.e-b.s*.3)*j/P,th=t*turn-.9+T*.05,
        r=S*(.018+.4*Math.pow(t,1.12)),band=S*(.012+.088*Math.pow(t,.8))*(.82+.18*Math.sin(th*1.3+1)),
        q=E*S*.05*b.k*t*(Math.sin(th*b.f+b.h+T*3)+.6*Math.sin(th*b.f*2.3-T*4+b.h));
        r+=b.o*band+Math.sin(th*2+b.h)*S*.0016+q;
        var X=m+Math.cos(th)*r,Y=m+Math.sin(th)*r;j?x.lineTo(X,Y):x.moveTo(X,Y)}
      x.stroke()}
    x.fillStyle='#f6e7b8';
    D.forEach(function(p){var th=p.t*turn-.9+T*.05,r=S*(.018+.4*Math.pow(p.t,1.12)+p.j*(1+E));x.globalAlpha=p.al;x.beginPath();x.arc(m+Math.cos(th+p.h*.12)*r,m+Math.sin(th+p.h*.12)*r,p.r*S/1000+.3,0,6.3);x.fill()});
    x.globalAlpha=1}
  function tick(n){raf=0;var dt=Math.min((n-last)/1000,.05);last=n;T+=dt*E;E*=Math.exp(-dt*1.15);if(E<.004)E=0;draw();if(E&&seen)go()}
  function go(){if(!raf)raf=requestAnimationFrame(tick)}
  function stir(v){if(still)return;E=Math.min(1,E+v);if(!raf)last=performance.now();if(seen)go()}
  var sy=scrollY;addEventListener('scroll',function(){var d=Math.abs(scrollY-sy);sy=scrollY;if(seen)stir(d/1400)},{passive:true});
  c.parentNode.addEventListener('pointermove',function(e){stir((Math.abs(e.movementX)+Math.abs(e.movementY))/1600)});
  new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen&&E){last=performance.now();go()}}).observe(c);
  addEventListener('resize',size);size();
})();
