import { useCallback, useEffect, useMemo, useState } from "react";
import { SesionContext } from "../datos/sesionContext";
import { login, cerrarSesion, getUsuario, usuarioActual } from "../datos/api";
import { normalizarUsuario } from "../datos/sesion";

// Guarda quién inició sesión y lo restaura al recargar la página a partir del usuario guardado en localStorage
export default function ProveedorSesion({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    const guardado = getUsuario();

    if (!guardado?.id) {
      setCargando(false);
      return undefined;
    }

    // Valida la sesión con el backend (GET /api/auth/me). Si responde 401 api.js ya borró al usuario.
    // Ante un fallo de red (503, gateway caído) se confía en lo guardado para no sacar al usuario por error.
    usuarioActual()
      .then((datos) => activo && setUsuario(normalizarUsuario(datos)))
      .catch((error) => {
        if (activo && error.status !== 401) setUsuario(normalizarUsuario(guardado));
      })
      .finally(() => activo && setCargando(false));

    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (correo, clave) => {
    const datos = await login(correo, clave);
    const nuevo = normalizarUsuario(datos);
    setUsuario(nuevo);
    return nuevo;
  }, []);

  const cerrar = useCallback(() => {
    cerrarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, cargando, iniciarSesion, cerrar, expirarSesion: cerrar }),
    [usuario, cargando, iniciarSesion, cerrar]
  );

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}
