import { notFound } from "next/navigation";
import { buscarGaleria, listarClientesVinculadosIds } from "@/lib/services/gallery.service";
import { listarFotosDaGaleria } from "@/lib/services/photo.service";
import { listarClientes } from "@/lib/services/client.service";
import { UploadDropzone } from "@/components/admin/UploadDropzone";
import { PhotoGridAdmin } from "@/components/admin/PhotoGridAdmin";
import { GaleriaConfigButton } from "@/components/admin/GaleriaConfigButton";
import { formatarData } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function GaleriaDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let galeria;
  try {
    galeria = await buscarGaleria(id);
  } catch {
    notFound();
  }

  const [fotos, clientes, clientesVinculadosIds] = await Promise.all([
    listarFotosDaGaleria(id),
    listarClientes(),
    listarClientesVinculadosIds(id),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink-900">{galeria!.titulo}</h1>
          <p className="mt-1 text-sm text-ink-500">
            {formatarData(galeria!.data_evento)} · {fotos.length} foto{fotos.length === 1 ? "" : "s"}
          </p>
        </div>
        <GaleriaConfigButton galeria={galeria!} clientes={clientes} clientesVinculadosIds={clientesVinculadosIds} />
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-ink-800">Upload de fotos</h2>
        <UploadDropzone galleryId={id} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-ink-800">Fotos da galeria</h2>
        <PhotoGridAdmin fotos={fotos} />
      </section>
    </div>
  );
}
