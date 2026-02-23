package com.worksphere.controller.portal;

import com.worksphere.entity.User;
import com.worksphere.model.*;
import com.worksphere.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/portal/init")
@RequiredArgsConstructor
public class DataInitController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final TaskRepository taskRepository;
    private final PayrollRepository payrollRepository;
    private final PerformanceRepository performanceRepository;
    private final DocumentRepository documentRepository;

    @PostMapping("/sample-data")
    public ResponseEntity<Map<String, Object>> initializeSampleData(@RequestParam(required = false) String userId) {
        Map<String, Object> result = new HashMap<>();
        List<String> created = new ArrayList<>();

        try {
            // Get user - if not provided, create a sample user
            User user;
            if (userId != null && userRepository.findById(userId).isPresent()) {
                user = userRepository.findById(userId).get();
            } else {
                // Create sample employee if doesn't exist
                user = userRepository.findByEmail("employee@worksphere.com")
                        .orElseGet(() -> {
                            User newUser = new User();
                            newUser.setName("John Employee");
                            newUser.setEmail("employee@worksphere.com");
                            newUser.setPassword(passwordEncoder.encode("password123"));
                            newUser.setPhone("+1234567890");
                            newUser.setRoleId("employee-role");
                            newUser.setDepartmentId("dept-001");
                            newUser.setStatus("ACTIVE");
                            return userRepository.save(newUser);
                        });
                created.add("User: " + user.getEmail());
            }

            String targetUserId = user.getId();

            // Initialize Attendance records
            if (attendanceRepository.findByUserId(targetUserId).isEmpty()) {
                for (int i = 0; i < 5; i++) {
                    Attendance attendance = new Attendance();
                    attendance.setUserId(targetUserId);
                    attendance.setDate(LocalDate.now().minusDays(i));
                    attendance.setCheckIn(LocalDateTime.now().minusDays(i).withHour(9).withMinute(0).toLocalTime());
                    attendance.setCheckOut(LocalDateTime.now().minusDays(i).withHour(18).withMinute(0).toLocalTime());
                    attendance.setWorkHours("9.0");
                    attendance.setStatus(i == 0 ? "Present" : "Present");
                    attendanceRepository.save(attendance);
                }
                created.add("5 Attendance records");
            }

            // Initialize Leave records
            if (leaveRepository.findByUserId(targetUserId).isEmpty()) {
                Leave leave1 = new Leave();
                leave1.setUserId(targetUserId);
                leave1.setType("Sick Leave");
                leave1.setFromDate(LocalDate.now().plusDays(10));
                leave1.setToDate(LocalDate.now().plusDays(12));
                leave1.setDays(3);
                leave1.setReason("Medical appointment");
                leave1.setStatus("Pending");
                leaveRepository.save(leave1);

                Leave leave2 = new Leave();
                leave2.setUserId(targetUserId);
                leave2.setType("Vacation");
                leave2.setFromDate(LocalDate.now().minusDays(20));
                leave2.setToDate(LocalDate.now().minusDays(18));
                leave2.setDays(3);
                leave2.setReason("Family vacation");
                leave2.setStatus("Approved");
                leaveRepository.save(leave2);

                created.add("2 Leave records");
            }

            // Initialize Tasks
            if (taskRepository.findByUserId(targetUserId).isEmpty()) {
                Task task1 = new Task();
                task1.setTitle("Complete Q1 Report");
                task1.setDescription("Prepare and submit quarterly performance report");
                task1.setUserId(targetUserId);
                task1.setAssignedBy("manager-001");
                task1.setDeadline(LocalDate.now().plusDays(7));
                task1.setStatus("In Progress");
                task1.setPriority("High");
                taskRepository.save(task1);

                Task task2 = new Task();
                task2.setTitle("Team Meeting Preparation");
                task2.setDescription("Prepare slides for upcoming team meeting");
                task2.setUserId(targetUserId);
                task2.setAssignedBy("manager-001");
                task2.setDeadline(LocalDate.now().plusDays(3));
                task2.setStatus("Pending");
                task2.setPriority("Medium");
                taskRepository.save(task2);

                created.add("2 Task records");
            }

            // Initialize Payroll records
            if (payrollRepository.findByUserId(targetUserId).isEmpty()) {
                for (int i = 0; i < 3; i++) {
                    Payroll payroll = new Payroll();
                    payroll.setUserId(targetUserId);
                    payroll.setMonth(LocalDate.now().minusMonths(i).toString().substring(0, 7)); // YYYY-MM
                    payroll.setGrossSalary(5000.0);
                    payroll.setTaxDeductions(750.0);
                    payroll.setBonuses(i == 0 ? 500.0 : 0.0);
                    payroll.setNetSalary(payroll.getGrossSalary() - payroll.getTaxDeductions() + payroll.getBonuses());
                    payroll.setStatus("Paid");
                    payroll.setPaymentDate(LocalDate.now().minusMonths(i).withDayOfMonth(1));
                    payrollRepository.save(payroll);
                }
                created.add("3 Payroll records");
            }

            // Initialize Performance records
            if (performanceRepository.findByUserId(targetUserId).isEmpty()) {
                Performance perf1 = new Performance();
                perf1.setUserId(targetUserId);
                perf1.setPeriod("Q4-2025");
                perf1.setScore(85);
                perf1.setGoalsAchieved(8);
                perf1.setManagerRating(4.2);
                perf1.setFeedback("Excellent performance. Consistently meets deadlines and shows great initiative.");
                perf1.setReviewDate(LocalDate.of(2026, 1, 15));
                performanceRepository.save(perf1);

                Performance perf2 = new Performance();
                perf2.setUserId(targetUserId);
                perf2.setPeriod("Q1-2026");
                perf2.setScore(90);
                perf2.setGoalsAchieved(9);
                perf2.setManagerRating(4.5);
                perf2.setFeedback("Outstanding work this quarter. Exceeded expectations on all projects.");
                perf2.setReviewDate(LocalDate.now().minusDays(5));
                performanceRepository.save(perf2);

                created.add("2 Performance records");
            }

            // Initialize Documents
            if (documentRepository.findByUploadedBy(targetUserId).isEmpty()) {
                EmployeeDocument doc1 = new EmployeeDocument();
                doc1.setName("Employee Handbook");
                doc1.setType("PDF");
                doc1.setCategory("Company");
                doc1.setFileUrl("/documents/handbook.pdf");
                doc1.setUploadedBy("admin-001");
                doc1.setUploadedAt(LocalDateTime.now().minusDays(30));
                doc1.setAccessLevel("All");
                documentRepository.save(doc1);

                EmployeeDocument doc2 = new EmployeeDocument();
                doc2.setName("My Resume");
                doc2.setType("PDF");
                doc2.setCategory("Personal");
                doc2.setFileUrl("/documents/resume.pdf");
                doc2.setUploadedBy(targetUserId);
                doc2.setUploadedAt(LocalDateTime.now().minusDays(10));
                doc2.setAccessLevel("Private");
                documentRepository.save(doc2);

                created.add("2 Document records");
            }

            result.put("success", true);
            result.put("message", "Sample data initialized successfully");
            result.put("userId", targetUserId);
            result.put("userEmail", user.getEmail());
            result.put("created", created);
            result.put("note", "Use credentials: " + user.getEmail() + " / password123 to login");

        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }

        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/clear-data")
    public ResponseEntity<Map<String, String>> clearSampleData(@RequestParam String userId) {
        attendanceRepository.deleteAll(attendanceRepository.findByUserId(userId));
        leaveRepository.deleteAll(leaveRepository.findByUserId(userId));
        taskRepository.deleteAll(taskRepository.findByUserId(userId));
        payrollRepository.deleteAll(payrollRepository.findByUserId(userId));
        performanceRepository.deleteAll(performanceRepository.findByUserId(userId));
        documentRepository.deleteAll(documentRepository.findByUploadedBy(userId));

        return ResponseEntity.ok(Map.of(
            "message", "Sample data cleared for user: " + userId
        ));
    }
}
