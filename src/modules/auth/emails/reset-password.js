/**
 * Builds email payload for password reset flow.
 */
export function buildResetPasswordPayload({ email, name, token, appBaseUrl }) {
  const resetUrl = appBaseUrl
    ? `${appBaseUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token)}`
    : ''

  return {
    to: email,
    subject: 'Restablecer contraseña',
    text: resetUrl
      ? `Hola ${name}, restablece tu contraseña aquí: ${resetUrl}`
      : `Hola ${name}, tu token de reseteo es: ${token}`,
    html: resetUrl
      ? `<p>Hola <strong>${name}</strong>, restablece tu contraseña <a href="${resetUrl}">aquí</a>.</p>`
      : `<p>Hola <strong>${name}</strong>, tu token de reseteo es: <code>${token}</code></p>`,
  }
}
