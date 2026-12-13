// Guarda la app en el celular para que abra rápido y sin internet.
// Los archivos propios se piden siempre frescos (no-cache) para que las versiones nuevas lleguen al momento.
const CACHE='discipulado-v14';
const BASE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
// v14: la conexión con la nube también se guarda al instalar, para que la app abra sin internet
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const LIBS=[FB+'firebase-app.js',FB+'firebase-auth.js',FB+'firebase-firestore.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE).then(()=>c.addAll(LIBS.map(u=>new Request(u,{mode:'cors'}))).catch(()=>{}))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('discipulado-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const propio=u.origin===location.origin, libs=u.hostname==='www.gstatic.com'||u.hostname.endsWith('fonts.googleapis.com')||u.hostname.endsWith('fonts.gstatic.com');
  if(!propio&&!libs)return; // los datos de Firebase no pasan por aquí
  // al abrir la app (navegación) no se puede pedir con opciones: antes fallaba y se quedaba con lo viejo
  const pedido=e.request.mode==='navigate'?fetch(e.request):fetch(e.request,propio?{cache:'no-cache'}:{});
  e.respondWith(pedido.then(r=>{if(r.ok){const copia=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copia))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html')).then(r=>r||caches.match('./'))));
});
