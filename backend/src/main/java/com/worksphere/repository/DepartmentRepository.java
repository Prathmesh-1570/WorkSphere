package com.worksphere.repository;

import com.worksphere.entity.Department;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface DepartmentRepository extends MongoRepository<Department, String> {
	java.util.List<Department> findByCompanyIdOrderByNameAsc(String companyId);
	Optional<Department> findByIdAndCompanyId(String id, String companyId);
}
