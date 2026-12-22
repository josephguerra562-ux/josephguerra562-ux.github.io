// Service worker: guarda la app en el dispositivo para abrirla al instante y sin internet.
const CACHE = 'kiosco-pos-mxyt71gj';
const ARCHIVOS = ["./","index.html","manifest.webmanifest","icono.svg","icono-192.png","icono-512.png","./assets/index-Din_n38s.js","./assets/Ajustes-hf9IHnYu.js","./assets/Caja-ClI3vvfP.js","./assets/CampoFiado-DN7uG1Rv.js","./assets/CargarCompra-CZ3i6FLA.js","./assets/Clientes-B54XPSDl.js","./assets/Cobros-DK3ow3sy.js","./assets/CompletarFotos-DiNMuzJi.js","./assets/Emergencia-BhWRMw5d.js","./assets/Graficos-CHgUBl3I.js","./assets/Ilustracion-C4FGWPdz.js","./assets/Importador-B1bKxlsY.js","./assets/Inventario-BXLTrH5E.js","./assets/ModalAbrirCaja-J_D4GB51.js","./assets/ModalContacto-BD8spTIT.js","./assets/ModalLibre-D4L0gFM3.js","./assets/ModalPeso-CCX561yj.js","./assets/Pedidos-BGY-Hu6l.js","./assets/Productos-DCHC6knz.js","./assets/Reportes-B8994-AJ.js","./assets/SelectorFoto-DJSYYpqX.js","./assets/Vender-BmTH3Ptk.js","./assets/download-C7bNy3JZ.js","./assets/emergencia-D1mkReZJ.js","./assets/fotos-DqlBfPJX.js","./assets/jsQR-ConjAuAh.js","./assets/landmark-C69pw8WE.js","./assets/lector-CrkIioQx.js","./assets/logica-YvQ1h3-p.js","./assets/pencil-VzFayeiB.js","./assets/percent-CS5XS6pU.js","./assets/permiso-DAjDRuwY.js","./assets/receipt-text-wefMwz8Y.js","./assets/rolldown-runtime-BLXQ4ufn.js","./assets/scan-barcode-zVHqiVF_.js","./assets/search-CHFpTe0b.js","./assets/send-mXjUsSQ4.js","./assets/shuffle-Ct-Mx6U9.js","./assets/stock-C_A_vBc9.js","./assets/trending-down-DpUlalgY.js","./assets/index-ChxloCSj.css","./assets/nunito-latin-wght-normal-BzFMHfZw.woff2","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2"];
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
      const propias = ks.filter((k) => k.startsWith('kiosco-pos-')).sort();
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
