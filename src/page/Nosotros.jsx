import { Container, Row, Col, Card } from "react-bootstrap";

export default function Nosotros() {
  return (
    <Container className="py-5">
      <Row className="mb-5">
        <Col md={8}>
          <h1>Conectamos la obra con el proveedor correcto</h1>
          <p className="text-muted">
            CompraSegura nació para resolver un problema simple: comprar materiales de construcción seguía dependiendo de planillas Excel y correos sueltos. Hoy conectamos 15 tiendas con cerca de 2.500 proveedores activos en un solo sistema.
          </p>
        </Col>
      </Row>
      <Row className="g-3 mb-5 text-center">
        <Col xs={6} md={3}>
          <Card className="h-100">
            <Card.Body>
              <h3>15</h3>
              <span className="text-muted small">tiendas en Chile</span>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="h-100">
            <Card.Body>
              <h3>2.500+</h3>
              <span className="text-muted small">proveedores activos</span>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="h-100">
            <Card.Body>
              <h3>5.000</h3>
              <span className="text-muted small">órdenes de compra al mes</span>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="h-100">
            <Card.Body>
              <h3>40+</h3>
              <span className="text-muted small">categorías de producto</span>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row className="g-4">
        <Col md={6}>
          <div className="p-4 rounded h-100" style={{ backgroundColor: "#F7EFE7" }}>
            <h2 className="h5" style={{ color: "#82461A" }}>Misión</h2>
            <p className="text-muted mb-0">
              Simplificar la compra de materiales de construcción para clientes y la gestión de proveedores para la empresa, en un mismo sistema.
            </p>
          </div>
        </Col>
        <Col md={6}>
          <div className="p-4 rounded h-100" style={{ backgroundColor: "#F7EFE7" }}>
            <h2 className="h5" style={{ color: "#82461A" }}>Visión</h2>
            <p className="text-muted mb-0">
              Ser la plataforma de referencia en gestión de proveedores para el retail de materiales de construcción en Chile.
            </p>
          </div>
        </Col>
      </Row>
    </Container>
  );
}