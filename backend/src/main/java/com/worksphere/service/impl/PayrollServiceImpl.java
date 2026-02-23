package com.worksphere.service.impl;

import com.worksphere.model.Payroll;
import com.worksphere.repository.PayrollRepository;
import com.worksphere.service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PayrollServiceImpl implements PayrollService {

    @Autowired
    private PayrollRepository payrollRepository;

    @Override
    public Payroll createPayroll(Payroll payroll) {
        if (payroll.getStatus() == null) {
            payroll.setStatus("Pending");
        }
        return payrollRepository.save(payroll);
    }

    @Override
    public Optional<Payroll> getPayrollById(String id) {
        return payrollRepository.findById(id);
    }

    @Override
    public List<Payroll> getAllPayrolls() {
        return payrollRepository.findAll();
    }

    @Override
    public List<Payroll> getPayrollsByUserId(String userId) {
        return payrollRepository.findByUserIdOrderByMonthDesc(userId);
    }

    @Override
    public Payroll updatePayroll(String id, Payroll payroll) {
        Optional<Payroll> existingPayroll = payrollRepository.findById(id);
        if (existingPayroll.isPresent()) {
            Payroll updated = existingPayroll.get();
            updated.setUserId(payroll.getUserId());
            updated.setMonth(payroll.getMonth());
            updated.setGrossSalary(payroll.getGrossSalary());
            updated.setNetSalary(payroll.getNetSalary());
            updated.setTaxDeductions(payroll.getTaxDeductions());
            updated.setBonuses(payroll.getBonuses());
            updated.setIncentives(payroll.getIncentives());
            updated.setStatus(payroll.getStatus());
            updated.setPaymentDate(payroll.getPaymentDate());
            return payrollRepository.save(updated);
        }
        throw new RuntimeException("Payroll not found with id: " + id);
    }

    @Override
    public void deletePayroll(String id) {
        payrollRepository.deleteById(id);
    }
}
