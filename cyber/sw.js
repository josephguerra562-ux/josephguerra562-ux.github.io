// Service worker: guarda la app en el dispositivo para abrirla al instante y sin internet.
const CACHE = 'cyber-control-mxyt7rtx';
const ARCHIVOS = ["./","index.html","manifest.webmanifest","icono.svg","icono-192.png","icono-512.png","./assets/index-SPEEJlFE.js","./assets/Ajustes-BuUJYEab.js","./assets/AjustesCyber-BrHEUNW1.js","./assets/Caja-B2TDSxtO.js","./assets/CampoFiado-0oLjD34m.js","./assets/CargarCompra-B-fz45HI.js","./assets/Cobros-C5va-_4M.js","./assets/CompletarFotos-B8N6wXlm.js","./assets/Emergencia-D82DsUl1.js","./assets/Equipos-sqo_t6qr.js","./assets/FlujoCobro-BL8JJ5Ji.js","./assets/Graficos-DUnYg7PW.js","./assets/Ilustracion-Bl345_cF.js","./assets/Importador-SFQzrxmE.js","./assets/Inventario-O5Pq-heQ.js","./assets/ModalAbrirCaja-BMOg0JQu.js","./assets/ModalLibre-DleJOaQL.js","./assets/ModalPeso-DIrwRAIu.js","./assets/Pedidos-DZLs8Z7U.js","./assets/Productos-CSCm5s5F.js","./assets/Reportes-BVAls9kA.js","./assets/SelectorFoto-OM-c33PD.js","./assets/Vender-yarVKE-9.js","./assets/Vigia-CPYMVn_Z.js","./assets/ban-hVWBiwmy.js","./assets/chef-hat-DqTYMXhc.js","./assets/clock-Dj8FQtaI.js","./assets/download-BVVu3Yfe.js","./assets/emergencia-CVzUt9KW.js","./assets/fotos-CUb_xh5b.js","./assets/jsQR-ConjAuAh.js","./assets/lector-apuymGKj.js","./assets/notebook-pen-DyZSmhia.js","./assets/pencil-C9f2_qkL.js","./assets/percent-K7Nwpd87.js","./assets/permiso-Bn-AF5o2.js","./assets/receipt-text-CQ29SFfK.js","./assets/rolldown-runtime-BLXQ4ufn.js","./assets/scan-barcode-Bdhh0QkS.js","./assets/search-Ce2heA7p.js","./assets/send-I0FX5J3Q.js","./assets/shopping-basket-DMEHwo28.js","./assets/shuffle-D5xcnUJG.js","./assets/stock-Dashifh4.js","./assets/trending-down-nvJAdOQv.js","./assets/index-CHjyCaHl.css","./assets/jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2","./assets/space-grotesk-latin-wght-normal-BhU9QXUp.woff2"];
const OPC = { ignoreVary: true };

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  // Se conserva también la versión anterior, para que una pantalla ya abierta pueda terminar de cargar sus partes.
  // Solo se tocan las copias de ESTE programa: en la misma dirección pueden vivir los otros.
  e.waitUntil(
    caches.keys().then((ks) => {
      const propias = ks.filter((k) => k.startsWith('cyber-control-')).sort();
      const conservar = new Set([CACHE, ...propias.filter((k) => k !== CACHE).slice(-1)]);
      return Promise.all(propias.filter((k) => !conservar.has(k)).map((k) => caches.delete(k)));
    }),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // La conexión con la caja principal (ventas, cambios, avisos en vivo) nunca se guarda en copia
  if (url.pathname.includes('/api/') || url.pathname.endsWith('.zip')) return;
  // Otras páginas o descargas del mismo sitio (instrucciones, el ZIP del paquete) van directo a internet
  const esLaApp = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (req.mode === 'navigate' && !esLaApp) return;
  if (req.mode === 'navigate') {
    // La app abre al instante desde la copia guardada (aunque el WiFi esté lento o caído).
    // Las versiones nuevas llegan solas: el navegador revisa sw.js y descarga la nueva copia.
    e.respondWith(
      caches
        .open(CACHE)
        .then((c) => c.match('./index.html', OPC))
        .then((r) => r || fetch(req))
        .catch(() => caches.match('./index.html', OPC)),
    );
    return;
  }
  // Archivos (JS, CSS, fuente, íconos): la copia guardada y, si no existe, internet
  e.respondWith(
    caches.match(req, OPC).then(
      (hit) =>
        hit ||
        fetch(req).then((r) => {
          if (r.ok) {
            const copia = r.clone();
            caches.open(CACHE).then((c) => c.put(req, copia));
          }
          return r;
        }),
    ),
  );
});
