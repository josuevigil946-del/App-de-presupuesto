const STORAGE_KEY = 'app_presupuesto_movimientos';

// Elementos del DOM
const btnExportar = document.getElementById('btn-exportar');
const canvasGrafico = document.getElementById('grafico-categorias');
const mensajeSinGastos = document.getElementById('mensaje-sin-gastos');
let graficoCategorias = null;
const form = document.getElementById('form-movimiento');
const inputDescripcion = document.getElementById('descripcion');
const inputMonto = document.getElementById('monto');
const selectTipo = document.getElementById('tipo');
const selectCategoria = document.getElementById('categoria');
const selectFiltro = document.getElementById('filtro-tipo');

const listaMovimientos = document.getElementById('lista-movimientos');
const mensajeVacio = document.getElementById('mensaje-vacio');
const balanceTotalEl = document.getElementById('balance-total');
const totalIngresosEl = document.getElementById('total-ingresos');
const totalGastosEl = document.getElementById('total-gastos');

// Estado inicial (cargar de localStorage o iniciar vacío)
let movimientos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function guardarEnStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(movimientos));
}

function formatearDinero(valor) {
  return `$${valor.toFixed(2)}`;
}

function actualizarResumen() {
  const ingresos = movimientos
    .filter((m) => m.tipo === 'ingreso')
    .reduce((acc, m) => acc + m.monto, 0);

  const gastos = movimientos
    .filter((m) => m.tipo === 'gasto')
    .reduce((acc, m) => acc + m.monto, 0);

  const balance = ingresos - gastos;

  totalIngresosEl.textContent = formatearDinero(ingresos);
  totalGastosEl.textContent = formatearDinero(gastos);
  balanceTotalEl.textContent = formatearDinero(balance);
  balanceTotalEl.style.color = balance >= 0 ? '#f8fafc' : '#ef4444';
}

function renderizarMovimientos() {
  const filtro = selectFiltro.value;
  listaMovimientos.innerHTML = '';

  const filtrados = movimientos.filter((m) => {
    if (filtro === 'todos') return true;
    return m.tipo === filtro;
  });

  if (filtrados.length === 0) {
    mensajeVacio.style.display = 'block';
    return;
  }

  mensajeVacio.style.display = 'none';

  filtrados.forEach((mov) => {
    const li = document.createElement('li');
    li.className = 'item-movimiento';

    const signo = mov.tipo === 'ingreso' ? '+' : '-';
    const claseMonto = mov.tipo === 'ingreso' ? 'monto-ingreso' : 'monto-gasto';

    li.innerHTML = `
      <div class="item-info">
        <span class="item-desc">${mov.descripcion}</span>
        <span class="item-meta">${mov.categoria} · ${mov.fecha}</span>
      </div>
      <div class="item-acciones">
        <span class="${claseMonto}">${signo}${formatearDinero(mov.monto)}</span>
        <button class="btn-eliminar" data-id="${mov.id}">Borrar</button>
      </div>
    `;

    listaMovimientos.appendChild(li);
  });
}
function actualizarGrafico() {
  const gastos = movimientos.filter((m) => m.tipo === 'gasto');

  if (gastos.length === 0) {
    canvasGrafico.style.display = 'none';
    mensajeSinGastos.style.display = 'block';
    if (graficoCategorias) {
      graficoCategorias.destroy();
      graficoCategorias = null;
    }
    return;
  }

  canvasGrafico.style.display = 'block';
  mensajeSinGastos.style.display = 'none';

  // Sumar montos por categoría
  const totalesPorCategoria = {};
  gastos.forEach((g) => {
    totalesPorCategoria[g.categoria] = (totalesPorCategoria[g.categoria] || 0) + g.monto;
  });

  const etiquetas = Object.keys(totalesPorCategoria);
  const valores = Object.values(totalesPorCategoria);

  if (graficoCategorias) {
    graficoCategorias.destroy();
  }

  graficoCategorias = new Chart(canvasGrafico, {
    type: 'doughnut',
    data: {
      labels: etiquetas,
      datasets: [
        {
          data: valores,
          backgroundColor: ['#ef4444', '#f97316', '#eab308', '#38bdf8', '#a855f7', '#64748b'],
          borderColor: '#1e293b',
          borderWidth: 2
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#f8fafc' }
        }
      }
    }
  });
}

function actualizarUI() {
  actualizarResumen();
  renderizarMovimientos();
  actualizarGrafico();
}

// Agregar movimiento
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const descripcion = inputDescripcion.value.trim();
  const monto = parseFloat(inputMonto.value);
  const tipo = selectTipo.value;
  const categoria = selectCategoria.value;

  if (!descripcion || isNaN(monto) || monto <= 0) return;

  const nuevoMovimiento = {
    id: Date.now(),
    descripcion,
    monto,
    tipo,
    categoria,
    fecha: new Date().toLocaleDateString('es-SV')
  };

  movimientos.unshift(nuevoMovimiento);
  guardarEnStorage();
  actualizarUI();
  form.reset();
  selectTipo.value = 'gasto';
});

// Eliminar movimiento
listaMovimientos.addEventListener('click', (e) => {
  if (!e.target.classList.contains('btn-eliminar')) return;

  const id = Number(e.target.dataset.id);
  movimientos = movimientos.filter((m) => m.id !== id);
  guardarEnStorage();
  actualizarUI();
});

// Filtrar lista
selectFiltro.addEventListener('change', renderizarMovimientos);

// Carga inicial
actualizarUI();
btnExportar.addEventListener('click', () => {
  if (movimientos.length === 0) {
    alert('No hay movimientos para exportar.');
    return;
  }

  const encabezados = ['Fecha', 'Descripción', 'Categoría', 'Tipo', 'Monto'];
  const filas = movimientos.map((m) => [
    m.fecha,
    `"${m.descripcion.replace(/"/g, '""')}"`,
    m.categoria,
    m.tipo,
    m.monto.toFixed(2)
  ]);

  const contenidoCSV = [encabezados.join(','), ...filas.map((f) => f.join(','))].join('\n');
  const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = 'presupuesto.csv';
  enlace.click();
  URL.revokeObjectURL(url);
});