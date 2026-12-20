# Backlog - Barista Timer

Este archivo registra el estado de las tareas del proyecto. 
Los agentes de IA deben leer este archivo para saber qué implementar a continuación y actualizarlo al finalizar una tarea.

---

## 📌 En Progreso (Sprint Actual)
*(No hay tareas en progreso actualmente)*

---

## ⏳ Pendiente (Backlog Priorizado)

- [ ] **Buscador de Recetas**
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* Barra de búsqueda en tiempo real dentro de la pestaña de recetas para filtrar por nombre de receta, método, autor o notas.

- [ ] **Internacionalización**
  - *Etiquetas:* [Prioridad: Alta] [Complejidad: Media]
  - *Descripción:* Ajuste de los mensajes y textos de la aplicación en multiples idiomas según la configuración del dispositivo o la selección del usuario. Al menos se debería soportar, ademas del español, ingles, portugues, aleman, frances e italiano.

- [ ] **Mejoras en el registro historico**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Alta]
  - *Descripción:* Al realizar una evaluación del resultado de una preparación, dependiendo de la puntuación (estrellas) y los descriptores de sabor seleccionados se pueda sugerir ajustes a la receta para la próxima preparación. Sería ideal ademas si se pudiera aplicar los ajustes sugeridos a la receta original, en este caso, la aplicación debería preguntar al usuario si desea aplicar los ajustes a la receta original o a una copia, para esta última, se deberia utilizar la fecha y hora actual mas la etiqueta " - copia" para diferenciarla de la original. Los ajustes sugeridos deberian ser realistas y coherentes with los descriptores de sabor y la puntuación obtenida. Por ejemplo: si la puntuación es baja y el descriptor es "ácido", se podría sugerir aumentar la temperatura del agua, si es "amargo", disminuir la temperatura del agua o el tiempo de infusión, si es "sin sabor", aumentar la cantidad de café o el tiempo de infusión, etc. Los parametros a ajustar son nivel de molido del grano, temperatura del agua, tiempos de infusión y ratio de café/agua.

- [ ] **Sincronización en la nube**
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Alta]
  - *Descripción:* Como alternativa al almacenamiento puramente local (localStorage), permitir hacer un respaldo y sincronización automáticos de recetas e historial usando las cuentas personales del usuario en la nube sin necesidad de montar una infraestructura de backend compleja.

- [ ] **Copia de seguridad y restauración completa en archivo local (Full JSON Backup)**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* Como paso previo y complementario a la sincronización en la nube, incorporar en Configuración una opción para descargar con un solo clic una copia de seguridad consolidada (recetas, granos, historial y configuraciones de usuario en un único archivo JSON), junto con un asistente de restauración completa con validación de integridad para evitar pérdidas de datos al cambiar de dispositivo o limpiar el navegador.

- [ ] **Pre-avisos sonoros y hápticos en el Temporizador (Cuenta regresiva 3-2-1)**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* Emitir avisos anticipados sutiles (pulsos hápticos o pitidos cortos a los 3, 2 y 1 segundos restantes de cada paso) para que el barista prepare el vertido antes de que el paso concluya. Además, diferenciar acústicamente el tono de finalización completa de la receta respecto al cambio de paso intermedio.

- [ ] **Carga progresiva en el historial**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* Cuando el historial acumule muchos meses o entradas en `localStorage`, mostrar inicialmente solo los últimos N registros (o los últimos 2–3 meses) junto con un botón *"Mostrar meses anteriores"* para evitar renderizar cientos de tarjetas de golpe en dispositivos móviles.

- [ ] **Persistir `bean_id` en las entradas del historial**
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* Guardar también el identificador único `bean_id` (además de `bean_name`) al registrar una extracción en `useHistory.js` para mantener la trazabilidad y el agrupamiento/filtrado correcto incluso si el usuario renombra un grano posteriormente (con retrocompatibilidad para registros antiguos que solo tienen `bean_name`).

---

## ✅ Completado
- [x] **Reubicar "Limpiar todo" del historial a Configuración (`v1.23.1`)**: eliminación del enlace rojo *"Limpiar todo"* de la cabecera de `HistoryTab.jsx` (dejando solo el título y `Reg. Auto.`), incorporación de la nueva sección **`Datos`** en `SettingsModal.jsx` con contador de registros y botón **`Limpiar historial`** (deshabilitado cuando no hay registros) que cierra Configuración antes de abrir el `ConfirmModal` de confirmación para evitar colisión de focus traps, y actualización de pruebas en `App.test.jsx`, `SettingsModal.test.jsx` y `historyFilters.test.jsx`.
- [x] **Agrupamiento por meses, búsqueda, filtros y resumen en el Historial (`v1.23.0`)**: nueva utilidad `src/utils/historyUtils.js` para agrupar extracciones por mes/año (colapsables, con el mes más reciente expandido por defecto y expansión automática al filtrar), búsqueda en tiempo real por receta/grano/método/notas, panel colapsable de filtros combinables (grano, método, puntuación incluyendo *sin catación*, y descriptor), chips activos removibles con acción rápida *"Limpiar filtros"*, resumen contextual de los registros visibles (total, ★ promedio y método más usado) y estado vacío para búsquedas sin resultados, manteniendo la estética índigo de la pestaña y pruebas dedicadas.
- [x] **Splash screen integrada con la identidad visual (`v1.22.2`)**: rediseño del icono PWA/TWA con fondo full-bleed `#020617` y halo cálido interior, eliminado el cuadrado contrastante del recurso de splash al hacer coincidir los bordes del asset con el fondo de lanzamiento; regeneración de los iconos de 192 y 512 px y prueba de regresión que verifica la continuidad de color y las dimensiones requeridas.
- [x] **Ajustes en guardia de navegación, tests offline y metadatos (`v1.22.1`)**: corrección de la guardia `beforePopState` en `App.jsx` para interceptar cualquier salida del editor de pasos con borrador pendiente (incluyendo saltos directos a `main`), limpieza de estado residual de paso al volver a `edit-recipe` en `useRecipes.js`, concordancia singular/plural en el tooltip del contador de Historial, mock por defecto de `fetch` en `__tests__/setup.js` para evitar errores de teardown en entornos sin red, y sincronización de versión en `package-lock.json` y `twa-manifest.json`.
- [x] **Indicador de cambios sin guardar en formularios (`v1.22.0`)**: detección de estado "sucio" en los formularios de receta y grano mediante snapshot inmutable del estado inicial al abrir el formulario (nuevo, edición o duplicado) y comparación profunda (`isDeepEqual`/`cloneFormData` en `src/utils/formUtils.js`); badge ámbar "Cambios sin guardar" con punto pulsante en la cabecera de ambos formularios, énfasis visual en el botón Guardar y confirmación de descarte (variante `warning` de `ConfirmModal`) al cancelar vía botón "Cancelar", cerrar (×) o gesto de retroceso del navegador/TWA (guardia `beforePopState` en `useNavigation` que restaura la entrada del historial y bloquea la navegación); las recetas duplicadas parten limpias porque la copia es la nueva línea base, y los tests cubren badge, revertir cambios, cancelación directa en formularios limpios, confirmación de descarte, bloqueo por popstate en recetas y granos, guardianía al guardar y 17 casos nuevos en `__tests__/unsavedChanges.test.jsx`.
- [x] **Diferenciación visual del tab de Historial (`v1.22.0`)**: separador vertical entre las pestañas de catálogo (Recetas/Granos) y el registro histórico, acento índigo propio al activarse el tab (distinto del ámbar de marca) y contador compacto de registros tipo badge (`text-[10px]`, mínimo ancho, tope `99+`, oculto cuando el historial está vacío) dimensionado para no saturar pantallas móviles, con `title` accesible que informa la cantidad de registros; cobertura en `__tests__/historyTab.test.jsx` (badge visible/oculto, tope 99+, acento índigo vs ámbar, separador aria-hidden y render de entradas con valoración y descriptores).
- [x] **Clasificación personal de granos con estrellas (`v1.21.0`)**: valoración personal opcional de 1 a 5 estrellas editable desde el formulario o mediante una acción rápida desde la tarjeta, con opción de dejar el grano sin valorar; visualización en tarjetas y vista previa de importación, controles compactos de filtro por valoración y orden ascendente/descendente; persistencia retrocompatible en `localStorage`, preservación en JSON/enlaces compartidos y normalización de importaciones inválidas, con cobertura para creación, edición completa o rápida, retirada de valoración, filtros, orden, importación y serialización.
- [x] **Rediseño compacto y accesible de Configuración (`v1.20.4`)**: cabecera e importación fijas, cuerpo desplazable independiente, preferencias agrupadas con switches, enlace redundante de “Acerca de” retirado, cierre accesible de 44 px, bloqueo de scroll, focus trap, restauración de foco y cierre con `Escape`, con adaptación móvil tipo bottom sheet y pruebas dedicadas.
- [x] **Títulos de pasos visibles en el temporizador (`v1.20.3`)**: traslado del título fuera del anillo y debajo del tiempo transcurrido, con ajuste multilínea para evitar truncamientos en nombres largos y mejora de su anuncio accesible.
- [x] **Mejor visualización del temporizador en pantallas pequeñas (`v1.20.2`)**: instrucciones largas con desplazamiento interno, interfaz compacta y anillo responsive para móviles, y barra de acciones sticky que mantiene navegación, inicio/pausa y reinicio accesibles sin ampliar la pantalla.
- [x] **Configuración reproducible de Vitest con almacenamiento local (`v1.20.0`)**: configuración de jsdom con origen `http://localhost` en `vitest.config.js` para habilitar `localStorage` en pruebas automatizadas con las versiones actuales de Node.js y jsdom.
- [x] **Tiempo total transcurrido (Elapsed Time) en el Temporizador** (`v1.20.1`): cronómetro global acumulado basado en tiempo activo real (milisegundos), independiente de los pasos contados y pausado junto al temporizador; continúa durante pasos manuales, se conserva al navegar entre pasos y se reinicia al volver al inicio, mostrando el progreso junto al tiempo estimado (ej: `01:45 / 03:30`) con cobertura de ejecución, pausa, navegación y pasos manuales.
- [x] **Indicador de frescura y ventana óptima de consumo del grano (Days Off Roast - DOR)** (`v1.19.0`): cálculo por días calendario desde `roast_date` con estados para reposo/desgasificación (0–5 días), ventana óptima (6–30 días), fuera de ventana óptima (31–45 días) y pérdida progresiva de frescura (>45 días). Insignias visibles en las tarjetas de granos y en el acordeón de grano de `RecipeSummaryModal`; se omite el indicador si la fecha es inválida o futura.
- [x] **Saneamiento de Deuda Técnica (Puntos 6, 7, 8 y 9):** (1) Identidad visual PWA/TWA alineada a la paleta ámbar/pizarra (`theme_color: #78350f`, `background_color: #020617` en `vite.config.js` y `twa-manifest.json`) e idioma HTML corregido a `lang="es"` con `<meta name="theme-color">` adaptativo claro/oscuro en `index.html`; (2) extracción del componente genérico y accesible `ConfirmModal.jsx` (variantes danger/warning, iconos SVG, `role="dialog"`, `aria-modal`, `aria-labelledby`/`aria-describedby` con IDs dinámicos vía `useId()`, cierre con `Escape`, soporte de `children`, gestión de foco al abrir/cerrar, focus trap y bloqueo de scroll del `body`) reemplazando los 4 modales inline duplicados en `App.jsx`, con suite de pruebas dedicada al 100% de cobertura; (3) incorporación de iconos SVG `BookOpenIcon`, `GlobeIcon`, `ScaleIcon`, `ArrowDownTrayIcon`, `BoltIcon`, `CheckIcon` y `ArrowLeftIcon`, y sustitución de emojis residuales en `RecipesTab`, `HistoryTab`, `RecipeFormModal`, `RecipeSummaryModal`, `ImportBeanConfirmationModal`, `RecipeLibraryTab`, `StepFormModal` y `App.jsx`, además de la corrección de clases Tailwind no estándar (`text-amber-805`, `border-emerald-250`, `text-slate-405`, `border-amber-250`); se preservan `★`/`☆` (rating) y `☕` (branding) como decisión de diseño documentada (`v1.18.2`).
- [x] Optimización del workflow de revisión y auditoría de seguridad: exclusión de dependencias de desarrollo (`npm audit --omit=dev --audit-level=high`) en el pipeline de GitHub Actions (`verification.yml`) y en las normas de desarrollo de `AGENTS.md`; reubicación de `@tailwindcss/vite` a `devDependencies` en `package.json` garantizando 0 vulnerabilidades en las dependencias de producción (`v1.18.1`).
- [x] Incorporación de los métodos de extracción Timemore B75 y Kalita Wave: soporte en el selector de métodos de recetas (`RecipeFormModal.jsx`), diseño e implementación de glifos SVG minimalistas específicos para cada método (`coffeeUtils.jsx`) con representaciones fieles (cono empinado de 75° con costillas estructurales para Timemore B75, silueta de fondo plano con ondas ruffles y asa de alambre para Kalita Wave) y tests unitarios en Vitest (`v1.18.0`).
- [x] Calculadora dinámica de ratios y escalado de recetas: ajuste en tiempo real de la dosis de café (`coffee_g`) desde el modal de resumen de receta (`RecipeSummaryModal`) con controles stepper (`-` / `+`), input directo y botón de restablecimiento rápido. Escalado matemático proporcional del agua total y por etapas conservando el ratio original y la duración de pasos; algoritmo de corrección de discrepancias de redondeo en el último paso con agua (`scaleRecipe`). Sistema de advertencias y sugerencias baristas inteligentes de ajuste de molienda (`getGrindAdjustmentSuggestion`) ante variaciones significativas de dosis (Ley de Darcy) mediante banners animados con iconografía SVG (`LightBulbIcon`, `WarningTriangleIcon`). Preservación intacta del catálogo en `localStorage` con inyección de la receta escalada efímera al temporizador (`TimerComponent`) y registro automático de las cantidades reales preparadas en el historial (`useHistory`) (`v1.17.0`).
- [x] Importación unificada de recetas y granos de café desde el portapapeles: integración de la API del portapapeles (`navigator.clipboard.readText`) para importar la misma estructura JSON que los archivos `.json`, unificación del motor de validación y detección automática de entidad en `useNavigation`, rediseño de la sección de importación en el modal de configuración con botones duales e iconografía SVG (`DocumentTextIcon`, `ClipboardIcon`), gestión de errores de formato/permisos y suite de pruebas unitarias (`__tests__/clipboardImport.test.jsx`) (`v1.16.0`).
- [x] Sistema de archivado de recetas: filtro persistente por pestañas (Activas/Archivadas/Todas) con chips siempre visibles, badge 📦 en tarjetas archivadas, acción de archivar/desarchivar desde el menú contextual `•••` y el modal de resumen, toast de "Deshacer" con auto-cierre de 4s, migración retrocompatible para recetas legacy sin `is_archived`, preservación del estado al editar/importar/exportar, iconos SVG (`ArchiveIcon`, `ArchiveRestoreIcon`, `InboxEmptyIcon`), estados vacíos contextuales, contadores animados y persistencia en localStorage (`coffee_recipe_filter_mode_v1`). Fix: chips siempre visibles tras desarchivar todas las recetas + layout responsive móvil (`v1.15.0`).
- [x] Mejora de cobertura de pruebas para `coffeeUtils.jsx`: polyfill de `Blob.prototype.stream` en `__tests__/setup.js` para habilitar el path nativo de `CompressionStream`/`DecompressionStream` en jsdom, eliminando warnings (`TypeError: (intermediate value).stream is not a function`); tests para paths de error (`playBeep` catch, `speakText` con `speechSynthesis` no disponible, `speakText` catch, `getMethodIcon` con method falsy, defaults en `decompressRecipe`) (`v1.14.1`).
- [x] Mejora de cobertura de pruebas para `useRecipeLibrary.js`: nuevo archivo `__tests__/useRecipeLibrary.test.jsx` con 18 tests unitarios usando `renderHook` cubriendo paths de error (HTTP error, catálogo inválido, fallo de red sin caché, modo offline con caché), `reloadCatalog`, `methodsList`/`filteredRecipes`/`isRecipeImported` y race condition guards (`ignore` flag) (`v1.14.1`).
- [x] Actualización de tests de `ShareModal` y `ShareBeanModal` para esperar correctamente a la finalización asíncrona de la compresión (`waitFor` en botones de acción) tras la activación del path nativo de `CompressionStream` (`v1.14.1`).
- [x] Rediseño ergonómico del editor de pasos en recetas (`StepFormModal.jsx`): reemplazo del input de una línea por un `textarea` multilínea con autoajuste de texto para móviles, incorporación de chips de sugerencias rápidas no intrusivos (`STEP_INSTRUCTION_SUGGESTIONS`), modularización del componente desde `App.jsx` y etiquetas consistentes en todos los campos (`v1.14.0`).
- [x] Corrección de superposición z-index y transparencia en menú contextual de `RecipesTab`: mover el dropdown fuera del contenedor `opacity-85` para igualar comportamiento visual con `BeansTab` (`v1.13.1`).
- [x] Rediseño de `RecipeSummaryModal` (ajuste multilínea de título sin truncación ni chevron, acordeón colapsable "Detalles de Extracción", simplificación del footer a Iniciar Timer y Eliminar), reactivación de menús contextuales `•••` en tarjetas de recetas y granos, y estandarización de emojis a iconos SVG (`v1.13.0`).
- [x] Fijación del header superior (`sticky top-0 z-30 backdrop-blur-md`) para mantener visibles el título y los iconos de configuración y acerca de durante el desplazamiento de listados, y ajuste de contenedores (`min-h-dvh`) y márgenes en `TimerComponent` para eliminar el scroll vertical artificial cuando el contenido cabe en pantalla (`v1.12.2`).
- [x] Corrección en la Biblioteca Pública de Recetas: renderizado del icono SVG de método en botones de filtro evitando `[object Object]`, y eliminación de los botones redundantes de "Timer", favoritos y compartir en el modal de resumen de recetas del catálogo (`v1.12.1`).
- [x] Biblioteca Pública de Recetas (`view: 'library'`) desacoplada con descarga remota de catálogo JSON, almacenamiento en caché local offline (`localStorage`), buscador por texto, filtros por método de extracción e importación a catálogo personal (`v1.12.0`).
- [x] Corrección de uso incorrecto de `className text-*` sobre elementos SVG `<rect>` en `getMethodIcon` (`coffeeUtils.jsx`), reemplazando por las utilidades canónicas de Tailwind `fill-*`/`dark:fill-*` que establecen directamente la propiedad `fill` CSS (`v1.11.12`).
- [x] Refactorización de patrones repetidos de vibración en `TimerComponent.jsx` extrayendo las funciones auxiliares `getVibrationPattern` y `triggerVibration` en `coffeeUtils.jsx` (`v1.11.11`).
- [x] Memorización (`useMemo`) en el agrupamiento de recetas (`useRecipes.js`) y filtrado por texto de granos (`BeansTab.jsx`), optimizando la fluidez de renderizado en dispositivos móviles (`v1.11.10`).
- [x] Corrección de observaciones de Google Play Console: habilitación de pantalla Edge-to-Edge mediante `WindowCompat` para Android 15 (SDK 35), alineación de dependencias de `androidbrowserhelper` y eliminación de restricciones de orientación/pantalla grande (`orientation: default`) para compatibilidad con Android 16 en dispositivos de pantalla grande y plegables (`v1.11.9`).
- [x] Extraer la lógica de recetas, granos, historial y navegación de `App.jsx` a custom hooks personalizados (`useRecipes`, `useBeans`, `useHistory`, `useNavigation`), reduciendo la complejidad del componente principal y manteniendo el 100% de la suite de tests en Vitest (`v1.11.8`).
- [x] Reutilización de instancia única de `AudioContext` en `playBeep` con `resume()` ante autoplay policy y `resetSharedAudioContext` para limpieza, evitando creación/cierre por cada pitido (`v1.11.7`).
- [x] Rediseño de acciones inferiores en modal de resumen (Opción A: botones secundarios sólo icono) para otorgar jerarquía primaria a "Iniciar Timer", e integración del cálculo dinámico del Ratio café/agua ($1:X$) en la vista de resumen y formulario de edición (`v1.11.6`).
- [x] Memorización con `useCallback` de handlers y funciones prop pasadas a componentes hijos (`RecipesTab`, `BeansTab`, `HistoryTab`, modales, etc.) en `App.jsx` eliminando re-renderizados innecesarios (`v1.11.5`).
- [x] Incremento de cobertura de pruebas unitarias para `RecipeSummaryModal.jsx` (100% líneas) y `coffeeUtils.jsx` (92.9% líneas), elevando la cobertura global del proyecto al 91.66% (`v1.11.4`).
- [x] Eliminación de emojis inconsistentes y creación del módulo `SvgIcons.jsx` con componentes React SVG reutilizables para acciones y etiquetas (`v1.11.3`).
- [x] Corrección de clases Tailwind no estándar reemplazando valores fuera de la paleta oficial por equivalentes estándar (50-950) en 11 archivos (`v1.11.2`).
- [x] Manejo defensivo con `try/catch` en operaciones de `localStorage` y validación de esquemas de datos al cargar mediante el módulo `storageUtils` (`v1.11.1`).
- [x] Reemplazo de IDs basados en `Date.now()` por `crypto.randomUUID()` en recetas, granos, beans importados e historial para eliminar riesgo de colisión (`v1.11.0`).
- [x] Unificación de la paleta de color de fondo en modo oscuro (Slate) para los modales de compartir e importar recetas y granos (`v1.10.2`).
- [x] Corrección de la expansión del título de receta en el modal de resumen activando el botón de alternancia chevron para nombres largos y aplicando ajuste multilínica (`v1.10.1`).
- [x] Ampliación de la ficha de granos de café agregando campos para región, finca, productor y año de cosecha junto con la fecha de tueste (v1.10.0).
- [x] Función para duplicar/copiar recetas como base para crear nuevas variaciones pre-cargando el formulario de receta (v1.9.2).
- [x] Mejora de contraste y legibilidad del distintivo del método de extracción en la vista del temporizador para el modo oscuro (v1.9.1).
- [x] Soporte para recetas de té (Matcha, Sencha, Gongfu, etc.), temporizador con flujo para pasos manuales untimed (`duration_s: 0`), iconografía adaptativa (🍵 vs ☕), etiquetas dinámicas de insumo/presentación y recetas predeterminadas de Té Verde y Matcha (v1.9.0).
- [x] Sección de contacto directo vía correo (`baristatimer@bitslab.cl`) en el modal "Acerca de" con función de copiado rápido al portapapeles y actualización del correo en la Política de Privacidad (v1.8.0).
- [x] Corrección en la gestión de favoritas: preservación del estado `is_favorite` al editar y guardar recetas existentes (v1.7.1).
- [x] Sistema de recetas favoritas con ordenamiento prioritario en el listado y botón de toggle en tarjetas y resumen de receta (v1.7.0).
- [x] Acceso directo y visible a la vista "Acerca de" desde el encabezado, manteniendo la estética del diseño.
- [x] Refactor del enlace "Acerca de" en el modal de Configuración a diseño de pill badge con icono informativo.
- [x] Agrupamiento dinámico de recetas por método en la lista principal.
- [x] Botón discreto de importación de JSON al lado de "Nueva Receta".
- [x] Modal de resumen de receta con lista de pasos detallados.
- [x] Alertas sonoras sintetizadas mediante Web Audio API en el temporizador.
- [x] Edición de Recetas Existentes (modificar parámetros y pasos de recetas guardadas en `localStorage`).
- [x] Gestión de granos de café (registro de granos con origen, variedad, tostaduría asociados a recetas).
- [x] Opciones para compartir recetas (Exportación a .json, enlace a portapapeles, código QR).
- [x] Mejoras UI: Reemplazar diálogos de alerta del navegador por modales nativos estilizados.
- [x] Ajustes UI menores: Reducción del timer SVG, tarjetas ámbar para verter agua y soluciones de superposición del menú de opciones (z-index).
- [x] Gestión de Navegación de Retroceso (History API) para vistas y diálogos internos, permitiendo salir de la aplicación directamente con el gesto nativo.
- [x] Mejoras de UI/UX y accesibilidad en el editor de recetas (autoguardado de pasos en progreso, totales dinámicos en tiempo real y aumento de tamaño de tipografía).
- [x] Optimización UX/UI de la vista de resumen de receta, auto-start en el temporizador y acordeón de grano de café asociado (v1.4.0).
- [x] Configuración, documentación y preparación de empaquetado TWA (Google Play Store) usando Bubblewrap (v1.4.2).
- [x] Opciones para compartir granos de café (Base64 URL, código QR, descarga JSON, copiado de enlace e importación automática desde la URL) (v1.5.0).
- [x] Opción para importar granos de café desde archivos JSON locales y coherencia visual en los botones de la pestaña Granos (v1.5.1).
- [x] Mejoras técnicas de UX/UI: Contraste mejorado en modo oscuro, estandarización de tamaños de fuente, reemplazo de emojis con SVG, mejora de estados deshabilitados y optimización de overflow en listas (v1.5.2).
- [x] Unificación de importación de JSON (recetas y granos) a un único botón en Configuración con detección automática de tipo de archivo (v1.6.0).
- [x] Rediseño estético y mejora de representatividad de los iconos SVG en el header y los selectores de pestañas (v1.6.1).
- [x] Ocultamiento dinámico del botón de donaciones Ko-fi en el contexto de Android TWA para cumplimento con las políticas de Google Play Store (v1.6.2).
- [x] Inclusión de la receta predeterminada de Moka italiana estándar a la lista de recetas predeterminadas de la app (v1.6.3).
- [x] Corrección de la orientación de los iconos de los botones avanzar/retroceder en la vista del temporizador y ocultamiento visual al llegar al primer/último paso (v1.6.4).
- [x] Actualización del nivel de compatibilidad objetivo de Android a API 36 (Android 16) en la configuración TWA y Gradle (v1.6.5).
- [x] Refactorización de las listas de constantes predeterminadas (DEFAULT_RECIPES, DEFAULT_BEANS, DEFAULT_TASTING_NOTES) a src/constants/defaultData.js e inclusión de la receta por defecto para Prensa Francesa (Técnica Hoffmann) (v1.6.6).
- [x] Refactorización modular de `App.jsx` extrayendo componentes modales (`AboutModal`, `SettingsModal`, `RecipeSummaryModal`, `RecipeFormModal`, `BeanFormModal`) a `src/components/modals/` y componentes de pestañas (`RecipesTab`, `BeansTab`, `HistoryTab`) a `src/components/tabs/`, reduciendo la complejidad del archivo principal sin alterar la suite de tests (v1.6.7).
- [x] Configuración de RSA JWS para filtrado de instalaciones TWA en Google Play (v1.3.0).
- [x] Pruebas de accesibilidad y revisión de accesibilidad en modales y vistas de resumen (v1.2.0).
- [x] Sistema de favoritos con UI mejorada para el modal de resumen y formularios (v1.1.0).
- [x] Mejora de navegación con API History y manejo de estados de vistas (v1.0.0).
- [x] Implementación inicial: localStorage, agrupamiento por métodos, resumen de receta, temporizador por etapas, historial, temas, import/export JSON y configuracion PWA.
- [x] **Mejoras de Interfaz**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - [x] En los formularios de edición de recetas y granos agregar un indicador de cambios sin guardar.
  - [x] En la edición de recetas mostrar un resumen en tiempo real (pasos totales, agua acumulada, tiempo total)
  - [x] Diferenciar tab de historial de los de recetas y granos

---

## 🛠️ Deuda Técnica

- [x] **Extraer lógica de `App.jsx` a custom hooks** (`v1.11.8`)
  - *Etiquetas:* [Prioridad: Alta] [Complejidad: Media]
  - *Descripción:* Mover la lógica de recipes, beans, history y navigation a hooks personalizados (`useRecipes`, `useBeans`, `useHistory`, `useNavigation`) para reducir la complejidad de `App.jsx`.

- [x] **Aumentar cobertura de `RecipeSummaryModal` y `coffeeUtils`**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Media]
  - *Descripción:* `RecipeSummaryModal` está en 100% statements / 98.75% branches. `coffeeUtils.jsx` está en 90.11% statements. Ambas pruebas unitarias garantizan robustez ante futuros cambios. (`v1.11.4`).

- [x] **Eliminar emojis inconsistentes y usar solo iconos SVG**
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* Se mezclan emojis (🗑️, ⚠️, ✅) con iconos SVG. Definir iconos SVG para acciones de confirmación/eliminación o usar emojis en todo para consistencia visual.

- [x] **Corregir clases Tailwind no estándar**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* Aparecen clases como `text-slate-655`, `dark:bg-emerald-650`, `dark:text-slate-450`, `dark:hover:bg-red-750`. Usar la paleta estándar de Tailwind (50-950) para evitar errores de compilación o suciedad en el bundle.

- [x] **Usar `useCallback` en handlers pasados a componentes hijos**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* Funciones como `handleSaveRecipe`, `handleEditRecipe`, `handleDeleteRecipe`, etc., se recrean en cada render. Memorizarlas con `useCallback` evitaría re-renderizados innecesarios en `RecipesTab`, `BeansTab`, modales y tab components. (`v1.11.5`).

- [x] **Gestión y reutilización de `AudioContext` en Web Audio API**
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* En `src/utils/coffeeUtils.jsx`, `playBeep` instancia un `new AudioContext()` y lo cierra en cada sonido. Reutilizar una única instancia de `AudioContext` previene consumo innecesario de memoria y bloqueos de audio en móviles/TWA. (`v1.11.7`).

- [x] **Memorización (`useMemo`) en filtrado y búsqueda de recetas y granos** (`v1.11.10`)
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* En `useRecipes.js` y `BeansTab.jsx`, el agrupamiento por método y el filtrado por texto de búsqueda se memorizan con `useMemo` para evitar re-calculos innecesarios en cada render.

- [x] **Refactorizar patrones repetidos de vibración en `TimerComponent`** (`v1.11.11`)
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* La lógica de selección de patrón de vibración se extrajo a las funciones auxiliares `getVibrationPattern(type, isCompletion)` y `triggerVibration` en `coffeeUtils.jsx`.

- [ ] **Centralizar configuración de tamaños y espaciados**
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Media]
  - *Descripción:* Los tamaños de fuente y espaciados están hardcodeados en cada componente. Considerar un archivo `src/utils/breakpoints.js` o variables CSS para facilitar ajustes de responsive.

- [x] **Corrección de identidad visual PWA / TWA (`theme_color`, manifest e idioma HTML)** (`v1.18.2`)
  - *Etiquetas:* [Prioridad: Alta] [Complejidad: Baja]
  - *Descripción:* Homogeneizar los valores de `theme_color` y `background_color` en `vite.config.js` y `twa-manifest.json` (actualmente en `#1e1b4b`, índigo oscuro genérico) para coincidir con la paleta real de la aplicación (ámbar y pizarra). Corregir el atributo `lang="en"` por `lang="es"` en `index.html` e insertar la etiqueta `<meta name="theme-color">` dinámica.

- [x] **Unificación y extracción de modales de confirmación (`ConfirmModal`)** (`v1.18.2`)
  - *Etiquetas:* [Prioridad: Media] [Complejidad: Baja]
  - *Descripción:* En `App.jsx`, los modales de confirmación para eliminar receta, eliminar grano, eliminar registro del historial y limpiar historial comparten casi 140 líneas de estructura idéntica. Extraer un componente genérico y reutilizable `ConfirmModal.jsx` para simplificar `App.jsx` y evitar duplicación.

- [x] **Limpieza integral de emojis residuales y clases Tailwind no estándar** (`v1.18.2`)
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* Sustituir los emojis restantes (`🫘`, `📖`, `📦`, `☕`, `🌐`, `📍`, `🏡`, etc.) por sus componentes SVG correspondientes de `SvgIcons.jsx` en `RecipesTab.jsx`, `HistoryTab.jsx` e `ImportBeanConfirmationModal.jsx`. Corregir las clases `text-amber-805` residuales en `RecipeFormModal.jsx` y `HistoryTab.jsx`.

- [x] **Aislamiento de la suite de pruebas en `vitest.config.js`** (`v1.18.2`)
  - *Etiquetas:* [Prioridad: Baja] [Complejidad: Baja]
  - *Descripción:* Configurar la exclusión explícita (`exclude`) en `vitest.config.js` para directorios de trabajo o worktrees (`.kilo/**`, `work/**`, `dist/**`), previniendo la detección redundante de pruebas y acelerando el tiempo de ejecución en entornos multi-árbol o CI.


---
## 🗑️ Descartado 

- [X] **Evaluación interactiva inmediata post-extracción (Quick Feedback Modal)**
  - *Etiquetas:* [Prioridad: Alta] [Complejidad: Media]
  - *Descripción:* Al finalizar el temporizador, en lugar de cerrar con un diálogo estático que guarda un registro en blanco (0 estrellas y sin notas), presentar un modal rápido de evaluación para capturar la puntuación en estrellas (1-5) y seleccionar descriptores de sabor en caliente. Servirá además como disparador directo del motor de recomendaciones y ajustes de receta (Coffee Compass).
  - *Motivo:* Inmediatamente al finalizar la preparación el usuario no ha probado el café resultante, tendría que dejar el modal en espera por un par de minutos antes de dar el feedback. Lo veo poco práctico.