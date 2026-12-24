'use strict';
/* ============================================================
   LARPDEEZ · github
   GitHub-сейф: AES-GCM + PBKDF2, vault.json, запасной код,
   сессия устройства (IDB, 90 дней), экраны входа, панель доступа.
   ============================================================ */

const GH={cfgKey:'ldz-gh-config',cfg:null,owner:'',repo:'',path:'vault.json',token:'',dek:null,vault:null,sha:null,ready:false,dirty:false,updatedAt:0,iterations:210000,_t:null};
/* Репозиторий данных по умолчанию (не секрет; токен сюда не пишется) */
const GH_DEFAULTS={owner:'damurcheg',repo:'larpdeez-data',path:'vault.json'};
const GH_SESSION_DAYS=90;
const ghEnc=new TextEncoder(),ghDec=new TextDecoder();

/* ---------- Кодирование и криптография ---------- */
function ghB64(buf){const u=buf instanceof Uint8Array?buf:new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}
function ghUnB64(str){const s=atob(String(str).replace(/\s/g,''));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function ghRecovery(){const h=[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();return'LDZ-'+h.match(/.{4}/g).join('-')}
async function ghDerive(secret,salt){const km=await crypto.subtle.importKey('raw',ghEnc.encode(secret),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:GH.iterations,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function ghWrap(dek,secret){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await ghDerive(secret,salt),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,dek);return{salt:ghB64(salt),iv:ghB64(iv),ct:ghB64(ct)}}
async function ghUnwrap(w,secret){const key=await ghDerive(secret,ghUnB64(w.salt));return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ghUnB64(w.iv)},key,ghUnB64(w.ct)))}
async function ghEncryptData(obj){const iv=crypto.getRandomValues(new Uint8Array(12)),key=await crypto.subtle.importKey('raw',GH.dek,{name:'AES-GCM'},false,['encrypt']),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,ghEnc.encode(JSON.stringify(obj)));return{iv:ghB64(iv),ct:ghB64(ct)}}
async function ghDecryptData(d){const key=await crypto.subtle.importKey('raw',GH.dek,{name:'AES-GCM'},false,['decrypt']);return JSON.parse(ghDec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ghUnB64(d.iv)},key,ghUnB64(d.ct))))}

/* ---------- HTTP ---------- */
function ghUrl(){return`https://api.github.com/repos/${GH.owner}/${GH.repo}/contents/${GH.path.split('/').map(encodeURIComponent).join('/')}`}
function ghHeaders(){return{Authorization:'Bearer '+GH.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'}}
async function ghFetch(url,opts={},ms=20000){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  try{return await fetch(url,{...opts,signal:c.signal})}
  catch(e){throw new Error(e.name==='AbortError'?'GitHub не ответил за 20 секунд. Проверьте сеть или откройте api.github.com через VPN.':'Нет связи с api.github.com: '+(e.message||'сеть'))}
  finally{clearTimeout(t)}
}

/* ---------- Оверлей и статус ---------- */
function ghOverlay(html){let el=$('#gh-lock');if(!el){el=document.createElement('div');el.id='gh-lock';document.body.appendChild(el)}el.innerHTML=html;document.body.classList.add('gh-locked');icons();return el}
function ghHideOverlay(){const el=$('#gh-lock');if(el)el.remove();document.body.classList.remove('gh-locked')}
function ghSetSync(s){const el=$('#cloud-status');if(el){el.dataset.state=s;el.textContent={ok:'Синхронизировано',save:'Сохранение…',err:'Ошибка GitHub',off:'Локальный режим'}[s]||s}}

/* ---------- Vault: чтение и запись ---------- */
async function ghReadVault(){
  const r=await ghFetch(ghUrl(),{headers:ghHeaders(),cache:'no-store'});
  if(r.status===404)return null;
  if(r.status===401)throw new Error('Токен неверный или истёк.');
  if(r.status===403)throw new Error('Нет доступа. Токен должен быть выдан для '+GH.owner+'/'+GH.repo+' с Contents: Read and write.');
  if(!r.ok)throw new Error('GitHub вернул '+r.status);
  const j=await r.json();GH.sha=j.sha;
  const v=JSON.parse(ghDec.decode(ghUnB64(j.content)));
  if(!v||v.app!=='larpdeez-vault')throw new Error('Файл '+GH.path+' не является сейфом larpdeez.');
  return v;
}
async function ghWriteVault(v){
  const content=ghB64(ghEnc.encode(JSON.stringify(v)));
  const mk=sha=>({message:'larpdeez sync '+new Date().toISOString(),content,...(sha?{sha}:{})});
  let r=await ghFetch(ghUrl(),{method:'PUT',headers:ghHeaders(),body:JSON.stringify(mk(GH.sha))});
  if(r.status===409){await ghReadVault();r=await ghFetch(ghUrl(),{method:'PUT',headers:ghHeaders(),body:JSON.stringify(mk(GH.sha))})}
  if(r.status===401||r.status===403)throw new Error('Нет прав на запись. В токене нужно Contents: Read and write для '+GH.owner+'/'+GH.repo+'.');
  if(r.status===404)throw new Error('Репозиторий не найден. Проверьте владельца и название.');
  if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.message||'GitHub '+r.status)}
  const j=await r.json();GH.sha=j.content.sha;GH.updatedAt=v.updatedAt;
}

/* ---------- Push / pull / доступ ---------- */
GH.push=function(){if(!this.ready)return;this.dirty=true;clearTimeout(this._t);this._t=setTimeout(()=>this.pushNow(),1500)};
GH.pushNow=async function(){if(!this.ready||!this.dek||!this.vault)return;ghSetSync('save');try{const v={...this.vault,data:await ghEncryptData(state),updatedAt:Date.now()};await ghWriteVault(v);this.vault=v;this.dirty=false;ghSetSync('ok')}catch(e){ghSetSync('err');toast('GitHub: '+(e.message||'ошибка сохранения'),{type:'error'})}};
GH.pull=async function(){if(!this.ready||!this.dek)return;try{const v=await ghReadVault();if(v&&v.updatedAt>this.updatedAt){const data=await ghDecryptData(v.data);this.vault=v;this.updatedAt=v.updatedAt;state=normalize(data);try{localStorage.setItem(KEY,JSON.stringify(state))}catch{};applyTheme();render();ghSetSync('ok')}}catch{ghSetSync('err')}};
GH.unwrapCurrent=async function(secret){try{return await ghUnwrap(this.vault.main,secret)}catch{return await ghUnwrap(this.vault.recovery,secret)}};
GH.changeAccess=async function(login,currentPassword,password){const dek=await this.unwrapCurrent(currentPassword);if(password)this.vault.main=await ghWrap(dek,password);if(login)this.vault.login=login;this.vault.updatedAt=Date.now();await ghWriteVault(this.vault)};
GH.newRecovery=async function(currentPassword){const dek=await this.unwrapCurrent(currentPassword),code=ghRecovery();this.vault.recovery=await ghWrap(dek,code);this.vault.updatedAt=Date.now();await ghWriteVault(this.vault);return code};

/* ---------- Сессия устройства (IndexedDB) ---------- */
function ghIdbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open('ldz-secure',1);r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('kv'))db.createObjectStore('kv')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function ghIdbGet(k){try{const db=await ghIdbOpen();return await new Promise((res,rej)=>{const q=db.transaction('kv','readonly').objectStore('kv').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)})}catch{return null}}
async function ghIdbSet(k,v){try{const db=await ghIdbOpen();return await new Promise((res,rej)=>{const q=db.transaction('kv','readwrite').objectStore('kv').put(v,k);q.onsuccess=()=>res(true);q.onerror=()=>rej(q.error)})}catch{return false}}
async function ghIdbDel(k){try{const db=await ghIdbOpen();return await new Promise((res,rej)=>{const q=db.transaction('kv','readwrite').objectStore('kv').delete(k);q.onsuccess=()=>res(true);q.onerror=()=>rej(q.error)})}catch{return false}}
async function ghSessionSave(dek){
  try{
    const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,dek);
    const a=await ghIdbSet('deviceKey',key);
    const b=await ghIdbSet('dek',{iv:ghB64(iv),ct:ghB64(ct),at:Date.now()});
    return a&&b;
  }catch{return false}
}
async function ghSessionRead(){
  try{
    const key=await ghIdbGet('deviceKey'),box=await ghIdbGet('dek');
    if(!key||!box)return null;
    if(Date.now()-(box.at||0)>GH_SESSION_DAYS*86400000){await ghSessionClear();return null}
    return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ghUnB64(box.iv)},key,ghUnB64(box.ct)));
  }catch{return null}
}
async function ghSessionClear(){await ghIdbDel('deviceKey');await ghIdbDel('dek')}
function ghCfgSave(c){GH.cfg=c;try{localStorage.setItem(GH.cfgKey,JSON.stringify(c))}catch{}ghIdbSet('cfg',c)}

/* ---------- Экраны: создание, токен, вход ---------- */
async function ghUnlockVault(v,login,secret){
  let dek=null;
  if(login===v.login){try{dek=await ghUnwrap(v.main,secret)}catch{}}
  if(!dek){try{dek=await ghUnwrap(v.recovery,secret)}catch{}}
  if(!dek)throw new Error('Неверный логин, пароль или запасной код');
  GH.dek=dek;
  return ghDecryptData(v.data);
}
function ghSetup(err){
  return new Promise(resolve=>{
    ghOverlay(`<div class="gh-card">
<div class="gh-logo">larpdeez</div>
<div class="gh-sub">Подключение GitHub-хранилища</div>
<div class="gh-err${err?' on':''}" id="gh-err">${esc(err||'')}</div>
<label class="lbl">Владелец (логин GitHub)</label>
<input class="field" id="gh-owner" placeholder="my-login" autocomplete="off">
<label class="lbl">Приватный репозиторий данных</label>
<input class="field" id="gh-repo" value="larpdeez-data" autocomplete="off">
<label class="lbl">Файл сейфа</label>
<input class="field" id="gh-path" value="vault.json" autocomplete="off">
<label class="lbl">Fine-grained token</label>
<input class="field" id="gh-token" type="password" placeholder="github_pat_…" autocomplete="off">
<label class="lbl">Логин входа</label>
<input class="field" id="gh-login" value="admin" autocomplete="off">
<label class="lbl">Пароль входа</label>
<input class="field" id="gh-pass" value="12345678" type="password">
<button type="button" class="btn btn-primary gh-main" id="gh-create"><i data-lucide="shield"></i>Создать защищённый сейф</button>
<p class="hint">Нужен HTTPS. Токен хранится только в этом браузере, данные шифруются паролем.</p>
</div>`);
    $('#gh-create').onclick=async()=>{
      const errEl=$('#gh-err');
      const fail=msg=>{if(errEl){errEl.textContent=msg;errEl.classList.add('on')}};
      if(errEl)errEl.classList.remove('on');
      const owner=$('#gh-owner').value.trim(),repo=$('#gh-repo').value.trim();
      const path=$('#gh-path').value.trim()||'vault.json';
      const token=$('#gh-token').value.trim(),login=$('#gh-login').value.trim()||'admin',pass=$('#gh-pass').value;
      if(!owner||!repo||!token)return fail('Заполните владельца, репозиторий и токен.');
      if((pass||'').length<8)return fail('Пароль — минимум 8 символов.');
      if(!window.isSecureContext||!crypto.subtle)return fail('Шифрование недоступно. Откройте страницу по HTTPS.');
      Object.assign(GH,{owner,repo,path,token});
      const b=$('#gh-create');
      try{
        b.disabled=true;b.innerHTML='<i data-lucide="loader-pinwheel"></i>Проверяю…';icons();
        const chk=await ghFetch('https://api.github.com/repos/'+encodeURIComponent(owner)+'/'+encodeURIComponent(repo),{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},cache:'no-store'});
        if(chk.status===404)throw new Error('Репозиторий не найден или у токена нет к нему доступа. Проверьте «Repository access» в настройках токена.');
        if(chk.status===401)throw new Error('Токен неверный или истёк.');
        if(!chk.ok)throw new Error('GitHub вернул '+chk.status);
        const vr=await ghFetch(ghUrl(),{headers:ghHeaders(),cache:'no-store'});
        if(vr.status===404){
          const dek=crypto.getRandomValues(new Uint8Array(32));
          GH.dek=dek;
          const recovery=ghRecovery();
          const v={app:'larpdeez-vault',v:1,login,iterations:GH.iterations,main:await ghWrap(dek,pass),recovery:await ghWrap(dek,recovery),data:await ghEncryptData(state),updatedAt:Date.now()};
          const wr=await ghFetch(ghUrl(),{method:'PUT',headers:ghHeaders(),body:JSON.stringify({message:'init vault',content:ghB64(ghEnc.encode(JSON.stringify(v)))})});
          if(!wr.ok){const j=await wr.json().catch(()=>({}));throw new Error(j.message||'GitHub '+wr.status)}
          const wj=await wr.json();
          GH.sha=wj.content.sha;GH.vault=v;GH.ready=true;
          ghCfgSave({owner,repo,path,token});
          b.disabled=false;b.innerHTML='<i data-lucide="shield"></i>Создать защищённый сейф';icons();
          ghHideOverlay();
          openModal(`<div class="modal-head"><h3>Сейф создан</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><p class="hint" style="margin-bottom:10px">Запасной код для восстановления доступа:</p><div class="gh-code">${recovery}</div><p class="hint">Сохраните его в надёжном месте — повторно он не показывается.</p></div><div class="modal-foot"><button class="btn btn-primary" data-action="modal-close">Сохранил</button></div>`,{type:'info'});
          ghSetSync('ok');
          resolve(state);
        }else if(vr.ok){
          const j=await vr.json();
          GH.sha=j.sha;
          GH.vault=JSON.parse(ghDec.decode(ghUnB64(j.content)));
          b.disabled=false;b.innerHTML='<i data-lucide="shield"></i>Создать защищённый сейф';icons();
          resolve(await ghLock(GH.vault));
        }else{
          throw new Error('GitHub вернул '+vr.status);
        }
      }catch(ex){
        fail(ex.message);
        b.disabled=false;b.innerHTML='<i data-lucide="shield"></i>Создать защищённый сейф';icons();
      }
    };
  });
}
function ghTokenScreen(msg){
  return new Promise(resolve=>{
    ghOverlay(`<div class="gh-card"><div class="gh-logo">larpdeez</div><div class="gh-sub">Нужен токен GitHub</div><div class="gh-err${msg?' on':''}" id="gh-err">${esc(msg||'')}</div><p class="hint" style="margin-bottom:12px">Хранилище: <b class="mono">${esc(GH.owner)}/${esc(GH.repo)}</b> · файл <b class="mono">${esc(GH.path)}</b></p><label class="lbl">Fine-grained token</label><input class="field" id="gh-token" type="password" placeholder="github_pat…" autocomplete="off"><button class="btn btn-primary gh-main" id="gh-token-ok"><i data-lucide="key-round"></i>Подключить</button><button class="btn btn-ghost gh-main" id="gh-other">Указать другой репозиторий</button><p class="hint">Токен с правом Contents: Read and write вставляется один раз — дальше вход по паролю.</p></div>`);
    $('#gh-token-ok').onclick=async()=>{
      const e=$('#gh-err');e.classList.remove('on');
      const t=$('#gh-token').value.trim()||GH.token;
      if(!t){e.textContent='Вставьте токен';e.classList.add('on');return}
      GH.token=t;ghCfgSave({owner:GH.owner,repo:GH.repo,path:GH.path,token:t});
      const b=$('#gh-token-ok');b.disabled=true;b.innerHTML='<i data-lucide="loader-pinwheel"></i>Проверяю…';icons();
      resolve(await GH.boot());
    };
    $('#gh-other').onclick=async()=>{await ghSessionClear();resolve(await ghSetup())};
  });
}
function ghLock(v){
  return new Promise(resolve=>{
    ghOverlay(`<div class="gh-card"><div class="gh-logo">larpdeez</div><div class="gh-sub">Вход в учебное пространство</div><div class="gh-err" id="gh-err"></div><label class="lbl">Логин</label><input class="field" id="gh-login" value="${esc(v.login||'admin')}" autocomplete="username"><label class="lbl">Пароль или запасной код</label><input class="field" id="gh-pass" type="password" placeholder="••••••••" autocomplete="current-password"><label class="gh-remember"><input type="checkbox" id="gh-remember" checked><span>Запомнить меня на этом устройстве</span></label><button class="btn btn-primary gh-main" id="gh-unlock"><i data-lucide="lock-open"></i>Войти</button><button class="btn btn-ghost gh-main" id="gh-reset">Подключить другое хранилище</button><p class="hint">Забыли пароль? Введите запасной код в поле пароля.</p></div>`);
    const go=async()=>{
      const e=$('#gh-err');e.classList.remove('on');
      const b=$('#gh-unlock');b.disabled=true;
      try{
        const data=await ghUnlockVault(v,$('#gh-login').value.trim(),$('#gh-pass').value);
        GH.vault=v;GH.ready=true;
        ghCfgSave({owner:GH.owner,repo:GH.repo,path:GH.path,token:GH.token});
        if($('#gh-remember').checked)await ghSessionSave(GH.dek);else await ghSessionClear();
        ghHideOverlay();ghSetSync('ok');resolve(data);
      }catch(ex){e.textContent=ex.message;e.classList.add('on');b.disabled=false}
    };
    $('#gh-unlock').onclick=go;
    $('#gh-pass').addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();go()}});
    $('#gh-reset').onclick=async()=>{await ghSessionClear();try{localStorage.removeItem(GH.cfgKey)}catch{}await ghIdbDel('cfg');location.reload()};
  });
}
GH.boot=function(){
  return new Promise(async resolve=>{
    let cfg=null;
    try{cfg=JSON.parse(localStorage.getItem(GH.cfgKey))}catch{}
    if(!cfg||!cfg.owner||!cfg.repo)cfg=await ghIdbGet('cfg');
    if(!cfg||!cfg.owner||!cfg.repo)cfg={owner:GH_DEFAULTS.owner,repo:GH_DEFAULTS.repo,path:GH_DEFAULTS.path,token:''};
    if(!cfg.owner||!cfg.repo)return resolve(await ghSetup());
    Object.assign(GH,{owner:cfg.owner,repo:cfg.repo,path:cfg.path||'vault.json',token:cfg.token||''});
    GH.cfg=cfg;
    if(!GH.token)return resolve(await ghTokenScreen('В этом браузере нет токена GitHub. Вставьте его один раз — дальше вход по паролю.'));
    let v=null;
    try{v=await ghReadVault()}catch(e){return resolve(await ghTokenScreen(e.message))}
    if(!v)return resolve(await ghSetup('Файл '+GH.path+' не найден в '+GH.owner+'/'+GH.repo+'. Если репозиторий другой — укажите его. Создавайте новый сейф, только если данных точно нет.'));
    GH.vault=v;GH.updatedAt=v.updatedAt||0;
    const dek=await ghSessionRead();
    if(dek){
      try{
        GH.dek=dek;
        const data=await ghDecryptData(v.data);
        GH.ready=true;
        ghCfgSave({owner:GH.owner,repo:GH.repo,path:GH.path,token:GH.token});
        await ghSessionSave(dek);
        ghHideOverlay();ghSetSync('ok');
        return resolve(data);
      }catch{GH.dek=null;await ghSessionClear()}
    }
    return resolve(await ghLock(v));
  });
};

/* ---------- Панель доступа в редакторе курса ---------- */
function bindCloudPanel(){
  const p=$('#cloud-panel');if(!p)return;
  if(!GH.cfg){p.innerHTML='<div class="panel-title"><i data-lucide="github"></i>GitHub-хранилище</div><p class="hint">Сейф не подключён в этом браузере.</p>';icons();return}
  ghSetSync(GH.dirty?'save':'ok');
  const r=$('#gh-repo-label');if(r)r.textContent=GH.owner+'/'+GH.repo;
  const l=$('#cl-login');if(l)l.value=(GH.vault&&GH.vault.login)||'admin';
  $('#cl-save').onclick=async()=>{
    const cur=$('#cl-cur').value,n1=$('#cl-new').value,n2=$('#cl-new2').value;
    if(!cur){toast('Введите текущий пароль или запасной код',{type:'error'});return}
    if(n1&&n1!==n2){toast('Новые пароли не совпадают',{type:'error'});return}
    if(n1&&n1.length<8){toast('Пароль — минимум 8 символов',{type:'error'});return}
    try{await GH.changeAccess($('#cl-login').value.trim(),cur,n1||undefined);$('#cl-cur').value=$('#cl-new').value=$('#cl-new2').value='';toast('Доступ обновлён',{type:'success'})}
    catch(e){toast(e.message||'Ошибка',{type:'error'})}
  };
  $('#cl-rec').onclick=async()=>{
    const cur=$('#cl-cur').value.trim();
    if(!cur){toast('Введите текущий пароль или запасной код в поле выше',{type:'error'});return}
    try{
      const code=await GH.newRecovery(cur);
      openModal(`<div class="modal-head"><h3>Новый запасной код</h3><button class="icon-btn plain sm" data-action="modal-close"><i data-lucide="x"></i></button></div><div class="modal-body"><div class="gh-code">${code}</div><p class="hint" style="margin-top:10px">Сохраните его. Старый код больше не работает.</p></div><div class="modal-foot"><button class="btn btn-primary" data-action="modal-close">Сохранил</button></div>`,{type:'info'});
    }catch(e){toast(e.message||'Ошибка',{type:'error'})}
  };
  $('#gh-disconnect').onclick=async()=>{await ghSessionClear();try{localStorage.removeItem(GH.cfgKey)}catch{}await ghIdbDel('cfg');location.reload()};
  const row=p.querySelector('.data-btns');
  if(row&&!$('#gh-logout')){
    const b=document.createElement('button');
    b.className='btn btn-soft';b.id='gh-logout';
    b.innerHTML='<i data-lucide="lock"></i>Выйти на этом устройстве';
    b.onclick=async()=>{await ghSessionClear();location.reload()};
    row.appendChild(b);icons();
  }
}