package com.securelife.securelife_backend.dto;

import java.math.BigDecimal;
import java.util.List;

public class PremiumRequest {

    private Long planId;
    private Integer age;
    private BigDecimal sumAssured;
    private Integer ppt;
    private Integer pt;
    private String paymentFrequency; // MONTHLY, QUARTERLY, HALF_YEARLY, YEARLY
    private List<Long> coverageIds;  // which optional coverages the customer picked

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public BigDecimal getSumAssured() { return sumAssured; }
    public void setSumAssured(BigDecimal sumAssured) { this.sumAssured = sumAssured; }

    public Integer getPpt() { return ppt; }
    public void setPpt(Integer ppt) { this.ppt = ppt; }

    public Integer getPt() { return pt; }
    public void setPt(Integer pt) { this.pt = pt; }

    public String getPaymentFrequency() { return paymentFrequency; }
    public void setPaymentFrequency(String paymentFrequency) { this.paymentFrequency = paymentFrequency; }

    public List<Long> getCoverageIds() { return coverageIds; }
    public void setCoverageIds(List<Long> coverageIds) { this.coverageIds = coverageIds; }
}