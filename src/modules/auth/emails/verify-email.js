/**
 * Builds email payload for account email verification.
 */
export function buildVerifyEmailPayload({ email, name, token, appBaseUrl }) {
  const verifyUrl = appBaseUrl
    ? `${appBaseUrl.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}`
    : ''

  return {
    to: email,
    subject: 'Confirma tu cuenta',
    text: verifyUrl
      ? `Hola ${name}, confirma tu cuenta aquí: ${verifyUrl}`
      : `Hola ${name}, tu código de verificación es: ${token}`,
    html: verifyUrl
      ? `<p>Hola <strong>${name}</strong>, confirma tu cuenta <a href="${verifyUrl}">aquí</a>.</p>`
      : `<p>Hola <strong>${name}</strong>, tu código de verificación es: <code>${token}</code></p>`,
  }
}
