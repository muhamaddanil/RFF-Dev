/**
 * Pembuat form otomatis dari definisi field.
 * Nilai langsung ditulis ke objek data; ctx.changed() dipanggil setiap ada perubahan.
 */
import { h, icon, clear, toast } from './dom';
import { compressImage } from './image';
import { api, mediaUrl } from './api';

export type Option = { value: string; label: string };
export interface Field {
  type:
    | 'text'
    | 'textarea'
    | 'markdown'
    | 'number'
    | 'boolean'
    | 'select'
    | 'multiselect'
    | 'color'
    | 'image'
    | 'list'
    | 'objects'
    | 'group'
    | 'time'
    | 'note';
  name?: string;
  label: string;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  options?: readonly Option[];
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  pattern?: RegExp;
  patternMsg?: string;
  fields?: Field[];
  of?: Field;
  summary?: (item: any, index: number) => string;
  fixed?: boolean;
  maxItems?: number;
  cssVar?: string;
  collapsed?: boolean;
  half?: boolean;
  default?: unknown;
}

export interface FormCtx {
  changed: () => void;
  uploads: Map<string, string>; // path → base64
  previews: Map<string, string>; // path → dataURL
  validators: (() => string | null)[];
}

export const newCtx = (changed: () => void): FormCtx => ({ changed, uploads: new Map(), previews: new Map(), validators: [] });

const inputCls =
  'w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[0.95rem] text-ink shadow-sm transition placeholder:text-muted/60 focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none';

let uid = 0;
const nextId = () => `f${++uid}`;

export function defaultsFor(fields: Field[]): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const f of fields) {
    if (!f.name) continue;
    if (f.default !== undefined) o[f.name] = structuredClone(f.default);
    else if (f.type === 'boolean') o[f.name] = false;
    else if (f.type === 'list' || f.type === 'objects' || f.type === 'multiselect') o[f.name] = [];
    else if (f.type === 'group') o[f.name] = defaultsFor(f.fields ?? []);
    else if (f.type === 'number') o[f.name] = null;
    else if (f.type === 'select') o[f.name] = f.options?.[0]?.value ?? '';
    else o[f.name] = '';
  }
  return o;
}

function wrap(f: Field, id: string, control: Node, extraClass = '') {
  return h(
    'div',
    { class: `flex flex-col gap-1.5 ${f.half ? '' : 'sm:col-span-2'} ${extraClass}` },
    h('label', { for: id, class: 'text-sm font-semibold text-ink' }, f.label, f.required ? h('span', { class: 'text-rose-600' }, ' *') : null),
    control,
    f.hint ? h('p', { class: 'text-xs leading-relaxed text-muted' }, f.hint) : null,
  );
}

function addValidator(ctx: FormCtx, f: Field, get: () => unknown, el: HTMLElement) {
  ctx.validators.push(() => {
    const v = get();
    let msg: string | null = null;
    const empty = v === '' || v === null || v === undefined || (Array.isArray(v) && v.length === 0);
    if (f.required && empty) msg = `"${f.label}" wajib diisi`;
    else if (!empty && f.pattern && typeof v === 'string' && !f.pattern.test(v)) msg = `"${f.label}": ${f.patternMsg ?? 'format tidak sesuai'}`;
    el.classList.toggle('!border-rose-500', !!msg);
    return msg;
  });
}

export function renderFields(fields: Field[], obj: Record<string, any>, ctx: FormCtx): HTMLElement {
  const grid = h('div', { class: 'grid gap-5 sm:grid-cols-2' });
  for (const f of fields) grid.append(renderField(f, obj, ctx));
  return grid;
}

function renderField(f: Field, obj: Record<string, any>, ctx: FormCtx): HTMLElement {
  const id = nextId();
  const name = f.name!;
  const set = (v: unknown) => {
    obj[name] = v;
    ctx.changed();
  };

  switch (f.type) {
    case 'note':
      return h('div', { class: 'rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 sm:col-span-2' }, f.label);

    case 'text':
    case 'time': {
      const el = h('input', {
        id,
        type: f.type === 'time' ? 'time' : 'text',
        class: inputCls,
        value: obj[name] ?? '',
        placeholder: f.placeholder,
        oninput: (e: Event) => set((e.target as HTMLInputElement).value),
      });
      addValidator(ctx, f, () => obj[name], el);
      return wrap(f, id, el);
    }

    case 'textarea':
    case 'markdown': {
      const el = h('textarea', {
        id,
        class: `${inputCls} min-h-24 leading-relaxed ${f.type === 'markdown' ? 'font-mono text-sm' : ''}`,
        rows: f.rows ?? (f.type === 'markdown' ? 12 : 3),
        placeholder: f.placeholder,
        oninput: (e: Event) => set((e.target as HTMLTextAreaElement).value),
      });
      el.value = obj[name] ?? '';
      addValidator(ctx, f, () => obj[name], el);
      if (f.type !== 'markdown') return wrap(f, id, el);
      const insert = (before: string, after = '', linePrefix = false) => {
        const { selectionStart: s, selectionEnd: e, value } = el;
        if (linePrefix) {
          const lineStart = value.lastIndexOf('\n', s - 1) + 1;
          el.value = value.slice(0, lineStart) + before + value.slice(lineStart);
        } else {
          el.value = value.slice(0, s) + before + value.slice(s, e) + after + value.slice(e);
        }
        el.focus();
        set(el.value);
      };
      const tb = (label: string, title: string, fn: () => void) =>
        h('button', { type: 'button', title, class: 'rounded-lg px-2.5 py-1 text-sm font-semibold text-ink/80 hover:bg-primary-soft hover:text-primary', onclick: fn }, label);
      const toolbar = h(
        'div',
        { class: 'flex flex-wrap gap-1 rounded-t-xl border border-b-0 border-line bg-bg px-2 py-1.5' },
        tb('B', 'Tebal', () => insert('**', '**')),
        tb('I', 'Miring', () => insert('_', '_')),
        tb('• Daftar', 'Daftar berpoin', () => insert('- ', '', true)),
        tb('Judul', 'Sub-judul', () => insert('## ', '', true)),
      );
      el.classList.add('rounded-t-none');
      return wrap(f, id, h('div', null, toolbar, el));
    }

    case 'number': {
      const el = h('input', {
        id,
        type: 'number',
        inputmode: 'numeric',
        class: inputCls,
        value: obj[name] ?? '',
        min: f.min,
        max: f.max,
        step: f.step ?? 1,
        placeholder: f.placeholder,
        oninput: (e: Event) => {
          const v = (e.target as HTMLInputElement).value;
          set(v === '' ? null : Number(v));
        },
      });
      addValidator(ctx, f, () => obj[name], el);
      return wrap(f, id, el);
    }

    case 'boolean': {
      const input = h('input', { id, type: 'checkbox', class: 'peer sr-only', checked: !!obj[name], onchange: (e: Event) => set((e.target as HTMLInputElement).checked) });
      return h(
        'div',
        { class: `${f.half ? '' : 'sm:col-span-2'}` },
        h(
          'label',
          { for: id, class: 'flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 hover:border-primary/40' },
          input,
          h('span', { class: 'relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-ink/15 transition peer-checked:bg-primary after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25' }),
          h('span', null, h('span', { class: 'block text-sm font-semibold text-ink' }, f.label), f.hint ? h('span', { class: 'mt-0.5 block text-xs text-muted' }, f.hint) : null),
        ),
      );
    }

    case 'select': {
      const el = h(
        'select',
        { id, class: inputCls, onchange: (e: Event) => set((e.target as HTMLSelectElement).value) },
        (f.options ?? []).map((o) => h('option', { value: o.value, selected: obj[name] === o.value }, o.label)),
      );
      if (obj[name] === undefined || obj[name] === '') obj[name] = f.options?.[0]?.value ?? '';
      return wrap(f, id, el);
    }

    case 'multiselect': {
      const current = new Set<string>(Array.isArray(obj[name]) ? obj[name] : []);
      const box = h(
        'div',
        { class: 'flex flex-wrap gap-2', role: 'group', id },
        (f.options ?? []).map((o) => {
          const btn = h(
            'button',
            {
              type: 'button',
              'aria-pressed': String(current.has(o.value)),
              class: 'rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink/80 transition aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white',
              onclick: () => {
                if (current.has(o.value)) current.delete(o.value);
                else current.add(o.value);
                btn.setAttribute('aria-pressed', String(current.has(o.value)));
                set((f.options ?? []).map((x) => x.value).filter((v) => current.has(v)));
              },
            },
            o.label,
          );
          return btn;
        }),
      );
      return wrap(f, id, box);
    }

    case 'color': {
      const val = /^#[0-9a-f]{6}$/i.test(obj[name] ?? '') ? obj[name] : '#000000';
      const text = h('input', { type: 'text', class: `${inputCls} font-mono uppercase`, value: obj[name] ?? '', maxlength: 7 });
      const picker = h('input', { id, type: 'color', value: val, class: 'h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-line bg-white p-1' });
      const apply = (v: string) => {
        set(v.toUpperCase());
        if (f.cssVar) document.documentElement.style.setProperty(f.cssVar, v);
      };
      picker.addEventListener('input', () => {
        text.value = picker.value.toUpperCase();
        apply(picker.value);
      });
      text.addEventListener('input', () => {
        if (/^#[0-9a-f]{6}$/i.test(text.value)) {
          picker.value = text.value;
          apply(text.value);
        }
      });
      f.pattern ??= /^#[0-9a-fA-F]{6}$/;
      f.patternMsg ??= 'gunakan format #RRGGBB';
      addValidator(ctx, f, () => obj[name], text);
      return wrap(f, id, h('div', { class: 'flex gap-2' }, picker, text));
    }

    case 'image':
      return wrap(f, id, imageControl(id, () => obj[name] ?? '', (v) => set(v), ctx, f));

    case 'group': {
      if (name && (typeof obj[name] !== 'object' || obj[name] === null)) obj[name] = defaultsFor(f.fields ?? []);
      const target = name ? obj[name] : obj;
      const body = renderFields(f.fields ?? [], target, ctx);
      const det = h(
        'details',
        { class: 'group/sec rounded-2xl border border-line bg-white shadow-sm sm:col-span-2', open: !f.collapsed },
        h(
          'summary',
          { class: 'flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden' },
          h('span', null, h('span', { class: 'block font-sans text-base font-bold text-ink' }, f.label), f.hint ? h('span', { class: 'mt-0.5 block text-xs text-muted' }, f.hint) : null),
          icon('down', 18, 'text-muted transition group-open/sec:rotate-180'),
        ),
        h('div', { class: 'border-t border-line px-5 py-5' }, body),
      );
      return det;
    }

    case 'list':
      return listControl(f, obj, ctx);

    case 'objects':
      return objectsControl(f, obj, ctx);
  }
}

/* ---------------- Foto ---------------- */
function imageControl(id: string, get: () => string, setVal: (v: string) => void, ctx: FormCtx, f?: Field): HTMLElement {
  const box = h('div', { class: 'flex flex-col gap-3 sm:flex-row sm:items-center' });
  const preview = h('div', { class: 'relative grid h-28 w-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-bg text-muted' });
  const file = h('input', { id, type: 'file', accept: 'image/*', class: 'sr-only' });
  const status = h('p', { class: 'text-xs text-muted' });

  const paint = () => {
    clear(preview);
    const v = get();
    if (!v) {
      preview.append(h('span', { class: 'flex flex-col items-center gap-1 text-xs' }, icon('image', 26), 'Belum ada foto'));
      return;
    }
    const src = ctx.previews.get(v) ?? (/^https?:/.test(v) ? v : mediaUrl(v));
    preview.append(h('img', { src, alt: '', class: 'h-full w-full object-cover', loading: 'lazy' }));
  };
  file.addEventListener('change', async () => {
    const fl = file.files?.[0];
    if (!fl) return;
    status.textContent = 'Mengompres foto…';
    try {
      const out = await compressImage(fl);
      ctx.uploads.set(out.path, out.base64);
      ctx.previews.set(out.path, out.dataUrl);
      setVal(out.path);
      status.textContent = `Siap diunggah (${Math.round((out.base64.length * 0.75) / 1024)} KB). Tekan Simpan.`;
      paint();
    } catch (e) {
      status.textContent = '';
      toast((e as Error).message, 'error');
    }
    file.value = '';
  });

  const btn = (label: string, ic: string, onclick: () => void, cls = 'btn-outline') =>
    h('button', { type: 'button', class: `btn ${cls} px-3.5 py-2 text-sm`, onclick }, icon(ic, 16), label);

  const actions = h(
    'div',
    { class: 'flex flex-col gap-2' },
    h(
      'div',
      { class: 'flex flex-wrap gap-2' },
      h('label', { for: id, class: 'btn btn-primary cursor-pointer px-3.5 py-2 text-sm' }, icon('plus', 16), 'Unggah foto'),
      btn('Pilih dari foto lama', 'image', async () => {
        const picked = await pickMedia();
        if (picked) {
          setVal(picked);
          status.textContent = '';
          paint();
        }
      }),
      btn('Hapus', 'trash', () => {
        setVal('');
        status.textContent = '';
        paint();
      }, 'btn-ghost'),
    ),
    status,
    file,
  );
  if (f) addValidator(ctx, f, get, preview);
  box.append(preview, actions);
  paint();
  return box;
}

async function pickMedia(): Promise<string | null> {
  return new Promise((resolve) => {
    const grid = h('div', { class: 'grid grid-cols-2 gap-3 sm:grid-cols-4' }, h('p', { class: 'col-span-full text-sm text-muted' }, 'Memuat foto…'));
    const dlg = h(
      'dialog',
      { class: 'w-[min(94vw,52rem)] rounded-2xl p-0 shadow-lift backdrop:bg-black/40' },
      h(
        'div',
        { class: 'flex max-h-[85vh] flex-col' },
        h(
          'div',
          { class: 'flex items-center justify-between border-b border-line px-5 py-4' },
          h('h2', { class: 'font-sans text-lg font-bold' }, 'Pilih foto yang sudah diunggah'),
          h('button', { type: 'button', class: 'btn btn-ghost px-2 py-2', 'aria-label': 'Tutup', onclick: () => done(null) }, icon('close')),
        ),
        h('div', { class: 'overflow-y-auto p-5' }, grid),
      ),
    );
    const done = (v: string | null) => {
      dlg.close();
      dlg.remove();
      resolve(v);
    };
    dlg.addEventListener('cancel', () => done(null));
    document.body.append(dlg);
    dlg.showModal();
    api
      .mediaList()
      .then(({ items }) => {
        clear(grid);
        if (!items.length) grid.append(h('p', { class: 'col-span-full text-sm text-muted' }, 'Belum ada foto.'));
        for (const it of items.sort((a, b) => a.name.localeCompare(b.name))) {
          grid.append(
            h(
              'button',
              { type: 'button', class: 'group overflow-hidden rounded-xl border border-line text-left hover:border-primary', onclick: () => done('/' + it.path) },
              h('img', { src: mediaUrl(it.path), alt: '', loading: 'lazy', class: 'aspect-[4/3] w-full object-cover' }),
              h('span', { class: 'block truncate px-2 py-1.5 text-xs text-muted group-hover:text-primary' }, it.name),
            ),
          );
        }
      })
      .catch((e) => {
        clear(grid);
        grid.append(h('p', { class: 'col-span-full text-sm text-rose-600' }, e.message));
      });
  });
}

/* ---------------- Daftar nilai sederhana ---------------- */
function listControl(f: Field, obj: Record<string, any>, ctx: FormCtx): HTMLElement {
  const name = f.name!;
  if (!Array.isArray(obj[name])) obj[name] = [];
  const arr: any[] = obj[name];
  const list = h('div', { class: 'flex flex-col gap-2' });
  const item = f.of ?? { type: 'text', label: f.label };

  const paint = () => {
    clear(list);
    arr.forEach((v, i) => {
      const id = nextId();
      const control =
        item.type === 'image'
          ? imageControl(id, () => arr[i] ?? '', (nv) => { arr[i] = nv; ctx.changed(); }, ctx)
          : h('input', { id, type: 'text', class: inputCls, value: v ?? '', placeholder: item.placeholder, oninput: (e: Event) => { arr[i] = (e.target as HTMLInputElement).value; ctx.changed(); } });
      list.append(
        h(
          'div',
          { class: `flex items-start gap-2 ${item.type === 'image' ? 'rounded-xl border border-line bg-white p-3' : ''}` },
          h('div', { class: 'min-w-0 flex-1' }, control),
          rowButtons(arr, i, ctx, paint),
        ),
      );
    });
    if (!f.maxItems || arr.length < f.maxItems) {
      list.append(
        h('button', { type: 'button', class: 'btn btn-outline self-start px-3.5 py-2 text-sm', onclick: () => { arr.push(''); ctx.changed(); paint(); } }, icon('plus', 16), `Tambah ${item.label.toLowerCase()}`),
      );
    }
  };
  paint();
  return h(
    'div',
    { class: 'flex flex-col gap-1.5 sm:col-span-2' },
    h('span', { class: 'text-sm font-semibold text-ink' }, f.label),
    f.hint ? h('p', { class: 'text-xs text-muted' }, f.hint) : null,
    list,
  );
}

function rowButtons(arr: any[], i: number, ctx: FormCtx, repaint: () => void, fixed = false) {
  const b = (ic: string, label: string, disabled: boolean, fn: () => void, danger = false) =>
    h('button', { type: 'button', title: label, 'aria-label': label, disabled, class: `grid size-9 place-items-center rounded-lg text-muted transition hover:bg-primary-soft hover:text-primary disabled:opacity-30 ${danger ? 'hover:!bg-rose-50 hover:!text-rose-600' : ''}`, onclick: fn }, icon(ic, 18));
  const move = (d: number) => {
    const [x] = arr.splice(i, 1);
    arr.splice(i + d, 0, x);
    ctx.changed();
    repaint();
  };
  return h(
    'div',
    { class: 'flex shrink-0 items-center' },
    b('up', 'Pindah ke atas', i === 0, () => move(-1)),
    b('down', 'Pindah ke bawah', i === arr.length - 1, () => move(1)),
    fixed ? null : b('trash', 'Hapus', false, () => { arr.splice(i, 1); ctx.changed(); repaint(); }, true),
  );
}

/* ---------------- Daftar objek (kartu) ---------------- */
function objectsControl(f: Field, obj: Record<string, any>, ctx: FormCtx): HTMLElement {
  const name = f.name!;
  if (!Array.isArray(obj[name])) obj[name] = [];
  const arr: any[] = obj[name];
  const list = h('div', { class: 'flex flex-col gap-3' });

  const paint = () => {
    clear(list);
    arr.forEach((item, i) => {
      const title = h('span', { class: 'truncate text-sm font-semibold text-ink' }, f.summary?.(item, i) || `#${i + 1}`);
      const refresh = () => (title.textContent = f.summary?.(item, i) || `#${i + 1}`);
      const sub: FormCtx = { ...ctx, changed: () => { ctx.changed(); refresh(); } };
      const body = renderFields(f.fields ?? [], item, sub);
      list.append(
        h(
          'details',
          { class: 'group/it rounded-xl border border-line bg-white', open: arr.length <= 1 && !f.fixed },
          h(
            'summary',
            { class: 'flex cursor-pointer list-none items-center gap-2 py-1.5 pr-2 pl-4 [&::-webkit-details-marker]:hidden' },
            icon('down', 16, 'text-muted transition group-open/it:rotate-180'),
            h('span', { class: 'min-w-0 flex-1' }, title),
            rowButtons(arr, i, ctx, paint, f.fixed),
          ),
          h('div', { class: 'border-t border-line p-4' }, body),
        ),
      );
    });
    if (!f.fixed && (!f.maxItems || arr.length < f.maxItems)) {
      list.append(
        h('button', { type: 'button', class: 'btn btn-outline self-start px-3.5 py-2 text-sm', onclick: () => { arr.push(defaultsFor(f.fields ?? [])); ctx.changed(); paint(); (list.lastElementChild?.previousElementSibling as HTMLDetailsElement | null)?.setAttribute('open', ''); } }, icon('plus', 16), 'Tambah'),
      );
    }
  };
  paint();
  return h(
    'div',
    { class: 'flex flex-col gap-1.5 sm:col-span-2' },
    h('span', { class: 'text-sm font-semibold text-ink' }, f.label),
    f.hint ? h('p', { class: 'text-xs leading-relaxed text-muted' }, f.hint) : null,
    list,
  );
}

/** Jalankan semua validasi; kembalikan daftar pesan error. */
export const validate = (ctx: FormCtx) => ctx.validators.map((v) => v()).filter((m): m is string => !!m);

/** File foto baru yang benar-benar dipakai di data (untuk ikut di-commit). */
export function pendingUploads(ctx: FormCtx, data: unknown) {
  const used = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === 'string') used.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(data);
  return [...ctx.uploads].filter(([p]) => used.has(p)).map(([p, b]) => ({ path: p.replace(/^\//, ''), content: b, encoding: 'base64' as const }));
}
