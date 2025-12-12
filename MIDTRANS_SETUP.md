# Midtrans Payment Gateway Setup Guide

## Overview
Midtrans Snap integration untuk sistem subscription Fit2Goal.

## Yang Sudah Diimplementasi

### 1. **Midtrans SDK Integration** ✅
- Installed `midtrans-client` package
- Created Midtrans Snap client (`src/lib/midtrans.ts`)
- Snap transaction creation
- Transaction status checking
- Signature verification

### 2. **Subscription Flow** ✅
- Server action untuk create subscription + payment
- Midtrans Snap transaction creation
- Auto redirect ke halaman pembayaran
- Payment status tracking

### 3. **Webhook Handler** ✅
- Endpoint: `/api/webhooks/midtrans`
- Verifikasi signature notification
- Update payment status
- Aktivasi subscription otomatis

## Environment Variables yang Diperlukan

Tambahkan ke file `.env.local`:

```env
# Midtrans Configuration
MIDTRANS_SERVER_KEY=your_server_key_here
MIDTRANS_CLIENT_KEY=your_client_key_here
MIDTRANS_IS_PRODUCTION=false

# App URL (untuk redirect)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Cara Mendapatkan Kredensial Midtrans

### 1. Buat Akun Midtrans
1. Kunjungi [https://dashboard.midtrans.com/register](https://dashboard.midtrans.com/register)
2. Daftar akun baru
3. Lengkapi verifikasi

### 2. Dapatkan API Keys
1. Login ke Midtrans Dashboard
2. Pilih environment **Sandbox** (untuk development)
3. Pergi ke **Settings** → **Access Keys**
4. Copy:
   - **Server Key** (untuk `MIDTRANS_SERVER_KEY`)
   - **Client Key** (untuk `MIDTRANS_CLIENT_KEY`)

### 3. Setup Webhook/Notification URL
1. Di Midtrans Dashboard, pergi ke **Settings** → **Configuration**
2. Isi **Payment Notification URL**:
   ```
   https://your-domain.com/api/webhooks/midtrans
   ```
   Untuk testing lokal dengan ngrok:
   ```
   https://your-ngrok-url.ngrok.io/api/webhooks/midtrans
   ```
3. Klik **Update**

## Testing Lokal dengan ngrok

Karena Midtrans perlu mengirim webhook ke server Anda:

### 1. Install ngrok
```bash
npm install -g ngrok
```

### 2. Jalankan dev server
```bash
npm run dev
```

### 3. Jalankan ngrok
```bash
ngrok http 3000
```

### 4. Update Midtrans notification URL
Gunakan URL ngrok (contoh: `https://abc123.ngrok.io/api/webhooks/midtrans`)

## Alur Pembayaran

### User Journey:
1. User pilih subscription plan
2. Klik "Choose Plan" → Redirect ke `/billing/subscribe`
3. Pilih billing period (monthly/quarterly/yearly)
4. Klik "Continue to Payment"
5. System membuat:
   - Subscription record (status: `trial` atau `active`)
   - Payment transaction (status: `pending`)
   - Midtrans Snap transaction
6. User redirect ke halaman pembayaran Midtrans
7. User selesaikan pembayaran
8. Midtrans kirim notification ke `/api/webhooks/midtrans`
9. System update:
   - Payment status → `succeeded`
   - Subscription status → `active`
10. User redirect kembali ke `/billing?payment=success`

### Metode Pembayaran yang Didukung:
- Credit/Debit Cards (Visa, Mastercard, JCB, Amex)
- Bank Transfer (BCA, Mandiri, BNI, BRI, Permata, CIMB)
- E-Wallets (GoPay, ShopeePay, QRIS)
- Convenience Store (Alfamart, Indomaret)
- Akulaku PayLater
- Kredivo

## Testing Payment

### Sandbox Test Credentials

**Test Credit Card:**
- Card Number: `4811 1111 1111 1114`
- CVV: `123`
- Expiry: Any future date (e.g., `12/25`)
- 3D Secure OTP: `112233`

**Test GoPay:**
- Akan muncul simulator GoPay
- Klik "Pay" untuk sukses

**Test Bank Transfer:**
- Pilih bank apapun
- Akan auto-approved di sandbox

### Test Scenarios:

1. **Successful Payment**:
   - Buat subscription
   - Bayar di halaman Midtrans
   - Cek webhook diterima
   - Verifikasi subscription aktif

2. **Failed Payment**:
   - Buat subscription
   - Cancel di halaman pembayaran
   - Cek webhook diterima
   - Verifikasi subscription `past_due`

3. **Pending Payment**:
   - Pilih Bank Transfer
   - Jangan bayar
   - Status tetap `pending`

## Security

1. **Jangan commit API keys** ke git
2. **Gunakan environment variables** untuk semua secrets
3. **Verifikasi signature** webhook (sudah diimplementasi)
4. **Gunakan HTTPS** di production
5. **Validasi data** webhook sebelum diproses

## Troubleshooting

### Webhook tidak diterima:
- Cek ngrok berjalan
- Verifikasi notification URL di Midtrans dashboard
- Cek server logs untuk errors
- Pastikan endpoint `/api/webhooks/midtrans` accessible

### Payment tidak update subscription:
- Cek webhook handler logs
- Verifikasi order_id cocok dengan payment ID
- Cek database untuk payment dan subscription records

### Transaction creation gagal:
- Verifikasi `MIDTRANS_SERVER_KEY` benar
- Cek Midtrans dashboard untuk API errors
- Pastikan amount valid (minimum IDR 10,000)

## Production Deployment

Sebelum go live:

### 1. Switch ke Production Mode:
- Dapatkan production API keys dari Midtrans
- Update environment variables:
  ```env
  MIDTRANS_SERVER_KEY=your_production_server_key
  MIDTRANS_CLIENT_KEY=your_production_client_key
  MIDTRANS_IS_PRODUCTION=true
  NEXT_PUBLIC_APP_URL=https://yourdomain.com
  ```

### 2. Update Notification URL:
- Set production notification URL di Midtrans dashboard
- Format: `https://yourdomain.com/api/webhooks/midtrans`

### 3. Testing:
- Test semua metode pembayaran
- Verifikasi webhooks berfungsi
- Cek subscription activation
- Test payment failures

### 4. Monitoring:
- Setup logging
- Monitor webhook deliveries
- Track failed payments
- Setup alerts untuk errors

## Next Steps

1. Tambahkan environment variables ke `.env.local`
2. Restart dev server
3. Test subscription flow
4. Setup ngrok untuk webhook testing
5. Configure Midtrans notification URL
6. Test payment dengan test credentials

Selamat menggunakan Midtrans! 🎉
