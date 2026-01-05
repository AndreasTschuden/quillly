"use server";

import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendContactMail(
  name: string,
  email: string,
  message: string
) {
  await resend.emails.send({
    from: "Contact Form <onboarding@resend.dev>",
    to: [process.env.CONTACT_EMAIL!],
    subject: `New contact message from ${name}`,
    reply_to: email,
    text:`
Name: ${name}
Email: ${email}

Message:
${message}
    `,
  });
}
