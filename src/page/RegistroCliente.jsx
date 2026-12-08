import { useState } from "react";
import { Container, Card, Form, Button, Alert, InputGroup } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  validarRut,
  validarNombrePersona,
  validarApellidos,
  validarCorreo,
  validarClaveNueva,
  validarRepetirClave
} from "../datos/validaciones";
import { registrarCliente } from "../datos/api";
import IconoOjo from "../componente/IconoOjo";

const vacio = { rut: "", nombre: "", apellidos: "", correo: "", clave: "", repetirClave: "" };

// Registro breve: esta no es la parte principal del sistema (la principal es el de proveedor)
const reglas = {
  rut: validarRut,
  nombre: validarNombrePersona,
  apellidos: validarApellidos,
  correo: validarCorreo,
  clave: validarClaveNueva,
  repetirClave: (valor, todos) => validarRepetirClave(valor, todos.clave)
};

function calcularErrores(valores) {
  const errores = {};
  for (const campo in reglas) {
    errores[campo] = reglas[campo](valores[campo], valores);
  }
  return errores;
}


export default function RegistroCliente() {
  const [valores, setValores] = useState(vacio);
  // Los mensajes de error solo se muestran despues de intentar enviar el formulario
  const [intentado, setIntentado] = useState(false);
  const [duplicado, setDuplicado] = useState("");
  const [erroresServidor, setErroresServidor] = useState({});
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [verClave, setVerClave] = useState(false);
  const [verRepetirClave, setVerRepetirClave] = useState(false);
  const errores = calcularErrores(valores);
  const hayErrores = Object.values(errores).some(Boolean);

  // Lo único que se sugiere mientras se escribe es lo que falta en la contraseña
  const requisitosClave = [
    { cumple: valores.clave.length >= 8 && valores.clave.length <= 10, texto: "entre 8 y 10 caracteres" },
    { cumple: /[A-Z]/.test(valores.clave), texto: "una mayúscula" },
    { cumple: /[a-z]/.test(valores.clave), texto: "una minúscula" },
    { cumple: /[0-9]/.test(valores.clave), texto: "un número" }
  ];
  const faltantesClave = requisitosClave.filter((r) => !r.cumple).map((r) => r.texto);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setValores((previos) => ({ ...previos, [name]: value }));
    setErroresServidor((previos) => ({ ...previos, [name]: undefined }));
    if (name === "correo") setDuplicado("");
  };

  const errorDe = (campo) => {
    if (erroresServidor[campo]) return erroresServidor[campo];
    if (!intentado) return "";
    if (campo === "correo" && duplicado) return duplicado;
    return errores[campo];
  };

  const control = (campo) => ({
    name: campo,
    value: valores[campo],
    onChange: cambiar,
    isInvalid: intentado && Boolean(errorDe(campo)),
    isValid: intentado && !errorDe(campo)
  });

  const enviar = async (e) => {
    e.preventDefault();
    setAviso(null);
    setIntentado(true);

    // Si hay campos invalidos, solo se muestran sus mensajes: no se llama al backend
    if (hayErrores) return;

    setEnviando(true);
    try {
      await registrarCliente({
        rut: valores.rut.trim().toUpperCase(),
        nombre: valores.nombre.trim(),
        apellidos: valores.apellidos.trim(),
        correo: valores.correo.trim().toLowerCase(),
        clave: valores.clave
      });

      setAviso({ tipo: "success", texto: "" });
      setValores(vacio);
      setIntentado(false);
    } catch (err) {
      if (err.status === 409) {
        setDuplicado(err.message);
        setAviso({ tipo: "danger", texto: "El correo ya está registrado." });
      } else {
        if (err.errores) setErroresServidor(err.errores);
        setAviso({ tipo: "danger", texto: err.message });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="text-start" style={{ maxWidth: 480 }}>
      <Card className="mb-4">
        <Card.Header as="h1" className="h5">Crear cuenta</Card.Header>
        <Card.Body>
          {aviso && (
            <Alert variant={aviso.tipo}>
              {aviso.tipo === "success" ? (
                <>Cuenta creada exitosamente. Ya puedes <Link to="/login">iniciar sesión</Link>.</>
              ) : (
                aviso.texto
              )}
            </Alert>
          )}

          <Form noValidate onSubmit={enviar}>
            <Form.Group className="mb-3" controlId="rut">
              <Form.Label>RUT</Form.Label>
              <Form.Control type="text" maxLength={9} autoComplete="off" placeholder="Ingrese RUT" {...control("rut")} />
              <Form.Control.Feedback type="invalid">{errorDe("rut")}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="nombre">
              <Form.Label>Nombre</Form.Label>
              <Form.Control type="text" maxLength={50} autoComplete="given-name" placeholder="Ingrese su nombre" {...control("nombre")} />
              <Form.Control.Feedback type="invalid">{errorDe("nombre")}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="apellidos">
              <Form.Label>Apellidos</Form.Label>
              <Form.Control type="text" maxLength={100} autoComplete="family-name" placeholder="Ingrese sus apellidos" {...control("apellidos")} />
              <Form.Control.Feedback type="invalid">{errorDe("apellidos")}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="correo">
              <Form.Label>Correo</Form.Label>
              <Form.Control type="email" maxLength={100} autoComplete="email" placeholder="Ingrese correo" {...control("correo")} />
              <Form.Control.Feedback type="invalid">{errorDe("correo")}</Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="clave">
              <Form.Label>Contraseña</Form.Label>
              <InputGroup hasValidation>
                <Form.Control
                  type={verClave ? "text" : "password"}
                  maxLength={10}
                  autoComplete="new-password"
                  placeholder="Ingrese contraseña"
                  {...control("clave")}
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => setVerClave((previo) => !previo)}
                  aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  <IconoOjo visible={verClave} />
                </Button>
                <Form.Control.Feedback type="invalid">{errorDe("clave")}</Form.Control.Feedback>
              </InputGroup>
              {valores.clave !== "" && faltantesClave.length > 0 && (
                <Form.Text className="d-block text-muted">
                  Falta: {faltantesClave.join(", ")}.
                </Form.Text>
              )}
            </Form.Group>

            <Form.Group className="mb-3" controlId="repetirClave">
              <Form.Label>Repetir contraseña</Form.Label>
              <InputGroup hasValidation>
                <Form.Control
                  type={verRepetirClave ? "text" : "password"}
                  maxLength={10}
                  autoComplete="new-password"
                  placeholder="Repita la contraseña"
                  {...control("repetirClave")}
                />
                <Button
                  variant="outline-secondary"
                  type="button"
                  onClick={() => setVerRepetirClave((previo) => !previo)}
                  aria-label={verRepetirClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  <IconoOjo visible={verRepetirClave} />
                </Button>
                <Form.Control.Feedback type="invalid">{errorDe("repetirClave")}</Form.Control.Feedback>
              </InputGroup>
            </Form.Group>

            <Button type="submit" variant="warning" className="w-100" disabled={enviando}>
              {enviando ? "Enviando..." : "Crear cuenta"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
