# App de Gestión Financiera Personal y Proactiva
**Plataforma:** Antigravity (Frontend/Lógica) | **Licenciamiento:** AWS VPS

## Visión del Producto
Un asistente financiero proactivo que se adapta al usuario. Va más allá del registro de gastos tradicional, ofreciendo inteligencia visual, gamificación del ahorro y proyección a futuro.

## Módulos Principales (Arquitectura Aprobada)
1. **Presupuesto Diario Dinámico ("Safe-to-Spend"):** Calcula el dinero libre por día tras restar gastos fijos, deudas y un "Colchón de Imprevistos" opcional.
2. **Sistema de "Espacios" (Sub-cuentas lógicas):** Permite al usuario separar su dinero en apartados (Ej. Casa, Auto, Hija) manteniendo una vista unificada en el Dashboard y reportes cruzados.
3. **Gestión Inteligente de Deudas:** - Seguimiento de tarjetas de crédito con alertas de corte y pago.
   - **Efecto Espejo:** Calcula y muestra exactamente cuánto dinero se perdió en intereses por pagos atrasados.
   - **IA de Liquidación:** Sugiere qué deuda pagar primero (Bola de Nieve / Avalancha) si hay un ingreso extra.
4. **Simulador de Proyección a Futuro (Sandbox):** Un entorno donde el usuario puede simular pagos adelantados para ver cómo impactaría positivamente en su presupuesto de los próximos meses.
5. **Calendario de Compromisos Financieros:** Agenda estricta de obligaciones económicas con notificaciones push preventivas.
6. **Metas de Ahorro Flexibles:** Con recálculo inteligente en caso de que el usuario necesite hacer un "Salto de mes" por emergencias.

## Estado Actual
- Fase de Diseño y Lógica de Negocios finalizada.
- **Próximo paso al retomar:** Estructuración de la Base de Datos Relacional y Flujo de Pantallas.