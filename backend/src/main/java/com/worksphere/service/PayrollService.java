package com.worksphere.service;

import com.worksphere.model.Payroll;
import java.util.List;
import java.util.Optional;

public interface PayrollService {
    Payroll createPayroll(Payroll payroll);
    Optional<Payroll> getPayrollById(String id);
    List<Payroll> getAllPayrolls();
    List<Payroll> getPayrollsByUserId(String userId);
    Payroll updatePayroll(String id, Payroll payroll);
    void deletePayroll(String id);
}
