// 한 번만 쓰는 표 만들기 통로 — 표가 생기면 이 파일은 지운다. 데이터는 읽지도 보내지도 않는다.
const { Client } = require('pg');
const SQL = `
create table if not exists public.inquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null,
  contact text not null,
  audience text not null check (audience in ('기업·기관', '개인', '모임·단체')),
  message text,
  consent boolean not null default false,
  status text not null default '새 문의' check (status in ('새 문의', '연락함', '완료')),
  updated_at timestamptz
);
alter table public.inquiries enable row level security;
revoke all on public.inquiries from anon, authenticated;
notify pgrst, 'reload schema';
`;
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 가능해요' });
  const urls = [process.env.POSTGRES_URL, process.env.POSTGRES_PRISMA_URL, process.env.POSTGRES_URL_NON_POOLING].filter(Boolean);
  const errs = [];
  for (const url of urls) {
  const client = new Client({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ''), ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    await client.query(SQL);
    const r = await client.query("select relrowsecurity from pg_class where oid = 'public.inquiries'::regclass");
    return res.status(200).json({ ok: true, rls: r.rows[0] && r.rows[0].relrowsecurity });
  } catch (e) {
    errs.push(String(e.message).slice(0, 120));
  } finally { await client.end().catch(() => {}); }
  }
  return res.status(500).json({ error: '표를 만들지 못했어요', detail: errs });
};
