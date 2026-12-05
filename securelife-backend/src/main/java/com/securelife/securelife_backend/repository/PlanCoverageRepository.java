package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.PlanCoverage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlanCoverageRepository extends JpaRepository<PlanCoverage, Long> {

    // Spring Data JPA reads this method's name and auto-generates the SQL:
    // "SELECT * FROM plan_coverages WHERE plan_id = ?"
    // You never write that query yourself — the method name IS the query.
    List<PlanCoverage> findByPlanId(Long planId);
}