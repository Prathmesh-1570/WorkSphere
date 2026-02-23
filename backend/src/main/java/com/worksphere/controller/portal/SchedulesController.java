package com.worksphere.controller.portal;

import com.worksphere.entity.ScheduleRecord;
import com.worksphere.repository.ScheduleRecordRepository;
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
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
public class SchedulesController {

    private final ScheduleRecordRepository scheduleRecordRepository;

    @GetMapping
    public List<ScheduleRecord> getSchedules(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(1, Math.min(size, 500));
        int skip = safePage * safeSize;

        return scheduleRecordRepository.findAllByOrderByDateDesc().stream()
                .skip(skip)
                .limit(safeSize)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ScheduleRecord createSchedule(@RequestBody ScheduleRecord payload) {
        if (payload.getShift() == null || payload.getShift().isBlank()) {
            payload.setShift("Morning");
        }
        if (payload.getWorkload() == null) {
            payload.setWorkload(50);
        }

        payload.setCreatedAt(Instant.now());
        payload.setUpdatedAt(Instant.now());
        return scheduleRecordRepository.save(payload);
    }

    @PutMapping("/{id}")
    public ScheduleRecord updateSchedule(@PathVariable String id, @RequestBody ScheduleRecord payload) {
        ScheduleRecord existing = scheduleRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Schedule not found"));

        existing.setEmployee(payload.getEmployee() == null ? existing.getEmployee() : payload.getEmployee());
        existing.setDepartment(payload.getDepartment() == null ? existing.getDepartment() : payload.getDepartment());
        existing.setShift(payload.getShift() == null ? existing.getShift() : payload.getShift());
        existing.setDate(payload.getDate() == null ? existing.getDate() : payload.getDate());
        existing.setWorkload(payload.getWorkload() == null ? existing.getWorkload() : payload.getWorkload());
        existing.setUpdatedAt(Instant.now());

        return scheduleRecordRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> deleteSchedule(@PathVariable String id) {
        if (!scheduleRecordRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Schedule not found");
        }
        scheduleRecordRepository.deleteById(id);
        return Map.of("message", "Schedule deleted");
    }
}
