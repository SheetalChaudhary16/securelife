package com.securelife.securelife_backend.repository;

import com.securelife.securelife_backend.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
}