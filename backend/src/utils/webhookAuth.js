export function webhookUrl(value, requireHttps) {
  if (!value) return undefined
  const url = new URL(value)
  if (url.hostname === 'n8n.example.com') return undefined
  if (requireHttps && url.protocol !== 'https:') {
    throw new Error('Authenticated production webhooks must use HTTPS')
  }
  return value
}

export function webhookOptions(secret, options) {
  if (!secret) return options
  // A custom authentication header must never follow a redirect to a different host.
  return {
    ...options,
    redirect: 'error',
    headers: { ...options.headers, 'X-Webhook-Secret': secret },
  }
}
