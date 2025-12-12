/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import {
  getPaymentByExternalId,
  updatePaymentStatus,
} from "@/services/payment.service";
import { updateSubscriptionStatus } from "@/services/billing.service";
import { verifyMidtransSignature, mapMidtransStatus } from "@/lib/midtrans";

/**
 * Midtrans Webhook Handler
 * Handles payment notifications from Midtrans
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Verify notification signature
    const serverKey = process.env.MIDTRANS_SERVER_KEY || "";
    const isValid = verifyMidtransSignature(
      body.order_id,
      body.status_code,
      body.gross_amount,
      serverKey,
      body.signature_key
    );

    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // Get payment transaction by order ID (our payment ID)
    const payment = await getPaymentByExternalId(body.order_id);

    if (!payment) {
      console.error("Payment not found for order:", body.order_id);
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    // Map Midtrans status to our status
    const paymentStatus = mapMidtransStatus(
      body.transaction_status,
      body.fraud_status
    );

    // Update payment status
    await updatePaymentStatus(payment.id, paymentStatus, {
      gateway_response: body,
      paid_at:
        paymentStatus === "succeeded" ? new Date().toISOString() : undefined,
      failed_at:
        paymentStatus === "failed" ? new Date().toISOString() : undefined,
    });

    // If payment succeeded, activate subscription
    if (paymentStatus === "succeeded") {
      await updateSubscriptionStatus(payment.subscription_id, "active");
    }

    // If payment failed, mark subscription as past_due
    if (paymentStatus === "failed") {
      await updateSubscriptionStatus(payment.subscription_id, "past_due");
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Midtrans webhook error:", error);
    return NextResponse.json(
      { error: error.message || "Webhook processing failed" },
      { status: 500 }
    );
  }
}
