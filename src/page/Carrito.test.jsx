import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Carrito from "./Carrito";
import { SesionContext } from "../datos/sesionContext";
import { leerCarrito, cambiarCantidad, quitarDelCarrito } from "../datos/api";
import { agregarAlCarritoLocal } from "../datos/carritoLocal";
import { formatearPrecio } from "../datos/formato";

vi.mock("../datos/api", () => ({
  leerCarrito: vi.fn(),
  cambiarCantidad: vi.fn(),
  quitarDelCarrito: vi.fn(),
}));

const item = {
  codigo: "P001",
  nombre: "Cemento Portland 25 kg",
  imagen: "/img/prod-cemento.jpg",
  precio: 6490,
  cantidad: 2,
  stock: 120,
  subtotal: 12980,
};
const conItem = { items: [item], cantidadTotal: 2, total: 12980 };
const vacio = { items: [], cantidadTotal: 0, total: 0 };

function montar(usuario, alCambiar = vi.fn(), expirarSesion = vi.fn()) {
  render(
    <SesionContext.Provider value={{ usuario, cargando: false, expirarSesion }}>
      <MemoryRouter>
        <Carrito alCambiar={alCambiar} />
      </MemoryRouter>
    </SesionContext.Provider>
  );
  return { alCambiar, expirarSesion };
}

describe("Carrito (con cuenta)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    leerCarrito.mockResolvedValue(conItem);
  });

  const sesion = () => montar({ rol: "proveedor" });

  it("muestra los productos y el total que entrega el backend", async () => {
    sesion();

    expect(await screen.findByText("Cemento Portland 25 kg")).toBeInTheDocument();
    expect(screen.getByText(formatearPrecio(6490))).toBeInTheDocument();
    expect(screen.getByLabelText("Cantidad de Cemento Portland 25 kg")).toHaveValue(2);
    expect(screen.getByRole("heading", { name: "Total: " + formatearPrecio(12980) })).toBeInTheDocument();
  });

  it("avisa cuando el carrito esta vacio", async () => {
    leerCarrito.mockResolvedValue(vacio);

    sesion();

    expect(await screen.findByText("No hay productos en el carrito.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ir al cat[aá]logo/i })).toHaveAttribute("href", "/");
  });

  it("cambia la cantidad en el backend y actualiza el contador", async () => {
    cambiarCantidad.mockResolvedValue({
      items: [{ ...item, cantidad: 3, subtotal: 19470 }],
      cantidadTotal: 3,
      total: 19470,
    });

    const { alCambiar } = sesion();
    fireEvent.change(await screen.findByLabelText("Cantidad de Cemento Portland 25 kg"), {
      target: { value: "3" },
    });

    expect(cambiarCantidad).toHaveBeenCalledWith("P001", 3);
    expect(await screen.findByRole("heading", { name: "Total: " + formatearPrecio(19470) })).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(3);
  });

  it("no permite pedir mas que el stock ni menos de uno", async () => {
    cambiarCantidad.mockResolvedValue(conItem);

    sesion();
    const campo = await screen.findByLabelText("Cantidad de Cemento Portland 25 kg");
    fireEvent.change(campo, { target: { value: "999" } });
    fireEvent.change(campo, { target: { value: "0" } });

    expect(cambiarCantidad).toHaveBeenNthCalledWith(1, "P001", 120);
    expect(cambiarCantidad).toHaveBeenNthCalledWith(2, "P001", 1);
  });

  it("quita un producto", async () => {
    const user = userEvent.setup();
    quitarDelCarrito.mockResolvedValue(vacio);

    const { alCambiar } = sesion();
    await user.click(await screen.findByRole("button", { name: /quitar/i }));

    expect(quitarDelCarrito).toHaveBeenCalledWith("P001");
    expect(await screen.findByText("No hay productos en el carrito.")).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(0);
  });

  it("el boton pagar lleva a la pagina de checkout", async () => {
    sesion();

    expect(await screen.findByRole("link", { name: /pagar/i })).toHaveAttribute("href", "/checkout");
  });

  it("cierra la sesion si el token vencio (401)", async () => {
    leerCarrito.mockRejectedValue(Object.assign(new Error("Sesion vencida."), { status: 401 }));

    const { expirarSesion } = sesion();

    await screen.findByText("No hay productos en el carrito.");
    expect(expirarSesion).toHaveBeenCalledTimes(1);
  });
});

// Sin cuenta el carrito no llama al backend: vive en localStorage del navegador
describe("Carrito (invitado, sin cuenta)", () => {
  const producto = {
    codigo: "P001",
    nombre: "Cemento Portland 25 kg",
    precio: 6490,
    stock: 120,
  };

  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  it("muestra lo agregado al carrito local, sin pedirlo al backend", async () => {
    agregarAlCarritoLocal(producto);

    montar(null);

    expect(await screen.findByText("Cemento Portland 25 kg")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Total: " + formatearPrecio(6490) })).toBeInTheDocument();
    expect(leerCarrito).not.toHaveBeenCalled();
  });

  it("avisa cuando el carrito local esta vacio", async () => {
    montar(null);

    expect(await screen.findByText("No hay productos en el carrito.")).toBeInTheDocument();
  });

  it("cambia la cantidad sin backend y actualiza el contador", async () => {
    agregarAlCarritoLocal(producto);
    const { alCambiar } = montar(null);

    fireEvent.change(await screen.findByLabelText("Cantidad de Cemento Portland 25 kg"), {
      target: { value: "3" },
    });

    expect(await screen.findByRole("heading", { name: "Total: " + formatearPrecio(6490 * 3) })).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(3);
    expect(cambiarCantidad).not.toHaveBeenCalled();
  });

  it("quita un producto del carrito local", async () => {
    const user = userEvent.setup();
    agregarAlCarritoLocal(producto);

    const { alCambiar } = montar(null);
    await user.click(await screen.findByRole("button", { name: /quitar/i }));

    expect(await screen.findByText("No hay productos en el carrito.")).toBeInTheDocument();
    expect(alCambiar).toHaveBeenCalledWith(0);
    expect(quitarDelCarrito).not.toHaveBeenCalled();
  });
});
