/** Aplikasi panel admin RFF (tanpa framework). Rute memakai hash: #/produk, #/produk/slug, #/whatsapp, … */
import YAML from 'yaml';
import { h, icon, clear, toast, confirmDialog, append } from './dom';
import { api, setUnauthorizedHandler, mediaUrl, type DeployStatus } from './api';
import { renderFields, newCtx, validate, pendingUploads, defaultsFor, type FormCtx } from './form';
import { PAGES, normalizeSections, type CollectionPage, type FilePage, type Page } from './schema';
import { slugify } from './image';

const app = document.getElementById('app')!;
const put = (el: Element, ...c: (Node | string | null | undefined)[]) => append(el, c);
const SITE = document.body.dataset.site || '/';
let user = '';
let dirty = false;
let lastSha = '';

/* ---------------- util data ---------------- */
function parseMd(text: string) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { __body: text };
  return { ...(YAML.parse(m[1]) ?? {}), __body: m[2].replace(/^\n+/, '') };
}
function clean(data: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(data)) {
    if (k === '__body' || v === undefined || v === null) continue;
    out[k] = Array.isArray(v) ? v.filter((x) => x !== '' && x !== null) : v;
  }
  return out;
}
function serialize(format: 'md' | 'json', data: Record<string, any>) {
  if (format === 'json') return JSON.stringify(clean(data), null, 2) + '\n';
  const fm = YAML.stringify(clean(data), { lineWidth: 0 }).trimEnd();
  return `---\n${fm}\n---\n${(data.__body ?? '').trim()}\n`;
}

/* ---------------- status deploy ---------------- */
const pills = new Set<HTMLElement>();
let lastPaint: [DeployStatus | null, boolean] = [null, false];
function makePill() {
  const el = h('a', { href: SITE, target: '_blank', rel: 'noopener', class: 'inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted' });
  pills.add(el);
  paintOne(el, ...lastPaint);
  return el;
}
const statusPill = makePill();
statusPill.dataset.main = '1';
let pollTimer: number | undefined;
function paintStatus(s: DeployStatus | null, saving = false) {
  lastPaint = [s, saving];
  for (const pill of pills) {
    if (pills.size > 1 && !pill.isConnected && pill.dataset.main !== '1') { pills.delete(pill); continue; }
    paintOne(pill, s, saving);
  }
}
function paintOne(statusPill: HTMLElement, s: DeployStatus | null, saving: boolean) {
  clear(statusPill);
  const map = {
    building: ['bg-amber-400 animate-pulse', 'Website sedang diperbarui…'],
    success: ['bg-emerald-500', 'Website sudah terbaru'],
    failure: ['bg-rose-500', 'Pembaruan gagal — hubungi pengembang'],
    unknown: ['bg-ink/30', 'Lihat website'],
  } as const;
  const [dot, text] = saving ? map.building : map[s?.state ?? 'unknown'];
  statusPill.append(h('span', { class: `size-2.5 rounded-full ${dot}` }), text, icon('external', 14));
}
async function refreshStatus(expectNew = false, tries = 0) {
  clearTimeout(pollTimer);
  try {
    const s = await api.status();
    const waiting = expectNew && s.sha === lastSha && tries < 4;
    paintStatus(s, waiting);
    if (!waiting) lastSha = s.sha ?? lastSha;
    if ((s.state === 'building' || waiting) && tries < 60) pollTimer = window.setTimeout(() => refreshStatus(expectNew && waiting, tries + 1), 10000);
  } catch {
    paintStatus(null);
  }
}

/* ---------------- login ---------------- */
function loginView(message = '') {
  clear(app);
  const err = h('p', { class: 'min-h-5 text-sm font-medium text-rose-600', role: 'alert' }, message);
  const u = h('input', { id: 'u', name: 'username', autocomplete: 'username', required: true, class: 'w-full rounded-xl border border-line bg-white px-4 py-3 focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none' });
  const p = h('input', { id: 'p', name: 'password', type: 'password', autocomplete: 'current-password', required: true, class: 'w-full rounded-xl border border-line bg-white px-4 py-3 pr-12 focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none' });
  const show = h('button', { type: 'button', class: 'absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted hover:text-primary', 'aria-label': 'Lihat password', onclick: () => (p.type = p.type === 'password' ? 'text' : 'password') }, icon('eye', 18));
  const btn = h('button', { type: 'submit', class: 'btn btn-primary w-full py-3 text-base' }, 'Masuk');
  const form = h(
    'form',
    {
      class: 'flex flex-col gap-4',
      onsubmit: async (e: Event) => {
        e.preventDefault();
        btn.disabled = true;
        btn.textContent = 'Memeriksa…';
        err.textContent = '';
        try {
          user = (await api.login(u.value, p.value)).user;
          start();
        } catch (ex) {
          err.textContent = (ex as Error).message;
          btn.disabled = false;
          btn.textContent = 'Masuk';
          p.select();
        }
      },
    },
    h('div', { class: 'flex flex-col gap-1.5' }, h('label', { for: 'u', class: 'text-sm font-semibold' }, 'Username'), u),
    h('div', { class: 'flex flex-col gap-1.5' }, h('label', { for: 'p', class: 'text-sm font-semibold' }, 'Password'), h('div', { class: 'relative' }, p, show)),
    err,
    btn,
  );
  app.append(
    h(
      'main',
      { class: 'grid min-h-dvh place-items-center bg-gradient-to-br from-primary-soft via-bg to-accent-soft px-4 py-10' },
      h(
        'div',
        { class: 'w-full max-w-sm' },
        h(
          'div',
          { class: 'mb-6 flex flex-col items-center text-center' },
          h('span', { class: 'grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary font-display text-2xl font-bold text-white shadow-lift' }, document.body.dataset.short || 'RFF'),
          h('h1', { class: 'mt-4 font-sans text-2xl font-bold' }, 'Panel Admin'),
          h('p', { class: 'mt-1 text-sm text-muted' }, document.body.dataset.name || ''),
        ),
        h('div', { class: 'card p-6 sm:p-7' }, form),
        h('p', { class: 'mt-5 text-center text-xs text-muted' }, 'Lupa password? Hubungi pengelola website.'),
      ),
    ),
  );
  u.focus();
}

/* ---------------- kerangka ---------------- */
const main = h('main', { class: 'min-w-0 flex-1 px-4 pt-5 pb-28 sm:px-8 lg:pt-8' });
const nav = h('nav', { class: 'flex flex-col gap-0.5', 'aria-label': 'Menu admin' });
const sidebar = h('aside', { class: 'fixed inset-y-0 left-0 z-40 flex w-72 -translate-x-full flex-col border-r border-line bg-surface transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0' });
const overlay = h('div', { class: 'fixed inset-0 z-30 hidden bg-black/30 lg:hidden', onclick: () => toggleMenu(false) });
function toggleMenu(open: boolean) {
  sidebar.classList.toggle('-translate-x-full', !open);
  overlay.classList.toggle('hidden', !open);
}

function shell() {
  clear(app);
  clear(nav);
  let group = '';
  for (const p of PAGES) {
    if (p.group !== group) {
      group = p.group;
      if (group) nav.append(h('p', { class: 'mt-5 mb-1 px-3 text-[0.7rem] font-semibold tracking-wider text-muted uppercase' }, group));
    }
    nav.append(
      h('a', { href: `#/${p.id}`, 'data-page': p.id, class: 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.95rem] font-medium text-ink/80 transition hover:bg-primary-soft hover:text-primary aria-[current=page]:bg-primary aria-[current=page]:text-white', onclick: () => toggleMenu(false) }, icon(p.icon, 19), p.label),
    );
  }
  sidebar.append(
    h('div', { class: 'flex items-center gap-3 border-b border-line px-5 py-4' },
      h('span', { class: 'grid size-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-secondary font-display font-bold text-white' }, document.body.dataset.short || 'RFF'),
      h('div', { class: 'min-w-0 leading-tight' }, h('p', { class: 'truncate font-bold' }, 'Panel Admin'), h('p', { class: 'truncate text-xs text-muted' }, `Masuk sebagai ${user}`)),
      h('button', { type: 'button', class: 'ml-auto grid size-9 place-items-center rounded-lg text-muted hover:bg-primary-soft lg:hidden', 'aria-label': 'Tutup menu', onclick: () => toggleMenu(false) }, icon('close')),
    ),
    h('div', { class: 'flex-1 overflow-y-auto px-3 py-4' }, nav),
    h('div', { class: 'flex flex-col gap-1 border-t border-line p-3' },
      h('a', { href: SITE, target: '_blank', rel: 'noopener', class: 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/80 hover:bg-primary-soft hover:text-primary' }, icon('globe', 18), 'Lihat website'),
      h('button', { type: 'button', class: 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink/80 hover:bg-rose-50 hover:text-rose-600', onclick: logout }, icon('logout', 18), 'Keluar'),
    ),
  );
  const topbar = h('header', { class: 'sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur sm:px-8' },
    h('button', { type: 'button', class: 'grid size-10 place-items-center rounded-xl border border-line bg-white lg:hidden', 'aria-label': 'Buka menu', onclick: () => toggleMenu(true) }, icon('menu')),
    h('span', { class: 'font-bold lg:hidden' }, 'Admin'),
    h('div', { class: 'ml-auto' }, statusPill),
  );
  app.append(h('div', { class: 'flex min-h-dvh' }, sidebar, overlay, h('div', { class: 'flex min-w-0 flex-1 flex-col' }, topbar, main)));
}

async function logout() {
  if (dirty && !(await confirmDialog('Keluar?', 'Perubahan yang belum disimpan akan hilang.', 'Keluar'))) return;
  dirty = false;
  await api.logout().catch(() => {});
  user = '';
  loginView('Anda sudah keluar.');
}

/* ---------------- tampilan umum ---------------- */
function pageHeader(title: string, desc: string, ...actions: Node[]) {
  return h('div', { class: 'mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between' },
    h('div', null, h('h1', { class: 'font-sans text-2xl font-bold sm:text-3xl' }, title), desc ? h('p', { class: 'mt-1 text-sm text-muted sm:text-base' }, desc) : null),
    actions.length ? h('div', { class: 'flex flex-wrap gap-2' }, ...actions) : null,
  );
}
const loading = () => h('div', { class: 'flex items-center gap-3 py-16 text-muted' }, h('span', { class: 'size-5 animate-spin rounded-full border-2 border-primary border-t-transparent' }), 'Memuat…');
const errorBox = (msg: string) => h('div', { class: 'rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-800' }, h('p', { class: 'font-semibold' }, 'Gagal memuat data'), h('p', { class: 'mt-1 text-sm' }, msg));

/** Bilah simpan menempel di bawah layar. */
function saveBar(onSave: () => Promise<void>, extra?: Node) {
  const info = h('span', { class: 'text-sm text-muted' }, 'Belum ada perubahan');
  const btn = h('button', { type: 'button', class: 'btn btn-primary px-6', disabled: true }, icon('save', 18), 'Simpan');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.lastChild!.textContent = 'Menyimpan…';
    try {
      await onSave();
    } finally {
      btn.lastChild!.textContent = 'Simpan';
      btn.disabled = !dirty;
    }
  });
  const bar = h('div', { class: 'fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.15)] backdrop-blur lg:left-72' },
    h('div', { class: 'mx-auto flex max-w-4xl items-center justify-between gap-3' }, h('div', { class: 'flex items-center gap-3' }, extra ?? null, info), btn));
  return {
    bar,
    mark(isDirty: boolean) {
      dirty = isDirty;
      btn.disabled = !isDirty;
      info.textContent = isDirty ? 'Ada perubahan yang belum disimpan' : 'Belum ada perubahan';
      info.className = `text-sm ${isDirty ? 'font-medium text-amber-700' : 'text-muted'}`;
    },
  };
}

async function commitWithFeedback(message: string, files: { path: string; content: string; encoding?: 'utf-8' | 'base64' }[], deletes: string[] = []) {
  await api.commit(message, files, deletes);
  toast('Tersimpan! Website akan diperbarui dalam ± 1–3 menit.');
  paintStatus(null, true);
  window.setTimeout(() => refreshStatus(true), 5000);
}

function showErrors(errors: string[]) {
  toast(errors.length === 1 ? errors[0] : `${errors.length} isian perlu diperbaiki: ${errors[0]}`, 'error', 6000);
  document.querySelector('.\\!border-rose-500')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ---------------- Ringkasan ---------------- */
async function dashboardView(content: HTMLElement) {
  const products = await api.collection('src/content/produk').catch(() => ({ items: [] }));
  const data = products.items.map((e) => parseMd(e.content) as any);
  const habis = data.filter((d) => d.status === 'Habis').length;
  const card = (href: string, ic: string, title: string, text: string) =>
    h('a', { href, class: 'card group flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift' },
      h('span', { class: 'grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white' }, icon(ic, 22)),
      h('span', null, h('span', { class: 'block font-semibold text-ink' }, title), h('span', { class: 'mt-0.5 block text-sm text-muted' }, text)));
  put(content, 
    pageHeader(`Halo, ${user}!`, 'Apa yang ingin Anda ubah hari ini?'),
    h('div', { class: 'mb-8 grid gap-3 sm:grid-cols-3' },
      h('div', { class: 'card p-5' }, h('p', { class: 'text-sm text-muted' }, 'Jumlah produk'), h('p', { class: 'mt-1 text-3xl font-bold' }, String(data.length))),
      h('div', { class: 'card p-5' }, h('p', { class: 'text-sm text-muted' }, 'Stok habis'), h('p', { class: `mt-1 text-3xl font-bold ${habis ? 'text-rose-600' : ''}` }, String(habis))),
      h('div', { class: 'card p-5' }, h('p', { class: 'text-sm text-muted' }, 'Status website'), h('div', { class: 'mt-2' }, makePill())),
    ),
    h('h2', { class: 'mb-3 font-sans text-lg font-bold' }, 'Jalan pintas'),
    h('div', { class: 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3' },
      card('#/produk', 'box', 'Ubah harga & stok', 'Ganti harga atau tandai produk habis.'),
      card('#/produk/baru', 'plus', 'Tambah produk', 'Masukkan produk baru beserta fotonya.'),
      card('#/whatsapp', 'whatsapp', 'Nomor & pesan WhatsApp', 'Ganti nomor atau isi pesan otomatis.'),
      card('#/teks-beranda', 'layout', 'Teks beranda', 'Judul, cerita usaha, cara pesan, dll.'),
      card('#/galeri', 'image', 'Galeri foto', 'Tambah foto suasana peternakan.'),
      card('#/tampilan', 'palette', 'Warna & font', 'Ubah warna tema website.'),
    ),
    h('div', { class: 'mt-8 rounded-2xl border border-line bg-white p-5 text-sm leading-relaxed text-muted' },
      h('p', { class: 'font-semibold text-ink' }, 'Cara kerja'),
      h('p', { class: 'mt-1' }, 'Setiap kali Anda menekan Simpan, website otomatis diperbarui dalam ± 1–3 menit. Lihat status di pojok kanan atas, lalu refresh website untuk melihat hasilnya.'),
    ),
  );
}

/* ---------------- Halaman file (pengaturan) ---------------- */
async function fileView(content: HTMLElement, page: FilePage) {
  const original = (await api.file(page.path)).content;
  const data = JSON.parse(original);
  if (page.id === 'susunan') normalizeSections(data);
  const baseline = JSON.stringify(data);
  let ctx: FormCtx;
  const sb = saveBar(async () => {
    const errors = validate(ctx);
    if (errors.length) return showErrors(errors);
    // Ambil versi terbaru file (halaman lain mungkin mengubah bagian lain dari file yang sama).
    const fresh = JSON.parse((await api.file(page.path)).content);
    const names = page.fields.map((f) => f.name).filter(Boolean) as string[];
    const merged = names.length ? { ...fresh, ...Object.fromEntries(names.map((n) => [n, data[n]])) } : data;
    try {
      await commitWithFeedback(`Ubah ${page.label}`, [{ path: page.path, content: JSON.stringify(merged, null, 2) + '\n' }, ...pendingUploads(ctx, data)]);
      sb.mark(false);
    } catch (e) {
      toast((e as Error).message, 'error', 7000);
    }
  });
  ctx = newCtx(() => sb.mark(JSON.stringify(data) !== baseline || ctx.uploads.size > 0));
  put(content, pageHeader(page.label, page.description), h('div', { class: 'mx-auto max-w-4xl' }, renderFields(page.fields, data, ctx)), sb.bar);
}

/* ---------------- Koleksi: daftar ---------------- */
async function collectionList(content: HTMLElement, page: CollectionPage) {
  const { items } = await api.collection(page.dir);
  const rows = items
    .map((e) => ({ entry: e, data: (page.format === 'md' ? parseMd(e.content) : JSON.parse(e.content)) as Record<string, any> }))
    .sort((a, b) => (a.data.urutan ?? 99) - (b.data.urutan ?? 99) || String(a.data[page.titleField]).localeCompare(String(b.data[page.titleField])));
  const changed = new Set<number>();
  const sb = page.quickEdit
    ? saveBar(async () => {
        const files = [...changed].map((i) => ({ path: rows[i].entry.path, content: serialize(page.format, rows[i].data) }));
        try {
          await commitWithFeedback(`Ubah harga/stok ${files.length} produk`, files);
          changed.clear();
          sb!.mark(false);
        } catch (e) {
          toast((e as Error).message, 'error', 7000);
        }
      })
    : null;

  const search = h('input', { type: 'search', placeholder: `Cari ${page.singular.toLowerCase()}…`, class: 'w-full rounded-xl border border-line bg-white py-2.5 pr-3 pl-10 text-sm focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none sm:w-64' });
  const list = h('div', { class: 'flex flex-col gap-3' });
  const toneCls = { green: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20', amber: 'bg-amber-50 text-amber-800 ring-amber-600/25', red: 'bg-rose-50 text-rose-800 ring-rose-600/20', gray: 'bg-ink/5 text-muted ring-ink/10' };

  const paint = () => {
    clear(list);
    const q = search.value.trim().toLowerCase();
    const shown = rows.filter((r) => !q || JSON.stringify(r.data).toLowerCase().includes(q));
    if (!shown.length) list.append(h('p', { class: 'rounded-2xl border border-dashed border-line p-10 text-center text-muted' }, q ? 'Tidak ada yang cocok.' : `Belum ada ${page.singular.toLowerCase()}.`));
    for (const r of shown) {
      const i = rows.indexOf(r);
      const d = r.data;
      const id = r.entry.name.replace(/\.(md|json)$/, '');
      const badge = page.badge?.(d);
      const thumb = page.thumbField
        ? d[page.thumbField]
          ? h('img', { src: mediaUrl(d[page.thumbField]), alt: '', loading: 'lazy', class: 'size-16 shrink-0 rounded-xl object-cover sm:size-20' })
          : h('span', { class: 'grid size-16 shrink-0 place-items-center rounded-xl bg-bg text-muted sm:size-20' }, icon('image', 22))
        : null;
      const quick = page.quickEdit
        ? h('div', { class: 'grid grid-cols-2 gap-2 sm:w-72' },
            page.quickEdit.map((f) => {
              const label = h('span', { class: 'text-[0.7rem] font-semibold text-muted uppercase' }, f.label);
              const onChange = (v: unknown) => {
                d[f.name!] = v;
                changed.add(i);
                sb!.mark(true);
              };
              const control =
                f.type === 'number'
                  ? h('input', { type: 'number', inputmode: 'numeric', min: 0, step: f.step, value: d[f.name!] ?? '', placeholder: 'Tanya', class: 'w-full rounded-lg border border-line bg-white px-2.5 py-2 text-sm focus:border-primary focus:outline-none', oninput: (e: Event) => { const v = (e.target as HTMLInputElement).value; onChange(v === '' ? null : Number(v)); } })
                  : h('select', { class: 'w-full rounded-lg border border-line bg-white px-2 py-2 text-sm focus:border-primary focus:outline-none', onchange: (e: Event) => onChange((e.target as HTMLSelectElement).value) }, (f.options ?? []).map((o) => h('option', { value: o.value, selected: d[f.name!] === o.value }, o.label)));
              return h('label', { class: 'flex flex-col gap-1' }, label, control);
            }))
        : null;
      list.append(
        h('div', { class: 'card flex flex-col gap-4 p-4 sm:flex-row sm:items-center' },
          h('a', { href: `#/${page.id}/${encodeURIComponent(id)}`, class: 'flex min-w-0 flex-1 items-center gap-4' },
            thumb,
            h('div', { class: 'min-w-0' },
              h('div', { class: 'flex flex-wrap items-center gap-2' },
                h('span', { class: 'font-semibold text-ink hover:text-primary' }, String(d[page.titleField] ?? id)),
                badge ? h('span', { class: `rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${toneCls[badge.tone]}` }, badge.text) : null),
              page.subtitle ? h('p', { class: 'mt-0.5 line-clamp-2 text-sm text-muted' }, page.subtitle(d)) : null)),
          quick,
          h('a', { href: `#/${page.id}/${encodeURIComponent(id)}`, class: 'btn btn-outline shrink-0 px-4 py-2 text-sm' }, 'Edit'),
        ),
      );
    }
  };
  search.addEventListener('input', paint);
  put(content, 
    pageHeader(page.label, page.description,
      h('div', { class: 'relative' }, h('span', { class: 'pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted' }, icon('search', 18)), search),
      h('a', { href: `#/${page.id}/baru`, class: 'btn btn-primary px-4 py-2.5' }, icon('plus', 18), `Tambah ${page.singular.toLowerCase()}`)),
    page.quickEdit ? h('p', { class: 'mb-4 rounded-xl bg-primary-soft px-4 py-3 text-sm text-primary' }, 'Tips: ubah harga & stok langsung di daftar ini, lalu tekan Simpan sekali untuk semuanya.') : null,
    list,
    sb?.bar ?? null,
  );
  paint();
}

/* ---------------- Koleksi: edit satu entri ---------------- */
async function collectionEdit(content: HTMLElement, page: CollectionPage, id: string) {
  const isNew = id === 'baru';
  let path = `${page.dir}/${id}.${page.format}`;
  let data: Record<string, any>;
  if (isNew) {
    data = defaultsFor(page.fields.flatMap((f) => (f.type === 'group' && !f.name ? f.fields ?? [] : [f])));
    if (page.format === 'md') data.__body = '';
  } else {
    const text = (await api.file(path)).content;
    data = page.format === 'md' ? parseMd(text) : JSON.parse(text);
  }
  const baseline = JSON.stringify(data);
  const existing = isNew ? new Set((await api.collection(page.dir)).items.map((e) => e.name.replace(/\.(md|json)$/, ''))) : new Set<string>();
  let slugTouched = !isNew;

  let ctx: FormCtx;
  const sb = saveBar(async () => {
    const errors = validate(ctx);
    if (errors.length) return showErrors(errors);
    let fileId = id;
    const deletes: string[] = [];
    if (page.slugField) {
      fileId = data[page.slugField];
      if (!isNew && fileId !== id) {
        if (!(await confirmDialog('Alamat halaman berubah', `Alamat produk akan berubah dari /produk/${id}/ menjadi /produk/${fileId}/. Link lama (mis. yang sudah dibagikan) tidak akan berfungsi lagi.`, 'Tetap ubah'))) return;
        deletes.push(path);
      }
      if (isNew && existing.has(fileId)) return showErrors([`Alamat "${fileId}" sudah dipakai produk lain. Ubah di bagian Lanjutan → slug.`]);
    } else if (isNew) {
      const base = slugify(String(data[page.titleField] ?? '')) || page.id;
      fileId = base;
      for (let n = 2; existing.has(fileId); n++) fileId = `${base}-${n}`;
    }
    const newPath = `${page.dir}/${fileId}.${page.format}`;
    try {
      await commitWithFeedback(`${isNew ? 'Tambah' : 'Ubah'} ${page.singular.toLowerCase()} "${data[page.titleField]}"`, [{ path: newPath, content: serialize(page.format, data) }, ...pendingUploads(ctx, data)], deletes);
      sb.mark(false);
      if (isNew || newPath !== path) {
        path = newPath;
        location.hash = `#/${page.id}/${encodeURIComponent(fileId)}`;
      }
    } catch (e) {
      toast((e as Error).message, 'error', 7000);
    }
  });
  ctx = newCtx(() => {
    if (page.slugField && !slugTouched) data[page.slugField] = slugify(String(data[page.titleField] ?? ''));
    sb.mark(JSON.stringify(data) !== baseline || ctx.uploads.size > 0);
  });
  const form = renderFields(page.fields, data, ctx);
  if (page.slugField && isNew) {
    const slugInput = form.querySelectorAll('details input')[0] as HTMLInputElement | undefined;
    slugInput?.addEventListener('input', () => (slugTouched = true));
    form.querySelector('input')?.addEventListener('input', () => slugInput && (slugInput.value = data[page.slugField!] ?? ''));
  }

  const del = isNew
    ? null
    : h('button', {
        type: 'button',
        class: 'btn border border-rose-200 bg-white px-4 py-2.5 text-rose-600 hover:bg-rose-50',
        onclick: async () => {
          if (!(await confirmDialog(`Hapus ${page.singular.toLowerCase()}?`, `"${data[page.titleField]}" akan dihapus dari website. Tindakan ini tidak bisa dibatalkan dari admin.`, 'Hapus', true))) return;
          try {
            await commitWithFeedback(`Hapus ${page.singular.toLowerCase()} "${data[page.titleField]}"`, [], [path]);
            dirty = false;
            location.hash = `#/${page.id}`;
          } catch (e) {
            toast((e as Error).message, 'error', 7000);
          }
        },
      }, icon('trash', 18), 'Hapus');
  const view =
    page.id === 'produk' && !isNew
      ? h('a', { href: `${SITE.replace(/\/$/, '')}/produk/${id}/`, target: '_blank', rel: 'noopener', class: 'btn btn-outline px-4 py-2.5' }, icon('external', 18), 'Lihat di website')
      : null;
  put(content, 
    h('a', { href: `#/${page.id}`, class: 'mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-primary' }, icon('back', 16), page.label),
    pageHeader(isNew ? `Tambah ${page.singular.toLowerCase()}` : String(data[page.titleField] ?? id), isNew ? 'Isi data lalu tekan Simpan.' : '', ...([view, del].filter(Boolean) as Node[])),
    h('div', { class: 'mx-auto max-w-4xl' }, form),
    sb.bar,
  );
}

/* ---------------- router ---------------- */
let routeToken = 0;
async function route() {
  const [, pageId = 'ringkasan', sub] = location.hash.replace(/^#/, '').split('/');
  const page: Page = PAGES.find((p) => p.id === pageId) ?? PAGES[0];
  nav.querySelectorAll('a').forEach((a) => a.setAttribute('aria-current', a.dataset.page === page.id ? 'page' : 'false'));
  document.title = `${page.label} – Admin ${document.body.dataset.short || ''}`;
  const token = ++routeToken;
  clear(main).append(loading());
  const root = h('div');
  try {
    if (page.kind === 'dashboard') await dashboardView(root);
    else if (page.kind === 'file') await fileView(root, page);
    else if (sub) await collectionEdit(root, page, decodeURIComponent(sub));
    else await collectionList(root, page);
    if (token !== routeToken) return;
    clear(main).append(root);
    window.scrollTo({ top: 0 });
  } catch (e) {
    if (token !== routeToken) return;
    clear(main).append(errorBox((e as Error).message));
  }
}

let lastHash = location.hash;
window.addEventListener('hashchange', async () => {
  if (dirty) {
    const ok = await confirmDialog('Tinggalkan halaman?', 'Ada perubahan yang belum disimpan. Jika pindah halaman, perubahan akan hilang.', 'Tinggalkan');
    if (!ok) {
      history.replaceState(null, '', lastHash);
      return;
    }
    dirty = false;
  }
  lastHash = location.hash;
  route();
});
window.addEventListener('beforeunload', (e) => {
  if (dirty) e.preventDefault();
});

function start() {
  shell();
  route();
  refreshStatus();
}

setUnauthorizedHandler(() => {
  dirty = false;
  loginView('Sesi Anda berakhir. Silakan masuk lagi.');
});

api
  .me()
  .then((r) => {
    user = r.user;
    start();
  })
  .catch((e) => loginView(e.status === 401 ? '' : e.message));
