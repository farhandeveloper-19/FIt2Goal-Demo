import { createClient } from "@/utils/supabase/server";
import {
  SubscriptionTier,
  OutletSubscription,
  SubscriptionWithTier,
  CreateSubscriptionInput,
  SubscriptionStatusCheck,
} from "@/models/subscription.types";

/**
 * Billing Service - Manages outlet subscriptions to the SaaS platform
 * Note: This is different from subscription.service.ts which manages member gym subscriptions
 */

/**
 * Get all active subscription tiers
 */
export async function getSubscriptionTiers(): Promise<SubscriptionTier[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subscription_tiers")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data as SubscriptionTier[];
}

/**
 * Get a specific subscription tier by ID
 */
export async function getSubscriptionTierById(
  id: string
): Promise<SubscriptionTier> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subscription_tiers")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as SubscriptionTier;
}

/**
 * Get current subscription for an outlet
 */
export async function getCurrentSubscription(
  outletId: string
): Promise<SubscriptionWithTier | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("outlet_subscriptions")
    .select(
      `
      *,
      tier:subscription_tiers(*)
    `
    )
    .eq("outlet_id", outletId)
    .in("status", ["active", "trial"])
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // No subscription found
      return null;
    }
    throw new Error(error.message);
  }

  return data as SubscriptionWithTier;
}

/**
 * Create a new subscription for an outlet
 */
export async function createSubscription(
  input: CreateSubscriptionInput
): Promise<OutletSubscription> {
  const supabase = await createClient();

  // Calculate period dates based on billing period
  const now = new Date();
  const periodStart = now;
  const periodEnd = new Date(now);

  switch (input.billing_period) {
    case "monthly":
      periodEnd.setMonth(periodEnd.getMonth() + 1);
      break;
    case "quarterly":
      periodEnd.setMonth(periodEnd.getMonth() + 3);
      break;
    case "yearly":
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      break;
  }

  const { data, error } = await supabase
    .from("outlet_subscriptions")
    .insert({
      outlet_id: input.outlet_id,
      tier_id: input.tier_id,
      billing_period: input.billing_period,
      status: "active",
      current_period_start: periodStart.toISOString(),
      current_period_end: periodEnd.toISOString(),
      auto_renew: true,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as OutletSubscription;
}

/**
 * Cancel a subscription
 */
export async function cancelSubscription(
  subscriptionId: string
): Promise<OutletSubscription> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("outlet_subscriptions")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      auto_renew: false,
    })
    .eq("id", subscriptionId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as OutletSubscription;
}

/**
 * Reactivate a cancelled subscription
 */
export async function reactivateSubscription(
  subscriptionId: string
): Promise<OutletSubscription> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("outlet_subscriptions")
    .update({
      status: "active",
      cancelled_at: null,
      auto_renew: true,
    })
    .eq("id", subscriptionId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as OutletSubscription;
}

/**
 * Check subscription status using database function
 */
export async function checkSubscriptionStatus(
  outletId: string
): Promise<SubscriptionStatusCheck | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .rpc("check_subscription_status", { p_outlet_id: outletId })
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return null;
    }
    throw new Error(error.message);
  }

  return data as SubscriptionStatusCheck;
}

/**
 * Update subscription status (for admin/system use)
 */
export async function updateSubscriptionStatus(
  subscriptionId: string,
  status: OutletSubscription["status"]
): Promise<OutletSubscription> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("outlet_subscriptions")
    .update({ status })
    .eq("id", subscriptionId)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as OutletSubscription;
}

/**
 * Get subscription history for an outlet
 */
export async function getSubscriptionHistory(
  outletId: string
): Promise<SubscriptionWithTier[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("outlet_subscriptions")
    .select(
      `
      *,
      tier:subscription_tiers(*)
    `
    )
    .eq("outlet_id", outletId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return data as SubscriptionWithTier[];
}
