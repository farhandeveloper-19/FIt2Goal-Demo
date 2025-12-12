import { createClient } from "@/utils/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getOutletById } from "@/services/outlet.service";
import { Building2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { OutletSettingsForm } from "./outlet-settings-form";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const cookieStore = await cookies();
  const outletId = cookieStore.get("selected_outlet_id")?.value;

  if (!outletId) {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-bold tracking-tight">Outlet Settings</h2>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">
              Please select an outlet first.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const outlet = await getOutletById(outletId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Outlet Settings</h2>
        <p className="text-muted-foreground">
          Manage your outlet information and preferences
        </p>
      </div>

      {/* Outlet Information Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Outlet Information
          </CardTitle>
          <CardDescription>Update your outlet details</CardDescription>
        </CardHeader>
        <CardContent>
          <OutletSettingsForm outlet={outlet} />
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
          <CardDescription>Read-only outlet details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Created</span>
            </div>
            <p className="text-lg font-medium">
              {format(new Date(outlet.created_at), "MMMM d, yyyy")}
            </p>
          </div>
          <div className="grid gap-2">
            <p className="text-sm text-muted-foreground">Outlet ID</p>
            <p className="text-xs font-mono text-muted-foreground">
              {outlet.id}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
