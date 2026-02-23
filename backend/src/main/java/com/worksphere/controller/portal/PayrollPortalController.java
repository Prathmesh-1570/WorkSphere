package com.worksphere.controller.portal;

import com.worksphere.entity.PayrollRecord;
import com.worksphere.repository.PayrollRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payroll")
@RequiredArgsConstructor
public class PayrollPortalController {

    private final PayrollRecordRepository payrollRecordRepository;

    @GetMapping("/my-salary")
    public List<PayrollRecord> mySalary(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return payrollRecordRepository.findByEmployeeIdOrderByMonthDesc(userId);
    }

    @GetMapping("/payslip/{month}")
    public Map<String, String> downloadPayslip(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String month
    ) {
        PortalAccessGuard.validateToken(authorization);
        PayrollRecord payrollRecord = payrollRecordRepository.findByEmployeeIdAndMonth(userId, month)
                .orElse(PayrollRecord.builder().month(month).payslipUrl("/payslips/" + userId + "-" + month + ".pdf").build());

        return Map.of("month", month, "payslipUrl", payrollRecord.getPayslipUrl());
    }
}
