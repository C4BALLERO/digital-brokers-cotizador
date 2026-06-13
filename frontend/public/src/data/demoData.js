export function getDemoData() {
  const products = {
    BISA: [
      {
        nombre: 'AutoTotal',
        tasa: 0.028,
        primaMinima: 3300,
        interes: 0.1,
        franquicia: 'COASEGURO 10% FRANQUICIA MINIMA 1000 BS',
        coberturas: {
          'Responsabilidad Civil Extracontractual': '210.000 Bs',
          'Pérdida Total por Accidente 100%': '✔️',
          'Daños Propios con Franquicia Deducible': '✔️',
          'Auxilio Mecánico': 'Hasta 100 Km',
        },
      },
      {
        nombre: 'AutoBasico',
        tasa: 0.022,
        primaMinima: 2500,
        interes: 0.1,
        franquicia: 'FRANQUICIA 500 BS',
        coberturas: {
          'Responsabilidad Civil Extracontractual': '100.000 Bs',
          'Pérdida Total por Accidente 100%': '✔️',
        },
      },
    ],
    NACIONAL: [
      {
        nombre: 'Protección Total',
        tasa: 0.028,
        primaMinima: 3300,
        interes: 0.1,
        franquicia: 'COASEGURO 10% FRANQUICIA MINIMA 100 BS',
        coberturas: {
          'Responsabilidad Civil Extracontractual': '210.000 Bs',
          'Pérdida Total por Accidente 100%': '✔️',
          'Asistencia Juridica': '✔️',
        },
      },
      {
        nombre: 'Protección Limitada',
        tasa: 0.019,
        primaMinima: 2000,
        interes: 0.1,
        franquicia: 'FRANQUICIA 300 BS',
        coberturas: {
          'Responsabilidad Civil Extracontractual': '80.000 Bs',
        },
      },
    ],
  };

  return {
    data: {
      COCHABAMBA: {
        automovil: { aseguradoras: ['BISA', 'NACIONAL'], productos: products },
        motocicleta: { aseguradoras: [], productos: {} },
        camion: { aseguradoras: [], productos: {} },
      },
    },
    regionales: ['COCHABAMBA'],
  };
}
