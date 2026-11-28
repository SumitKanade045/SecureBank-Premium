
package com.bank.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bank.entity.Customer;
import com.bank.entity.Deposite;
import com.bank.entity.ProfileRequest;
import com.bank.entity.Transaction;
import com.bank.entity.Withdrawal;
import com.bank.repository.CustomerRepoI;
import com.bank.repository.DepositeRepoI;
import com.bank.repository.ProfileRequestRepoI;
import com.bank.repository.TransactionRepoI;
import com.bank.repository.WithdrawalRepoI;
import com.bank.exception.InvalidCredentialsException;
import com.bank.exception.ResourceNotFoundException;

@Service
public class CustomerServiceImpl implements CustomerServiceI {

	@Autowired
	private CustomerRepoI cri;

	@Autowired
	private DepositeRepoI dri;

	@Autowired
	private WithdrawalRepoI wri;

	@Autowired
	private TransactionRepoI tri;

	@Autowired
	private ProfileRequestRepoI pri;

	@Override
	public Customer registerCustomer(Customer cus) {

		if (cus == null) {
			
			throw new IllegalArgumentException("Customer details cannot be null!");
		}

		String accountNumber = "SB" + (1000000000L + new java.util.Random().nextInt(900000000));

		cus.setAccountNumber(accountNumber);
		cus.setRole("CUSTOMER");
		cus.setStatus("ACTIVE");
		cus.setCreatedAt(LocalDateTime.now());

		Customer save = cri.save(cus);

		return save;
	}

	@Override
	public Customer getCustomerDataById(long id) {

		Optional<Customer> byId = cri.findById(id);

		if (byId.isPresent()) {

			Customer customer = byId.get();

			return customer;
		}

		throw new ResourceNotFoundException("Customer not found with ID: " + id);
	}

	@Override
	public Customer customerLogin(String email, String password) {

		Customer byEmailAndPassword = cri.findByEmailAndPassword(email, password);

		if (byEmailAndPassword == null) {
			
			throw new InvalidCredentialsException("Invalid email or password!");
		}

		return byEmailAndPassword;
	}

	@Override
	public double checkBalance(String accountNumber, String password) {

		Customer customer = cri.findByAccountNumberAndPassword(accountNumber, password);

		if (customer == null) {
			
			throw new InvalidCredentialsException("Invalid account number or password!");
		}

		return customer.getBalance();
	}

	@Override
	public String depositeMoney(Deposite dep, String accountNumber) {

		Customer byAccountNumber = cri.findByAccountNumber(accountNumber);

		if (byAccountNumber == null) {
			
			throw new ResourceNotFoundException("Customer account not found!");
		}

		if (dep == null) {
			
			throw new IllegalArgumentException("Deposit details cannot be null!");
		}

		if (dep.getAmount() <= 0) {
			
			throw new IllegalArgumentException("Please enter a valid deposit amount!");
		}

		List<Deposite> deposits = byAccountNumber.getDeposits();

		if (deposits == null) {
			deposits = new ArrayList<>();
		}

		deposits.add(dep);

		dep.setCus(byAccountNumber);
		
		dep.setCreatedAt(LocalDateTime.now());
		
		byAccountNumber.setDeposits(deposits);

		double balance = byAccountNumber.getBalance();

		double amount = dep.getAmount();

		double updated = balance + amount;

		byAccountNumber.setBalance(updated);

		dri.save(dep);
		cri.save(byAccountNumber);

		Transaction tran = new Transaction();

		tran.setAccountNumber(accountNumber);
		tran.setAmount(dep.getAmount());
		tran.setBalanceAfter(updated);
		tran.setCustomer(byAccountNumber);
		tran.setCustomerName(byAccountNumber.getFullName());
		tran.setDescription(dep.getDescription());
		tran.setType("DEPOSIT");
		tran.setStatus("SUCCESS");
		tran.setTransactionDate(LocalDateTime.now());

		tri.save(tran);

		return "Money deposited successfully";
	}

	@Override
	public String withdrawalMoney(String accountNumber, String password, Withdrawal with) {

		Customer customer = cri.findByAccountNumberAndPassword(accountNumber, password);

		if (customer == null) {
			
			throw new InvalidCredentialsException("Invalid account number or password!");
		}

		if (with == null) {
			
			throw new IllegalArgumentException("Withdrawal details cannot be null!");
		}

		if (with.getAmount() <= 0) {
			
			throw new IllegalArgumentException("Please enter a valid withdrawal amount!");
		}

		if (customer.getBalance() < with.getAmount()) {

			Transaction tran = new Transaction();

			tran.setAccountNumber(customer.getAccountNumber());
			tran.setAmount(with.getAmount());
			tran.setBalanceAfter(customer.getBalance());
			tran.setCustomer(customer);
			tran.setCustomerName(customer.getFullName());
			tran.setDescription(with.getDescription());
			tran.setStatus("FAILED");
			tran.setTransactionDate(LocalDateTime.now());
			tran.setType("WITHDRAWAL");

			tri.save(tran);

			throw new IllegalArgumentException("Insufficient funds!");
		}

		double currentBalance = customer.getBalance() - with.getAmount();

		customer.setBalance(currentBalance);

		cri.save(customer);

		Transaction tran = new Transaction();

		tran.setAccountNumber(customer.getAccountNumber());
		tran.setAmount(with.getAmount());
		tran.setBalanceAfter(currentBalance);
		tran.setCustomer(customer);
		tran.setCustomerName(customer.getFullName());
		tran.setDescription(with.getDescription());
		tran.setStatus("SUCCESS");
		tran.setTransactionDate(LocalDateTime.now());
		tran.setType("WITHDRAWAL");

		tri.save(tran);

		return "Withdrawal successful!";
	}

	@Override
	public List<Transaction> viewTransactionHistory(String accountNumber) {

		Customer customer = cri.findByAccountNumber(accountNumber);

		if (customer == null) {
			
			throw new ResourceNotFoundException("Customer account not found!");
		}

		List<Transaction> list = tri.findByAccountNumber(accountNumber);

		return list;
	}

	@Override
	public String createProfileRequest(String accountNumber, String password, ProfileRequest request) {

		Customer customer = cri.findByAccountNumberAndPassword(accountNumber, password);

		if (customer == null) {
			
			throw new InvalidCredentialsException("Invalid account number or password!");
		}

		if (request == null) {
			
			throw new IllegalArgumentException("Profile request details cannot be null!");
		}

		if (request.getRequestedChanges() == null || request.getRequestedChanges().trim().isEmpty()) {
			
			throw new IllegalArgumentException("Please provide requested changes!");
		}

		if (request.getReason() == null || request.getReason().trim().isEmpty()) {
			
			throw new IllegalArgumentException("Please provide a reason!");
		}

		request.setCustomer(customer);
		request.setCustomerName(customer.getFullName());
		request.setAccountNumber(customer.getAccountNumber());
		request.setStatus("PENDING");
		request.setRequestedAt(LocalDateTime.now());

		pri.save(request);

		return "Profile change request submitted successfully";
	}

	@Override
	public List<ProfileRequest> getProfileRequestsByAccountNumber(String accountNumber) {

	    Customer customer = cri.findByAccountNumber(accountNumber);

	    if (customer == null) {
	        throw new ResourceNotFoundException("Customer account not found!");
	    }

	    List<ProfileRequest> profileRequests = customer.getProfileRequests();

	    if (profileRequests == null) {
	        return new ArrayList<>();
	    }

	    return profileRequests;
	    
	}
}
