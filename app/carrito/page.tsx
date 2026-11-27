"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatearPrecio } from "@/data/datos";
import { useCarrito, precioFinal } from "@/lib/CarritoContext";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";

export default function Carrito() {
  const { items, total, quitar, vaciar } = useCarrito();
  const { sesion } = useAuth();
  const router = useRouter();
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // enviar la compra al backend: POST /api/v1/boletas
  async function comprar() {
    setError("");
    setMensaje("");

    // para comprar hay que iniciar sesión
    if (!sesion) {
      router.push("/login");
      return;
    }

    try {
      const boleta = await api<{ id: number; total: number }>("/boletas", {
        method: "POST",
        body: JSON.stringify(
          items.map((item) => ({ productoId: item.producto.id, cantidad: item.cantidad }))
        ),
      });
      vaciar();
      setMensaje("Compra realizada. Boleta N° " + boleta.id + " por " + formatearPrecio(boleta.total));
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la compra");
    }
  }

  return (
    <div className="container py-5">
      <h1 className="h2 mb-4">
        <i className="bi bi-cart3 me-2"></i>Carrito de compras
      </h1>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {items.length === 0 ? (
        <p className="text-secondary">
          Tu carrito está vacío. <Link href="/productos">Ver productos</Link>
        </p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table align-middle bg-white shadow-sm">
              <thead className="table-dark">
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.producto.id}>
                    <td>{item.producto.nombre}</td>
                    <td>{formatearPrecio(precioFinal(item.producto))}</td>
                    <td>{item.cantidad}</td>
                    <td>{formatearPrecio(precioFinal(item.producto) * item.cantidad)}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => quitar(item.producto.id)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <Link href="/productos" className="btn btn-outline-secondary">
              Seguir comprando
            </Link>
            <div className="d-flex align-items-center gap-3">
              <span className="fs-4 fw-bold">Total: {formatearPrecio(total)}</span>
              <button className="btn btn-success btn-lg" onClick={comprar}>Comprar ahora</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}