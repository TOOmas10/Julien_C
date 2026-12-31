import { Resend } from "resend";
import { after } from "next/server";
import type { Client } from "./client-info";
import { SITE } from "./site";

function esc(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const DJ_EMAIL = () => process.env.DJ_EMAIL ?? "";

/**
 * Planifie un envoi après la réponse HTTP : l'utilisateur n'attend pas,
 * et Vercel garde la fonction active jusqu'à la fin de l'envoi (waitUntil).
 * Hors contexte de requête (scripts…), l'envoi part directement.
 */
export function sendLater(task: () => Promise<unknown>) {
  try {
    after(task);
  } catch {
    task().catch((err) => console.error("[email] error:", err));
  }
}

/** Date de réservation lisible, ex. « samedi 20 juin 2026 ». */
export function formatResaDate(d: Date): string {
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

type ResaSnapshot = { date: string; prestation: string; info?: string | null };
type Row = { label: string; value: string };

const EN_ATTENTE = `<span style="color:#fbbf24;font-weight:700;">En attente</span>`;

function greeting(prenom: string): string {
  return `<p>Bonjour <strong style="color:#fff;">${esc(prenom)}</strong>,</p>`;
}

function fullName(c: Client): string {
  return `${esc(c.prenom)} ${esc(c.nom)}`;
}

function clientRows(c: Client): Row[] {
  return [
    { label: "Client", value: fullName(c) },
    { label: "Email", value: esc(c.email) },
    ...(c.tel ? [{ label: "Téléphone", value: esc(c.tel) }] : []),
  ];
}

function resaRows(r: ResaSnapshot): Row[] {
  return [
    { label: "Prestation", value: esc(r.prestation) },
    { label: "Date", value: esc(r.date) },
    ...(r.info ? [{ label: "Infos", value: esc(r.info) }] : []),
  ];
}

function diffResa(before: ResaSnapshot, after: ResaSnapshot): Row[] {
  const changes: Row[] = [];
  if (before.date !== after.date)
    changes.push({ label: "Date", value: `${esc(before.date)} → <strong style="color:#fff;">${esc(after.date)}</strong>` });
  if (before.prestation !== after.prestation)
    changes.push({ label: "Prestation", value: `${esc(before.prestation)} → <strong style="color:#fff;">${esc(after.prestation)}</strong>` });
  if ((before.info ?? "") !== (after.info ?? ""))
    changes.push({ label: "Infos", value: `${esc(before.info || "—")} → <strong style="color:#fff;">${esc(after.info || "—")}</strong>` });
  return changes;
}

function template(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#0a0a14;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a14;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#0f0d2e;border:1px solid rgba(80,60,200,0.35);border-radius:16px;overflow:hidden;max-width:560px;width:100%;">
        <tr>
          <td style="background:#13104a;padding:24px 32px;border-bottom:1px solid rgba(80,60,200,0.3);">
            <p style="margin:0;color:rgba(140,120,255,0.7);font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;">Julien C — DJ</p>
            <p style="margin:8px 0 0;color:#fff;font-size:20px;font-weight:900;letter-spacing:0.06em;text-transform:uppercase;">${title}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 32px;color:rgba(210,205,250,0.88);font-size:14px;line-height:1.7;">
            ${body}
          </td>
        </tr>
        <tr>
          <td style="background:#13104a;padding:16px 32px;border-top:1px solid rgba(80,60,200,0.2);">
            <p style="margin:0;color:rgba(140,120,200,0.5);font-size:11px;">Julien C — DJ · ${SITE.email}</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function row({ label, value }: Row): string {
  return `<tr>
    <td style="padding:6px 0;color:rgba(140,120,255,0.75);font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;white-space:nowrap;padding-right:16px;">${label}</td>
    <td style="padding:6px 0;color:#fff;font-size:14px;">${value}</td>
  </tr>`;
}

function recap(fields: Row[]): string {
  return `<table cellpadding="0" cellspacing="0" style="background:rgba(255,255,255,0.03);border:1px solid rgba(80,60,200,0.25);border-radius:10px;padding:12px 18px;width:100%;margin:16px 0;">
    ${fields.map(row).join("")}
  </table>`;
}

async function send(payload: { to: string; subject: string; html: string; replyTo?: string }) {
  // Par défaut, « Répondre » envoie la réponse à Julien (l'adresse
  // d'expédition peut être une adresse sans boîte de réception).
  const replyTo = payload.replyTo ?? (DJ_EMAIL() || undefined);
  try {
    const result = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM ?? "onboarding@resend.dev",
      ...payload,
      ...(replyTo ? { replyTo } : {}),
    });
    if (result.error) console.error("[email] Resend error:", result.error);
  } catch (err) {
    console.error("[email] Failed to send email:", err);
  }
}

/** Email à Julien au sujet d'un client : « Répondre » écrit directement au client. */
async function sendToDJ(client: Client, subject: string, html: string) {
  const to = DJ_EMAIL();
  if (!to) return;
  await send({ to, subject, replyTo: client.email, html });
}

// 1. Nouvelle réservation → utilisateur
export async function sendResaConfirmationUser({
  to,
  prenom,
  resa,
}: {
  to: string;
  prenom: string;
  resa: ResaSnapshot;
}) {
  await send({
    to,
    subject: "Demande de réservation reçue — Julien C DJ",
    html: template(
      "Demande reçue",
      `${greeting(prenom)}
      <p>Votre demande de réservation a bien été envoyée. Julien reviendra vers vous rapidement pour confirmer.</p>
      ${recap(resaRows(resa))}
      <p style="color:rgba(140,120,200,0.6);font-size:12px;margin-top:24px;">Vous pouvez suivre l'état de votre réservation dans votre espace client.</p>`
    ),
  });
}

// 2. Nouvelle réservation → DJ
export async function sendResaNotificationDJ({ client, resa }: { client: Client; resa: ResaSnapshot }) {
  await sendToDJ(
    client,
    `Nouvelle réservation — ${fullName(client)}`,
    template(
      "Nouvelle réservation",
      `<p>Une nouvelle demande a été reçue.</p>
      ${recap([...clientRows(client), ...resaRows(resa)])}`
    )
  );
}

// 3. Changement d'état → utilisateur
export async function sendResaStatusUser({
  to,
  prenom,
  statut,
  resa,
}: {
  to: string;
  prenom: string;
  statut: string;
  resa: ResaSnapshot;
}) {
  let color = "#ff6478";
  let message = `Votre réservation a été <strong style="color:#ff6478;">refusée</strong>. N'hésitez pas à contacter Julien pour plus d'informations.`;
  if (statut === "Validée") {
    color = "#4ade80";
    message = `Votre réservation a été <strong style="color:#4ade80;">confirmée</strong>. À très bientôt !`;
  } else if (statut === "En attente") {
    color = "#fbbf24";
    message = `Votre réservation est de nouveau <strong style="color:#fbbf24;">en attente</strong> de confirmation. Julien reviendra vers vous rapidement.`;
  }

  await send({
    to,
    subject: `Réservation ${esc(statut.toLowerCase())} — Julien C DJ`,
    html: template(
      `Réservation ${esc(statut)}`,
      `${greeting(prenom)}
      <p>${message}</p>
      ${recap([
        ...resaRows(resa),
        { label: "Statut", value: `<span style="color:${color};font-weight:700;">${esc(statut)}</span>` },
      ])}`
    ),
  });
}

// 4. Inscription → utilisateur
export async function sendWelcome({ to, prenom }: { to: string; prenom: string }) {
  await send({
    to,
    subject: "Bienvenue chez Julien C DJ !",
    html: template(
      "Bienvenue !",
      `${greeting(prenom)}
      <p>Votre compte a bien été créé. Vous pouvez dès maintenant accéder au calendrier pour réserver une date.</p>
      <p style="margin-top:24px;">
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/calendrier" style="display:inline-block;background:#3b2fb5;color:#fff;text-decoration:none;padding:12px 28px;border-radius:8px;font-size:13px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;">
          Voir le calendrier
        </a>
      </p>`
    ),
  });
}

// 5. Modification de réservation → utilisateur
export async function sendResaUpdatedUser({
  to,
  prenom,
  before,
  after,
}: {
  to: string;
  prenom: string;
  before: ResaSnapshot;
  after: ResaSnapshot;
}) {
  const changes = diffResa(before, after);
  if (changes.length === 0) return;

  await send({
    to,
    subject: "Votre réservation a été modifiée — Julien C DJ",
    html: template(
      "Réservation modifiée",
      `${greeting(prenom)}
      <p>Voici le récapitulatif des modifications apportées à votre réservation :</p>
      ${recap([
        ...changes,
        { label: "Statut", value: EN_ATTENTE },
      ])}
      <p>Votre réservation est repassée <strong style="color:#fbbf24;">en attente</strong> : Julien doit confirmer ces nouvelles informations. Vous recevrez un email dès sa réponse.</p>`
    ),
  });
}

// 6. Modification de réservation par le client → DJ
export async function sendResaUpdatedDJ({
  client,
  before,
  after,
  previousStatut,
}: {
  client: Client;
  before: ResaSnapshot;
  after: ResaSnapshot;
  /** Statut avant la modification (la réservation repasse ensuite « En attente »). */
  previousStatut: string;
}) {
  const changes = diffResa(before, after);
  if (changes.length === 0) return;

  await sendToDJ(
    client,
    `Réservation modifiée — ${fullName(client)}`,
    template(
      "Réservation modifiée",
      `<p>Un client a modifié sa demande de réservation. Elle est repassée <strong style="color:#fbbf24;">en attente</strong> : pensez à la valider ou la refuser depuis l'interface admin.</p>
      ${recap([
        ...clientRows(client),
        {
          label: "Statut",
          value:
            previousStatut === "En attente"
              ? EN_ATTENTE
              : `${esc(previousStatut)} → ${EN_ATTENTE}`,
        },
      ])}
      <p style="margin:8px 0 0;">Modifications :</p>
      ${recap(changes)}`
    )
  );
}

// 7. Annulation de réservation par le client → DJ
export async function sendResaCancelledDJ({
  client,
  resa,
}: {
  client: Client;
  resa: ResaSnapshot;
}) {
  await sendToDJ(
    client,
    `Réservation annulée — ${fullName(client)}`,
    template(
      "Réservation annulée",
      `<p>Un client a <strong style="color:#ff6478;">annulé</strong> sa demande de réservation. La date est de nouveau disponible dans le calendrier.</p>
      ${recap([...clientRows(client), ...resaRows(resa)])}`
    )
  );
}

// 8. Suppression d'une réservation par l'admin → utilisateur
export async function sendResaDeletedUser({
  to,
  prenom,
  resa,
}: {
  to: string;
  prenom: string;
  resa: ResaSnapshot;
}) {
  await send({
    to,
    subject: "Réservation annulée — Julien C DJ",
    html: template(
      "Réservation annulée",
      `${greeting(prenom)}
      <p>Votre réservation a été <strong style="color:#ff6478;">annulée</strong> par Julien. N'hésitez pas à le contacter pour plus d'informations ou pour choisir une autre date.</p>
      ${recap(resaRows(resa))}`
    ),
  });
}

// 9. Suppression du compte → utilisateur
export async function sendAccountDeleted({ to, prenom }: { to: string; prenom: string }) {
  await send({
    to,
    subject: "Votre compte a été supprimé — Julien C DJ",
    html: template(
      "Compte supprimé",
      `${greeting(prenom)}
      <p>Votre compte a bien été supprimé, ainsi que vos réservations et vos avis. Aucune donnée personnelle vous concernant n'est conservée sur le site.</p>
      <p style="color:rgba(140,120,200,0.6);font-size:12px;margin-top:24px;">Si vous n'êtes pas à l'origine de cette suppression, répondez à cet email ou contactez Julien à ${SITE.email}.</p>`
    ),
  });
}

// 10. Suppression d'un compte qui avait des réservations → DJ
export async function sendAccountDeletedDJ({
  client,
  reservations,
}: {
  client: Client;
  reservations: (ResaSnapshot & { statut: string })[];
}) {
  if (reservations.length === 0) return;

  const plural = reservations.length > 1;
  await sendToDJ(
    client,
    `Compte supprimé — ${plural ? `${reservations.length} réservations annulées` : "1 réservation annulée"} (${fullName(client)})`,
    template(
      "Compte client supprimé",
      `<p>Un client a supprimé son compte. ${plural ? "Ses réservations ont été supprimées" : "Sa réservation a été supprimée"} et ${plural ? "les dates sont" : "la date est"} de nouveau ${plural ? "disponibles" : "disponible"} dans le calendrier.</p>
      ${recap(clientRows(client))}
      ${reservations
        .map((r) =>
          recap([
            { label: "Prestation", value: esc(r.prestation) },
            { label: "Date", value: esc(r.date) },
            { label: "Statut", value: esc(r.statut) },
            ...(r.info ? [{ label: "Infos", value: esc(r.info) }] : []),
          ])
        )
        .join("")}`
    )
  );
}
