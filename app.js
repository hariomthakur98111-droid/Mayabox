function $(i){return document.getElementById(i)}
function all(q,f){Array.prototype.forEach.call(document.querySelectorAll(q),f)}
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
var cfg=load('cfg',{}),token='',uid='',tokenAt=0,picked=null,tick=null;
var C=[['Kathmandu','NP',27.7,85.3],['Pokhara','NP',28.2,84],['Biratnagar','NP',26.45,87.27],['Birgunj','NP',27.0,84.88],['Butwal','NP',27.7,83.45],['Chitwan','NP',27.68,84.43],['Dharan','NP',26.81,87.28],['Itahari','NP',26.66,87.27],['Hetauda','NP',27.43,85.03],['Janakpur','NP',26.73,85.92],['Nepalgunj','NP',28.05,81.62],['Dhangadhi','NP',28.7,80.59],['Delhi','IN',28.6,77.2],['Dubai','AE',25.2,55.3],['Doha','QA',25.3,51.5],['Kuala Lumpur','MY',3.14,101.7],['Tokyo','JP',35.7,139.7],['Seoul','KR',37.6,127],['Sydney','AU',-33.9,151.2],['London','GB',51.5,-0.1],['New York','US',40.7,-74]];
C.forEach(function(c){var o=document.createElement('option');o.value=c[0];$('places').appendChild(o)});

// Lock screen
var appPw=load('pw','');
$('lt').textContent=appPw?'Enter password':'Create a password';
$('lb').onclick=function(){var v=$('lp').value;if(!appPw){if(v.length<4)return alert('Use at least 4 characters');appPw=v;localStorage.setItem('pw',JSON.stringify(v))}else if(v!==appPw)return alert('Wrong password');$('lock').style.display='none';$('app').style.display='block';if(cfg.key){draw();$('see').onclick()}else show('set')};
function show(t){all('nav button,section',function(e){e.classList.remove('on')});$(t).classList.add('on');all('nav button',function(b){if(b.getAttribute('data-t')===t)b.classList.add('on')});if(t==='letter')draw()}
all('nav button',function(b){b.onclick=function(){show(b.getAttribute('data-t'))}});

// Settings
['mine','key','db','email','epw','puid'].forEach(function(k){$(k).value=cfg[k]||''});
if(!cfg.mine)$('mine').value='Kathmandu';
$('saveBtn').onclick=function(){['mine','key','db','email','epw','puid'].forEach(function(k){cfg[k]=$(k).value.trim()});cfg.db=cfg.db.replace(/\/+$/,'');
if(!find(cfg.mine))return alert('Pick your place from the list');
if(cfg.db.indexOf('https://')!==0)return alert('Database URL must start with https://');
var p=$('pw').value;if(p){if(p.length<4)return alert('Use at least 4 characters');appPw=p;localStorage.setItem('pw',JSON.stringify(p));$('pw').value=''}
localStorage.setItem('cfg',JSON.stringify(cfg));token='';login().then(function(){alert('Connected. Your UID: '+uid)}).catch(fail)};

// Firebase REST
function fail(e){alert(e.message||'Something went wrong')}
function login(){if(token&&Date.now()-tokenAt<3000000)return Promise.resolve();
return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(cfg.key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:cfg.email,password:cfg.epw,returnSecureToken:true})}).then(function(r){return r.json()}).then(function(j){if(!j.idToken)throw new Error('Login failed. Check Settings.');token=j.idToken;uid=j.localId;tokenAt=Date.now()})}
function api(method,path,body){return login().then(function(){return fetch(cfg.db+'/'+path+'.json?auth='+token,{method:method,body:body===undefined?undefined:JSON.stringify(body)})}).then(function(r){if(!r.ok){var e=new Error('Server refused ('+r.status+')');e.status=r.status;throw e}return r.json()})}

// Images
function shrink(file,max,cb){var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',0.75))};i.src=r.result};r.readAsDataURL(file)}
$('pic').onchange=function(){if(this.files[0])shrink(this.files[0],1200,function(u){picked=u;$('pn').textContent='Photo selected ✓'})};
$('decoy').onchange=function(){if(this.files[0])shrink(this.files[0],400,function(u){Android.setWidget(u.split(',')[1]);alert('Widget photo changed')})};

// Photo
$('sendBtn').onclick=function(){if(!picked)return alert('Choose a photo first');login().then(function(){return api('PUT','photo/'+uid,{data:picked,ts:{'.sv':'timestamp'}})}).then(function(){picked=null;$('pn').textContent='Choose photo';alert('Sent')}).catch(fail)};
function close_(){clearInterval(tick);$('ov').style.display='none';$('box').innerHTML=''}
function open_(h){clearInterval(tick);$('box').innerHTML=h+'<button id="x">Close</button>';$('ov').style.display='block';$('x').onclick=close_}
function none(){open_('<h2>No photo right now</h2>')}
function gone(){api('DELETE','photo/'+encodeURIComponent(cfg.puid)).catch(function(){});none()}
$('see').onclick=function(){if(!cfg.puid)return show('set');api('GET','photo/'+encodeURIComponent(cfg.puid)).then(function(p){if(!p)return none();var end=p.ts+3600000;if(Date.now()>=end||String(p.data).indexOf('data:image/')!==0)return gone();open_('<img id="sec" alt="Photo"><h3 id="left"></h3>');$('sec').src=p.data;
function f(){var s=Math.ceil((end-Date.now())/1000);if(s<=0)return gone();$('left').textContent=Math.floor(s/60)+'m '+s%60+'s left'}tick=setInterval(f,500);f()}).catch(function(e){if(e.status===401)gone();else fail(e)})};

// Letters
function find(n){n=String(n).trim().toLowerCase();for(var i=0;i<C.length;i++)if(C[i][0].toLowerCase()===n)return C[i]}
function hours(a,b){var r=Math.PI/180,x=Math.sin((b[2]-a[2])*r/2),y=Math.sin((b[3]-a[3])*r/2),km=12742*Math.asin(Math.sqrt(x*x+Math.cos(a[2]*r)*Math.cos(b[2]*r)*y*y));if(km<1)return 5;return Math.round(a[1]===b[1]?24+km/10:96+km/80)}
function span(ms){var m=Math.max(0,Math.ceil(ms/60000));return Math.floor(m/1440)+' days '+Math.floor(m%1440/60)+' hours '+m%60+' min'}
$('letterBtn').onclick=function(){var t=$('text').value.trim();if(!t)return alert('Write your letter first');login().then(function(){return api('POST','letters',{by:uid,t:t,f:cfg.mine,at:0})}).then(function(){$('text').value='';draw()}).catch(fail)};
function ask(id,l){open_('<h2>A letter for you</h2><p>Enter your place to receive it</p><input id="pl" list="places" placeholder="Your place"><button id="ok">Receive letter</button>');$('ok').onclick=function(){var p=find($('pl').value),f=find(l.f);if(!p||!f)return alert('Pick a place from the list');api('PATCH','letters/'+id,{to:p[0],at:Date.now()+hours(f,p)*3600000}).then(function(){close_();draw()}).catch(fail)}}
function draw(){if(!cfg.key)return;api('GET','letters').then(function(all_){$('list').innerHTML='';Object.keys(all_||{}).reverse().forEach(function(id){var l=all_[id],mine=l.by===uid,ready=l.at&&Date.now()>=l.at,d=document.createElement('div');d.className='card';
d.textContent=(mine?'Sent: ':'For you: ')+(!l.at?(mine?'waiting to be received':'tap to receive'):ready?'delivered':span(l.at-Date.now())+' left');
d.onclick=function(){if(!mine&&!l.at)return ask(id,l);if(mine||ready){open_('<div class="paper"></div>');$('box').firstChild.textContent=l.t}};$('list').appendChild(d)})}).catch(fail)}
setInterval(function(){var h=document.createElement('div');h.className='h';h.textContent='♥';h.style.left=Math.random()*92+'vw';h.style.fontSize=14+Math.random()*24+'px';document.body.appendChild(h);setTimeout(function(){h.parentNode.removeChild(h)},10000)},1200);
