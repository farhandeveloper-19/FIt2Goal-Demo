/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const subscriptionSchema = z.object({
  member_id: z.string().uuid(),
  outlet_id: z.string().uuid(),
  plan_id: z.string().uuid(),
});

export type State = {
  error?: string | null;
  success?: boolean;
};

export async function enrollMember(
  prevState: State,
  formData: FormData
): Promise<State> {
  const data = {
    member_id: formData.get("member_id"),
    outlet_id: formData.get("outlet_id"),
    plan_id: formData.get("plan_id"),
  };

  const validated = subscriptionSchema.safeParse(data);

  if (!validated.success) {
    return { error: "Invalid input", success: false };
  }

  const supabase = await createClient();

  try {
    // 1. Get Plan Details
    const { data: plan, error: planError } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("id", validated.data.plan_id)
      .single();

    if (planError || !plan) throw new Error("Plan not found");

    // 2. Check for existing active subscription
    const { data: latestSub } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("member_id", validated.data.member_id)
      .eq("status", "active")
      .order("end_date", { ascending: false })
      .limit(1)
      .single();

    // 3. Create Subscription
    let startDate = new Date();

    // If there's an active subscription that ends in the future, start the new one after it
    if (latestSub && new Date(latestSub.end_date) > new Date()) {
      startDate = new Date(latestSub.end_date);
      startDate.setDate(startDate.getDate() + 1); // Start next day
    }

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + plan.duration_days);

    const { error: subError } = await supabase.from("subscriptions").insert({
      member_id: validated.data.member_id,
      plan_id: plan.id,
      plan_name: plan.name,
      price: plan.price,
      start_date: startDate.toISOString().split("T")[0],
      end_date: endDate.toISOString().split("T")[0],
      status: "active", // Future subscriptions are also marked active for simplicity, or could be 'pending'
    });

    if (subError) throw subError;

    // 3. Update Member Status
    const { error: memberError } = await supabase
      .from("members")
      .update({ status: "active" })
      .eq("id", validated.data.member_id);

    if (memberError) throw memberError;

    // 4. Record Transaction
    const { error: transError } = await supabase.from("transactions").insert({
      outlet_id: validated.data.outlet_id,
      type: "income",
      category: "Membership",
      amount: plan.price,
      description: `Enrollment: ${plan.name}`,
      date: new Date().toISOString().split("T")[0],
    });

    if (transError) throw transError;

    revalidatePath(`/members/${validated.data.member_id}`);
    return { success: true, error: null };
  } catch (error: any) {
    console.error("Enrollment Error:", error);
    return { error: error.message, success: false };
  }
}

import {
  checkInMember as checkInService,
  checkOutMember as checkOutService,
  deleteAttendance as deleteAttendanceService,
} from "@/services/attendance.service";
import { assignLocker, releaseLocker } from "@/services/locker.service";

// ... existing imports ...

export async function checkIn(formData: FormData) {
  const memberId = formData.get("member_id") as string;
  const outletId = formData.get("outlet_id") as string;

  try {
    const attendanceId = await checkInService(memberId, outletId);
    // Don't revalidate here - let the caller handle it after locker selection
    return { success: true, error: null, attendanceId };
  } catch (error: any) {
    return { error: error.message, success: false };
  }
}

export async function assignLockerToAttendance(
  attendanceId: string,
  lockerId: string
) {
  try {
    await assignLocker(attendanceId, lockerId);
    return { success: true, error: null };
  } catch (error: any) {
    return { error: error.message, success: false };
  }
}

export async function checkOut(formData: FormData) {
  const attendanceId = formData.get("attendance_id") as string;
  const memberId = formData.get("member_id") as string;
  const lockerId = formData.get("locker_id") as string | null;

  try {
    await checkOutService(attendanceId);

    // Release locker if assigned
    if (lockerId) {
      await releaseLocker(lockerId);
    }

    revalidatePath(`/members/${memberId}`);
    return { success: true, error: null };
  } catch (error: any) {
    return { error: error.message, success: false };
  }
}

export async function cancelAttendance(formData: FormData) {
  const attendanceId = formData.get("attendance_id") as string;
  const memberId = formData.get("member_id") as string;

  try {
    await deleteAttendanceService(attendanceId);
    revalidatePath(`/members/${memberId}`);
    return { success: true, error: null };
  } catch (error: any) {
    return { error: error.message, success: false };
  }
}
