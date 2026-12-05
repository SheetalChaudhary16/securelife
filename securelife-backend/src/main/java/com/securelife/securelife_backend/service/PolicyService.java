package com.securelife.securelife_backend.service;

import com.securelife.securelife_backend.dto.*;
import com.securelife.securelife_backend.entity.*;
import com.securelife.securelife_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PolicyService {

    private final PolicyRepository policyRepository;
    private final CustomerRepository customerRepository;
    private final PlanRepository planRepository;
    private final PlanTermOptionRepository planTermOptionRepository;
    private final PlanCoverageRepository planCoverageRepository;
    private final PolicyCoverageRepository policyCoverageRepository;
    private final NomineeRepository nomineeRepository;
    private final PremiumService premiumService;

    public PolicyService(PolicyRepository policyRepository,
                          CustomerRepository customerRepository,
                          PlanRepository planRepository,
                          PlanTermOptionRepository planTermOptionRepository,
                          PlanCoverageRepository planCoverageRepository,
                          PolicyCoverageRepository policyCoverageRepository,
                          NomineeRepository nomineeRepository,
                          PremiumService premiumService) {
        this.policyRepository = policyRepository;
        this.customerRepository = customerRepository;
        this.planRepository = planRepository;
        this.planTermOptionRepository = planTermOptionRepository;
        this.planCoverageRepository = planCoverageRepository;
        this.policyCoverageRepository = policyCoverageRepository;
        this.nomineeRepository = nomineeRepository;
        this.premiumService = premiumService;
    }

    @Transactional
    public Policy createPolicy(CreatePolicyRequest request) {

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        Plan plan = planRepository.findById(request.getPlanId())
                .orElseThrow(() -> new RuntimeException("Plan not found"));

        // --- Validation 1: PPT/PT pair must be allowed for this plan ---
        List<PlanTermOption> validOptions = planTermOptionRepository.findByPlanId(request.getPlanId());
        boolean validCombo = validOptions.stream()
                .anyMatch(o -> o.getPpt().equals(request.getPpt()) && o.getPt().equals(request.getPt()));
        if (!validCombo) {
            throw new RuntimeException("Invalid PPT/PT combination (" + request.getPpt() + "/" +
                    request.getPt() + ") for plan " + plan.getPlanName());
        }

        // --- Validation 2: nominee percentages must add up to exactly 100 ---
        BigDecimal totalPercentage = request.getNominees().stream()
                .map(NomineeRequest::getPercentage)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        if (totalPercentage.compareTo(BigDecimal.valueOf(100)) != 0) {
            throw new RuntimeException("Nominee allocation must equal 100%, got: " + totalPercentage + "%");
        }

        // --- Calculate premium (reusing the same engine from PremiumService) ---
        PremiumRequest premiumRequest = new PremiumRequest();
        premiumRequest.setPlanId(request.getPlanId());
        premiumRequest.setAge(request.getAge());
        premiumRequest.setSumAssured(request.getSumAssured());
        premiumRequest.setPpt(request.getPpt());
        premiumRequest.setPt(request.getPt());
        premiumRequest.setPaymentFrequency(request.getPaymentFrequency());
        premiumRequest.setCoverageIds(request.getCoverageIds());
        PremiumResponse premium = premiumService.calculate(premiumRequest);

        // --- Generate a policy number ---
        long nextNumber = policyRepository.count() + 100001;
        String policyNumber = "POL" + nextNumber;

        // --- Save the Policy ---
        Policy policy = new Policy();
        policy.setPolicyNumber(policyNumber);
        policy.setCustomer(customer);
        policy.setPlan(plan);
        policy.setSumAssured(request.getSumAssured());
        policy.setPpt(request.getPpt());
        policy.setPt(request.getPt());
        policy.setPaymentFrequency(Policy.PaymentFrequency.valueOf(request.getPaymentFrequency()));
        policy.setPremiumAmount(premium.getTotalPremium());
        policy.setStatus(Policy.Status.DRAFT);
        policy = policyRepository.save(policy);

        // --- Save the chosen PolicyCoverages, with their individual costs ---
        List<PlanCoverage> planCoverages = planCoverageRepository.findByPlanId(request.getPlanId());
        for (Long coverageId : request.getCoverageIds()) {
            PlanCoverage matched = planCoverages.stream()
                    .filter(pc -> pc.getCoverage().getId().equals(coverageId))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Coverage " + coverageId + " not valid for this plan"));

            PolicyCoverage pcRow = new PolicyCoverage();
            pcRow.setPolicy(policy);
            pcRow.setCoverage(matched.getCoverage());
            pcRow.setCoveragePremium(matched.getAdditionalCost());
            policyCoverageRepository.save(pcRow);
        }

        // --- Save Nominees ---
        for (NomineeRequest nomReq : request.getNominees()) {
            Nominee nominee = new Nominee();
            nominee.setPolicy(policy);
            nominee.setName(nomReq.getName());
            nominee.setRelationship(nomReq.getRelationship());
            nominee.setDateOfBirth(nomReq.getDateOfBirth());
            nominee.setPercentage(nomReq.getPercentage());
            nominee.setStatus(Nominee.Status.ACTIVE);
            nomineeRepository.save(nominee);
        }

        return policy;
    }
}