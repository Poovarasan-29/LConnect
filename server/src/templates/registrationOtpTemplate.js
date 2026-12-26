export const buildRegistrationOtpTemplate = ({ otp, expiresMinutes = 10 }) => {
  const subject = 'Verify your LConnect email';
  const text = [
    'Welcome to LConnect!',
    '',
    `Your verification code is: ${otp}`,
    `This code expires in ${expiresMinutes} minutes.`,
    '',
    'If you did not request this code, you can safely ignore this email.',
    '',
    '— The LConnect Team',
  ].join('\n');

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; background:#f8fafc; padding:32px 16px; color:#0f172a;">
      <div style="max-width:520px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:28px;">
        <h2 style="margin:0 0 12px; font-size:20px; color:#312e81;">Verify your email</h2>
        <p style="font-size:14px; line-height:1.6;">Use this one-time code to complete your LConnect registration:</p>
        <p style="margin:22px 0; font-size:32px; font-weight:700; letter-spacing:8px; color:#4f46e5;">${otp}</p>
        <p style="font-size:13px; color:#64748b;">The code expires in ${expiresMinutes} minutes. Never share it with anyone.</p>
      </div>
    </div>
  `;

  return { subject, text, html };
};
