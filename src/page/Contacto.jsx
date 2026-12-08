import { useState } from "react";
import { Container, Row, Col, Card, Form, Button } from "react-bootstrap";

export default function Contacto() {
  const [enviado, setEnviado] = useState(false);

  const enviar = (e) => {
    e.preventDefault();
    setEnviado(true);
  };

  return (
    <Container className="py-5">
      <Row className="g-4">
        <Col md={7}>
          <Card>
            <Card.Body>
              <h1 className="h4 mb-4">Escríbenos</h1>
              {enviado && (
                <div className="alert alert-success">Tu mensaje fue enviado, te contactaremos pronto.</div>
              )}
              <Form onSubmit={enviar}>
                <Form.Group className="mb-3">
                  <Form.Label>Nombre</Form.Label>
                  <Form.Control placeholder="Tu nombre" required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Correo</Form.Label>
                  <Form.Control type="email" placeholder="correo@ejemplo.cl" required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Asunto</Form.Label>
                  <Form.Control placeholder="¿En qué te podemos ayudar?" required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Mensaje</Form.Label>
                  <Form.Control as="textarea" rows={5} placeholder="Escribe tu mensaje" required />
                </Form.Group>
                <Button type="submit" variant="warning">Enviar mensaje</Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col md={5}>
          <Card className="mb-3">
            <Card.Body>
              <strong className="d-block small">Casa matriz</strong>
              <span className="text-muted small">Av. Industrial 4500, Quilicura, Santiago</span>
            </Card.Body>
          </Card>
          <Card className="mb-3">
            <Card.Body>
              <strong className="d-block small">Teléfono</strong>
              <span className="text-muted small">+56 2 2345 6789</span>
            </Card.Body>
          </Card>
          <Card>
            <Card.Body>
              <strong className="d-block small">Horario de atención</strong>
              <span className="text-muted small">Lunes a viernes, 9:00 a 18:30</span>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}