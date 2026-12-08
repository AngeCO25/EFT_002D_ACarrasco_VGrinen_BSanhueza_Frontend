import { Container, Table, Button } from "react-bootstrap";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import { formatearPrecio } from "../datos/formato";

export default function Confirmacion() {
  const { state } = useLocation();
  const navegar = useNavigate();

  if (!state?.pedido) {
    return <Navigate to="/" replace />;
  }

  const { pedido, despacho } = state;

  return (
    <Container className="py-5 d-flex justify-content-center">
      <div className="bg-white border rounded p-5 text-center" style={{ maxWidth: "480px" }}>
        <div
          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: "56px", height: "56px", backgroundColor: "#E7F3E2" }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2F6B1F" strokeWidth="2.5">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 className="h5 mb-2">¡Compra exitosa!</h1>
        <p className="text-muted small">
          Tu pedido <strong>#{pedido.id}</strong> fue confirmado. Te llegará un correo con el detalle y el seguimiento del despacho.
        </p>
        <Table size="sm" borderless className="text-start small mx-auto" style={{ maxWidth: "320px" }}>
          <tbody>
            <tr>
              <td className="text-muted">Total pagado</td>
              <td className="fw-semibold">{formatearPrecio((pedido.total ?? 0) + (despacho ?? 0))}</td>
            </tr>
            <tr>
              <td className="text-muted">Método de pago</td>
              <td>Tarjeta •••• 4417</td>
            </tr>
            <tr>
              <td className="text-muted">Despacho estimado</td>
              <td>48 horas hábiles</td>
            </tr>
          </tbody>
        </Table>
        <Button variant="warning" onClick={() => navegar("/")} className="mt-2">
          Volver a la tienda
        </Button>
      </div>
    </Container>
  );
}