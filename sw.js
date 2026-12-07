const C='spend-note-v17';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='spend-note-fonts').map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  /* 글꼴: 한 번 받으면 계속 저장본 사용 */
  if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){
    e.respondWith(caches.open('spend-note-fonts').then(c=>c.match(req).then(hit=>{
      const net=fetch(req).then(r=>{if(r.ok)c.put(req,r.clone());return r});
      if(hit){if(u.host==='fonts.googleapis.com')e.waitUntil(net.catch(()=>{}));return hit}
      return net})));return}
  if(u.origin!==self.location.origin)return;
  /* 앱 파일: 저장본을 바로 보여 주고, 뒤에서 새 버전을 받아 둠 (새 버전은 sw.js 버전이 바뀌면 바로 반영) */
  const key=req.mode==='navigate'?'index.html':req;
  e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true}).then(hit=>{
    const net=fetch(req.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net.catch(()=>req.mode==='navigate'?c.match('index.html'):Response.error());
  })));
});
