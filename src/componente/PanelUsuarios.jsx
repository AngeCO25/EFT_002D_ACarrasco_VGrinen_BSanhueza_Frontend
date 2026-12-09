import { useCallback, useEffect, useState } from "react";
import { Table, Button, Alert, Modal, Spinner, Form } from "react-bootstrap";
import {
  listarUsuariosSistema,
  crearUsuarioSistema,
  actualizarUsuarioSistema,
  eliminarUsuarioSistema
} from "../datos/api";
import { useSesion } from "../datos/sesionContext";

const vacio = { nombre: "", correo: "", rol: "CLIENTE", clave: "" };

// CRUD de cuentas ADMIN y CLIENTE. Las de PROVEEDOR se manejan en el panel de registros,
// no aqui (por eso el backend las rechaza si se intentan crear/editar desde este panel).
export default function PanelUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  // null = modal cerrado; { usuario: null } = crear; { usuario } = editar
  const [edicion, setEdicion] = useState(null);
  const [valores, setValores] = useState(vacio);
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [porEliminar, setPorEliminar] = useState(null);
  const { usuario: miUsuario, expirarSesion } = useSesion();

  const fallo = useCallback(
    (e) => {
      if (e.status === 401) {
        expirarSesion();
        return;
      }
      setError(e.message);
    },
    [expirarSesion]
  );

  const cargar = useCallback(async () => {
    try {
      setUsuarios(await listarUsuariosSistema());
      setError("");
    } catch (e) {
      fallo(e);
    } finally {
      setCargando(false);
    }
  }, [fallo]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const abrirCrear = () => {
    setValores(vacio);
    setErrorModal("");
    setEdicion({ usuario: null });
  };

  const abrirEditar = (u) => {
    setValores({ nombre: u.nombre, correo: u.correo, rol: u.rol, clave: "" });
    setErrorModal("");
    setEdicion({ usuario: u });
  };

  const cambiar = (e) => {
    const { name, value } = e.target;
    setValores((previos) => ({ ...previos, [name]: value }));
  };

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setErrorModal("");
    try {
      if (edicion.usuario) {
        await actualizarUsuarioSistema(edicion.usuario.id, valores);
      } else {
        await crearUsuarioSistema(valores);
      }
      setEdicion(null);
      setAviso(edicion.usuario ? "Usuario actualizado." : "Usuario creado.");
      await cargar();
    } catch (e) {
      if (e.status === 401) {
        fallo(e);
        return;
      }
      setErrorModal(e.message);
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    const u = porEliminar;
    setPorEliminar(null);
    try {
      await eliminarUsuarioSistema(u.id);
      setError("");
      setAviso("Usuario " + u.correo + " eliminado.");
      await cargar();
    } catch (e) {
      fallo(e);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-end align-items-center mb-3">
        <Button variant="warning" onClick={abrirCrear}>
          Nuevo usuario
        </Button>
      </div>

      {aviso && <Alert variant="success" dismissible onClose={() => setAviso("")}>{aviso}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {cargando ? (
        <div className="text-center py-4">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando usuarios...</span>
          </Spinner>
        </div>
      ) : (
        <Table responsive bordered hover>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.nombre}</td>
                <td>{u.correo}</td>
                <td>{u.rol}</td>
                <td className="text-nowrap">
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    className="me-2"
                    aria-label={"Editar " + u.nombre}
                    onClick={() => abrirEditar(u)}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    aria-label={"Eliminar " + u.nombre}
                    disabled={u.id === miUsuario?.id}
                    onClick={() => setPorEliminar(u)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center text-muted">No hay usuarios.</td>
              </tr>
            )}
          </tbody>
        </Table>
      )}

      <Modal show={Boolean(edicion)} onHide={() => setEdicion(null)}>
        <Form onSubmit={guardar}>
          <Modal.Header closeButton>
            <Modal.Title as="h2" className="h5">
              {edicion?.usuario ? "Editar usuario" : "Nuevo usuario"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {errorModal && <Alert variant="danger">{errorModal}</Alert>}
            <Form.Group className="mb-3" controlId="nombre">
              <Form.Label>Nombre</Form.Label>
              <Form.Control name="nombre" value={valores.nombre} onChange={cambiar} required maxLength={100} />
            </Form.Group>
            <Form.Group className="mb-3" controlId="correo">
              <Form.Label>Correo</Form.Label>
              <Form.Control type="email" name="correo" value={valores.correo} onChange={cambiar} required />
            </Form.Group>
            <Form.Group className="mb-3" controlId="rol">
              <Form.Label>Rol</Form.Label>
              <Form.Select name="rol" value={valores.rol} onChange={cambiar}>
                <option value="CLIENTE">Cliente</option>
                <option value="ADMIN">Administrador</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3" controlId="clave">
              <Form.Label>
                {edicion?.usuario ? "Nueva contrasena (dejar en blanco para no cambiarla)" : "Contrasena"}
              </Form.Label>
              <Form.Control
                type="password"
                name="clave"
                value={valores.clave}
                onChange={cambiar}
                required={!edicion?.usuario}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setEdicion(null)}>Cancelar</Button>
            <Button type="submit" variant="warning" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={Boolean(porEliminar)} onHide={() => setPorEliminar(null)}>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="h5">Eliminar usuario</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Se eliminara la cuenta de <strong>{porEliminar?.nombre}</strong> ({porEliminar?.correo}).
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setPorEliminar(null)}>Cancelar</Button>
          <Button variant="danger" onClick={confirmarEliminar}>Eliminar</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
