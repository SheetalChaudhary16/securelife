package com.securelife.securelife_backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class NomineeRequest {

    private String name;
    private String relationship;
    private LocalDate dateOfBirth;
    private BigDecimal percentage;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRelationship() { return relationship; }
    public void setRelationship(String relationship) { this.relationship = relationship; }

    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public BigDecimal getPercentage() { return percentage; }
    public void setPercentage(BigDecimal percentage) { this.percentage = percentage; }
}