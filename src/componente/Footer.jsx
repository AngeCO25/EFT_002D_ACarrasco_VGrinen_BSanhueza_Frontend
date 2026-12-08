import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-white border-top py-4 mt-5">
      <div className="container d-flex justify-content-between align-items-start flex-wrap gap-4">
        <div className="d-flex flex-column gap-2">
          <strong className="small">Empresa</strong>
          <Link to="/nosotros" className="small text-muted text-decoration-none">Nosotros</Link>
          <Link to="/blog" className="small text-muted text-decoration-none">Blog</Link>
          <Link to="/contacto" className="small text-muted text-decoration-none">Contacto</Link>
        </div>
        <p className="small text-muted fst-italic mb-0">
          © 2026 CompraSegura.<br />Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
