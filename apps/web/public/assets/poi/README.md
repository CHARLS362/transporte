# Íconos de puntos de interés

Recursos propios de AltiplanoFlow para el mapa de Puno y Juliaca. Todos usan una rejilla de 24 × 24, trazo de 2 px, extremos y uniones redondeados, sin relleno y color heredado mediante `currentColor`. Diseñados para mostrarse desde 16 × 16 px.

| Archivo | Significado | Uso en el mapa |
| --- | --- | --- |
| `terminal.svg` | Bus bajo el pórtico de un terminal terrestre | Identificar terminales de buses interprovinciales. |
| `aeropuerto.svg` | Avión visto desde arriba | Señalar el aeropuerto y el destino de sus conexiones terrestres. |
| `muelle.svg` | Bote con cabina sobre las olas del Titicaca | Marcar embarcaderos y puntos de salida lacustre. |
| `paradero.svg` | Refugio con banca y señal de parada | Identificar paraderos de combis urbanas. |
| `mercado.svg` | Puesto con toldo y acceso | Señalar mercados y ferias. |
| `mirador.svg` | Telescopio sobre soporte | Ubicar miradores turísticos y puntos panorámicos. |
| `hospital.svg` | Cruz de salud de brazos iguales | Identificar hospitales y establecimientos de salud. |

Al insertarlos como SVG en línea, definir el color en el contenedor con CSS. Para imágenes del mapa, resolver `currentColor` al color elegido antes de rasterizar. Acompañar cada marcador con un nombre accesible en la interfaz; los archivos no incluyen texto.
