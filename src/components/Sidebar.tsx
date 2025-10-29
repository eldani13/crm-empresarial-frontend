"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { IoIosArrowForward, IoIosArrowDown } from "react-icons/io";
import { SiGmail } from "react-icons/si";
import {
  MdDashboard,
  MdWhatsapp,
  MdCalendarToday,
  MdPeople,
  MdCampaign,
  MdLabel,
  MdFolder,
  MdLogout,
  MdHistory,
  MdCreate,
  MdTextSnippet,
  MdSend,
  MdSettingsInputComponent,
} from "react-icons/md";
import { useState } from "react";
import { IconType } from "react-icons";

interface NavItem {
  label: string;
  href?: string;
  icon?: IconType;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: MdDashboard },
  { label: "WhatsApp", href: "/dashboard/whatsapp", icon: MdWhatsapp },
  {
    label: "Correo",
    icon: SiGmail,
    href: "/dashboard/correo",
    children: [
      {
        label: "Enviar Correo",
        href: "/dashboard/correo/enviar",
        icon: MdSend,
      },
      {
        label: "SMTP / IMAP",
        href: "/dashboard/correo/smtp",
        icon: MdSettingsInputComponent,
      },
    ],
  },
  { label: "Calendario", href: "/dashboard/agenda", icon: MdCalendarToday },
  { label: "Clientes", href: "/dashboard/clientes", icon: MdPeople },
  {
    label: "Campañas",
    icon: MdCampaign,
    href: "/dashboard/campanas",
    children: [
      {
        label: "Nueva Campaña",
        href: "/dashboard/campanas/nuevaCampana",
        icon: MdCreate,
      },
      {
        label: "Historial",
        href: "/dashboard/campanas/historial",
        icon: MdHistory,
      },
      {
        label: "Plantillas",
        href: "/dashboard/campanas/plantillas",
        icon: MdTextSnippet,
      },
    ],
  },
  { label: "Etiquetas", href: "/dashboard/etiquetas", icon: MdLabel },
  { label: "Archivos", href: "/dashboard/archivos", icon: MdFolder },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [openMenus, setOpenMenus] = useState<{ [key: string]: boolean }>({});

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const cerrarSesion = () => {
    localStorage.removeItem("username");
    router.push("/");
  };

  return (
    <aside className="w-64 min-h-screen bg-[#111827] text-white flex flex-col justify-between border-r border-gray-700">
      <div>
        <Link
          href="/"
          className="p-[6.5px] font-bold border-b border-gray-700 flex items-center gap-2"
        >
          <Image src="/images/logo.png" alt="Logo" width={50} height={50} />
          <span className="text-xl">The D&D</span>
        </Link>

        <div className="px-4 pt-6 pb-2 text-xs text-gray-400 tracking-wide uppercase">
          Menu
        </div>

        <nav className="space-y-1 p-4">
          {navItems.map((item) => {
            const isChildActive = item.children?.some(
              (child) => pathname === child.href
            );
            const isActive = item.href ? pathname === item.href : isChildActive;
            const isOpen = openMenus[item.label] || isChildActive;

            return item.children ? (
              <div key={item.label}>
                <div className="w-full flex items-center justify-between px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors">
                  <Link
                    href={item.href || "#"}
                    className={cn(
                      "flex items-center gap-3 flex-1",
                      isActive && "text-white font-semibold"
                    )}
                  >
                    {item.icon && <item.icon className="text-lg" />}
                    {item.label}
                  </Link>
                  <button onClick={() => toggleMenu(item.label)}>
                    {isOpen ? <IoIosArrowDown /> : <IoIosArrowForward />}
                  </button>
                </div>

                {isOpen && (
                  <div className="pl-10 space-y-1 mt-1">
                    {item.children.map((subItem) => (
                      <Link
                        key={subItem.href}
                        href={subItem.href || "#"}
                        className={cn(
                          "flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors",
                          pathname === subItem.href && "text-white font-medium"
                        )}
                      >
                        {subItem.icon && <subItem.icon className="text-base" />}
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href || "#"}
                className={cn(
                  "flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors",
                  isActive && "bg-gray-800 font-semibold"
                )}
              >
                {item.icon && <item.icon className="text-lg" />}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-gray-700 p-4">
        <button
          onClick={() => {
            // Borrar cookie authToken
            document.cookie = "authToken=; path=/; max-age=0; samesite=strict; secure";
            localStorage.clear();
            sessionStorage.clear();
            window.location.href = "/";
          }}
          className="flex items-center gap-2 w-full text-sm text-red-400 hover:text-white transition-colors"
        >
          <MdLogout className="text-lg" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}
