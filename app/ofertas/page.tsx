import TarjetaProducto, { type Producto } from "@/components/TarjetaProducto";
import { api } from "@/lib/api";

export default async function Ofertas() {
  // pedir productos al backend y dejar solo los que tienen oferta
  const productos = await api<Producto[]>("/productos", { cache: "no-store" });
  const ofertas = productos.filter((p) => p.precioOferta !== null);

  return (
    <div className="container py-5">
      <h1 className="h2">
        <i className="bi bi-tag-fill text-danger me-2"></i>Ofertas
      </h1>
      <p className="text-secondary mb-4">Precios rebajados en radiadores y repuestos.</p>

      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
        {ofertas.map((producto) => (
          <TarjetaProducto key={producto.id} producto={producto} />
        ))}
      </div>
    </div>
  );
}