/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'midtrans-client' {
  export class Snap {
    constructor(config: {
      isProduction: boolean
      serverKey: string
      clientKey: string
    })

    createTransaction(parameter: any): Promise<{
      token: string
      redirect_url: string
    }>

    transaction: {
      status(orderId: string): Promise<any>
    }
  }

  export class CoreApi {
    constructor(config: {
      isProduction: boolean
      serverKey: string
      clientKey: string
    })
  }
}
