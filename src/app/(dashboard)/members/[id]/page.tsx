/* eslint-disable @typescript-eslint/no-explicit-any */
import { getMemberById } from "@/services/member.service";
import { getSubscriptionsByMemberId } from "@/services/subscription.service";
import { getAttendanceByMemberId } from "@/services/attendance.service";
import { getAvailableLockers } from "@/services/locker.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { checkOut, cancelAttendance } from "./actions";
import { CheckCircle, Trash2, Eye } from "lucide-react";
import { format } from "date-fns";
import { getSubscriptionPlans } from "@/services/plan.service";
import { EnrollModal } from "./enroll-modal";
import { CheckInButton } from "./check-in-button";

export default async function MemberDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await getMemberById(id);
  const subscriptions = await getSubscriptionsByMemberId(id);
  const attendance = await getAttendanceByMemberId(id);
  const availableLockers = await getAvailableLockers(member.outlet_id);

  const activeSubscription = subscriptions.find(
    (sub) => sub.status === "active"
  );
  const plans = await getSubscriptionPlans(member.outlet_id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{member.name}</h2>
          <p className="text-muted-foreground">
            {member.email} • {member.phone}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <EnrollModal
            memberId={member.id}
            outletId={member.outlet_id}
            plans={plans}
          />

          {/* Check In / Check Out Logic */}
          {attendance[0] && !attendance[0].check_out ? (
            <form action={checkOut as any}>
              <input
                type="hidden"
                name="attendance_id"
                value={attendance[0].id}
              />
              <input type="hidden" name="member_id" value={member.id} />
              <input
                type="hidden"
                name="locker_id"
                value={attendance[0].locker_id || ""}
              />
              <Button
                type="submit"
                variant="outline"
                className="w-full sm:w-auto border-orange-600 text-orange-600 hover:bg-orange-50"
              >
                <CheckCircle className="mr-2 h-4 w-4" /> Check Out
              </Button>
            </form>
          ) : (
            <CheckInButton
              memberId={member.id}
              outletId={member.outlet_id}
              availableLockers={availableLockers}
            />
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* ... cards ... */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Membership Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold capitalize ${
                member.status === "active" ? "text-green-600" : "text-red-600"
              }`}
            >
              {member.status}
            </div>
            {activeSubscription && (
              <p className="text-xs text-muted-foreground mt-1">
                {activeSubscription.plan_name} (Habis pada{" "}
                {format(new Date(activeSubscription.end_date), "PPP")})
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Total Kunjungan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendance.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Kunjungan terakhir:{" "}
              {attendance[0]
                ? format(new Date(attendance[0].check_in), "PPP p")
                : "Never"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Outlet</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{member.outlet_name}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attendance">Kunjungan</TabsTrigger>
          <TabsTrigger value="subscriptions">Langganan</TabsTrigger>
        </TabsList>
        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Kunjungan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {attendance.map((record: any) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between border-b pb-2 last:border-0"
                  >
                    <div>
                      <p className="font-medium">
                        {format(new Date(record.check_in), "PPP")}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(record.check_in), "p")} -{" "}
                        {record.check_out
                          ? format(new Date(record.check_out), "p")
                          : "Active"}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-sm text-muted-foreground">
                        {record.outlet_name}
                      </div>
                      <form action={cancelAttendance as any}>
                        <input
                          type="hidden"
                          name="attendance_id"
                          value={record.id}
                        />
                        <input
                          type="hidden"
                          name="member_id"
                          value={member.id}
                        />
                        <Button
                          type="submit"
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </form>
                    </div>
                  </div>
                ))}
                {attendance.length === 0 && (
                  <p className="text-muted-foreground">
                    Tidak ada riwayat kunjungan.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="subscriptions" className="space-y-4">
          <div className="flex justify-end">
            {/* Enrollment is now handled via the header button */}
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Riwayat Langganan</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between border-b pb-4 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{sub.plan_name}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(sub.start_date), "MMM d, yyyy")} -{" "}
                        {format(new Date(sub.end_date), "MMM d, yyyy")}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold">${sub.price}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            sub.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>
                      <Button asChild variant="ghost" size="sm">
                        <a href={`/subscriptions/${sub.id}`}>
                          <Eye className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                ))}
                {subscriptions.length === 0 && (
                  <p className="text-muted-foreground">
                    Tidak ada riwayat langganan.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
