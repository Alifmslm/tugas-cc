import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { RiAddLine, RiDeleteBinLine, RiPencilLine, RiRestaurant2Line } from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input, NumberStepper, Select, Switch, Textarea } from "@/components/ui/field";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Panel } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { toast } from "@/components/ui/toast";
import { MenuImage } from "@/components/app/menu-image";
import { EmptyState, PageTitle } from "@/components/app/layout";
import { api, KATEGORI, rupiah } from "@/lib/api";
import type { Kategori, MenuItem } from "@/lib/api";

type Form = Omit<MenuItem, "id"> & { id?: number };
const EMPTY: Form = { nama: "", kategori: "Makanan", harga: 10000, deskripsi: "", image_url: "", tersedia: true };

export function AdminMenuPage() {
  const [menu, setMenu] = useState<MenuItem[] | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);

  const load = useCallback(() => {
    api.get<MenuItem[]>("/menu").then(setMenu).catch((e) => toast("Gagal memuat menu", { status: "error", description: e.message }));
  }, []);
  useEffect(load, [load]);

  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!form) return;
    if (!form.nama.trim()) return toast("Nama menu wajib diisi", { status: "error" });
    setSaving(true);
    try {
      if (form.id) await api.put(`/menu/${form.id}`, form);
      else await api.post("/menu", form);
      toast(form.id ? "Menu diperbarui" : "Menu ditambahkan", { status: "success" });
      setForm(null);
      load();
    } catch (err) {
      toast("Gagal menyimpan", { status: "error", description: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    try {
      await api.del(`/menu/${toDelete.id}`);
      toast(`${toDelete.nama} dihapus`, { status: "success" });
      load();
    } catch (err) {
      toast("Gagal menghapus", { status: "error", description: (err as Error).message });
    }
  };

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <>
      <PageTitle
        title="Kelola Menu"
        description="Tambah, ubah, dan hapus menu restoran."
        actions={<Button variant="red" icon={RiAddLine} onClick={() => setForm({ ...EMPTY })}>Tambah menu</Button>}
      />

      <Panel className="overflow-x-auto">
        <table className="p5-table min-w-[640px]">
          <thead>
            <tr>
              <th scope="col">Menu</th>
              <th scope="col">Kategori</th>
              <th scope="col">Harga</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-end">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {menu?.map((m) => (
              <tr key={m.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <MenuImage src={m.image_url} alt={m.nama} className="size-11 shrink-0 -rotate-3 border-2 border-p5-black" />
                    <span className="font-display text-lg uppercase leading-tight">{m.nama}</span>
                  </div>
                </td>
                <td className="font-mono text-xs uppercase">{m.kategori}</td>
                <td className="font-display text-lg">{rupiah(m.harga)}</td>
                <td><Tag color={m.tersedia ? "lime" : "white"}>{m.tersedia ? "Tersedia" : "Habis"}</Tag></td>
                <td>
                  <div className="flex justify-end gap-3">
                    <Button variant="yellow" size="sm" iconOnly icon={RiPencilLine} aria-label={`Ubah ${m.nama}`} onClick={() => setForm({ ...m })} />
                    <Button variant="red" size="sm" iconOnly icon={RiDeleteBinLine} aria-label={`Hapus ${m.nama}`} onClick={() => setToDelete(m)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {menu?.length === 0 && <div className="p-5"><EmptyState>Belum ada menu</EmptyState></div>}
      </Panel>

      <Dialog
        open={form !== null}
        onClose={() => setForm(null)}
        title={form?.id ? "Ubah menu" : "Tambah menu"}
        description="Isi detail menu restoran"
        icon={RiRestaurant2Line}
        footer={
          <>
            <Button variant="white" size="sm" onClick={() => setForm(null)}>Batal</Button>
            <Button variant="red" size="sm" onClick={() => save()} disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button>
          </>
        }
      >
        {form && (
          <form onSubmit={save} className="flex flex-col gap-5">
            <Input label="Nama menu" value={form.nama} onChange={(v) => set("nama", v)} required autoFocus />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Select label="Kategori" value={form.kategori} onChange={(v: Kategori) => set("kategori", v)} options={KATEGORI} />
              <NumberStepper label="Harga (Rp)" hint={rupiah(form.harga)} wide min={0} max={10_000_000} step={500} value={form.harga} onChange={(v) => set("harga", v)} />
            </div>
            <Textarea label="Deskripsi" value={form.deskripsi ?? ""} onChange={(v) => set("deskripsi", v)} rows={3} />
            <Input label="URL gambar" placeholder="https://…" type="url" value={form.image_url ?? ""} onChange={(v) => set("image_url", v)} />
            <Switch checked={form.tersedia} onChange={(v) => set("tersedia", v)}>Menu tersedia</Switch>
            <button type="submit" hidden />
          </form>
        )}
      </Dialog>

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        title={`Hapus ${toDelete?.nama ?? ""}?`}
        description="Menu akan dihapus permanen dari database."
        confirmLabel="Hapus"
        onConfirm={remove}
      />
    </>
  );
}
