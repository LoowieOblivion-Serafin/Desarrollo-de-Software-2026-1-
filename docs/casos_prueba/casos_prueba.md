# Casos de Prueba — REBA v2.0

Convención: `CP-CUxx-yy`. Implementados en `backend/test/reportes.test.js` (node:test).
Ejecutar: `cd backend && npm test`. **Resultado actual: 19/19 ✅**.

---

## CU-04 — Registrar usuario

### CP-CU04-01 — Registro válido
| Datos | email=juan@vecino.pe, password=secreto123, nombre=Juan |
| **Esperado** | 201; body con id, email, nombre |
| **Real** | ✅ pasa (`CU-04 registrar usuario valido`) |

### CP-CU04-02 — Email duplicado
| Esperado | 400 `email ya registrado` |
| **Real** | ✅ pasa |

### CP-CU04-03 — Password corto
| Datos | password=123 |
| **Esperado** | 400 `password muy corto (>=6)` |
| **Real** | ✅ pasa |

---

## CU-05 — Login usuario

### CP-CU05-01 — Login OK
| **Esperado** | 200 con `{token, sujeto, tipo:"usuario"}` |
| **Real** | ✅ pasa |

### CP-CU05-02 — Credenciales inválidas
| Esperado | 401 |
| **Real** | ✅ pasa |

---

## CU-08 — Login admin

### CP-CU08-01 — Login ADM001 (seed)
| Datos | admin@municipio.gob.pe / admin123 |
| **Esperado** | 200, `sujeto.codigo=ADM001`, tipo=admin |
| **Real** | ✅ pasa |

---

## CU-01 — Crear reporte

### CP-CU01-01 — Camino feliz (anónimo)
| Esperado | 201, `usuario_id=null`, imagen guardada si se envía |
| **Real** | ✅ pasa |

### CP-CU01-02 — Severidad inválida
| Esperado | 400 |
| **Real** | ✅ pasa |

### CP-CU01-03 — Descripción corta (manual)
| Datos | descripcion="bch" |
| Esperado | 400 |

### CP-CU01-04 — Logueado asocia usuario_id
| Esperado | 201 con `usuario_id≠null` y `reportante_email=email del usuario` |
| **Real** | ✅ pasa |

---

## CU-07 — Mis reportes (usuario)

### CP-CU07-01 — Lista filtrada por usuario
| Esperado | Lista no vacía, todos los items con email del usuario |
| **Real** | ✅ pasa |

### CP-CU07-02 — Sin token no se accede
| Esperado | 401 |
| **Real** | ✅ pasa |

---

## CU-02 — Bandeja admin

### CP-CU02-01 — Admin lista todos
| Esperado | 200 con todos los reportes |
| **Real** | ✅ pasa |

### CP-CU02-02 — Usuario NO puede listar todos
| Esperado | 403 |
| **Real** | ✅ pasa |

### CP-CU02-03 — Anónimo NO puede listar
| Esperado | 403 |
| **Real** | ✅ pasa |

---

## CU-03 — Cambiar estado (admin)

### CP-CU03-01 — Transición válida + admin_revisor_id
| Esperado | 200, `estado=en_proceso`, `admin_revisor_id` poblado, `admin_revisor_codigo=ADM001` |
| **Real** | ✅ pasa |

### CP-CU03-02 — Transición inválida
| Datos | pendiente → resuelto |
| Esperado | 400 |
| **Real** | ✅ pasa |

### CP-CU03-03 — Usuario común no puede PATCH
| Esperado | 403 |
| **Real** | ✅ pasa |

### CP-CU03-04 — Historial registra admin_id
| Esperado | Última fila del historial tiene `admin_codigo=ADM001` y `estado_nuevo=en_proceso` |
| **Real** | ✅ pasa |

---

## CU-06 — Logout

### CP-CU06-01 — Logout invalida token
| Esperado | 200 + el token deja de funcionar (401 en siguiente request) |
| **Real** | ✅ pasa |

---

## Resumen de ejecución

```
$ cd backend && npm test
✔ 19 tests pasan, 0 fallan.
```

| CU | Tests automatizados |
|----|---------------------|
| CU-01 | 3 |
| CU-02 | 3 |
| CU-03 | 4 |
| CU-04 | 3 |
| CU-05 | 2 |
| CU-06 | 1 |
| CU-07 | 2 |
| CU-08 | 1 |
| **Total** | **19** |
