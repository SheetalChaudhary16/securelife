package com.securelife.securelife_backend.dto;

import java.math.BigDecimal;

public class PaymentRequest {

    private Long policyId;
    private BigDecimal amountPaid;
    private String paymentMethod; // UPI, CARD, NET_BANKING

    public Long getPolicyId() { return policyId; }
    public void setPolicyId(Long policyId) { this.policyId = policyId; }

    public BigDecimal getAmountPaid() { return amountPaid; }
    public void setAmountPaid(BigDecimal amountPaid) { this.amountPaid = amountPaid; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
}