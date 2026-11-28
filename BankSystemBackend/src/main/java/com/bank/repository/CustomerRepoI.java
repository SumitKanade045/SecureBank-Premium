package com.bank.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bank.entity.Customer;
import java.util.List;


public interface CustomerRepoI extends JpaRepository<Customer, Long> {
	
	public Customer findByEmailAndPassword(String email, String password);
	
	public Customer findByEmail(String email);
	
	public Customer findByAccountNumberAndPassword(String accountNumber, String password);
	
	public Customer findByAccountNumber(String accountNumber);
	
	public List<Customer> findByStatus(String status);
	
	long countByStatus(String status);

}
