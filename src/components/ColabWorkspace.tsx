import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FileUp,
  Image as ImageIcon,
  RefreshCw,
  Search,
  Terminal,
  TrendingDown,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import { COLAB_NOTEBOOK_URL } from '../data/presentationData';
import {
  extractCommuneResultsFromNotebook,
  normalizeStructuredResults,
  parseCsvResults,
  parseIpynb,
  type CommuneResultRow,
  type ParsedNotebook,
  type ParsedNotebookCell,
} from '../utils/notebookParser';

interface ColabWorkspaceProps {
  showPresenterNotes: boolean;
  notebook: ParsedNotebook | null;
  onNotebookLoaded: (nb: ParsedNotebook | null) => void;
  communeResults: CommuneResultRow[];
  onCommuneResultsLoaded: (rows: CommuneResultRow[]) => void;
}

const CHART_EXPLANATIONS = [
  {
    title: '1. ¿Qué comunas superan o quedan debajo de lo esperado?',
    description:
      'Barras hacia la derecha (positivas) indican comunas que logran mejores puntajes Saber 11 de lo que predeciría su contexto socioeconómico; hacia la izquierda muestran oportunidad de fortalecimiento.',
  },
  {
    title: '2. Validación del aprendizaje (sin memorización)',
    description:
      'La convergencia entre la curva de entrenamiento y validación demuestra que Random Forest generaliza bien sin sobreajustarse a los datos históricos.',
  },
  {
    title: '3. Exactitud al clasificar el nivel de desempeño',
    description:
      'Matriz de confusión por terciles (Bajo, Medio, Alto): muestra el porcentaje de acierto real al predecir en qué nivel se ubicará cada establecimiento.',
  },
];

function renderMarkdownBlocks(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  return (
    <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={i} className="text-base font-semibold text-slate-900 pt-1">
              {trimmed.slice(4)}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={i} className="text-lg font-serif font-semibold text-slate-950 pt-1">
              {trimmed.slice(3)}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={i} className="text-xl font-serif font-semibold text-slate-950 pt-1">
              {trimmed.slice(2)}
            </h2>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <p key={i} className="pl-4 text-slate-700">
              · {trimmed.slice(2)}
            </p>
          );
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

function CommuneComparisonChart({ rows }: { rows: CommuneResultRow[] }) {
  const chartRows = rows.filter((r) => r.observado !== null || r.esperado !== null).slice(0, 24);
  if (chartRows.length === 0) return null;

  const numericVals = chartRows.flatMap((r) => [r.observado ?? 0, r.esperado ?? 0]);
  const maxVal = Math.max(...numericVals);
  const minVal = Math.max(0, Math.floor(Math.min(...numericVals) - 4));
  const range = Math.max(1, maxVal - minVal);

  return (
    <div className="border border-slate-200 rounded-xl p-6 bg-white space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-serif font-semibold text-slate-950">
            Comparativa visual: puntaje real vs. puntaje esperado por comuna
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Cada barra muestra el puntaje Saber 11 real frente a lo esperado según las condiciones socioeconómicas de esa zona.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-blue-950 inline-block" />
            Puntaje real
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-slate-300 inline-block" />
            Esperado
          </span>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        {chartRows.map((row) => {
          const obsPct =
            row.observado !== null ? Math.max(2, ((row.observado - minVal) / range) * 100) : 0;
          const espPct =
            row.esperado !== null ? Math.max(2, ((row.esperado - minVal) / range) * 100) : 0;

          return (
            <div key={row.comuna} className="grid grid-cols-12 items-center gap-3 text-xs">
              <div className="col-span-4 sm:col-span-3 font-medium text-slate-800 truncate" title={row.comuna}>
                {row.comuna}
              </div>
              <div className="col-span-6 sm:col-span-7 space-y-1">
                {row.observado !== null && (
                  <div className="w-full h-2.5 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-blue-950 rounded-xs transition-all"
                      style={{ width: `${Math.min(100, obsPct)}%` }}
                    />
                  </div>
                )}
                {row.esperado !== null && (
                  <div className="w-full h-2 bg-slate-100 rounded-xs overflow-hidden">
                    <div
                      className="h-full bg-slate-400 rounded-xs transition-all"
                      style={{ width: `${Math.min(100, espPct)}%` }}
                    />
                  </div>
                )}
              </div>
              <div
                className={`col-span-2 text-right font-mono tabular-nums font-medium ${
                  row.brecha !== null && row.brecha >= 0 ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {row.brecha !== null
                  ? row.brecha >= 0
                    ? `+${row.brecha.toFixed(2)}`
                    : row.brecha.toFixed(2)
                  : row.observado?.toFixed(1) ?? '—'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ColabWorkspace({
  showPresenterNotes,
  notebook,
  onNotebookLoaded,
  communeResults,
  onCommuneResultsLoaded,
}: ColabWorkspaceProps) {
  const [colabUrl, setColabUrl] = useState(COLAB_NOTEBOOK_URL);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{
    type: 'info' | 'error' | 'success';
    text: string;
  } | null>(null);
  const [showTechnicalPanel, setShowTechnicalPanel] = useState(false);
  const [showPythonCode, setShowPythonCode] = useState(false);
  const [cellFilter, setCellFilter] = useState<'all' | 'outputs' | 'markdown'>('all');
  const [cellSearch, setCellSearch] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [communeFilter, setCommuneFilter] = useState<'todas' | 'positivas' | 'negativas'>('todas');
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const originUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  const colabBridgeSnippet = `# Celda opcional para enviar resultados desde Colab
import requests

payload = {
    "source": "Colab Saber 11 Medellín",
    "rows": df_resultados.to_dict(orient="records")
}
resp = requests.post("${originUrl}/api/colab/results", json=payload, timeout=15)
print(resp.status_code, resp.json())`;

  const extractedPlots = useMemo(() => {
    if (!notebook) return [];
    const plots: Array<{ cellIndex: number; src: string }> = [];
    for (const cell of notebook.cells) {
      for (const out of cell.outputs) {
        if (out.outputType === 'image' && out.imageSrc) {
          plots.push({ cellIndex: cell.index, src: out.imageSrc });
        }
      }
    }
    return plots;
  }, [notebook]);

  const topPositive = useMemo(() => {
    if (communeResults.length === 0) return null;
    return [...communeResults]
      .filter((r) => r.brecha !== null)
      .sort((a, b) => (b.brecha ?? 0) - (a.brecha ?? 0))[0] ?? null;
  }, [communeResults]);

  const topNegative = useMemo(() => {
    if (communeResults.length === 0) return null;
    return [...communeResults]
      .filter((r) => r.brecha !== null)
      .sort((a, b) => (a.brecha ?? 0) - (b.brecha ?? 0))[0] ?? null;
  }, [communeResults]);

  const aboveExpectedCount = useMemo(
    () => communeResults.filter((r) => (r.brecha ?? 0) >= 0).length,
    [communeResults]
  );

  async function handleSyncFromColabUrl() {
    setSyncLoading(true);
    setSyncNotice(null);
    try {
      const res = await fetch(`/api/colab/fetch?url=${encodeURIComponent(colabUrl)}`);
      const data = await res.json();
      if (data.ok && data.notebook) {
        const parsed = parseIpynb(data.notebook, 'Proyecto_IA.ipynb');
        onNotebookLoaded(parsed);
        const extracted = extractCommuneResultsFromNotebook(parsed);
        if (extracted.length > 0) {
          onCommuneResultsLoaded(extracted);
        }
        setSyncNotice({
          type: 'success',
          text: `Cuaderno sincronizado correctamente (${parsed.cells.length} celdas y ${parsed.outputImageCount} gráficas).`,
        });
      } else {
        setSyncNotice({
          type: 'info',
          text:
            data.message ||
            data.error ||
            'El cuaderno requiere permiso público de lectura o descarga manual como .ipynb.',
        });
      }
    } catch {
      setSyncNotice({
        type: 'error',
        text: 'No se pudo consultar el enlace en este entorno. Puedes cargar el archivo .ipynb manualmente abajo.',
      });
    } finally {
      setSyncLoading(false);
    }
  }

  async function processUploadedFile(file: File) {
    setSyncNotice(null);
    const lower = file.name.toLowerCase();
    try {
      const text = await file.text();
      if (lower.endsWith('.ipynb')) {
        const json = JSON.parse(text);
        const parsed = parseIpynb(json, file.name);
        onNotebookLoaded(parsed);
        const extracted = extractCommuneResultsFromNotebook(parsed);
        if (extracted.length > 0) {
          onCommuneResultsLoaded(extracted);
        }
        setSyncNotice({
          type: 'success',
          text: `Archivo ${file.name} cargado: ${parsed.outputImageCount} gráficas y ${parsed.outputTableCount} tablas.`,
        });
      } else if (lower.endsWith('.csv')) {
        const rows = parseCsvResults(text);
        onCommuneResultsLoaded(rows);
        setSyncNotice({
          type: 'success',
          text: `Archivo CSV ${file.name} procesado (${rows.length} comunas).`,
        });
      } else if (lower.endsWith('.json')) {
        const json = JSON.parse(text);
        if (json && Array.isArray(json.cells)) {
          const parsed = parseIpynb(json, file.name);
          onNotebookLoaded(parsed);
          const extracted = extractCommuneResultsFromNotebook(parsed);
          if (extracted.length > 0) {
            onCommuneResultsLoaded(extracted);
          }
          setSyncNotice({
            type: 'success',
            text: `Cuaderno ${file.name} procesado (${parsed.cells.length} celdas).`,
          });
        } else {
          const arr = Array.isArray(json) ? json : Array.isArray(json.rows) ? json.rows : null;
          if (!arr) {
            throw new Error('El JSON debe ser un arreglo de resultados o un cuaderno .ipynb.');
          }
          const rows = normalizeStructuredResults(arr);
          onCommuneResultsLoaded(rows);
          setSyncNotice({
            type: 'success',
            text: `JSON ${file.name} procesado (${rows.length} filas).`,
          });
        }
      } else {
        setSyncNotice({
          type: 'error',
          text: 'Formato no soportado. Usa .ipynb, .csv o .json.',
        });
      }
    } catch (err) {
      setSyncNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'No fue posible leer el archivo.',
      });
    }
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      void processUploadedFile(file);
    }
    e.target.value = '';
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processUploadedFile(file);
    }
  }

  async function handleCopySnippet() {
    try {
      await navigator.clipboard.writeText(colabBridgeSnippet);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    } catch {
      setSyncNotice({
        type: 'info',
        text: 'Copia el código manualmente desde el bloque inferior.',
      });
    }
  }

  const filteredCells: ParsedNotebookCell[] = useMemo(() => {
    if (!notebook) return [];
    return notebook.cells.filter((cell) => {
      if (cellFilter === 'outputs' && cell.outputs.length === 0) return false;
      if (cellFilter === 'markdown' && cell.cellType !== 'markdown') return false;
      if (cellSearch.trim()) {
        const q = cellSearch.toLowerCase();
        const inSource = cell.source.toLowerCase().includes(q);
        const inOutput = cell.outputs.some((o) => o.text?.toLowerCase().includes(q));
        if (!inSource && !inOutput) return false;
      }
      return true;
    });
  }, [notebook, cellFilter, cellSearch]);

  const filteredTableRows = useMemo(() => {
    return communeResults.filter((r) => {
      if (communeFilter === 'positivas' && (r.brecha ?? -1) < 0) return false;
      if (communeFilter === 'negativas' && (r.brecha ?? 0) >= 0) return false;
      if (tableSearch.trim()) {
        const q = tableSearch.toLowerCase();
        return (
          r.comuna.toLowerCase().includes(q) ||
          r.tendencia.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [communeResults, communeFilter, tableSearch]);

  return (
    <section className="space-y-8">
      {showPresenterNotes && (
        <div className="rounded-xl border border-blue-900/15 bg-blue-50/50 px-5 py-4">
          <p className="text-xs font-medium text-blue-950 mb-1">
            Nota del expositor · Cómo presentar esta pantalla al público
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            Empieza señalando los 3 hallazgos superiores (precisión del modelo, comuna líder y comuna
            prioritaria). Luego baja al gráfico de barras y las 3 gráficas visuales; si alguien del
            jurado pregunta por el código fuente, despliega el panel técnico al final.
          </p>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-slate-500">
              08 · Resultados del estudio en Medellín (2010–2022)
            </p>
            <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
              ¿Qué comunas rinden por encima o debajo de su contexto?
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Resultados reales ejecutados en Google Colab comparando el puntaje Saber 11 observado
              frente al puntaje esperado por condiciones socioeconómicas.
            </p>
          </div>

          <a
            href={colabUrl || COLAB_NOTEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap self-start lg:self-auto"
          >
            Ver cuaderno en Colab
            <ExternalLink className="w-4 h-4 text-slate-500" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/60 space-y-1.5">
            <p className="text-xs font-medium text-slate-500">Capacidad explicativa del modelo</p>
            <p className="text-2xl font-mono font-semibold tabular-nums text-blue-950">
              95,3% · R²
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Random Forest supera ampliamente a la regresión lineal (64,6%) y clasifica niveles con 88% de exactitud.
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl p-5 bg-emerald-50/40 space-y-1.5">
            <p className="text-xs font-medium text-emerald-800 inline-flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Mayor desempeño relativo
            </p>
            <p className="text-xl font-serif font-semibold text-slate-950">
              {topPositive ? topPositive.comuna : 'Manrique'}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
              {topPositive && topPositive.brecha !== null
                ? `+${topPositive.brecha.toFixed(2)} puntos por encima de su puntaje esperado (${aboveExpectedCount} de ${communeResults.length} zonas superan la meta).`
                : 'Supera lo esperado frente a comunas de contexto equivalente.'}
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl p-5 bg-amber-50/40 space-y-1.5">
            <p className="text-xs font-medium text-amber-800 inline-flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5" />
              Mayor oportunidad de apoyo
            </p>
            <p className="text-xl font-serif font-semibold text-slate-950">
              {topNegative ? topNegative.comuna : 'Doce de Octubre'}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
              {topNegative && topNegative.brecha !== null
                ? `${topNegative.brecha.toFixed(2)} puntos por debajo de su valor esperado; territorio prioritario para focalizar inversión.`
                : 'Territorio prioritario para intervención educativa focalizada.'}
            </p>
          </div>
        </div>
      </div>

      {communeResults.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {(
                [
                  { id: 'todas', label: `Todas (${communeResults.length})` },
                  { id: 'positivas', label: `Superan lo esperado (${aboveExpectedCount})` },
                  {
                    id: 'negativas',
                    label: `Bajo lo esperado (${communeResults.length - aboveExpectedCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCommuneFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    communeFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Buscar comuna o corregimiento..."
                className="w-full sm:w-64 pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-blue-950"
              />
            </div>
          </div>

          <CommuneComparisonChart rows={filteredTableRows} />

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-lg font-serif font-semibold text-slate-950">
                Detalle territorial por comuna y corregimiento
              </h3>
              <p className="text-xs text-slate-500">
                Ordenado de mayor a menor aporte educativo respecto a su contexto socioeconómico.
              </p>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600">Comuna / Corregimiento</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-right">Puntaje real</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-right">Esperado</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-right">Diferencia</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600">Lectura para el público</th>
                    <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-right">Colegios</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredTableRows.map((row, idx) => (
                    <tr key={`${row.comuna}-${idx}`} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-medium text-slate-900">{row.comuna}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        {row.observado !== null ? row.observado.toFixed(2) : '—'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        {row.esperado !== null ? row.esperado.toFixed(2) : '—'}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono tabular-nums font-medium ${
                          row.brecha !== null
                            ? row.brecha >= 0
                              ? 'text-emerald-700'
                              : 'text-amber-700'
                            : 'text-slate-400'
                        }`}
                      >
                        {row.brecha !== null
                          ? row.brecha >= 0
                            ? `+${row.brecha.toFixed(2)}`
                            : row.brecha.toFixed(2)
                          : '—'}
                      </td>
                      <td className="py-2.5 px-4 text-xs">
                        {row.brecha !== null && row.brecha >= 0 ? (
                          <span className="text-emerald-800 font-medium">Supera lo esperado</span>
                        ) : (
                          <span className="text-amber-800 font-medium">Por debajo de lo esperado</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                        {row.raw.n_colegios !== undefined ? String(row.raw.n_colegios) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {extractedPlots.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="space-y-1">
            <p className="text-xs font-mono text-slate-500">
              Gráficas generadas directamente por el modelo
            </p>
            <h3 className="text-xl lg:text-2xl font-serif font-semibold text-slate-950">
              Evidencia visual del análisis en Python
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {extractedPlots.map((plot, idx) => {
              const info = CHART_EXPLANATIONS[idx] || {
                title: `Gráfica ${idx + 1} del estudio`,
                description: 'Visualización generada durante la ejecución del cuaderno.',
              };
              return (
                <figure
                  key={`${plot.cellIndex}-${idx}`}
                  className="border border-slate-200 rounded-xl p-5 bg-slate-50/40 space-y-3"
                >
                  <div className="space-y-1">
                    <h4 className="text-base font-semibold text-slate-900">{info.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{info.description}</p>
                  </div>
                  <img
                    src={plot.src}
                    alt={info.title}
                    className="w-full max-w-3xl h-auto rounded-lg border border-slate-200 bg-white"
                  />
                </figure>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTechnicalPanel((v) => !v)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-900">
              Vista técnica para el equipo · Cuaderno Google Colab y carga de archivos
            </p>
            <p className="text-xs text-slate-500">
              Sincroniza otra versión desde Colab, carga archivos .ipynb / .csv o inspecciona las celdas de Python.
            </p>
          </div>
          {showTechnicalPanel ? (
            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
          )}
        </button>

        {showTechnicalPanel && (
          <div className="p-6 border-t border-slate-200 space-y-6 bg-slate-50/40">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              <div className="lg:col-span-8 flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={colabUrl}
                  onChange={(e) => setColabUrl(e.target.value)}
                  aria-label="Enlace de Google Colab"
                  className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-mono text-slate-800 bg-white focus:outline-none focus:border-blue-950"
                />
                <button
                  type="button"
                  onClick={handleSyncFromColabUrl}
                  disabled={syncLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncLoading ? 'animate-spin' : ''}`} />
                  {syncLoading ? 'Sincronizando...' : 'Sincronizar URL'}
                </button>
              </div>
              <div className="lg:col-span-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  <FileUp className="w-3.5 h-3.5 text-blue-950" />
                  Cargar .ipynb / .csv / .json
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".ipynb,.csv,.json"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border border-dashed rounded-xl px-5 py-4 text-xs text-slate-600 transition-colors ${
                isDragging ? 'border-blue-950 bg-blue-50/60' : 'border-slate-300 bg-white'
              }`}
            >
              Arrastra aquí un archivo <span className="font-mono">.ipynb</span>,{' '}
              <span className="font-mono">.csv</span> o <span className="font-mono">.json</span>{' '}
              actualizado desde Google Colab para reemplazar los resultados actuales.
            </div>

            {syncNotice && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2 ${
                  syncNotice.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : syncNotice.type === 'success'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{syncNotice.text}</span>
              </div>
            )}

            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-950 text-slate-100">
              <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-300 inline-flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5" />
                  Snippet Python para enviar resultados desde Colab
                </span>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100"
                >
                  {copiedSnippet ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSnippet ? 'Copiado' : 'Copiar'}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed text-slate-200">
                {colabBridgeSnippet}
              </pre>
            </div>

            {notebook && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">{notebook.name}</h4>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      {notebook.codeCount} celdas código · {notebook.markdownCount} notas · {notebook.outputImageCount} gráficas
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(
                        [
                          { id: 'all', label: 'Todo' },
                          { id: 'outputs', label: 'Solo resultados' },
                          { id: 'markdown', label: 'Explicaciones' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCellFilter(opt.id)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                            cellFilter === opt.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPythonCode((v) => !v)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                        showPythonCode
                          ? 'border-blue-950 bg-blue-950 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {showPythonCode ? 'Ocultar código Python' : 'Mostrar código Python'}
                    </button>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cellSearch}
                        onChange={(e) => setCellSearch(e.target.value)}
                        placeholder="Buscar celda..."
                        className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-blue-950"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredCells.map((cell) => {
                    if (cell.cellType === 'markdown') {
                      return (
                        <div key={cell.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
                          {renderMarkdownBlocks(cell.source)}
                        </div>
                      );
                    }
                    const hasOutputs = cell.outputs.length > 0;
                    if (!showPythonCode && !hasOutputs) return null;

                    return (
                      <div key={cell.id} className="border border-slate-200 rounded-lg overflow-hidden">
                        {showPythonCode && cell.source.trim() && (
                          <div className="bg-slate-900 text-slate-100 p-3.5 border-b border-slate-800">
                            <pre className="text-xs font-mono overflow-x-auto leading-relaxed">
                              {cell.source}
                            </pre>
                          </div>
                        )}
                        {hasOutputs && (
                          <div className="p-4 bg-white space-y-3">
                            {cell.outputs.map((out, outIdx) => {
                              if (out.outputType === 'image' && out.imageSrc) {
                                return (
                                  <div key={outIdx} className="space-y-1.5">
                                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                                      <ImageIcon className="w-3.5 h-3.5" />
                                      Gráfica · Celda {cell.index + 1}
                                    </span>
                                    <img
                                      src={out.imageSrc}
                                      alt={`Salida gráfica celda ${cell.index + 1}`}
                                      className="max-w-full h-auto rounded-lg border border-slate-200"
                                    />
                                  </div>
                                );
                              }
                              if (out.outputType === 'table' && out.table) {
                                return (
                                  <div key={outIdx} className="overflow-x-auto border border-slate-200 rounded-lg">
                                    <table className="w-full text-left border-collapse text-xs">
                                      {out.table.headers.length > 0 && (
                                        <thead>
                                          <tr className="bg-slate-50 border-b border-slate-200">
                                            {out.table.headers.map((h, hi) => (
                                              <th key={hi} className="py-2 px-3 font-semibold text-slate-700 whitespace-nowrap">
                                                {h}
                                              </th>
                                            ))}
                                          </tr>
                                        </thead>
                                      )}
                                      <tbody className="divide-y divide-slate-100">
                                        {out.table.rows.map((r, ri) => (
                                          <tr key={ri}>
                                            {r.map((val, ci) => (
                                              <td key={ci} className="py-1.5 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                                                {val}
                                              </td>
                                            ))}
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                );
                              }
                              if (out.text) {
                                return (
                                  <div key={outIdx} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 mb-1">
                                      <Terminal className="w-3 h-3" />
                                      <span>Salida · Celda {cell.index + 1}</span>
                                    </div>
                                    <pre className="text-xs font-mono text-slate-800 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                                      {out.text}
                                    </pre>
                                  </div>
                                );
                              }
                              return null;
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
