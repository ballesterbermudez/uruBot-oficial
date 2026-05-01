# Urubot

Bot de Discord en TypeScript con arquitectura por capas, pensado para crecer sin romper responsabilidades.

## Patrones aplicados

- `Command Pattern`: cada comando implementa una interfaz común.
- `Ports and Adapters (Hexagonal)`: el dominio depende de puertos, no de Discord directamente.
- `Dependency Injection` manual: ensamblaje explícito en composición raíz.
- `Service Layer`: la lógica de negocio para roles vive en un servicio de dominio.

## Requisitos

- Node.js 20+
- Un bot de Discord invitado con permisos para ver miembros y roles.

## Instalación

1. Instalar dependencias:

```bash
npm install
```

2. Crear archivo `.env` a partir de `.env.example`.
3. Configurar `DISCORD_TOKEN` con un token válido.

## Ejecutar

Modo desarrollo:

```bash
npm run dev
```

Build + run:

```bash
npm run build
npm start
```

## Uso

En un canal de texto del servidor:

```text
$roles 123456789012345678
```

El bot responderá con los roles asignados a ese usuario en ese servidor.

## Notas de seguridad

- No subas el archivo `.env` al repositorio.
- Si un token se filtra, regénéralo desde el portal de Discord Developer.

## Migración de miembros

El proyecto incluye un script para migrar el estado actual de miembros y guardar su avatar y roles en la base de datos.

- Script: `npm run migrate:members` (ejecuta `src/scripts/migrateMembers.ts`).
- El script guarda en la colección `member_roles` un documento por `guildId`+`userId` con campos: `username`, `avatarUrl`, `roles`, `lastUpdated`.
- Importante: ahora el bot prioriza el avatar asociado al servidor (`GuildMember#displayAvatarURL()`); si no existe, usa el avatar global del usuario.

Requisitos para la migración:

- El bot debe tener el intent `GUILD_MEMBERS` habilitado en el Developer Portal y en el código.
- Permisos en el servidor para leer miembros.
- Variables de entorno configuradas: `DISCORD_TOKEN`, `MONGO_URI`.

Ejecución (local):

```bash
npm install
npm run migrate:members
```

Si la lista de miembros no se carga completamente, revisa los intents/privilegios y vuelve a invitar el bot con los scopes adecuados.

## Notas de desarrollo

- Tipo de `discord.js` usado: v14 — las llamadas a `displayAvatarURL()` prefieren el avatar del guild cuando está disponible.
- Logs y errores se imprimen en consola mediante `ConsoleLogger`.

Si quieres, puedo añadir un `README` más detallado con ejemplos de `.env` y cómo añadir secrets en GitHub Actions.
