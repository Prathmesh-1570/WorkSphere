export const PLAN_IDS = /** @type {const} */ ({
  ALL_IN_ONE: 'all-in-one',
  SCHEDULING: 'scheduling',
  PAYROLL: 'payroll',
  HR: 'hr'
})

export const PLAN_LABELS = {
  [PLAN_IDS.ALL_IN_ONE]: 'All-in-One',
  [PLAN_IDS.SCHEDULING]: 'Scheduling',
  [PLAN_IDS.PAYROLL]: 'Payroll',
  [PLAN_IDS.HR]: 'HR'
}

export const DASH_MODULES = /** @type {const} */ ({
  OVERVIEW: 'overview',
  EMPLOYEES: 'employees',
  REPORTS: 'reports',
  SETTINGS: 'settings',
  ANALYTICS: 'analytics',

  // Scheduling
  SCHEDULING_DASHBOARD: 'scheduling-dashboard',
  SCHEDULE_CALENDAR: 'schedule-calendar',
  SHIFTS: 'shifts',
  AVAILABILITY: 'availability',

  // Payroll
  PAYROLL_DASHBOARD: 'payroll-dashboard',
  PAYROLL_RUNS: 'payroll-runs',
  APPROVALS: 'approvals',
  PAYSLIPS: 'payslips',
  TAXES: 'taxes',
  EMPLOYEE_SALARY: 'employee-salary',

  // HR
  HR_DASHBOARD: 'hr-dashboard',
  ATTENDANCE: 'attendance',
  LEAVE: 'leave',
  RECRUITMENT: 'recruitment',
  PERFORMANCE: 'performance'
})

export const PLAN_ALLOWED_MODULES = {
  [PLAN_IDS.ALL_IN_ONE]: [
    DASH_MODULES.OVERVIEW,
    DASH_MODULES.EMPLOYEES,
    DASH_MODULES.SCHEDULING_DASHBOARD,
    DASH_MODULES.SCHEDULE_CALENDAR,
    DASH_MODULES.SHIFTS,
    DASH_MODULES.AVAILABILITY,
    DASH_MODULES.PAYROLL_DASHBOARD,
    DASH_MODULES.PAYROLL_RUNS,
    DASH_MODULES.APPROVALS,
    DASH_MODULES.PAYSLIPS,
    DASH_MODULES.EMPLOYEE_SALARY,
    DASH_MODULES.TAXES,
    DASH_MODULES.HR_DASHBOARD,
    DASH_MODULES.ATTENDANCE,
    DASH_MODULES.LEAVE,
    DASH_MODULES.RECRUITMENT,
    DASH_MODULES.PERFORMANCE,
    DASH_MODULES.REPORTS,
    DASH_MODULES.ANALYTICS,
    DASH_MODULES.SETTINGS
  ],
  [PLAN_IDS.SCHEDULING]: [
    DASH_MODULES.SCHEDULING_DASHBOARD,
    DASH_MODULES.SCHEDULE_CALENDAR,
    DASH_MODULES.SHIFTS,
    DASH_MODULES.EMPLOYEES,
    DASH_MODULES.AVAILABILITY,
    DASH_MODULES.REPORTS,
    DASH_MODULES.SETTINGS
  ],
  [PLAN_IDS.PAYROLL]: [
    DASH_MODULES.PAYROLL_DASHBOARD,
    DASH_MODULES.PAYROLL_RUNS,
    DASH_MODULES.APPROVALS,
    DASH_MODULES.PAYSLIPS,
    DASH_MODULES.EMPLOYEE_SALARY,
    DASH_MODULES.TAXES,
    DASH_MODULES.REPORTS,
    DASH_MODULES.SETTINGS
  ],
  [PLAN_IDS.HR]: [
    DASH_MODULES.HR_DASHBOARD,
    DASH_MODULES.EMPLOYEES,
    DASH_MODULES.ATTENDANCE,
    DASH_MODULES.LEAVE,
    DASH_MODULES.RECRUITMENT,
    DASH_MODULES.PERFORMANCE,
    DASH_MODULES.REPORTS,
    DASH_MODULES.SETTINGS
  ]
}

export function normalizePlan(plan) {
  const raw = String(plan || '').toLowerCase()
  if (raw === PLAN_IDS.ALL_IN_ONE) return PLAN_IDS.ALL_IN_ONE
  if (raw === PLAN_IDS.SCHEDULING) return PLAN_IDS.SCHEDULING
  if (raw === PLAN_IDS.PAYROLL) return PLAN_IDS.PAYROLL
  if (raw === PLAN_IDS.HR) return PLAN_IDS.HR
  return PLAN_IDS.ALL_IN_ONE
}

export function isModuleAllowed(plan, moduleId) {
  const normalized = normalizePlan(plan)
  const allowed = PLAN_ALLOWED_MODULES[normalized] || PLAN_ALLOWED_MODULES[PLAN_IDS.ALL_IN_ONE]
  return allowed.includes(moduleId)
}

export function getPlanHomePath(plan) {
  const normalized = normalizePlan(plan)
  if (normalized === PLAN_IDS.SCHEDULING) return '/dash/scheduling'
  if (normalized === PLAN_IDS.PAYROLL) return '/dash/payroll'
  if (normalized === PLAN_IDS.HR) return '/dash/hr'
  return '/dash/overview'
}

export function shouldCompleteOnboarding(user) {
  if (!user) return false
  const role = String(user.role || '').toLowerCase()
  if (role.includes('admin') || role.includes('manager') || role.includes('employee')) {
    return false
  }
  return !Boolean(user.onboardingCompleted)
}

export function getPostLoginPath(user) {
  if (shouldCompleteOnboarding(user)) return '/onboarding'
  return getPlanHomePath(user?.plan)
}

export function getUpgradeCopy({ fromPlan, lockedModuleLabel }) {
  const planLabel = PLAN_LABELS[normalizePlan(fromPlan)] || 'your current plan'
  return {
    title: `${lockedModuleLabel} is locked`,
    subtitle: `Your ${planLabel} plan doesn’t include this module.`,
    bullets: [
      'Unlock the full dashboard experience for your team',
      'Keep data synced across scheduling, payroll, and HR',
      'Get advanced analytics and export-ready reports'
    ]
  }
}

