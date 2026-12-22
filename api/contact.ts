// Vercel serverless function: POST /api/contact
// Validates the contact form and sends it as an email through Resend.
// Required env vars: RESEND_API_KEY and CONTACT_TO.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim();
  const message = String(body?.message ?? "").trim();

  if (body?.website) return Response.json({ ok: true }); // spam trap

  if (
    !name ||
    name.length > 80 ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    email.length > 120 ||
    message.length < 10 ||
    message.length > 3000
  ) {
    return Response.json(
      { error: "Check your name, email and message (10+ characters)." },
      { status: 400 },
    );
  }

  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO) {
    return Response.json(
      { error: "Could not send. Please email me directly." },
      { status: 502 },
    );
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Portfolio <onboarding@resend.dev>",
      to: process.env.CONTACT_TO,
      reply_to: email,
      subject: `Portfolio message from ${name}`,
      text: message,
    }),
  });
  if (!res.ok) {
    return Response.json(
      { error: "Could not send. Please email me directly." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
