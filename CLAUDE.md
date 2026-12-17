# RRHH NUMMEROS — guía para Claude

Jhonny (CONTAX / NUMMEROS, Santa Cruz, Bolivia) no es programador: Claude hace todo el código y
**sube cada cambio a GitHub** (commit + push a `main`) sin que él tenga que hacer nada.
Hablarle siempre en español y en términos simples.

## Para qué sirve
Sistema de Recursos Humanos y planillas de sueldos con reglas bolivianas. Reemplaza la hoja de Google
"Sistema Pagos Sueldos". Módulos: Empresas, Personal, Planilla del mes, Generar archivos (planilla PDF/Excel,
boletas, aportes, asiento contable, Excel del Banco Ganadero, Ministerio de Trabajo, Gestora, Caja, RC-IVA F-608,
Resumen para gerencia, Planilla para auditoría, Mensaje para el cliente), Aguinaldos, Certificados y boletas,
Historial y Configuración (tasas editables y copias de seguridad).

## Para qué empresa
Servicio contable de **CONTAX** con el sistema de **NUMMEROS**. Cliente actual: **MILTHAGOR S.R.L. (MTG Delivery)**,
cuyo logo está en `assets/empresas/` y se asigna solo. Admite varias empresas.

## Cómo está armado (archivos principales)
- `index.html` — carga Firebase (gstatic, compat 10.12.2) y los scripts en orden. Sin compilación: HTML + CSS + JS plano.
- `js/calculos.js` — motor de cálculo puro (se prueba con Node: `node -e "require('./js/calculos.js')"`).
- `js/datos.js` — almacenamiento, empresas, personal, planillas, respaldos.
- `js/vistas.js` — todas las pantallas. `js/app.js` — navegación (rutas `#/...`).
- `js/documentos.js` — documentos para imprimir/PDF. `js/exportar.js` — archivos Excel/TXT.
- `js/tramites.js` — trámites del personal (Finiquitos v41, Cartas y documentos v42, Vacaciones y más v43); usa los ayudantes `V._h` de `vistas.js`.
- `js/importar.js` (importar Excel), `js/visor.js` (botón «Ver»), `js/util.js`.
- `vendor/xlsx-js-style.min.js` — librería Excel. `css/estilos.css`. `manifest.webmanifest` (app instalable).
- `assets/` — logos NUMMEROS/CONTAX, fotos de campaña (`assets/fotos/`), fuentes e íconos.

## Dónde se guardan los datos (desde el 10/11/2026: en la nube)
- **Firebase**, proyecto `rrhh-nummeros` (cuenta info@contaxbolivia.com), Firestore en `southamerica-east1`.
- `js/nube.js`: ingreso con Google, escucha en vivo y guardado. Colecciones `empresas`, `empleados`, `planillas`
  (un documento por registro, id = id del registro) y `ajustes/general` (`{config}`). Cada documento guarda el JSON
  como texto en el campo `d` (más `en` y `por`). Solo se suben los documentos que cambiaron.
- **Acceso con los usuarios del Panel (versión 31, 14/12/2026):** pantalla de ingreso con correo y contraseña del Panel (crm-contax, app
  secundaria «panel» en `js/nube.js`). El puente del Panel (`rrhh_sesion`, puente 78 en `NUMMEROS_CRM/PASARELA.gs`) revisa
  `users/{uid}.sistemas.rrhh` (Panel → Usuarios → columna RRHH: Automático = solo rol Admin, Administrador, Solo lectura, Sin acceso) y crea la
  cuenta espejo en rrhh-nummeros con claims `nm` y `rol` (`admin` | `lectura`). Reglas: `rol == 'admin'` escribe, `lectura` solo lee
  (solo si entró con contraseña). En solo lectura `N.guardar` no sube nada (avisa y vuelve a los datos de la nube), `body.solo-lectura` oculta
  botones de edición y sale un aviso arriba. Documentos y correos (`js/puente.js`) usan el mismo puente (`rrhh_subir`, `rrhh_borrar`, `rrhh_correo`,
  solo admin). Correo/contraseña activado en Auth de rrhh-nummeros. Copia de las reglas anteriores en `Proyectos/respaldos-rrhh/`.
- Acceso anterior con Google (sigue mientras dure la transición; las reglas solo lo aceptan si entró con Google): entra `info@contaxbolivia.com` (dueño, fijo en las reglas y en `N.DUENO`) y los correos de la
  colección `autorizados/{correo}` (`admin: true` puede agregar o quitar personas desde Configuración).
- Ingreso con Google activado con `firebase.json` (`auth.providers`); dominio `jmenachocntx.github.io` autorizado en Auth.
  Publicar reglas: `firebase deploy --only firestore --project rrhh-nummeros` (guardar copia de las reglas antes).
- En el navegador solo quedan preferencias (`nummeros-rrhh-pref`: tema, menú, empresa activa). Los datos antiguos
  (`nummeros-rrhh-v1`) no se borran: al entrar se ofrece subirlos y en Configuración hay un botón para subirlos otra vez.
- Copia de seguridad mensual (Configuración → Descargar copia) sigue recomendada. Restaurar reemplaza la nube para todos.
- Logos de empresa: máximo 300 KB (cada documento de Firestore admite hasta 1 MB).
- Nombres, C.I., cuentas, datos del representante legal y de terceros autorizados viven en Firestore, nunca en el código.

## Cómo se publica
- GitHub Pages desde `main` del repo `JMenachoCNTX/RRHH-NUMMEROS` (público), con `.nojekyll`.
- En línea: https://jmenachocntx.github.io/RRHH-NUMMEROS/ (sin dominio propio, no hay `CNAME`).
- Commits: frases en español que describen el cambio.
- **Aviso de versión nueva** (`js/version.js` + `version.json`): cada 5 min (y al volver a la pestaña) el sistema lee
  `version.json`; si difiere de `VERSION` muestra un aviso con las novedades y «Actualizar ahora».
  **En CADA publicación** subir el número de versión de 1 en 1 (va en la 48, desde el 17/12/2026) y poner el MISMO número en:
  `VERSION` de `js/version.js`, `version` de `version.json` y todos los `?v=` de `index.html`; y escribir en `novedades`
  1 a 3 frases simples de lo nuevo. Se ve como «Versión 5» en el menú, la pantalla de ingreso y Configuración
  (botón «Buscar actualizaciones»).

## Reglas de cálculo (verificadas con la planilla de septiembre 2026)
- Salario ganado = básico ÷ 30 × días. Hora extra = básico ÷ 30 ÷ 8 × 1,5, **sin redondear** el valor hora (solo el monto final).
- Horas extra con minutos: «15:20» = 15 h 20 min (`Calc.horas` / `Calc.textoHoras`); el monto usa los minutos exactos.
- Horas extra nocturnas (hechas entre 20:00 y 06:00; el personal trabaja de día): campo `horasNocturnas`.
  Valor = hora extra + (básico ÷ 30 ÷ 8 × `recargoNocturno` %, 25 % por defecto, editable). Con 50 %: hora normal × 1,75.
  Van aparte de «Horas extra» (no se suman dos veces). Columnas en PDF/Excel solo si alguien tiene.
- **Hora extra por grupo** (`recargoHEGrupos` en la configuración, desde la versión 15): Yango usa el general 50 % (×1,5, acordado
  con Yango); **Junkers 100 % (×2, como la ley)**. Se edita en Configuración → Ingresos. `Calc.calcularFila(emp, mov, periodo, cfg, grupo)`
  toma el grupo de la fila; sin grupo o grupo sin % propio = general. Las planillas cerradas usan su `configUsada` (las anteriores, 50 % para todos).
- AFP 12,71 %; ANS por tramos sobre el excedente (13.000 → 1,15 %, 25.000 → 5 %, 35.000 → 10 %).
- RC-IVA: (ganado − AFP − ANS − 2 SMN) × 13 % − 13 % de 2 SMN − 13 % facturas F-110.
- **Saldo a favor de RC-IVA** (desde la versión 18): en borrador, `D.calcularPlanilla` toma solo el `saldoFavor` de la misma persona
  en la planilla del mes anterior (`saldoAuto`). Se puede escribir a mano en el detalle (clic en el nombre): `fila.saldoRcIvaAnterior`
  (vacío = automático). Al cerrar se guarda en la fila (`saldoRcIvaAuto: true`) y al reabrir se borra. Las planillas cerradas
  antes de la versión 18 no tienen saldo guardado (cuentan 0): el primer mes después hay que escribirlo a mano.
  Sin impuesto (no pasa el mínimo), el saldo anterior y las facturas pasan al mes siguiente; el 13 % de los SMN no. Sin actualización UFV.
- Patronal: Caja 10 %, Gestora 7,21 %, previsiones 8,33 % + 8,33 %. Bono de antigüedad sobre 3 SMN (confirmado 24/10/2026).
- `versionConfig` 3 fuerza horas extra al 50 % sin redondear una vez en cada navegador.
- **Grupos** (ej. Yango, Junkers): campo `grupo` del trabajador (formulario o botón «Grupos» de la planilla). Solo separa
  subtotales: planilla del mes (filas «Subtotal …»), Resumen para gerencia (página 2) y hoja «Por grupo» del Excel de la planilla.
  No cambia montos; se paga en una sola planilla. Al cerrar se guarda `fila.grupo`; las cerradas sin él usan el grupo actual.
  `D.porGrupo(calc)` y `D.grupos(empresaId)` en `js/datos.js`.
- Planilla sin bono de producción ni dominicales; descuentos separados en Anticipos y Otros descuentos.
- Planillas importadas de Google Sheets (hojas BDSueldos / BDSueldos2025): cerradas, con `importadaDe` y en cada fila
  `montosFijos` (ganado, AFP, ANS, RC-IVA, descuentos, líquido, Caja, Gestora…) que `calcularFila` respeta al centavo,
  para que las boletas antiguas muestren exactamente lo pagado. Ids `bdsAAAAMM`.

## Ministerio de Trabajo (OVT)
- «Generar archivos → Ministerio de Trabajo»: botón principal **Descargar CSV (OVT)** (`X.ministerioCsv`) y Excel aparte.
  El CSV sigue el instructivo de la OVT: separado por comas, UTF-8, encabezados en la fila 1, fechas dd/mm/aaaa,
  decimales con punto y sin miles, sin totales. Las comas, comillas y saltos dentro de un dato se cambian por espacio.
  Las mismas 46 columnas salen de `filasMinisterio` para el Excel y el CSV. Subir el CSV tal cual (abrirlo y guardarlo en Excel lo puede dañar).

## Bancos
- Sueldos solo por **Banco Ganadero** (Excel; cuenta y C.I. sin guiones, espacios ni puntos).
- El BMSC se quitó a pedido de Jhonny: no volver a agregarlo como banco de pago (sigue en la lista de bancos de los trabajadores, ACH).
- Pago a tercero autorizado: solo cambia los datos del Excel del Banco Ganadero; el resto usa los datos del trabajador.
- **Pagado en efectivo** (versión 25): `fila.pagoEfectivo` (casilla en el detalle de la fila, solo en borrador). Va en planilla, boletas,
  Ministerio, Gestora y Caja, pero `X.bancoGanadero` lo deja fuera y avisa. Caso real: un trabajador de septiembre 2026 (7 días, agregado
  el 11/12/2026 a la planilla cerrada importada, con `montosFijos`; respaldo previo en `Proyectos/respaldos-rrhh/`, fuera del repo).

## Marca y documentos
- Menú con marca NUMMEROS y CONTAX abajo como servicio; el logo del cliente solo en documentos.
- Menú lateral oscuro (#0B2B26, con logos en versión clara) y títulos de tablas en banda oscura (`--cab-fondo`), también en modo claro.
- Colores NUMMEROS: #051F20 #0B2B26 #163832 #235347 (principal) #8EB69B #DAF1DE; títulos Akshar, texto Questrial/Century Gothic.
- Documentos (`.doc-n` / `.dn-*`) con formato de estados financieros CONTAX · NUMMEROS: carta, encabezado NUMMEROS + CONTAX,
  barra con logo del cliente y «RAZÓN | NIT | periodo», firmas y pie «Elaborado por CONTAX · NUMMEROS».
- La representante legal firma TODOS los documentos; «Elaborado por» firma asiento y resumen para gerencia.
- Certificado de trabajo (`.cert-m`): marco NUMMEROS · CONTAX, texto del modelo MTG en Times, marca de agua del logo al 7 %.
- Boletas en duplicado (ejemplar trabajador / empresa); planilla con columna de firma (20 personas por hoja horizontal).
- Nombres de descarga definidos en `X.NOMBRES` (ej. «Resumen para Gerencia - Octubre 2026 Milthagor SRL»).
- Textos en español de Bolivia: montos `4.815,03`, fechas `dd/mm/aaaa`.

## Cuidados importantes
- Repo **público**: nunca subir datos reales de personas (nombres, C.I., cuentas, sueldos), ni planillas del cliente.
  La plantilla de personal usa solo datos ficticios.
- Si se cambian las reglas o la estructura de documentos, avisar antes: el sistema está en uso por varias personas.
- Pendientes que Jhonny dejó para «luego»: boletas/certificados por correo, portal del trabajador, firma digital
  (Ley 164, ADSIB/Digicert), y subir documentos de empresa (NIT, Matrícula, ROE) y del personal (CI, contrato).
- «Datos del cliente» (`js/importar.js` + `revisarDatosCliente`): carga horas extra y compara la columna «Total Ganado (Bs)»
  del cliente con el sueldo básico (✗ Cambió + casilla «Actualizar sueldo»). Las filas que no están en la planilla se buscan
  en todo el Personal (casilla «Agregar a la planilla»); si no existen, botón «Registrar trabajador» (formulario prellenado).
- Sin botón «Ordenar»: en Planilla del mes y Personal se ordena y filtra desde los títulos (`menuColumna` en `vistas.js`, filtro al instante con pestañas Grupo/Persona/Cargo y montos «Mayor a 0 / Igual a 0 / Entre»,
  estilo Excel). Ordenar la planilla cambia `p.filas` (orden de banco/boletas); filtrar solo oculta filas en pantalla.
- Antes de **Generar archivos** (botón de la planilla) y de **Cerrar planilla** se muestra `htmlRevision(p)`: totales, quién paga
  RC-IVA (con sus facturas F-110) y el recordatorio de crédito fiscal / saldo a favor. Se pidió porque en noviembre 2026 se retuvo
  RC-IVA a quien tenía saldo a favor. Botones «Volver a revisar» / «Sí, …».
- **Ordenar y filtrar en todas las tablas** (versión 21): `tablaFiltrable` en `vistas.js` (vigila la página con un MutationObserver)
  pone el mismo menú (`menuColumna`) en los títulos de cualquier `table.tabla` con una sola fila de títulos, también en ventanas.
  Solo reordena/oculta filas en pantalla (no cambia datos ni archivos); los totales del pie son de todas las filas y arriba sale
  «Filtro activo… Quitar filtros». Personal y Planilla del mes conservan su menú propio. Para excluir una tabla: `data-sin-filtro`.
  Fechas (dd/mm/aaaa): la lista de valores de `menuColumna` se ordena por calendario (todas las tablas, también Personal) y las
  tablas generales tienen la pestaña «Entre fechas» (sección `tipo: 'fechas'`, clave `'f' + columna`) — versión 23.
- **Numeración y totales en todas las tablas** (versión 24): el N° es un contador CSS en la primera celda (`.tabla tbody`, solo filas
  visibles; excluir con `data-sin-numero`). `totalesTabla` agrega un pie «TOTAL · n» con la suma de columnas de montos (valores tipo 4.815,03)
  a las tablas `.tabla` sin pie propio, sobre las filas visibles; excluir con `data-sin-total`. Las tablas con pie propio no se tocan.
- **Las descargas siguen el filtro y el orden de la pantalla** (versión 26): `V.generar` aplica `filtrosPl[p.id]` (filtro de la Planilla del mes)
  a `calc` para TODOS los archivos y muestra un aviso con «Quitar filtro y usar todas» (el orden ya es `p.filas`). Aguinaldos: `enPantalla()`
  toma las filas visibles de `#tAg` en el orden de la tabla (archivos y pie; la tabla general avisa con el evento `tabla-filtrada`;
  `data-filtro-total` cambia el texto del aviso). Personal: el Excel usa la lista filtrada y ordenada (`listaPers`).
- **Solo un grupo en Generar archivos** (versión 28): selector «Todos los grupos / Solo Yango / Solo Junkers…» (`grupoGen`, se recuerda
  al cambiar de mes). Filtra `calc` para TODOS los archivos (y el mes anterior del resumen de gerencia). Mientras se genera, `X.grupoActivo`
  pone « - Yango» en los nombres de archivo y «| Grupo Yango» en la barra de los documentos (`encabezado`); `conGrupo` lo deja vacío al terminar.
  Las planillas cerradas antes de noviembre 2026 usan el grupo actual de cada persona.
- **Ficha del trabajador en subpestañas** (versión 30, `pestanasEmpleado` en `vistas.js`): Datos personales · Trabajo · Pago y banco · Seguridad social · Notas.
  El bloque del tercero (`#terceroCampos`) se abre con el botón «+ Pagar a un tercero autorizado» (`#btnTercero`, campo oculto `terceroActivo`).
  Cerrado, el tercero muestra SOLO el botón (`fieldset.tercero.cerrado`, sin borde ni título). Seguridad social: 4 recuadros (fieldsets) propios:
  SIN (RC-IVA) · Gestora · Caja de Salud · Ministerio de Trabajo (versión 34). Inicio: solo la imagen grande.
- **Ingreso (versión 35)**: foto `los-cuatro-oscuro.jpg` a pantalla completa (`.acceso`) ; arriba al centro logo NUMMEROS blanco + «Sistema RRHH» (`.acceso-marca`); abajo al centro
  solo las casillas y «Entrar», difuminadas (`.acceso-flota`, backdrop-filter), sin recuadro. Contraseña con ícono de ojo, sin fondo ni texto (`#verClave`).
  Animaciones (versión 37, tomadas del artefacto «Neón NUMMEROS» en verde): logo con arranque de tubo + respiración (`nmArranque`, `nmRespira`), casillas suben al aparecer (`nmSube`). Jhonny pidió así: no volver a meterlo en una tarjeta.
  Botones (versión 38) con el estilo del artefacto «Web NUMMEROS»: borde 1,5 px, principal verde lleno, secundario con borde; se elevan al pasar.
  Movimiento: `.contenido.entra` (lo pone `navegar` en `app.js` solo al cambiar de pantalla), ventanas, subpestañas, menú.
  Modo oscuro = interruptor `#btnTema.interruptor`
  (`role=switch`, `aria-checked` lo pone `aplicarTema` en `app.js`). Regla global `[hidden] { display: none !important; }`. Al guardar, si falta un dato obligatorio se abre su pestaña.
- **Documentos y envíos** (versión 30, `js/puente.js` + `js/envios.js`): documentos de cada trabajador en el Drive de info@contaxbolivia.com
  (`empleado.documentos`), boletas/certificados en PDF real (html2canvas + jsPDF en `vendor/`, se cargan al usarlos) por correo o «Compartir».
  Desde la versión 31 usa el puente del Panel (no hay Apps Script propio); solo para administradores que entraron con el Panel.
- Se descartó leer capturas con OCR para horas extra (los números salían mal): usar pegar filas o subir Excel.

## Aguinaldos (desde la versión 19)
- Pantalla «Aguinaldos» (`V.aguinaldos`): solo personal **ACTIVO** al 31/12 (los retirados lo cobran en el finiquito).
  Promedio del total ganado sep–oct–nov (de las planillas; editable a mano, se recuerda mientras la página esté abierta)
  × tiempo del año: promedio ÷ 12 × meses + promedio ÷ 360 × días; menos de 90 días = «No corresponde». Sin descuentos.
- Botones: «Banco Ganadero» (`X.bancoAguinaldos`, reutiliza `X.bancoGanadero` con el aguinaldo como importe, fecha y glosa
  de la pantalla), «Excel del cálculo» (`X.aguinaldos`, con fórmulas y hoja «Por grupo»), «Planilla con firmas» (`Doc.aguinaldos`)
  e «Informe PDF» (`Doc.informeAguinaldos`: totales, por grupo, por banco, cómo se calcula, plazos y detalle).
- Plazos (instructivo del Ministerio, nov. 2026): pagar hasta el 20/12 (si no, doble) y planilla en la OVT hasta el 30/12.
- **Provisión 8,33 % vs. aguinaldo** (versión 20, tarjeta en la pantalla Aguinaldos, con filtro de grupo): `D.provisionAguinaldos(empresaId, anio)`
  junta a todas las personas de la gestión (de las planillas + personal activo sin planilla), la provisión `provAguinaldo` de cada mes
  y el aguinaldo que corresponde. Retirados: promedio de los 3 meses anteriores al retiro (si se retiró el último día del mes, ese mes cuenta)
  y tiempo del año hasta el retiro; se paga con 3 meses o más de servicio continuo aunque vengan del año anterior. Se asume ya pagado en el finiquito
  (el cliente lo envió aparte), por eso su provisión queda como sobrante. `Doc.resumenProvision`, `Doc.provisionAguinaldos`, `X.provisionAguinaldos`.
  Diciembre sin planilla: provisión estimada con el ganado de noviembre de los activos.
- Versión 22: la tabla de Aguinaldos tiene subtotal por grupo en el pie (`pieAg`). En la tarjeta de provisión, el selector de grupo
  (`provGrupo`, incluye «Sin grupo») muestra en pantalla activos / retirados / total y, con «Todos», una fila por grupo.
  Las planillas cerradas antes de noviembre 2026 no guardaron grupo: los retirados quedan en «Sin grupo» hasta que se les escriba el grupo en Personal.
- **Pestaña «Sueldos y provisión»** (versión 29, `aguiDetalle` en `vistas.js`, `agPest`): todas las personas del año (de `D.provisionAguinaldos`),
  12 columnas de total ganado + 12 de provisión, totales, aguinaldo y diferencia. Diciembre sin planilla: activos = promedio sep–nov (`x.a.promedio`)
  y su provisión × 8,33 %, en cursiva; retirados vacío. Filtro de grupo (`detGrupo`, por defecto Yango) y selector para asignar grupo a quien no tiene
  (guarda en Personal). Pie y Excel (`X.sueldosProvision`, con fórmulas SUMA) siguen el filtro y orden de la tabla. No cambia ningún cálculo.
- **Versión 38**: en «Sueldos y provisión» cada mes tiene 2 columnas (título del mes arriba, «Total ganado | Prov.» abajo) y los retirados van
  en rojo (`tr.fila-retirada`); el Excel `X.sueldosProvision` sigue el mismo orden (meses combinados, SUMA salteada). Versión 39: sin planilla de diciembre, su título dice «Prom. (Sep, Oct, Nov)» (pantalla y Excel). `hojasCab` en `vistas.js` deja
  ordenar/filtrar tablas con 2 filas de títulos (arriba solo rowspan o colspan).
- **Aguinaldos cerrados** (versión 40): botón «Cerrar aguinaldo» (`cerrarAguinaldo` en `vistas.js`) guarda una foto de TODAS las personas del cálculo
  (copia del trabajador sin `documentos`/`notas`, meses usados, resultado `a`, fecha de pago y glosa) en la colección **`aguinaldos`** de Firestore
  (`D.aguinaldosCerrados/aguinaldoCerrado/guardarAguinaldo/eliminarAguinaldo`; regla propia en `firestore.rules`). Selector «Cálculo»: Abierto o
  cada cerrado (por defecto el último cerrado; `agVer`). Cerrado = sin casillas, archivos con los datos guardados (también banco/cuenta). «Reabrir» borra
  el cierre y pasa los montos a mano a `aguiMano`. Se pueden tener varios cerrados por año (otro cálculo sin tocar el primero).
  Selector de grupo (`agGrupoCalc`): filtra tabla, pie y TODOS los archivos, con `X.grupoActivo` (nombre « - Yango» y barra «| Grupo Yango»).
  Si la colección no se puede leer (reglas viejas), `nube.js` sigue sin ella.
- `.contenido` sin ancho máximo (usa toda la pantalla) desde la versión 22. Verificado con el finiquito real (3.780 × 8/12 = 2.520).

## Finiquitos (versión 41)
- Pantalla «Finiquitos» (`V.finiquitos` en `js/tramites.js`, ruta `#/finiquitos/{idTrabajador}`). Formato tomado del Excel de CONTAX
  (formulario del Ministerio de Trabajo: I datos, II promedio 3 últimos meses, III promedio, C desahucio, D indemnización, aguinaldo,
  vacación, prima, otros, IV total, E deducciones, V líquido). Verificado con el ejemplo real (4 meses 28 días, Bs 2.233,34 sin aguinaldo).
- Cálculo puro `Calc.finiquito` + `Calc.tiempoServicio` (meses de 30 días, cuenta ingreso y retiro) en `calculos.js`. Casillas vacías = automático
  (se ve «Auto: …» en gris). Promedio = total de los 3 meses ÷ meses con datos. Desahucio = 3 promedios solo en FORZOSO. Indemnización desde 90 días
  (no en ART16). Aguinaldo del 1/1 (o ingreso) al retiro, salvo «ya pagado». Vacación = días por año (15/20/30) ÷ 360 × (meses·30 + días) + pendientes.
  Días del último mes sin planilla = sueldo básico ÷ 30 × días, con aporte Gestora (afpLaboral) como deducción automática.
- Se guarda en el trabajador: `empleado.finiquito = { datos, guardadoEn, guardadoPor, liquido }` (sin colección nueva ni cambio de reglas).
  Al guardar ofrece marcarlo RETIRADO con esa fecha (motivo → `motivoRetiro`). PDF `Doc.finiquito` (hoja 2 opcional `Doc.finiquitoCalculo`),
  Excel `X.finiquito` con fórmulas. Plazo: 15 días calendario; después actualizado + 30 % de multa (D.S. 28699 art. 9).

## Cartas y documentos (versión 42)
- Pantalla «Cartas y documentos» (`V.cartas` en `js/tramites.js`, ruta `#/cartas/{idTrabajador}/{idRegistro}`). Jhonny no tenía formatos: textos
  redactados por Claude con base en la LGT (Art. 16 incisos a–f + D.S. 224 art. 9; finiquito en 15 días, D.S. 28699). 9 tipos en `TIPOS`
  (renuncia, aceptacion, despido, memo, tercero, vacacion, anticipo, incremento, noadeudo): cada uno con `ini`, `campos` y `armar` → `Doc.carta`
  (hoja membretada estilo certificado, Times; memorándum con cuadro CITE/DE/A/FECHA/REF).
- El texto se genera solo y se puede corregir en la casilla (`d.textoManual`; `**negrita**`, línea en blanco = párrafo; botón «Volver al texto automático»).
- Al imprimir se guarda en `empleado.cartas = [{ id, tipo, fecha, numero, datos, resumen, guardadoEn, guardadoPor }]` (sin colección nueva).
  Memorándum: número correlativo por empresa y año (`numeroMemo`, CITE «RRHH/MEM N° 001/2026»). Tabla «Documentos emitidos» con «Abrir».

## Vacaciones y más (versión 43)
- Pantalla «Vacaciones y más» (`V.control` en `js/tramites.js`, ruta `#/control/{vac|ant|prima|retro}`), 4 pestañas:
  - **Vacaciones**: ganados por años cumplidos (años 1–5 = 15, 6–10 = 20, 11+ = 30 días hábiles), tomados = cartas «vacacion» guardadas
    (días hábiles lun–vie), «Ya gozados antes» = `empleado.vacAjuste` (días tomados antes del sistema). Proporcional del año en curso aparte. PDF/Excel.
  - **Anticipos en cuotas**: lista las cartas «anticipo»; `datos.pagadas` (cuotas descontadas) se edita aquí; saldo y aviso de cuotas del próximo mes.
    No toca la planilla: la cuota se escribe a mano en «Anticipos» de la Planilla del mes.
  - **Prima anual**: personas con 90 días o más en la gestión, base = promedio sep–nov (o básico) × tiempo; tope 25 % de la utilidad neta
    (si se pasa, prorrateo). PDF con firmas (`Doc.tablaSimple`) y Excel. Estado en memoria (`V.control._prima`).
  - **Retroactivo**: % × (salario ganado + horas extra opcional) de cada planilla del rango; descuenta solo Gestora laboral. PDF/Excel.
    Botón «Subir el sueldo básico en Personal» (confirma con tabla antes/después; no toca planillas cerradas).
- `Doc.tablaSimple(empresa, tituloCorto, titulo, sub, cab, filas, total, opc)`: tabla genérica con firma de la representante.

## Versión 44: finiquito formato Ministerio y contrato de trabajo
- **Finiquito formato Ministerio** (`Doc.finiquitoMinisterio` en `documentos.js`, clase `.hoja.fm`): copia del formulario oficial del Excel de CONTAX
  (Times New Roman, casillas con borde, «FINIQUITO» al centro, escudo del Estado a la izquierda y logo del Ministerio de Trabajo a la derecha,
  en `assets/ministerio/`, sacados del Excel). Firmas: Interesado · Gerente General · Vo. Bo. Ministro de Trabajo · Sello. Entra en 1 hoja.
  En la pantalla: selector «Formato NUMMEROS / Formato Ministerio» para la vista previa (`fmtFin`), botones «PDF NUMMEROS» y «PDF formato Ministerio».
  Jhonny pidió conservar los dos. El PDF que mandó de ejemplo no estaba en la Mac: si lo envía, comparar y ajustar.
- **La lista de Finiquitos solo muestra personal ACTIVO** (el finiquito se calcula y paga antes de marcarlo retirado); un retirado solo aparece si se abre desde «Finiquitos guardados».
- **Contrato de trabajo** (tipo `contrato` en `TIPOS` de `tramites.js`, primero de la lista; menú renombrado «Contratos y cartas»): modelo general redactado por Claude
  (indefinido con período de prueba de 3 meses, o plazo fijo con fecha de conclusión; partes, objeto/funciones, plazo, remuneración en letras y cuenta,
  jornada 8 h / 48 h, obligaciones, confidencialidad, conclusión Art. 16, normas, conformidad). **Pendiente: reemplazar por el formato real de MTG**
  cuando Jhonny lo envíe (solo cambiar `armar` del tipo `contrato`; no subir el contrato real al repo). Varias hojas: `.contrato-m` (display block) corre
  de hoja en hoja al imprimir (probado con Chrome).

## Íconos en relieve (versión 45) — QUITADOS en la versión 47 (a Jhonny no le gustaron: no volver a usarlos)
- `js/relieve.js` (`Relieve.dibujar`, `Relieve.vacio`, `Relieve.nombres`): copia del dibujo del artefacto «Web NUMMEROS» (placa circular en relieve,
  sombra larga en diagonal, filo de luz), en SVG, con colores de modo claro/oscuro. Trazos en cuadrícula 100×100 en `G` (un ícono por ruta: inicio, planilla,
  generar, historial, personal, certificados, aguinaldos, finiquitos, cartas, control, empresas, configuracion + reporte, aprobado, seguridad, buscar).
- Dónde: junto al título de la barra superior en TODAS las pantallas (`#iconoVista`, se oculta en celular), arriba del título de cada portada
  (`.relieve-portada`, lo pone `decorar()` en `app.js`, también cuando la pantalla se repinta sola: MutationObserver sobre `#vista`) y en estados vacíos
  (`Relieve.vacio(icono, texto)`). `aplicarTema` los redibuja al cambiar de modo.

## Versión 46: menú de íconos, F-110 adjunto
- **Menú**: compacto por defecto (`menu-mini` salvo preferencia `menuFijo`, que cambia el botón ☰); cada opción es un ícono en relieve
  (`.relieve-menu`, `data-modo="dark"` fijo y `data-recorte` = viewBox acercado a la placa); el texto sale al pasar el cursor (`title` + menú que se abre).
  Botones de la barra (☰, nube, salir) como píldoras del interruptor de tema, solo ícono (nombre/estado en `title`).
- **F-110 en la Planilla del mes** (`js/f110.js`, `F110.abrir(p, i)`): clip junto a la casilla «Facturas F-110». Lee PDF con texto (pdf.js 3.11 de Mozilla en
  `vendor/pdf.min.js` + worker; busca la línea con «importe/total/factura» y descarta «13 %/crédito»), Excel/CSV (suma la columna «Importe»); foto = a mano.
  El importe siempre se confirma. Guarda `fila.f110 = [{nombre, importe, url, fecha, por}]` y `fila.facturasF110` = suma (el cálculo de RC-IVA no cambia).
  Con sesión del Panel sube el archivo al Drive como documento del trabajador (tipo «Formulario F-110»). No probado con un F-110 real del SIAT: ajustar `F110.buscarImporte` si falla.
- **Contratos y cartas**: la lista solo muestra personal ACTIVO (un retirado solo si se abre un documento suyo guardado). Certificados siguen con todos (se piden al retirarse).
- Pendiente: bot de Telegram para mandar los archivos generados (como los otros bots de Jhonny).

## Versión 47: botones solo ícono, sin relieve
- **Nada en relieve** (Jhonny: «se ven feos»). Menú con los íconos planos de `V.ic`; `Relieve.vacio` ahora da un ícono plano (`.vacio-plano`) y `Relieve.dibujar` no hace nada.
- **Todos los botones `.btn` solo con ícono** (`js/botones.js`, MutationObserver sobre toda la página): ícono según el texto (`REGLAS`: imprimir → impresora,
  ver → ojo, PDF, Excel, banco, guardar, borrar…); el texto queda en `.btn-txt` oculto + `aria-label`, y una etiqueta propia (`.punta-tip`, `data-tip`) lo muestra
  al pasar el cursor o con el teclado. Excepciones: `data-con-texto` y la barra de arriba. Las pestañas/subpestañas (`.pestanas button`) y chips conservan el nombre.
  Si un botón sale con un ícono que no corresponde, agregar una regla en `REGLAS` o ponerle un `ic()` propio.
- Menú: efecto al pasar el cursor (barra de luz a la izquierda, fondo y el ícono se desliza). Cambio de tema con View Transitions (círculo que se abre desde el
  interruptor); sin soporte, fundido de colores (`html.tema-cambiando`).
- Letra del cuerpo: **Questrial** (la del artefacto «Web NUMMEROS»); títulos y botones Akshar. Antes el cuerpo usaba Century Gothic (que es de CONTAX).
- Inicio: solo la presentación (sin botones de acceso rápido).

## Versión 48
- **Menú siempre cerrado en computadora** (`aplicarMenuMini` pone siempre `menu-mini`; el botón ☰ se oculta en pantallas > 900 px, en celular sigue abriendo el menú).
  Solo la N arriba (`logo-mini-oscuro`), sin logo completo ni CONTAX. Al pasar el cursor por un ícono, `botones.js` muestra su nombre al costado
  (`.punta-tip.lado`, se desliza). La versión se ve abajo en color claro.
- Ícono de Excel (`excel` en `IC` de `vistas.js` y en `P` de `botones.js`): tapa con X + hoja con renglones (modelo que mandó Jhonny).
