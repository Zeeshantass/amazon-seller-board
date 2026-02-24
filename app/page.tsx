import { prisma } from "../lib/prisma";

async function getSummary() {
  const daily = await prisma.dailySummary.findMany({
    orderBy: { date: "desc" },
    take: 30,
  });

  const latest = daily[0];

  return {
    daily,
    latest,
  };
}

export default async function DashboardPage() {
  const { daily, latest } = await getSummary();

  return (
    <main className="space-y-8">
      <section className="grid gap-4 md:grid-cols-4">
        <KpiCard label="Total Revenue (last day)" value={latest?.totalRevenue ?? 0} prefix="$" />
        <KpiCard label="Total Profit (last day)" value={latest?.totalProfit ?? 0} prefix="$" />
        <KpiCard
          label="Profit Margin"
          value={latest ? (latest.totalProfit / Math.max(latest.totalRevenue, 1)) * 100 : 0}
          suffix="%"
        />
        <KpiCard label="Units Sold" value={latest?.unitsSold ?? 0} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-100">Last 30 days</h2>
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
          <table className="min-w-full border-collapse text-sm">
            <thead className="bg-slate-900/60">
              <tr>
                <Th>Date</Th>
                <Th className="text-right">Revenue</Th>
                <Th className="text-right">Fees</Th>
                <Th className="text-right">Profit</Th>
                <Th className="text-right">Units</Th>
                <Th className="text-right">Returns</Th>
              </tr>
            </thead>
            <tbody>
              {daily.map((d) => (
                <tr key={d.id} className="border-t border-slate-800/80">
                  <Td>{d.date.toISOString().slice(0, 10)}</Td>
                  <Td className="text-right">${d.totalRevenue.toFixed(2)}</Td>
                  <Td className="text-right">${d.totalFees.toFixed(2)}</Td>
                  <Td className="text-right">${d.totalProfit.toFixed(2)}</Td>
                  <Td className="text-right">{d.unitsSold}</Td>
                  <Td className="text-right">{d.returnsCount}</Td>
                </tr>
              ))}
              {daily.length === 0 && (
                <tr>
                  <Td colSpan={6} className="py-8 text-center text-slate-400">
                    No data yet. Upload a CSV report to see your dashboard.
                  </Td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function KpiCard({
  label,
  value,
  prefix,
  suffix,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">
        {prefix}
        {suffix === "%" ? value.toFixed(1) : value.toLocaleString(undefined, { maximumFractionDigits: 0 })}
        {suffix && suffix !== "%" && suffix}
        {suffix === "%" && suffix}
      </div>
    </div>
  );
}

function Th(props: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      {...props}
      className={`p-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 ${
        props.className ?? ""
      }`}
    />
  );
}

function Td(props: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      {...props}
      className={`p-3 align-middle text-xs text-slate-100/90 ${props.className ?? ""}`}
    />
  );
}
