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
