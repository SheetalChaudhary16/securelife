package com.securelife.securelife_backend.controller;

import com.securelife.securelife_backend.entity.Customer;
import com.securelife.securelife_backend.repository.CustomerRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerRepository customerRepository;

    public CustomerController(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @GetMapping
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    @GetMapping("/{id}")
    public Customer getCustomerById(@PathVariable Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
    }

    @PostMapping
    public Customer createCustomer(@RequestBody Customer customer) {
long next = 10001 + customerRepository.count();
customer.setCustomerNumber("CUS" + next);
return customerRepository.save(customer);    }
}