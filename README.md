# FeWatches

App web para gestionar la compra, el arreglo y la venta de relojes. Funciona sin internet y se instala en Android desde Chrome con «Añadir a pantalla de inicio».

Todos los datos y fotos se guardan solo en el móvil (IndexedDB). Desde Ajustes se guarda una copia de seguridad en un archivo `.json` que incluye las fotos.

En los relojes en propiedad, un botón abre la búsqueda de Chrono24 con los datos de la ficha. Los precios se apuntan a mano (Chrono24 no tiene API de consulta) y la app guarda la evolución.

Para probarla en local: `python3 -m http.server` en esta carpeta y abrir http://localhost:8000.
