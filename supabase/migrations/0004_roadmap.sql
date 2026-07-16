-- Phase 5: gamified roadmap tree
create table if not exists roadmap_nodes (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references roadmap_nodes(id) on delete cascade,
  title text not null,
  description text not null default '',
  status text not null default 'planned'
    check (status in ('done', 'in_progress', 'planned')),
  sort_order int not null default 0,
  icon text not null default '⭐',
  date_label text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists roadmap_parent_idx on roadmap_nodes (parent_id, sort_order);

alter table roadmap_nodes enable row level security;
create policy "public read roadmap" on roadmap_nodes for select using (true);

-- Sample seed (edit or delete in the admin tree editor)
do $$
declare ai_id uuid;
begin
  if not exists (select 1 from roadmap_nodes) then
    insert into roadmap_nodes (title, description, status, sort_order, icon, date_label)
    values ('Master agentic AI', 'Build and ship real multi-agent systems, from curiosity up.', 'in_progress', 0, '🤖', '2026')
    returning id into ai_id;

    insert into roadmap_nodes (parent_id, title, description, status, sort_order, icon, date_label) values
      (ai_id, 'Ship Sentinel', '12-agent AI security scanner — live and open-source.', 'done', 0, '🛰️', '2025'),
      (ai_id, 'Multi-agent orchestration deep-dive', 'CrewAI, LangChain, guardrails, n8n automation.', 'in_progress', 1, '🧩', '2026');

    insert into roadmap_nodes (title, description, status, sort_order, icon, date_label) values
      ('CyberBridge Summer School', 'Hands-on cybersecurity in Copenhagen.', 'planned', 1, '🛡️', 'Aug 2026'),
      ('BSc Computer Science', 'Niels Brock Copenhagen Business College.', 'in_progress', 2, '🎓', '2024 – Feb 2027');
  end if;
end $$;
