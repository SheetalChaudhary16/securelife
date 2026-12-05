package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.Coverage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CoverageRepository extends JpaRepository<Coverage, Long> {
}