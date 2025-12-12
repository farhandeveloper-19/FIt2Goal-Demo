import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"

interface ExpiringMembersProps {
  data: any[]
}

export function ExpiringMembers({ data }: ExpiringMembersProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Hampir habis</CardTitle>
        <CardDescription>
          member dengan sisa masa langganan kurang dari 3 hari
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {data.length === 0 ? (
            <p className="text-sm text-muted-foreground">Tidak ada member yang hampir habis.</p>
          ) : (
            <div className="space-y-4">
              {data.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {sub.member_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {sub.plan_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive" className="text-xs">
                      {format(new Date(sub.end_date), 'MMM d')}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
