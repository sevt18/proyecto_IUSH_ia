import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Database,
  Layers,
  ExternalLink,
  Filter,
} from 'lucide-react';
import {
  COLAB_NOTEBOOK_URL,
  CONTEXT_PILLARS,
  DATA_SELECTION_NARRATIVE,
  DATA_SOURCES,
  PIPELINE_STAGES,
  PROJECT_INFO,
  PROJECT_MILESTONES,
  RISK_MATRIX,
  SECTIONS,
  SPECIFIC_OBJECTIVES,
  type DataSourceRow,
} from '../data/presentationData';

interface PresentationSectionsProps {
  sectionId: string;
  showPresenterNotes: boolean;
  onNavigateSection: (id: string) => void;
}

function PresenterCallout({ sectionId }: { sectionId: string }) {
  const meta = SECTIONS.find((s) => s.id === sectionId);
  if (!meta) return null;

  return (
    <div className="rounded-xl border border-blue-900/15 bg-blue-50/50 px-5 py-4">
      <p className="text-xs font-medium text-blue-950 mb-1">
        Guía de exposición · Qué explicar en esta sección
      </p>
      <p className="text-sm text-slate-700 leading-relaxed">{meta.presenterNote}</p>
    </div>
  );
}

function ResilientFigure({
  src,
  alt,
  caption,
  aspectClass = 'aspect-video',
}: {
  src: string;
  alt: string;
  caption: string;
  aspectClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="h-full flex flex-col">
      <div
        className={`relative w-full ${aspectClass} lg:h-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-slate-200">
            <MapPin className="w-8 h-8 text-blue-950 mb-2" />
            <p className="text-sm font-medium text-slate-800">{alt}</p>
          </div>
        )}
      </div>
      <figcaption className="mt-2.5 text-xs text-slate-500">{caption}</figcaption>
    </figure>
  );
}

function StatusCell({ status }: { status: DataSourceRow['status'] }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      {status}
    </span>
  );
}

export function PresentationSectionView({
  sectionId,
  showPresenterNotes,
  onNavigateSection,
}: PresentationSectionsProps) {
  const [selectionFilter, setSelectionFilter] = useState<'Todas' | DataSourceRow['selection']>('Todas');
  const [activePipelineIndex, setActivePipelineIndex] = useState(0);
  const [pandemicMode, setPandemicMode] = useState<'completa' | 'sin_pandemia'>('completa');

  if (sectionId === 'portada') {
    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="portada" />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 bg-white border border-slate-200 rounded-xl p-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>{PROJECT_INFO.courseTag}</span>
                <span aria-hidden="true">·</span>
                <span>{PROJECT_INFO.location}</span>
              </div>

              <h1 className="text-3xl lg:text-5xl font-serif font-semibold tracking-tight text-slate-950 leading-[1.12] text-balance">
                {PROJECT_INFO.title}
              </h1>

              <div className="border-y border-slate-200 py-5">
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Pregunta central de investigación
                </p>
                <p className="text-lg lg:text-xl font-serif italic text-slate-800 leading-relaxed">
                  «{PROJECT_INFO.centralQuestion}»
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Integrantes del equipo
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {PROJECT_INFO.members.map((member) => (
                    <div
                      key={member.name}
                      className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/70"
                    >
                      <p className="text-sm font-medium text-slate-900">{member.name}</p>
                      <p className="text-xs text-slate-500">{member.role}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateSection('colab')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-950 text-white text-sm font-medium hover:bg-blue-900 transition-colors whitespace-nowrap"
                >
                  Ver resultados reales
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('contextualizacion')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Recorrido paso a paso
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ResilientFigure
              src="/src/assets/images/medellin_territorial_cover_1796402913169.jpg"
              alt="Cartografía territorial del Valle de Aburrá y comunas de Medellín"
              caption="Fig. 1 — Representación territorial de Medellín para el cruce espacial de colegios y comunas."
              aspectClass="aspect-[16/10]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Registros ICFES</p>
            <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-slate-950">
              7,11 M
            </p>
            <p className="mt-1 text-xs text-slate-600">51 columnas · 2010–2022</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Sedes georreferenciadas</p>
            <p className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-slate-950">
              792
            </p>
            <p className="mt-1 text-xs text-slate-600">Directorio MEData Medellín</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Enfoque analítico</p>
            <p className="mt-1.5 text-xl font-serif font-semibold text-slate-950">
              ML Supervisado
            </p>
            <p className="mt-1 text-xs text-slate-600">Tablas, gráficos y mapas</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-xs text-slate-500">Llave de integración</p>
            <p className="mt-1.5 text-xl font-mono font-semibold text-slate-950">
              Código DANE
            </p>
            <p className="mt-1 text-xs text-slate-600">Cruce institucional único</p>
          </div>
        </div>
      </section>
    );
  }

  if (sectionId === 'contextualizacion') {
    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="contextualizacion" />}

        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-mono text-slate-500">
              01 · Contextualización · El para qué del proyecto
            </p>
            <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
              Más allá del nivel socioeconómico
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Identificar por qué comunas o colegios con condiciones idénticas obtienen
              resultados considerablemente distintos en las pruebas Saber 11.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            {CONTEXT_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="border border-slate-200 rounded-xl p-6 bg-slate-50/50 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <span className="font-mono text-xs font-semibold text-blue-950">
                    Eje {pillar.index}
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
                <p className="pt-3 border-t border-slate-200 text-xs text-slate-500">
                  {pillar.impact}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (sectionId === 'objetivos') {
    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="objetivos" />}

        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-8">
          <div className="space-y-2 max-w-3xl">
            <p className="text-xs font-mono text-slate-500">
              02 · Objetivos y metas · Objetivación del sistema
            </p>
            <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
              Sistema analítico estadístico y de IA
            </h2>
          </div>

          <div className="border-y border-slate-200 py-6">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Objetivo general
            </p>
            <p className="text-xl lg:text-2xl font-serif text-slate-900 leading-relaxed max-w-4xl">
              Construir un sistema estadístico y de aprendizaje automático que estime el puntaje
              esperado y la tendencia de Saber 11 por comuna en Medellín.
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500">
              Objetivos específicos y métricas de salida
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SPECIFIC_OBJECTIVES.map((obj) => (
                <div
                  key={obj.number}
                  className="border border-slate-200 rounded-xl p-6 bg-white flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <span className="font-mono text-xs text-blue-950 font-semibold tabular-nums">
                      Objetivo {obj.number}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-900">
                      {obj.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {obj.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-[11px] text-slate-500 mb-0.5">Formulación operativa</p>
                    <p className="font-mono text-xs text-slate-800">{obj.metricFocus}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (sectionId === 'datos') {
    const filteredSources =
      selectionFilter === 'Todas'
        ? DATA_SOURCES
        : DATA_SOURCES.filter((row) => row.selection === selectionFilter);

    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="datos" />}

        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500">
                03 · Arquitectura de datos · Corte histórico hasta 2022
              </p>
              <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
                Bases de datos e insumos verificados
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {(
                ['Todas', 'Seleccionada en el modelo', 'Excluida por depuración'] as const
              ).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectionFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    selectionFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/70 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-950">
              <Filter className="w-3.5 h-3.5 shrink-0" />
              <span>{DATA_SELECTION_NARRATIVE.headline}</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              {DATA_SELECTION_NARRATIVE.summary}
            </p>
            <p className="text-sm text-slate-900 font-medium leading-relaxed pt-2 border-t border-slate-200">
              {DATA_SELECTION_NARRATIVE.decision}
            </p>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600">
                    Fuente de datos
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600">
                    Aporte al proyecto
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600">
                    Detalle técnico y depuración
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600">
                    Uso en Colab
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold text-slate-600 text-right">
                    Estado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSources.map((row) => (
                  <tr
                    key={row.source}
                    className={`transition-colors ${
                      row.selection === 'Seleccionada en el modelo'
                        ? 'bg-blue-50/20 hover:bg-blue-50/40'
                        : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3.5 px-4 text-sm font-medium text-slate-900 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <Database className="w-4 h-4 text-slate-400 shrink-0" />
                        {row.source}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-sm text-slate-700 tabular-nums">
                      {row.contribution}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-md leading-relaxed">
                      {row.detail}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          row.selection === 'Seleccionada en el modelo'
                            ? 'text-blue-950'
                            : 'text-slate-500'
                        }
                      >
                        {row.selection}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <StatusCell status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  if (sectionId === 'metodologia') {
    const activeStage = PIPELINE_STAGES[activePipelineIndex];

    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="metodologia" />}

        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-mono text-slate-500">
                04 · Pipeline metodológico · Cómo funciona el sistema
              </p>
              <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
                Flujo de trabajo y modelos de IA
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">
                Modelos de Machine Learning supervisado orientados a tablas, gráficos y mapas
                explicativos.
              </p>
              <div className="border-y border-slate-200 py-3.5 flex flex-wrap items-center gap-3 text-sm">
                <span className="font-semibold text-slate-900">Alcance técnico claro:</span>
                <span className="text-slate-600">
                  No es un Chatbot / LLM. Es modelado tabular, territorial y probabilístico reproducible en Python (Google Colab).
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ResilientFigure
                src="/src/assets/images/saber_pipeline_schematic_1796402914155.jpg"
                alt="Esquema arquitectónico de capas de datos agregadas por territorio"
                caption="Fig. 2 — Transformación de microdatos ICFES y MEData hacia agregados territoriales por comuna."
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500">
              Selecciona una etapa para explicar su funcionamiento técnico
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PIPELINE_STAGES.map((stage, idx) => {
                const isSelected = idx === activePipelineIndex;
                return (
                  <button
                    key={stage.step}
                    type="button"
                    onClick={() => setActivePipelineIndex(idx)}
                    className={`p-4 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'border-blue-950 bg-blue-950 text-white'
                        : 'border-slate-200 bg-slate-50/60 text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <p
                      className={`font-mono text-xs tabular-nums mb-1 ${
                        isSelected ? 'text-blue-200' : 'text-slate-500'
                      }`}
                    >
                      Etapa {stage.step}
                    </p>
                    <p className="text-base font-semibold">{stage.title}</p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        isSelected ? 'text-blue-100' : 'text-slate-600'
                      }`}
                    >
                      {stage.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/70 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">
                  Funcionamiento en Colab · Etapa {activeStage.step} ({activeStage.title})
                </p>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {activeStage.technicalMechanism}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">
                  Para qué sirve esta etapa
                </p>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {activeStage.purpose}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (sectionId === 'estado') {
    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="estado" />}

        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-mono text-slate-500">
              05 · Estado del proyecto
            </p>
            <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
              Reporte de avances e hitos alcanzados
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium text-slate-500">
                Hitos completados
              </p>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl">
                {PROJECT_MILESTONES.map((milestone) => (
                  <div key={milestone.title} className="p-5 flex items-start gap-3.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">
                        {milestone.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 border border-slate-200 rounded-xl p-6 bg-slate-50/70 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-medium text-blue-950">
                  Próxima entrega e integración en Colab
                </p>
                <h3 className="text-xl font-serif font-semibold text-slate-900">
                  Descarga histórica, modelos base e interacción por comuna
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Descarga del histórico local completa, entrenamiento de modelos base
                  (Random Forest, Regresión Lineal y Regresión Logística) e interacción inicial
                  por comuna directamente verificable desde el cuaderno de Google Colab.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateSection('colab')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-950 text-white text-sm font-medium hover:bg-blue-900 transition-colors whitespace-nowrap"
              >
                Ver integración con Colab
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (sectionId === 'riesgos') {
    return (
      <section className="space-y-8">
        {showPresenterNotes && <PresenterCallout sectionId="riesgos" />}

        <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono text-slate-500">
                06 · Matriz de riesgos
              </p>
              <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
                Desafíos técnicos y mitigación
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setPandemicMode('completa')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  pandemicMode === 'completa'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Serie completa (2010–2022)
              </button>
              <button
                type="button"
                onClick={() => setPandemicMode('sin_pandemia')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  pandemicMode === 'sin_pandemia'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Excluyendo 2020–2021
              </button>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/70">
            <p className="text-xs font-medium text-slate-500 mb-1">
              Simulación de criterio de serie temporal activo
            </p>
            <p className="text-sm text-slate-800">
              {pandemicMode === 'completa'
                ? 'Evaluando la serie completa 2010–2022: conserva el choque estructural de 2020–2021 para medir resiliencia educativa por comuna.'
                : 'Evaluando la serie filtrada sin 2020–2021: aísla la tendencia estructural regular evitando distorsiones atípicas de virtualidad y calendario.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {RISK_MATRIX.map((risk) => (
              <div
                key={risk.title}
                className="border border-slate-200 rounded-xl p-6 space-y-4 bg-white"
              >
                <div className="flex items-center gap-2 text-amber-700">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <h3 className="text-base font-semibold text-slate-900">{risk.title}</h3>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">Riesgo identificado</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{risk.challenge}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <p className="text-xs font-medium text-emerald-800">Estrategia de mitigación</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{risk.mitigation}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-y border-slate-200 py-4">
            <p className="text-sm text-slate-700">
              <strong className="font-semibold text-slate-900">Nota metodológica:</strong> el
              modelo mide asociación explicativa y descriptiva, no relaciones de causalidad directa.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      {showPresenterNotes && <PresenterCallout sectionId="diferenciacion" />}

      <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono text-slate-500">
            07 · Diferenciación y cierre
          </p>
          <h2 className="text-2xl lg:text-4xl font-serif font-semibold text-slate-950 text-balance">
            Antecedentes y propuesta de valor
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-slate-200 rounded-xl p-6 bg-slate-50/70 space-y-3">
            <p className="text-xs font-medium text-slate-500">
              Antecedente existente
            </p>
            <h3 className="text-xl font-serif font-semibold text-slate-900">
              Modelo Nacional GNN-TimeSeries
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Predicción macro mediante redes neuronales de grafos a escala nacional. Alta
              complejidad arquitectónica orientada a patrones agregados del país.
            </p>
          </div>

          <div className="border border-blue-950/20 rounded-xl p-6 bg-blue-50/40 space-y-3">
            <p className="text-xs font-medium text-blue-950">
              Nuestra propuesta · Equipo 3
            </p>
            <h3 className="text-xl font-serif font-semibold text-slate-950">
              Enfoque Territorial Medellín
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Modelos interpretables centrados en la discrepancia entre lo observado y lo esperado
              por comuna, facilitando la lectura directa para decisiones educativas locales.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-2xl font-serif font-semibold text-slate-950">
              ¿Preguntas o comentarios?
            </h3>
            <p className="text-sm text-slate-600">
              Equipo 3 · Definición de Proyecto de Inteligencia Artificial · Medellín, Colombia
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('colab')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-950 text-white text-sm font-medium hover:bg-blue-900 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <Layers className="w-4 h-4" />
            Explorar resultados de Colab
          </button>
        </div>
      </div>
    </section>
  );
}
