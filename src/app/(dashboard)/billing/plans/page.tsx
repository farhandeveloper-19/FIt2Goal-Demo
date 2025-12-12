import { getSubscriptionTiers } from '@/services/billing.service'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'
import Link from 'next/link'

export default async function SubscriptionPlansPage() {
  const tiers = await getSubscriptionTiers()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Paket Langganan Aplikasi</h2>
        <p className="text-muted-foreground">
         Pilih paket langganan yang sesuai dengan kebutuhan outlet Anda
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {tiers.map((tier) => (
          <Card key={tier.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-2xl">{tier.name}</CardTitle>
              <CardDescription>{tier.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              {/* Pricing */}
              <div className="space-y-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">{formatPrice(tier.monthly_price)}</span>
                  <span className="text-muted-foreground">/bulan</span>
                </div>
                {tier.quarterly_price && (
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(tier.quarterly_price)}/3 bulan (hemat 10%)
                  </p>
                )}
                {tier.yearly_price && (
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(tier.yearly_price)}/tahun (hemat 20%)
                  </p>
                )}
              </div>

              {/* Limits */}
              <div className="space-y-2 border-t pt-4">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    {tier.max_members ? `Up to ${tier.max_members} members` : 'Unlimited members'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    {tier.max_staff ? `Up to ${tier.max_staff} staff` : 'Unlimited staff'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    {tier.max_trainers ? `Up to ${tier.max_trainers} trainers` : 'Unlimited trainers'}
                  </span>
                </div>
              </div>

              {/* Features */}
              {tier.features && tier.features.length > 0 && (
                <div className="space-y-2 border-t pt-4">
                  <p className="text-sm font-medium">Fitur:</p>
                  {tier.features.slice(0, 5).map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-sm capitalize">
                        {feature.replace(/_/g, ' ')}
                      </span>
                    </div>
                  ))}
                  {tier.features.length > 5 && (
                    <p className="text-sm text-muted-foreground">
                      +{tier.features.length - 5} lebih fitur
                    </p>
                  )}
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Link href={`/billing/subscribe?tier=${tier.id}`} className="w-full">
                <Button className="w-full">Pilih Paket</Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="rounded-lg border bg-muted/50 p-6">
        <h3 className="text-lg font-semibold mb-2">14-Hari Coba Gratis</h3>
        <p className="text-sm text-muted-foreground">
          Semua outlet baru akan mendapatkan 14 hari coba gratis. Tidak perlu kartu kredit.
          Anda dapat meningkatkan ke paket berbayar kapan saja selama atau setelah periode coba gratis Anda.
        </p>
      </div>
    </div>
  )
}
