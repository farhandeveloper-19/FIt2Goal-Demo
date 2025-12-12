/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useActionState, useState, useEffect } from "react";
import { createSubscription, State } from "./actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { SubscriptionPlan, Member } from "@/models/types";
import { Plus } from "lucide-react";

interface AddSubscriptionFormProps {
  outletId: string;
  plans: SubscriptionPlan[];
  members: (Member & { outlet_name?: string })[];
}

const initialState: State = { error: null, success: false };

export function AddSubscriptionForm({
  outletId,
  plans,
  members,
}: AddSubscriptionFormProps) {
  const [state, formAction, isPending] = useActionState(
    createSubscription,
    initialState
  );
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (state.success) {
      setOpen(false);
    }
  }, [state.success]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Tambah Langganan
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Tambah Langganan</DialogTitle>
          <DialogDescription>
            Pilih member dan paket langganan untuk menambahkan langganan baru.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <input type="hidden" name="outlet_id" value={outletId} />

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="member" className="text-right">
                Member
              </Label>
              <Select name="member_id" required>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.name} ({member.email || "No Email"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="plan" className="text-right">
                Paket Langganan
              </Label>
              <Select name="plan_id" required>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Pilih paket langganan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} -{" "}
                      {plan.price.toLocaleString("id-ID", {
                        style: "currency",
                        currency: "IDR",
                      })}{" "}
                      ({plan.duration_days} hari)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {state.error && (
            <div className="text-red-500 text-sm mb-4 text-right">
              {state.error}
            </div>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Menyimpan..." : "Tambah Langganan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
