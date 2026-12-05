package com.securelife.securelife_backend.controller;

import com.securelife.securelife_backend.dto.CreatePolicyRequest;
import com.securelife.securelife_backend.dto.PremiumRequest;
import com.securelife.securelife_backend.dto.PremiumResponse;
import com.securelife.securelife_backend.entity.Policy;
import com.securelife.securelife_backend.entity.PolicyTransaction;
import com.securelife.securelife_backend.repository.PolicyRepository;
import com.securelife.securelife_backend.repository.PolicyTransactionRepository;
import com.securelife.securelife_backend.service.PolicyService;
import com.securelife.securelife_backend.service.PremiumService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

    private final PremiumService premiumService;
    private final PolicyService policyService;
    private final PolicyRepository policyRepository;
    private final PolicyTransactionRepository policyTransactionRepository;

    public PolicyController(PremiumService premiumService,
                             PolicyService policyService,
                             PolicyRepository policyRepository,
                             PolicyTransactionRepository policyTransactionRepository) {
        this.premiumService = premiumService;
        this.policyService = policyService;
        this.policyRepository = policyRepository;
        this.policyTransactionRepository = policyTransactionRepository;
    }

    @PostMapping("/calculate-premium")
    public PremiumResponse calculatePremium(@RequestBody PremiumRequest request) {
        return premiumService.calculate(request);
    }

    @PostMapping
    public Policy createPolicy(@RequestBody CreatePolicyRequest request) {
        return policyService.createPolicy(request);
    }

    @GetMapping("/number/{policyNumber}")
    public Policy getPolicyByNumber(@PathVariable String policyNumber) {
        return policyRepository.findByPolicyNumber(policyNumber)
                .orElseThrow(() -> new RuntimeException("Policy not found: " + policyNumber));
    }

    @GetMapping("/customer/{customerId}")
    public List<Policy> getPoliciesForCustomer(@PathVariable Long customerId) {
        return policyRepository.findByCustomerId(customerId);
    }

    @GetMapping("/{policyId}/transactions")
    public List<PolicyTransaction> getTransactionsForPolicy(@PathVariable Long policyId) {
        return policyTransactionRepository.findByPolicyId(policyId);
    }
}