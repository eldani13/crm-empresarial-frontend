"use client";
import { useEffect } from "react";
// Protección client-side: si no está logueado, redirige

export default function ArchivosPage() {
  useEffect(() => {
    const token = localStorage.getItem("token");
    const hasCookie = document.cookie.includes("authToken=");
    if (!token && !hasCookie) {
      window.location.href = "/";
    }
  }, []);
  return (
    <div className="text-xl font-bold">Gestión de Archivos y Multimedia</div>
  );
}
