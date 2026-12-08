import { useEffect, useState } from "react";
import { Container, Row, Col, Alert, Spinner } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import FiltroCategoria from "../componente/FiltroCategoria";
import TarjetaProducto from "../componente/TarjetaProducto";
import { listarCategorias, listarProductos } from "../datos/api";

export default function Catalogo({ alAgregar }) {
  const [categoria, setCategoria] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const navegar = useNavigate();
  const ubicacion = useLocation();

  // Las categorias se piden una sola vez
  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => setCategorias([]));
  }, []);

  // Los productos se vuelven a pedir cada vez que cambia el filtro
  useEffect(() => {
    let activo = true;
    setCargando(true);
    listarProductos(categoria)
      .then((lista) => {
        if (!activo) return;
        setProductos(lista);
        setError("");
      })
      .catch((e) => activo && setError(e.message))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [categoria]);

  const agregar = async (producto) => {
    try {
      await alAgregar(producto);
      setError("");
      setAviso("Producto agregado al carrito");
    } catch (e) {
      // Sin sesión (o sesión inválida) se lleva al login y luego se vuelve aquí
      if (e.status === 401) {
        navegar("/login", { state: { desde: ubicacion.pathname } });
        return;
      }
      setAviso("");
      setError(e.message);
    }
  };

  // Al elegir una categoria desde las pildoras bajamos directo al catálogo
  const elegirCategoria = (codigo) => {
    setCategoria(codigo);
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Container className="d-flex flex-column gap-5 py-4">
      {/* Bienvenida */}
      <section
        className="p-5 rounded-3"
        style={{
          // Igual que en Sodimac: oscuro solo donde va el texto (izquierda), la foto se ve nitida a la derecha
          backgroundImage:
            "linear-gradient(to right, rgba(20, 12, 6, 0.88) 0%, rgba(20, 12, 6, 0.75) 30%, rgba(20, 12, 6, 0.25) 60%, rgba(20, 12, 6, 0) 85%), url(/img/banner-catalogo.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          border: "1px solid var(--borde)",
          color: "#fff"
        }}
      >
        <h1 className="mb-3" style={{ letterSpacing: "-0.5px", color: "#fff", fontSize: "1.9rem" }}>
          Materiales de construcción al mejor precio
        </h1>
        <p className="mb-4" style={{ maxWidth: 560, opacity: 0.92 }}>
          Cemento, fierro, herramientas, pinturas y ferretería para tu obra o tu casa.
          Despacho a todo Chile en 48 horas hábiles.
        </p>
        <a href="#catalogo" className="btn btn-warning">
          Ver catálogo
        </a>
      </section>

      {/* Categorias en pildoras */}
      {categorias.length > 0 && (
        <section id="categorias" className="d-flex flex-column gap-3">
          <h2 className="h5 mb-0">Categorías</h2>
          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => elegirCategoria("")}
              className="btn btn-sm rounded-pill border-0 fw-medium"
              style={{
                background: categoria === "" ? "var(--rojo)" : "var(--madera-suave, #F7EFE7)",
                color: categoria === "" ? "#fff" : "var(--madera, #82461A)",
              }}
            >
              Todas
            </button>
            {categorias.map((cat) => (
              <button
                key={cat.codigo}
                type="button"
                onClick={() => elegirCategoria(cat.codigo)}
                className="btn btn-sm rounded-pill border-0 fw-medium"
                style={{
                  background: categoria === cat.codigo ? "var(--rojo)" : "var(--madera-suave, #F7EFE7)",
                  color: categoria === cat.codigo ? "#fff" : "var(--madera, #82461A)",
                }}
              >
                {cat.nombre}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Catálogo de productos */}
      <section id="catalogo" className="d-flex flex-column gap-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h2 className="h5 mb-0">Productos</h2>
          <FiltroCategoria valor={categoria} alCambiar={setCategoria} categorias={categorias} />
        </div>

        {aviso && <Alert variant="success">{aviso}</Alert>}
        {error && <Alert variant="danger">{error}</Alert>}

        {cargando ? (
          <div className="text-center py-4">
            <Spinner animation="border" role="status">
              <span className="visually-hidden">Cargando productos...</span>
            </Spinner>
          </div>
        ) : (
          <>
            <p className="text-muted">{productos.length} productos disponibles</p>

            <Row>
              {productos.map((producto) => (
                <Col xs={12} md={6} lg={3} key={producto.codigo} className="mb-4">
                  <TarjetaProducto producto={producto} alAgregar={agregar} />
                </Col>
              ))}
            </Row>
          </>
        )}
      </section>

      {/* Llamado a proveedores */}
      <section
        className="d-flex justify-content-between align-items-center flex-wrap gap-3 p-4 rounded-3"
        style={{ background: "var(--tinta)", color: "#fff" }}
      >
        <div>
          <h2 className="h5 mb-1 text-white">¿Eres proveedor?</h2>
          <p className="mb-0 small" style={{ opacity: 0.8 }}>
            Súmate a la red de proveedores de CompraSegura.
          </p>
        </div>
        <Link to="/registro" className="btn fw-semibold" style={{ background: "var(--lima)", color: "var(--tinta)" }}>
          Quiero ser proveedor
        </Link>
      </section>
    </Container>
  );
}
