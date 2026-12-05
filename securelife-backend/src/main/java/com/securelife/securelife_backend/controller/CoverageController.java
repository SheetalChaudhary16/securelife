package com.securelife.securelife_backend.controller;

import com.securelife.securelife_backend.entity.Coverage;
import com.securelife.securelife_backend.repository.CoverageRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/coverages")
public class CoverageController {

    private final CoverageRepository coverageRepository;

    public CoverageController(CoverageRepository coverageRepository) {
        this.coverageRepository = coverageRepository;
    }

    @GetMapping
    public List<Coverage> getAllCoverages() {
        return coverageRepository.findAll();
    }
}