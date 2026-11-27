"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { useAuth, type Sesion } from "@/lib/AuthContext";

export default function Login() {
  const router = useRouter();
  const { iniciarSesion } = useAuth();
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");

  // enviar el login al backend
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      const datos = await api<Sesion>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ correo, clave }),
      });

      iniciarSesion(datos);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión");
    }
  }

  return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-6 col-lg-5">
            <div className="card border-0 shadow-sm p-4">
              <h1 className="h3 text-center mb-4">Iniciar sesión</h1>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={enviar}>
                <div className="mb-3">
                  <label htmlFor="correo" className="form-label">Correo</label>
                  <input
                      type="email"
                      id="correo"
                      className="form-control"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="clave" className="form-label">Contraseña</label>
                  <input
                      type="password"
                      id="clave"
                      className="form-control"
                      value={clave}
                      onChange={(e) => setClave(e.target.value)}
                      required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100">Iniciar sesión</button>
              </form>

              <p className="text-center mt-3 mb-0">
                ¿No tienes cuenta? <Link href="/registro">Regístrate aquí</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
  );
}