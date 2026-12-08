// Carrito para clientes sin cuenta (invitado). Vive solo en este navegador,
// en localStorage, y usa el mismo formato que entrega el backend
// ({ items, cantidadTotal, total }) para poder reusar los mismos componentes.

const CLAVE = "carritoInvitado";

const leerRaw = () => {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
};

const guardarRaw = (items) => {
  localStorage.setItem(CLAVE, JSON.stringify(items));
};

const armar = (items) => ({
  items: items.map((item) => ({ ...item, subtotal: item.precio * item.cantidad })),
  cantidadTotal: items.reduce((suma, item) => suma + item.cantidad, 0),
  total: items.reduce((suma, item) => suma + item.precio * item.cantidad, 0),
});

export const leerCarritoLocal = () => armar(leerRaw());

export const agregarAlCarritoLocal = (producto) => {
  const items = leerRaw();
  const existente = items.find((item) => item.codigo === producto.codigo);
  if (existente) {
    existente.cantidad = Math.min(existente.cantidad + 1, producto.stock);
  } else {
    items.push({
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precio,
      stock: producto.stock,
      cantidad: 1,
    });
  }
  guardarRaw(items);
  return armar(items);
};

export const cambiarCantidadLocal = (codigo, cantidad) => {
  const items = leerRaw();
  const item = items.find((i) => i.codigo === codigo);
  if (item) item.cantidad = cantidad;
  guardarRaw(items);
  return armar(items);
};

export const quitarDelCarritoLocal = (codigo) => {
  const items = leerRaw().filter((i) => i.codigo !== codigo);
  guardarRaw(items);
  return armar(items);
};

export const vaciarCarritoLocal = () => {
  guardarRaw([]);
  return armar([]);
};
