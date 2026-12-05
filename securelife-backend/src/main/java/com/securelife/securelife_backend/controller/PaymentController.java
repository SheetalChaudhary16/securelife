package com.securelife.securelife_backend.controller;

import com.securelife.securelife_backend.dto.PaymentRequest;
import com.securelife.securelife_backend.entity.Payment;
import com.securelife.securelife_backend.service.PaymentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public Payment makePayment(@RequestBody PaymentRequest request) {
        return paymentService.processPayment(request);
    }
}