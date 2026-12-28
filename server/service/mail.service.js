import transporter from "../utils/mailer.js";

export const sendEmail = async ({
  to,
  subject,
  html,
}) => {
  if (!to || !subject || !html) {
    throw new Error("Recipient, subject and HTML are required");
  }

  const info = await transporter.sendMail({
    from: `"Film Zone" <${ process.env.MAIL_USER }>`,
    to,
    subject,
    html,
  });

  return info;
};
