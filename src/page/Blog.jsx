import { Container, Row, Col, Card, Badge } from "react-bootstrap";

const articulos = [
  {
    categoria: "Guías",
    titulo: "Cómo elegir el cemento correcto según tu proyecto",
    fecha: "12 nov 2026 · 4 min de lectura",
    imagen: "/img/blog-cemento.jpg",
  },
  {
    categoria: "Empresa",
    titulo: "Así evaluamos el cumplimiento de nuestros proveedores",
    fecha: "5 nov 2026 · 3 min de lectura",
    imagen: "/img/blog-proveedores-cumplimiento.jpg",
  },
  {
    categoria: "Guías",
    titulo: "5 herramientas eléctricas que no pueden faltar en tu taller",
    fecha: "28 oct 2026 · 5 min de lectura",
    imagen: "/img/blog-herramientas-electricas.jpg",
  },
];

export default function Blog() {
  return (
    <Container className="py-5">
      <h1 className="mb-4">Blog</h1>
      <Row className="g-4">
        {articulos.map((a) => (
          <Col md={4} key={a.titulo}>
            <Card className="h-100">
              {a.imagen ? (
                <Card.Img
                  variant="top"
                  src={a.imagen}
                  alt={a.titulo}
                  style={{ aspectRatio: "16/9", objectFit: "cover" }}
                />
              ) : (
                <div
                  className="d-flex align-items-center justify-content-center text-muted small"
                  style={{ aspectRatio: "16/9", backgroundColor: "#E9E9EA" }}
                >
                  Imagen
                </div>
              )}
              <Card.Body>
                <Badge bg="light" text="dark" className="mb-2">{a.categoria}</Badge>
                <h2 className="h6">{a.titulo}</h2>
                <span className="text-muted small">{a.fecha}</span>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}