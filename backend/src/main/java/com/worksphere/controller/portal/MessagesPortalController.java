package com.worksphere.controller.portal;

import com.worksphere.entity.MessageRecord;
import com.worksphere.repository.MessageRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessagesPortalController {

    private final MessageRecordRepository messageRecordRepository;

    @PostMapping("/send")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageRecord send(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestBody MessageRecord payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        payload.setSenderId(userId);
        payload.setSentAt(LocalDateTime.now().toString());
        return messageRecordRepository.save(payload);
    }

    @GetMapping
    public List<MessageRecord> list(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return messageRecordRepository.findBySenderIdOrReceiverIdOrderBySentAtDesc(userId, userId);
    }
}
