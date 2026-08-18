'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dumbbell, CalendarDays, History, TrendingUp, Ruler } from 'lucide-react';

export const Navbar: React.FC = () => {
  const pathname = usePathname();

  const navItems = [
    {
      href: '/',
      label: 'Rutinas',
      icon: CalendarDays,
      active: pathname === '/',
    },
    {
      href: '/entrenamiento',
      label: 'Entrenar',
      icon: Dumbbell,
      active: pathname.startsWith('/entrenamiento'),
    },
    {
      href: '/medidas',
      label: 'Medidas',
      icon: Ruler,
      active: pathname.startsWith('/medidas'),
    },
    {
      href: '/historial',
      label: 'Historial',
      icon: History,
      active: pathname.startsWith('/historial'),
    },
    {
      href: '/progreso',
      label: 'Progreso',
      icon: TrendingUp,
      active: pathname.startsWith('/progreso'),
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-zinc-950/95 backdrop-blur-xl border-t border-zinc-800 pb-safe pointer-events-auto">
      <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={`flex flex-col items-center justify-center w-full h-full py-1 cursor-pointer select-none transition-all active:scale-95 ${
                item.active
                  ? 'text-emerald-400 font-semibold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${item.active ? 'stroke-[2.5]' : 'stroke-[1.75]'}`} />
                {item.active && (
                  <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-emerald-400 rounded-full shadow-sm shadow-emerald-400" />
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
