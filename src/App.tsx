import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { SECTIONS } from './data/presentationData';
import { SectionSidebar } from './components/SectionSidebar';
import { PresentationSectionView } from './components/PresentationSections';
import { ColabWorkspace } from './components/ColabWorkspace';
import {
  extractCommuneResultsFromNotebook,
  parseIpynb,
  type CommuneResultRow,
  type ParsedNotebook,
} from './utils/notebookParser';

const HEADER_LINKS = [
  { id: 'contextualizacion', label: 'Por qué importa' },
  { id: 'objetivos', label: 'Objetivos' },
  { id: 'datos', label: 'Datos' },
  { id: 'metodologia', label: 'Cómo funciona' },
  { id: 'colab', label: 'Resultados' },
] as const;

export default function App() {
  const [activeSectionId, setActiveSectionId] = useState<string>('portada');
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single');
  const [showPresenterNotes, setShowPresenterNotes] = useState<boolean>(false);
  const [presentationMode, setPresentationMode] = useState<boolean>(false);
  const [notebook, setNotebook] = useState<ParsedNotebook | null>(null);
  const [communeResults, setCommuneResults] = useState<CommuneResultRow[]>([]);

  useEffect(() => {
    let active = true;

    async function loadInitialNotebook() {
      try {
        const res = await fetch('/api/colab/fetch');
        if (res.ok) {
          const data = await res.json();
          if (active && data?.ok && data?.notebook) {
            const parsed = parseIpynb(data.notebook, 'Proyecto_IA.ipynb');
            setNotebook(parsed);
            const extracted = extractCommuneResultsFromNotebook(parsed);
            if (extracted.length > 0) setCommuneResults(extracted);
            return;
          }
        }
      } catch {
        // Fallback to static bundled notebook (e.g. Vercel static deploy)
      }

      try {
        const staticRes = await fetch('/Proyecto_IA.ipynb');
        if (!staticRes.ok) return;
        const rawNotebook = await staticRes.json();
        if (!active || !rawNotebook) return;
        const parsed = parseIpynb(rawNotebook, 'Proyecto_IA.ipynb');
        setNotebook(parsed);
        const extracted = extractCommuneResultsFromNotebook(parsed);
        if (extracted.length > 0) setCommuneResults(extracted);
      } catch {
        // Ignore if unavailable
      }
    }

    void loadInitialNotebook();
    return () => {
      active = false;
    };
  }, []);

  const activeIndex = SECTIONS.findIndex((s) => s.id === activeSectionId);

  const handleSelectSection = useCallback(
    (id: string) => {
      setActiveSectionId(id);
      if (viewMode === 'all') {
        const el = document.getElementById(`section-${id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [viewMode]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (viewMode !== 'single' && !presentationMode) return;

      if (e.key === 'ArrowRight' && activeIndex < SECTIONS.length - 1) {
        e.preventDefault();
        handleSelectSection(SECTIONS[activeIndex + 1].id);
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        e.preventDefault();
        handleSelectSection(SECTIONS[activeIndex - 1].id);
      } else if (e.key === 'Escape' && presentationMode) {
        setPresentationMode(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, handleSelectSection, presentationMode, viewMode]);

  const hasColabLoaded = notebook !== null || communeResults.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleSelectSection('portada')}
          className="text-lg font-serif font-semibold tracking-tight text-slate-950 whitespace-nowrap shrink-0 hover:text-blue-950 transition-colors"
        >
          Saber 11 · Medellín
        </button>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {HEADER_LINKS.map((link) => {
            const isCurrent = activeSectionId === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleSelectSection(link.id)}
                className={`whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b ${
                  isCurrent
                    ? 'text-slate-950 border-blue-950'
                    : 'border-transparent hover:text-slate-950 hover:border-slate-300'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => {
              setPresentationMode((prev) => !prev);
              if (!presentationMode && viewMode === 'all') {
                setViewMode('single');
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-950 text-white text-xs font-medium hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0"
          >
            {presentationMode ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                Salir exposición
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                Modo exposición
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {!presentationMode && (
          <SectionSidebar
            activeSectionId={activeSectionId}
            onSelectSection={handleSelectSection}
            showPresenterNotes={showPresenterNotes}
            onTogglePresenterNotes={() => setShowPresenterNotes((v) => !v)}
            viewMode={viewMode}
            onChangeViewMode={(mode) => setViewMode(mode)}
            hasColabLoaded={hasColabLoaded}
          />
        )}

        <main className="flex-1 min-w-0">
          <div className="max-w-[1140px] mx-auto px-5 sm:px-8 py-8 space-y-10">
            {presentationMode && (
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="font-mono tabular-nums text-slate-800 font-semibold">
                    Sección {SECTIONS[activeIndex]?.indexLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{SECTIONS[activeIndex]?.subtitle}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeIndex <= 0}
                    onClick={() => handleSelectSection(SECTIONS[activeIndex - 1].id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Anterior
                  </button>
                  <span className="font-mono text-xs tabular-nums text-slate-500 px-2">
                    {activeIndex + 1} / {SECTIONS.length}
                  </span>
                  <button
                    type="button"
                    disabled={activeIndex >= SECTIONS.length - 1}
                    onClick={() => handleSelectSection(SECTIONS[activeIndex + 1].id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-950 text-white text-xs font-medium hover:bg-blue-900 disabled:opacity-40"
                  >
                    Siguiente
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {viewMode === 'single' || presentationMode ? (
              <div className="space-y-8">
                {activeSectionId === 'colab' ? (
                  <ColabWorkspace
                    showPresenterNotes={showPresenterNotes}
                    notebook={notebook}
                    onNotebookLoaded={setNotebook}
                    communeResults={communeResults}
                    onCommuneResultsLoaded={setCommuneResults}
                  />
                ) : (
                  <PresentationSectionView
                    sectionId={activeSectionId}
                    showPresenterNotes={showPresenterNotes}
                    onNavigateSection={handleSelectSection}
                  />
                )}

                <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200">
                  {activeIndex > 0 ? (
                    <button
                      type="button"
                      onClick={() => handleSelectSection(SECTIONS[activeIndex - 1].id)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 shrink-0" />
                      <span>Anterior: {SECTIONS[activeIndex - 1].shortTitle}</span>
                    </button>
                  ) : (
                    <div />
                  )}

                  {activeIndex < SECTIONS.length - 1 && (
                    <button
                      type="button"
                      onClick={() => handleSelectSection(SECTIONS[activeIndex + 1].id)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-950 text-white text-xs sm:text-sm font-medium hover:bg-blue-900 transition-colors"
                    >
                      <span>Siguiente: {SECTIONS[activeIndex + 1].shortTitle}</span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-12">
                {SECTIONS.map((sec) => (
                  <div key={sec.id} id={`section-${sec.id}`} className="scroll-mt-20">
                    {sec.id === 'colab' ? (
                      <ColabWorkspace
                        showPresenterNotes={showPresenterNotes}
                        notebook={notebook}
                        onNotebookLoaded={setNotebook}
                        communeResults={communeResults}
                        onCommuneResultsLoaded={setCommuneResults}
                      />
                    ) : (
                      <PresentationSectionView
                        sectionId={sec.id}
                        showPresenterNotes={showPresenterNotes}
                        onNavigateSection={handleSelectSection}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span>
          Análisis y Predicción Territorial del Rendimiento en Saber 11 · Equipo 3 · Medellín, Colombia
        </span>
        <span>Usa las flechas ← y → para avanzar entre secciones</span>
      </footer>
    </div>
  );
}
