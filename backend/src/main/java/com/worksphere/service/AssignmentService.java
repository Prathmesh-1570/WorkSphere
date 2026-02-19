package com.worksphere.service;

import com.worksphere.repository.AssignmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;

    public long count() {
        return assignmentRepository.count();
    }
}
