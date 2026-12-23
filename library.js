/* 라이브러리: 파일은 비밀번호로 암호화되어 있고, 이 브라우저 안에서만 풀립니다. */
(function(){
  var M=JSON.parse(document.getElementById('manifest').textContent),$=function(i){return document.getElementById(i)};
  var key=null,cache={},cur=null,form=$('pwForm'),pw=$('pw'),msg=$('pwMsg'),dlg=$('view'),strip=$('strip'),after=null;
  function un64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
  function open(k,s){var a=un64(s);return crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(0,12)},k,a.slice(12))}
  function norm(s){return s.normalize('NFC').toLowerCase().replace(/[\s\-_.]/g,'')}
  function derive(p){return crypto.subtle.importKey('raw',new TextEncoder().encode(norm(p)),'PBKDF2',false,['deriveKey']).then(function(b){
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:un64(M.salt),iterations:M.iter},b,{name:'AES-GCM',length:256},false,['decrypt'])})}
  function save(v){try{sessionStorage.setItem('soma-lib',v)}catch(e){}}
  function enter(p,quiet){
    msg.textContent=quiet?'':'확인하고 있어요…';
    return derive(p).then(function(k){return open(k,M.check).then(function(){
      key=k;save(p);return rest()}).then(function(){document.body.classList.remove('shut');msg.textContent=full?'문이 열렸습니다. 아래에서 카드뉴스를 골라 주세요.':'문이 열렸지만 일부 카드뉴스를 불러오지 못했습니다. 새로고침해 주세요.';
      document.querySelectorAll('.item em').forEach(function(e){e.textContent='열어서 보기'});
      if(!quiet){if(after){var a=after;after=null;show(a)}else $('list').scrollIntoView()}
    })}).catch(function(){if(!quiet){msg.textContent='비밀번호가 맞지 않습니다. 레터에 적힌 비밀번호를 다시 확인해 주세요.';pw.select()}})}
  form.addEventListener('submit',function(e){e.preventDefault();if(!pw.value.trim()){msg.textContent='비밀번호를 입력해 주세요.';pw.focus();return}enter(pw.value)});
  $('see').onchange=function(){pw.type=this.checked?'text':'password'};
  try{var s=sessionStorage.getItem('soma-lib');if(s)enter(s,true)}catch(e){}

  /* 비밀번호가 맞으면 나머지 카드뉴스를 목록에 더합니다 */
  var full=false;
  function rest(){
    if(full)return Promise.resolve();
    return fetch('lib/more.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return open(key,j.d)}).then(function(b){
      var box=$('rest');JSON.parse(new TextDecoder().decode(b)).forEach(function(it){
        M.items.push(it);var e=document.createElement('button');e.className='item';e.dataset.id=it.id;
        var m=new Image(),h=document.createElement('h2'),s=document.createElement('span'),t=document.createElement('em');
        m.src=it.cover;m.alt='';h.textContent=it.title;s.textContent=it.sub;t.textContent='열어서 보기';e.append(m,h,s,t);box.before(e)});
      box.remove();full=true}).catch(function(){})}
  function load(id){
    if(cache[id])return Promise.resolve(cache[id]);
    return fetch('lib/'+M.items.filter(function(x){return x.id===id})[0].f+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return open(key,j.d)}).then(function(buf){
      var n=new DataView(buf).getUint32(0),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),o=4+n,out={img:[],pdf:null};
      h.img.forEach(function(z){out.img.push(new Uint8Array(buf,o,z));o+=z});if(h.pdf)out.pdf=new Uint8Array(buf,o,h.pdf);
      out.w=h.w;out.h=h.h;return cache[id]=out})}
  /* JPEG 여러 장을 PDF 한 파일로 */
  function pdf(d){
    var parts=[],len=0,off=[],enc=new TextEncoder(),n=d.img.length;
    function w(s){var b=typeof s==='string'?enc.encode(s):s;parts.push(b);len+=b.length}
    function obj(i,s){off[i]=len;w(i+' 0 obj\n'+s+'\nendobj\n')}
    w('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');
    var kids=[];for(var i=0;i<n;i++)kids.push((3+i*3)+' 0 R');obj(2,'<</Type/Pages/Count '+n+'/Kids['+kids.join(' ')+']>>');
    for(i=0;i<n;i++){var a=3+i*3,W=540,H=Math.round(540*d.h/d.w),c='q '+W+' 0 0 '+H+' 0 0 cm /I Do Q';
      obj(a,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Resources<</XObject<</I '+(a+2)+' 0 R>>>>/Contents '+(a+1)+' 0 R>>');
      obj(a+1,'<</Length '+c.length+'>>\nstream\n'+c+'\nendstream');
      off[a+2]=len;w((a+2)+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+d.w+'/Height '+d.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+d.img[i].length+'>>\nstream\n');w(d.img[i]);w('\nendstream\nendobj\n')}
    var x=len,t=3+n*3,s='xref\n0 '+t+'\n0000000000 65535 f \n';for(i=1;i<t;i++)s+=('0000000000'+off[i]).slice(-10)+' 00000 n \n';
    w(s+'trailer\n<</Size '+t+'/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
  function down(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},60000)}
  var urls=[];
  function at(){return Math.round(strip.scrollLeft/strip.clientWidth)}
  function count(){if(cur)$('cnt').textContent=(at()+1)+' / '+cur.d.img.length}
  function show(id){
    var it=M.items.filter(function(x){return x.id===id})[0];
    $('vt').textContent=it.title;strip.textContent='';$('cnt').textContent='';$('note').textContent='여는 중입니다…';cur=null;if(!dlg.open)dlg.showModal();
    load(id).then(function(d){
      cur={d:d,it:it};urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];
      d.img.forEach(function(b,i){var u=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));urls.push(u);var v=document.createElement('div'),m=new Image();m.src=u;m.alt=it.title+' '+(i+1)+'장';v.appendChild(m);strip.appendChild(v)});
      strip.scrollLeft=0;count();$('note').textContent='저장이 되지 않으면 그림을 길게 눌러 저장하거나, 사파리나 크롬에서 이 페이지를 열어 주세요.'
    }).catch(function(){$('note').textContent='파일을 열지 못했습니다. 인터넷 연결을 확인하고 다시 열어 주세요.'})}
  $('list').addEventListener('click',function(e){var b=e.target.closest('.item');if(!b)return;if(b.id==='rest'&&key){rest();return}if(key)show(b.dataset.id);else{after=b.dataset.id||null;msg.textContent='비밀번호를 입력하면 바로 열립니다.';pw.focus()}});
  function move(n){strip.scrollTo({left:(at()+n)*strip.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  $('prev').onclick=function(){move(-1)};$('next').onclick=function(){move(1)};$('close').onclick=function(){dlg.close()};
  dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}});
  strip.addEventListener('scroll',count,{passive:true});
  $('dpdf').onclick=function(){if(cur)down(cur.d.pdf?new Blob([cur.d.pdf],{type:'application/pdf'}):pdf(cur.d),'somasoulseoul-'+cur.it.id+'.pdf')};
  $('djpg').onclick=function(){if(cur)down(new Blob([cur.d.img[at()]],{type:'image/jpeg'}),'somasoulseoul-'+cur.it.id+'-'+(at()+1)+'.jpg')};
})();
