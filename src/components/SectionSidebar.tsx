import { ChevronLeft, ChevronRight, BookOpen, ExternalLink } from 'lucide-react';
import { COLAB_NOTEBOOK_URL, SECTIONS, type SectionMeta } from '../data/presentationData';

interface SectionSidebarProps {
  activeSectionId: string;
  onSelectSection: (id: string) => void;
  showPresenterNotes: boolean;
  onTogglePresenterNotes: () => void;
  viewMode: 'single' | 'all';
  onChangeViewMode: (mode: 'single' | 'all') => void;
  hasColabLoaded: boolean;
}

export function SectionSidebar({
  activeSectionId,
  onSelectSection,
  showPresenterNotes,
  onTogglePresenterNotes,
  viewMode,
  onChangeViewMode,
  hasColabLoaded,
}: SectionSidebarProps) {
  const activeIndex = SECTIONS.findIndex((s) => s.id === activeSectionId);
  const prevSection: SectionMeta | undefined = activeIndex > 0 ? SECTIONS[activeIndex - 1] : undefined;
  const nextSection: SectionMeta | undefined =
    activeIndex >= 0 && activeIndex < SECTIONS.length - 1 ? SECTIONS[activeIndex + 1] : undefined;

  return (
    <aside className="w-full lg:w-[272px] shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white flex flex-col justify-between">
      <div className="p-5 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Modo de lectura
          </p>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => onChangeViewMode('single')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'single'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Por sección
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Documento completo
            </button>
          </div>
        </div>

        <nav aria-label="Secciones de la presentación" className="space-y-1">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Índice temático
          </p>
          {SECTIONS.map((section) => {
            const isActive = section.id === activeSectionId;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${
                  isActive
                    ? 'bg-blue-950 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isActive ? 'text-blue-200' : 'text-slate-400'
                    }`}
                  >
                    {section.indexLabel}
                  </span>
                  <span className="text-sm font-medium truncate">
                    {section.shortTitle}
                  </span>
                </div>
                {section.id === 'colab' && hasColabLoaded && (
                  <span
                    className={`text-[11px] font-mono shrink-0 ${
                      isActive ? 'text-blue-200' : 'text-emerald-700'
                    }`}
                  >
                    Cargado
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-200 space-y-3">
          <button
            type="button"
            onClick={onTogglePresenterNotes}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
              showPresenterNotes
                ? 'border-blue-900/20 bg-blue-50/70 text-blue-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              Guía para explicar
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {showPresenterNotes ? 'Visible' : 'Oculta'}
            </span>
          </button>

          <a
            href={COLAB_NOTEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <span className="whitespace-nowrap">Abrir cuaderno en Colab</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
        </div>
      </div>

      {viewMode === 'single' && (
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!prevSection}
            onClick={() => prevSection && onSelectSection(prevSection.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {activeIndex + 1} / {SECTIONS.length}
          </span>
          <button
            type="button"
            disabled={!nextSection}
            onClick={() => nextSection && onSelectSection(nextSection.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-950 text-xs font-medium text-white hover:bg-blue-900 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            Siguiente
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </aside>
  );
}
