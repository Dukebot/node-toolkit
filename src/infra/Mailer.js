import nodemailer from 'nodemailer'

export class Mailer {
  constructor(options = {}) {
    const { transport, defaults = {} } = options

    if (!transport) {
      throw new Error('Mailer requires a transport configuration')
    }

    this.defaults = defaults
    this.transporter = nodemailer.createTransport(transport)
  }

  async verify() {
    return this.transporter.verify()
  }

  async send(payload = {}) {
    const message = {
      ...this.defaults,
      ...payload
    }

    return this.transporter.sendMail(message)
  }
}
