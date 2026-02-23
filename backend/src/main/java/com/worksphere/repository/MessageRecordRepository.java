package com.worksphere.repository;

import com.worksphere.entity.MessageRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MessageRecordRepository extends MongoRepository<MessageRecord, String> {
    List<MessageRecord> findByCompanyIdOrderBySentAtDesc(String companyId);
    List<MessageRecord> findBySenderIdOrReceiverIdOrderBySentAtDesc(String senderId, String receiverId);
    List<MessageRecord> findBySenderIdInOrReceiverIdInOrderBySentAtDesc(List<String> senderIds, List<String> receiverIds);
}
