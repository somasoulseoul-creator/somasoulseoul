/* 레터 구독 (Stibee) */
(function(){
  var form=document.getElementById('nlForm'); if(!form) return;
  var email=document.getElementById('nlEmail'),msg=document.getElementById('nlMsg'),agree=document.getElementById('nlAgree'),btn=form.querySelector('button');
  var valid=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var endpoint='https://stibee.com/api/v1.0/lists/HUdPwIvaMQgSM49SNLZ_Zb-WLp68iQ==/public/subscribers';
  function subscribe(addr){
    btn.disabled=true; msg.textContent='신청하고 있어요…';
    fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'email='+encodeURIComponent(addr)})
    .then(function(r){return r.text().then(function(t){return {ok:r.ok,t:t}})})
    .then(function(r){
      if(!r.ok) throw new Error('status');
      if(r.t.indexOf('@ERROR_MSG')!==-1){
        var d=new DOMParser().parseFromString(r.t.replace('@ERROR_MSG',''),'text/html');
        msg.textContent=d.body.textContent.trim()||'신청하지 못했어요. 이메일 주소를 확인해 주세요.'; return;
      }
      msg.textContent='확인 메일을 보내드렸어요. 메일 속 버튼을 눌러야 구독이 완료됩니다. 메일이 보이지 않으면 스팸함을 확인해 주세요.'; email.value='';
    })
    .catch(function(){msg.textContent='연결이 원활하지 않아 신청하지 못했어요. 잠시 후 다시 시도해 주세요.'})
    .then(function(){btn.disabled=false});
  }
  form.addEventListener('submit',function(e){
    e.preventDefault(); var addr=email.value.trim();
    if(!valid.test(addr)){msg.textContent='올바른 이메일 주소를 입력해 주세요.';email.focus();return}
    if(!agree.checked){msg.textContent='개인정보 수집 및 이용에 동의해 주세요.';agree.focus();return}
    subscribe(addr);
  });
})();
