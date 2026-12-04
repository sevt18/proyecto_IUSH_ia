export interface ParsedTable {
  headers: string[];
  rows: string[][];
}

export interface ParsedNotebookOutput {
  outputType: 'stream' | 'text' | 'image' | 'table' | 'error';
  text?: string;
  imageSrc?: string;
  table?: ParsedTable;
  errorName?: string;
  errorValue?: string;
}

export interface ParsedNotebookCell {
  id: string;
  index: number;
  cellType: 'markdown' | 'code' | 'raw';
  source: string;
  executionCount: number | null;
  outputs: ParsedNotebookOutput[];
}

export interface ParsedNotebook {
  name: string;
  kernelName: string;
  cells: ParsedNotebookCell[];
  codeCount: number;
  markdownCount: number;
  outputImageCount: number;
  outputTableCount: number;
}

export interface CommuneResultRow {
  comuna: string;
  observado: number | null;
  esperado: number | null;
  brecha: number | null;
  tendencia: string;
  probabilidad: number | null;
  raw: Record<string, string | number>;
}

function joinLines(val: unknown): string {
  if (Array.isArray(val)) {
    return val.map((item) => String(item)).join('');
  }
  if (typeof val === 'string') {
    return val;
  }
  return '';
}

function stripAnsi(input: string): string {
  // Strip ANSI escape codes from Colab tracebacks/logs
  return input.replace(/\u001b\[[0-9;]*m/g, '');
}

function parseHtmlTableSafely(htmlString: string): ParsedTable | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const table = doc.querySelector('table');
    if (!table) {
      return null;
    }

    const headerCells = Array.from(table.querySelectorAll('thead th'));
    let headers = headerCells.map((th) => th.textContent?.trim() || '');

    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    const targetRows = bodyRows.length > 0 ? bodyRows : Array.from(table.querySelectorAll('tr'));

    const rows: string[][] = [];
    targetRows.forEach((tr, rowIdx) => {
      const cells = Array.from(tr.querySelectorAll('th, td')).map(
        (cell) => cell.textContent?.trim() || ''
      );
      if (cells.length === 0) return;

      if (headers.length === 0 && rowIdx === 0 && tr.querySelector('th')) {
        headers = cells;
      } else {
        rows.push(cells);
      }
    });

    if (headers.length === 0 && rows.length === 0) {
      return null;
    }

    return { headers, rows: rows.slice(0, 100) };
  } catch {
    return null;
  }
}

export function parseIpynb(rawJson: unknown, fileName = 'Cuaderno_Colab.ipynb'): ParsedNotebook {
  const nb = rawJson as {
    cells?: Array<{
      cell_type?: string;
      source?: unknown;
      execution_count?: number | null;
      outputs?: Array<{
        output_type?: string;
        text?: unknown;
        data?: Record<string, unknown>;
        ename?: string;
        evalue?: string;
        traceback?: unknown;
      }>;
    }>;
    metadata?: {
      kernelspec?: { display_name?: string; name?: string };
      colab?: { name?: string };
    };
  };

  if (!nb || !Array.isArray(nb.cells)) {
    throw new Error('El archivo no contiene una lista válida de celdas (.ipynb).');
  }

  let codeCount = 0;
  let markdownCount = 0;
  let outputImageCount = 0;
  let outputTableCount = 0;

  const cells: ParsedNotebookCell[] = nb.cells.map((cell, index) => {
    const cellType =
      cell.cell_type === 'markdown'
        ? 'markdown'
        : cell.cell_type === 'code'
          ? 'code'
          : 'raw';

    if (cellType === 'code') codeCount += 1;
    if (cellType === 'markdown') markdownCount += 1;

    const outputs: ParsedNotebookOutput[] = [];

    if (Array.isArray(cell.outputs)) {
      for (const out of cell.outputs) {
        if (out.output_type === 'stream') {
          const text = stripAnsi(joinLines(out.text)).trimEnd();
          if (text) {
            outputs.push({ outputType: 'stream', text });
          }
        } else if (out.output_type === 'error') {
          outputs.push({
            outputType: 'error',
            errorName: out.ename || 'Error',
            errorValue: stripAnsi(out.evalue || ''),
          });
        } else if (
          (out.output_type === 'execute_result' || out.output_type === 'display_data') &&
          out.data
        ) {
          const png = joinLines(out.data['image/png']).replace(/\s+/g, '');
          const jpeg = joinLines(out.data['image/jpeg']).replace(/\s+/g, '');
          const svg = joinLines(out.data['image/svg+xml']);
          const html = joinLines(out.data['text/html']);
          const plain = stripAnsi(joinLines(out.data['text/plain'])).trimEnd();

          if (png) {
            outputImageCount += 1;
            outputs.push({
              outputType: 'image',
              imageSrc: `data:image/png;base64,${png}`,
            });
          } else if (jpeg) {
            outputImageCount += 1;
            outputs.push({
              outputType: 'image',
              imageSrc: `data:image/jpeg;base64,${jpeg}`,
            });
          } else if (svg && svg.includes('<svg')) {
            outputImageCount += 1;
            outputs.push({
              outputType: 'image',
              imageSrc: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
            });
          }

          if (html && html.includes('<table')) {
            const parsedTable = parseHtmlTableSafely(html);
            if (parsedTable) {
              outputTableCount += 1;
              outputs.push({ outputType: 'table', table: parsedTable });
              continue;
            }
          }

          if (plain && !png && !jpeg) {
            outputs.push({ outputType: 'text', text: plain });
          }
        }
      }
    }

    return {
      id: `cell-${index}`,
      index,
      cellType,
      source: joinLines(cell.source),
      executionCount: typeof cell.execution_count === 'number' ? cell.execution_count : null,
      outputs,
    };
  });

  return {
    name: nb.metadata?.colab?.name || fileName,
    kernelName:
      nb.metadata?.kernelspec?.display_name || nb.metadata?.kernelspec?.name || 'Python 3',
    cells,
    codeCount,
    markdownCount,
    outputImageCount,
    outputTableCount,
  };
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function toNumeric(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const normalized = val.replace('%', '').replace(',', '.').trim();
    if (!normalized) return null;
    const n = Number(normalized);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function findField(record: Record<string, unknown>, candidates: string[]): unknown {
  const keys = Object.keys(record);
  for (const cand of candidates) {
    const exact = keys.find((k) => k.toLowerCase().trim() === cand);
    if (exact !== undefined) return record[exact];
  }
  for (const cand of candidates) {
    const partial = keys.find((k) => k.toLowerCase().includes(cand));
    if (partial !== undefined) return record[partial];
  }
  return undefined;
}

export function normalizeStructuredResults(rawRows: Record<string, unknown>[]): CommuneResultRow[] {
  return rawRows
    .map((row, idx) => {
      const comunaRaw = findField(row, [
        'comuna',
        'territorio',
        'nombre_comuna',
        'colegio',
        'zona',
      ]);
      const observado = toNumeric(
        findField(row, ['observado', 'puntaje_observado', 'puntaje_real', 'real', 'y_true', 'punt_global'])
      );
      const esperado = toNumeric(
        findField(row, ['esperado', 'puntaje_esperado', 'predicho', 'y_pred', 'prediccion'])
      );
      const brechaDirecta = toNumeric(
        findField(row, ['brecha', 'residual', 'residuo', 'diferencia', 'discrepancia'])
      );
      const brecha =
        brechaDirecta !== null
          ? Number(brechaDirecta.toFixed(2))
          : observado !== null && esperado !== null
            ? Number((observado - esperado).toFixed(2))
            : null;

      const tendenciaRaw = findField(row, ['tendencia', 'trend', 'estado', 'clasificacion']);
      const probabilidad = toNumeric(
        findField(row, ['probabilidad', 'prob_umbral', 'prob', 'proba'])
      );

      const cleanRaw: Record<string, string | number> = {};
      for (const [k, v] of Object.entries(row)) {
        if (typeof v === 'number' || typeof v === 'string') {
          cleanRaw[k] = v;
        } else if (v !== null && v !== undefined) {
          cleanRaw[k] = String(v);
        }
      }

      return {
        comuna: comunaRaw ? String(comunaRaw) : `Registro ${idx + 1}`,
        observado,
        esperado,
        brecha,
        tendencia: tendenciaRaw ? String(tendenciaRaw) : brecha !== null ? (brecha >= 0 ? 'Sobre esperado' : 'Bajo esperado') : 'Sin dato',
        probabilidad,
        raw: cleanRaw,
      };
    })
    .filter((item) => item.comuna.length > 0);
}

export function parseCsvResults(csvText: string): CommuneResultRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length < 2) {
    throw new Error('El archivo CSV debe contener encabezados y al menos una fila de datos.');
  }

  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const headers = parseCsvLine(lines[0], delimiter);

  const records: Record<string, unknown>[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const values = parseCsvLine(lines[i], delimiter);
    const obj: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      obj[h || `col_${idx + 1}`] = values[idx] ?? '';
    });
    records.push(obj);
  }

  return normalizeStructuredResults(records);
}

export function extractCommuneResultsFromNotebook(notebook: ParsedNotebook): CommuneResultRow[] {
  for (const cell of notebook.cells) {
    for (const out of cell.outputs) {
      const table = out.table;
      if (out.outputType === 'table' && table && table.rows.length > 0) {
        const headersLower = table.headers.map((h) => h.toLowerCase());
        const hasComunaCol = headersLower.some(
          (h) => h.includes('comuna') || h.includes('territorio')
        );
        const hasScoreCol = headersLower.some(
          (h) => h.includes('observado') || h.includes('esperado') || h.includes('residuo')
        );
        if (hasComunaCol && hasScoreCol) {
          const records: Record<string, unknown>[] = table.rows.map((rowVals) => {
            const offset = rowVals.length > table.headers.length ? 1 : 0;
            const obj: Record<string, unknown> = {};
            table.headers.forEach((header, idx) => {
              const key = header.trim() || `col_${idx}`;
              obj[key] = rowVals[idx + offset] ?? '';
            });
            return obj;
          });
          const normalized = normalizeStructuredResults(records);
          if (normalized.length > 0) {
            return normalized;
          }
        }
      }
    }
  }
  return [];
}

