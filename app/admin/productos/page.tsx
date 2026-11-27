"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "@/lib/AuthContext";
import { api } from "@/lib/api";
import { formatearPrecio } from "@/data/datos";
import type { Producto } from "@/components/TarjetaProducto";

type Categoria = { id: number; nombre: string };

// formulario vacío
const vacio = { nombre: "", precio: "", precioOferta: "", stock: "", stockCritico: "", descripcion: "", imagen: "", categoriaId: "" };

// campos del formulario 
const campos = [
  { name: "nombre", label: "Nombre", type: "text" },
  { name: "precio", label: "Precio", type: "number" },
  { name: "precioOferta", label: "Precio oferta (opcional)", type: "number" },
  { name: "stock", label: "Stock", type: "number" },
  { name: "stockCritico", label: "Stock crítico", type: "number" },
  { name: "imagen", label: "Imagen (ej: refrigerante.jpg)", type: "text" },
  { name: "descripcion", label: "Descripción", type: "text" },
];

export default function AdminProductos() {
  const { sesion, cargando } = useAuth();
  const rol = sesion?.rol;
  const permitido = rol === "ADMIN" || rol === "VENDEDOR";
  const esAdmin = rol === "ADMIN";

  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [form, setForm] = useState(vacio);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [error, setError] = useState("");

  // pedir productos y categorías al backend
  async function cargar() {
    try {
      setProductos(await api<Producto[]>("/productos"));
      setCategorias(await api<Categoria[]>("/categorias"));
    } catch {
      setError("No se pudieron cargar los productos");
    }
  }

  useEffect(() => {
    if (permitido) cargar();
  }, [permitido]);

  function cambiar(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const producto = {
      nombre: form.nombre,
      precio: Number(form.precio),
      precioOferta: form.precioOferta ? Number(form.precioOferta) : null,
      stock: Number(form.stock),
      stockCritico: Number(form.stockCritico),
      descripcion: form.descripcion,
      imagen: form.imagen,
      categoria: { id: Number(form.categoriaId) },
    };

    try {
      if (editandoId) {
        await api("/productos/" + editandoId, { method: "PUT", body: JSON.stringify(producto) });
      } else {
        await api("/productos", { method: "POST", body: JSON.stringify(producto) });
      }
      setForm(vacio);
      setEditandoId(null);
      cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    }
  }

  // pasar los datos del producto al formulario
  function editar(p: Producto) {
    setEditandoId(p.id);
    setForm({
      nombre: p.nombre,
      precio: String(p.precio),
      precioOferta: p.precioOferta ? String(p.precioOferta) : "",
      stock: String(p.stock),
      stockCritico: String(p.stockCritico),
      descripcion: p.descripcion ?? "",
      imagen: p.imagen ?? "",
      categoriaId: p.categoria ? String(p.categoria.id) : "",
    });
  }

  async function eliminar(id: number) {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await api("/productos/" + id, { method: "DELETE" });
      cargar();
    } catch {
      setError("No se pudo eliminar (puede tener ventas asociadas)");
    }
  }

  if (cargando) return null;

  if (!permitido) {
    return <div className="container py-5"><div className="alert alert-danger">No tienes permiso para ver esta página.</div></div>;
  }

  return (
    <div className="container py-5">
      <h1 className="h2 mb-4">Productos</h1>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* formulario: solo admin */}
      {esAdmin && (
        <form onSubmit={guardar} className="card p-3 mb-4 shadow-sm">
          <h2 className="h5">{editandoId ? "Editar producto" : "Nuevo producto"}</h2>
          <div className="row g-2">
            {campos.map((c) => (
              <div className="col-md-4" key={c.name}>
                <label className="form-label">{c.label}</label>
                <input
                  className="form-control"
                  type={c.type}
                  name={c.name}
                  value={form[c.name as keyof typeof form]}
                  onChange={cambiar}
                  required={c.name !== "precioOferta"}
                />
              </div>
            ))}
            <div className="col-md-4">
              <label className="form-label">Categoría</label>
              <select className="form-select" name="categoriaId" value={form.categoriaId} onChange={cambiar} required>
                <option value="">Seleccione...</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3 d-flex gap-2">
            <button className="btn btn-success">{editandoId ? "Guardar cambios" : "Crear producto"}</button>
            {editandoId && (
              <button type="button" className="btn btn-secondary" onClick={() => { setEditandoId(null); setForm(vacio); }}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      {/* tabla: admin y vendedor */}
      <div className="table-responsive">
        <table className="table bg-white shadow-sm align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th>
              {esAdmin && <th></th>}
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              // si el stock está en nivel crítico
              <tr key={p.id} className={p.stock <= p.stockCritico ? "table-warning" : ""}>
                <td>{p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoria?.nombre}</td>
                <td>{formatearPrecio(p.precioOferta ?? p.precio)}</td>
                <td>{p.stock}</td>
                {esAdmin && (
                  <td className="text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => editar(p)}>
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(p.id)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}