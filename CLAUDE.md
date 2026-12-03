# Casa de Fe App — Instrucciones del proyecto

Hola. Vamos a construir "Casa de Fe App", una app web instalable (PWA) para el equipo de multimedia de mi iglesia. Primero guarda TODO este mensaje como CLAUDE.md en la raíz del repositorio, léelo completo y muéstrame un plan de la etapa 1 en pasos pequeños. No programes hasta que yo apruebe el plan.

# 1. CÓMO TRABAJAMOS
- Soy Angel, diseñador. NO soy programador, estoy aprendiendo. Explícame cada paso en español sencillo, sin jerga.
- Trabaja por partes pequeñas. Al terminar cada parte, dime cómo probarla y espera mi visto bueno.
- Pregúntame antes de crear cuentas, instalar servicios externos o cualquier cosa que cueste dinero.
- Commits pequeños con mensajes en español. Nunca subas claves al repositorio: van en .env.local y deja un .env.example.
- Si algo falla, explícame el error con palabras simples y arréglalo.

# 2. QUÉ ES LA APP
- Una PWA para organizar el equipo de multimedia de la Iglesia Casa de Fe (unas 15 personas: fotografía, video, pantalla, diseño, protocolo, edición, redes).
- Se abre desde Safari o Chrome y se instala con "Añadir a pantalla de inicio". Pantalla completa, ícono propio, diseño para teléfono.
- Solo en español. La red principal es Instagram. La app ORGANIZA y APRUEBA el contenido; publicar se sigue haciendo a mano.
- Más adelante quizá la ofrezcamos a otras iglesias: todas las tablas llevan iglesia_id desde el principio. Por ahora solo existe "Casa de Fe".

# 3. TECNOLOGÍA (ajústala si tienes una buena razón y explícamela)
- Next.js (App Router) + TypeScript + Tailwind CSS.
- Supabase: base de datos Postgres y almacenamiento de imágenes (bucket privado con enlaces firmados).
- Vercel para publicar, con plan gratuito al inicio. Presupuesto: 0 a 10 USD al mes, más el dominio casadefemedia.com (aún no comprado).
- PWA: manifest.json, íconos (incluido apple-touch-icon), display standalone y un service worker sencillo.
- Avisos: notificaciones Web Push (VAPID). En iPhone solo funcionan si la app está instalada en la pantalla de inicio (iOS 16.4+); muestra una ayuda para instalarla. NO usar la API pagada de WhatsApp: solo un botón "Compartir por WhatsApp" con un enlace https://wa.me/?text=...
- Fotos y videos pesados NO se suben a la app: se guardan en Google Drive o Dropbox y se pega el enlace. En la app solo se suben imágenes de diseños (post, historia, carrusel), comprimidas en el teléfono antes de subir (máx. ~1,5 MB).

# 4. USUARIOS, ENTRADA Y PERMISOS
- Cada persona entra eligiendo SU NOMBRE de una lista y escribiendo un PIN de 4 números. Sin correo.
- El PIN se guarda cifrado (bcrypt). Tras 5 intentos fallidos, ese usuario queda bloqueado 15 minutos.
- La sesión dura 30 días (cookie segura httpOnly).
- Roles:
  - miembro: ve sus tareas y las de "todo el equipo", las completa o entrega, sube diseños y ve las observaciones del líder.
  - lider (líder, pastores o administradores): todo lo anterior, y además asigna tareas, aprueba diseños o pide cambios, ve el avance del equipo, crea cultos, agrega o desactiva personas y cambia PIN.
- Los permisos se revisan en el SERVIDOR, no solo ocultando botones.
- Después de entrar, cada persona ve la vista de miembro o la de líder según su rol.

# 5. CÓMO FUNCIONAN LAS TAREAS (lo más importante)
Todo gira alrededor del CULTO (fecha + título). Las tareas de cada culto se dividen en dos momentos:
- "Antes y durante el culto": el servicio en vivo.
- "Después del culto": el trabajo de redes.

Una tarea se asigna a una persona, a varias o a "Todo el equipo". Las de todo el equipo le aparecen a todos; si cualquiera la marca hecha, queda hecha y se registra quién fue.

Tipos de tarea y cómo se terminan:
- Ayudar a protocolo (antes y durante) → botón "Hecho"
- Cambiar la pantalla (antes y durante) → botón "Hecho"
- Tomar fotos (antes y durante) → enlace de Drive o Dropbox (opcional) y marcar "Subidas"
- Grabar video (antes y durante) → enlace de Drive o Dropbox (opcional) y marcar "Subido"
- Tomar anotaciones de la prédica (durante) → escribir o pegar las notas en la app (obligatorio)
- Post, Historia o Carrusel (después) → subir imagen(es) y caption → queda "En revisión"
- Reel o video editado (después) → pegar enlace del video y caption → queda "En revisión"
- Otra → botón "Hecho"

Estados:
- Servicio: pendiente → hecha
- Redes: pendiente → en_revision → aprobada o cambios_pedidos → (nueva versión) → en_revision
Se guardan todas las versiones de cada diseño.

Aprobación: el líder ve la imagen en su formato real, el caption, quién la hizo y la versión. Puede "Aprobar" o "Pedir cambios" con un comentario. Quien la hizo recibe un aviso y ve el comentario en su tarea.

Formatos (la app muestra la medida y un consejo al elegir):
- Reel: 1080×1920 (9:16). Atrapar en 3 segundos; texto en el centro.
- Historia: 1080×1920 (9:16). Dejar libre la parte de arriba y de abajo.
- Post: 1080×1350 (4:5). Una idea por imagen; centrar lo importante.
- Carrusel: 1080×1350 (4:5), varias láminas en orden. Portada con gancho, cierre con invitación.

Avisos que envía la app:
- Al asignado: "Tienes una tarea nueva: te toca [tarea] [antes y durante / después] del culto del [fecha]."
- Al líder: "[Nombre] envió un diseño para aprobar."
- Al diseñador: "Tu diseño fue aprobado" o "El líder pidió cambios en tu diseño".

# 6. PANTALLAS DE LA ETAPA 1
Barra inferior del miembro: Inicio · Tareas · Calendario · Recursos · Más (en la etapa 1, Calendario y Recursos muestran "Próximamente").
Barra inferior del líder: Inicio · Asignar · Aprobar (con número de pendientes) · Calendario · Más.

1. Entrar: logo, "Casa de Fe · Equipo de multimedia", "Bienvenido" en letra manuscrita, selector de nombre y teclado numérico grande para el PIN.
2. Inicio (miembro): "Bendiciones," en manuscrita + nombre de la persona en grande. Resumen ("Tienes 2 tareas tuyas y 1 del equipo"). Lista "Tus tareas" con etiqueta PARA TI o TODO EL EQUIPO. Si no tiene tareas propias: "Estás al día", y siguen saliendo las del equipo. Acceso al próximo culto.
3. Tareas (miembro): filtros "Mías / Del equipo / Todas", agrupadas en "Antes y durante el culto · [fecha]" y "Después del culto · [fecha]". Cada tarea muestra quién la asignó y el botón según su tipo. Al completarla, el botón se pone verde.
4. Entregar diseño: formato (Reel/Historia/Post/Carrusel) con medida y consejo, vista previa del diseño subido, estado (Cambios pedidos / En revisión / Aprobado), observaciones del líder, "Subir nueva versión", caption con hashtags y botón "Enviar al líder para aprobar".
5. Inicio (líder): etiqueta LÍDER, saludo con su nombre, tarjeta del culto actual con el avance de "Antes y durante" y "Después" (ej. "5 de 7" con barra), accesos "Asignar tarea" y "Por aprobar · N", lista "Cómo va el equipo" (persona, tarea, estado).
6. Asignar tarea: tipo (Redes sociales / Servicio en el culto); según el tipo, formato o tarea en botones; ¿cuándo? (Antes y durante / Después); culto; a quién (personas o "Todo el equipo"); título y nota opcionales; texto "Para terminarla debe: …"; vista previa del aviso que recibirá; botón "Asignar y avisar".
7. Por aprobar: lista de diseños en espera; imagen grande, caption, autor y versión; comentario opcional; botones "Pedir cambios" y "Aprobar".
8. Más: perfil (nombre, rol) y cerrar sesión. Para el líder, además: Equipo (agregar persona, cambiar rol, cambiar PIN, desactivar) y Cultos (crear culto con fecha y título).

NO hacer todavía (etapas siguientes): calendario semanal, rol y checklist del culto, prédicas, recursos (kit de marca, plantillas, tutoriales), anuncios y agradecimientos.

# 7. ESTILO VISUAL (Iglesia Casa de Fe)
Elegante, cálido y minimalista: fondo marfil, vino tinto, detalles dorados finos.
Colores:
- Fondo #F7F2EC · Tarjetas #FFFCF8 · Bordes #E8DDD2
- Texto #2B2124 · Texto secundario #6B5F60
- Vino principal #7B1622 · Vino oscuro #5A0F18 · Vino suave (etiquetas) #F4E4E4
- Dorado para líneas #B8914A / #C9A35A · Dorado para texto #87672C / #9C7633
- Verde "hecho" #2F5D50 sobre #E4EFEA
- Formatos: Reel #7B1622/#F4E4E4 · Historia #6E5320/#F3EAD8 · Post #2F5D50/#E4EFEA · Carrusel #3E4A7A/#E7E9F4
Tipografías (Google Fonts con next/font):
- Títulos: Cormorant Garamond 600
- Texto e interfaz: Montserrat 400–600
- Solo para saludos ("Bendiciones,", "Bienvenido"): Great Vibes en dorado
Detalles: bordes redondeados de 14–16 px, sombras muy suaves, líneas doradas finas como separadores. Botones de mínimo 44 px. Contraste accesible. Sin emojis: íconos de línea.
Logo: /public/logo.png (si no está, deja un espacio reservado y avísame).

# 8. BASE DE DATOS (punto de partida)
iglesias; usuarios (iglesia_id, nombre, rol, area, pin_hash, activo, intentos_fallidos, bloqueado_hasta); cultos (iglesia_id, fecha, titulo); tareas (iglesia_id, culto_id, categoria servicio|redes, tipo, formato, titulo, nota, momento antes|despues, para_todos, estado, creada_por, completada_por, completada_en); tarea_asignados (tarea_id, usuario_id); entregas (tarea_id, usuario_id, version, imagenes[], enlace, caption, notas_texto, creada_en); revisiones (entrega_id, revisor_id, decision, comentario, creada_en); suscripciones_push (usuario_id, endpoint, claves).
Crea un script de datos de prueba: iglesia "Casa de Fe", un líder (PIN 1111), tres miembros (PIN 2222, 3333, 4444), un culto el próximo domingo y algunas tareas de ejemplo.

# 9. LA ETAPA 1 ESTÁ LISTA CUANDO
- Puedo instalar la app en iPhone y Android desde el navegador.
- Un miembro entra con nombre y PIN, ve sus tareas y las del equipo, y completa cada tipo de tarea como dice la sección 5.
- Un líder crea un culto, asigna tareas, recibe diseños, los aprueba o pide cambios, y ve el avance.
- Llegan los avisos al teléfono.
- Está publicada en Vercel, con un README en español que explica cómo publicar cambios y cómo agregar personas.

---

## Decisiones tomadas con Angel
- Se ELIMINA la tarea "Recoger el equipo de los músicos".
- El nombre se escribe "Casa de Fe", SIN acento (aunque el manual antiguo dice "Fé").
- Logo oficial: /public/logo.png (PNG transparente que envió Angel).
- PALETA (reemplaza los colores de la sección 7): fondo BLANCO (no crema) y SOLO vino, dorado y blanco. Sin verde ni azul.
  - Fondo y tarjetas #FFFFFF · Bordes #ECE3D3 · Texto #2B1418 · Texto suave #6E4A50
  - Vino #7B1622 / #5A0F18 / suave #F6E8E9 · Dorado #87672C / líneas #B8914A / suave #F6EFE2
  - Excepción: VERDE (#2F5D50 / #E4EFEA) = completado/aprobado y ROJO (#B3261E / #FBEAE8) = no completado/cambios pedidos, SOLO como detalles pequeños (etiquetas, puntos, texto de estado, botón "Hecho" suave). Formatos: Reel vino lleno, Historia dorado lleno, Post vino suave, Carrusel dorado suave.
- ENTRAR: NO se muestra la lista de nombres. Cada persona ESCRIBE su nombre; desde 2 letras el servidor sugiere hasta 5 coincidencias (sin tildes ni mayúsculas) y la persona toca la suya. Luego escribe el PIN con el teclado numérico.
- La entrada con nombre + PIN es propia (no se usa Supabase Auth). El teléfono nunca habla directo con Supabase: todo pasa por el servidor, que revisa permisos.

## Referencia adicional
- Manual de marca (PDF "Libro de Marca", 10 páginas) compartido por Angel: logo de Casa de Fé "Iglesia Cristiana" (casa con llama), en vino tinto con detalles dorados, tipografía serif tipo Cormorant. El manual tiene versiones del logo: vertical, horizontal, solo símbolo, solo texto, negro y blanco sobre vino.
