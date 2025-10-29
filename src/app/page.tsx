"use client";
import { useState } from "react";
import { MdLockOutline, MdEmail, MdPerson, MdLocationOn } from "react-icons/md";
import Swal from "sweetalert2";


export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verificado, setVerificado] = useState(false);
  const [duenio, setDuenio] = useState("");
  const [sede, setSede] = useState("");
  const [errorUsuario, setErrorUsuario] = useState("");

  const verificarUsuario = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/verificar-usuario`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setErrorUsuario(data.error || "Usuario no encontrado");
        setVerificado(false);
        return;
      }

      setDuenio(data.duenio);
      setSede(data.sede);
      setErrorUsuario("");
      setVerificado(true); // Mostrar contraseña y demás campos
    } catch (err: any) {
      setErrorUsuario("Error al verificar usuario");
      setVerificado(false);
    }
  };

  const handleEnterKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      verificarUsuario();
    }
  };

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Error en login");
    }

  localStorage.setItem("token", data.token);
  localStorage.setItem("username", data.username);
  localStorage.setItem("usuarioId", data.usuarioId);
  localStorage.setItem("nombre", data.nombre);
  localStorage.setItem("apellido", data.apellido);

  // Guardar el token en una cookie segura para el middleware
  document.cookie = `authToken=${data.token}; path=/; max-age=86400; samesite=strict; secure`;

    // ✅ Mostrar modal de éxito por 3 segundos
    await Swal.fire({
      title: "Inicio de sesión exitoso",
      icon: "success",
      timer: 3000,
      showConfirmButton: false,
      background: "#1e293b",
      color: "#fff",
    });

    // Redirigir después del modal
    window.location.href = "/dashboard";
  } catch (error: any) {
    Swal.fire({
      title: "Error",
      text: error.message,
      icon: "error",
      confirmButtonColor: "#6366f1",
      background: "#1e293b",
      color: "#fff",
    });
  }
};


  return (
    <div className="flex justify-center items-center min-h-screen bg-[#0f172a] text-white">
      <div className="w-full max-w-md bg-[#1e293b] p-8 rounded-2xl shadow-lg border border-gray-700">
        <h2 className="text-2xl font-semibold mb-6 text-center">
          Iniciar sesión
        </h2>

        <form onSubmit={handleLogin} className="space-y-6">
          {/* Campo de usuario */}
          <div className="relative">
            <MdEmail className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={handleEnterKey}
              placeholder="Usuario"
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#334155] border border-gray-600 text-sm placeholder-gray-400 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          {/* Botón de verificación */}
          {!verificado && (
            <button
              type="button"
              onClick={verificarUsuario}
              className="w-full bg-indigo-600 hover:bg-indigo-700 transition text-white py-2 rounded-lg font-medium"
            >
              OK
            </button>
          )}

          {/* Error de usuario */}
          {errorUsuario && (
            <p className="text-red-400 text-sm text-center">{errorUsuario}</p>
          )}

          {/* Mostrar contraseña solo si se verifica el usuario */}
          {verificado && (
            <>
              {/* Campo contraseña */}
              <div className="relative">
                <MdLockOutline className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña"
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#334155] border border-gray-600 text-sm placeholder-gray-400 focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              {/* Dueño (con icono) */}
              <div className="relative">
                <MdPerson className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  value={duenio}
                  disabled
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#334155] border border-gray-600 text-sm text-gray-300 placeholder-gray-400"
                  placeholder="Dueño"
                />
              </div>

              {/* Sede (con icono) */}
              <div className="relative">
                <MdLocationOn className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  value={sede}
                  disabled
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#334155] border border-gray-600 text-sm text-gray-300 placeholder-gray-400"
                  placeholder="Sede"
                />
              </div>

              {/* Botón entrar */}
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 transition text-white py-2 rounded-lg font-medium"
              >
                Entrar
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
