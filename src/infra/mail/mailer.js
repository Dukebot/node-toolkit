import nodemailer from 'nodemailer'

/**
 * Mailer service built on top of Nodemailer.
 *
 * Typical usage:
 *   const mailer = new Mailer({ host, port, secure, authUser, authPass, from })
 *   await mailer.verifyConnection()
 *   await mailer.send({ to, subject, text, html })
 */
export class Mailer {
  /**
   * @param {Object} [options]
   * @param {string} [options.host='localhost'] - SMTP host.
   * @param {number} [options.port=587] - SMTP port.
   * @param {boolean} [options.secure=false] - Use TLS from connection start.
   * @param {string} [options.authUser] - SMTP username.
   * @param {string} [options.authPass] - SMTP password.
   * @param {string} [options.from='No Reply <no-reply@localhost>'] - Default sender.
   */
  constructor({
    host = 'localhost',
    port = 587,
    secure = false,
    authUser,
    authPass,
    from = 'No Reply <no-reply@localhost>',
  } = {}) {
    // Default sender applied to every outgoing message.
    this.from = from

    // Nodemailer transport is the low-level SMTP client.
    this.transport = nodemailer.createTransport({
      host,
      port,
      secure,
      // Auth is optional (e.g. local Mailhog/Mailpit).
      auth: (authUser && authPass) ? { user: authUser, pass: authPass } : undefined,
    })
  }

  /**
   * Sends an email using the configured transport.
   *
   * @param {Object} payload
   * @param {string|string[]} payload.to
   * @param {string} payload.subject
   * @param {string} [payload.html]
   * @param {string} [payload.text]
   * @returns {Promise<import('nodemailer/lib/smtp-transport').SentMessageInfo>}
   */
  async send({ to, subject, html, text }) {
    return this.transport.sendMail({ from: this.from, to, subject, html, text })
  }

  /**
   * Verifies SMTP connectivity and credentials (when provided).
   * Useful at startup/health checks.
   */
  async verifyConnection() {
    return this.transport.verify()
  }
}
