---
name: flujo-review
description: Inicia el flujo de REVIEW sobre los cambios no commiteados. Un subagente hace de reviewer y corre /code-review; esta sesión analiza las observaciones con el co-review.md de cada repo, las acuerda con el reviewer, aplica los fixes y le pide verificarlos hasta que el reviewer cierre la ronda. Corre dos rondas automáticas y después informa si conviene otra. Usar cuando el usuario pida iniciar el flujo de review.
---

Leé `REVIEW.md` en la raíz de este repositorio, completo, y seguilo como implementador (sección 2), arrancando por la sección 1.

Argumentos del usuario: $ARGUMENTS

- Sin argumentos: nivel `high`.
- Si empiezan con un nivel (`low`, `medium`, `high`, `xhigh`, `max`), usá ese nivel. El texto que siga es una aclaración para el reviewer, por ejemplo el alcance.
- Si son observaciones pegadas, son la ronda 1: empezá por el análisis (REVIEW.md 2.1) y lanzá al reviewer con la variante de 5.1 para observaciones pegadas. La ronda 2 corre igual, con el nivel indicado o `high`.
