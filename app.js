const STORAGE_KEY = 'presupuesto_pro_v3';
const SCHEMA_VERSION = 4;

// Solo sugerencias genéricas (NO se precargan ni traen montos fijos)
const SUGERENCIAS_GASTO = [
  { nombre: 'Alquiler / Vivienda', grupo: 'necesidad' },
  { nombre: 'Supermercado', grupo: 'necesidad' },
  { nombre: 'Luz', grupo: 'necesidad' },
  { nombre: 'Agua', grupo: 'necesidad' },
  { nombre: 'Internet / Celular', grupo: 'necesidad' },
  { nombre: 'Transporte', grupo: 'necesidad' },
  { nombre: 'Deudas / Préstamos', grupo: 'necesidad' },
  { nombre: 'Entretenimiento', grupo: 'deseo' },
  { nombre: 'Ahorro / Emergencia', grupo: 'ahorro' },
  { nombre: 'AFP / ISSS / Renta', grupo: 'deduccion' },
  { nombre: 'Otros', grupo: 'deseo' }
];

const SUGERENCIAS_INGRESO = [
  'Salario mensual',
  'Bonos / Comisiones',
  'Ingresos extra',
  'Reembolsos / Otros'
];

const SUGERENCIAS_DESCRIPCION = [
  'Salario mensual',
  'Recibo de luz',
  'Recibo de agua',
  'Recibo de internet',
  'Pago de alquiler',
  'Supermercado',
  'Descuento AFP',
  'Descuento ISSS',
  'Retención de Renta',
  'Pago de préstamo',
  'Transporte'
];

const ETIQUETA_GRUPO = {
  necesidad: 'Necesidades (50%)',
  deseo: 'Deseos (30%)',
  ahorro: 'Ahorro (20%)',
  deduccion: 'Descuento de ley'
};

// Referencias DOM
const btnMesAnterior = document.getElementById('btn-mes-anterior');
const btnMesSiguiente = document.getElementById('btn-mes-siguiente');
const btnMesHoy = document.getElementById('btn-mes-hoy');
const mesActualLabel = document.getElementById('mes-actual-label');

const menuOpcionesExtras = document.getElementById('menu-opciones-extras');
const btnExportarCsv = document.getElementById('btn-exportar-csv');
const btnExportarCsvMes = document.getElementById('btn-exportar-csv-mes');
const btnExportarJson = document.getElementById('btn-exportar-json');
const inputImportarJson = document.getElementById('input-importar-json');
const btnResetTotal = document.getElementById('btn-reset-total');

const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

const kpiIngresos = document.getElementById('kpi-ingresos');
const kpiGastos = document.getElementById('kpi-gastos');
const kpiBalance = document.getElementById('kpi-balance');
const kpiTasaAhorro = document.getElementById('kpi-tasa-ahorro');
const kpiDiffPresupuesto = document.getElementById('kpi-diff-presupuesto');
const kpiTotalPresupuesto = document.getElementById('kpi-total-presupuesto');
const reglaBody = document.getElementById('regla-503020-body');

const canvasCategorias = document.getElementById('chart-categorias');
const msgSinGastosChart = document.getElementById('msg-sin-gastos-chart');
const canvasVsReal = document.getElementById('chart-vs-real');
const msgSinDatosVs = document.getElementById('msg-sin-datos-vs');

const formMovimiento = document.getElementById('form-movimiento');
const movFormTitulo = document.getElementById('mov-form-titulo');
const movEditId = document.getElementById('mov-edit-id');
const movTipo = document.getElementById('mov-tipo');
const movFecha = document.getElementById('mov-fecha');
const movDescripcion = document.getElementById('mov-descripcion');
const movMonto = document.getElementById('mov-monto');
const movCategoria = document.getElementById('mov-categoria');
const movNotas = document.getElementById('mov-notas');
const btnMovSubmit = document.getElementById('btn-mov-submit');
const btnMovCancelar = document.getElementById('btn-mov-cancelar');

const filtroBusqueda = document.getElementById('filtro-busqueda');
const filtroTipo = document.getElementById('filtro-tipo');
const filtroCategoria = document.getElementById('filtro-categoria');
const tbodyMovimientos = document.getElementById('tbody-movimientos');
const msgSinMovimientos = document.getElementById('msg-sin-movimientos');
const contadorMovimientos = document.getElementById('contador-movimientos');
const subtotalFiltrado = document.getElementById('subtotal-filtrado');

const formNuevaCatGasto = document.getElementById('form-nueva-cat-gasto');
const nuevaCatNombre = document.getElementById('nueva-cat-nombre');
const nuevaCatGrupo = document.getElementById('nueva-cat-grupo');
const nuevaCatTope = document.getElementById('nueva-cat-tope');
const boxSugerenciasGasto = document.getElementById('box-sugerencias-gasto');
const chipsSugerenciasGasto = document.getElementById('chips-sugerencias-gasto');
const tbodyPresupuestos = document.getElementById('tbody-presupuestos');
const tfootPresupuestos = document.getElementById('tfoot-presupuestos');
const msgSinPresupuestos = document.getElementById('msg-sin-presupuestos');
const resumenPresupuestosTotales = document.getElementById('resumen-presupuestos-totales');

const formNuevaCatIngreso = document.getElementById('form-nueva-cat-ingreso');
const nuevaCatIngresoNombre = document.getElementById('nueva-cat-ingreso-nombre');
const boxSugerenciasIngreso = document.getElementById('box-sugerencias-ingreso');
const chipsSugerenciasIngreso = document.getElementById('chips-sugerencias-ingreso');
const listaCatIngreso = document.getElementById('lista-cat-ingreso');

const formFijo = document.getElementById('form-fijo');
const fijoDescripcion = document.getElementById('fijo-descripcion');
const fijoMonto = document.getElementById('fijo-monto');
const fijoTipo = document.getElementById('fijo-tipo');
const fijoCategoria = document.getElementById('fijo-categoria');
const fijoDia = document.getElementById('fijo-dia');
const listaFijos = document.getElementById('lista-fijos');
const btnCargarFijos = document.getElementById('btn-cargar-fijos');

const formMeta = document.getElementById('form-meta');
const metaNombre = document.getElementById('meta-nombre');
const metaFecha = document.getElementById('meta-fecha');
const metaObjetivo = document.getElementById('meta-objetivo');
const metaActual = document.getElementById('meta-actual');
const gridMetas = document.getElementById('grid-metas');
const msgSinMetas = document.getElementById('msg-sin-metas');

const dlDescripciones = document.getElementById('datalist-descripciones');
const dlCatMov = document.getElementById('datalist-categorias-mov');
const dlCatFijo = document.getElementById('datalist-categorias-fijo');
const dlSugGasto = document.getElementById('datalist-sugerencias-gasto');
const dlSugIngreso = document.getElementById('datalist-sugerencias-ingreso');

const toastContainer = document.getElementById('toast-container');

let chartCategorias = null;
let chartVsReal = null;
let tabActiva = 'resumen';
let chartsDirty = true;

// Utilidades
function generarId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function escapeHtml(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hoyISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function mesDeFecha(isoDate) {
  return String(isoDate || '').slice(0, 7);
}

function formatearMoneda(valor) {
  const num = Number(valor) || 0;
  return new Intl.NumberFormat('es-SV', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(num);
}

function formatearMesLargo(yyyyMm) {
  const [y, m] = yyyyMm.split('-').map(Number);
  const texto = new Date(y, m - 1, 1).toLocaleDateString('es-SV', { month: 'long', year: 'numeric' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function moverMes(yyyyMm, delta) {
  const [y, m] = yyyyMm.split('-').map(Number);
  const fecha = new Date(y, m - 1 + delta, 1);
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
}

function diasEnMes(yyyyMm) {
  const [y, m] = yyyyMm.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function claveNormalizada(texto) {
  return String(texto || '').trim().toLowerCase();
}

function mostrarToast(mensaje, tipo = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${tipo === 'error' ? 'error' : ''}`;
  el.textContent = mensaje;
  toastContainer.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

function sugerirGrupoPorNombre(nombre) {
  const n = claveNormalizada(nombre);
  const sugerida = SUGERENCIAS_GASTO.find((s) => claveNormalizada(s.nombre) === n);
  if (sugerida) return sugerida.grupo;
  if (/afp|isss|renta|impuesto|deducci/.test(n)) return 'deduccion';
  if (/ahorro|emergencia|meta|fondo|inversi/.test(n)) return 'ahorro';
  if (/entretenimiento|cine|salida|ocio|ropa|suscrip|otro|regalo|viaje/.test(n)) return 'deseo';
  return 'necesidad';
}

// Estado inicial completamente limpio (sin datos ni topes fijos)
function estadoVacio() {
  return {
    version: SCHEMA_VERSION,
    categoriasGasto: [],
    categoriasIngreso: [],
    movimientos: [],
    fijos: [],
    metas: []
  };
}

function sanearEstado(raw) {
  if (!raw || typeof raw !== 'object') return estadoVacio();
  const gruposValidos = new Set(['necesidad', 'deseo', 'ahorro', 'deduccion']);

  const categoriasGasto = Array.isArray(raw.categoriasGasto)
    ? raw.categoriasGasto
        .filter((c) => c && String(c.nombre || '').trim())
        .map((c) => ({
          id: String(c.id || generarId()),
          nombre: String(c.nombre).trim(),
          grupo: gruposValidos.has(c.grupo) ? c.grupo : sugerirGrupoPorNombre(c.nombre),
          tope: Math.max(0, Number(c.tope) || 0)
        }))
    : [];

  const categoriasIngreso = Array.isArray(raw.categoriasIngreso)
    ? raw.categoriasIngreso
        .filter((c) => c && String(c.nombre || '').trim())
        .map((c) => ({
          id: String(c.id || generarId()),
          nombre: String(c.nombre).trim()
        }))
    : [];

  const movimientos = Array.isArray(raw.movimientos)
    ? raw.movimientos
        .filter((m) => m && String(m.descripcion || '').trim() && Number(m.monto) > 0)
        .map((m) => ({
          id: String(m.id || generarId()),
          fijoId: m.fijoId ? String(m.fijoId) : undefined,
          fecha: /^\d{4}-\d{2}-\d{2}$/.test(m.fecha || '') ? m.fecha : hoyISO(),
          descripcion: String(m.descripcion).trim(),
          monto: Number(m.monto),
          tipo: m.tipo === 'ingreso' ? 'ingreso' : 'gasto',
          categoria: String(m.categoria || '').trim() || 'Sin categoría',
          notas: String(m.notas || '').trim()
        }))
    : [];

  const fijos = Array.isArray(raw.fijos)
    ? raw.fijos
        .filter((f) => f && String(f.descripcion || '').trim() && Number(f.monto) > 0)
        .map((f) => ({
          id: String(f.id || generarId()),
          descripcion: String(f.descripcion).trim(),
          monto: Number(f.monto),
          tipo: f.tipo === 'ingreso' ? 'ingreso' : 'gasto',
          categoria: String(f.categoria || '').trim() || 'Sin categoría',
          dia: Math.min(31, Math.max(1, Number(f.dia) || 1))
        }))
    : [];

  const metas = Array.isArray(raw.metas)
    ? raw.metas
        .filter((m) => m && String(m.nombre || '').trim() && Number(m.objetivo) > 0)
        .map((m) => ({
          id: String(m.id || generarId()),
          nombre: String(m.nombre).trim(),
          objetivo: Number(m.objetivo),
          actual: Math.max(0, Number(m.actual) || 0),
          fechaLimite: String(m.fechaLimite || '')
        }))
    : [];

  return {
    version: SCHEMA_VERSION,
    categoriasGasto,
    categoriasIngreso,
    movimientos,
    fijos,
    metas
  };
}

function cargarEstadoInicial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return estadoVacio();
    return sanearEstado(JSON.parse(raw));
  } catch {
    return estadoVacio();
  }
}

let state = cargarEstadoInicial();
let mesActual = mesDeFecha(hoyISO());

function guardarEstado() {
  state.version = SCHEMA_VERSION;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Gestión inteligente de categorías
function asegurarCategoriaExiste(nombreRaw, tipo) {
  const nombre = String(nombreRaw || '').trim();
  if (!nombre) return 'Sin categoría';
  const clave = claveNormalizada(nombre);

  if (tipo === 'ingreso') {
    const existente = state.categoriasIngreso.find((c) => claveNormalizada(c.nombre) === clave);
    if (existente) return existente.nombre;
    state.categoriasIngreso.push({ id: generarId(), nombre });
    return nombre;
  }

  const existente = state.categoriasGasto.find((c) => claveNormalizada(c.nombre) === clave);
  if (existente) return existente.nombre;
  state.categoriasGasto.push({
    id: generarId(),
    nombre,
    grupo: sugerirGrupoPorNombre(nombre),
    tope: 0
  });
  return nombre;
}

function grupoDeCategoria(nombreCategoria) {
  const clave = claveNormalizada(nombreCategoria);
  const encontrada = state.categoriasGasto.find((c) => claveNormalizada(c.nombre) === clave);
  return encontrada ? encontrada.grupo : sugerirGrupoPorNombre(nombreCategoria);
}

// Autocompletado / datalists
function actualizarDatalistOpciones(datalistEl, valores) {
  datalistEl.innerHTML = Array.from(new Set(valores))
    .map((v) => `<option value="${escapeHtml(v)}"></option>`)
    .join('');
}

function sincronizarDatalists() {
  const catGastoUser = state.categoriasGasto.map((c) => c.nombre);
  const catIngresoUser = state.categoriasIngreso.map((c) => c.nombre);

  const opcionesGasto = [...catGastoUser, ...SUGERENCIAS_GASTO.map((s) => s.nombre)];
  const opcionesIngreso = [...catIngresoUser, ...SUGERENCIAS_INGRESO];

  actualizarDatalistOpciones(dlDescripciones, SUGERENCIAS_DESCRIPCION);
  actualizarDatalistOpciones(dlSugGasto, SUGERENCIAS_GASTO.map((s) => s.nombre));
  actualizarDatalistOpciones(dlSugIngreso, SUGERENCIAS_INGRESO);
  actualizarDatalistOpciones(dlCatMov, movTipo.value === 'ingreso' ? opcionesIngreso : opcionesGasto);
  actualizarDatalistOpciones(dlCatFijo, fijoTipo.value === 'ingreso' ? opcionesIngreso : opcionesGasto);
}

function llenarFiltroCategorias() {
  const todas = Array.from(
    new Set([
      ...state.categoriasGasto.map((c) => c.nombre),
      ...state.categoriasIngreso.map((c) => c.nombre),
      ...state.movimientos.map((m) => m.categoria)
    ])
  ).sort((a, b) => a.localeCompare(b, 'es'));

  const previa = filtroCategoria.value || 'todas';
  filtroCategoria.innerHTML =
    '<option value="todas">Todas las categorías</option>' +
    todas.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  filtroCategoria.value = previa === 'todas' || todas.includes(previa) ? previa : 'todas';
}

function sincronizarFechaFormConMes() {
  if (movEditId.value) return;
  const hoy = hoyISO();
  movFecha.value = mesDeFecha(hoy) === mesActual ? hoy : `${mesActual}-01`;
}

// Cálculos del mes
function obtenerMovimientosDelMes(mes = mesActual) {
  return state.movimientos
    .filter((m) => String(m.fecha || '').startsWith(mes))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

function calcularMetricasMes(mes = mesActual) {
  const movs = obtenerMovimientosDelMes(mes);
  const ingresos = movs
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + Number(m.monto || 0), 0);

  const gastos = movs.filter((m) => m.tipo === 'gasto');
  const totalGastos = gastos.reduce((acc, m) => acc + Number(m.monto || 0), 0);
  const balance = ingresos - totalGastos;

  const porCategoria = {};
  const porGrupo = { necesidad: 0, deseo: 0, ahorro: 0, deduccion: 0 };

  gastos.forEach((g) => {
    const monto = Number(g.monto || 0);
    porCategoria[g.categoria] = (porCategoria[g.categoria] || 0) + monto;
    porGrupo[grupoDeCategoria(g.categoria)] += monto;
  });

  const ingresoNeto = Math.max(0, ingresos - porGrupo.deduccion);
  const ahorroReal = porGrupo.ahorro + Math.max(0, balance);
  const tasaAhorro = ingresoNeto > 0 ? (ahorroReal / ingresoNeto) * 100 : 0;

  const totalPresupuestado = state.categoriasGasto.reduce(
    (acc, c) => acc + (Number(c.tope) || 0),
    0
  );

  return {
    movs,
    ingresos,
    ingresoNeto,
    totalGastos,
    balance,
    porCategoria,
    porGrupo,
    ahorroReal,
    tasaAhorro,
    totalPresupuestado
  };
}

// Render: Resumen
function renderResumen() {
  const metricas = calcularMetricasMes();

  kpiIngresos.textContent = formatearMoneda(metricas.ingresos);
  kpiGastos.textContent = formatearMoneda(metricas.totalGastos);
  kpiBalance.textContent = formatearMoneda(metricas.balance);
  kpiBalance.className = `kpi-value ${metricas.balance >= 0 ? 'text-green' : 'text-red'}`;

  kpiTasaAhorro.textContent = `${metricas.tasaAhorro.toFixed(1)}%`;

  if (metricas.totalPresupuestado === 0) {
    kpiDiffPresupuesto.textContent = 'Sin topes configurados';
    kpiDiffPresupuesto.className = 'kpi-hint';
  } else {
    const dif = metricas.totalPresupuestado - metricas.totalGastos;
    kpiDiffPresupuesto.textContent = dif >= 0
      ? `Disponible vs tope: ${formatearMoneda(dif)}`
      : `Excedido del tope: ${formatearMoneda(Math.abs(dif))}`;
    kpiDiffPresupuesto.className = `kpi-hint ${dif >= 0 ? '' : 'text-red'}`;
  }

  kpiTotalPresupuesto.textContent = `Tope mensual: ${formatearMoneda(metricas.totalPresupuestado)}`;

  const bloques = [
    { titulo: 'Necesidades', idealPct: 50, monto: metricas.porGrupo.necesidad, colorClass: 'bg-accent' },
    { titulo: 'Deseos', idealPct: 30, monto: metricas.porGrupo.deseo, colorClass: 'bg-amber' },
    { titulo: 'Ahorro', idealPct: 20, monto: metricas.ahorroReal, colorClass: 'bg-green' }
  ];

  const htmlReglas = bloques.map((b) => {
    const realPct = metricas.ingresoNeto > 0 ? (b.monto / metricas.ingresoNeto) * 100 : 0;
    const widthBar = Math.min(100, Math.max(0, realPct));
    const idealMonto = (metricas.ingresoNeto * b.idealPct) / 100;
    const alertaColor =
      b.titulo !== 'Ahorro' && realPct > b.idealPct && metricas.ingresoNeto > 0
        ? 'bg-red'
        : b.colorClass;

    const detalleTexto = metricas.ingresoNeto > 0
      ? `${formatearMoneda(b.monto)} (${realPct.toFixed(1)}% · ideal ${b.idealPct}% = ${formatearMoneda(idealMonto)})`
      : `${formatearMoneda(b.monto)} · registra ingresos para %`;

    return `
      <div class="rule-item">
        <div class="rule-top">
          <strong>${escapeHtml(b.titulo)}</strong>
          <span>${escapeHtml(detalleTexto)}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill ${alertaColor}" style="width: ${widthBar}%;"></div>
        </div>
      </div>
    `;
  }).join('');

  const htmlDeducciones = metricas.porGrupo.deduccion > 0
    ? `
      <div class="rule-item">
        <div class="rule-top">
          <strong>Descuentos de ley</strong>
          <span>${formatearMoneda(metricas.porGrupo.deduccion)} · Ingreso neto: ${formatearMoneda(metricas.ingresoNeto)}</span>
        </div>
      </div>
    `
    : '';

  reglaBody.innerHTML = htmlReglas + htmlDeducciones;

  if (tabActiva === 'resumen') {
    renderCharts(metricas);
    chartsDirty = false;
  } else {
    chartsDirty = true;
  }
}

function renderCharts(metricas) {
  if (typeof Chart === 'undefined') {
    msgSinGastosChart.textContent = 'Conéctate a internet para cargar los gráficos de Chart.js.';
    msgSinGastosChart.classList.remove('hidden');
    canvasCategorias.classList.add('hidden');
    msgSinDatosVs.textContent = 'Conéctate a internet para cargar los gráficos de Chart.js.';
    msgSinDatosVs.classList.remove('hidden');
    canvasVsReal.classList.add('hidden');
    return;
  }

  // Dona de gastos
  const labelsDona = Object.keys(metricas.porCategoria);
  const valoresDona = Object.values(metricas.porCategoria);

  if (chartCategorias) {
    chartCategorias.destroy();
    chartCategorias = null;
  }

  if (labelsDona.length === 0) {
    canvasCategorias.classList.add('hidden');
    msgSinGastosChart.classList.remove('hidden');
  } else {
    canvasCategorias.classList.remove('hidden');
    msgSinGastosChart.classList.add('hidden');

    chartCategorias = new Chart(canvasCategorias, {
      type: 'doughnut',
      data: {
        labels: labelsDona,
        datasets: [{
          data: valoresDona,
          backgroundColor: [
            '#38bdf8', '#22c55e', '#f59e0b', '#ef4444',
            '#a855f7', '#06b6d4', '#f97316', '#ec4899',
            '#14b8a6', '#eab308', '#6366f1', '#64748b'
          ],
          borderColor: '#111a2e',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#cbd5e1', boxWidth: 12, font: { size: 11 } }
          }
        }
      }
    });
  }

  // Barras: Presupuesto vs. Real
  const mapaTopes = {};
  state.categoriasGasto.forEach((c) => {
    mapaTopes[c.nombre] = Number(c.tope) || 0;
  });

  const categoriasActivas = Array.from(
    new Set([
      ...state.categoriasGasto.filter((c) => Number(c.tope) > 0).map((c) => c.nombre),
      ...Object.keys(metricas.porCategoria)
    ])
  );

  if (chartVsReal) {
    chartVsReal.destroy();
    chartVsReal = null;
  }

  if (categoriasActivas.length === 0) {
    canvasVsReal.classList.add('hidden');
    msgSinDatosVs.classList.remove('hidden');
  } else {
    canvasVsReal.classList.remove('hidden');
    msgSinDatosVs.classList.add('hidden');

    chartVsReal = new Chart(canvasVsReal, {
      type: 'bar',
      data: {
        labels: categoriasActivas,
        datasets: [
          {
            label: 'Presupuesto',
            data: categoriasActivas.map((c) => mapaTopes[c] || 0),
            backgroundColor: 'rgba(56, 189, 248, 0.55)',
            borderColor: '#38bdf8',
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: 'Real gastado',
            data: categoriasActivas.map((c) => metricas.porCategoria[c] || 0),
            backgroundColor: categoriasActivas.map((c) => {
              const tope = mapaTopes[c] || 0;
              const real = metricas.porCategoria[c] || 0;
              if (tope > 0 && real > tope) return 'rgba(239, 68, 68, 0.78)';
              return 'rgba(34, 197, 94, 0.72)';
            }),
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: '#cbd5e1', font: { size: 11 }, maxRotation: 35, minRotation: 0 },
            grid: { color: 'rgba(36, 50, 77, 0.45)' }
          },
          y: {
            beginAtZero: true,
            ticks: { color: '#94a3b8', callback: (v) => `$${v}` },
            grid: { color: 'rgba(36, 50, 77, 0.45)' }
          }
        },
        plugins: {
          legend: { labels: { color: '#cbd5e1' } }
        }
      }
    });
  }
}

// Render: Movimientos
function renderMovimientos() {
  llenarFiltroCategorias();

  const texto = filtroBusqueda.value.trim().toLowerCase();
  const tipo = filtroTipo.value;
  const cat = filtroCategoria.value;

  const filtrados = obtenerMovimientosDelMes().filter((m) => {
    if (tipo !== 'todos' && m.tipo !== tipo) return false;
    if (cat !== 'todas' && m.categoria !== cat) return false;
    if (texto) {
      const hay = `${m.descripcion} ${m.categoria} ${m.notas || ''}`.toLowerCase();
      if (!hay.includes(texto)) return false;
    }
    return true;
  });

  contadorMovimientos.textContent = `${filtrados.length} ${filtrados.length === 1 ? 'registro' : 'registros'}`;

  if (filtrados.length === 0) {
    tbodyMovimientos.innerHTML = '';
    msgSinMovimientos.classList.remove('hidden');
    subtotalFiltrado.classList.add('hidden');
    return;
  }

  msgSinMovimientos.classList.add('hidden');

  const subIng = filtrados.filter((m) => m.tipo === 'ingreso').reduce((a, m) => a + m.monto, 0);
  const subGas = filtrados.filter((m) => m.tipo === 'gasto').reduce((a, m) => a + m.monto, 0);
  const subNeto = subIng - subGas;
  subtotalFiltrado.innerHTML = `
    <span>Ingresos: <strong class="text-green">${formatearMoneda(subIng)}</strong></span>
    <span>Gastos: <strong class="text-red">${formatearMoneda(subGas)}</strong></span>
    <span>Neto filtrado: <strong class="${subNeto >= 0 ? 'text-green' : 'text-red'}">${formatearMoneda(subNeto)}</strong></span>
  `;
  subtotalFiltrado.classList.remove('hidden');

  tbodyMovimientos.innerHTML = filtrados.map((m) => {
    const signo = m.tipo === 'ingreso' ? '+' : '-';
    const claseColor = m.tipo === 'ingreso' ? 'text-green' : 'text-red';
    const notaHtml = m.notas ? `<br><small class="muted">${escapeHtml(m.notas)}</small>` : '';

    return `
      <tr>
        <td>${escapeHtml(m.fecha)}</td>
        <td><strong>${escapeHtml(m.descripcion)}</strong>${notaHtml}</td>
        <td><span class="cat-pill">${escapeHtml(m.categoria)}</span></td>
        <td class="text-right ${claseColor}"><strong>${signo}${formatearMoneda(m.monto)}</strong></td>
        <td class="text-right">
          <div class="row-actions">
            <button type="button" class="btn btn-edit" data-accion="editar" data-id="${escapeHtml(m.id)}">Editar</button>
            <button type="button" class="btn btn-danger" data-accion="borrar" data-id="${escapeHtml(m.id)}">Borrar</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Render: Presupuestos (100% editables)
function renderPresupuestos() {
  const metricas = calcularMetricasMes();
  resumenPresupuestosTotales.textContent =
    `Ejecutado: ${formatearMoneda(metricas.totalGastos)} / ${formatearMoneda(metricas.totalPresupuestado)}`;

  const existentesGasto = new Set(state.categoriasGasto.map((c) => claveNormalizada(c.nombre)));
  const pendientesGasto = SUGERENCIAS_GASTO.filter((s) => !existentesGasto.has(claveNormalizada(s.nombre)));

  if (pendientesGasto.length === 0) {
    boxSugerenciasGasto.classList.add('hidden');
  } else {
    boxSugerenciasGasto.classList.remove('hidden');
    chipsSugerenciasGasto.innerHTML = pendientesGasto.map((s) => `
      <button
        type="button"
        class="suggestion-chip"
        data-sug-gasto="${escapeHtml(s.nombre)}"
        data-sug-grupo="${escapeHtml(s.grupo)}"
      >+ ${escapeHtml(s.nombre)}</button>
    `).join('');
  }

  if (state.categoriasGasto.length === 0) {
    tbodyPresupuestos.innerHTML = '';
    tfootPresupuestos.innerHTML = '';
    msgSinPresupuestos.classList.remove('hidden');
  } else {
    msgSinPresupuestos.classList.add('hidden');

    let sumaTope = 0;
    let sumaReal = 0;

    tbodyPresupuestos.innerHTML = state.categoriasGasto.map((c) => {
      const tope = Number(c.tope) || 0;
      const real = metricas.porCategoria[c.nombre] || 0;
      const diff = tope - real;
      sumaTope += tope;
      sumaReal += real;

      const pct = tope > 0 ? (real / tope) * 100 : (real > 0 ? 100 : 0);
      let barClass = 'bg-green';
      let textClass = 'text-green';
      let etiquetaEstado = `${pct.toFixed(0)}% usado`;

      if (tope === 0 && real === 0) {
        barClass = 'bg-accent';
        textClass = 'muted';
        etiquetaEstado = 'Sin tope';
      } else if (tope === 0 && real > 0) {
        barClass = 'bg-accent';
        textClass = 'text-accent';
        etiquetaEstado = 'Sin tope definido';
      } else if (pct >= 100) {
        barClass = 'bg-red';
        textClass = 'text-red';
        etiquetaEstado = `Excedido (${pct.toFixed(0)}%)`;
      } else if (pct >= 75) {
        barClass = 'bg-amber';
        textClass = 'text-amber';
        etiquetaEstado = `Cuidado (${pct.toFixed(0)}%)`;
      }

      const opcionesGrupo = Object.entries(ETIQUETA_GRUPO).map(([key, label]) => `
        <option value="${key}" ${c.grupo === key ? 'selected' : ''}>${escapeHtml(label)}</option>
      `).join('');

      return `
        <tr>
          <td>
            <input
              type="text"
              class="cat-name-input"
              data-id="${escapeHtml(c.id)}"
              value="${escapeHtml(c.nombre)}"
              title="Edita el nombre y presiona Enter"
            >
          </td>
          <td>
            <select class="cat-group-select" data-id="${escapeHtml(c.id)}">
              ${opcionesGrupo}
            </select>
          </td>
          <td class="text-right">
            <input
              type="number"
              min="0"
              step="0.01"
              class="budget-input"
              data-id="${escapeHtml(c.id)}"
              placeholder="0.00"
              value="${tope > 0 ? tope : ''}"
            >
          </td>
          <td class="text-right">${formatearMoneda(real)}</td>
          <td class="text-right ${tope === 0 ? 'muted' : (diff >= 0 ? 'text-green' : 'text-red')}">
            ${tope === 0 ? '—' : formatearMoneda(diff)}
          </td>
          <td>
            <div class="status-cell">
              <div class="progress-track">
                <div class="progress-fill ${barClass}" style="width: ${Math.min(100, tope === 0 && real > 0 ? 100 : pct)}%;"></div>
              </div>
              <small class="${textClass}">${escapeHtml(etiquetaEstado)}</small>
            </div>
          </td>
          <td class="text-right">
            <button type="button" class="btn btn-danger" data-borrar-cat-gasto="${escapeHtml(c.id)}">Borrar</button>
          </td>
        </tr>
      `;
    }).join('');

    const totalDiff = sumaTope - sumaReal;
    tfootPresupuestos.innerHTML = `
      <tr>
        <td colspan="2">Total mensual</td>
        <td class="text-right">${formatearMoneda(sumaTope)}</td>
        <td class="text-right">${formatearMoneda(sumaReal)}</td>
        <td class="text-right ${sumaTope === 0 ? 'muted' : (totalDiff >= 0 ? 'text-green' : 'text-red')}">
          ${sumaTope === 0 ? '—' : formatearMoneda(totalDiff)}
        </td>
        <td colspan="2"></td>
      </tr>
    `;
  }

  // Categorías de ingreso editables
  const existentesIngreso = new Set(state.categoriasIngreso.map((c) => claveNormalizada(c.nombre)));
  const pendientesIngreso = SUGERENCIAS_INGRESO.filter((n) => !existentesIngreso.has(claveNormalizada(n)));

  if (pendientesIngreso.length === 0) {
    boxSugerenciasIngreso.classList.add('hidden');
  } else {
    boxSugerenciasIngreso.classList.remove('hidden');
    chipsSugerenciasIngreso.innerHTML = pendientesIngreso.map((n) => `
      <button type="button" class="suggestion-chip" data-sug-ingreso="${escapeHtml(n)}">+ ${escapeHtml(n)}</button>
    `).join('');
  }

  if (state.categoriasIngreso.length === 0) {
    listaCatIngreso.innerHTML = '<li class="empty-msg">Sin categorías de ingreso creadas todavía.</li>';
  } else {
    listaCatIngreso.innerHTML = state.categoriasIngreso.map((c) => `
      <li class="ingreso-cat-item">
        <input
          type="text"
          class="cat-ingreso-input"
          data-id="${escapeHtml(c.id)}"
          value="${escapeHtml(c.nombre)}"
        >
        <button type="button" class="btn btn-danger" data-borrar-cat-ingreso="${escapeHtml(c.id)}">X</button>
      </li>
    `).join('');
  }
}

// Render: Fijos y Metas
function renderFijos() {
  if (state.fijos.length === 0) {
    listaFijos.innerHTML = '<li class="empty-msg">Sin plantillas fijas todavía. Añade tus recibos, salario o descuentos recurrentes.</li>';
    return;
  }

  listaFijos.innerHTML = state.fijos.map((f) => {
    const color = f.tipo === 'ingreso' ? 'text-green' : 'text-red';
    const signo = f.tipo === 'ingreso' ? '+' : '-';
    return `
      <li class="compact-item">
        <div class="compact-meta">
          <strong>${escapeHtml(f.descripcion)}</strong>
          <small>Día ${Number(f.dia)} · ${escapeHtml(f.categoria)}</small>
        </div>
        <div class="row-actions" style="align-items: center;">
          <strong class="${color}">${signo}${formatearMoneda(f.monto)}</strong>
          <button type="button" class="btn btn-danger" data-borrar-fijo="${escapeHtml(f.id)}">Quitar</button>
        </div>
      </li>
    `;
  }).join('');
}

function renderMetas() {
  if (state.metas.length === 0) {
    gridMetas.innerHTML = '';
    msgSinMetas.classList.remove('hidden');
    return;
  }

  msgSinMetas.classList.add('hidden');
  gridMetas.innerHTML = state.metas.map((meta) => {
    const objetivo = Number(meta.objetivo) || 1;
    const actual = Number(meta.actual) || 0;
    const pct = Math.min(100, (actual / objetivo) * 100);
    const barClass = actual >= objetivo ? 'bg-green' : 'bg-accent';
    const fechaTxt = meta.fechaLimite ? `Meta: ${escapeHtml(meta.fechaLimite)}` : 'Sin fecha límite';

    return `
      <article class="goal-card">
        <div class="goal-top">
          <div>
            <strong>${escapeHtml(meta.nombre)}</strong>
            <small>${fechaTxt}</small>
          </div>
          <button type="button" class="btn btn-danger" data-borrar-meta="${escapeHtml(meta.id)}">X</button>
        </div>
        <div class="goal-nums">
          ${formatearMoneda(actual)} de ${formatearMoneda(objetivo)} (${pct.toFixed(0)}%)
        </div>
        <div class="progress-track">
          <div class="progress-fill ${barClass}" style="width: ${pct}%;"></div>
        </div>
        <div class="goal-add-row">
          <input type="number" step="0.01" min="0.01" placeholder="Aporte $" data-input-meta="${escapeHtml(meta.id)}">
          <button type="button" class="btn btn-primary btn-sm" data-aportar-meta="${escapeHtml(meta.id)}">+$</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderTodo() {
  mesActualLabel.textContent = formatearMesLargo(mesActual);
  sincronizarFechaFormConMes();
  sincronizarDatalists();
  renderResumen();
  renderMovimientos();
  renderPresupuestos();
  renderFijos();
  renderMetas();
}

// Eventos: Navegación y menú Opciones extras
tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabActiva = btn.dataset.tab;
    tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    tabPanels.forEach((p) => p.classList.toggle('active', p.id === `tab-${tabActiva}`));
    if (tabActiva === 'resumen' && chartsDirty) {
      renderResumen();
    }
  });
});

btnMesAnterior.addEventListener('click', () => {
  mesActual = moverMes(mesActual, -1);
  renderTodo();
});

btnMesSiguiente.addEventListener('click', () => {
  mesActual = moverMes(mesActual, 1);
  renderTodo();
});

btnMesHoy.addEventListener('click', () => {
  mesActual = mesDeFecha(hoyISO());
  renderTodo();
});

document.addEventListener('click', (e) => {
  if (menuOpcionesExtras.open && !menuOpcionesExtras.contains(e.target)) {
    menuOpcionesExtras.open = false;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (menuOpcionesExtras.open) menuOpcionesExtras.open = false;
    if (movEditId.value) cancelarEdicion();
  }
});

// Eventos: Movimientos
function cancelarEdicion() {
  movEditId.value = '';
  movFormTitulo.textContent = 'Nuevo movimiento';
  btnMovSubmit.textContent = 'Guardar movimiento';
  btnMovCancelar.classList.add('hidden');
  formMovimiento.reset();
  movTipo.value = 'gasto';
  sincronizarDatalists();
  sincronizarFechaFormConMes();
}

movTipo.addEventListener('change', sincronizarDatalists);
btnMovCancelar.addEventListener('click', cancelarEdicion);

formMovimiento.addEventListener('submit', (e) => {
  e.preventDefault();
  const descripcion = movDescripcion.value.trim();
  const monto = Number(movMonto.value);
  const fecha = movFecha.value;
  const tipo = movTipo.value === 'ingreso' ? 'ingreso' : 'gasto';
  const catInput = movCategoria.value.trim();
  const notas = movNotas.value.trim();

  if (!descripcion || !fecha || !catInput || !Number.isFinite(monto) || monto <= 0) {
    mostrarToast('Completa descripción, fecha, categoría y un monto válido.', 'error');
    return;
  }

  const categoria = asegurarCategoriaExiste(catInput, tipo);
  const editId = movEditId.value;

  if (editId) {
    const idx = state.movimientos.findIndex((m) => m.id === editId);
    if (idx !== -1) {
      state.movimientos[idx] = { ...state.movimientos[idx], descripcion, monto, fecha, tipo, categoria, notas };
      mostrarToast('Movimiento actualizado.');
    }
  } else {
    state.movimientos.push({ id: generarId(), descripcion, monto, fecha, tipo, categoria, notas });
    mostrarToast('Movimiento registrado.');
  }

  mesActual = mesDeFecha(fecha);
  guardarEstado();
  cancelarEdicion();
  renderTodo();
});

tbodyMovimientos.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-accion]');
  if (!btn) return;
  const id = btn.dataset.id;

  if (btn.dataset.accion === 'borrar') {
    if (!confirm('¿Eliminar este movimiento?')) return;
    state.movimientos = state.movimientos.filter((m) => m.id !== id);
    guardarEstado();
    renderTodo();
    mostrarToast('Movimiento eliminado.');
    return;
  }

  if (btn.dataset.accion === 'editar') {
    const mov = state.movimientos.find((m) => m.id === id);
    if (!mov) return;
    movEditId.value = mov.id;
    movFormTitulo.textContent = 'Editar movimiento';
    btnMovSubmit.textContent = 'Actualizar';
    btnMovCancelar.classList.remove('hidden');

    movTipo.value = mov.tipo;
    sincronizarDatalists();
    movFecha.value = mov.fecha;
    movDescripcion.value = mov.descripcion;
    movMonto.value = mov.monto;
    movCategoria.value = mov.categoria;
    movNotas.value = mov.notas || '';
    movDescripcion.focus();
  }
});

filtroBusqueda.addEventListener('input', renderMovimientos);
filtroTipo.addEventListener('change', renderMovimientos);
filtroCategoria.addEventListener('change', renderMovimientos);

// Eventos: Categorías de gasto y Presupuestos
function agregarCategoriaGasto(nombreRaw, grupo, topeRaw = 0) {
  const nombre = String(nombreRaw || '').trim();
  if (!nombre) return false;
  if (state.categoriasGasto.some((c) => claveNormalizada(c.nombre) === claveNormalizada(nombre))) {
    mostrarToast(`La categoría "${nombre}" ya existe.`, 'error');
    return false;
  }

  state.categoriasGasto.push({
    id: generarId(),
    nombre,
    grupo: ETIQUETA_GRUPO[grupo] ? grupo : sugerirGrupoPorNombre(nombre),
    tope: Math.max(0, Number(topeRaw) || 0)
  });
  guardarEstado();
  renderTodo();
  mostrarToast(`Categoría "${nombre}" agregada.`);
  return true;
}

formNuevaCatGasto.addEventListener('submit', (e) => {
  e.preventDefault();
  if (agregarCategoriaGasto(nuevaCatNombre.value, nuevaCatGrupo.value, nuevaCatTope.value)) {
    formNuevaCatGasto.reset();
    nuevaCatGrupo.value = 'necesidad';
  }
});

chipsSugerenciasGasto.addEventListener('click', (e) => {
  const chip = e.target.closest('button[data-sug-gasto]');
  if (!chip) return;
  agregarCategoriaGasto(chip.dataset.sugGasto, chip.dataset.sugGrupo, 0);
});

tbodyPresupuestos.addEventListener('change', (e) => {
  const id = e.target.dataset.id;
  const cat = state.categoriasGasto.find((c) => c.id === id);
  if (!cat) return;

  if (e.target.classList.contains('cat-name-input')) {
    const nuevoNombre = e.target.value.trim();
    const anterior = cat.nombre;

    if (!nuevoNombre) {
      e.target.value = anterior;
      mostrarToast('El nombre no puede quedar vacío.', 'error');
      return;
    }

    const duplicada = state.categoriasGasto.some(
      (c) => c.id !== id && claveNormalizada(c.nombre) === claveNormalizada(nuevoNombre)
    );
    if (duplicada) {
      e.target.value = anterior;
      mostrarToast('Ya existe otra categoría con ese nombre.', 'error');
      return;
    }

    cat.nombre = nuevoNombre;
    state.movimientos.forEach((m) => {
      if (m.tipo === 'gasto' && m.categoria === anterior) m.categoria = nuevoNombre;
    });
    state.fijos.forEach((f) => {
      if (f.tipo === 'gasto' && f.categoria === anterior) f.categoria = nuevoNombre;
    });

    guardarEstado();
    renderTodo();
    mostrarToast(`Renombrada a "${nuevoNombre}".`);
    return;
  }

  if (e.target.classList.contains('cat-group-select')) {
    cat.grupo = ETIQUETA_GRUPO[e.target.value] ? e.target.value : 'necesidad';
    guardarEstado();
    renderResumen();
    mostrarToast(`Clasificación actualizada: ${cat.nombre}`);
    return;
  }

  if (e.target.classList.contains('budget-input')) {
    const val = e.target.value.trim() === '' ? 0 : Math.max(0, Number(e.target.value) || 0);
    cat.tope = val;
    guardarEstado();
    renderTodo();
    mostrarToast(`Tope actualizado: ${cat.nombre}`);
  }
});

tbodyPresupuestos.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-borrar-cat-gasto]');
  if (!btn) return;
  const id = btn.dataset.borrarCatGasto;
  const cat = state.categoriasGasto.find((c) => c.id === id);
  if (!cat) return;

  const enUso = state.movimientos.filter((m) => m.tipo === 'gasto' && m.categoria === cat.nombre).length;
  const msg = enUso > 0
    ? `¿Quitar la categoría "${cat.nombre}"? Tus ${enUso} movimientos registrados se conservarán.`
    : `¿Eliminar la categoría "${cat.nombre}"?`;
  if (!confirm(msg)) return;

  state.categoriasGasto = state.categoriasGasto.filter((c) => c.id !== id);
  guardarEstado();
  renderTodo();
  mostrarToast(`Categoría "${cat.nombre}" eliminada.`);
});

// Eventos: Categorías de ingreso editables
function agregarCategoriaIngreso(nombreRaw) {
  const nombre = String(nombreRaw || '').trim();
  if (!nombre) return false;
  if (state.categoriasIngreso.some((c) => claveNormalizada(c.nombre) === claveNormalizada(nombre))) {
    mostrarToast(`La categoría "${nombre}" ya existe.`, 'error');
    return false;
  }
  state.categoriasIngreso.push({ id: generarId(), nombre });
  guardarEstado();
  renderTodo();
  mostrarToast(`Categoría de ingreso "${nombre}" agregada.`);
  return true;
}

formNuevaCatIngreso.addEventListener('submit', (e) => {
  e.preventDefault();
  if (agregarCategoriaIngreso(nuevaCatIngresoNombre.value)) {
    formNuevaCatIngreso.reset();
  }
});

chipsSugerenciasIngreso.addEventListener('click', (e) => {
  const chip = e.target.closest('button[data-sug-ingreso]');
  if (!chip) return;
  agregarCategoriaIngreso(chip.dataset.sugIngreso);
});

listaCatIngreso.addEventListener('change', (e) => {
  if (!e.target.classList.contains('cat-ingreso-input')) return;
  const id = e.target.dataset.id;
  const cat = state.categoriasIngreso.find((c) => c.id === id);
  if (!cat) return;

  const nuevoNombre = e.target.value.trim();
  const anterior = cat.nombre;

  if (!nuevoNombre) {
    e.target.value = anterior;
    mostrarToast('El nombre no puede quedar vacío.', 'error');
    return;
  }

  const duplicada = state.categoriasIngreso.some(
    (c) => c.id !== id && claveNormalizada(c.nombre) === claveNormalizada(nuevoNombre)
  );
  if (duplicada) {
    e.target.value = anterior;
    mostrarToast('Ya existe esa categoría de ingreso.', 'error');
    return;
  }

  cat.nombre = nuevoNombre;
  state.movimientos.forEach((m) => {
    if (m.tipo === 'ingreso' && m.categoria === anterior) m.categoria = nuevoNombre;
  });
  state.fijos.forEach((f) => {
    if (f.tipo === 'ingreso' && f.categoria === anterior) f.categoria = nuevoNombre;
  });

  guardarEstado();
  renderTodo();
  mostrarToast(`Categoría actualizada a "${nuevoNombre}".`);
});

listaCatIngreso.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-borrar-cat-ingreso]');
  if (!btn) return;
  const id = btn.dataset.borrarCatIngreso;
  state.categoriasIngreso = state.categoriasIngreso.filter((c) => c.id !== id);
  guardarEstado();
  renderTodo();
  mostrarToast('Categoría de ingreso eliminada.');
});

// Eventos: Fijos mensuales
fijoTipo.addEventListener('change', sincronizarDatalists);

formFijo.addEventListener('submit', (e) => {
  e.preventDefault();
  const descripcion = fijoDescripcion.value.trim();
  const monto = Number(fijoMonto.value);
  const tipo = fijoTipo.value === 'ingreso' ? 'ingreso' : 'gasto';
  const catInput = fijoCategoria.value.trim();
  const dia = Math.min(31, Math.max(1, Number(fijoDia.value) || 1));

  if (!descripcion || !catInput || !Number.isFinite(monto) || monto <= 0) return;

  const categoria = asegurarCategoriaExiste(catInput, tipo);
  state.fijos.push({ id: generarId(), descripcion, monto, tipo, categoria, dia });
  guardarEstado();
  formFijo.reset();
  fijoTipo.value = 'gasto';
  fijoDia.value = 1;
  renderTodo();
  mostrarToast('Plantilla fija agregada.');
});

listaFijos.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-borrar-fijo]');
  if (!btn) return;
  state.fijos = state.fijos.filter((f) => f.id !== btn.dataset.borrarFijo);
  guardarEstado();
  renderFijos();
  mostrarToast('Plantilla eliminada.');
});

btnCargarFijos.addEventListener('click', () => {
  if (state.fijos.length === 0) {
    mostrarToast('Primero crea al menos una plantilla fija.', 'error');
    return;
  }

  const maxDia = diasEnMes(mesActual);
  let agregados = 0;

  state.fijos.forEach((f) => {
    const yaExiste = state.movimientos.some(
      (m) => m.fijoId === f.id && String(m.fecha || '').startsWith(mesActual)
    );
    if (yaExiste) return;

    const diaReal = String(Math.min(f.dia, maxDia)).padStart(2, '0');
    state.movimientos.push({
      id: generarId(),
      fijoId: f.id,
      fecha: `${mesActual}-${diaReal}`,
      descripcion: f.descripcion,
      monto: Number(f.monto),
      tipo: f.tipo,
      categoria: f.categoria,
      notas: 'Recurrente mensual'
    });
    agregados += 1;
  });

  if (agregados === 0) {
    mostrarToast('Todos los fijos ya estaban cargados en este mes.');
    return;
  }

  guardarEstado();
  renderTodo();
  mostrarToast(`Se cargaron ${agregados} movimientos fijos en ${formatearMesLargo(mesActual)}.`);
});

// Eventos: Metas de ahorro
formMeta.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = metaNombre.value.trim();
  const objetivo = Number(metaObjetivo.value);
  const actual = metaActual.value.trim() === '' ? 0 : Math.max(0, Number(metaActual.value) || 0);
  const fechaLimite = metaFecha.value;

  if (!nombre || !Number.isFinite(objetivo) || objetivo <= 0) return;

  state.metas.push({ id: generarId(), nombre, objetivo, actual, fechaLimite });
  guardarEstado();
  formMeta.reset();
  renderMetas();
  mostrarToast('Meta de ahorro creada.');
});

gridMetas.addEventListener('click', (e) => {
  const btnBorrar = e.target.closest('button[data-borrar-meta]');
  if (btnBorrar) {
    if (!confirm('¿Eliminar esta meta de ahorro?')) return;
    state.metas = state.metas.filter((m) => m.id !== btnBorrar.dataset.borrarMeta);
    guardarEstado();
    renderMetas();
    mostrarToast('Meta eliminada.');
    return;
  }

  const btnAportar = e.target.closest('button[data-aportar-meta]');
  if (btnAportar) {
    const id = btnAportar.dataset.aportarMeta;
    const input = Array.from(gridMetas.querySelectorAll('input[data-input-meta]'))
      .find((el) => el.dataset.inputMeta === id);
    const monto = Number(input ? input.value : 0);

    if (!Number.isFinite(monto) || monto <= 0) {
      mostrarToast('Ingresa un aporte válido.', 'error');
      return;
    }

    const meta = state.metas.find((m) => m.id === id);
    if (!meta) return;
    meta.actual = Number(meta.actual || 0) + monto;
    guardarEstado();
    renderMetas();
    mostrarToast(`Aporte de ${formatearMoneda(monto)} sumado a "${meta.nombre}".`);
  }
});

// Eventos: Opciones extras (CSV, JSON, Reset)
function exportarCsvLista(lista, nombreArchivo) {
  if (lista.length === 0) {
    mostrarToast('No hay movimientos para exportar.', 'error');
    return;
  }

  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const encabezados = ['Fecha', 'Mes', 'Tipo', 'Categoría', 'Descripción', 'Monto', 'Notas'];
  const ordenados = [...lista].sort((a, b) => b.fecha.localeCompare(a.fecha));

  const filas = ordenados.map((m) => [
    csvCell(m.fecha),
    csvCell(mesDeFecha(m.fecha)),
    csvCell(m.tipo),
    csvCell(m.categoria),
    csvCell(m.descripcion),
    Number(m.monto).toFixed(2),
    csvCell(m.notas || '')
  ]);

  const contenido = '\uFEFF' + [encabezados.join(','), ...filas.map((f) => f.join(','))].join('\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  link.click();
  URL.revokeObjectURL(url);
  menuOpcionesExtras.open = false;
  mostrarToast('CSV descargado.');
}

btnExportarCsv.addEventListener('click', () => {
  exportarCsvLista(state.movimientos, `presupuesto-completo-${hoyISO()}.csv`);
});

btnExportarCsvMes.addEventListener('click', () => {
  exportarCsvLista(obtenerMovimientosDelMes(), `presupuesto-${mesActual}.csv`);
});

btnExportarJson.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `presupuesto-respaldo-${hoyISO()}.json`;
  link.click();
  URL.revokeObjectURL(url);
  menuOpcionesExtras.open = false;
  mostrarToast('Respaldo JSON descargado.');
});

inputImportarJson.addEventListener('change', (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;

  const lector = new FileReader();
  lector.onload = () => {
    try {
      const datos = JSON.parse(String(lector.result || '{}'));
      if (!Array.isArray(datos.movimientos)) {
        throw new Error('Formato no válido');
      }

      if (Array.isArray(datos.categoriasGasto)) {
        state = sanearEstado(datos);
      } else {
        const movs = datos.movimientos.map((m) => ({
          id: String(m.id || generarId()),
          fijoId: m.fijoId ? String(m.fijoId) : undefined,
          fecha: /^\d{4}-\d{2}-\d{2}$/.test(m.fecha || '') ? m.fecha : hoyISO(),
          descripcion: String(m.descripcion || '').trim(),
          monto: Number(m.monto) || 0,
          tipo: m.tipo === 'ingreso' ? 'ingreso' : 'gasto',
          categoria: String(m.categoria || 'Sin categoría').trim(),
          notas: String(m.notas || '').trim()
        }));

        state = estadoVacio();
        state.movimientos = movs;
        state.fijos = Array.isArray(datos.fijos) ? sanearEstado({ fijos: datos.fijos }).fijos : [];
        state.metas = Array.isArray(datos.metas) ? sanearEstado({ metas: datos.metas }).metas : [];

        movs.forEach((m) => asegurarCategoriaExiste(m.categoria, m.tipo));
        state.fijos.forEach((f) => asegurarCategoriaExiste(f.categoria, f.tipo));

        if (datos.presupuestos && typeof datos.presupuestos === 'object') {
          state.categoriasGasto.forEach((c) => {
            if (Object.prototype.hasOwnProperty.call(datos.presupuestos, c.nombre)) {
              c.tope = Math.max(0, Number(datos.presupuestos[c.nombre]) || 0);
            }
          });
        }
      }

      guardarEstado();
      renderTodo();
      menuOpcionesExtras.open = false;
      mostrarToast('Respaldo restaurado correctamente.');
    } catch {
      mostrarToast('El archivo JSON no tiene un formato válido.', 'error');
    } finally {
      inputImportarJson.value = '';
    }
  };
  lector.readAsText(archivo);
});

btnResetTotal.addEventListener('click', () => {
  menuOpcionesExtras.open = false;
  if (!confirm('¿Seguro que deseas borrar todas las categorías, movimientos, fijos y metas?')) return;
  state = estadoVacio();
  guardarEstado();
  renderTodo();
  mostrarToast('Todos los datos fueron borrados.');
});

// Carga inicial
renderTodo();