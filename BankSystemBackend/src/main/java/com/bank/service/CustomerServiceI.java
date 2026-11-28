package com.bank.service;

import java.util.List;

import com.bank.entity.Customer;
import com.bank.entity.Deposite;
import com.bank.entity.ProfileRequest;
import com.bank.entity.Transaction;
import com.bank.entity.Withdrawal;

public interface CustomerServiceI {

	Customer registerCustomer(Customer cus);

	Customer getCustomerDataById(long id);

	Customer customerLogin(String email, String password);

	double checkBalance(String accountNumber, String password);

	String depositeMoney(Deposite dep, String accountNumber);

	String withdrawalMoney(String accountNumber, String password,Withdrawal with);

	List<Transaction> viewTransactionHistory(String accountNumber);

	String createProfileRequest(String accountNumber, String password, ProfileRequest request);

	List<ProfileRequest> getProfileRequestsByAccountNumber(String accountNumber);



}
