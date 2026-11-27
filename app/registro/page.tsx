"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";

export default function Registro() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [error, setError] = useState("");

  // enviar el registro al backend
  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (clave !== confirmar) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      await api("/auth/registro", {
        method: "POST",
        body: JSON.stringify({ nombre, apellidos, correo, clave }),
      });

      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la cuenta");
    }
  }

  return (
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="card border-0 shadow-sm p-4">
              <h1 className="h3 text-center mb-4">Crear cuenta</h1>

              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={enviar}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="nombre" className="form-label">Nombre</label>
                    <input
                        type="text"
                        id="nombre"
                        className="form-control"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="apellidos" className="form-label">Apellidos</label>
                    <input
                        type="text"
                        id="apellidos"
                        className="form-control"
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        required
                    />
                  </div>
                  <div className="col-12">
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
                  <div className="col-md-6">
                    <label htmlFor="clave" className="form-label">Contraseña</label>
                    <input
                        type="password"
                        id="clave"
                        className="form-control"
                        minLength={6}
                        value={clave}
                        onChange={(e) => setClave(e.target.value)}
                        required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="confirmar" className="form-label">Repetir contraseña</label>
                    <input
                        type="password"
                        id="confirmar"
                        className="form-control"
                        minLength={6}
                        value={confirmar}
                        onChange={(e) => setConfirmar(e.target.value)}
                        required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary w-100 mt-4">Crear cuenta</button>
              </form>

              <p className="text-center mt-3 mb-0">
                ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
  );
}