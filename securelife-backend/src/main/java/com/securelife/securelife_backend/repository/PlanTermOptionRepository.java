package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.PlanTermOption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlanTermOptionRepository extends JpaRepository<PlanTermOption, Long> {
    List<PlanTermOption> findByPlanId(Long planId);
}