const nodemailer = require('nodemailer');

const sendEmail = async (to, subject, text) => {
  let transporter;

  if (process.env.SMTP_HOST) {
    // use configured SMTP server
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // use ethereal for dev/testing
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('Using Ethereal Mail (dev mode)');
  }

  const info = await transporter.sendMail({
    from: '"KraftCal" <no-reply@kraftcal.com>',
    to,
    subject,
    text,
    html: `<b>${text}</b>`,
  });

  console.log('Email sent:', info.messageId);
  console.log('Preview:', nodemailer.getTestMessageUrl(info));

  return info;
};

module.exports = sendEmail;
