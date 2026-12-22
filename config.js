/* ═══════════════════════════════════════════════════════════════
   CONFIGURACIÓN DE LA TIENDA — todo lo que cambia está aquí.
   (La página lee estos datos; no hace falta tocar nada más.)
   ═══════════════════════════════════════════════════════════════ */
window.TIENDA = {
  // Nombre de la marca
  nombre: 'Cat Service',

  // Número de WhatsApp con código de país, sin "+", espacios ni guiones. Ej.: '593991234567'
  // Mientras esté vacío, la página muestra un aviso arriba para no publicarla por error.
  whatsapp: '593983231089',

  // Ciudad donde se hacen las visitas de instalación (fuera de ella, por AnyDesk)
  ciudad: '',

  // Correo de contacto (opcional; vacío = no se muestra)
  correo: '',

  horario: 'Lunes a viernes, de 8:00 a 16:00 (hora de Ecuador)',

  // Incluido en la compra: meses de ayuda por WhatsApp y meses de mejoras nuevas (las fallas se arreglan gratis siempre)
  mesesAyuda: 3,
  mesesMejoras: 12,

  // Precio de venta única de cada programa (null = "Precio por WhatsApp")
  precios: {
    cafeteria: 25,
    restaurante: 25,
    kiosco: 25,
    bodega: 25,
    cyber: 25,
  },
  moneda: 'USD',

  // Demostración en línea y guía de instalación de cada programa
  demoCafeteria: 'https://josephguerra562-ux.github.io/cafeteria-pos/',
  guiaCafeteria: 'https://josephguerra562-ux.github.io/cafeteria-pos/instalar.html',
  demoRestaurante: 'restaurante/',
  guiaRestaurante: 'restaurante/instalar.html',
  demoKiosco: 'kiosco/',
  guiaKiosco: 'kiosco/instalar.html',
  demoBodega: 'bodega/',
  guiaBodega: 'bodega/instalar.html',
  demoCyber: 'cyber/',
  guiaCyber: 'cyber/instalar.html',
};
