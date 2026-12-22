// Shows alerts for new bookings and orders on devices that turned them on in the admin panel.
self.addEventListener('push', e => {
  const d = e.data?.json() || {};
  e.waitUntil(self.registration.showNotification(d.title || 'Saviaa', { body: d.body || '', data: { url: d.url || '/' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => { const w = l.find(c => c.url.startsWith(url)); return w ? w.focus() : clients.openWindow(url); }));
});
