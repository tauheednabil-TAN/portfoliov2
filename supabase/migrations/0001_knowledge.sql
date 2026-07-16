-- Phase 2: RAG knowledge base
create extension if not exists vector;

-- Raw text blocks as edited in the admin (one row per source/topic)
create table if not exists knowledge_sources (
  name text primary key,
  content text not null,
  updated_at timestamptz not null default now()
);

-- Embedded chunks derived from knowledge_sources (768-dim Gemini embeddings)
create table if not exists knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  source text not null references knowledge_sources(name) on delete cascade,
  content text not null,
  embedding vector(768) not null,
  created_at timestamptz not null default now()
);

create index if not exists knowledge_chunks_embedding_idx
  on knowledge_chunks using hnsw (embedding vector_cosine_ops);

create index if not exists knowledge_chunks_source_idx
  on knowledge_chunks (source);

-- Similarity search used by the chat API
create or replace function match_knowledge(
  query_embedding vector(768),
  match_count int default 5,
  min_similarity float default 0.55
)
returns table (id uuid, content text, source text, similarity float)
language sql stable as $$
  select
    kc.id,
    kc.content,
    kc.source,
    1 - (kc.embedding <=> query_embedding) as similarity
  from knowledge_chunks kc
  where 1 - (kc.embedding <=> query_embedding) >= min_similarity
  order by kc.embedding <=> query_embedding
  limit match_count;
$$;

-- RLS: no public access at all — the knowledge base is only reached through
-- server routes using the service-role key.
alter table knowledge_sources enable row level security;
alter table knowledge_chunks enable row level security;
