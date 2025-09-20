// Cambia la URL del API según tu backend
const apiUrl = 'http://localhost:3000/productos';

const productoForm = document.getElementById('productoForm');
const idProductoInput = document.getElementById('idProducto');
const codigoInput = document.getElementById('codigo');
const nombreInput = document.getElementById('nombre');
const categoriaInput = document.getElementById('categoria');
const precioInput = document.getElementById('precio');
const cantidadInput = document.getElementById('cantidad');
const tablaProductosBody = document.getElementById('tablaProductosBody');

window.onload = () => {
  cargarProductos();
};

function cargarProductos() {
  fetch(apiUrl)
    .then(res => res.json())
    .then(data => {
      tablaProductosBody.innerHTML = '';
      data.forEach(producto => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${producto.idProducto}</td>
          <td>${producto.codigo}</td>
          <td>${producto.nombre}</td>
          <td>${producto.categoria}</td>
          <td>${producto.precio}</td>
          <td>${producto.cantidad}</td>
          <td>
            <button class="edit-btn" onclick="editarProducto('${producto.idProducto}')">Editar</button>
            <button class="delete-btn" onclick="eliminarProducto('${producto.idProducto}')">Eliminar</button>
          </td>
        `;
        tablaProductosBody.appendChild(tr);
      });
    })
    .catch(err => alert('Error cargando productos: ' + err));
}

productoForm.addEventListener('submit', e => {
  e.preventDefault();

  const idProducto = idProductoInput.value.trim();
  const codigo = codigoInput.value.trim();
  const nombre = nombreInput.value.trim();
  const categoria = categoriaInput.value.trim();
  const precio = precioInput.value.trim();
  const cantidad = cantidadInput.value.trim();

  if (!idProducto || !codigo || !nombre || !categoria || !precio || !cantidad) {
    alert('Por favor complete todos los campos.');
    return;
  }

  const productoData = { idProducto, codigo, nombre, categoria, precio, cantidad };

  // Si existe el ID, hacemos PUT (editar); si no, POST (crear)
  const metodo = existeProducto(idProducto) ? 'PUT' : 'POST';
  const url = metodo === 'POST' ? apiUrl : `${apiUrl}/${idProducto}`;

  fetch(url, {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productoData),
  })
    .then(res => {
      if (!res.ok) return res.json().then(e => Promise.reject(e.error || 'Error en la respuesta'));
      return res.json();
    })
    .then(() => {
      alert(metodo === 'POST' ? 'Producto agregado' : 'Producto actualizado');
      limpiarFormulario();
      cargarProductos();
    })
    .catch(err => alert('Error: ' + err));
});

// Verifica si ya existe un producto con ese ID (solo en frontend para saber si es PUT o POST)
function existeProducto(idProducto) {
  return Array.from(tablaProductosBody.children).some(
    row => row.children[0].textContent === idProducto
  );
}

// Llenar el formulario para editar
function editarProducto(idProducto) {
  fetch(apiUrl)
    .then(res => res.json())
    .then(data => {
      const producto = data.find(p => p.idProducto === idProducto);
      if (!producto) {
        alert('Producto no encontrado');
        return;
      }
      idProductoInput.value = producto.idProducto;
      codigoInput.value = producto.codigo;
      nombreInput.value = producto.nombre;
      categoriaInput.value = producto.categoria;
      precioInput.value = producto.precio;
      cantidadInput.value = producto.cantidad;
    })
    .catch(err => alert('Error al obtener producto: ' + err));
}

// Eliminar producto
function eliminarProducto(idProducto) {
  if (!confirm('¿Seguro que quieres eliminar este producto?')) return;

  fetch(`${apiUrl}/${idProducto}`, { method: 'DELETE' })
    .then(res => {
      if (!res.ok) throw new Error('Error al eliminar producto');
      return res.json();
    })
    .then(() => {
      alert('Producto eliminado');
      cargarProductos();
    })
    .catch(err => alert(err));
}

// Limpiar formulario
function limpiarFormulario() {
  idProductoInput.value = '';
  codigoInput.value = '';
  nombreInput.value = '';
  categoriaInput.value = '';
  precioInput.value = '';
  cantidadInput.value = '';
}
