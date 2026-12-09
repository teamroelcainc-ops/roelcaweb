# roelcaWeb — Fix(cotizador): el flete va sin cruce; en caja o plana el cruce se cotiza aparte

Corrección pedida por Roelca: al elegir Flete el cotizador pedía la aduana, como si todo flete llevara cruce.

**Regla de Roelca**

- El flete por lo general va SIN cruce.
- En **caja o plana** el cruce se cotiza aparte.
- Una **Nissan o un 3.5 toneladas** sí cruzan con la carga: el flete incluye el cruce.

## Qué cambia

- **Flete directo**: «Tipo de unidad o remolque» ahora trae Caja, Plana, **Nissan**, **3.5 toneladas** y Otro.
- **Caja o plana, de importación o exportación**: ya no pide aduana. Pregunta «¿Necesitas también el cruce?» (Sin cruce / Con cruce), con una línea que lo explica.
  - **Sin cruce**: un renglón, `Flete de Importación - Caja - Cargada - Laredo a Monterrey`.
  - **Con cruce**: pide la aduana y agrega **dos renglones** a la cotización, como lo hace la oficina: `Cruce de Importación - Caja - Cargada - 240 Laredo - Laredo - Nuevo Laredo` y `Flete de Importación - Caja - Cargada - …`. «Tu servicio» avisa «Se agregan 2 servicios».
- **Nissan, 3.5 toneladas u Otro**: el flete incluye el cruce, así que pide la aduana y la lleva en el renglón.
- **Flete consolidado y flete nacional**: sin cambios (el consolidado sigue pidiendo aduana; el nacional no).

## Supuestos (dime si alguno no aplica)

- «Otro» (rabón, thorton…) se toma como unidad que cruza con la carga, igual que la Nissan.
- El consolidado de importación o exportación incluye el cruce.

## Archivos (reemplazan los de tu repo)

- `src/features/quote/types.ts`, `optionLabels.ts`
- `src/features/quote/utils/quoteFlow.ts` (+ `.test.ts`), `serviceLegend.ts` (+ `.test.ts`)
- `src/features/quote/components/ServiceConfigurator.tsx`, `ServiceConfigurator.css`

## Commit sugerido

`fix(cotizador): el flete va sin cruce; en caja o plana el cruce se cotiza aparte`

## Pasos manuales

Ninguno.
