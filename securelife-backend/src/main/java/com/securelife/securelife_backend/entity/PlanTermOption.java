package com.securelife.securelife_backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "plan_term_options")
public class PlanTermOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "plan_id", nullable = false)
    private Plan plan;

    @Column(nullable = false)
    private Integer ppt;

    @Column(nullable = false)
    private Integer pt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Plan getPlan() { return plan; }
    public void setPlan(Plan plan) { this.plan = plan; }

    public Integer getPpt() { return ppt; }
    public void setPpt(Integer ppt) { this.ppt = ppt; }

    public Integer getPt() { return pt; }
    public void setPt(Integer pt) { this.pt = pt; }
}