# Casos de Prueba

Convención de IDs: `CP-CUxx-yy` (yy correlativo). Se ejecutan con `npm test` en `/backend`.

## CU-01 Registrar reporte

### CP-CU01-01 — Camino feliz: registro completo
| Campo | Valor |
|-------|-------|
| **Precondición** | Servidor levantado, BD vacía o sin restricciones. |
| **Datos** | descripcion="Bache profundo en Av. Universitaria", lat=-12.0464, long=-77.0428, severidad="alta", reportante="ciudadano@test.com" |
| **Pasos** | 1. POST /api/reportes con FormData. |
| **Resultado esperado** | HTTP 201; body con `id`, `estado="pendiente"`, `severidad="alta"`. |
| **Resultado real** | ✅ pasa (ver test `CU-01 registrar reporte con campos validos`). |

### CP-CU01-02 — Severidad inválida
| Campo | Valor |
|-------|-------|
| **Datos** | severidad="critica" |
| **Resultado esperado** | HTTP 400 con `{error:"severidad invalida"}`. |
| **Resultado real** | ✅ pasa. |

### CP-CU01-03 — Descripción demasiado corta (manual)
| Datos | descripcion="bch" |
| **Resultado esperado** | HTTP 400 con `{error:"descripcion invalida"}`. |

### CP-CU01-04 — Sin imagen (manual)
| Datos | Todos los campos válidos, sin archivo. |
| **Resultado esperado** | HTTP 201; campo `imagen=null`. |

---

## CU-02 Listar reportes

### CP-CU02-01 — Listar sin filtros
| **Pasos** | 1. Crear al menos un reporte. 2. GET /api/reportes. |
| **Resultado esperado** | HTTP 200; arreglo con ≥ 1 elemento, orden DESC por `creado_en`. |
| **Resultado real** | ✅ pasa. |

### CP-CU02-02 — Filtro por estado
| **Datos** | `?estado=pendiente` |
| **Resultado esperado** | Sólo reportes con `estado="pendiente"`. |
| **Resultado real** | ✅ pasa. |

### CP-CU02-03 — Imagen accesible (manual)
| **Pasos** | 1. Crear reporte con imagen. 2. Abrir `http://localhost:3000/uploads/<archivo>`. |
| **Resultado esperado** | Imagen se renderiza en el navegador. |

---

## CU-03 Cambiar estado

### CP-CU03-01 — Transición válida pendiente → en_proceso
| **Pasos** | 1. Crear reporte. 2. PATCH /api/reportes/:id/estado `{estado:"en_proceso"}`. |
| **Resultado esperado** | HTTP 200; `estado="en_proceso"`. |
| **Resultado real** | ✅ pasa. |

### CP-CU03-02 — Transición inválida pendiente → resuelto
| **Pasos** | 1. Crear reporte. 2. PATCH `{estado:"resuelto"}`. |
| **Resultado esperado** | HTTP 400 con mensaje `transicion no permitida pendiente -> resuelto`. |
| **Resultado real** | ✅ pasa. |

### CP-CU03-03 — Historial generado
| **Pasos** | 1. Cambiar estado. 2. GET /api/reportes/:id/historial. |
| **Resultado esperado** | Lista con ≥ 1 fila cuya `estado_nuevo` coincide. |
| **Resultado real** | ✅ pasa. |

### CP-CU03-04 — ID inexistente (manual)
| **Pasos** | PATCH /api/reportes/9999/estado |
| **Resultado esperado** | HTTP 400 con `error:"reporte no existe"`. |

---

## Reporte de ejecución

```
$ cd backend && npm install && npm test
# 7 tests pasan, 0 fallan.
```
