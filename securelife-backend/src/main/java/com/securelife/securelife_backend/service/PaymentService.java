package com.securelife.securelife_backend.service;

import com.securelife.securelife_backend.dto.PaymentRequest;
import com.securelife.securelife_backend.entity.Payment;
import com.securelife.securelife_backend.entity.Policy;
import com.securelife.securelife_backend.entity.PolicyTransaction;
import com.securelife.securelife_backend.repository.PaymentRepository;
import com.securelife.securelife_backend.repository.PolicyRepository;
import com.securelife.securelife_backend.repository.PolicyTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PolicyRepository policyRepository;
    private final PolicyTransactionRepository policyTransactionRepository;

    public PaymentService(PaymentRepository paymentRepository,
                           PolicyRepository policyRepository,
                           PolicyTransactionRepository policyTransactionRepository) {
        this.paymentRepository = paymentRepository;
        this.policyRepository = policyRepository;
        this.policyTransactionRepository = policyTransactionRepository;
    }

    @Transactional
    public Payment processPayment(PaymentRequest request) {

        Policy policy = policyRepository.findById(request.getPolicyId())
                .orElseThrow(() -> new RuntimeException("Policy not found"));

        BigDecimal amountDue = policy.getPremiumAmount();
        BigDecimal amountPaid = request.getAmountPaid();

        Payment payment = new Payment();
        payment.setPolicy(policy);
        payment.setTransactionReference("TXN" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        payment.setAmountDue(amountDue);
        payment.setAmountPaid(amountPaid);
        payment.setPaymentMethod(Payment.PaymentMethod.valueOf(request.getPaymentMethod()));

        Policy.Status oldStatus = policy.getStatus();
        String transactionDescription;

        int comparison = amountPaid.compareTo(amountDue);

        if (comparison == 0) {
            // --- Exact match: SUCCESS, policy becomes ACTIVE ---
            payment.setStatus(Payment.Status.SUCCESS);
            policy.setStatus(Policy.Status.ACTIVE);
            transactionDescription = "Premium payment successful. Policy activated.";

        } else if (comparison < 0) {
            // --- Underpaid: PARTIAL, policy stays PENDING_PAYMENT ---
            payment.setStatus(Payment.Status.PARTIAL);
            policy.setStatus(Policy.Status.PENDING_PAYMENT);
            BigDecimal remaining = amountDue.subtract(amountPaid);
            transactionDescription = "Partial payment received. ₹" + remaining + " still due.";

        } else {
            // --- Overpaid: flagged for review, never silently accepted ---
            payment.setStatus(Payment.Status.PENDING_REVIEW);
            // policy status intentionally left unchanged until a human reviews it
            transactionDescription = "Overpayment detected (paid ₹" + amountPaid +
                    " against due ₹" + amountDue + "). Flagged for review.";
        }

        payment = paymentRepository.save(payment);
        policyRepository.save(policy);

        // --- Log this event in the audit trail ---
        PolicyTransaction txn = new PolicyTransaction();
        txn.setPolicy(policy);
        txn.setTransactionType("PREMIUM_PAYMENT");
        txn.setDescription(transactionDescription);
        txn.setOldValue(oldStatus.toString());
        txn.setNewValue(policy.getStatus().toString());
        txn.setStatus(payment.getStatus().toString());
        policyTransactionRepository.save(txn);

        return payment;
    }
}