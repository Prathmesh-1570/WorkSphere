package com.worksphere.repository;

import com.worksphere.entity.Role;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface RoleRepository extends MongoRepository<Role, String> {
	java.util.List<Role> findByCompanyIdOrderByNameAsc(String companyId);
	java.util.Optional<Role> findByIdAndCompanyId(String id, String companyId);
	boolean existsByCompanyIdAndNameIgnoreCase(String companyId, String name);
	boolean existsByCompanyIdAndNameIgnoreCaseAndIdNot(String companyId, String name, String id);
}
