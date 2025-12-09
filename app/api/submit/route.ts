const SECRET_KEY: string = process.env.TURNSTILE_SECRET_KEY!;

async function validateTurnstile(token, ip) {
  const formData = new FormData();
  formData.append("secret", SECRET_KEY);
  formData.append("response", token);
  formData.append("remoteip", ip);

  const result = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: formData,
    }
  );

  return await result.json();
}

export async function POST(request) {
  const form = await request.formData();
  const token = form.get("cf-turnstile-response");

  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("cf-connecting-ip") ||
    "unknown";

  const validation = await validateTurnstile(token, ip);

  if (!validation.success) {
    return new Response("Invalid CAPTCHA", { status: 400 });
  }
  
  return new Response("Form submitted!", { status: 200 });
}