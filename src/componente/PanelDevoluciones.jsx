import { useCallback, useEffect, useState } from "react";
import { Table, Button, Alert, Spinner, Form, Badge } from "react-bootstrap";
import { listarDevoluciones, aprobarDevolucion, rechazarDevolucion } from "../datos/api";
import { useSesion } from "../datos/sesionContext";

const colorEstado = { SOLICITADA: "warning", APROBADA: "success", RECHAZADA: "danger" };

// El admin revisa las solicitudes de devolucion de los clientes y las aprueba o rechaza.
// Al aprobar, el backend devuelve el stock del producto automaticamente.
export default function PanelDevoluciones() {
  const [devoluciones, setDevoluciones] = useState([]);
  const [filtro, setFiltro] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [procesando, setProcesando] = useState(null);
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
      setDevoluciones(await listarDevoluciones(filtro));
      setError("");
    } catch (e) {
      fallo(e);
    } finally {
      setCargando(false);
    }
  }, [filtro, fallo]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const resolver = async (id, accion) => {
    setProcesando(id);
    try {
      if (accion === "aprobar") {
        await aprobarDevolucion(id);
        setAviso("Devolucion aprobada, el stock del producto fue repuesto.");
      } else {
        await rechazarDevolucion(id);
        setAviso("Devolucion rechazada.");
      }
      await cargar();
    } catch (e) {
      fallo(e);
    } finally {
      setProcesando(null);
    }
  };

  return (
    <div>
      <Form.Group className="mb-3" style={{ maxWidth: 260 }} controlId="filtroEstado">
        <Form.Label>Filtrar por estado</Form.Label>
        <Form.Select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todas</option>
          <option value="SOLICITADA">Solicitada</option>
          <option value="APROBADA">Aprobada</option>
          <option value="RECHAZADA">Rechazada</option>
        </Form.Select>
      </Form.Group>

      {aviso && <Alert variant="success" dismissible onClose={() => setAviso("")}>{aviso}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando devoluciones...</span>
          </Spinner>
        </div>
      ) : (
        <Table responsive bordered hover>
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Motivo</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {devoluciones.map((d) => (
              <tr key={d.id}>
                <td>#{d.pedidoId}</td>
                <td>{d.nombreProducto}</td>
                <td>{d.cantidad}</td>
                <td>{d.motivo}</td>
                <td><Badge bg={colorEstado[d.estado]}>{d.estado}</Badge></td>
                <td className="text-nowrap">
                  {d.estado === "SOLICITADA" && (
                    <>
                      <Button
                        variant="outline-success"
                        size="sm"
                        className="me-2"
                        disabled={procesando === d.id}
                        onClick={() => resolver(d.id, "aprobar")}
                      >
                        Aprobar
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        disabled={procesando === d.id}
                        onClick={() => resolver(d.id, "rechazar")}
                      >
                        Rechazar
                      </Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {devoluciones.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-muted">No hay devoluciones.</td>
              </tr>
            )}
          </tbody>
        </Table>
      )}
    </div>
  );
}
