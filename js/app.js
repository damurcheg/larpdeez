// #region Инициализация
async function init(){
load();applyTheme();
document.body.insertAdjacentHTML('beforeend',achDefsHtml());
$('#file-import').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';importFile(f)});
const remote=await GH.boot();
if(remote){state=normalize(remote);try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
applyTheme();
addEventListener('hashchange',()=>{closeModal();render({top:true})});
addEventListener('visibilitychange',()=>{if(document.hidden){if(GH.dirty)GH.pushNow()}else GH.pull()});
addEventListener('beforeunload',()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{};if(GH.dirty)GH.pushNow()});
render({top:true});
startSessTicker();
if(GH.dirty)GH.pushNow();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
// #endregion
