import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navigation } from "./components/navigation";
import { createClient } from "@/utils/supabase/server";
import Providers from "./components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "The Barber Cartel",
  description: "Sistema de gestión para barberías",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Obtener roles del usuario para la navegación condicional
  let userRoles: string[] = [];
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: usuario } = await supabase
        .from('usuario')
        .select(`
          usuario_rol (
            rol ( nombre_rol )
          )
        `)
        .eq('auth_user_id', user.id)
        .single();
      userRoles = usuario?.usuario_rol?.map((ur: any) => ur.rol?.nombre_rol).filter(Boolean) || [];
    }
  } catch {
    // Si falla (ej: no hay sesión), simplemente no se pasan roles
  }

  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex flex-col md:flex-row h-full bg-brand-black text-brand-white overflow-hidden">
        <Providers>
          {/* Responsive Navigation Component */}
          <Navigation userRoles={userRoles} />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col h-full bg-brand-black relative min-w-0">
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
