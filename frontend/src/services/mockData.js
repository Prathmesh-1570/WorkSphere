export const dashboardTrend = [
  { month: 'Jan', requests: 38, productivity: 62 },
  { month: 'Feb', requests: 42, productivity: 65 },
  { month: 'Mar', requests: 57, productivity: 71 },
  { month: 'Apr', requests: 49, productivity: 69 },
  { month: 'May', requests: 63, productivity: 76 },
  { month: 'Jun', requests: 55, productivity: 73 }
]

export const workloadSeries = [
  { name: 'Week 1', completed: 20, assigned: 24 },
  { name: 'Week 2', completed: 28, assigned: 30 },
  { name: 'Week 3', completed: 24, assigned: 29 },
  { name: 'Week 4', completed: 32, assigned: 36 }
]

export const departmentPerformance = [
  { department: 'Operations', score: 86 },
  { department: 'HR', score: 78 },
  { department: 'IT', score: 91 },
  { department: 'Finance', score: 74 }
]

export const recentActivity = [
  { id: 701, message: 'Mira assigned 2 new tasks to Operations team', time: '10 minutes ago' },
  { id: 702, message: 'Request #301 moved to In Progress', time: '28 minutes ago' },
  { id: 703, message: 'Payroll team updated staffing plan', time: '1 hour ago' }
]

export const onboardingMeta = {
  industries: ['Technology', 'Healthcare', 'Retail', 'Manufacturing', 'Finance', 'Education'],
  teamSizes: ['1-10', '11-25', '26-50', '51-100', '101-250', '250+'],
  workingHours: ['8:00 AM - 4:00 PM', '9:00 AM - 5:00 PM', '10:00 AM - 6:00 PM', 'Custom'],
  paymentCycles: ['Weekly', 'Bi-Weekly', 'Semi-Monthly', 'Monthly']
}

export const moduleConfigDefaults = {
  hr: {
    leaveTypes: 'Sick Leave, Casual Leave, Vacation, Parental Leave',
    attendanceRules: 'Clock-in grace: 10 minutes; remote check-in enabled'
  },
  payroll: {
    salaryComponents: 'Base Salary, HRA, Bonus, Overtime',
    taxes: 'Federal Tax, State Tax, Social Security',
    paymentCycle: 'Monthly'
  },
  scheduling: {
    shifts: 'Morning, Evening, Night',
    workingHours: '40 hours / week',
    availabilityRules: '2 days weekly off; 12-hour rest between shifts'
  }
}
