import nodemailer from "nodemailer";

/** Prévient le propriétaire du site qu'une personne a téléchargé le CV. */
export async function notifierTelechargementCv(email: string) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, CV_NOTIFY_TO } =
    process.env;

  if (!SMTP_HOST || !CV_NOTIFY_TO) {
    console.warn(
      "CV téléchargé, mais SMTP_HOST ou CV_NOTIFY_TO manque : aucune notification envoyée."
    );
    return;
  }

  const port = Number(SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 10_000,
  });

  const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date());

  await transport.sendMail({
    from: { name: "Portfolio", address: SMTP_USER || CV_NOTIFY_TO },
    to: CV_NOTIFY_TO,
    replyTo: { name: "", address: email },
    subject: "Ton CV a été téléchargé",
    text: `Adresse indiquée : ${email}\nDate : ${date}\n\nL'adresse est déclarée par le visiteur, elle n'est pas vérifiée.`,
  });
}
