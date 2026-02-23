package com.worksphere.controller.portal;

import com.worksphere.entity.AnnouncementRecord;
import com.worksphere.repository.AnnouncementRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Comparator;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementsPortalController {

    private final AnnouncementRecordRepository announcementRecordRepository;

    @GetMapping
    public List<AnnouncementRecord> allAnnouncements(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader(value = "X-Company-Id", required = false) String companyId
    ) {
        PortalAccessGuard.validateToken(authorization);
        if (companyId != null && !companyId.isBlank()) {
            return announcementRecordRepository.findByCompanyIdOrderByPostedAtDesc(companyId);
        }

        return announcementRecordRepository.findAll().stream()
                .sorted(Comparator.comparing(AnnouncementRecord::getPostedAt, Comparator.nullsLast(String::compareTo)).reversed())
                .collect(Collectors.toList());
    }
}
