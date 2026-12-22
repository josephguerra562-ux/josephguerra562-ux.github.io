// Service worker: guarda la app en el dispositivo para abrirla al instante y sin internet.
const CACHE = 'restaurante-pos-mxyt6oo2';
const ARCHIVOS = ["./","index.html","manifest.webmanifest","icono.svg","icono-192.png","icono-512.png","./assets/index-Cla4khR-.js","./assets/Ajustes-CCvS_7wE.js","./assets/AjustesSalon-DosgCs2O.js","./assets/Caja-BIPxDMtB.js","./assets/CampoFiado-Dr3jtY23.js","./assets/CargarCompra-C4LfVLpu.js","./assets/Cobros-Rs_dKgQE.js","./assets/Cocina-CKLhtdzU.js","./assets/CompletarFotos-lcFZujqL.js","./assets/Emergencia-BBUXX2MS.js","./assets/Graficos-DY-eobXI.js","./assets/Ilustracion-BViz-BX_.js","./assets/Importador-D4dY-ose.js","./assets/Inventario-_WXJDZLO.js","./assets/Mesas-DZMqG5Vi.js","./assets/ModalAbrirCaja-BUjKVvxi.js","./assets/ModalDescuento-C2SeemK6.js","./assets/ModalLibre-C6Z76YNP.js","./assets/ModalPeso-EGBCoF6N.js","./assets/Pedidos-DtN7uF0X.js","./assets/Productos-D3Varpxn.js","./assets/Reportes-E8Y6PX1u.js","./assets/SelectorFoto-Edl28fu8.js","./assets/Vender-DLMm6fla.js","./assets/download-DHb49cT7.js","./assets/emergencia-C3I47It1.js","./assets/fotos-D47zdlK3.js","./assets/jsQR-ConjAuAh.js","./assets/lector-Bd3qmeew.js","./assets/notebook-pen-Dp44opmf.js","./assets/pencil-BYsL3z6m.js","./assets/percent-CHFKDko1.js","./assets/permiso-y1Up4faO.js","./assets/receipt-text-BOXOl6VB.js","./assets/rolldown-runtime-BLXQ4ufn.js","./assets/rotate-ccw-CmcbWmzn.js","./assets/scan-barcode-zErSFMRz.js","./assets/search-JOSO_fc3.js","./assets/send-DizHSUtp.js","./assets/shopping-basket-bCwjoSjY.js","./assets/shuffle-CMAPElxx.js","./assets/stock-Cfk-Q_S9.js","./assets/trending-down-DnlwRXFC.js","./assets/fraunces-latin-wght-normal-rT_7SC_4.woff2","./assets/index-CEzVbOj2.css","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2"];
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
      const propias = ks.filter((k) => k.startsWith('restaurante-pos-')).sort();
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
