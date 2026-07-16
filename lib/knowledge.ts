import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { embedTexts } from "@/lib/gemini";

/** ~500 tokens ≈ ~1800 chars, with a small overlap between chunks. */
const CHUNK_SIZE = 1800;
const CHUNK_OVERLAP = 200;

export function chunkText(text: string): string[] {
  const clean = text.replace(/\r\n/g, "\n").trim();
  if (clean.length <= CHUNK_SIZE) return clean ? [clean] : [];
  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + CHUNK_SIZE, clean.length);
    if (end < clean.length) {
      // prefer to break on a paragraph or sentence boundary
      const slice = clean.slice(start, end);
      const breakAt = Math.max(
        slice.lastIndexOf("\n\n"),
        slice.lastIndexOf(". "),
      );
      if (breakAt > CHUNK_SIZE * 0.5) end = start + breakAt + 1;
    }
    chunks.push(clean.slice(start, end).trim());
    if (end >= clean.length) break;
    start = end - CHUNK_OVERLAP;
  }
  return chunks.filter(Boolean);
}

/** Chunk + embed + store one source block (replaces its previous chunks). */
export async function upsertKnowledgeSource(name: string, content: string) {
  const db = supabaseAdmin();
  const chunks = chunkText(content);
  const embeddings = await embedTexts(chunks, "RETRIEVAL_DOCUMENT");

  const { error: srcError } = await db
    .from("knowledge_sources")
    .upsert({ name, content, updated_at: new Date().toISOString() });
  if (srcError) throw new Error(`saving source failed: ${srcError.message}`);

  const { error: delError } = await db
    .from("knowledge_chunks")
    .delete()
    .eq("source", name);
  if (delError) throw new Error(`clearing chunks failed: ${delError.message}`);

  const { error: insError } = await db.from("knowledge_chunks").insert(
    chunks.map((chunk, i) => ({
      source: name,
      content: chunk,
      embedding: embeddings[i],
    })),
  );
  if (insError) throw new Error(`inserting chunks failed: ${insError.message}`);

  return { chunks: chunks.length };
}

export async function deleteKnowledgeSource(name: string) {
  const db = supabaseAdmin();
  const { error } = await db.from("knowledge_sources").delete().eq("name", name);
  if (error) throw new Error(error.message);
}

export async function listKnowledgeSources() {
  const db = supabaseAdmin();
  const { data, error } = await db
    .from("knowledge_sources")
    .select("name, content, updated_at")
    .order("name");
  if (error) throw new Error(error.message);
  return data;
}

export type MatchedChunk = {
  id: string;
  content: string;
  source: string;
  similarity: number;
};

export async function searchKnowledge(query: string): Promise<MatchedChunk[]> {
  const [embedding] = await embedTexts([query], "RETRIEVAL_QUERY");
  const db = supabaseAdmin();
  const { data, error } = await db.rpc("match_knowledge", {
    query_embedding: embedding,
    match_count: 5,
    min_similarity: 0.55,
  });
  if (error) throw new Error(`similarity search failed: ${error.message}`);
  return (data ?? []) as MatchedChunk[];
}
