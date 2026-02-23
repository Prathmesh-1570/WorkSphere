import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Input from '../common/Input'
import { useAuth } from '../../hooks/useAuth'
import { getPlanHomePath, normalizePlan, PLAN_LABELS, PLAN_IDS } from '../../utils/plan'
import { moduleConfigDefaults, onboardingMeta } from '../../services/mockData'

const stepLabels = ['Company Setup', 'Organization', 'Employees', 'Modules', 'Complete']

const emptyEmployee = {
  name: '',
  email: '',
  role: '',
  department: '',
  joiningDate: '',
  salary: ''
}

function OnboardingWizard() {
  const navigate = useNavigate()
  const { auth, completeOnboarding } = useAuth()

  const plan = normalizePlan(auth?.subscriptionPlan || auth?.user?.plan || 'all-in-one')

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [employeeDraft, setEmployeeDraft] = useState(emptyEmployee)
  const [companySetup, setCompanySetup] = useState({
    companyName: auth?.user?.companyName || '',
    industry: onboardingMeta.industries[0],
    teamSize: onboardingMeta.teamSizes[2],
    location: '',
    workingHours: onboardingMeta.workingHours[1]
  })
  const [organization, setOrganization] = useState({
    departments: 'Operations, HR, IT, Finance',
    jobRoles: 'Manager, Specialist, Associate',
    leavePolicy: '20 annual leaves, 10 sick leaves',
    attendancePolicy: 'Biometric + remote check-in enabled'
  })
  const [employees, setEmployees] = useState([])
  const [moduleConfig, setModuleConfig] = useState(moduleConfigDefaults)

  const showHR = plan === PLAN_IDS.HR || plan === PLAN_IDS.ALL_IN_ONE
  const showPayroll = plan === PLAN_IDS.PAYROLL || plan === PLAN_IDS.ALL_IN_ONE
  const showScheduling = plan === PLAN_IDS.SCHEDULING || plan === PLAN_IDS.ALL_IN_ONE

  const enabledModules = useMemo(() => {
    const items = []
    if (showHR) items.push('HR')
    if (showPayroll) items.push('Payroll')
    if (showScheduling) items.push('Scheduling')
    return items
  }, [showHR, showPayroll, showScheduling])

  const onCompanyChange = (event) => {
    const { name, value } = event.target
    setCompanySetup((prev) => ({ ...prev, [name]: value }))
  }

  const onOrgChange = (event) => {
    const { name, value } = event.target
    setOrganization((prev) => ({ ...prev, [name]: value }))
  }

  const onDraftChange = (event) => {
    const { name, value } = event.target
    setEmployeeDraft((prev) => ({ ...prev, [name]: value }))
  }

  const onModuleChange = (moduleKey, field) => (event) => {
    const { value } = event.target
    setModuleConfig((prev) => ({
      ...prev,
      [moduleKey]: {
        ...(prev[moduleKey] || {}),
        [field]: value
      }
    }))
  }

  const addEmployee = () => {
    if (!employeeDraft.name || !employeeDraft.email || !employeeDraft.role || !employeeDraft.department || !employeeDraft.joiningDate) {
      setError('Employee Name, Email, Role, Department, and Joining Date are required.')
      return
    }

    const nextEmployee = {
      ...employeeDraft,
      id: Date.now()
    }

    setEmployees((prev) => [...prev, nextEmployee])
    setEmployeeDraft(emptyEmployee)
    setError('')
  }

  const validateStep = () => {
    if (step === 1) {
      const hasMissing = Object.values(companySetup).some((value) => !String(value || '').trim())
      if (hasMissing) return 'Please complete all company setup fields.'
    }

    if (step === 2) {
      if (!organization.departments.trim() || !organization.jobRoles.trim()) {
        return 'Please add at least departments and job roles.'
      }
    }

    if (step === 3 && employees.length === 0) {
      return 'Please add at least one employee to continue.'
    }

    if (step === 4) {
      if (showHR && (!moduleConfig.hr.leaveTypes.trim() || !moduleConfig.hr.attendanceRules.trim())) {
        return 'Please complete HR module settings.'
      }

      if (
        showPayroll &&
        (!moduleConfig.payroll.salaryComponents.trim() || !moduleConfig.payroll.taxes.trim() || !moduleConfig.payroll.paymentCycle.trim())
      ) {
        return 'Please complete Payroll module settings.'
      }

      if (
        showScheduling &&
        (!moduleConfig.scheduling.shifts.trim() || !moduleConfig.scheduling.workingHours.trim() || !moduleConfig.scheduling.availabilityRules.trim())
      ) {
        return 'Please complete Scheduling module settings.'
      }
    }

    return ''
  }

  const nextStep = () => {
    const validationError = validateStep()
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setStep((prev) => Math.min(prev + 1, 5))
  }

  const previousStep = () => {
    setError('')
    setStep((prev) => Math.max(prev - 1, 1))
  }

  const finalizeSetup = () => {
    const validationError = validateStep()
    if (validationError) {
      setError(validationError)
      return
    }

    const payload = {
      companySetup,
      organization,
      employees,
      moduleConfig: {
        hr: showHR ? moduleConfig.hr : null,
        payroll: showPayroll ? moduleConfig.payroll : null,
        scheduling: showScheduling ? moduleConfig.scheduling : null
      },
      enabledModules
    }

    completeOnboarding(payload)
    setStep(5)
    setError('')
  }

  const goToDashboard = () => {
    navigate(getPlanHomePath(plan), { replace: true })
  }

  return (
    <section className="onb-wrapper">
      <header className="onb-header">
        <div>
          <h1>Welcome to WorkSphere</h1>
          <p>
            Set up your <strong>{PLAN_LABELS[plan]}</strong> workspace in a few steps.
          </p>
        </div>
        <div className="onb-step-pill">
          Step {step} of {stepLabels.length}
        </div>
      </header>

      <div className="onb-progress">
        {stepLabels.map((label, index) => {
          const stepNumber = index + 1
          const status = stepNumber === step ? 'active' : stepNumber < step ? 'done' : ''
          return (
            <div key={label} className={`onb-progress-item ${status}`.trim()}>
              <span className="onb-progress-index">{stepNumber}</span>
              <span className="onb-progress-label">{label}</span>
            </div>
          )
        })}
      </div>

      <div className="onb-card">
        {step === 1 && (
          <div className="onb-section">
            <h2>Company Setup</h2>
            <p>Tell us about your organization.</p>
            <div className="onb-grid onb-grid-2">
              <Input label="Company name" name="companyName" value={companySetup.companyName} onChange={onCompanyChange} />
              <Input
                label="Industry"
                name="industry"
                as="select"
                value={companySetup.industry}
                onChange={onCompanyChange}
                options={onboardingMeta.industries.map((item) => ({ label: item, value: item }))}
              />
              <Input
                label="Team size"
                name="teamSize"
                as="select"
                value={companySetup.teamSize}
                onChange={onCompanyChange}
                options={onboardingMeta.teamSizes.map((item) => ({ label: item, value: item }))}
              />
              <Input label="Location" name="location" value={companySetup.location} onChange={onCompanyChange} />
              <Input
                label="Working hours"
                name="workingHours"
                as="select"
                value={companySetup.workingHours}
                onChange={onCompanyChange}
                options={onboardingMeta.workingHours.map((item) => ({ label: item, value: item }))}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="onb-section">
            <h2>Organization Structure</h2>
            <p>Define teams, roles, and policy rules.</p>
            <div className="onb-grid">
              <Input
                label="Departments"
                name="departments"
                as="textarea"
                value={organization.departments}
                onChange={onOrgChange}
                placeholder="Operations, HR, IT"
                rows={3}
              />
              <Input
                label="Job roles"
                name="jobRoles"
                as="textarea"
                value={organization.jobRoles}
                onChange={onOrgChange}
                placeholder="Manager, Recruiter, Analyst"
                rows={3}
              />
              <Input
                label="Leave policy"
                name="leavePolicy"
                as="textarea"
                value={organization.leavePolicy}
                onChange={onOrgChange}
                rows={3}
              />
              <Input
                label="Attendance policy"
                name="attendancePolicy"
                as="textarea"
                value={organization.attendancePolicy}
                onChange={onOrgChange}
                rows={3}
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onb-section">
            <h2>Add Employees</h2>
            <p>Add employees to start using your modules.</p>

            <div className="onb-grid onb-grid-3">
              <Input label="Name" name="name" value={employeeDraft.name} onChange={onDraftChange} />
              <Input label="Email" name="email" type="email" value={employeeDraft.email} onChange={onDraftChange} />
              <Input label="Role" name="role" value={employeeDraft.role} onChange={onDraftChange} />
              <Input label="Department" name="department" value={employeeDraft.department} onChange={onDraftChange} />
              <Input label="Joining date" name="joiningDate" type="date" value={employeeDraft.joiningDate} onChange={onDraftChange} />
              <Input label="Salary (optional)" name="salary" type="number" value={employeeDraft.salary} onChange={onDraftChange} />
            </div>

            <div className="onb-actions-inline">
              <button type="button" className="dash-btn dash-btn-secondary" onClick={addEmployee}>
                Add employee
              </button>
              <span>{employees.length} employee(s) added</span>
            </div>

            {employees.length > 0 && (
              <div className="onb-table-wrap">
                <table className="onb-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Joining</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((employee) => (
                      <tr key={employee.id}>
                        <td>{employee.name}</td>
                        <td>{employee.email}</td>
                        <td>{employee.role}</td>
                        <td>{employee.department}</td>
                        <td>{employee.joiningDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="onb-section">
            <h2>Module Configuration</h2>
            <p>Configure modules included in your plan.</p>

            <div className="onb-modules-row">
              {enabledModules.map((item) => (
                <span className="onb-module-chip" key={item}>
                  {item}
                </span>
              ))}
            </div>

            {showHR && (
              <div className="onb-module-card">
                <h3>HR Module</h3>
                <div className="onb-grid">
                  <Input
                    label="Leave types"
                    as="textarea"
                    value={moduleConfig.hr.leaveTypes}
                    onChange={onModuleChange('hr', 'leaveTypes')}
                    rows={3}
                  />
                  <Input
                    label="Attendance rules"
                    as="textarea"
                    value={moduleConfig.hr.attendanceRules}
                    onChange={onModuleChange('hr', 'attendanceRules')}
                    rows={3}
                  />
                </div>
              </div>
            )}

            {showPayroll && (
              <div className="onb-module-card">
                <h3>Payroll Module</h3>
                <div className="onb-grid onb-grid-2">
                  <Input
                    label="Salary components"
                    as="textarea"
                    value={moduleConfig.payroll.salaryComponents}
                    onChange={onModuleChange('payroll', 'salaryComponents')}
                    rows={3}
                  />
                  <Input
                    label="Taxes"
                    as="textarea"
                    value={moduleConfig.payroll.taxes}
                    onChange={onModuleChange('payroll', 'taxes')}
                    rows={3}
                  />
                  <Input
                    label="Payment cycle"
                    as="select"
                    value={moduleConfig.payroll.paymentCycle}
                    onChange={onModuleChange('payroll', 'paymentCycle')}
                    options={onboardingMeta.paymentCycles.map((item) => ({ label: item, value: item }))}
                  />
                </div>
              </div>
            )}

            {showScheduling && (
              <div className="onb-module-card">
                <h3>Scheduling Module</h3>
                <div className="onb-grid onb-grid-2">
                  <Input
                    label="Shifts"
                    as="textarea"
                    value={moduleConfig.scheduling.shifts}
                    onChange={onModuleChange('scheduling', 'shifts')}
                    rows={3}
                  />
                  <Input
                    label="Working hours"
                    as="textarea"
                    value={moduleConfig.scheduling.workingHours}
                    onChange={onModuleChange('scheduling', 'workingHours')}
                    rows={3}
                  />
                  <Input
                    label="Availability rules"
                    as="textarea"
                    value={moduleConfig.scheduling.availabilityRules}
                    onChange={onModuleChange('scheduling', 'availabilityRules')}
                    rows={3}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="onb-section onb-complete">
            <h2>Setup Complete</h2>
            <p>
              Your workspace is ready. Modules enabled for your plan: <strong>{enabledModules.join(', ')}</strong>.
            </p>
            <button type="button" className="dash-btn dash-btn-primary" onClick={goToDashboard}>
              Go to dashboard
            </button>
          </div>
        )}

        {error ? <p className="onb-error">{error}</p> : null}

        {step < 5 && (
          <footer className="onb-footer">
            <button type="button" className="dash-btn dash-btn-secondary" onClick={previousStep} disabled={step === 1}>
              Back
            </button>

            {step < 4 ? (
              <button type="button" className="dash-btn dash-btn-primary" onClick={nextStep}>
                Continue
              </button>
            ) : (
              <button type="button" className="dash-btn dash-btn-primary" onClick={finalizeSetup}>
                Complete setup
              </button>
            )}
          </footer>
        )}
      </div>
    </section>
  )
}

export default OnboardingWizard
