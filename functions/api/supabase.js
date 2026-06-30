import { createClient } from "@supabase/supabase-js";

function corsHeaders() {
  return {
    "content-type": "application/json; charset=UTF-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

export async function onRequest(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders() });
  }

  const supabaseUrl = process.env.SUPABASE_PUBLIC_URL || "";
  const supabaseKey = process.env.SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !supabaseKey) {
    return new Response(
      JSON.stringify({ error: "Missing SUPABASE_URL / SUPABASE_ANON_KEY" }),
      { status: 500, headers: corsHeaders() },
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";

  if (request.method === "GET") {
    if (!id) {
      const { data, error } = await supabase.from("users").select("*");
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: corsHeaders(),
        });
      }
      return new Response(JSON.stringify({ users: data }), {
        headers: corsHeaders(),
      });
    }

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("identity", id)
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 404,
        headers: corsHeaders(),
      });
    }

    return new Response(JSON.stringify({ user: data }), {
      headers: corsHeaders(),
    });
  }

  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const identity = body.identity || id;
    if (!identity) {
      return new Response(JSON.stringify({ error: "Missing identity" }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    const payload = {
      identity,
      firstName: body.firstName || "",
      lastName: body.lastName || "",
      email: body.email || "",
      city: body.city || "",
      country: body.country || "",
      occupation: body.occupation || "",
    };

    const { data, error } = await supabase
      .from("users")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    return new Response(JSON.stringify({ user: data }), {
      status: 201,
      headers: corsHeaders(),
    });
  }

  if (request.method === "PUT") {
    const body = await request.json().catch(() => ({}));
    const identity = id || body.identity || "";
    if (!identity) {
      return new Response(JSON.stringify({ error: "Missing id" }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    const patch = {};
    if (body.firstName != null) patch.firstName = body.firstName;
    if (body.lastName != null) patch.lastName = body.lastName;
    if (body.email != null) patch.email = body.email;
    if (body.city != null) patch.city = body.city;
    if (body.country != null) patch.country = body.country;
    if (body.occupation != null) patch.occupation = body.occupation;

    const { data, error } = await supabase
      .from("users")
      .update(patch)
      .eq("identity", identity)
      .select("*")
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    return new Response(JSON.stringify({ user: data }), {
      headers: corsHeaders(),
    });
  }

  if (request.method === "DELETE") {
    if (!id) {
      return new Response(JSON.stringify({ error: "Missing id" }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    const { error } = await supabase.from("users").delete().eq("identity", id);
    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: corsHeaders(),
      });
    }

    return new Response(JSON.stringify({ success: true, id }), {
      headers: corsHeaders(),
    });
  }

  return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
    status: 405,
    headers: corsHeaders(),
  });
}
