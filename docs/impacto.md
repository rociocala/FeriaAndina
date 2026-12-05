# Impacto de la IA en el proceso

Se registran cinco tareas de validación con tiempos reales de ejecución observados en esta sesión. Son tiempos de verificación automática, no el tiempo total de diseño o implementación. El repositorio no cronometró el trabajo histórico manual; por eso no se atribuyen ahorros comparativos.

| Tarea medida | Tiempo medido | Calidad observada | Retrabajo observado |
|---|---:|---|---|
| Test de autorización antes del fix | 10.98 s de ejecución del test | Falló como se esperaba: recibió 200 en vez de 401 | Encontró el acceso anónimo que faltaba proteger. |
| Integración de catálogo y pedidos tras aplicar la autorización | 11.67 s | 18/18 tests de API pasaron | Dos expectativas de prueba se ajustaron para autenticar explícitamente la cooperativa consultada. |
| Integración después del refactor de suma de cantidades | 6.04 s | 10/10 tests de pedidos pasaron | No requirió cambiar la regla ni las expectativas. |
| Integración después del refactor del ID de ruta | 9.43 s | 10/10 tests de pedidos pasaron | No requirió cambiar la regla ni las expectativas. |
| Suite final con reporte de cobertura | 29.25 s | 27/27 tests; 82.25% statements, 69.44% branches, 86.9% funciones, 82.7% líneas | La cobertura dejó visibles ramas pendientes en errores, carrito y estados de UI. |

## Conclusión

La IA aceleró la generación de código y pruebas, pero la revisión humana detectó una vulnerabilidad real de acceso cruzado y corrigió expectativas que ya no describían la política de autorización. El uso de tests rojos antes del fix y verdes después aportó evidencia útil. Estos datos miden ciclos de verificación, no comparan la productividad con un equipo sin IA; para esa comparación habría que cronometrar el tiempo total de cada tarea desde el próximo módulo.
