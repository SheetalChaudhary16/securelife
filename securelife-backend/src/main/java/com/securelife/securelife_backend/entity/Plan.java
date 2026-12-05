package com.securelife.securelife_backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "plans")
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "plan_code", nullable = false, unique = true)
    private String planCode;

    @Column(name = "plan_name", nullable = false)
    private String planName;

    @Enumerated(EnumType.STRING)
    @Column(name = "plan_type", nullable = false)
    private PlanType planType;

    private String description;

    @Column(name = "min_entry_age", nullable = false)
    private Integer minEntryAge;

    @Column(name = "max_entry_age", nullable = false)
    private Integer maxEntryAge;

    @Column(name = "base_premium_rate", nullable = false, precision = 6, scale = 2)
    private java.math.BigDecimal basePremiumRate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    public enum PlanType {
        PROTECTION, SAVINGS, RETIREMENT, CHILD, WHOLE_LIFE
    }

    public enum Status {
        ACTIVE, INACTIVE
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPlanCode() { return planCode; }
    public void setPlanCode(String planCode) { this.planCode = planCode; }

    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }

    public PlanType getPlanType() { return planType; }
    public void setPlanType(PlanType planType) { this.planType = planType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getMinEntryAge() { return minEntryAge; }
    public void setMinEntryAge(Integer minEntryAge) { this.minEntryAge = minEntryAge; }

    public Integer getMaxEntryAge() { return maxEntryAge; }
    public void setMaxEntryAge(Integer maxEntryAge) { this.maxEntryAge = maxEntryAge; }

    public java.math.BigDecimal getBasePremiumRate() { return basePremiumRate; }
    public void setBasePremiumRate(java.math.BigDecimal basePremiumRate) { this.basePremiumRate = basePremiumRate; }

    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}