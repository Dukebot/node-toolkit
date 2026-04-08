import {
  SMTP_FROM,
  SMTP_HOST,
  SMTP_PASS,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER,
} from '#config'

import { Mailer } from './mailer.js'

/**
 * Global mailer instance for the application.
 *
 * This file is the composition root for the mail module:
 * - Reads SMTP settings from app configuration
 * - Creates a single reusable Mailer instance
 * - Exports that instance for the rest of the app
 */
export const mailer = new Mailer({
  // SMTP transport connection
  host: SMTP_HOST,
  port: Number(SMTP_PORT),
  secure: SMTP_SECURE,

  // SMTP authentication
  authUser: SMTP_USER,
  authPass: SMTP_PASS,

  // Default sender used in outgoing emails
  from: SMTP_FROM,
})