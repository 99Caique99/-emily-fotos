"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { GalleryForm } from "@/components/admin/GalleryForm";
import type { Client, Gallery } from "@/lib/types/database.types";

export function GaleriaConfigButton({ galeria, clientes, clientesVinculadosIds }: { galeria: Gallery; clientes: Client[]; clientesVinculadosIds: string[] }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <Button variante="outline" onClick={() => setAberto(true)}>
        Configurações da galeria
      </Button>
      <Modal aberto={aberto} onFechar={() => setAberto(false)} titulo="Editar galeria">
        <GalleryForm
          clientes={clientes}
          galeriaExistente={galeria}
          clientesVinculadosIds={clientesVinculadosIds}
          onSalvo={() => {
            setAberto(false);
            router.refresh();
          }}
          onCancelar={() => setAberto(false)}
        />
      </Modal>
    </>
  );
}
