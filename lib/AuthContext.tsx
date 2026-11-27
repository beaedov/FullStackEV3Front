"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

// datos de la sesión
export type Sesion = { token: string; nombre: string; rol: string };

type Contexto = {
    sesion: Sesion | null;
    cargando: boolean;
    iniciarSesion: (datos: Sesion) => void;
    cerrarSesion: () => void;
};

const AuthContext = createContext<Contexto | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [sesion, setSesion] = useState<Sesion | null>(null);
    const [cargando, setCargando] = useState(true);

    // al cargar la página: recuperar la sesión guardada
    /* eslint-disable react-hooks/set-state-in-effect */
    useEffect(() => {
        const token = localStorage.getItem("token");
        const nombre = localStorage.getItem("nombre");
        const rol = localStorage.getItem("rol");

        if (token && nombre && rol) {
            setSesion({ token, nombre, rol });
        }
        setCargando(false);
    }, []);
    /* eslint-enable react-hooks/set-state-in-effect */

    // guardar la sesión al iniciar sesión
    function iniciarSesion(datos: Sesion) {
        localStorage.setItem("token", datos.token);
        localStorage.setItem("nombre", datos.nombre);
        localStorage.setItem("rol", datos.rol);
        setSesion(datos);
    }

    // borrar la sesión al cerrar sesión
    function cerrarSesion() {
        localStorage.removeItem("token");
        localStorage.removeItem("nombre");
        localStorage.removeItem("rol");
        setSesion(null);
    }

    return (
        <AuthContext.Provider value={{ sesion, cargando, iniciarSesion, cerrarSesion }}>
            {children}
        </AuthContext.Provider>
    );
}

// hook para usar la sesión en cualquier componente
export function useAuth() {
    const contexto = useContext(AuthContext);
    if (!contexto) {
        throw new Error("useAuth debe usarse dentro de AuthProvider");
    }
    return contexto;
}