"use client";

import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";

export default function PanelAdmin() {
  const { sesion, cargando } = useAuth();

  if (cargando) return null;

  // solo el admin entra aquí
  if (sesion?.rol !== "ADMIN") {
    return <div className="container py-5"><div className="alert alert-danger">No tienes permiso para ver esta página.</div></div>;
  }

  return (
    <div className="container py-5">
      <h1 className="h2 mb-4">Panel de administración</h1>
      <div className="d-flex gap-3">
        <Link href="/admin/productos" className="btn btn-primary btn-lg">
          <i className="bi bi-box-seam me-2"></i>Productos
        </Link>
        <Link href="/admin/ordenes" className="btn btn-primary btn-lg">
          <i className="bi bi-receipt me-2"></i>Órdenes
        </Link>
      </div>
    </div>
  );
}