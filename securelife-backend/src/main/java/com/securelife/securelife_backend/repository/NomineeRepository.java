package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.Nominee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NomineeRepository extends JpaRepository<Nominee, Long> {
    List<Nominee> findByPolicyId(Long policyId);
}