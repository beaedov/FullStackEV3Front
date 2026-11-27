"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Producto } from "@/components/TarjetaProducto";

// un producto dentro del carrito
export type ItemCarrito = { producto: Producto; cantidad: number };

type Contexto = {
    items: ItemCarrito[];
    total: number;
    agregar: (producto: Producto) => void;
    quitar: (productoId: number) => void;
    vaciar: () => void;
};

const CarritoContext = createContext<Contexto | null>(null);

// el precio que se cobra
export function precioFinal(producto: Producto) {
    return producto.precioOferta ?? producto.precio;
}

export function CarritoProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<ItemCarrito[]>([]);

    function agregar(producto: Producto) {
        const existe = items.find((item) => item.producto.id === producto.id);
        if (existe) {
            setItems(items.map((item) =>
                item.producto.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
            ));
        } else {
            setItems([...items, { producto, cantidad: 1 }]);
        }
    }

    // saca un producto del carrito
    function quitar(productoId: number) {
        setItems(items.filter((item) => item.producto.id !== productoId));
    }

    // deja el carrito vacío (después de comprar)
    function vaciar() {
        setItems([]);
    }

    // suma de todos los subtotales
    let total = 0;
    items.forEach((item) => {
        total = total + precioFinal(item.producto) * item.cantidad;
    });

    return (
        <CarritoContext.Provider value={{ items, total, agregar, quitar, vaciar }}>
            {children}
        </CarritoContext.Provider>
    );
}

// para usar el carrito en cualquier componente
export function useCarrito() {
    const contexto = useContext(CarritoContext);
    if (!contexto) {
        throw new Error("useCarrito debe usarse dentro de CarritoProvider");
    }
    return contexto;
}