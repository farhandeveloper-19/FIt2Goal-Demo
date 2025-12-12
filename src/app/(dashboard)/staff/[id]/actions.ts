/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { updateStaff } from "@/services/staff.service";
import { revalidatePath } from "next/cache";

export async function updateStaffPermissions(
  staffId: string,
  permissions: string[]
) {
  try {
    await updateStaff(staffId, { permissions });
    revalidatePath(`/staff/${staffId}`);
    revalidatePath("/staff");
  } catch (error: any) {
    throw new Error(error.message);
  }
}

export async function updateStaffDetails(prevState: any, formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const position = formData.get("position") as string;
  const salary = Number(formData.get("salary"));
  const role = formData.get("role") as string;

  try {
    await updateStaff(id, { name, position, salary, role });
    revalidatePath(`/staff/${id}`);
    revalidatePath("/staff");
    return { success: true, error: null };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
