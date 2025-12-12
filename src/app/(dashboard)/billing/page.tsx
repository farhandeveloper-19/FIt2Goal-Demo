import { getCurrentSubscription } from '@/services/billing.service'
import { getPaymentHistory } from '@/services/payment.service'
import { cookies } from 'next/headers'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { Calendar, CreditCard, AlertCircle } from 'lucide-react'

export default async function BillingPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Please select an outlet first</p>
      </div>
    )
  }

  const subscription = await getCurrentSubscription(outletId)
  const payments = await getPaymentHistory(outletId)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      trial: 'secondary',
      active: 'default',
      past_due: 'destructive',
      cancelled: 'outline',
      expired: 'destructive',
    }
    return <Badge variant={variants[status] || 'default'}>{status.toUpperCase()}</Badge>
  }

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      pending: 'secondary',
      processing: 'secondary',
      succeeded: 'default',
      failed: 'destructive',
      refunded: 'outline',
      cancelled: 'outline',
    }
    return <Badge variant={variants[status] || 'default'}>{status.toUpperCase()}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Pembayaran Langganan Aplikas</h2>
          <p className="text-muted-foreground">
            Kelola langganan dan informasi pembayaran
          </p>
        </div>
        <Link href="/billing/plans">
          <Button>Lihat Paket Langganan Aplikasi</Button>
        </Link>
      </div>

      {/* Current Subscription */}
      {subscription ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Langganan Aktif</CardTitle>
                <CardDescription>Paket Langganan Yang Sedang Digunakan</CardDescription>
              </div>
              {getStatusBadge(subscription.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Paket Langganan</p>
                <p className="text-2xl font-bold">{subscription.tier.name}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {formatPrice(subscription.tier.monthly_price)}/bulan
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Tipe Pembelian Langganan</p>
                <p className="text-lg font-semibold capitalize">{subscription.billing_period}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 border-t pt-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Periode Pembayaran</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(subscription.current_period_start)} - {formatDate(subscription.current_period_end)}
                  </p>
                </div>
              </div>
              {subscription.trial_ends_at && (
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <div>
                    <p className="text-sm font-medium">Trial Berakhir</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(subscription.trial_ends_at)}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 border-t pt-4">
              <Link href="/billing/plans">
                <Button variant="outline">Ubah Langganan</Button>
              </Link>
              {subscription.auto_renew && (
                <Button variant="outline">Batalkan Langganan</Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Tidak Ada Langganan Aktif</CardTitle>
            <CardDescription>
              Anda tidak memiliki langganan aktif. Pilih paket langganan untuk memulai.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/billing/plans">
              <Button>Lihat Paket Langganan</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Pembayaran</CardTitle>
          <CardDescription>Transaksi pembayaran yang pernah dilakukan</CardDescription>
        </CardHeader>
        <CardContent>
          {payments && payments.length > 0 ? (
            <div className="space-y-4">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{payment.description || 'Subscription Payment'}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(payment.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(payment.amount)}</p>
                    {getPaymentStatusBadge(payment.status)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              Tidak ada riwayat pembayaran
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
