"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ClienteFormDialog } from "@/components/clientes/cliente-form-dialog";
import { EliminarClienteDialog } from "@/components/clientes/eliminar-cliente-dialog";
import type { Cliente } from "@/lib/types";

export function ClienteAcciones({ cliente }: { cliente: Cliente }) {
  const [formOpen, setFormOpen] = useState(false);
  const [eliminarOpen, setEliminarOpen] = useState(false);

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={() => setFormOpen(true)}>
        <Pencil className="mr-2 h-4 w-4" />
        Editar
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="text-destructive hover:text-destructive"
        onClick={() => setEliminarOpen(true)}
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Eliminar
      </Button>

      <ClienteFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        cliente={cliente}
      />
      <EliminarClienteDialog
        cliente={cliente}
        open={eliminarOpen}
        onOpenChange={setEliminarOpen}
        redirectTo="/clientes"
      />
    </div>
  );
}
