/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createStaff, deleteStaff } from "@/services/staff.service";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAdminClient } from "@/utils/supabase/admin";

const staffSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  position: z.string().min(2),
  salary: z.coerce.number().min(0),
  role: z.string(),
  outlet_id: z.string().uuid(),
});

export async function addStaff(prevState: any, formData: FormData) {
  const data = {
    name: formData.get("name") as string,
    email: formData.get("email") as string,
    position: formData.get("position") as string,
    salary: Number(formData.get("salary")),
    role: formData.get("role") as string,
    outlet_id: formData.get("outlet_id") as string,
  };

  const validated = staffSchema.safeParse(data);

  if (!validated.success) {
    return { error: "Invalid input" };
  }

  try {
    // console.log('Creating staff with data:', validated.data)

    const supabaseAdmin = createAdminClient();

    // 1. Create Auth User
    // console.log('Creating auth user...')
    const { data: userData, error: userError } =
      await supabaseAdmin.auth.admin.createUser({
        email: validated.data.email,
        password: "123456",
        email_confirm: true,
      });

    if (userError) {
      // console.error('Auth user creation failed:', userError)
      throw userError;
    }

    // console.log('Auth user created:', userData.user.id)

    // 2. Create Staff Record
    // console.log('Creating staff record...')
    const staffData = {
      ...validated.data,
      user_id: userData.user.id,
      permissions: [],
    };
    // console.log('Staff data to insert:', staffData)

    await createStaff(staffData);

    // console.log('Staff created successfully')
    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    // console.error('Staff creation error:', error)
    return { error: error.message || "Failed to create staff" };
  }
}

export async function removeStaff(id: string) {
  try {
    await deleteStaff(id);
    revalidatePath("/staff");
  } catch (error: any) {
    return { error: error.message };
  }
}
