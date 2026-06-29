import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const { data, error } = await supabase
      .from('articles')
      .select('*, journal_templates(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { layoutSettings, status, extractedContent, referencesFormatted } = body;

    const updateFields = {};
    if (layoutSettings !== undefined) updateFields.layoutSettings = layoutSettings;
    if (status !== undefined) updateFields.status = status;
    if (extractedContent !== undefined) updateFields.extractedContent = extractedContent;
    if (referencesFormatted !== undefined) updateFields.referencesFormatted = referencesFormatted;
    updateFields.updatedAt = new Date().toISOString();

    const { data, error } = await supabase
      .from('articles')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
