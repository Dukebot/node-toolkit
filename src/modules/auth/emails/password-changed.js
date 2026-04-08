/**
 * Builds email payload for password changed notification.
 */
export function buildPasswordChangedPayload({ email, name, appBaseUrl }) {
  const securityUrl = appBaseUrl ? `${appBaseUrl.replace(/\/$/, '')}/security` : ''

  return {
    to: email,
    subject: 'Tu contraseña ha sido actualizada',
    text: securityUrl
      ? `Hola ${name}, tu contraseña ha sido actualizada. Si no fuiste tú, revisa la seguridad de tu cuenta: ${securityUrl}`
      : `Hola ${name}, tu contraseña ha sido actualizada. Si no fuiste tú, contacta con soporte de inmediato.`,
    html: securityUrl
      ? `<p>Hola <strong>${name}</strong>, tu contraseña ha sido actualizada.</p><p>Si no fuiste tú, revisa la seguridad de tu cuenta <a href="${securityUrl}">aquí</a>.</p>`
      : `<p>Hola <strong>${name}</strong>, tu contraseña ha sido actualizada.</p><p>Si no fuiste tú, contacta con soporte de inmediato.</p>`,
  }
}
