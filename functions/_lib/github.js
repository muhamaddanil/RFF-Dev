/**
 * Penyimpanan konten: repo GitHub (tanpa database).
 * Butuh secret GITHUB_TOKEN = fine-grained personal access token dengan izin
 * "Contents: Read and write" (opsional "Deployments: Read") HANYA untuk repo website.
 * Variabel opsional: GITHUB_REPO (default muhamaddanil/RFF-Dev), GITHUB_BRANCH (default main).
 */
import { b64 } from './auth.js';

const API = 'https://api.github.com';

export function githubBackend(env) {
  const repo = env.GITHUB_REPO || 'muhamaddanil/RFF-Dev';
  const branch = env.GITHUB_BRANCH || 'main';
  const [owner, name] = repo.split('/');
  const headers = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    'User-Agent': 'rff-admin',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  async function rest(path, init = {}) {
    const res = await fetch(`${API}${path}`, { ...init, headers: { ...headers, Accept: 'application/vnd.github+json', ...(init.headers || {}) } });
    return res;
  }
  async function gql(query, variables) {
    const res = await fetch(`${API}/graphql`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.errors) {
      throw new Error(`GitHub: ${json.errors?.map((e) => e.message).join('; ') || json.message || res.status}`);
    }
    return json.data;
  }
  const encPath = (p) => p.split('/').map(encodeURIComponent).join('/');

  return {
    ready: () => !!env.GITHUB_TOKEN,

    async readText(path) {
      const res = await rest(`/repos/${repo}/contents/${encPath(path)}?ref=${branch}`, { headers: { Accept: 'application/vnd.github.raw+json' } });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`GitHub ${res.status} saat membaca ${path}`);
      return res.text();
    },

    async readBinary(path) {
      const res = await rest(`/repos/${repo}/contents/${encPath(path)}?ref=${branch}`, { headers: { Accept: 'application/vnd.github.raw+json' } });
      if (!res.ok) return null;
      return res.arrayBuffer();
    },

    /** Semua file dalam satu folder beserta isinya — cukup satu permintaan GraphQL. */
    async listDir(dir) {
      const data = await gql(
        `query($owner:String!,$name:String!,$expr:String!){repository(owner:$owner,name:$name){object(expression:$expr){... on Tree{entries{name type object{... on Blob{text isTruncated}}}}}}}`,
        { owner, name, expr: `${branch}:${dir}` },
      );
      const entries = data.repository?.object?.entries ?? [];
      return entries
        .filter((e) => e.type === 'blob' && !e.name.startsWith('.'))
        .map((e) => ({ name: e.name, path: `${dir}/${e.name}`, content: e.object?.text ?? '' }));
    },

    async listMedia(dir) {
      const res = await rest(`/repos/${repo}/contents/${encPath(dir)}?ref=${branch}`);
      if (!res.ok) return [];
      const list = await res.json();
      return list.filter((f) => f.type === 'file').map((f) => ({ name: f.name, path: f.path, size: f.size }));
    },

    /** Satu commit untuk banyak file sekaligus (tambah/ubah/hapus). */
    async commit({ message, files = [], deletes = [] }) {
      const head = await gql(
        `query($owner:String!,$name:String!,$ref:String!){repository(owner:$owner,name:$name){ref(qualifiedName:$ref){target{oid}}}}`,
        { owner, name, ref: `refs/heads/${branch}` },
      );
      const oid = head.repository?.ref?.target?.oid;
      if (!oid) throw new Error('Branch tidak ditemukan');
      const additions = files.map((f) => ({
        path: f.path,
        contents: f.encoding === 'base64' ? f.content : b64.encode(new TextEncoder().encode(f.content)),
      }));
      const data = await gql(
        `mutation($input:CreateCommitOnBranchInput!){createCommitOnBranch(input:$input){commit{oid url}}}`,
        {
          input: {
            branch: { repositoryNameWithOwner: repo, branchName: branch },
            expectedHeadOid: oid,
            message: { headline: message },
            fileChanges: { additions, deletions: deletes.map((path) => ({ path })) },
          },
        },
      );
      return data.createCommitOnBranch.commit;
    },

    /** Status build Cloudflare Pages untuk commit terakhir (dibaca dari GitHub, best-effort). */
    async status() {
      const c = await rest(`/repos/${repo}/commits/${branch}`);
      if (!c.ok) return { state: 'unknown' };
      const commit = await c.json();
      const out = {
        sha: commit.sha?.slice(0, 7),
        message: commit.commit?.message?.split('\n')[0],
        date: commit.commit?.committer?.date,
        state: 'unknown',
      };
      const checks = await rest(`/repos/${repo}/commits/${commit.sha}/check-runs?per_page=20`);
      if (checks.ok) {
        const runs = (await checks.json()).check_runs ?? [];
        const run = runs.find((r) => /cloudflare/i.test(r.app?.name || r.name || '')) ?? runs[0];
        if (run) {
          out.state = run.status !== 'completed' ? 'building' : run.conclusion === 'success' ? 'success' : 'failure';
          return out;
        }
      }
      const st = await rest(`/repos/${repo}/commits/${commit.sha}/status`);
      if (st.ok) {
        const s = await st.json();
        if (s.statuses?.length) {
          out.state = s.state === 'pending' ? 'building' : s.state === 'success' ? 'success' : 'failure';
          return out;
        }
      }
      const dep = await rest(`/repos/${repo}/deployments?sha=${commit.sha}&per_page=1`);
      if (dep.ok) {
        const [d] = await dep.json();
        if (d) {
          const ds = await rest(`/repos/${repo}/deployments/${d.id}/statuses?per_page=1`);
          const [last] = ds.ok ? await ds.json() : [];
          if (last) out.state = ['success'].includes(last.state) ? 'success' : ['failure', 'error'].includes(last.state) ? 'failure' : 'building';
          else out.state = 'building';
        }
      }
      return out;
    },
  };
}
