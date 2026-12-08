import { describe, it, expect } from "vitest";
import {
  validarRut,
  validarNombre,
  validarNombrePersona,
  validarApellidos,
  validarCorreo,
  validarCorreoEmpresa,
  validarTelefono,
  validarSeleccion,
  validarDias,
  validarDireccion,
  validarClaveNueva,
  validarRepetirClave,
  formatearTelefono,
  calcularFuerzaClave
} from "./validaciones";

describe("validarRut", () => {
  it("acepta un RUT valido, tambien con K", () => {
    expect(validarRut("761234560")).toBe("");
    
    expect(validarRut("1000005k")).toBe("");
  });

  it("rechaza vacio, puntos o guion, largo y caracteres invalidos", () => {
    expect(validarRut("")).not.toBe("");
    expect(validarRut("76.123.456-0")).toMatch(/sin puntos/i);
    expect(validarRut("12345")).toMatch(/entre 7 y 9/i);
    expect(validarRut("76123A560")).toMatch(/solo números/i);
  });

  it("rechaza un digito verificador incorrecto", () => {
    expect(validarRut("761234561")).toMatch(/no es válido/i);
  });
});

describe("validarNombre", () => {
  it("acepta letras, numeros y puntos", () => {
    expect(validarNombre("Ferreteria Nacional 2 S.A.")).toBe("");
  });

  it("rechaza vacio, muy corto, muy largo y simbolos", () => {
    expect(validarNombre("")).not.toBe("");
    expect(validarNombre("A")).toMatch(/al menos 2/i);
    expect(validarNombre("a".repeat(101))).toMatch(/100/);
    expect(validarNombre("Empresa #1")).toMatch(/símbolos/i);
  });
});

describe("validarCorreo", () => {
  it("acepta solo los dominios que exige el caso: duoc.cl, profesor.duoc.cl y gmail.com", () => {
    expect(validarCorreo("acarrasco@duoc.cl")).toBe("");
    expect(validarCorreo("rchacon@profesor.duoc.cl")).toBe("");
    expect(validarCorreo("angela.carrasco@gmail.com")).toBe("");
  });

  it("rechaza vacio", () => {
    expect(validarCorreo("")).toMatch(/ingrese el correo/i);
  });

  // Un solo mensaje para cualquier correo invalido, sin importar la regla que falle
  it.each([
    "a".repeat(100) + "@gmail.com",
    "con espacio@gmail.com",
    "sinarroba.cl",
    "@gmail.com",
    "a@gmail.com",
    "a#b@gmail.com",
    "ana@",
    "contacto@empresa.cl",
    "angela.carrasco@outlook.com",
    "ana@gmail.co",
    "ana@duoc.com"
  ])("rechaza %j con un mensaje unico", (valor) => {
    expect(validarCorreo(valor)).toMatch(/duoc\.cl.*gmail\.com/i);
  });
});

describe("validarCorreoEmpresa", () => {
  it("acepta correos de contacto comercial comunes, sin restringir a duoc.cl/gmail.com", () => {
    expect(validarCorreoEmpresa("contacto@empresa.cl")).toBe("");
    expect(validarCorreoEmpresa("contacto@nueva.cl")).toBe("");
    expect(validarCorreoEmpresa("ventas@ferreteria-sur.com")).toBe("");
  });

  it("rechaza vacio y formatos invalidos", () => {
    expect(validarCorreoEmpresa("")).toMatch(/ingrese el correo/i);
    expect(validarCorreoEmpresa("sinarroba.cl")).not.toBe("");
    expect(validarCorreoEmpresa("a@gmail.co")).not.toBe("");
  });
});

describe("validarNombrePersona", () => {
  it("acepta un nombre valido", () => {
    expect(validarNombrePersona("Angela")).toBe("");
    expect(validarNombrePersona("Maria Jose")).toBe("");
  });

  it("rechaza vacio, muy largo, simbolos y palabras muy cortas", () => {
    expect(validarNombrePersona("")).toMatch(/ingrese su nombre/i);
    expect(validarNombrePersona("a".repeat(51))).toMatch(/50 caracteres/i);
    expect(validarNombrePersona("Angela2")).toMatch(/solo letras/i);
    expect(validarNombrePersona("Angela A")).toMatch(/al menos 2 letras/i);
  });
});

describe("validarApellidos", () => {
  it("acepta dos apellidos", () => {
    expect(validarApellidos("Carrasco Soto")).toBe("");
  });

  it("rechaza vacio, muy largo, un solo apellido, simbolos y palabras muy cortas", () => {
    expect(validarApellidos("")).toMatch(/ingrese sus apellidos/i);
    expect(validarApellidos("a".repeat(101))).toMatch(/100 caracteres/i);
    expect(validarApellidos("Carrasco")).toMatch(/al menos dos apellidos/i);
    expect(validarApellidos("Carrasco2 Soto")).toMatch(/solo letras/i);
    expect(validarApellidos("Carrasco A")).toMatch(/al menos 2 letras/i);
  });
});

describe("validarTelefono", () => {
  it("acepta 9 digitos que empiezan en 9, con o sin prefijo", () => {
    expect(validarTelefono("+56 912345678")).toBe("");
    expect(validarTelefono("912345678")).toBe("");
  });

  it("rechaza vacio o formato incorrecto", () => {
    expect(validarTelefono("+56 ")).toMatch(/ingrese/i);
    expect(validarTelefono("+56 812345678")).toMatch(/9 dígitos/i);
    expect(validarTelefono("+56 91234")).toMatch(/9 dígitos/i);
  });
});

describe("validarSeleccion, validarDias y validarDireccion", () => {
  it("seleccion", () => {
    expect(validarSeleccion("")).not.toBe("");
    expect(validarSeleccion("CAT001")).toBe("");
  });

  it("dias", () => {
    expect(validarDias("")).not.toBe("");
    expect(validarDias("2.5")).toMatch(/entero/i);
    expect(validarDias("0")).toMatch(/entre 1 y 60/i);
    expect(validarDias("61")).toMatch(/entre 1 y 60/i);
    expect(validarDias("15")).toBe("");
  });

  it("direccion", () => {
    expect(validarDireccion("")).not.toBe("");
    expect(validarDireccion("a".repeat(301))).toMatch(/300/);
    expect(validarDireccion("Siempre")).not.toBe("");
    expect(validarDireccion("Siempre Viva")).not.toBe("");
    expect(validarDireccion("S 742")).not.toBe("");
    expect(validarDireccion("Siempre 123a")).not.toBe("");
    expect(validarDireccion("Siempre Viva 742")).toBe("");
    expect(validarDireccion("Los Aromos #1234")).toBe("");
  });
});

describe("validarClaveNueva y validarRepetirClave", () => {
  it("acepta una clave con largo, mayuscula, minuscula y numero", () => {
    expect(validarClaveNueva("Clave1234")).toBe("");
  });

  it.each([
    ["", /ingrese/i],
    ["Cl1", /entre 8 y 10/i],
    ["clave12345", /mayúscula/i],
    ["CLAVE12345", /minúscula/i],
    ["ClaveClave", /número/i]
  ])("rechaza %j", (valor, mensaje) => {
    expect(validarClaveNueva(valor)).toMatch(mensaje);
  });

  it("repetir clave compara con la original", () => {
    expect(validarRepetirClave("", "Clave1234")).toMatch(/repita/i);
    expect(validarRepetirClave("Otra1234", "Clave1234")).toMatch(/no coinciden/i);
    expect(validarRepetirClave("Clave1234", "Clave1234")).toBe("");
  });
});

describe("formatearTelefono", () => {
  it("agrega el prefijo +56 si falta", () => {
    expect(formatearTelefono("")).toBe("+56 ");
    expect(formatearTelefono("912345678")).toBe("+56 912345678");
  });

  it("quita letras y simbolos", () => {
    expect(formatearTelefono("+56 9ab1-2")).toBe("+56 912");
  });

  it("no repite el 56 y limita a 9 digitos", () => {
    expect(formatearTelefono("56912345678")).toBe("+56 912345678");
    expect(formatearTelefono("+56 9123456789999")).toBe("+56 912345678");
  });

  it("recupera el prefijo si el usuario intenta borrarlo", () => {
    expect(formatearTelefono("+56")).toBe("+56 ");
  });
});

describe("calcularFuerzaClave", () => {
  it("no muestra nada con la clave vacia", () => {
    expect(calcularFuerzaClave("").nivel).toBe("");
  });

  it("clasifica en debil, media y fuerte", () => {
    expect(calcularFuerzaClave("abc").nivel).toBe("debil");
    expect(calcularFuerzaClave("Abcdefgh").nivel).toBe("media");
    expect(calcularFuerzaClave("Clave1234").nivel).toBe("fuerte");
    expect(calcularFuerzaClave("Clave1234").porcentaje).toBe(100);
  });
});
