import Link from "next/link";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Props = {
  titulo: string;
  valor: string | number;
  icon: React.ComponentType<{ className?: string }>;
  detalle?: string;
  href?: string;
  className?: string;
};

export function StatCard({
  titulo,
  valor,
  icon: Icon,
  detalle,
  href,
  className,
}: Props) {
  const contenido = (
    <Card className={cn(href && "transition-colors hover:bg-muted/50", className)}>
      <CardContent className="flex items-center justify-between p-6">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{titulo}</p>
          <p className="text-3xl font-bold">{valor}</p>
          {detalle && (
            <p className="text-xs text-muted-foreground">{detalle}</p>
          )}
        </div>
        <Icon className="h-8 w-8 text-muted-foreground/60" />
      </CardContent>
    </Card>
  );

  return href ? <Link href={href}>{contenido}</Link> : contenido;
}
