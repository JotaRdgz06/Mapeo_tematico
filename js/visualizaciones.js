document.addEventListener('datos-listos', function (evento) {

  var datos = evento.detail;

  var capaMarcadores = L.layerGroup();
  var puntosCalor = [];

  // Obtiene el color dependiendo de la categoria
  function obtenerColor(categoria) {
    if (typeof COLORES !== 'undefined') {
      return COLORES[categoria] || COLORES['Recorrido'] || '#3388ff';
    }

    return '#3388ff';
  }

  // Crea un popup con la informacion basica del punto
  function crearPopup(propiedades) {

    var contenido = document.createElement('div');

    var titulo = document.createElement('strong');
    titulo.textContent = propiedades.nombre ||
                         propiedades.categoria ||
                         'Punto registrado';

    contenido.appendChild(titulo);

    var categoria = document.createElement('div');
    categoria.textContent = 'Categoría: ' +
                            (propiedades.categoria || 'Sin categoría');

    contenido.appendChild(categoria);

    var fecha = document.createElement('div');
    fecha.textContent = 'Fecha: ' +
                        (propiedades.fecha || 'Sin fecha');

    contenido.appendChild(fecha);

    return contenido;
  }


  // MARCADORES ESTANDAR

  // Recorremos los elementos del GeoJSON
  datos.features.forEach(function (elemento) {

    if (!elemento.geometry) return;

    var propiedades = elemento.properties || {};

    // Solo tomamos los elementos que sean puntos
    if (elemento.geometry.type === 'Point') {

      var longitud = elemento.geometry.coordinates[0];
      var latitud = elemento.geometry.coordinates[1];

      var posicion = [latitud, longitud];

      // Creamos el marcador y le agregamos su informacion
      var marcador = L.marker(posicion);

      marcador.bindPopup(crearPopup(propiedades));

      capaMarcadores.addLayer(marcador);

      // Guardamos la posicion para usarla en el mapa de calor
      puntosCalor.push([latitud, longitud, 1]);
    }
  });


  // VISUALIZACION 1: MAPA DE CALOR

  // Muestra las zonas donde hay mas puntos registrados
  var capaCalor = L.heatLayer(puntosCalor, {

    radius: 25,
    blur: 15,
    maxZoom: 18,

    gradient: {
      0.2: 'blue',
      0.4: 'cyan',
      0.6: 'lime',
      0.8: 'yellow',
      1.0: 'red'
    }

  });


  // VISUALIZACION 2: TRAZAS CON COLOR POR CATEGORIA

  // La capa es global para que el filtro temporal pueda utilizarla
  window.capaTrazas = L.geoJSON(datos, {

    // Solo tomamos los elementos que sean recorridos
    filter: function (elemento) {
      return elemento.geometry &&
             elemento.geometry.type === 'LineString';
    },

    // Le damos un color a cada recorrido segun su categoria
    style: function (elemento) {

      var propiedades = elemento.properties || {};
      var categoria = propiedades.categoria || 'Recorrido';

      return {
        color: obtenerColor(categoria),
        weight: 4,
        opacity: 0.8
      };
    },

    // Mostramos la informacion basica del recorrido
    onEachFeature: function (elemento, capa) {

      var propiedades = elemento.properties || {};

      capa.bindPopup(crearPopup(propiedades));

    }

  }).addTo(mapa);


  // CONTROL DE VISUALIZACIONES

  // Los marcadores normales aparecen al abrir el mapa
  capaMarcadores.addTo(mapa);

  // Permite cambiar entre los marcadores y el mapa de calor
  var visualizaciones = {

    'Marcadores estándar': capaMarcadores,
    'Mapa de calor': capaCalor

  };

  // Permite mostrar u ocultar los recorridos
  var capasAdicionales = {

    'Trazas de recorridos': window.capaTrazas

  };

  // Agregamos el control en la esquina inferior derecha
  L.control.layers(
    visualizaciones,
    capasAdicionales,
    {
      position: 'bottomright',
      collapsed: false
    }
  ).addTo(mapa);

});
