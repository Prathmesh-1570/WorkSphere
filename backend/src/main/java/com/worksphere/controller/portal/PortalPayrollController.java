package com.worksphere.controller.portal;

import com.worksphere.model.Payroll;
import com.worksphere.repository.UserRepository;
import com.worksphere.service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/portal/payroll")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PortalPayrollController {

    @Autowired
    private PayrollService payrollService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/my-payrolls")
    public ResponseEntity<List<Payroll>> getMyPayrolls(Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        List<Payroll> payrolls = payrollService.getPayrollsByUserId(userId);
        return ResponseEntity.ok(payrolls);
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
}
