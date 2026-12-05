package com.securelife.securelife_backend.dto;

import java.math.BigDecimal;

public class PremiumResponse {

    private BigDecimal basePremium;
    private BigDecimal coveragePremium;
    private BigDecimal frequencyAdjustment;
    private BigDecimal totalPremium;

    public PremiumResponse(BigDecimal basePremium, BigDecimal coveragePremium,
                            BigDecimal frequencyAdjustment, BigDecimal totalPremium) {
        this.basePremium = basePremium;
        this.coveragePremium = coveragePremium;
        this.frequencyAdjustment = frequencyAdjustment;
        this.totalPremium = totalPremium;
    }

    public BigDecimal getBasePremium() { return basePremium; }
    public BigDecimal getCoveragePremium() { return coveragePremium; }
    public BigDecimal getFrequencyAdjustment() { return frequencyAdjustment; }
    public BigDecimal getTotalPremium() { return totalPremium; }
}