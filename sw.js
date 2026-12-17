/* Carnet de garde — service worker (genere par build_app.py) */
var VERSION = '61ca4506cab3';
var CACHE = 'carnet-' + VERSION;
var SHELL = ['./', './index.html', './manifest.webmanifest',
             './apple-touch-icon.png', './icon-192.png', './icon-512.png', './plumbs.enc.json', './topos/05a2bda54b.json', './topos/06d751cb85.json', './topos/0dacb0b33e.json', './topos/1699a04f68.json', './topos/1be8e5f199.json', './topos/255b8df5bd.json', './topos/27b70bee2b.json', './topos/409fcb40af.json', './topos/410e69e3b7.json', './topos/417908794f.json', './topos/44be2a9044.json', './topos/5562f2ae5b.json', './topos/593c65796a.json', './topos/6513943050.json', './topos/9a74da2fae.json', './topos/9c0b876e9e.json', './topos/a01b8318fa.json', './topos/a7cb2e1738.json', './topos/b986ebd759.json', './topos/bbbe6a8960.json', './topos/c6b30af6aa.json', './topos/liste.json', './arbres/04b195e1a0.json', './arbres/12912b2f51.json', './arbres/210a6c1dcf.json', './arbres/2206c1a397.json', './arbres/2b258c14eb.json', './arbres/33dcff4bdb.json', './arbres/3cf88e3e8c.json', './arbres/47403c27a5.json', './arbres/4f923db6b8.json', './arbres/5f6bc2d603.json', './arbres/61504b0dcb.json', './arbres/62dd25f516.json', './arbres/691d699c74.json', './arbres/6c152cac6f.json', './arbres/6dcc253626.json', './arbres/7a55df42a8.json', './arbres/828c53884a.json', './arbres/8f787775b6.json', './arbres/96840234fe.json', './arbres/a206bd5b42.json', './arbres/a2a1d32cbb.json', './arbres/a7833da3a3.json', './arbres/a84df32080.json', './arbres/aeedfbfaef.json', './arbres/b6e7610256.json', './arbres/bb7e0b3e4a.json', './arbres/c04919b9d6.json', './arbres/cd66cc0ba6.json', './arbres/cfd421dad2.json', './arbres/d4bf5ad944.json', './arbres/da93e6a473.json', './arbres/dcef2070f2.json', './arbres/dd8581e0ce.json', './arbres/de11ea79fe.json', './arbres/e1a2b7430d.json', './arbres/f0b432d8e0.json', './arbres/f37789ee10.json', './arbres/fe1fc893fa.json', './arbres/liste.json'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(SHELL);
  }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){
      if(k !== CACHE) return caches.delete(k);
    }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener('message', function(e){
  if(e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

/* Reseau d'abord (2,5 s), cache ensuite : en ligne on a toujours la derniere
   version du carnet ; hors ligne (sous-sol, box de soins) on garde la derniere lue. */
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  if(new URL(e.request.url).origin !== self.location.origin) return;

  e.respondWith(
    new Promise(function(resolve){
      var done = false;
      var timer = setTimeout(function(){
        if(done) return;
        caches.match(e.request).then(function(hit){ if(hit && !done){ done = true; resolve(hit); } });
      }, 2500);

      fetch(e.request).then(function(res){
        clearTimeout(timer);
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        if(!done){ done = true; resolve(res); }
      }).catch(function(){
        clearTimeout(timer);
        caches.match(e.request).then(function(hit){
          if(done) return;
          done = true;
          resolve(hit || caches.match('./index.html').then(function(f){
            return f || new Response('Hors ligne', {status:503});
          }));
        });
      });
    })
  );
});
