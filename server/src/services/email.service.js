import nodemailer from 'nodemailer';

const createTransporter = () => {
  if (process.env.NODE_ENV === 'test') return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
};

const transporter = createTransporter();

export const sendVerificationEmail = async (to, name, token) => {
  if (!transporter) return;
  const url = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject: 'Verify your HireFlow account',
    html: `<h2>Hi ${name}</h2><p>Click <a href="${url}">here</a> to verify your account.</p>`,
  });
};

export const sendPasswordResetEmail = async (to, name, token) => {
  if (!transporter) return;
  const url = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject: 'Reset your HireFlow password',
    html: `<h2>Hi ${name}</h2><p>Click <a href="${url}">here</a> to reset your password. Link expires in 1 hour.</p>`,
  });
};

export const sendApplicationConfirmation = async (to, name, jobTitle, company) => {
  if (!transporter) return;
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to,
    subject: `Application received — ${jobTitle} at ${company}`,
    html: `<h2>Hi ${name}</h2><p>Your application for <strong>${jobTitle}</strong> at <strong>${company}</strong> has been received. We'll be in touch!</p>`,
  });
};
