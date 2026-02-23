package com.worksphere.controller.portal;

import com.worksphere.entity.Assignment;
import com.worksphere.repository.AssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/assignments")
@RequiredArgsConstructor
public class AssignmentsController {

    private final AssignmentRepository assignmentRepository;

    @GetMapping
    public List<Assignment> getAssignments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(1, Math.min(size, 200));
        int skip = safePage * safeSize;

        return assignmentRepository.findAll().stream()
                .skip(skip)
                .limit(safeSize)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Assignment createAssignment(@RequestBody Assignment payload) {
        if (payload.getStatus() == null || payload.getStatus().isBlank()) {
            payload.setStatus("PENDING");
        }
        if (payload.getAssignedAt() == null) {
            payload.setAssignedAt(Instant.now());
        }
        return assignmentRepository.save(payload);
    }

    @PutMapping("/{id}")
    public Assignment updateAssignment(@PathVariable String id, @RequestBody Assignment payload) {
        Assignment existing = assignmentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));

        existing.setRequestId(payload.getRequestId() == null ? existing.getRequestId() : payload.getRequestId());
        existing.setEmployeeId(payload.getEmployeeId() == null ? existing.getEmployeeId() : payload.getEmployeeId());
        existing.setAssignedBy(payload.getAssignedBy() == null ? existing.getAssignedBy() : payload.getAssignedBy());
        existing.setStatus(payload.getStatus() == null ? existing.getStatus() : payload.getStatus());

        return assignmentRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> deleteAssignment(@PathVariable String id) {
        if (!assignmentRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found");
        }
        assignmentRepository.deleteById(id);
        return Map.of("message", "Assignment deleted");
    }
}
