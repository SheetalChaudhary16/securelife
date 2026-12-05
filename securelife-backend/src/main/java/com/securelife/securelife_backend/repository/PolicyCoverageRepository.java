package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.PolicyCoverage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PolicyCoverageRepository extends JpaRepository<PolicyCoverage, Long> {
}