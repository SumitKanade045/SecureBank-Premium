package com.bank.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.bank.entity.Transaction;

@Repository
public interface TransactionRepoI extends JpaRepository<Transaction, Long> {
	
	public List<Transaction> findByAccountNumber(String accountNumber);
	
	@Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.type = :type AND UPPER(t.status) = UPPER(:status)")
	double sumAmountByTypeAndStatus(@Param("type") String type, @Param("status") String status);

}
