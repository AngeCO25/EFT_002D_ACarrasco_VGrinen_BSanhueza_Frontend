import { useCallback, useEffect, useState } from "react";
import { Container, Table, Button, Alert, Modal, Spinner, Form } from "react-bootstrap";
import { listarPedidos, solicitarDevolucion } from "../datos/api";
import { formatearPrecio } from "../datos/formato";
import { useSesion } from "../datos/sesionContext";

const vacio = { cantidad: 1, motivo: "" };

// Historial de pedidos del cliente, con la opcion de solicitar la devolucion de un producto.
export default function MisPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  // null = modal cerrado; { pedidoItem } = solicitando devolucion de esa linea
  const [solicitando, setSolicitando] = useState(null);
  const [valores, setValores] = useState(vacio);
  const [errorModal, setErrorModal] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { expirarSesion } = useSesion();

  const fallo = useCallback(
    (e) => {
      if (e.status === 401) {
        expirarSesion();
        return;
      }
      setError(e.message);
    },
    [expirarSesion]
  );

  const cargar = useCallback(async () => {
    try {
      setPedidos(await listarPedidos());
      setError("");
    } catch (e) {
      fallo(e);
    } finally {
      setCargando(false);
    }
  }, [fallo]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirSolicitud = (item) => {
    setValores({ cantidad: 1, motivo: "" });
    setErrorModal("");
    setSolicitando({ pedidoItem: item });
  };

  const cambiar = (e) => {
    const { name, value } = e.target;
    setValores((previos) => ({ ...previos, [name]: value }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErrorModal("");
    try {
      await solicitarDevolucion({
        pedidoItemId: solicitando.pedidoItem.id,
        cantidad: Number(valores.cantidad),
        motivo: valores.motivo
      });
      setSolicitando(null);
      setAviso("Solicitud de devolución enviada. El administrador la revisará.");
    } catch (e) {
      if (e.status === 401) {
        fallo(e);
        return;
      }
      setErrorModal(e.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container>
      <h1 className="h3 mb-3">Mis pedidos</h1>

      {aviso && <Alert variant="success" dismissible onClose={() => setAviso("")}>{aviso}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando pedidos...</span>
          </Spinner>
        </div>
      ) : pedidos.length === 0 ? (
        <p className="text-muted">Todavía no tienes pedidos.</p>
      ) : (
        pedidos.map((pedido) => (
          <div key={pedido.id} className="mb-4 border rounded p-3">
            <div className="d-flex justify-content-between mb-2">
              <strong>Pedido #{pedido.id}</strong>
              <span className="text-muted small">{new Date(pedido.fecha).toLocaleString("es-CL")}</span>
            </div>
            <Table responsive size="sm" className="mb-2">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pedido.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.nombre}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatearPrecio(item.subtotal)}</td>
                    <td>
                      <Button variant="outline-secondary" size="sm" onClick={() => abrirSolicitud(item)}>
                        Solicitar devolución
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="text-end fw-semibold">Total: {formatearPrecio(pedido.total)}</div>
          </div>
        ))
      )}

      <Modal show={Boolean(solicitando)} onHide={() => setSolicitando(null)}>
        <Form onSubmit={enviar}>
          <Modal.Header closeButton>
            <Modal.Title as="h2" className="h5">Solicitar devolución</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {errorModal && <Alert variant="danger">{errorModal}</Alert>}
            <p className="text-muted small">
              Producto: <strong>{solicitando?.pedidoItem.nombre}</strong> (compraste {solicitando?.pedidoItem.cantidad})
            </p>
            <Form.Group className="mb-3" controlId="cantidad">
              <Form.Label>Cantidad a devolver</Form.Label>
              <Form.Control
                type="number"
                name="cantidad"
                min={1}
                max={solicitando?.pedidoItem.cantidad}
                value={valores.cantidad}
                onChange={cambiar}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="motivo">
              <Form.Label>Motivo</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="motivo"
                maxLength={255}
                value={valores.motivo}
                onChange={cambiar}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setSolicitando(null)}>Cancelar</Button>
            <Button type="submit" variant="warning" disabled={enviando}>
              {enviando ? "Enviando..." : "Enviar solicitud"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
