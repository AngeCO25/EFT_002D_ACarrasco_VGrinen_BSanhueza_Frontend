// Cada validador recibe el valor del campo y devuelve un mensaje de error.
// Si el valor es correcto devuelve "" (texto vacío).

function digitoCorrecto(rut) {
  const cuerpo = rut.slice(0, -1);
  const entregado = rut.slice(-1);
  let suma = 0;
  let multiplo = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }

  const resto = 11 - (suma % 11);
  let esperado = String(resto);
  if (resto === 11) esperado = "0";
  if (resto === 10) esperado = "K";

  return entregado === esperado;
}

export function validarRut(valor) {
  const rut = valor.trim().toUpperCase();

  if (rut === "") return "Ingrese el RUT.";
  if (rut.includes(".") || rut.includes("-")) return "Escriba el RUT sin puntos ni guion.";
  if (rut.length < 7 || rut.length > 9) return "El RUT debe tener entre 7 y 9 caracteres.";
  if (!/^[0-9]+[0-9K]$/.test(rut)) return "Solo números y, si corresponde, una K al final.";
  if (!digitoCorrecto(rut)) return "El RUT no es válido, revise el último carácter.";

  return "";
}

export function validarNombre(valor) {
  const texto = valor.trim();

  if (texto === "") return "Ingrese el nombre o razón social.";
  if (texto.length < 2) return "Debe tener al menos 2 caracteres.";
  if (texto.length > 100) return "No puede superar los 100 caracteres.";
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9 .]+$/.test(texto)) return "No se permiten símbolos.";

  return "";
}

// Nombre y apellidos de una persona, como campos separados: asi lo pide la pauta
// para el registro de cliente (Nombre max 50, Apellidos max 100)
export function validarNombrePersona(valor) {
  const texto = valor.trim();

  if (texto === "") return "Ingrese su nombre.";
  if (texto.length > 50) return "No puede superar los 50 caracteres.";
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(texto)) return "Solo letras y espacios.";

  const palabras = texto.split(/\s+/).filter(Boolean);
  if (palabras.some((palabra) => palabra.length < 2)) return "Cada palabra debe tener al menos 2 letras.";

  return "";
}

export function validarApellidos(valor) {
  const texto = valor.trim();

  if (texto === "") return "Ingrese sus apellidos.";
  if (texto.length > 100) return "No puede superar los 100 caracteres.";
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü ]+$/.test(texto)) return "Solo letras y espacios.";

  const palabras = texto.split(/\s+/).filter(Boolean);
  if (palabras.length < 2) return "Ingrese al menos dos apellidos.";
  if (palabras.some((palabra) => palabra.length < 2)) return "Cada palabra debe tener al menos 2 letras.";

  return "";
}

// El caso exige, para el correo de personas (cliente / inicio de sesion / usuario),
// que sea solo de estos tres dominios
const DOMINIOS_CORREO_PERMITIDOS = ["duoc.cl", "profesor.duoc.cl", "gmail.com"];

export function validarCorreo(valor) {
  const correo = valor.trim().toLowerCase();
  const mensaje = "Solo se aceptan correos @duoc.cl, @profesor.duoc.cl o @gmail.com.";

  if (correo === "") return "Ingrese el correo.";
  if (correo.length > 100) return mensaje;
  if (correo.includes(" ")) return mensaje;

  const partes = correo.split("@");
  if (partes.length !== 2) return mensaje;

  const [antes, despues] = partes;
  if (antes.length < 2) return mensaje;
  if (!/^[a-z0-9._-]+$/.test(antes)) return mensaje;

  if (!DOMINIOS_CORREO_PERMITIDOS.includes(despues)) return mensaje;

  return "";
}

// El correo de la empresa proveedora no esta restringido a esos 3 dominios
// (no es un requisito de la pauta, es el contacto comercial de la empresa)
export function validarCorreoEmpresa(valor) {
  const correo = valor.trim().toLowerCase();
  const mensaje = "Ingrese un correo válido, por ejemplo contacto@empresa.cl.";

  if (correo === "") return "Ingrese el correo.";
  if (correo.length > 100) return mensaje;
  if (correo.includes(" ")) return mensaje;

  const partes = correo.split("@");
  if (partes.length !== 2) return mensaje;

  const [antes, despues] = partes;
  if (antes.length < 2) return mensaje;
  if (/^[.-]/.test(antes) || /[.-]$/.test(antes)) return mensaje;
  if (/[.-]{2,}/.test(antes)) return mensaje;
  if (!/^[a-z0-9._-]+$/.test(antes)) return mensaje;

  if (despues === "") return mensaje;
  if (despues.startsWith("-") || despues.endsWith("-")) return mensaje;
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(despues)) return mensaje;

  return "";
}

export function validarTelefono(valor) {
  const digitos = valor.trim().replace(/^\+?56\s*/, "").replace(/[^0-9]/g, "");

  if (digitos === "") return "Ingrese un teléfono.";
  if (!/^9[0-9]{8}$/.test(digitos)) return "Deben ser 9 dígitos empezando en 9.";

  return "";
}

export function validarSeleccion(valor) {
  return valor === "" ? "Seleccione una opción." : "";
}

export function validarDias(valor) {
  if (valor.trim() === "") return "Ingrese los días de entrega.";

  const dias = Number(valor);
  if (!Number.isInteger(dias)) return "Debe ser un número entero.";
  if (dias < 1 || dias > 60) return "Debe estar entre 1 y 60 días.";

  return "";
}

export function validarDireccion(valor) {
  const texto = valor.trim();
  const mensaje = "Ingrese la calle y el número. Ejemplo: Los Aromos 1234";

  if (texto === "") return "Ingrese la dirección.";
  if (texto.length > 300) return "No puede superar los 300 caracteres.";

  const palabras = texto.split(/\s+/);
  if (palabras.length < 2) return mensaje;

  const numero = palabras[palabras.length - 1];
  const calle = palabras.slice(0, -1);

  // la última palabra es el número de la casa: solo dígitos, con # opcional adelante
  if (!/^#?\d+$/.test(numero)) return mensaje;

  // las palabras anteriores forman el nombre de la calle: solo letras, mínimo 2 letras cada una
  const soloLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+$/;
  for (const palabra of calle) {
    if (!soloLetras.test(palabra) || palabra.length < 2) return mensaje;
  }

  return "";
}

export function validarClaveNueva(valor) {
  if (valor === "") return "Ingrese una contraseña.";
  if (valor.length < 8 || valor.length > 10) return "Debe tener entre 8 y 10 caracteres.";
  if (!/[A-Z]/.test(valor)) return "Debe incluir al menos una mayúscula.";
  if (!/[a-z]/.test(valor)) return "Debe incluir al menos una minúscula.";
  if (!/[0-9]/.test(valor)) return "Debe incluir al menos un número.";

  return "";
}

// En React no se lee el DOM: la clave original llega como segundo parámetro
export function validarRepetirClave(valor, original) {
  if (valor === "") return "Repita la contraseña.";
  if (valor !== original) return "Las contraseñas no coinciden.";

  return "";
}

export const PREFIJO_TELEFONO = "+56 ";

// Mantiene siempre el prefijo +56 y deja solo números (máximo 9 dígitos)
export function formatearTelefono(valor) {
  let digitos;

  if (valor.startsWith(PREFIJO_TELEFONO)) {
    digitos = valor.slice(PREFIJO_TELEFONO.length).replace(/[^0-9]/g, "");
  } else {
    digitos = valor.replace(/[^0-9]/g, "");
    if (digitos.startsWith("56")) digitos = digitos.slice(2);
  }

  return PREFIJO_TELEFONO + digitos.slice(0, 9);
}

// Cuenta cuántos requisitos cumple la clave: largo, mayúscula, minúscula y número
export function calcularFuerzaClave(valor) {
  if (valor === "") return { nivel: "", texto: "", porcentaje: 0 };

  const puntos = [
    valor.length >= 8 && valor.length <= 10,
    /[A-Z]/.test(valor),
    /[a-z]/.test(valor),
    /[0-9]/.test(valor)
  ].filter(Boolean).length;

  if (puntos === 4) return { nivel: "fuerte", texto: "Contraseña fuerte", porcentaje: 100 };
  if (puntos === 3) return { nivel: "media", texto: "Contraseña media", porcentaje: 66 };
  return { nivel: "debil", texto: "Contraseña débil", porcentaje: 33 };
}
