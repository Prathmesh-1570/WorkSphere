package com.worksphere.controller.portal;

import com.worksphere.entity.PayrollRecord;
import com.worksphere.model.Payroll;
import com.worksphere.repository.PayrollRecordRepository;
import com.worksphere.repository.UserRepository;
import com.worksphere.service.PayrollComputationService;
import com.worksphere.service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/portal/payroll")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PortalPayrollController {

    @Autowired
    private PayrollService payrollService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PayrollRecordRepository payrollRecordRepository;

    @Autowired
    private PayrollComputationService payrollComputationService;

    @GetMapping("/my-payrolls")
    public ResponseEntity<List<Map<String, Object>>> getMyPayrolls(Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        List<Payroll> legacyPayrolls = payrollService.getPayrollsByUserId(userId);
        List<PayrollRecord> payrollRecords = payrollRecordRepository.findByEmployeeIdOrderByMonthDesc(userId);

        Map<String, Map<String, Object>> byMonth = new HashMap<>();

        for (Payroll payroll : legacyPayrolls) {
            String month = payrollComputationService.normalizeMonth(payroll.getMonth());
            if (month == null) continue;

            Map<String, Object> row = new HashMap<>();
            row.put("id", payroll.getId());
            row.put("userId", payroll.getUserId());
            row.put("month", month);
            row.put("grossSalary", roundCurrency(payroll.getGrossSalary() == null ? 0.0 : payroll.getGrossSalary()));
            row.put("netSalary", roundCurrency(payroll.getNetSalary() == null ? 0.0 : payroll.getNetSalary()));
            row.put("taxDeductions", roundCurrency(payroll.getTaxDeductions() == null ? 0.0 : payroll.getTaxDeductions()));
            row.put("bonuses", roundCurrency((payroll.getBonuses() == null ? 0.0 : payroll.getBonuses()) + (payroll.getIncentives() == null ? 0.0 : payroll.getIncentives())));
            row.put("status", payroll.getStatus() == null ? "Processed" : payroll.getStatus());
            row.put("workingDays", 0);
            row.put("attendanceDays", 0);
            row.put("approvedLeaveDays", 0.0);
            row.put("absentDays", 0.0);
            row.put("leaveDeduction", 0.0);
            row.put("source", "LEGACY");
            byMonth.put(month, row);
        }

        for (PayrollRecord payrollRecord : payrollRecords) {
            String month = payrollComputationService.normalizeMonth(payrollRecord.getMonth());
            if (month == null) continue;

            Map<String, Object> row = new HashMap<>();
            row.put("id", payrollRecord.getId());
            row.put("userId", payrollRecord.getEmployeeId());
            row.put("month", month);
            row.put("grossSalary", roundCurrency(payrollRecord.getGrossSalary() == null ? 0.0 : payrollRecord.getGrossSalary()));
            row.put("netSalary", roundCurrency(payrollRecord.getNetSalary() == null ? 0.0 : payrollRecord.getNetSalary()));
            row.put("taxDeductions", roundCurrency(payrollRecord.getTax() == null ? 0.0 : payrollRecord.getTax()));
            row.put("bonuses", roundCurrency((payrollRecord.getBonus() == null ? 0.0 : payrollRecord.getBonus()) + (payrollRecord.getReimbursement() == null ? 0.0 : payrollRecord.getReimbursement())));
            row.put("status", "Processed");
            row.put("workingDays", 0);
            row.put("attendanceDays", 0);
            row.put("approvedLeaveDays", 0.0);
            row.put("absentDays", 0.0);
            row.put("leaveDeduction", 0.0);
            row.put("source", "RECORD");
            byMonth.put(month, row);
        }

        List<String> monthsToEnsure = List.of(
                YearMonth.now().minusMonths(1).toString(),
                YearMonth.now().toString()
        );
        for (String month : monthsToEnsure) {
            if (byMonth.containsKey(month)) {
                continue;
            }
            Map<String, Object> calculated = calculatePayrollSnapshot(userId, month, resolveBaseGross(byMonth));
            byMonth.put(month, calculated);
        }

        List<Map<String, Object>> result = new ArrayList<>(byMonth.values());
        result.sort(Comparator.comparing(row -> String.valueOf(row.get("month")), Comparator.reverseOrder()));
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payroll> getPayrollById(@PathVariable String id, Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        
        Payroll payroll = payrollService.getPayrollById(id)
                .orElseThrow(() -> new RuntimeException("Payroll not found"));
        
        // Verify the payroll belongs to the user
        if (!payroll.getUserId().equals(userId)) {
            return ResponseEntity.status(403).build();
        }
        
        return ResponseEntity.ok(payroll);
    }

    private String resolveCurrentUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new RuntimeException("User context missing");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(com.worksphere.entity.User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Map<String, Object> calculatePayrollSnapshot(String userId, String month, double baseGross) {
        PayrollComputationService.MonthlyPayrollSnapshot snapshot = payrollComputationService.calculateSnapshot(userId, month, baseGross);

        Map<String, Object> row = new HashMap<>();
        row.put("id", "calculated-" + userId + "-" + month);
        row.put("userId", userId);
        row.put("month", snapshot.getMonth());
        row.put("grossSalary", snapshot.getGrossSalary());
        row.put("netSalary", snapshot.getNetSalary());
        row.put("taxDeductions", snapshot.getTaxDeductions());
        row.put("workingDays", snapshot.getWorkingDays());
        row.put("attendanceDays", snapshot.getPresentDays());
        row.put("approvedLeaveDays", snapshot.getApprovedLeaveDays());
        row.put("absentDays", snapshot.getAbsentDays());
        row.put("leaveDeduction", snapshot.getLeaveDeduction());
        row.put("bonuses", 0.0);
        row.put("status", snapshot.getStatus());
        row.put("source", "AUTO");
        return row;
    }

    private double resolveBaseGross(Map<String, Map<String, Object>> byMonth) {
        return byMonth.values().stream()
                .map(row -> row.get("grossSalary"))
                .filter(Objects::nonNull)
                .map(value -> {
                    if (value instanceof Number number) return number.doubleValue();
                    try {
                        return Double.parseDouble(String.valueOf(value));
                    } catch (NumberFormatException ex) {
                        return 0.0;
                    }
                })
                .filter(value -> value > 0)
                .findFirst()
                .orElse(3000.0);
    }

    private double roundCurrency(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
