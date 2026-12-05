package com.securelife.securelife_backend.service;

import com.securelife.securelife_backend.dto.PremiumRequest;
import com.securelife.securelife_backend.dto.PremiumResponse;
import com.securelife.securelife_backend.entity.Plan;
import com.securelife.securelife_backend.entity.PlanCoverage;
import com.securelife.securelife_backend.repository.PlanCoverageRepository;
import com.securelife.securelife_backend.repository.PlanRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class PremiumService {

    private final PlanRepository planRepository;
    private final PlanCoverageRepository planCoverageRepository;

    public PremiumService(PlanRepository planRepository, PlanCoverageRepository planCoverageRepository) {
        this.planRepository = planRepository;
        this.planCoverageRepository = planCoverageRepository;
    }

    public PremiumResponse calculate(PremiumRequest request) {

        Plan plan = planRepository.findById(request.getPlanId())
                .orElseThrow(() -> new RuntimeException("Plan not found with id: " + request.getPlanId()));

        // Step 1 — Base premium = (sumAssured / 1000) * plan's base rate
        BigDecimal basePremium = request.getSumAssured()
                .divide(BigDecimal.valueOf(1000))
                .multiply(plan.getBasePremiumRate());

        // Step 2 — Age factor
        BigDecimal ageFactor = getAgeFactor(request.getAge());
        basePremium = basePremium.multiply(ageFactor);

        // Step 3 — Add cost of selected coverages (only ones actually linked to this plan)
        List<PlanCoverage> planCoverages = planCoverageRepository.findByPlanId(request.getPlanId());
        BigDecimal coveragePremium = BigDecimal.ZERO;
        if (request.getCoverageIds() != null) {
            for (PlanCoverage pc : planCoverages) {
                if (request.getCoverageIds().contains(pc.getCoverage().getId())) {
                    coveragePremium = coveragePremium.add(pc.getAdditionalCost());
                }
            }
        }

        BigDecimal subtotal = basePremium.add(coveragePremium);

        // Step 4 — Payment frequency loading
        BigDecimal loadingRate = getFrequencyLoadingRate(request.getPaymentFrequency());
        BigDecimal frequencyAdjustment = subtotal.multiply(loadingRate)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal totalPremium = subtotal.add(frequencyAdjustment)
                .setScale(2, RoundingMode.HALF_UP);

        return new PremiumResponse(
                basePremium.setScale(2, RoundingMode.HALF_UP),
                coveragePremium.setScale(2, RoundingMode.HALF_UP),
                frequencyAdjustment,
                totalPremium
        );
    }

    private BigDecimal getAgeFactor(int age) {
        if (age >= 18 && age <= 30) return BigDecimal.valueOf(1.0);
        if (age >= 31 && age <= 45) return BigDecimal.valueOf(1.2);
        if (age >= 46 && age <= 60) return BigDecimal.valueOf(1.5);
        throw new RuntimeException("Age " + age + " is outside supported range (18-60)");
    }

    private BigDecimal getFrequencyLoadingRate(String frequency) {
        return switch (frequency) {
            case "MONTHLY" -> BigDecimal.valueOf(0.04);
            case "QUARTERLY" -> BigDecimal.valueOf(0.02);
            case "HALF_YEARLY" -> BigDecimal.valueOf(0.01);
            case "YEARLY" -> BigDecimal.ZERO;
            default -> throw new RuntimeException("Unknown payment frequency: " + frequency);
        };
    }
}