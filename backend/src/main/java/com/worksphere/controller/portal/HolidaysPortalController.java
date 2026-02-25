package com.worksphere.controller.portal;

import com.worksphere.entity.HolidayRecord;
import com.worksphere.repository.HolidayRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/holidays")
@RequiredArgsConstructor
public class HolidaysPortalController {

    private final HolidayRecordRepository holidayRecordRepository;

    @GetMapping
    public List<HolidayRecord> getHolidays(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader(value = "X-Company-Id", required = false) String companyId
    ) {
        PortalAccessGuard.validateToken(authorization);
        if (companyId != null && !companyId.isBlank()) {
            return holidayRecordRepository.findByCompanyIdOrderByDateAsc(companyId);
        }

        return holidayRecordRepository.findAll();
    }
}
