"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";
import { formatearPrecio } from "@/data/datos";

type Boleta = { id: number; fecha: string; total: number; usuario: { nombre: string; correo: string } };
type Detalle = { id: number; cantidad: number; precioUnitario: number; subtotal: number; producto: { nombre: string } };

export default function AdminOrdenes() {
  const { sesion, cargando } = useAuth();
  const permitido = sesion?.rol === "ADMIN" || sesion?.rol === "VENDEDOR";

  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [detalles, setDetalles] = useState<Detalle[]>([]);
  const [seleccionada, setSeleccionada] = useState<number | null>(null);
  const [error, setError] = useState("");

  // pedir las órdenes al backend
  async function cargar() {
    try {
      setBoletas(await api<Boleta[]>("/boletas"));
    } catch {
      setError("No se pudieron cargar las órdenes");
    }
  }

  useEffect(() => {
    if (permitido) cargar();
  }, [permitido]);

  // pedir el detalle de una orden
  async function verDetalle(id: number) {
    setSeleccionada(id);
    setDetalles(await api<Detalle[]>("/boletas/" + id + "/detalles"));
  }

  if (cargando) return null;

  if (!permitido) {
    return <div className="container py-5"><div className="alert alert-danger">No tienes permiso para ver esta página.</div></div>;
  }

  return (
    <div className="container py-5">
      <h1 className="h2 mb-4">Órdenes</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive">
        <table className="table bg-white shadow-sm align-middle">
          <thead className="table-dark">
            <tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Total</th><th></th></tr>
          </thead>
          <tbody>
            {boletas.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{new Date(b.fecha).toLocaleString("es-CL")}</td>
                <td>{b.usuario?.nombre} ({b.usuario?.correo})</td>
                <td>{formatearPrecio(b.total)}</td>
                <td>
                  <button className="btn btn-sm btn-outline-primary" onClick={() => verDetalle(b.id)}>
                    Ver detalle
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* detalle de la orden seleccionada */}
      {seleccionada && (
        <div className="card p-3 shadow-sm">
          <h2 className="h5">Detalle de la orden N° {seleccionada}</h2>
          <table className="table mb-0">
            <thead>
              <tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr>
            </thead>
            <tbody>
              {detalles.map((d) => (
                <tr key={d.id}>
                  <td>{d.producto.nombre}</td>
                  <td>{d.cantidad}</td>
                  <td>{formatearPrecio(d.precioUnitario)}</td>
                  <td>{formatearPrecio(d.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}