export interface TeamMember {
  name: string;
  role: string;
}

export interface DataSourceRow {
  source: string;
  contribution: string;
  status: 'Verificada';
  selection: 'Seleccionada en el modelo' | 'Excluida por depuración';
  detail: string;
}

export interface PipelineStage {
  step: string;
  title: string;
  summary: string;
  technicalMechanism: string;
  purpose: string;
}

export interface RiskItem {
  title: string;
  challenge: string;
  mitigation: string;
}

export interface SectionMeta {
  id: string;
  indexLabel: string;
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  presenterNote: string;
}

export const COLAB_NOTEBOOK_URL =
  'https://colab.research.google.com/drive/1AoOCKLKGSgQpVHHsrXfm5XkAhipo7RjY?usp=sharing';

export const COLAB_NOTEBOOK_ID = '1AoOCKLKGSgQpVHHsrXfm5XkAhipo7RjY';

export const PROJECT_INFO = {
  courseTag: 'Proyecto final de IA · Equipo 3',
  title: 'Análisis y Predicción Territorial del Rendimiento en Saber 11',
  centralQuestion:
    '¿Qué explica las diferencias entre comunas y colegios de Medellín con contextos socioeconómicos similares?',
  location: 'Medellín, Colombia',
  members: [
    { name: 'Felipe Orozco Vargas', role: 'Integrante · Equipo 3' },
    { name: 'Sebastián Jiménez Mena', role: 'Integrante · Equipo 3' },
    { name: 'Julian Calle', role: 'Integrante · Equipo 3' },
  ] satisfies TeamMember[],
};

export const SECTIONS: SectionMeta[] = [
  {
    id: 'portada',
    indexLabel: '00',
    shortTitle: 'Inicio y Pregunta',
    fullTitle: 'Análisis y Predicción Territorial del Rendimiento en Saber 11',
    subtitle: 'Proyecto final de IA · Equipo 3 · Medellín, Colombia',
    presenterNote:
      'Presenta el problema central: no basta con mirar el estrato o nivel socioeconómico; buscamos explicar por qué territorios comparables de Medellín logran resultados académicos distintos.',
  },
  {
    id: 'contextualizacion',
    indexLabel: '01',
    shortTitle: 'Por qué importa',
    fullTitle: 'Más allá del nivel socioeconómico',
    subtitle: 'Por qué importa analizar el territorio y el para qué del proyecto',
    presenterNote:
      'Explica el propósito práctico: detectar brechas no obvias entre comunas para focalizar mejor los recursos e inversiones educativas en Medellín y su área metropolitana.',
  },
  {
    id: 'objetivos',
    indexLabel: '02',
    shortTitle: 'Objetivos y Metas',
    fullTitle: 'Sistema analítico estadístico y de IA',
    subtitle: 'Objetivación del alcance general y los tres ejes específicos',
    presenterNote:
      'Enfatiza la objetivación del proyecto: estimar el puntaje esperado por comuna, medir si está por encima o por debajo de lo esperado, analizar tendencias y calcular probabilidades.',
  },
  {
    id: 'datos',
    indexLabel: '03',
    shortTitle: 'Datos (hasta 2022)',
    fullTitle: 'Bases de datos e insumos verificados',
    subtitle: 'Fuentes oficiales, cobertura histórica hasta 2022 y depuración',
    presenterNote:
      'Muestra de dónde salen los datos reales: todas las fuentes fueron verificadas y se eligió el núcleo ICFES + MEData hasta 2022 para evitar sobrecarga por depuración.',
  },
  {
    id: 'metodologia',
    indexLabel: '04',
    shortTitle: 'Cómo funciona',
    fullTitle: 'Flujo de trabajo y modelos de IA',
    subtitle: 'Cómo funciona paso a paso el sistema supervisado en Colab',
    presenterNote:
      'Aclara que es Machine Learning supervisado clásico e interpretable (Random Forest, Regresión Lineal y Logística) orientado a tablas, gráficos y mapas, no un Chatbot ni LLM.',
  },
  {
    id: 'estado',
    indexLabel: '05',
    shortTitle: 'Avances',
    fullTitle: 'Reporte de avances e hitos alcanzados',
    subtitle: 'Progreso ejecutado y ruta hacia la siguiente entrega',
    presenterNote:
      'Resume lo que ya está consolidado (fuentes verificadas, script de enlace por código DANE y revisión de antecedentes) frente al entrenamiento e interacción por comuna.',
  },
  {
    id: 'riesgos',
    indexLabel: '06',
    shortTitle: 'Riesgos y Cuidado',
    fullTitle: 'Desafíos técnicos y mitigación',
    subtitle: 'Control de atipicidad, limpieza de llaves DANE e interpretabilidad',
    presenterNote:
      'Destaca el rigor científico: evaluación con y sin años de pandemia (2020–2021), prevención de sobreajuste y claridad en que el modelo mide asociación, no causalidad directa.',
  },
  {
    id: 'diferenciacion',
    indexLabel: '07',
    shortTitle: 'Nuestra Propuesta',
    fullTitle: 'Antecedentes y propuesta de valor',
    subtitle: 'Comparativa frente al modelo nacional GNN-TimeSeries',
    presenterNote:
      'Cierra mostrando por qué un enfoque territorial interpretable para Medellín aporta mayor utilidad práctica para la toma de decisiones locales que una red macro nacional.',
  },
  {
    id: 'colab',
    indexLabel: '08',
    shortTitle: 'Resultados',
    fullTitle: 'Resultados Reales por Comuna',
    subtitle: 'Hallazgos del modelo en Medellín y gráficas generadas en Google Colab',
    presenterNote:
      'Muestra al público el ranking real de comunas, las gráficas generadas en Colab y permite abrir el modo técnico para revisar las celdas de Python si alguien lo solicita.',
  },
];

export const CONTEXT_PILLARS = [
  {
    index: 'A',
    title: 'Lo no obvio del rendimiento',
    description:
      'Identificar los factores institucionales y territoriales que explican las diferencias en el desempeño educativo cuando el contexto socioeconómico es equivalente.',
    impact: 'Supera explicaciones simplistas basadas únicamente en estrato o ingreso.',
  },
  {
    index: 'B',
    title: 'Focalización de recursos',
    description:
      'Detectar comunas y sedes con tendencia sostenida a la baja o por debajo de su puntaje esperado para priorizar inversiones y apoyos educativos eficientes.',
    impact: 'Convierte datos históricos en decisiones concretas de política educativa.',
  },
  {
    index: 'C',
    title: 'Impacto escalable',
    description:
      'Arquitectura analítica diseñada inicialmente para las comunas de Medellín y su área metropolitana, con metodología reproducible en cualquier región del país.',
    impact: 'Pipeline replicable gracias al estándar nacional de códigos DANE.',
  },
];

export const SPECIFIC_OBJECTIVES = [
  {
    number: '01',
    title: 'Evaluación de desempeño',
    description:
      'Identificación de comunas por encima o por debajo de su valor esperado según su perfil socioeconómico e histórico.',
    metricFocus: 'Brecha = Puntaje Observado − Puntaje Esperado',
  },
  {
    number: '02',
    title: 'Análisis temporal',
    description:
      'Detección de comunas con mejora sostenida o señales claras de deterioro a lo largo de la serie histórica.',
    metricFocus: 'Pendiente interanual y estabilidad pre/post 2020–2021',
  },
  {
    number: '03',
    title: 'Estimación probabilística',
    description:
      'Cálculo de la probabilidad de que una comuna supere umbrales promedio establecidos en el siguiente periodo.',
    metricFocus: 'P(Puntaje > Umbral) mediante clasificación logística',
  },
];

export const DATA_SELECTION_NARRATIVE = {
  headline: 'Criterio de selección y gran depuración de datos (Corte histórico hasta 2022)',
  summary:
    'Las cinco fuentes oficiales fueron auditadas y verificadas en su totalidad. Sin embargo, aunque los insumos complementarios resultaban valiosos como contexto, integrarlos simultáneamente en un mismo flujo de entrenamiento sobrecargaba la arquitectura del modelo con redundancia dimensional, esquemas heterogéneos y vacíos históricos que exigían una gran depuración manual y computacional.',
  decision:
    'Por rigor metodológico y parsimonia, se seleccionó el núcleo consolidado del cuaderno de Colab (Resultados Saber 11 ICFES + Directorio Territorial MEData), el cual cubre una serie histórica limpia y consistente hasta el año 2022.',
};

export const DATA_SOURCES: DataSourceRow[] = [
  {
    source: 'Resultados Saber 11 (ICFES)',
    contribution: 'Histórico 2010–2022 con 7,11 millones de filas nacionales (450.742 en Medellín) y 51 columnas',
    status: 'Verificada',
    selection: 'Seleccionada en el modelo',
    detail:
      'Base troncal elegida en el cuaderno de Colab: puntajes globales, variables socioeconómicas del hogar y código DANE hasta el corte 2022.',
  },
  {
    source: 'Directorio de Colegios (MEData)',
    contribution: 'Ubicación espacial: comuna, barrio y sector (792 sedes en Medellín)',
    status: 'Verificada',
    selection: 'Seleccionada en el modelo',
    detail:
      'Llave territorial seleccionada para mapear cada establecimiento educativo hacia las 16 comunas y 5 corregimientos de Medellín.',
  },
  {
    source: 'Calidad Educativa (ISCE 2019)',
    contribution: 'Indicadores institucionales de calidad educativa',
    status: 'Verificada',
    selection: 'Excluida por depuración',
    detail:
      'Fuente verificada y útil conceptualmente, pero excluida de la versión final porque su serie discontinua sobrecargaba el cruce longitudinal hasta 2022.',
  },
  {
    source: 'Histórico Medellín (datos.gov.co)',
    contribution: 'Desglose por establecimiento educativo local',
    status: 'Verificada',
    selection: 'Excluida por depuración',
    detail:
      'Insumo verificado cuya información se solapaba con el microdato oficial del ICFES; incorporarlo exigía una gran depuración por duplicidad de registros.',
  },
  {
    source: 'Indicadores Socioeconómicos',
    contribution: 'Variables de contexto para comparativa territorial',
    status: 'Verificada',
    selection: 'Excluida por depuración',
    detail:
      'Variables verificadas que aportaban contexto macro, pero su fusión directa sobrecargaba el pipeline y requería una depuración exhaustiva frente a los atributos socioeconómicos ya presentes en el ICFES hasta 2022.',
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    step: '01',
    title: 'Integración',
    summary: 'Cruce por código DANE entre ICFES y MEData.',
    technicalMechanism:
      'Normalización de identificadores DANE institucionales para enlazar los resultados individuales del Saber 11 con las 792 sedes georreferenciadas en Medellín.',
    purpose: 'Asegura que cada estudiante quede asignado con exactitud a su comuna, barrio y sector.',
  },
  {
    step: '02',
    title: 'Agregación',
    summary: 'Promedios, dispersión y recuento por comuna/año.',
    technicalMechanism:
      'Construcción de paneles territoriales por comuna y periodo anual calculando media, desviación estándar, mediana, cuartiles y volumen de evaluados.',
    purpose: 'Transforma millones de registros individuales en una serie territorial comparable en el tiempo.',
  },
  {
    step: '03',
    title: 'Modelado',
    summary: 'Random Forest, Regresión Lineal y Logística.',
    technicalMechanism:
      'Regresión Lineal y Random Forest para estimar el puntaje esperado y su residual; Regresión Logística para estimar la probabilidad de superar el umbral.',
    purpose: 'Combina capacidad predictiva no lineal con explicabilidad directa de variables.',
  },
  {
    step: '04',
    title: 'Validación',
    summary: 'Entrenamiento temporal estricto sin azar.',
    technicalMechanism:
      'Partición cronológica (entrenar en años pasados y validar en periodos futuros) evitando filtración de información futura por división aleatoria.',
    purpose: 'Garantiza que las métricas reflejen capacidad real de pronóstico hacia el siguiente periodo.',
  },
];

export const PROJECT_MILESTONES = [
  {
    title: 'Fuentes oficiales consolidadas',
    description: 'Documentación y enlaces verificados del ICFES y MEData.',
  },
  {
    title: 'Script de integración diseñado',
    description: 'Flujo de enlace listo por código DANE institucional.',
  },
  {
    title: 'Antecedente nacional revisado',
    description: 'Análisis del modelo spatiotemporal GNN-TimeSeries como marco de contraste.',
  },
];

export const RISK_MATRIX: RiskItem[] = [
  {
    title: 'Efecto pandemia',
    challenge: 'Atipicidad marcada en los resultados y cobertura durante los años 2020–2021.',
    mitigation: 'Se analiza la serie histórica con y sin estos años para evitar sesgos en la tendencia territorial.',
  },
  {
    title: 'Cruce de fuentes',
    challenge: 'Nombres institucionales heterogéneos y códigos DANE dispares entre bases oficiales.',
    mitigation: 'Proceso riguroso de limpieza, estandarización de llaves y validación de sedes antes de agregar.',
  },
  {
    title: 'Sobreajuste (Overfitting)',
    challenge: 'Modelos excesivamente complejos que memorizan ruido histórico en series comunales cortas.',
    mitigation: 'Redes complejas limitadas; prioridad a Random Forest, modelos lineales e interpretabilidad.',
  },
];
