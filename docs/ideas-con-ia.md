# Ideas que esperan a la API de IA (o a fases posteriores)

Cada idea: qué es, qué necesita y en qué fase iría. Las que tienen versión «sin IA» en la fase 1 lo indican.

## Bloc de notas
| Idea | Necesita | Fase | Versión sin IA (fase 1) |
|---|---|---|---|
| **Convertir notas en dossier** (una o varias) | API de IA | 2 | Sí: arma un prompt para copiar y pegar. **Prioridad.** |
| Resúmenes automáticos de notas, clases y entrevistas | API de IA | 2 | Prompt «Resumir» copiable |
| Ideas para nuevos dossiers a partir de las notas | API de IA | 2 | Dentro del prompt de «Convertir» |
| Teorías relacionadas con lo que anotas (como Claude en conversación) | API de IA | 2 | — |
| Detectar temas en una grabación | Modelo local o API | 2 | — |
| Distinguir voces (diarización) | Modelo local (WeSpeaker, tipo Earshot) | 1 (final) si las pruebas salen bien | — |
| Imagen de referencia + explicación breve («¿ligamento medial, qué es?»): la IA busca (no genera) una lámina libre y escribe 2 líneas | API de IA + buscador de imágenes | 2 | No (Wikimedia se probó y se descartó: resultados poco relacionados) |
| Transformar ideas en dibujos/esquemas | API de IA | 3 | — |
| Escritura a mano (lápiz/dedo) | Solo trabajo (canvas) | 2 | — |
| Columna de preguntas Cornell → flashcards | Opcional IA | 2 | — |

## Dossiers y resaltados
| Idea | Necesita | Fase |
|---|---|---|
| Insights de los resaltados: qué ha sido lo más relevante para la persona | API de IA | 2 |
| Botón «¿por qué?» sobre una frase | API de IA | 3 |
| Prompt de dudas que junta los comentarios de duda | API de IA | 3 |
| Generar dossiers dentro de la app (flujo tipo Gamma: tema → esquema → personalización → generar), con créditos | API de IA + cobro | 2 |
| Importar PDF/DOCX como «lecturas» | Conversión (posible sin IA) | 2 |
| Contenido generativo: diapositivas, videos, infografías | API de IA | 3 |

## Plataforma
| Idea | Necesita | Fase |
|---|---|---|
| Respaldo automático en Google Drive | OAuth de Google, app en GitHub Pages | 1 (después de cafetería y bloc) |
| Login, servidor, cambiar de dispositivo | Backend + ciberseguridad | 2 |
| App instalable y versión para celular | PWA | 2 |
| Cifrado simple de prompts (solo los marcadores de respuesta correcta), para que la persona no vea las respuestas antes de importar | Nada (debate) | Por debatir |
| MiroFish como generador de hipótesis | Por evaluar | 2 |
| Cafetería en línea con avatares y comunidad | Backend | Proyecto aparte |

## Sin descargas (fase 2)

- **Dictado y voces en servidor** (Frank, 2026-12-23): que nadie tenga que descargar nada. Cuesta por uso, necesita internet y el audio saldría del equipo, así que hay que pedir permiso y actualizar la privacidad. Idea: servidor por defecto y el dictado local como opción privada y sin conexión.
