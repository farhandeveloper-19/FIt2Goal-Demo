import { createClient } from "@/utils/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, Calendar, CreditCard, User } from "lucide-react";
import { notFound } from "next/navigation";

export default async function SubscriptionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // Get subscription with member and plan details
  const { data: subscription, error } = await supabase
    .from("subscriptions")
    .select(
      `
      *,
      members!inner(id, name, email, phone, outlet_id),
      subscription_plans(id, name, type, duration_days, price)
    `
    )
    .eq("id", id)
    .single();

  if (error || !subscription) {
    notFound();
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-600";
      case "expired":
        return "bg-red-600";
      case "cancelled":
        return "bg-gray-600";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/subscriptions">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Subscription Details
          </h2>
          <p className="text-muted-foreground">View subscription information</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Member Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Member Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Name</p>
              <p className="text-lg font-semibold">
                {subscription.members?.name}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="text-lg">{subscription.members?.email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Phone</p>
              <p className="text-lg">{subscription.members?.phone}</p>
            </div>
            <div className="pt-4">
              <Link href={`/members/${subscription.member_id}`}>
                <Button variant="outline" className="w-full">
                  View Member Profile
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Subscription Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Plan</p>
              <p className="text-lg font-semibold">{subscription.plan_name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <Badge
                variant={
                  subscription.status === "active" ? "default" : "secondary"
                }
                className={getStatusColor(subscription.status)}
              >
                {subscription.status}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Start Date</p>
                <p className="text-lg font-semibold">
                  {format(new Date(subscription.start_date), "MMM d, yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">End Date</p>
                <p className="text-lg font-semibold">
                  {format(new Date(subscription.end_date), "MMM d, yyyy")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="text-2xl font-bold">
                {formatPrice(subscription.price)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created At</p>
              <p className="text-lg">
                {format(new Date(subscription.created_at), "MMM d, yyyy HH:mm")}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscription.subscription_plans && (
              <>
                <div>
                  <p className="text-sm text-muted-foreground">Plan Type</p>
                  <p className="text-lg font-semibold capitalize">
                    {subscription.subscription_plans.type}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="text-lg">
                    {subscription.subscription_plans.duration_days} days
                  </p>
                </div>
              </>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Subscription ID</p>
              <p className="text-xs font-mono text-muted-foreground">
                {subscription.id}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
