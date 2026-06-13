const XLSX = require('xlsx');

/**
 * Parsea un buffer de archivo Excel y retorna la estructura de datos del cotizador.
 * @param {Buffer} buffer - Contenido del archivo Excel
 * @returns {{ data: object, regionales: string[] }}
 */
function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  if (!rows || rows.length < 2) {
    throw new Error('El archivo no contiene registros válidos.');
  }

  const headers = rows[0].map(h => h?.toString().toLowerCase().trim());

  const idx = {
    regional: headers.indexOf('regional'),
    tipo: headers.findIndex(h => h.includes('tipo de vehiculo')),
    aseguradora: headers.findIndex(h => h.includes('compañia aseguradora') || h.includes('aseguradora')),
    producto: headers.findIndex(h => h.includes('nombre del producto')),
    primaMin: headers.indexOf('prima minima'),
    tasa: headers.indexOf('tasa'),
    interes: headers.indexOf('interes'),
    franquicia: headers.findIndex(h => h.includes('franquicia')),
  };

  if (idx.aseguradora === -1) {
    throw new Error("Columna 'Compañía Aseguradora' no encontrada en el Excel.");
  }

  const coverageStart = Math.max(...Object.values(idx)) + 1;
  const schemaData = {};
  const regionalesSet = new Set();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length <= idx.aseguradora) continue;

    const regional = (idx.regional !== -1 && row[idx.regional])
      ? row[idx.regional].toString().trim().toUpperCase()
      : 'GENERAL';

    regionalesSet.add(regional);

    const tipoRaw = (idx.tipo !== -1 && row[idx.tipo])
      ? row[idx.tipo].toString().toLowerCase()
      : 'automovil';

    let vehicleType = 'automovil';
    if (tipoRaw.includes('moto')) vehicleType = 'motocicleta';
    else if (tipoRaw.includes('camion')) vehicleType = 'camion';

    const insurer = row[idx.aseguradora]?.toString().trim() || 'Otras';
    const product = (idx.producto !== -1 && row[idx.producto])
      ? row[idx.producto].toString().trim()
      : 'Plan Base';

    const coverages = {};
    for (let c = coverageStart; c < rows[0].length; c++) {
      const header = rows[0][c];
      if (header) {
        coverages[header.toString().trim()] =
          row[c] != null ? row[c].toString() : '—';
      }
    }

    if (!schemaData[regional]) {
      schemaData[regional] = {
        automovil: { aseguradoras: [], productos: {} },
        motocicleta: { aseguradoras: [], productos: {} },
        camion: { aseguradoras: [], productos: {} },
      };
    }

    const section = schemaData[regional][vehicleType];
    if (!section.productos[insurer]) {
      section.productos[insurer] = [];
      section.aseguradoras.push(insurer);
    }

    section.productos[insurer].push({
      nombre: product,
      tasa: idx.tasa !== -1 && row[idx.tasa] ? parseFloat(row[idx.tasa]) : 0.028,
      primaMinima: idx.primaMin !== -1 && row[idx.primaMin] ? parseFloat(row[idx.primaMin]) : 0,
      interes: idx.interes !== -1 && row[idx.interes] ? parseFloat(row[idx.interes]) : 0.1,
      franquicia: idx.franquicia !== -1 && row[idx.franquicia]
        ? row[idx.franquicia].toString()
        : 'Según contrato',
      coberturas: coverages,
    });
  }

  return {
    data: schemaData,
    regionales: Array.from(regionalesSet).sort(),
  };
}

module.exports = { parseExcel };
