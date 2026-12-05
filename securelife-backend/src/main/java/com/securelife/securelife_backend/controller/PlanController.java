package com.securelife.securelife_backend.controller;

import com.securelife.securelife_backend.entity.Plan;
import com.securelife.securelife_backend.entity.PlanCoverage;
import com.securelife.securelife_backend.entity.PlanTermOption;
import com.securelife.securelife_backend.repository.PlanRepository;
import com.securelife.securelife_backend.repository.PlanCoverageRepository;
import com.securelife.securelife_backend.repository.PlanTermOptionRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plans")
public class PlanController {

    private final PlanRepository planRepository;
    private final PlanCoverageRepository planCoverageRepository;
    private final PlanTermOptionRepository planTermOptionRepository;

    public PlanController(PlanRepository planRepository,
                           PlanCoverageRepository planCoverageRepository,
                           PlanTermOptionRepository planTermOptionRepository) {
        this.planRepository = planRepository;
        this.planCoverageRepository = planCoverageRepository;
        this.planTermOptionRepository = planTermOptionRepository;
    }

    @GetMapping
    public List<Plan> getAllPlans() {
        return planRepository.findAll();
    }

    @GetMapping("/{planId}/coverages")
    public List<PlanCoverage> getCoveragesForPlan(@PathVariable Long planId) {
        return planCoverageRepository.findByPlanId(planId);
    }

    @GetMapping("/{planId}/term-options")
    public List<PlanTermOption> getTermOptionsForPlan(@PathVariable Long planId) {
        return planTermOptionRepository.findByPlanId(planId);
    }
}