import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./componente/Header";
import Footer from "./componente/Footer";
import ProveedorSesion from "./componente/ProveedorSesion";
import RutaProtegida from "./componente/RutaProtegida";
import Catalogo from "./page/Catalogo";
import DetalleProducto from "./page/DetalleProducto";
import Carrito from "./page/Carrito";
import Checkout from "./page/Checkout";
import Confirmacion from "./page/Confirmacion";
import Registro from "./page/Registro";
import RegistroCliente from "./page/RegistroCliente";
import Login from "./page/Login";
import Administracion from "./page/Administracion";
import MisPedidos from "./page/MisPedidos";
import Nosotros from "./page/Nosotros";
import Contacto from "./page/Contacto";
import Blog from "./page/Blog";
import { agregarAlCarrito, leerCarrito } from "./datos/api";
import { agregarAlCarritoLocal, leerCarritoLocal } from "./datos/carritoLocal";
import { useSesion } from "./datos/sesionContext";

function Aplicacion() {
  const { usuario, expirarSesion } = useSesion();
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!usuario) {
      setTotal(leerCarritoLocal().cantidadTotal);
      return undefined;
    }
    let activo = true;
    leerCarrito()
      .then((carrito) => activo && setTotal(carrito.cantidadTotal))
      .catch(() => activo && setTotal(0));
    return () => {
      activo = false;
    };
  }, [usuario]);

  const agregar = useCallback(
    async (producto) => {
      // Sin cuenta: el carrito vive en este navegador (localStorage)
      if (!usuario) {
        const carrito = agregarAlCarritoLocal(producto);
        setTotal(carrito.cantidadTotal);
        return;
      }
      try {
        const carrito = await agregarAlCarrito(producto.codigo);
        setTotal(carrito.cantidadTotal);
      } catch (e) {
        if (e.status === 401) expirarSesion();
        throw e;
      }
    },
    [usuario, expirarSesion]
  );

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header totalCarrito={total} />
      <div className="flex-grow-1">
      <Routes>
        <Route path="/" element={<Catalogo alAgregar={agregar} />} />
        <Route path="/producto/:codigo" element={<DetalleProducto alAgregar={agregar} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/registro-cliente" element={<RegistroCliente />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/carrito" element={<Carrito alCambiar={setTotal} />} />
        <Route
          path="/checkout"
          element={
            <RutaProtegida>
              <Checkout alCambiar={setTotal} />
            </RutaProtegida>
          }
        />
        <Route
          path="/confirmacion"
          element={
            <RutaProtegida>
              <Confirmacion />
            </RutaProtegida>
          }
        />
        <Route
          path="/administracion"
          element={
            <RutaProtegida soloAdmin>
              <Administracion />
            </RutaProtegida>
          }
        />
        <Route
          path="/mis-pedidos"
          element={
            <RutaProtegida>
              <MisPedidos />
            </RutaProtegida>
          }
        />
      </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ProveedorSesion>
        <Aplicacion />
      </ProveedorSesion>
    </BrowserRouter>
  );
}