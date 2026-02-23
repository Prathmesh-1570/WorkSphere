export async function sendEmail({ to, subject, body }) {
  const safeTo = Array.isArray(to) ? to.join(',') : String(to || '')
  const mailtoUrl = `mailto:${encodeURIComponent(safeTo)}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`
  window.location.href = mailtoUrl

  return Promise.resolve({
    ok: true,
    channel: 'mailto',
    to: safeTo,
    subject: subject || ''
  })
}

export function makeRoleBroadcastTemplate(role) {
  const normalizedRole = String(role || 'EMPLOYEE').toUpperCase()
  if (normalizedRole === 'ADMIN') {
    return {
      to: 'all@worksphere.local',
      subject: 'WorkSphere Admin Update',
      body: 'Hello team,\n\nPlease review this week\'s workforce KPIs, risk alerts, and approvals.\n\nRegards,\nAdmin'
    }
  }
  if (normalizedRole === 'MANAGER') {
    return {
      to: 'team@worksphere.local',
      subject: 'Manager Team Update',
      body: 'Hello team,\n\nPlease confirm your schedule, pending tasks, and weekly targets.\n\nRegards,\nManager'
    }
  }
  return {
    to: 'manager@worksphere.local',
    subject: 'Employee Update',
    body: 'Hello Manager,\n\nPlease find my status update for today.\n\nRegards,\nEmployee'
  }
}
