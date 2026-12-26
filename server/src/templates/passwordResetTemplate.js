export const buildPasswordResetTemplate = ({ fullName, resetUrl, expiresMinutes = 15 }) => {
  const safeName = String(fullName || 'Learner').replace(/[<>]/g, '');

  const subject = 'Reset your LConnect password';

  const text = [
    `Hi ${safeName},`,
    '',
    'We received a request to reset your LConnect password.',
    `Use the link below within ${expiresMinutes} minutes to set a new password:`,
    resetUrl,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
    '',
    '— The LConnect Team',
  ].join('\n');

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background:#f8fafc; padding:32px 16px; color:#0f172a;">
      <div style="max-width:520px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:28px;">
        <h2 style="margin:0 0 12px; font-size:20px; color:#312e81;">LConnect — Password Reset</h2>
        <p style="margin:0 0 16px; font-size:14px; line-height:1.6;">Hi ${safeName},</p>
        <p style="margin:0 0 20px; font-size:14px; line-height:1.6;">
          We received a request to reset your password. Click the button below to choose a new password.
          This link will expire in <strong>${expiresMinutes} minutes</strong> and can only be used once.
        </p>
        <a href="${resetUrl}"
           style="display:inline-block; background:#4f46e5; color:#ffffff; text-decoration:none; padding:12px 22px; border-radius:10px; font-size:14px; font-weight:600;">
          Reset Password
        </a>
        <p style="margin:24px 0 8px; font-size:12px; color:#64748b;">
          If the button does not work, copy and paste this link into your browser:
        </p>
        <p style="margin:0 0 20px; font-size:12px; color:#4f46e5; word-break:break-all;">${resetUrl}</p>
        <hr style="border:none; border-top:1px solid #e2e8f0; margin:20px 0;" />
        <p style="margin:0; font-size:12px; color:#64748b;">
          If you didn&apos;t request this email, no changes were made to your account.
        </p>
      </div>
    </div>
  `;

  return { subject, text, html };
};
