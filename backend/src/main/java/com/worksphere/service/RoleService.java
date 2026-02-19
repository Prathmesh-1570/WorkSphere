package com.worksphere.service;

import com.worksphere.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RoleService {

    private final RoleRepository roleRepository;

    public long count() {
        return roleRepository.count();
    }
}
