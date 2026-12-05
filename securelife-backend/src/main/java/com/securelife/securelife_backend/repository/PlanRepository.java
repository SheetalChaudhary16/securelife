package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlanRepository extends JpaRepository<Plan, Long> {
    // JpaRepository already gives us findAll(), findById(), save(), delete(), etc.
}