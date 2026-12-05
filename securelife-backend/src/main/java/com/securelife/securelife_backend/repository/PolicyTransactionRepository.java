package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.PolicyTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PolicyTransactionRepository extends JpaRepository<PolicyTransaction, Long> {
    List<PolicyTransaction> findByPolicyId(Long policyId);
}