# FeWatches

App web para gestionar la compra, el arreglo y la venta de relojes. Funciona sin internet y se instala en Android desde Chrome con «Añadir a pantalla de inicio».

Todos los datos y fotos se guardan solo en el móvil (IndexedDB). Desde Ajustes se guarda una copia de seguridad en un archivo `.json` que incluye las fotos.

En los relojes en propiedad, un botón abre la búsqueda de Chrono24 con los datos de la ficha. Con la app instalada en Android, al compartir un anuncio con FeWatches se guarda su precio en ese reloj; también se pueden apuntar a mano. Chrono24 no tiene API de consulta, así que la app no lee nada de su web.

Una venta puede quedar pendiente de cobro: el beneficio cuenta al vender y el dinero entra en la caja al cobrarlo. También hay tareas por reloj, aviso de relojes parados, una calculadora de precio máximo de compra y el texto del anuncio.

Para probarla en local: `python3 -m http.server` en esta carpeta y abrir http://localhost:8000.
