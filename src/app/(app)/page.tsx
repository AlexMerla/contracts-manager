import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, FileText, Plus, Wallet, FilePen } from "lucide-react";

import { auth } from "@/lib/auth";
import { AlertBar } from "@/components/alert-bar";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { KpiCard } from "@/components/ui/kpi-card";
import { Money } from "@/components/money";
import { Page } from "@/components/page";
import { PageHero } from "@/components/page-hero";
import {
  ALERT_WINDOW_DAYS,
  UPCOMING_WINDOW_DAYS,
  buildDashboard,
  greetingForHour,
} from "@/lib/dashboard/dashboard-data";
import { fetchDashboardContracts } from "@/lib/dashboard/fetch-dashboard";
import { APP_TIME_ZONE, monthLabelOfKey, toIsoDate, todayInAppTimeZone } from "@/lib/dates";

import { CollectionShowcase } from "./_dashboard/collection-showcase";
import { ContractsByUserCard } from "./_dashboard/contracts-by-user-card";
import { RecentContractsCard } from "./_dashboard/recent-contracts-card";
import { RevenueByPriceList } from "./_dashboard/revenue-by-price-list";
import { UpcomingEventsCard } from "./_dashboard/upcoming-events-card";

const hourFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: APP_TIME_ZONE,
});

function currentHourInAppTimeZone(): number {
  return Number(hourFormatter.format(new Date()));
}

/**
 * Sprint 8, task 7. Every figure on this page comes from ONE role-scoped
 * query (`fetchDashboardContracts` → `scopeToOwner`, spec §5) run through
 * pure aggregation (`buildDashboard`), which is what makes the task's "every
 * number matches what the corresponding report / list / calendar would show
 * for that same user" true by construction rather than by coincidence.
 *
 * `Contract.balance` is never read: Cobrado and Por cobrar derive from
 * SUM(payments.amount), exactly as `/reportes` does.
 *
 * No "Exportar" action in the header (resolved 2026-10-08): the dashboard
 * has no filter state of its own, so there is nothing meaningful for it to
 * export, and design-system §3 forbids a button that does not do its job.
 */
export default async function DashboardPage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const isSuper = session.user.role === "super";
  const todayIso = toIsoDate(todayInAppTimeZone());
  const data = buildDashboard(await fetchDashboardContracts(session), todayIso, isSuper);

  const { revenue, outstanding, active, nearEventUnpaid: alert } = data;
  const firstName = (session.user.name ?? "").trim().split(/\s+/)[0] ?? "";
  const greeting = greetingForHour(currentHourInAppTimeZone());

  return (
    <>
      {/* Dashboard only (Q3): a real alert, never a global banner. */}
      {alert.count > 0 ? (
        <AlertBar action={{ label: "Ver contratos →", href: "/contratos" }}>
          {alert.count === 1
            ? `1 contrato confirmado con saldo pendiente a ${ALERT_WINDOW_DAYS} días del evento`
            : `${alert.count} contratos confirmados con saldo pendiente a ${ALERT_WINDOW_DAYS} días del evento`}{" "}
          · <Money amount={alert.amount} /> por cobrar.
        </AlertBar>
      ) : null}
      <Page>
        <PageHero
          size="lg"
          eyebrow={`Panel · ${monthLabelOfKey(data.monthKey)}`}
          eyebrowIcon={CalendarDays}
          title={firstName ? `${greeting}, ${firstName}` : greeting}
          description={
            <>
              Tiene {data.upcomingCount === 1 ? "1 evento" : `${data.upcomingCount} eventos`} en los
              próximos {UPCOMING_WINDOW_DAYS} días y <Money amount={outstanding.amount} /> por
              cobrar.
            </>
          }
          actions={
            <>
              {isSuper ? (
                <Button variant="outline" size="lg" render={<Link href="/reportes" />}>
                  Ver reportes
                </Button>
              ) : null}
              <Button size="lg" render={<Link href="/contratos/nuevo" />}>
                <Icon icon={Plus} className="size-4" />
                Nuevo contrato
              </Button>
            </>
          }
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <CollectionShowcase monthKey={data.monthKey} revenue={revenue} rows={data.collection} />
          <div className="grid grid-cols-2 gap-5">
            <KpiCard
              label="Contratos activos"
              value={active.count}
              icon={FileText}
              iconTone="lilac"
            />
            {/* NO delta on this card (resolved 2026-10-08): outstanding balance
                has no historical snapshot to diff against. */}
            <KpiCard
              label="Por cobrar"
              value={<Money amount={outstanding.amount} />}
              icon={Wallet}
              iconTone="sky"
              context={
                outstanding.contractCount === 1
                  ? "1 contrato con saldo pendiente"
                  : `${outstanding.contractCount} contratos con saldo pendiente`
              }
            />
            <KpiCard
              label={`Eventos en ${UPCOMING_WINDOW_DAYS} días`}
              value={data.upcomingCount}
              icon={CalendarDays}
              iconTone="lime"
            />
            <KpiCard
              label="Pre-contratos abiertos"
              value={active.preContractCount}
              icon={FilePen}
              iconTone="neutral"
            />
          </div>
        </div>

        <UpcomingEventsCard rows={data.upcoming} totalCount={data.upcomingCount} />
        <RecentContractsCard rows={data.recent} />

        {/* ContractsByUserCard is absent, not hidden, for a `normal` session —
            `byCreator` is `null` unless the session is `super`. */}
        <div className={data.byCreator ? "grid gap-6 lg:grid-cols-2" : undefined}>
          <RevenueByPriceList slices={data.revenueByPriceList} />
          {data.byCreator ? <ContractsByUserCard rows={data.byCreator} /> : null}
        </div>
      </Page>
    </>
  );
}
