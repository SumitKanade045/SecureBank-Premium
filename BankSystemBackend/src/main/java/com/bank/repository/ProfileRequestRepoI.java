package com.bank.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bank.entity.ProfileRequest;

@Repository
public interface ProfileRequestRepoI extends JpaRepository<ProfileRequest, Long> {
	
//    List<ProfileRequest> findByAccountNumberAndPassword(String accountNumber, String password);

    List<ProfileRequest> findByStatus(String status);
    
    List<ProfileRequest> findByAccountNumber(String accountNumber);
    
    
    
    

}
