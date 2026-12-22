/* Aplica la configuración (config.js) a la página: nombre, WhatsApp, precios, horario, enlaces. */
(function () {
  var c = window.TIENDA || {};
  var nombre = c.nombre || 'Cat Service';
  var numero = String(c.whatsapp || '').replace(/\D/g, '');

  function todos(selector, fn) {
    var lista = document.querySelectorAll(selector);
    for (var i = 0; i < lista.length; i++) fn(lista[i]);
  }

  // Textos
  var textos = {
    nombre: nombre,
    horario: c.horario || '',
    mesesAyuda: String(c.mesesAyuda || 3),
    mesesMejoras: String(c.mesesMejoras || 12),
    anio: String(new Date().getFullYear()),
    instalacion: c.ciudad
      ? 'Te lo instalamos gratis por AnyDesk desde donde estés, o con una visita si tu negocio está en ' + c.ciudad + '.'
      : 'Te lo instalamos gratis por AnyDesk desde donde estés.',
  };
  todos('[data-t]', function (el) {
    var t = textos[el.getAttribute('data-t')];
    if (t !== undefined) el.textContent = t;
  });
  document.title = document.title.replace('Cat Service', nombre);

  // Botones de WhatsApp con el mensaje ya escrito
  todos('[data-wa]', function (el) {
    if (numero) {
      el.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(el.getAttribute('data-wa'));
      el.target = '_blank';
      el.rel = 'noopener';
    } else {
      el.href = '#contacto';
    }
  });

  // Precios (venta única)
  var precios = c.precios || {};
  todos('[data-precio]', function (el) {
    var p = precios[el.getAttribute('data-precio')];
    if (p === null || p === undefined || p === '') {
      el.textContent = 'Precio por WhatsApp';
      return;
    }
    el.innerHTML = '';
    el.appendChild(document.createTextNode('$' + p + ' ' + (c.moneda || 'USD') + ' '));
    var nota = document.createElement('small');
    nota.textContent = '· pago único';
    el.appendChild(nota);
  });

  // Enlaces a la demo y a la guía
  todos('[data-href]', function (el) {
    var url = c[el.getAttribute('data-href')];
    if (url) el.href = url;
  });

  // Correo (solo si está configurado)
  todos('[data-si="correo"]', function (el) {
    el.hidden = !c.correo;
  });
  todos('a[data-correo]', function (el) {
    if (!c.correo) return;
    el.href = 'mailto:' + c.correo;
    el.textContent = c.correo;
  });

  // Aviso para no publicar la tienda sin el número de WhatsApp
  if (!numero) {
    var aviso = document.getElementById('aviso-config');
    if (aviso) {
      aviso.textContent = 'Falta poner el número de WhatsApp en config.js: sin él, los botones de compra no llevan a ningún lado.';
      aviso.hidden = false;
    }
  }
})();
