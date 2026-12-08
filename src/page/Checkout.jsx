import { useEffect, useState } from "react";
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import { leerCarrito, pagar, getUsuario } from "../datos/api";
import { formatearPrecio } from "../datos/formato";
import { useSesion } from "../datos/sesionContext";
import { validarDireccion, validarTelefono, formatearTelefono, PREFIJO_TELEFONO } from "../datos/validaciones";

const DESPACHO = 3500;

// Nombre de quien recibe el pedido: solo letras y espacios, al menos 2 palabras
function validarNombreEnvio(valor) {
  const texto = valor.trim();
  if (texto === "") return "Ingrese el nombre de quien recibe.";
  if (texto.length > 100) return "No puede superar los 100 caracteres.";
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(texto)) return "Solo letras y espacios.";
  if (texto.split(/\s+/).filter(Boolean).length < 2) return "Ingrese nombre y apellido.";
  return "";
}

// Comuna de destino: solo se exige que no quede vacia
function validarComuna(valor) {
  const texto = valor.trim();
  if (texto === "") return "Ingrese la comuna.";
  if (texto.length > 50) return "No puede superar los 50 caracteres.";
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(texto)) return "Solo letras y espacios.";
  return "";
}

const reglasEnvio = {
  nombre: validarNombreEnvio,
  direccion: validarDireccion,
  comuna: validarComuna,
  telefono: validarTelefono
};

export default function Checkout({ alCambiar }) {
  const [carrito, setCarrito] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");
  const navegar = useNavigate();
  const { expirarSesion } = useSesion();
  const usuario = getUsuario();

  // Una vez que el backend tenga separados nombre y apellidos, aqui se arman juntos
  const nombreUsuario = [usuario?.nombre, usuario?.apellidos].filter(Boolean).join(" ");

  const [envio, setEnvio] = useState({
    nombre: nombreUsuario,
    direccion: "",
    comuna: "",
    telefono: PREFIJO_TELEFONO
  });
  const [tocados, setTocados] = useState({});

  const erroresEnvio = Object.fromEntries(
    Object.keys(reglasEnvio).map((campo) => [campo, reglasEnvio[campo](envio[campo])])
  );
  const hayErroresEnvio = Object.values(erroresEnvio).some(Boolean);

  const cambiarEnvio = (e) => {
    const { name, value } = e.target;
    const nuevo = name === "telefono" ? formatearTelefono(value) : value;
    setEnvio((previos) => ({ ...previos, [name]: nuevo }));
    setTocados((previos) => ({ ...previos, [name]: true }));
  };

  const controlEnvio = (campo) => ({
    name: campo,
    value: envio[campo],
    onChange: cambiarEnvio,
    isInvalid: Boolean(tocados[campo]) && Boolean(erroresEnvio[campo]),
    isValid: Boolean(tocados[campo]) && !erroresEnvio[campo]
  });

  useEffect(() => {
    let activo = true;
    leerCarrito()
      .then((datos) => activo && setCarrito(datos))
      .catch(() => activo && setCarrito({ items: [], cantidadTotal: 0, total: 0 }));
    return () => {
      activo = false;
    };
  }, []);

  const confirmar = async () => {
    try {
      setProcesando(true);
      setError("");
      const pedido = await pagar();
      // El pedido ya se creó: el carrito queda vacío tanto en el backend como en el contador del encabezado
      alCambiar(0);
      navegar("/confirmacion", { state: { pedido, despacho: DESPACHO } });
    } catch (e) {
      if (e.status === 401) {
        expirarSesion();
        return;
      }
      setError(e.message);
      setProcesando(false);
    }
  };

  if (!carrito) {
    return (
      <Container className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </Container>
    );
  }

  if (carrito.items.length === 0) {
    return (
      <Container>
        <h1 className="h4 mb-3">Checkout</h1>
        <p>No hay productos en el carrito.</p>
        <Link to="/" className="btn btn-warning">Ir al catálogo</Link>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <p className="text-muted small mb-3">Paso 2 de 3 · Pago y envío</p>
      {error && <Alert variant="danger">{error}</Alert>}
      <Row className="g-4">
        <Col md={7}>
          <Card className="mb-4">
            <Card.Body>
              <h2 className="h6 mb-3">Datos de envío</h2>
              <Row className="g-3">
                <Col xs={12}>
                  <Form.Label>Nombre completo</Form.Label>
                  <Form.Control maxLength={100} {...controlEnvio("nombre")} />
                  <Form.Control.Feedback type="invalid">{erroresEnvio.nombre}</Form.Control.Feedback>
                </Col>
                <Col xs={12}>
                  <Form.Label>Dirección</Form.Label>
                  <Form.Control maxLength={300} placeholder="Calle y número. Ejemplo: Los Aromos 1234" {...controlEnvio("direccion")} />
                  <Form.Control.Feedback type="invalid">{erroresEnvio.direccion}</Form.Control.Feedback>
                </Col>
                <Col md={6}>
                  <Form.Label>Comuna</Form.Label>
                  <Form.Control maxLength={50} placeholder="Comuna" {...controlEnvio("comuna")} />
                  <Form.Control.Feedback type="invalid">{erroresEnvio.comuna}</Form.Control.Feedback>
                </Col>
                <Col md={6}>
                  <Form.Label>Teléfono</Form.Label>
                  <Form.Control maxLength={13} placeholder="+56 9 ...." {...controlEnvio("telefono")} />
                  <Form.Control.Feedback type="invalid">{erroresEnvio.telefono}</Form.Control.Feedback>
                </Col>
              </Row>
            </Card.Body>
          </Card>
          <Card>
            <Card.Body>
              <h2 className="h6 mb-3">Método de pago</h2>
              <Form.Check type="radio" name="pago" id="pago-tarjeta" label="Tarjeta de crédito o débito" defaultChecked className="mb-2" />
              <Form.Check type="radio" name="pago" id="pago-transferencia" label="Transferencia bancaria" className="mb-3" />
              <Row className="g-3">
                <Col md={6}>
                  <Form.Label>Número de tarjeta</Form.Label>
                  <Form.Control placeholder="•••• •••• •••• ••••" />
                </Col>
                <Col md={3}>
                  <Form.Label>Vencimiento</Form.Label>
                  <Form.Control placeholder="MM/AA" />
                </Col>
                <Col md={3}>
                  <Form.Label>CVV</Form.Label>
                  <Form.Control placeholder="•••" />
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
        <Col md={5}>
          <Card>
            <Card.Body>
              <h2 className="h6 mb-3">Resumen</h2>
              <div className="d-flex justify-content-between text-muted small mb-2">
                <span>Subtotal</span>
                <span>{formatearPrecio(carrito.total)}</span>
              </div>
              <div className="d-flex justify-content-between text-muted small mb-2">
                <span>Despacho</span>
                <span>{formatearPrecio(DESPACHO)}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold border-top pt-2 mb-3">
                <span>Total</span>
                <span>{formatearPrecio(carrito.total + DESPACHO)}</span>
              </div>
              <Button variant="warning" className="w-100 mb-2" onClick={confirmar} disabled={procesando || hayErroresEnvio}>
                {procesando ? "Procesando..." : "Confirmar y pagar"}
              </Button>
              <Link to="/carrito" className="d-block text-center small">← Volver al carrito</Link>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}