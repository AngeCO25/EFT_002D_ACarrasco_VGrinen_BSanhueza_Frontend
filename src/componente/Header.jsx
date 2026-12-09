import { Navbar, Nav, Container, Badge, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useSesion } from "../datos/sesionContext";
import { esAdmin } from "../datos/sesion";

export default function Header({ totalCarrito }) {
  const { usuario, cerrar } = useSesion();
  const navegar = useNavigate();

  const salir = () => {
    cerrar();
    navegar("/");
  };

  return (
    <Navbar expand="lg" variant="dark" className="mb-4 navbar-cs">
      <Container>
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center">
          <img src="/img/logo.png" alt="CompraSegura" height="40" className="me-2" />
          CompraSegura
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu-principal" />
        <Navbar.Collapse id="menu-principal">
          <Nav className="ms-auto align-items-lg-center">
            <Nav.Link as={Link} to="/">Catálogo</Nav.Link>
            {esAdmin(usuario) && (
              <Nav.Link as={Link} to="/administracion">Administración</Nav.Link>
            )}
            {!usuario && <Nav.Link as={Link} to="/registro-cliente">Crear cuenta</Nav.Link>}
            {usuario && !esAdmin(usuario) && (
              <Nav.Link as={Link} to="/mis-pedidos">Mis pedidos</Nav.Link>
            )}
            <Nav.Link as={Link} to="/carrito">
              Carrito <Badge bg="light" text="dark">{totalCarrito}</Badge>
            </Nav.Link>
            {usuario ? (
              <>
                <Navbar.Text className="ms-lg-3 me-2">{usuario.nombre ?? usuario.correo}</Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={salir}>
                  Cerrar sesión
                </Button>
              </>
            ) : (
              <Nav.Link as={Link} to="/login">Iniciar sesión</Nav.Link>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
