package com.securelife.securelife_backend.controller;

import com.securelife.securelife_backend.entity.Nominee;
import com.securelife.securelife_backend.entity.Payment;
import com.securelife.securelife_backend.repository.NomineeRepository;
import com.securelife.securelife_backend.repository.PaymentRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/policies")
public class PolicyDetailsController {

    private final PaymentRepository paymentRepository;
    private final NomineeRepository nomineeRepository;

    public PolicyDetailsController(PaymentRepository paymentRepository,
                                   NomineeRepository nomineeRepository) {
        this.paymentRepository = paymentRepository;
        this.nomineeRepository = nomineeRepository;
    }

    @GetMapping("/{policyId}/payments")
    public List<Payment> getPayments(@PathVariable Long policyId) {
        return paymentRepository.findByPolicyId(policyId);
    }

    @GetMapping("/{policyId}/nominees")
    public List<Nominee> getNominees(@PathVariable Long policyId) {
        return nomineeRepository.findByPolicyId(policyId);
    }
}