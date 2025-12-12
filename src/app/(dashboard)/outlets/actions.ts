/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { createOutlet, deleteOutlet } from "@/services/outlet.service";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const outletSchema = z.object({
  name: z.string().min(3),
  address: z.string().min(5),
});

export async function addOutlet(formData: FormData) {
  const data = {
    name: formData.get("name") as string,
    address: formData.get("address") as string,
  };

  const validated = outletSchema.safeParse(data);

  if (!validated.success) {
    return { error: "Invalid input" };
  }

  try {
    await createOutlet(data);
    revalidatePath("/outlets");
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function removeOutlet(id: string) {
  try {
    await deleteOutlet(id);
    revalidatePath("/outlets");
  } catch (error: any) {
    return { error: error.message };
  }
}
