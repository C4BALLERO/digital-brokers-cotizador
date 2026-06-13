# Estructura del archivo Excel

El archivo Excel debe tener las siguientes columnas en la primera fila (encabezados):

| Columna | Descripción | Obligatorio |
|---------|-------------|-------------|
| `Regional` | Nombre de la regional (ej: COCHABAMBA, LA PAZ) | No (usa "GENERAL") |
| `Tipo de Vehiculo` | automovil / motocicleta / camion | No (usa automovil) |
| `Compañia Aseguradora` | Nombre de la aseguradora | **Sí** |
| `Nombre del Producto` | Nombre del plan/producto | No (usa "Plan Base") |
| `Tasa` | Tasa como decimal (ej: 0.028 para 2.8%) | No (usa 0.028) |
| `Prima Minima` | Prima mínima en Bs | No (usa 0) |
| `Interes` | Interés para prima a crédito (ej: 0.1 para 10%) | No (usa 0.1) |
| `Franquicia` | Descripción de la franquicia | No |
| `[Nombre cobertura 1]` | Valor de la cobertura (✔️, monto, o texto) | No |
| `[Nombre cobertura 2]` | ... | No |
| `...` | Tantas coberturas como se necesiten | No |

## Ejemplo de fila

```
Regional: COCHABAMBA
Tipo de Vehiculo: automovil
Compañia Aseguradora: BISA
Nombre del Producto: AutoTotal
Tasa: 0.028
Prima Minima: 3300
Interes: 0.1
Franquicia: COASEGURO 10% FRANQUICIA MINIMA 1000 BS
Responsabilidad Civil Extracontractual: 210.000 Bs
Pérdida Total por Accidente 100%: ✔️
Auxilio Mecánico: Hasta 100 Km
```
