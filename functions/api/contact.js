const MAX_NAME_LEN = 100;
const MAX_EMAIL_LEN = 200;
const MAX_MESSAGE_LEN = 4000;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function escapeForDiscord(str) {
  return str.replace(/([*_~`|\\])/g, "\\$1");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid request body." }, 400);
  }

  const name = (data.name || "").toString().trim();
  const email = (data.email || "").toString().trim();
  const message = (data.message || "").toString().trim();
  const honeypot = (data.website || "").toString().trim();

  if (honeypot !== "") {
    return jsonResponse({ ok: true });
  }

  if (!name || !email || !message) {
    return jsonResponse({ ok: false, error: "Please fill in every field." }, 400);
  }
  if (name.length > MAX_NAME_LEN || email.length > MAX_EMAIL_LEN || message.length > MAX_MESSAGE_LEN) {
    return jsonResponse({ ok: false, error: "One of the fields is too long." }, 400);
  }
  if (!isValidEmail(email)) {
    return jsonResponse({ ok: false, error: "Please provide a valid email address." }, 400);
  }

  const webhookUrl = env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return jsonResponse(
      { ok: false, error: "Something went wrong. Please try again later." },
      500
    );
  }

  const payload = {
    username: "Lixiod Bot",
    embeds: [
      {
        title: "New contact form message",
        color: 0x6a55f0,
        fields: [
          { name: "Name", value: escapeForDiscord(name).slice(0, 1024), inline: true },
          { name: "Email", value: escapeForDiscord(email).slice(0, 1024), inline: true },
          { name: "Message", value: escapeForDiscord(message).slice(0, 1024) },
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const discordResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!discordResponse.ok) {
      return jsonResponse({ ok: false, error: "Could not deliver your message. Please try again." }, 502);
    }
  } catch {
    return jsonResponse({ ok: false, error: "Could not deliver your message. Please try again." }, 502);
  }

  return jsonResponse({ ok: true });
}

export async function onRequestGet() {
  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
}
