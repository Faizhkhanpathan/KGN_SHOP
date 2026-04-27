// server/utils/sendEmail.js
import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  try {
    // We use ethereal or standard smtp based on env
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: '"KGN Agriculture" <support@kgnagriculture.com>',
      to: options.email,
      subject: options.subject,
      text: options.message,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email mock logged. Message sent: %s`, info.messageId);
    console.log(`Preview URL: %s`, nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error(`Error sending email: ${error}`);
  }
};

export default sendEmail;
