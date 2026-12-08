import { Check } from "lucide-react";

import { LoginForm } from "@/components/login-form";
import { Icon } from "@/components/ui/icon";

const FEATURES = [
  "Genere contratos automáticamente y compártalos por WhatsApp.",
  "Lleve el control de anticipos y saldos pendientes en tiempo real.",
  "Administre contratos, pagos y calendario desde un solo lugar.",
] as const;

// Decorative only (Q2): generic initials and bars, no real names or amounts.
const DEMO_ROWS = [
  { initials: "AR", percent: 67, tone: "bg-avatar-1" },
  { initials: "CR", percent: 35, tone: "bg-avatar-3" },
  { initials: "ST", percent: 50, tone: "bg-avatar-4" },
] as const;

function DemoBar({ percent }: { percent: number }) {
  return (
    <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-inverse-track">
      <span
        className={`block h-full rounded-full ${percent >= 50 ? "bg-highlight" : "bg-progress-soft"}`}
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-wrap">
      <section className="flex min-w-0 flex-[1_1_440px] flex-col items-center justify-center px-6 py-12 md:p-10">
        <div className="flex w-full max-w-[380px] flex-col gap-7">
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-9 items-center justify-center rounded-full bg-primary font-heading text-base font-bold text-primary-foreground"
            >
              T
            </span>
            <span className="font-heading text-[15px] font-bold tracking-[-0.02em]">
              Todo con un Solo Proveedor
            </span>
          </div>
          <div className="flex flex-col gap-2.5">
            <p className="text-xs font-bold tracking-[0.06em] text-primary-ink uppercase">
              Panel de administración
            </p>
            <h1 className="font-heading text-[40px] leading-[1.05] font-bold tracking-[-0.035em]">
              Iniciar sesión
            </h1>
            <p className="text-[17px] font-light text-foreground-soft">
              Ingrese sus datos para acceder al panel de administración.
            </p>
          </div>
          <LoginForm />
        </div>
      </section>

      <section
        aria-label="Sobre el sistema"
        className="hidden min-w-0 flex-[1_1_520px] flex-col justify-center gap-8 bg-surface-inverse p-14 text-surface-inverse-foreground lg:flex"
      >
        <div className="flex max-w-[520px] flex-col gap-3.5">
          <p className="text-xs font-bold tracking-[0.06em] text-highlight uppercase">
            Todo con un Solo Proveedor
          </p>
          <p className="font-heading text-[44px] leading-[1.05] font-bold tracking-[-0.035em]">
            Contratos, pagos y eventos en un solo lugar.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="flex max-w-[460px] flex-col gap-3.5 rounded-[20px] bg-surface-inverse-raised p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold">Cobranza en vivo</span>
            <span className="rounded-full bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-foreground">
              En vivo
            </span>
          </div>
          {DEMO_ROWS.map((row) => (
            <div key={row.initials} className="flex items-center gap-3">
              <span
                className={`flex size-[30px] shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${row.tone}`}
              >
                {row.initials}
              </span>
              <DemoBar percent={row.percent} />
              <span className="w-[38px] text-right text-xs text-surface-inverse-muted tabular-nums">
                {row.percent}%
              </span>
            </div>
          ))}
        </div>

        <ul className="flex max-w-[520px] flex-col gap-3.5">
          {FEATURES.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-3 text-[15px] leading-[1.45] text-surface-inverse-foreground"
            >
              <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon icon={Check} className="size-3" />
              </span>
              {feature}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
