# Obsidian Vaults · Material de estudio para certificaciones

Repositorio personal donde guardo mis **bóvedas de Obsidian** con material de estudio para **exámenes de certificación proctorados** (supervisados en línea vía Pearson VUE OnVUE o en centro de pruebas).

Cada examen tiene **su propia bóveda**, construida a partir de la guía oficial de ese examen. La idea es tener todo lo necesario para prepararlo en un solo lugar: notas por dominio, trampas frecuentes, flashcards, un examen de práctica y un plan de repaso para los últimos días.

El repositorio vive dentro de la carpeta de iCloud de Obsidian, así que las bóvedas se sincronizan entre Mac, iPhone y iPad, y Git guarda el historial y una copia en GitHub.

## Bóvedas

| Bóveda | Examen | Estado |
|---|---|---|
| [`Claude-Developer-Foundations`](Claude-Developer-Foundations/00%20Home.md) | Claude Certified Developer – Foundations (**CCDV-F**) | ✅ Aprobado |
| [`Claude-Developer-Professional`](Claude-Developer-Professional/00%20Home.md) | Claude Certified Developer – Professional (**CCDV-P**) | ✅ Aprobado |
| [`Claude-Architect-Foundations`](Claude-Architect-Foundations/00%20Home.md) | Claude Certified Architect – Foundations (**CCAR-F**) | 📚 En estudio |
| [`Claude-Architect-Professional`](Claude-Architect-Professional/00%20Home.md) | Claude Certified Architect – Professional (**CCAR-P**, guía v1.1 del 7 dic 2026) | 🔁 Reprobado el 11 dic 2026 (509/720); plan de reintento desde el 25 dic en `17`–`21` |
| [`AWS-AI-Practitioner`](AWS-AI-Practitioner/00%20Home.md) | AWS Certified AI Practitioner (**AIF-C01**, guía v1.2 del 29 oct 2026) | 📚 En estudio |

## Estructura de una bóveda

Todas siguen el mismo esquema numerado, para que estudiar un examen nuevo se sienta igual que el anterior:

| Nota | Para qué sirve |
|---|---|
| `00 Home` | Mapa de contenido (MOC): datos del examen (ítems, duración, puntaje de aprobación, costo, reintentos), dominios con su peso y enlaces a todas las notas |
| `01`–`0N` Dominios | Una nota por dominio oficial del examen, con la numeración de la guía |
| Escenarios / Artifact Review / Anti-Patterns & Distractors | Los escenarios del examen (o, en CCAR-P, cómo leer los artefactos que trae cada pregunta; en AIF-C01, un mapa de servicios AWS "palabra clave → servicio") y las respuestas "casi correctas" que suelen aparecer como distractores |
| Cheat Sheet | Resumen rápido de todos los dominios |
| Flashcards | Tarjetas para repaso espaciado (plugin *Spaced Repetition*) |
| Practice Exam + Exam Answers | Examen de práctica y sus respuestas explicadas, en notas separadas para no ver la respuesta antes de tiempo |
| 2-Day Plan | Plan de repaso para los dos días previos al examen |
| Premium Cheat Sheet ⭐ | Repaso completo para el día anterior al examen |
| Comparativa | Qué cambia frente al examen relacionado (p. ej. *Foundations vs Professional*, *Developer vs Architect*) |

Cada bóveda con contenido trae su propia configuración de Obsidian en `.obsidian/` (tema AnuPpuccin y el plugin `obsidian-spaced-repetition`), así que se ve y funciona igual en cualquier dispositivo.

## Cómo usarlas

1. Clona el repositorio (o ábrelo desde la carpeta de iCloud de Obsidian):
   ```bash
   git clone https://github.com/cbasguti/obsidian_vaults.git
   ```
2. En Obsidian, elige **Open folder as vault** y selecciona la carpeta del examen (por ejemplo `Claude-Architect-Foundations`), no la raíz del repositorio.
3. Si Obsidian lo pide, activa los community plugins para que funcionen las flashcards.
4. Empieza por `00 Home`.

## Sobre el contenido

- Las notas se basan en las **guías oficiales públicas** de cada examen y en mi propio estudio. **No contienen preguntas reales de ningún examen**: el contenido de los exámenes proctorados está protegido por acuerdos de confidencialidad, y el examen de práctica es material propio.
- Los datos del examen (número de ítems, costo, versión de la guía) corresponden a la fecha en que se escribió cada bóveda. Antes de agendar, verifica la página oficial del examen.
- Las notas están en inglés, igual que los exámenes.

## Qué no se versiona

El `.gitignore` excluye archivos que cambian todo el tiempo y no aportan al contenido: `.DS_Store`, el estado de la ventana de Obsidian (`workspace*.json`), la papelera (`.trash/`) y los marcadores de iCloud (`*.icloud`).

## Agregar una bóveda nueva

1. Crea una carpeta con el nombre del examen (`Proveedor-Nombre-Nivel`).
2. Copia el `.obsidian/` de una bóveda existente para heredar tema y plugins.
3. Sigue el mismo esquema numerado, empezando por `00 Home` con los datos y dominios de la guía oficial.
4. Agrega la fila correspondiente en la tabla de [Bóvedas](#bóvedas).
