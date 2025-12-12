// @page-access: /dashboard
import { getMembers } from "@/services/member.service";
import {
  getTransactions,
  getMonthlyFinancialStats,
} from "@/services/transaction.service";
import { getExpiringSubscriptions } from "@/services/subscription.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, CreditCard, Activity } from "lucide-react";
import { cookies } from "next/headers";
import { FinanceChart } from "@/components/features/finance-chart";
import { ExpiringMembers } from "@/components/features/expiring-members";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const outletId = cookieStore.get("selected_outlet_id")?.value;

  if (!outletId) return <div>Please select an outlet</div>;

  const members = await getMembers(outletId);
  const transactions = await getTransactions(outletId);
  const financialStats = await getMonthlyFinancialStats(outletId);
  const expiringSubscriptions = await getExpiringSubscriptions(outletId);

  const totalRevenue = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const activeMembers = members.filter((m) => m.status === "active").length;
  const recentSales = transactions
    .filter((t) => t.type === "income" && t.category === "Sales")
    .slice(0, 5);

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pendapatan
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalRevenue.toLocaleString("id-ID", {
                style: "currency",
                currency: "IDR",
              })}
            </div>
            {/* <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p> */}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Member Aktif</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeMembers}</div>
            {/* <p className="text-xs text-muted-foreground">
              +180.1% from last month
            </p> */}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Penjualan</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recentSales.length} Transaksi
            </div>
            {/* <p className="text-xs text-muted-foreground">
              +19% from last month
            </p> */}
          </CardContent>
        </Card>
        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Now
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+573</div>
            <p className="text-xs text-muted-foreground">
              +201 since last hour
            </p>
          </CardContent>
        </Card> */}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <FinanceChart data={financialStats} />
        </div>
        <div className="col-span-3">
          <ExpiringMembers data={expiringSubscriptions} />
        </div>
      </div>
    </div>
  );
}
