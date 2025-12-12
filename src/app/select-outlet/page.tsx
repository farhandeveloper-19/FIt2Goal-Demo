/* eslint-disable @typescript-eslint/no-explicit-any */
import { getOutlets } from "@/services/outlet.service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { selectOutlet } from "./actions";
import { Store } from "lucide-react";

export default async function SelectOutletPage() {
  const outlets = await getOutlets();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Store className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">Pilih Outlet</CardTitle>
          <CardDescription>
            Berikut outlet anda yang sudah terdaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {outlets.map((outlet) => (
              <form key={outlet.id} action={selectOutlet as any}>
                <input type="hidden" name="outlet_id" value={outlet.id} />
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full justify-start h-auto py-4 px-6 hover:border-primary hover:bg-primary/5"
                >
                  <div className="text-left">
                    <div className="font-semibold text-lg">{outlet.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {outlet.address}
                    </div>
                  </div>
                </Button>
              </form>
            ))}
            {outlets.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                Tidak ada outlet terdaftar
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
