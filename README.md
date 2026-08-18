# 🏋️ Gym Recomp Coach — Aplicación Web Personal PWA

Aplicación web personal (mobile-first, PWA) diseñada específicamente para **recomposición corporal**: maximizar la ganancia de masa muscular en piernas y glúteos mientras se reduce grasa abdominal mediante sobrecarga progresiva guiada, temporizador visual de descanso, registro de medidas corporales y analíticas de volumen semanal.

---

## 📱 Stack Tecnológico & Despliegue

- **Frontend & API:** [Next.js 14](https://nextjs.org/) (App Router), React 18, TypeScript.
- **Estilos & UI:** [Tailwind CSS](https://tailwindcss.com/) (Tema oscuro OLED Zinc-950 con acentos esmeralda/cian), [Lucide Icons](https://lucide.dev/).
- **Base de Datos & Backend:** [Supabase](https://supabase.com/) (PostgreSQL relacional) con políticas RLS y adaptador de sincronización local (LocalStorage) para entrenar offline sin interrupciones.
- **Testing:** [Vitest](https://vitest.dev/) con suite de pruebas unitarias para el motor de progresión y calentamiento.
- **Despliegue:** 100% nativo y optimizado para [Vercel](https://vercel.com/).

---

## 🌟 Nuevas Funcionalidades Agregadas (v1.1)

1. **📏 Módulo de Medidas de Recomposición (`/medidas`):**
   - Registro de perímetros corporales: **Cintura / Abdomen (cm)**, **Muslo (cm)**, **Cadera / Glúteo (cm)** y **Peso corporal (kg)**.
   - Cálculo automático del **Ratio Cintura/Cadera** y delta acumulado (*Cintura reduciéndose vs Muslo aumentando*).
2. **🔥 Calculadora de Calentamiento Piramidal:**
   - Botón **"Calentar"** en cada ejercicio de la sesión en vivo para auto-calcular e insertar series de aproximación progresiva (45%, 70%, 85% de la carga efectiva) antes de las series de trabajo.
3. **✏️ Editor de Rutinas y Creador de Ejercicios:**
   - Personaliza los ejercicios de cada día (modifica series, reps min/max y descansos) o crea tus propios ejercicios directamente desde la app.
4. **💾 Exportación e Importación de Respaldo:**
   - Descarga tu historial completo a **CSV** (para abrir en Excel/Google Sheets) y genera respaldos completos en formato **JSON** restaurables en 1 clic.

---

## ⚡ Rutina Precargada: Plan Base — Recomp (6 Días)

1. **Lunes (Piernas: Cuádriceps):** Prensa de piernas (3×8-12), Sentadilla en máquina/Goblet (3×8-12), Extensión de cuádriceps (3×12-15), Zancadas con mancuernas (3×10-12), Elevaciones de talón (3×12-15), Planchas de abdomen (3×10-15).
2. **Martes (Torso: Pecho, Hombros y Tríceps):** Press de pecho en máquina (3×8-12), Press inclinado con mancuernas (3×8-12), Press militar (3×8-12), Elevaciones laterales (3×12-15), Extensiones de tríceps en polea (3×12-15).
3. **Miércoles (Piernas: Glúteos y Femorales):** Peso muerto rumano (3×8-12), Hip Thrust (3×8-12), Curl femoral (3×10-15), Prensa con pies altos (3×10-12), Abducciones de cadera (3×12-15), Elevaciones de talón sentado (3×12-20).
4. **Jueves (Torso: Espalda, Bíceps y Abdomen):** Jalón al pecho (3×8-12), Remo sentado en polea (3×8-12), Remo con pecho apoyado (3×8-12), Face pulls (3×12-15), Curl de bíceps (3×12-15), Crunch en polea (3×12-15).
5. **Viernes (Piernas Completas):** Sentadilla Hack / Multipower (3×8-12), Hip Thrust (3×8-12), Zancada búlgara (3×8-12), Curl femoral (3×10-12), Extensión de cuádriceps (3×12-15), Elevaciones de talón (3×15-20), Planchas laterales (3×10-15).
6. **Sábado (Tren Superior Ligero + Cardio):** Press de pecho ligero (2×10-15), Remo en polea ligero (2×10-15), Elevaciones laterales ligeras (2×12-15), Curl de bíceps ligero (2×12-15), Tríceps en polea ligero (2×12-15), Cardio Zona 2 (20-30 min).

---

## 🧠 ¿Cómo Funciona el Motor de Sobrecarga Progresiva?

1. **Rango Objetivo:** Cada ejercicio tiene un rango mínimo y máximo (ej. 8–12 reps).
2. **Recomendación de Subir Peso (`SUBIR_PESO`):**
   - Si en **2 sesiones consecutivas** completas todas las series efectivas en el tope superior (ej. 3 series de 12 reps):
     - **Piernas / Tren Inferior:** Sube entre **+5% y +10%** el peso (redondeado a múltiplos de 2.5 kg).
     - **Tren Superior / Torso:** Sube entre **+2.5% y +5%** el peso (redondeado a múltiplos de 1.25 kg o 2.5 kg).
3. **Micro-Reset por Estancamiento (`REDUCIR_PESO`):**
   - Si en 2 sesiones consecutivas no alcanzas el mínimo (<8 reps), sugiere reducir el peso un **10%** para recuperar técnica y rango completo.
4. **Detección de Deload (`DESCARGA_DELOAD`):**
   - Alerta de descanso activo si el RPE promedio es $\ge 9.2$ sostenido.

---

## ⏱️ Temporizador Visual Circular de Descanso

- Anillo SVG animado con cuenta regresiva.
- **Transición de Color:** Verde Esmeralda $\rightarrow$ Ámbar (últimos 15s) $\rightarrow$ Cian con pulso.
- **Controles rápidos:** Botones `-15s`, `+30s`, `Pausa` y `Saltar`.

---

## 🚀 Despliegue en Vercel y Configuración de Supabase

1. Ejecuta `supabase/schema.sql` y `supabase/seed.sql` en el SQL Editor de Supabase.
2. En tu proyecto de Vercel, define:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_DEFAULT_USER_ID`
3. ¡Despliega y abre en Safari desde tu iPhone tocando **"Añadir a pantalla de inicio"**!
