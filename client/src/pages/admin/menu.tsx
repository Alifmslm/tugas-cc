import { useCallback, useEffect, useState } from "react";
import { RiAddLine, RiDeleteBinLine, RiPencilLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { NumberField } from "@/components/base/number-field/number-field";
import { Select, SelectItem } from "@/components/base/select/select";
import { Switch } from "@/components/base/switch/switch";
import { Textarea } from "@/components/base/textarea/textarea";
import { Chip } from "@/components/base/badges/chip";
import { AlertDialog, Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@/components/base/table/table";
import { toast } from "@/components/base/toast/toast";
import { MenuImage } from "@/components/app/menu-image";
import { PageTitle } from "@/components/app/layout";
import { api, KATEGORI, rupiah } from "@/lib/api";
import type { Kategori, MenuItem } from "@/lib/api";

type Form = Omit<MenuItem, "id"> & { id?: number };
const EMPTY: Form = { nama: "", kategori: "Makanan", harga: 0, deskripsi: "", image_url: "", tersedia: true };

export function AdminMenuPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<MenuItem | null>(null);

  const load = useCallback(() => {
    api.get<MenuItem[]>("/menu").then(setMenu).catch((e) => toast("Gagal memuat menu", { status: "error", description: e.message }));
  }, []);
  useEffect(load, [load]);

  const save = async () => {
    if (!form) return;
    if (!form.nama.trim()) return toast("Nama menu wajib diisi", { status: "error" });
    setSaving(true);
    try {
      if (form.id) await api.put(`/menu/${form.id}`, form);
      else await api.post("/menu", form);
      toast(form.id ? "Menu diperbarui" : "Menu ditambahkan", { status: "success" });
      setForm(null);
      load();
    } catch (e) {
      toast("Gagal menyimpan", { status: "error", description: (e as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    await api.del(`/menu/${toDelete.id}`);
    toast(`${toDelete.nama} dihapus`, { status: "success" });
    load();
  };

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <>
      <PageTitle
        title="Kelola Menu"
        description="Tambah, ubah, dan hapus menu restoran."
        actions={<Button leadingIcon={RiAddLine} onClick={() => setForm({ ...EMPTY })}>Tambah Menu</Button>}
      />

      <div className="rounded-3xl border border-border-button-default bg-background-primary-default p-2 shadow-xs">
        <Table aria-label="Daftar menu">
          <TableHeader>
            <TableColumn isRowHeader>Menu</TableColumn>
            <TableColumn>Kategori</TableColumn>
            <TableColumn>Harga</TableColumn>
            <TableColumn>Status</TableColumn>
            <TableColumn>Aksi</TableColumn>
          </TableHeader>
          <TableBody items={menu} renderEmptyState={() => <p className="py-10 text-center text-text-tertiary">Belum ada menu.</p>}>
            {(m) => (
              <TableRow id={m.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <MenuImage src={m.image_url} alt={m.nama} className="size-10 shrink-0 rounded-lg" />
                    <span className="text-body-medium text-text-primary">{m.nama}</span>
                  </div>
                </TableCell>
                <TableCell>{m.kategori}</TableCell>
                <TableCell><span className="tabular-nums">{rupiah(m.harga)}</span></TableCell>
                <TableCell>
                  <Chip variant="caption" color={m.tersedia ? "lime" : "neutral"}>{m.tersedia ? "Tersedia" : "Habis"}</Chip>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="small" iconOnly leadingIcon={RiPencilLine} aria-label={`Ubah ${m.nama}`} onClick={() => setForm({ ...m })} />
                    <Button variant="ghost" size="small" iconOnly leadingIcon={RiDeleteBinLine} aria-label={`Hapus ${m.nama}`} onClick={() => setToDelete(m)} />
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Modal isOpen={form !== null} onOpenChange={(open) => !open && setForm(null)} size="md">
        <ModalHeader title={form?.id ? "Ubah Menu" : "Tambah Menu"} description="Isi detail menu restoran." />
        <ModalBody>
          {form && (
            <div className="flex flex-col gap-4">
              <Input label="Nama menu" value={form.nama} onChange={(v) => set("nama", v)} isRequired />
              <div className="grid grid-cols-2 gap-3">
                <Select label="Kategori" selectedKey={form.kategori} onSelectionChange={(k) => k && set("kategori", k as Kategori)}>
                  {KATEGORI.map((k) => <SelectItem key={k} id={k}>{k}</SelectItem>)}
                </Select>
                <NumberField
                  label="Harga"
                  minValue={0}
                  step={500}
                  value={form.harga}
                  onChange={(v) => set("harga", Number.isNaN(v) ? 0 : v)}
                  formatOptions={{ style: "currency", currency: "IDR", maximumFractionDigits: 0 }}
                />
              </div>
              <Textarea label="Deskripsi" value={form.deskripsi ?? ""} onChange={(v) => set("deskripsi", v)} rows={3} />
              <Input label="URL gambar" placeholder="https://…" type="url" value={form.image_url ?? ""} onChange={(v) => set("image_url", v)} />
              <Switch isSelected={form.tersedia} onChange={(v) => set("tersedia", v)}>Menu tersedia</Switch>
            </div>
          )}
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setForm(null)}>Batal</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button>
        </ModalFooter>
      </Modal>

      <AlertDialog
        isOpen={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Hapus ${toDelete?.nama}?`}
        description="Menu akan dihapus permanen dari database."
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onConfirm={remove}
      />
    </>
  );
}
