package com.bank.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bank.entity.Admin;

@Repository
public interface AdminRepoI extends JpaRepository<Admin, Long>{
	
	public Admin findByEmailAndPassword(String username, String password);

}
