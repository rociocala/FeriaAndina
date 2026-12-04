Este prompt genera una descripción de PR a partir de los cambios y el contexto del repositorio.

Revisa el diff entre la rama actual y `main`, `AGENTS.md`, `README.md` y los documentos afectados. No leas archivos `.env` ni inventes resultados, URLs, cambios, riesgos o comandos ejecutados. Separa funcionalidad implementada de contratos solo documentados.

Devuelve un título Conventional Commits y un cuerpo Markdown con estas secciones:
- Qué cambia
- Por qué
- Cómo probarlo (solo comandos que existan en `package.json`)
- Riesgos o limitaciones

Si falta información o una verificación no se ejecutó, indícalo expresamente.
