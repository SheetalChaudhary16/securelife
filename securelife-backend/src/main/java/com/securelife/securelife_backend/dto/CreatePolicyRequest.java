package com.securelife.securelife_backend.dto;

import java.math.BigDecimal;
import java.util.List;

public class CreatePolicyRequest {

    private Long customerId;
    private Long planId;
    private BigDecimal sumAssured;
    private Integer ppt;
    private Integer pt;
    private String paymentFrequency;
    private List<Long> coverageIds;
    private List<NomineeRequest> nominees;
    private Integer age; // customer's age at the time of purchase, used for premium calc

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }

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

    public List<NomineeRequest> getNominees() { return nominees; }
    public void setNominees(List<NomineeRequest> nominees) { this.nominees = nominees; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
}