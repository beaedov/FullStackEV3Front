"use client";

import { useState } from "react";
import { useCarrito } from "@/lib/CarritoContext";
import { useAuth } from "@/lib/AuthContext";
import type { Producto } from "@/components/TarjetaProducto";

// boton añadir al carrito del detalle de producto
export default function BotonAgregar({ producto }: { producto: Producto }) {
    const { agregar } = useCarrito();
    const { sesion } = useAuth();
    const [agregado, setAgregado] = useState(false);

    // el vendedor no compra
    if (sesion?.rol === "VENDEDOR") return null;

    function click() {
        agregar(producto);
        setAgregado(true);
    }

    return (
        <>
            <button className="btn btn-success btn-lg" onClick={click}>
                <i className="bi bi-cart-plus me-2"></i>Añadir al carrito
            </button>
            {agregado && <p className="text-success mt-2">Producto agregado al carrito</p>}
        </>
    );
}