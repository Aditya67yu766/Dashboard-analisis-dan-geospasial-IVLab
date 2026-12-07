import { supabase } from './supabase';
import type { FeedbackInput, FeedbackRow } from '../types';

function requireClient() {
  if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
  return supabase;
}

export async function submitFeedback(input: FeedbackInput): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('iv_lab_feedback').insert({
    name: input.name,
    audience: input.audience,
    origin: input.origin,
    message: input.message
  });
  if (error) throw new Error(error.message);
}

export async function fetchFeedback(limit = 500): Promise<FeedbackRow[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('iv_lab_feedback')
    .select('id, name, audience, origin, message, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as FeedbackRow[];
}

export async function deleteFeedback(id: string): Promise<void> {
  const client = requireClient();
  const { error } = await client.from('iv_lab_feedback').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
