/* Las Compras: avisos */
try{importScripts('config.js')}catch(e){}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil((async()=>{
  let n={};
  try{
    const s=await self.registration.pushManager.getSubscription();
    n=await(await fetch(self.QAPI+'/news',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:s.endpoint})})).json();
  }catch(err){}
  const chat=!!n.chat;
  await self.registration.showNotification((n.who||'Alguien')+(chat?' te escribió':' te anotó algo nuevo'),{body:n.body||'Toca para ver',icon:'icon-192.png',badge:'icon-192.png',tag:chat?'lc-chat':'qcompras-nuevo',renotify:true,vibrate:[200,100,200],data:n.shop?'mostrador':chat?'chat':'comprar'});
})()));
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const to=e.notification.data||'comprar',shop=to==='mostrador';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    const w=l.find(c=>c.url.startsWith(self.registration.scope)&&c.url.includes('pedido')===shop);
    if(!w)return self.clients.openWindow(self.registration.scope+(shop?'pedido.html#chat':'#'+to));
    w.postMessage(shop?'chat':to);return w.focus();
  }));
});
