// Service worker: guarda la app en el dispositivo para abrirla al instante y sin internet.
const CACHE = 'bodega-inventario-mxyt7em5';
const ARCHIVOS = ["./","index.html","manifest.webmanifest","icono.svg","icono-192.png","icono-512.png","./assets/index-Smrya5JE.js","./assets/Ajustes-duRVUGj3.js","./assets/BuscadorArticulo-CgB87ci2.js","./assets/Caja-DCymFZPZ.js","./assets/CampoFiado-BYqpmEAD.js","./assets/CargarCompra-CWlknFaQ.js","./assets/Cobros-DpWCRF6p.js","./assets/CompletarFotos-CBj3MEgC.js","./assets/Contactos-DTYisWxb.js","./assets/Conteo-BVtZhX1z.js","./assets/Documentos-BH7BjEGl.js","./assets/Emergencia-B2uKWxx3.js","./assets/Existencias-D5TS3O97.js","./assets/FormArticulo-536Ucvgp.js","./assets/Graficos-DliQ2nGg.js","./assets/Ilustracion-Dob0zZ9k.js","./assets/Importador-DXLxtaZN.js","./assets/Informes-CIorJfJp.js","./assets/Inventario-BcBKHCHC.js","./assets/Kardex-CvLMlZhO.js","./assets/ModalAbrirCaja-Dp9r5gpg.js","./assets/ModalContacto-Bv0pNCB-.js","./assets/ModalLibre-CqNtswFH.js","./assets/ModalPeso-CN-8hxXu.js","./assets/Panel-CDlAKqfT.js","./assets/Pedidos-PD27BDkG.js","./assets/Productos-Bs5hOUy2.js","./assets/Reportes-CoCMFGMm.js","./assets/SelectorFoto-BlTtTpTX.js","./assets/Vender-CuVHDaf3.js","./assets/acciones-_lHy4lsK.js","./assets/arrow-up-from-line-BgOIk1xY.js","./assets/ban-C0QUn9rk.js","./assets/csv-lWARGedw.js","./assets/datos-CW9kw7EZ.js","./assets/download-D9dxInbR.js","./assets/emergencia-De_iyFgZ.js","./assets/fotos-B2b2WUjz.js","./assets/image-off-BqLUAQKe.js","./assets/images-C7Kyd7wD.js","./assets/jsQR-ConjAuAh.js","./assets/lector-BxLlzSI7.js","./assets/logica-O9iD1Tim.js","./assets/message-circle-Cvh_F--N.js","./assets/notebook-pen-CFAltLet.js","./assets/package-plus-Ci6jqfFN.js","./assets/package-x-CXf2QhY7.js","./assets/pencil-BZdsvSdE.js","./assets/percent-DzphMfxe.js","./assets/permiso-BPKKw10Z.js","./assets/receipt-text-BDhmQJTf.js","./assets/rolldown-runtime-BLXQ4ufn.js","./assets/scan-barcode-CTSKAIw1.js","./assets/search-Bm09EklE.js","./assets/send-DomS8Hdz.js","./assets/shopping-basket-DZpx-dyE.js","./assets/shuffle-Dp-nUo0R.js","./assets/stock-CnOTW2Zy.js","./assets/trending-down-DzLFskC_.js","./assets/archivo-latin-wdth-normal-DY7AcnAa.woff2","./assets/index-Cky8WxuQ.css","./assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2"];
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
      const propias = ks.filter((k) => k.startsWith('bodega-inventario-')).sort();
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
