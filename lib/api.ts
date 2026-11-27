// Dirección del backend
const BASE_URL = "http://localhost:8080/api/v1";

type Opciones = Omit<RequestInit, "headers"> & { headers?: Record<string, string> };

// leer el token guardado en el navegador
export function obtenerToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
}

// llamada a la API: agrega el token si existe
export async function api<T = unknown>(ruta: string, opciones: Opciones = {}): Promise<T> {
    const token = obtenerToken();

    const respuesta = await fetch(BASE_URL + ruta, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...opciones.headers,
        },
    });

    if (!respuesta.ok) {
        const mensaje = await respuesta.text();
        throw new Error(mensaje || `Error ${respuesta.status}`);
    }

    // 204 = sin contenido (al eliminar)
    if (respuesta.status === 204) return null as T;

    return respuesta.json();
}