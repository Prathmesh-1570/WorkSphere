package com.worksphere.controller.portal;

import com.worksphere.entity.TicketRecord;
import com.worksphere.repository.TicketRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
public class TicketsPortalController {

    private final TicketRecordRepository ticketRecordRepository;

    @PostMapping("/create")
    public TicketRecord createTicket(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestBody TicketRecord payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        payload.setEmployeeId(userId);
        payload.setStatus(payload.getStatus() == null ? "Open" : payload.getStatus());
        return ticketRecordRepository.save(payload);
    }

    @GetMapping("/my-tickets")
    public List<TicketRecord> getMyTickets(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return ticketRecordRepository.findByEmployeeIdOrderByIdDesc(userId);
    }
}
