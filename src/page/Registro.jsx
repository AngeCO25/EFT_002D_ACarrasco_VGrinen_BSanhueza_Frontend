import { useEffect, useState } from "react";
import { Container, Card, Form, Row, Col, Button, Alert, ProgressBar, InputGroup } from "react-bootstrap";
import { regiones, comunasDeRegion } from "../datos/regiones";
import {
  validarRut,
  validarNombre,
  validarCorreoEmpresa,
  validarTelefono,
  validarSeleccion,
  validarDias,
  validarDireccion,
  validarClaveNueva,
  validarRepetirClave,
  formatearTelefono,
  calcularFuerzaClave,
  PREFIJO_TELEFONO
} from "../datos/validaciones";
import { listarCategorias, registrarProveedor } from "../datos/api";
import IconoOjo from "../componente/IconoOjo";

const COLOR_FUERZA = { debil: "danger", media: "warning", fuerte: "success" };

const vacio = {
  rut: "",
  nombre: "",
  correo: "",
  telefono: PREFIJO_TELEFONO,
  categoria: "",
  dias: "",
  region: "",
  comuna: "",
  direccion: "",
  clave: "",
  repetirClave: ""
};

// Cada campo con su regla. Todas devuelven "" cuando el valor es correcto
const reglas = {
  rut: validarRut,
  nombre: validarNombre,
  correo: validarCorreoEmpresa,
  telefono: validarTelefono,
  categoria: validarSeleccion,
  dias: validarDias,
  region: validarSeleccion,
  comuna: validarSeleccion,
  direccion: validarDireccion,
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

// Grupo de etiqueta + control + pista + mensaje de error
function Campo({ id, etiqueta, pista, error, columnas = 6, children }) {
  return (
    <Col md={columnas}>
      <Form.Group className="mb-3" controlId={id}>
        <Form.Label>{etiqueta}</Form.Label>
        {children}
        <Form.Text muted className="d-block">{pista}</Form.Text>
        <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
      </Form.Group>
    </Col>
  );
}

export default function Registro() {
  const [valores, setValores] = useState(vacio);
  // Un campo solo muestra su error despues de que el usuario lo toca
  const [tocados, setTocados] = useState({});
  const [duplicado, setDuplicado] = useState("");
  // Errores que devuelve el backend (400): { campo: "mensaje" }
  const [erroresServidor, setErroresServidor] = useState({});
  const [aviso, setAviso] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [categorias, setCategorias] = useState([]);
  const [verClave, setVerClave] = useState(false);
  const [verRepetirClave, setVerRepetirClave] = useState(false);

  // Las categorias vienen del backend (GET /api/categorias)
  useEffect(() => {
    let activo = true;
    listarCategorias()
      .then((lista) => activo && setCategorias(lista))
      .catch(() => activo && setCategorias([]));
    return () => {
      activo = false;
    };
  }, []);

  const errores = calcularErrores(valores);
  const hayErrores = Object.values(errores).some(Boolean);
  const comunas = comunasDeRegion(valores.region);
  const fuerza = calcularFuerzaClave(valores.clave);

  const cambiar = (e) => {
    const { name, value } = e.target;
    const nuevo = name === "telefono" ? formatearTelefono(value) : value;

    setValores((previos) => {
      const siguiente = { ...previos, [name]: nuevo };
      // Al cambiar de region la comuna anterior deja de ser valida
      if (name === "region") siguiente.comuna = "";
      return siguiente;
    });
    setTocados((previos) => ({ ...previos, [name]: true }));
    setErroresServidor((previos) => ({ ...previos, [name]: undefined }));
    if (name === "rut" || name === "correo") setDuplicado("");
  };

  const errorDe = (campo) => {
    if (erroresServidor[campo]) return erroresServidor[campo];
    if (!tocados[campo]) return "";
    if (campo === "rut" && duplicado) return duplicado;
    return errores[campo];
  };

  // Propiedades comunes de todos los controles del formulario
  const control = (campo) => ({
    name: campo,
    value: valores[campo],
    onChange: cambiar,
    isInvalid: Boolean(errorDe(campo)),
    isValid: Boolean(tocados[campo]) && !errorDe(campo)
  });

  const enviar = async (e) => {
    e.preventDefault();
    setAviso(null);
    setEnviando(true);

    try {
      // El backend repite las validaciones y responde 409 si el RUT o el correo ya existen
      const respuesta = await registrarProveedor({
        rut: valores.rut.trim().toUpperCase(),
        nombre: valores.nombre.trim(),
        correo: valores.correo.trim().toLowerCase(),
        telefono: valores.telefono,
        categoria: valores.categoria,
        dias: Number(valores.dias),
        region: valores.region,
        comuna: valores.comuna,
        direccion: valores.direccion.trim(),
        clave: valores.clave
      });

      setAviso({
        tipo: "success",
        texto: `Solicitud de ${respuesta?.usuario?.nombre ?? valores.nombre.trim()} enviada. Podrá ingresar cuando el administrador apruebe su registro.`
      });
      setValores(vacio);
      setTocados({});
      setErroresServidor({});
    } catch (err) {
      if (err.status === 409) {
        setDuplicado(err.message);
        setTocados((previos) => ({ ...previos, rut: true }));
        setAviso({ tipo: "danger", texto: "El RUT o el correo ya existen en el sistema." });
      } else {
        // 400: cada mensaje va bajo su campo; otros errores (503, etc.) se muestran arriba
        if (err.errores) setErroresServidor(err.errores);
        setAviso({ tipo: "danger", texto: err.message });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Container className="text-start">
      <section
        className="p-5 rounded-3 mb-4"
        style={{
          // Oscuro solo donde va el texto (izquierda); las caras del equipo y el logo
          // de la polera quedan nitidos, sin overlay encima
          backgroundImage:
            "linear-gradient(to right, rgba(20, 12, 6, 0.88) 0%, rgba(20, 12, 6, 0.75) 30%, rgba(20, 12, 6, 0.25) 60%, rgba(20, 12, 6, 0) 85%), url(/img/banner-proveedores.jpg)",
          backgroundSize: "cover",
          // Mas arriba la foto (centrado cerca del top) para que no se corten las caras
          backgroundPosition: "center 20%",
          color: "#fff"
        }}
      >
        <h1 className="h3 mb-2" style={{ color: "#fff" }}>Súmate como proveedor de CompraSegura</h1>
        <p className="mb-0" style={{ maxWidth: 560, opacity: 0.92 }}>
          Completa tus datos para crear tu cuenta de proveedor. La solicitud
          queda pendiente hasta que el administrador la apruebe.
        </p>
      </section>
      <Card className="mb-4">
        <Card.Header as="h2" className="h5">Registro de proveedor</Card.Header>
        <Card.Body>
          {aviso && <Alert variant={aviso.tipo}>{aviso.texto}</Alert>}

          <p className="text-muted">
            Este formulario es para empresas que quieren ser proveedoras de
            CompraSegura. La cuenta queda pendiente hasta que el administrador
            la apruebe.
          </p>

          <Form noValidate onSubmit={enviar}>
            <Row>
              <Campo id="rut" etiqueta="RUT" error={errorDe("rut")}
                pista="Sin puntos ni guion. Ejemplo: 761234560">
                <Form.Control type="text" maxLength={9} autoComplete="off" {...control("rut")} />
              </Campo>

              <Campo id="nombre" etiqueta="Nombre o razón social" error={errorDe("nombre")}
                pista="Letras, números y puntos.">
                <Form.Control type="text" maxLength={100} autoComplete="organization" {...control("nombre")} />
              </Campo>

              <Campo id="correo" etiqueta="Correo" error={errorDe("correo")}
                pista="Correo de contacto de la empresa. Ejemplo: contacto@empresa.cl">
                <Form.Control type="email" maxLength={100} autoComplete="email" {...control("correo")} />
              </Campo>

              <Campo id="telefono" etiqueta="Teléfono" error={errorDe("telefono")}
                pista="Escriba los 9 dígitos después del +56. Ejemplo: +56 912345678">
                <Form.Control type="tel" inputMode="tel" maxLength={13} autoComplete="tel-national" {...control("telefono")} />
              </Campo>

              <Campo id="categoria" etiqueta="Categoría que provee" error={errorDe("categoria")}
                pista="Rubro principal de la empresa.">
                <Form.Select {...control("categoria")}>
                  <option value="">Seleccione una categoría</option>
                  {categorias.map((cat) => (
                    <option key={cat.codigo} value={cat.codigo}>{cat.nombre}</option>
                  ))}
                </Form.Select>
              </Campo>

              <Campo id="dias" etiqueta="Días de entrega" error={errorDe("dias")}
                pista="Plazo habitual, entre 1 y 60 días.">
                <Form.Control type="number" min={1} max={60} {...control("dias")} />
              </Campo>

              <Campo id="region" etiqueta="Región" error={errorDe("region")}
                pista="Al elegir región se cargan sus comunas.">
                <Form.Select {...control("region")}>
                  <option value="">Seleccione una región</option>
                  {regiones.map((r) => (
                    <option key={r.nombre} value={r.nombre}>{r.nombre}</option>
                  ))}
                </Form.Select>
              </Campo>

              <Campo id="comuna" etiqueta="Comuna" error={errorDe("comuna")}
                pista="Depende de la región elegida.">
                <Form.Select {...control("comuna")}>
                  <option value="">Seleccione una comuna</option>
                  {comunas.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Form.Select>
              </Campo>

              <Campo id="direccion" etiqueta="Dirección" error={errorDe("direccion")}
                columnas={12}>
                <Form.Control type="text" maxLength={300} autoComplete="street-address" {...control("direccion")} />
              </Campo>

              <Campo id="clave" etiqueta="Contraseña" error={errorDe("clave")}
                pista="Entre 8 y 10 caracteres, con mayúscula, minúscula y número.">
                <InputGroup hasValidation>
                  <Form.Control type={verClave ? "text" : "password"} maxLength={10} autoComplete="new-password" {...control("clave")} />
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
                {fuerza.nivel && (
                  <div className="mt-2">
                    <ProgressBar
                      now={fuerza.porcentaje}
                      variant={COLOR_FUERZA[fuerza.nivel]}
                      style={{ height: 6 }}
                      aria-label="Fuerza de la contraseña"
                    />
                    <small>{fuerza.texto}</small>
                  </div>
                )}
              </Campo>

              <Campo id="repetirClave" etiqueta="Repetir contraseña" error={errorDe("repetirClave")}
                pista="Debe ser igual a la anterior.">
                <InputGroup hasValidation>
                  <Form.Control type={verRepetirClave ? "text" : "password"} maxLength={10} autoComplete="new-password" {...control("repetirClave")} />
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
              </Campo>
            </Row>

            <Button type="submit" variant="warning" className="w-100" disabled={hayErrores || enviando}>
              {enviando ? "Enviando..." : "Enviar solicitud de registro"}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
