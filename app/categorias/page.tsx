import TarjetaProducto, { type Producto } from "@/components/TarjetaProducto";
import { api } from "@/lib/api";

type Categoria = { id: number; nombre: string };

export default async function Categorias() {
  // pedir categorías y productos al backend
  const categorias = await api<Categoria[]>("/categorias", { cache: "no-store" });
  const productos = await api<Producto[]>("/productos", { cache: "no-store" });

  return (
    <div className="container py-5">
      <h1 className="h2 mb-4">Categorías</h1>

      {categorias.map((categoria) => {
        // solo los productos de esta categoría
        const productosDeCategoria = productos.filter((p) => p.categoria?.id === categoria.id);

        return (
          <section key={categoria.id} className="mb-5">
            <h2 className="h4 border-bottom pb-2 mb-3">{categoria.nombre}</h2>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
              {productosDeCategoria.map((producto) => (
                <TarjetaProducto key={producto.id} producto={producto} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}