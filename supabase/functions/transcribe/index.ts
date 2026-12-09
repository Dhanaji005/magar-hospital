// Supabase Edge Function: Secure Groq Whisper Speech-to-Text
// Keeps GROQ_API_KEY strictly on the server; only authenticated doctors can call it.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const groqApiKey = Deno.env.get('GROQ_API_KEY') ?? '';

    if (!groqApiKey) {
      return new Response(
        JSON.stringify({ error: 'GROQ_API_KEY secret is not configured.' }),
        {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify caller has doctor role in profiles
    const { data: profile, error: profErr } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profErr || profile?.role !== 'doctor') {
      return new Response(
        JSON.stringify({ error: 'Forbidden: doctor access required' }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const incomingForm = await req.formData();
    const audioFile = incomingForm.get('audio');
    const medicineHints = String(incomingForm.get('medicineHints') || '');
    const language = String(incomingForm.get('language') || 'mr');

    if (!audioFile || !(audioFile instanceof Blob)) {
      return new Response(JSON.stringify({ error: 'Audio file is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const groqForm = new FormData();
    groqForm.append('file', audioFile, 'dictation.webm');
    groqForm.append('model', 'whisper-large-v3');
    groqForm.append('temperature', '0');
    if (language === 'en') {
      groqForm.append('language', 'en');
    } else if (language === 'mr') {
      groqForm.append('language', 'mr');
    }

    const baseEnPrompt =
      'Indian hospital prescription dictation in English. Common terms: 1 tablet, 2 tablets, 4 tablets, half tablet, once daily, twice daily, thrice daily, before food, after food, with food, 3 days, 5 days, 7 days, fee 100, fee 500.';
    const baseMrPrompt =
      'Indian hospital prescription dictation in Marathi and English. Common terms: १ गोळी, २ गोळ्या, ४ गोळ्या, अर्धी गोळी, सकाळ संध्याकाळ, जेवणानंतर, जेवणापूर्वी, ५ दिवस, फी १००, ५०० रुपये.';
    const medPart = medicineHints ? ` Medicines: ${medicineHints}.` : '';
    groqForm.append(
      'prompt',
      `${language === 'en' ? baseEnPrompt : baseMrPrompt}${medPart}`
    );

    const groqRes = await fetch(
      'https://api.groq.com/openai/v1/audio/transcriptions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
        },
        body: groqForm,
      }
    );

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      return new Response(
        JSON.stringify({
          error: 'Transcription service failed',
          details: errText,
        }),
        {
          status: groqRes.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const data = await groqRes.json();
    return new Response(JSON.stringify({ text: data.text || '' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message || 'Internal error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
