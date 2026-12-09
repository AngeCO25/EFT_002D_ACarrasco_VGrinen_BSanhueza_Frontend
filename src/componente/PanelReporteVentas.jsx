import { useCallback, useEffect, useState } from "react";
import { Table, Button, Alert, Spinner, Form, Row, Col, Card } from "react-bootstrap";
import { generarReporteVentas } from "../datos/api";
import { formatearPrecio } from "../datos/formato";
import { useSesion } from "../datos/sesionContext";

function primerDiaDelMes() {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().slice(0, 10);
}
function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

// Reporte de ventas: por defecto muestra el mes actual, se puede cambiar el rango de fechas.
export default function PanelReporteVentas() {
  const [desde, setDesde] = useState(primerDiaDelMes());
  const [hasta, setHasta] = useState(hoyISO());
  const [reporte, setReporte] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const { expirarSesion } = useSesion();

  const generar = useCallback(
    async (e) => {
      e?.preventDefault();
      setCargando(true);
      try {
        setReporte(await generarReporteVentas(desde, hasta));
        setError("");
      } catch (err) {
        if (err.status === 401) {
          expirarSesion();
          return;
        }
        setError(err.message);
      } finally {
        setCargando(false);
      }
    },
    [desde, hasta, expirarSesion]
  );

  useEffect(() => {
    generar();
    // Solo al entrar a la pestana: el rango inicial es el mes actual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <Form className="row g-2 align-items-end mb-3" onSubmit={generar}>
        <Form.Group as={Col} xs="auto" controlId="desde">
          <Form.Label>Desde</Form.Label>
          <Form.Control type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        </Form.Group>
        <Form.Group as={Col} xs="auto" controlId="hasta">
          <Form.Label>Hasta</Form.Label>
          <Form.Control type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        </Form.Group>
        <Col xs="auto">
          <Button type="submit" variant="warning">Generar</Button>
        </Col>
      </Form>

      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Generando reporte...</span>
          </Spinner>
        </div>
      ) : (
        reporte && (
          <>
            <Row className="mb-3 g-3">
              <Col sm={6} md={4}>
                <Card body>
                  <div className="text-muted small">Ventas totales</div>
                  <div className="h4 mb-0">{formatearPrecio(reporte.totalVentas)}</div>
                </Card>
              </Col>
              <Col sm={6} md={4}>
                <Card body>
                  <div className="text-muted small">Unidades vendidas</div>
                  <div className="h4 mb-0">{reporte.unidadesVendidas}</div>
                </Card>
              </Col>
            </Row>

            <Table responsive bordered hover>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Unidades</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {reporte.porProducto.map((linea) => (
                  <tr key={linea.codigo}>
                    <td>{linea.codigo}</td>
                    <td>{linea.nombre}</td>
                    <td>{linea.unidades}</td>
                    <td>{formatearPrecio(linea.total)}</td>
                  </tr>
                ))}
                {reporte.porProducto.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-muted">No hay ventas en ese rango.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </>
        )
      )}
    </div>
  );
}
