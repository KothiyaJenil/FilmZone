function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapFilmZoneLayout({ badgeText, badgeBg, badgeColor, title, bodyHtml }) {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${ esc(title) }</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F8F7FC;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#17151F;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F7FC;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E8E5EF;border-radius:16px;overflow:hidden;">
            <!-- Header -->
            <tr>
              <td style="padding:24px 28px;background:linear-gradient(135deg,#6C3CE9 0%,#5828D6 65%,#E83E8C 100%);">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">
                      FILM <span style="color:#FFC857;">ZONE</span>
                    </td>
                    <td align="right">
                      <span style="display:inline-block;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;background-color:${ badgeBg };color:${ badgeColor };">
                        ${ esc(badgeText) }
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;line-height:1.25;color:#17151F;">
                  ${ esc(title) }
                </h1>
                ${ bodyHtml }
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:18px 28px;background-color:#F3F1FA;border-top:1px solid #E8E5EF;font-size:12px;color:#6B6875;">
                © 2026 FilmZone Technologies Pvt. Ltd. · Support: support@filmzone.in
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

export function theaterApprovedTemplate({
  contactName,
  theatreName,
  city,
  state,
  totalScreens,
  portalUrl,
}) {
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:14.5px;line-height:1.6;color:#17151F;">
      Hi <strong>${ esc(contactName) }</strong>,
    </p>
    <p style="margin:0 0 18px;font-size:14.5px;line-height:1.6;color:#6B6875;">
      Great news! Your theatre application for <strong style="color:#17151F;">${ esc(theatreName) }</strong> has been approved by the FilmZone team. Your account has been upgraded to <strong style="color:#6C3CE9;">Theater Admin</strong>.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8F7FC;border:1px solid #E8E5EF;border-radius:12px;margin-bottom:20px;">
      <tr>
        <td style="padding:14px 16px;font-size:13.5px;color:#17151F;line-height:1.7;">
          <strong>Theatre:</strong> ${ esc(theatreName) }<br />
          <strong>Location:</strong> ${ esc(city) }, ${ esc(state) }<br />
          <strong>Screens:</strong> ${ esc(totalScreens) }
        </td>
      </tr>
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 18px;">
      <tr>
        <td style="border-radius:9px;background-color:#6C3CE9;">
          <a href="${ esc(portalUrl) }" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;">
            Open Theater Admin Portal
          </a>
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13px;line-height:1.5;color:#6B6875;">
      Please sign out and sign back in if your dashboard doesn't appear right away.
    </p>
  `;

  return wrapFilmZoneLayout({
    badgeText: "APPROVED",
    badgeBg: "#E9F8F1",
    badgeColor: "#22A06B",
    title: "Welcome to FilmZone Partners!",
    bodyHtml,
  });
}

export function theaterRejectedTemplate({
  contactName,
  theatreName,
  city,
  state,
  rejectionReason,
}) {
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:14.5px;line-height:1.6;color:#17151F;">
      Hi <strong>${ esc(contactName) }</strong>,
    </p>
    <p style="margin:0 0 16px;font-size:14.5px;line-height:1.6;color:#6B6875;">
      Thank you for applying to list <strong style="color:#17151F;">${ esc(theatreName) }</strong> (${ esc(city) }, ${ esc(state) }) on FilmZone. After review, we could not approve your application at this time.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FDEEEE;border:1px solid #F5BBD6;border-radius:12px;margin-bottom:20px;">
      <tr>
        <td style="padding:14px 16px;font-size:13.5px;color:#842020;line-height:1.6;">
          <strong>Reason:</strong> ${ esc(rejectionReason) }
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13.5px;line-height:1.6;color:#6B6875;">
      Please review the reason above and re-submit your application with updated details. Need help? Reply to this email or contact <strong>support@filmzone.in</strong>.
    </p>
  `;

  return wrapFilmZoneLayout({
    badgeText: "UPDATE",
    badgeBg: "#FDEEEE",
    badgeColor: "#D64545",
    title: "Theatre Application Not Approved",
    bodyHtml,
  });
}

export function theaterSubmittedTemplate({
  contactName,
  theatreName,
  city,
  state,
  totalScreens,
}) {
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:14.5px;line-height:1.6;color:#17151F;">
      Hi <strong>${ esc(contactName) }</strong>,
    </p>
    <p style="margin:0 0 18px;font-size:14.5px;line-height:1.6;color:#6B6875;">
      We received your theatre registration request for <strong style="color:#17151F;">${ esc(theatreName) }</strong>. Our Site Admin team will review your details shortly.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF8E6;border:1px solid #FBE09F;border-radius:12px;margin-bottom:18px;">
      <tr>
        <td style="padding:14px 16px;font-size:13.5px;color:#7A4E00;line-height:1.7;">
          <strong>Status:</strong> Pending Review<br />
          <strong>Location:</strong> ${ esc(city) }, ${ esc(state) }<br />
          <strong>Screens:</strong> ${ esc(totalScreens) }
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13px;line-height:1.5;color:#6B6875;">
      You will receive an email notification as soon as your application is approved or needs updates.
    </p>
  `;

  return wrapFilmZoneLayout({
    badgeText: "PENDING",
    badgeBg: "#FFF8E6",
    badgeColor: "#7A4E00",
    title: "Application Received",
    bodyHtml,
  });
}


export function theaterSuspendedTemplate({
  contactName,
  theatreName,
  city,
  state,
  reason,
}) {
  const bodyHtml = `
    <p style="margin:0 0 14px;font-size:14.5px;line-height:1.6;color:#17151F;">
      Hi <strong>${ esc(contactName) }</strong>,
    </p>
    <p style="margin:0 0 16px;font-size:14.5px;line-height:1.6;color:#6B6875;">
      Your theatre <strong style="color:#17151F;">${ esc(theatreName) }</strong> (${ esc(city) }, ${ esc(state) }) has been temporarily suspended by the FilmZone Site Admin team.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FDEEEE;border:1px solid #F5BBD6;border-radius:12px;margin-bottom:20px;">
      <tr>
        <td style="padding:14px 16px;font-size:13.5px;color:#842020;line-height:1.6;">
          <strong>Reason:</strong> ${ esc(reason) }
        </td>
      </tr>
    </table>

    <p style="margin:0;font-size:13.5px;line-height:1.6;color:#6B6875;">
      While suspended, your theatre will not appear to moviegoers for new bookings. Please contact <strong>support@filmzone.in</strong> to resolve this issue.
    </p>
  `;

  return wrapFilmZoneLayout({
    badgeText: "SUSPENDED",
    badgeBg: "#FDEEEE",
    badgeColor: "#D64545",
    title: "Theatre Temporarily Suspended",
    bodyHtml,
  });
}
