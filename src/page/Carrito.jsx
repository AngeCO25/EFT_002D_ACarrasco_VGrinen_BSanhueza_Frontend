import { useEffect, useState } from "react";
import { Container, Table, Button, Form, Alert, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { leerCarrito, cambiarCantidad, quitarDelCarrito } from "../datos/api";
import { leerCarritoLocal, cambiarCantidadLocal, quitarDelCarritoLocal } from "../datos/carritoLocal";
import { formatearPrecio } from "../datos/formato";
import { useSesion } from "../datos/sesionContext";

const vacio = { items: [], cantidadTotal: 0, total: 0 };

export default function Carrito({ alCambiar }) {
  const [carrito, setCarrito] = useState(vacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const { usuario, expirarSesion } = useSesion();

  const mostrar = (datos) => {
    setCarrito(datos);
    alCambiar(datos.cantidadTotal);
  };

  const fallo = (e) => {
    if (e.status === 401) {
      expirarSesion();
      return;
    }
    setError(e.message);
  };

  // Con cuenta el carrito vive en el backend; sin cuenta, en este navegador
  useEffect(() => {
    let activo = true;
    if (!usuario) {
      setCarrito(leerCarritoLocal());
      setCargando(false);
      return undefined;
    }
    setCargando(true);
    leerCarrito()
      .then((datos) => activo && setCarrito(datos))
      .catch((e) => activo && fallo(e))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario]);

  const modificar = async (item, valor) => {
    const cantidad = Math.min(Math.max(Number(valor) || 1, 1), item.stock);
    try {
      setError("");
      if (!usuario) {
        mostrar(cambiarCantidadLocal(item.codigo, cantidad));
        return;
      }
      mostrar(await cambiarCantidad(item.codigo, cantidad));
    } catch (e) {
      fallo(e);
    }
  };

  const quitar = async (codigo) => {
    try {
      setError("");
      if (!usuario) {
        mostrar(quitarDelCarritoLocal(codigo));
        return;
      }
      mostrar(await quitarDelCarrito(codigo));
    } catch (e) {
      fallo(e);
    }
  };

  if (cargando) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando carrito...</span>
        </Spinner>
      </Container>
    );
  }

  if (carrito.items.length === 0) {
    return (
      <Container>
        <h1 className="h3 mb-3">Carrito de compras</h1>
        {error && <Alert variant="danger">{error}</Alert>}
        <p>No hay productos en el carrito.</p>
        <Link to="/" className="btn btn-warning">Ir al catálogo</Link>
      </Container>
    );
  }

  return (
    <Container>
      <h1 className="h3 mb-3">Carrito de compras</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      <Table responsive bordered>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Precio</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {carrito.items.map((item) => (
            <tr key={item.codigo}>
              <td>{item.nombre}</td>
              <td>{formatearPrecio(item.precio)}</td>
              <td>
                <Form.Control
                  type="number"
                  aria-label={"Cantidad de " + item.nombre}
                  value={item.cantidad}
                  min={1}
                  max={item.stock}
                  style={{ width: "90px" }}
                  onChange={(e) => modificar(item, e.target.value)}
                />
              </td>
              <td>{formatearPrecio(item.subtotal)}</td>
              <td>
                <Button
                  variant="outline-danger"
                  size="sm"
                  onClick={() => quitar(item.codigo)}
                >
                  Quitar
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <div className="d-flex justify-content-between align-items-center">
        <h2 className="h5">Total: {formatearPrecio(carrito.total)}</h2>
        <Link to="/checkout" className="btn btn-warning">Pagar</Link>
      </div>
    </Container>
  );
}
