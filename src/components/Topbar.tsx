"use client";

import { FaBars, FaBell, FaSun } from "react-icons/fa";
import { useState, useEffect } from "react";
import Image from "next/image";

export default function Topbar({
  onToggleSidebar,
}: {
  onToggleSidebar: () => void;
}) {
  const [nombreCompleto, setNombreCompleto] = useState<string | null>(null);

  useEffect(() => {
    const nombre = localStorage.getItem("nombre");
    const apellido = localStorage.getItem("apellido");
    const completo = nombre && apellido ? `${nombre} ${apellido}` : "Usuario";
    setNombreCompleto(completo);
  }, []);

  return (
    <header className="h-16 border-b border-gray-700 bg-[#111827] px-4 flex items-center justify-between">
      <div className="flex items-center space-x-4 w-full max-w-xl">
        <button className="p-2 rounded-lg border border-white/20">
          <FaBars onClick={onToggleSidebar} className="text-white" />
        </button>
        <div className="flex items-center bg-[#1F2937] text-white rounded-lg px-3 py-2 w-full">
          <input
            type="text"
            placeholder="Search or type command..."
            className="bg-transparent outline-none text-sm flex-1 placeholder:text-gray-400"
          />
          <kbd className="text-xs bg-[#111827] border border-gray-600 px-1.5 py-0.5 rounded ml-2">
            Ctrl + B
          </kbd>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="text-white border p-2 rounded-full border-gray-700 hover:opacity-80">
          <FaSun />
        </button>
        <button className="relative text-white border p-2 rounded-full border-gray-700 hover:opacity-80">
          <FaBell />
          <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-orange-500 ring-2 ring-[#111827]"></span>
        </button>
        <div className="flex items-center space-x-2">
          <Image
            src="/images/perfil.jpg"
            alt="User Avatar"
            width={32}
            height={32}
            className="rounded-full"
          />
          {typeof window !== "undefined" && nombreCompleto && (
            <span className="text-white text-sm">{nombreCompleto}</span>
          )}

          <svg
            className="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </header>
  );
}
