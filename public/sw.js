self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'))});
self.addEventListener('push',e=>{const d=e.data?e.data.json():{title:'Lupi',body:'¡Guau!'};e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'/icon-192.png'}))});
