package com.worksphere.service;

import com.worksphere.entity.AttendanceRecord;
import com.worksphere.entity.LeaveRecord;
import com.worksphere.repository.AttendanceRecordRepository;
import com.worksphere.repository.AttendanceRepository;
import com.worksphere.repository.LeaveRecordRepository;
import com.worksphere.repository.LeaveRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class PayrollComputationService {

    private static final double TAX_RATE = 0.10;

    private final AttendanceRepository attendanceRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final LeaveRepository leaveRepository;
    private final LeaveRecordRepository leaveRecordRepository;

    public MonthlyPayrollSnapshot calculateSnapshot(String userId, String month, double baseGross) {
        String monthKey = normalizeMonth(month);
        if (monthKey == null) {
            monthKey = YearMonth.now().toString();
        }

        YearMonth yearMonth = YearMonth.parse(monthKey);
        LocalDate from = yearMonth.atDay(1);
        LocalDate to = yearMonth.atEndOfMonth();

        int workingDays = countWorkingDays(from, to);
        Set<LocalDate> presentDays = resolvePresentDays(userId, from, to);
        double approvedLeaveDays = resolveApprovedLeaveDays(userId, from, to);

        double payableDays = presentDays.size() + approvedLeaveDays;
        if (payableDays <= 0) {
            payableDays = workingDays;
        }
        payableDays = Math.min(workingDays, payableDays);

        double grossSalary = roundCurrency(Math.max(0.0, baseGross));
        double absentDays = roundCurrency(Math.max(0.0, workingDays - payableDays));
        double leaveDeduction = workingDays == 0
                ? 0.0
                : roundCurrency((grossSalary / workingDays) * absentDays);

        double taxableGross = Math.max(0.0, grossSalary - leaveDeduction);
        double taxDeductions = roundCurrency(taxableGross * TAX_RATE);
        double netSalary = roundCurrency(Math.max(0.0, taxableGross - taxDeductions));

        boolean monthClosed = isMonthClosed(yearMonth);

        return MonthlyPayrollSnapshot.builder()
                .month(monthKey)
                .workingDays(workingDays)
                .presentDays(presentDays.size())
                .approvedLeaveDays(roundCurrency(approvedLeaveDays))
                .absentDays(absentDays)
                .leaveDeduction(leaveDeduction)
                .grossSalary(grossSalary)
                .taxDeductions(taxDeductions)
                .netSalary(netSalary)
                .status(monthClosed ? "Processed" : "Projected")
                .monthClosed(monthClosed)
                .build();
    }

    public boolean isMonthClosed(YearMonth yearMonth) {
        YearMonth currentMonth = YearMonth.now();
        if (yearMonth.isBefore(currentMonth)) {
            return true;
        }
        if (!yearMonth.equals(currentMonth)) {
            return false;
        }
        return LocalDate.now().isEqual(yearMonth.atEndOfMonth());
    }

    public String normalizeMonth(String monthRaw) {
        if (monthRaw == null || monthRaw.isBlank()) {
            return null;
        }
        String value = monthRaw.trim();
        if (value.matches("\\d{4}-\\d{2}$")) {
            return value;
        }
        if (value.matches("\\d{4}-\\d{2}-\\d{2}$")) {
            return value.substring(0, 7);
        }
        try {
            return YearMonth.parse(value).toString();
        } catch (Exception ignored) {
            return null;
        }
    }

    private Set<LocalDate> resolvePresentDays(String userId, LocalDate from, LocalDate to) {
        Set<LocalDate> presentDates = new HashSet<>();

        attendanceRepository.findByUserId(userId).stream()
                .filter(item -> item.getDate() != null)
                .filter(item -> !item.getDate().isBefore(from) && !item.getDate().isAfter(to))
                .filter(item -> {
                    String status = item.getStatus() == null ? "" : item.getStatus().trim().toLowerCase(Locale.ROOT);
                    return "present".equals(status) || "late".equals(status);
                })
                .map(com.worksphere.model.Attendance::getDate)
                .forEach(presentDates::add);

        attendanceRecordRepository.findByEmployeeIdInAndDateBetweenOrderByDateDesc(List.of(userId), from, to).stream()
                .filter(item -> item.getDate() != null)
                .filter(item -> item.getCheckIn() != null || (item.getWorkHours() != null && item.getWorkHours() > 0))
                .map(AttendanceRecord::getDate)
                .forEach(presentDates::add);

        return presentDates;
    }

    private double resolveApprovedLeaveDays(String userId, LocalDate from, LocalDate to) {
        double total = 0.0;
        Set<String> seenLeaveRanges = new HashSet<>();

        for (com.worksphere.model.Leave leave : leaveRepository.findByUserIdOrderByFromDateDesc(userId)) {
            if (!"approved".equalsIgnoreCase(String.valueOf(leave.getStatus()))) {
                continue;
            }
            String key = leaveKey(leave.getFromDate(), leave.getToDate(), leave.getType());
            if (!seenLeaveRanges.add(key)) {
                continue;
            }
            total += overlappingDays(leave.getFromDate(), leave.getToDate(), from, to, leave.getType());
        }

        for (LeaveRecord leaveRecord : leaveRecordRepository.findByEmployeeIdOrderByFromDateDesc(userId)) {
            if (!"approved".equalsIgnoreCase(String.valueOf(leaveRecord.getStatus()))) {
                continue;
            }
            String key = leaveKey(leaveRecord.getFromDate(), leaveRecord.getToDate(), leaveRecord.getLeaveType());
            if (!seenLeaveRanges.add(key)) {
                continue;
            }
            total += overlappingDays(leaveRecord.getFromDate(), leaveRecord.getToDate(), from, to, leaveRecord.getLeaveType());
        }

        return total;
    }

    private String leaveKey(LocalDate fromDate, LocalDate toDate, String leaveType) {
        return String.valueOf(fromDate) + "|" + String.valueOf(toDate) + "|" + String.valueOf(leaveType).trim().toLowerCase(Locale.ROOT);
    }

    private double overlappingDays(LocalDate leaveStart, LocalDate leaveEnd, LocalDate monthStart, LocalDate monthEnd, String leaveType) {
        if (leaveStart == null || leaveEnd == null || leaveEnd.isBefore(leaveStart)) {
            return 0.0;
        }

        LocalDate start = leaveStart.isBefore(monthStart) ? monthStart : leaveStart;
        LocalDate end = leaveEnd.isAfter(monthEnd) ? monthEnd : leaveEnd;
        if (end.isBefore(start)) {
            return 0.0;
        }

        boolean isHalfDay = String.valueOf(leaveType).toLowerCase(Locale.ROOT).contains("half");

        double days = 0.0;
        LocalDate cursor = start;
        while (!cursor.isAfter(end)) {
            DayOfWeek day = cursor.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                days += isHalfDay ? 0.5 : 1.0;
            }
            cursor = cursor.plusDays(1);
        }
        return days;
    }

    private int countWorkingDays(LocalDate from, LocalDate to) {
        int days = 0;
        LocalDate cursor = from;
        while (!cursor.isAfter(to)) {
            DayOfWeek day = cursor.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                days++;
            }
            cursor = cursor.plusDays(1);
        }
        return days;
    }

    private double roundCurrency(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    @lombok.Builder
    @lombok.Getter
    public static class MonthlyPayrollSnapshot {
        private final String month;
        private final int workingDays;
        private final int presentDays;
        private final double approvedLeaveDays;
        private final double absentDays;
        private final double leaveDeduction;
        private final double grossSalary;
        private final double taxDeductions;
        private final double netSalary;
        private final String status;
        private final boolean monthClosed;
    }
}
