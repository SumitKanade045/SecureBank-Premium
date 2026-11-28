package com.bank.service;

import java.util.List;

import com.bank.entity.Admin;
import com.bank.entity.Customer;
import com.bank.entity.ProfileRequest;
import com.bank.entity.Transaction;

public interface AdminServiceI {

	Admin makeAdmin(Admin admin);

	Admin adminLogin(String username, String password);

	List<Customer> viewAllCustomers();

	List<Transaction> viewAllTransactions();

	Customer findById(long id);

	String deleteById(Long id);

	Customer updateCustomerById(long id, Customer cus);

	String changeAccountStatus(String accountStatus, Long id);

	List<Transaction> viewAllTransactionsById(Long id);

	List<Customer> viewCustomerByAccountStatus(String accountStatus);

	String changePassword(String pass, Long id);

	List<ProfileRequest> viewAllProfileRequest();

	List<ProfileRequest> viewProfileRequestById(long id);

	List<ProfileRequest> viewProfileRequestByStatus(String status);

	List<ProfileRequest> viewProfileRequestByAccountNumber(String accountNumber);

	Admin findAdminById(Long id);

	Admin updateAdmin(Long id, Admin admin);

	String processProfileRequest(Long id, String status, String adminRemark);

	long getActiveCustomers();

	long getInactiveCustomers();

	double getTotalDeposits();

	double getTotalWithdrawals();

	long getSuccessfulTransactions();

	long getFailedTransactions();

	double getTotalBankBalance();

}
