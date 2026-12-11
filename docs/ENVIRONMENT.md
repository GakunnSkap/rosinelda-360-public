# Entorno técnico
Fecha: 2026-12-11. Comprobaciones locales sin instalar paquetes ni cambiar sesiones.

| Herramienta | Disponibilidad / versión |
|---|---|
| node | v24.18.0 |
| npm | 11.16.0 |
| pnpm | 11.25.0 |
| bun | No disponible en PATH |
| git | git version 2.56.1 |
| gh | gh version 2.97.0 (2026-07-31) / https://github.com/cli/cli/releases/tag/v2.97.0 |
| vercel | No disponible en PATH |
| turso | No disponible en PATH |
| python3 | Python 3.14.10 |
| ollama | Warning: could not connect to a running Ollama instance / Warning: client version is 0.32.5 |
| magick | Version: ImageMagick 7.1.2-35 Q16-HDRI x86_64 24992 https://imagemagick.org / Copyright: (C) 1999 ImageMagick Studio LLC |
| convert | Version: ImageMagick 7.1.2-35 Q16-HDRI x86_64 24992 https://imagemagick.org / Copyright: (C) 1999 ImageMagick Studio LLC |
| identify | Version: ImageMagick 7.1.2-35 Q16-HDRI x86_64 24992 https://imagemagick.org / Copyright: (C) 1999 ImageMagick Studio LLC |
| pdftotext | pdftotext version 26.01.0 / Copyright 2005-2026 The Poppler Developers - http://poppler.freedesktop.org |
| pdftoppm | pdftoppm version 26.05.0 / Copyright 2005-2026 The Poppler Developers - http://poppler.freedesktop.org |
| pdfinfo | pdfinfo version 26.05.0 / Copyright 2005-2026 The Poppler Developers - http://poppler.freedesktop.org |
| ffprobe | ffprobe version 8.1.3 Copyright (c) 2007-2026 the FFmpeg developers /   built with gcc 16 (GCC) |
| fc-scan | fontconfig version 2.17.0 |
| tesseract | No disponible en PATH |

## Autenticación GitHub
`gh auth status` fuera del sandbox confirmó sesión válida. Dentro del sandbox informó token inválido; la comprobación con red autorizada resolvió el falso negativo. No se imprimieron ni guardaron salidas con datos de cuenta o credenciales.

## Autenticación Vercel
CLI ausente. Existe archivo local de autenticación en ubicación convencional. Consulta de solo lectura `GET https://api.vercel.com/v2/user` con credencial local: HTTP 403. La sesión utilizable no queda confirmada; 403 no demuestra por sí solo expiración ni ausencia de sesión. Resolver acceso solo cuando el supervisor autorice la fase correspondiente.

## Autenticación Turso
CLI ausente en PATH y no se encontraron `.config/turso/settings.json` ni `.turso/config.json`. Sesión no confirmada; la ausencia de esos archivos no descarta otros métodos de autenticación. No se buscaron secretos en archivos arbitrarios.

## Procesamiento y límites
Pillow y fontTools disponibles en Python; extracción de texto y render de branding funcionaron. Poppler advierte “Invalid Font Weight”, pero el contenido pudo extraerse y renderizarse. Tesseract ausente, sin OCR. Ollama cliente 0.32.5 disponible; no conectó con instancia activa en la comprobación, sin arrancar servicio ni descargar modelos.
Rutas y versiones completas en `.audit/environment.json`; resultados de sesión sanitizados en `.audit/auth-status.json`. No se creó repositorio Git; Git está disponible y `.gitignore` preparado. No se eligió stack ni se considera obligatorio ningún proveedor.
