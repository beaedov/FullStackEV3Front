"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useCarrito } from "@/lib/CarritoContext";
import { formatearPrecio } from "@/data/datos";

type Enlace = { href: string; texto: string };

// menú de la tienda (visitantes, clientes y admin)
const enlacesTienda: Enlace[] = [
    { href: "/", texto: "Inicio" },
    { href: "/productos", texto: "Productos" },
    { href: "/categorias", texto: "Categorías" },
    { href: "/ofertas", texto: "Ofertas" },
    { href: "/nosotros", texto: "Nosotros" },
    { href: "/blog", texto: "Blog" },
    { href: "/contacto", texto: "Contacto" },
];

// menú del vendedor: solo productos y órdenes
const enlacesVendedor: Enlace[] = [
    { href: "/admin/productos", texto: "Productos" },
    { href: "/admin/ordenes", texto: "Órdenes" },
];

// enlace extra del administrador
const enlacesAdmin: Enlace[] = [{ href: "/admin", texto: "Panel admin" }];

export default function Navbar() {
    const [abierto, setAbierto] = useState(false);
    const rutaActual = usePathname();
    const router = useRouter();
    const { sesion, cargando, cerrarSesion } = useAuth();
    const { total } = useCarrito();

    const rol = sesion?.rol;

    // enlaces según el rol
    let enlaces = enlacesTienda;
    if (rol === "VENDEDOR") enlaces = enlacesVendedor;
    if (rol === "ADMIN") enlaces = [...enlacesTienda, ...enlacesAdmin];

    // cerrar sesión y volver al inicio
    function salir() {
        cerrarSesion();
        setAbierto(false);
        router.push("/");
    }

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
            <div className="container">
                <Link className="navbar-brand fw-bold" href="/" onClick={() => setAbierto(false)}>
                    Radiadores del Puerto
                </Link>

                <button
                    className="navbar-toggler"
                    type="button"
                    aria-label="Abrir menú"
                    aria-expanded={abierto}
                    onClick={() => setAbierto(!abierto)}
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className={`collapse navbar-collapse ${abierto ? "show" : ""}`}>
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        {enlaces.map((enlace) => (
                            <li className="nav-item" key={enlace.href}>
                                <Link
                                    href={enlace.href}
                                    className={`nav-link text-nowrap ${rutaActual === enlace.href ? "active" : ""}`}
                                    onClick={() => setAbierto(false)}
                                >
                                    {enlace.texto}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="d-flex flex-wrap align-items-center gap-2">
                        {/* carrito: todos menos el vendedor */}
                        {rol !== "VENDEDOR" && (
                            <Link className="btn btn-success" href="/carrito" onClick={() => setAbierto(false)}>
                                <i className="bi bi-cart3 me-1"></i> Carrito {formatearPrecio(total)}
                            </Link>
                        )}

                        {/* sesión */}
                        {cargando ? null : sesion ? (
                            <>
                                <span className="badge bg-secondary">{sesion.rol}</span>
                                <button className="btn btn-outline-light" onClick={salir}>
                                    Cerrar sesión
                                </button>
                            </>
                        ) : (
                            <>
                                <Link className="btn btn-outline-light" href="/login" onClick={() => setAbierto(false)}>
                                    Iniciar sesión
                                </Link>
                                <Link className="btn btn-info" href="/registro" onClick={() => setAbierto(false)}>
                                    Crear cuenta
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}