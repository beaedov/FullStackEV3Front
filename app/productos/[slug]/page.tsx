import Link from "next/link";
import { notFound } from "next/navigation";
import { formatearPrecio } from "@/data/datos";
import { api } from "@/lib/api";
import type { Producto } from "@/components/TarjetaProducto";

export const instant = false;

export default async function DetalleProducto({ params }: PageProps<"/productos/[slug]">) {
  const { slug } = await params;

  // pedir el producto al backend (si no existe, devuelve 404)
  let producto: Producto;
  try {
    producto = await api<Producto>("/productos/" + slug, { cache: "no-store" });
  } catch {
    notFound();
  }

  const imagen = producto.imagen ? producto.imagen : "producto_sin_foto.png";

  return (
      <div className="container py-5">
        <Link href="/productos" className="btn btn-link px-0 mb-3">
          <i className="bi bi-arrow-left me-1"></i>Volver a productos
        </Link>

        <div className="row g-4">
          <div className="col-md-6">
            <img
                src={"/imagenes_productos/" + imagen}
                alt={producto.nombre}
                className="img-fluid rounded shadow-sm w-100"
            />
          </div>

          <div className="col-md-6">
            <span className="badge bg-secondary mb-2">{producto.categoria?.nombre}</span>
            <h1 className="h3">{producto.nombre}</h1>

            {producto.precioOferta ? (
                <p className="fs-4">
              <span className="text-decoration-line-through text-secondary me-2">
                {formatearPrecio(producto.precio)}
              </span>
                  <span className="fw-bold text-danger">{formatearPrecio(producto.precioOferta)}</span>
                </p>
            ) : (
                <p className="fs-4 fw-bold text-primary">{formatearPrecio(producto.precio)}</p>
            )}

            <p>{producto.descripcion}</p>
            <p className="text-success">Disponible: {producto.stock} unidades</p>

            <button className="btn btn-success btn-lg">
              <i className="bi bi-cart-plus me-2"></i>Añadir al carrito
            </button>
          </div>
        </div>
      </div>
  );
}