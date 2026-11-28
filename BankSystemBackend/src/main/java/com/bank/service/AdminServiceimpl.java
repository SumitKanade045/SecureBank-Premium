package com.bank.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bank.entity.Admin;
import com.bank.entity.Customer;
import com.bank.entity.Deposite;
import com.bank.entity.ProfileRequest;
import com.bank.entity.Transaction;
import com.bank.entity.Withdrawal;
import com.bank.exception.InvalidCredentialsException;
import com.bank.exception.ResourceNotFoundException;
import com.bank.repository.AdminRepoI;
import com.bank.repository.CustomerRepoI;
import com.bank.repository.ProfileRequestRepoI;
import com.bank.repository.TransactionRepoI;

@Service
public class AdminServiceimpl implements AdminServiceI {

	@Autowired
	private AdminRepoI ari;

	@Autowired
	private CustomerRepoI cri;

	@Autowired
	private TransactionRepoI tri;

	@Autowired
	private ProfileRequestRepoI pri;

	@Override
	public Admin makeAdmin(Admin admin) {

		if (admin == null) {
			
			throw new IllegalArgumentException("Admin details cannot be null!");
		}

		Admin save = ari.save(admin);

		return save;
	}

	@Override
	public Admin adminLogin(String username, String password) {

		Admin admin = ari.findByEmailAndPassword(username, password);

		if (admin == null) {

			throw new InvalidCredentialsException("Invalid account number or password!");
		}

		return admin;
	}

	@Override
	public List<Customer> viewAllCustomers() {

		List<Customer> all = cri.findAll();

		if (all.isEmpty()) {

			throw new ResourceNotFoundException("No customers found!");
		}

		return all;
	}

	@Override
	public List<Transaction> viewAllTransactions() {

		List<Transaction> all = tri.findAll();

		if (all.isEmpty()) {

			throw new ResourceNotFoundException("No transactions found!");
		}

		return all;
	}

	@Override
	public Customer findById(long id) {

		Optional<Customer> byId = cri.findById(id);

		if (byId.isPresent()) {

			Customer customer = byId.get();

			return customer;
		}

		throw new ResourceNotFoundException("Customer not found with ID: " + id);
	}

	@Override
	public String deleteById(Long id) {

		Optional<Customer> byId = cri.findById(id);

		if (byId.isEmpty()) {
			
			throw new ResourceNotFoundException("Customer not found with ID: " + id);
		}

		cri.deleteById(id);

		return "Customer deleted successfully!";
	}

	@Override
	public Customer updateCustomerById(long id, Customer cus) {

		Optional<Customer> optional = cri.findById(id);

		if (optional.isPresent()) {

			Customer customer = optional.get();

			if (cus.getFullName() != null) {
				
				customer.setFullName(cus.getFullName());
			}

			if (cus.getEmail() != null) {
				
				customer.setEmail(cus.getEmail());
			}

			if (cus.getPhone() != null) {
				customer.setPhone(cus.getPhone());
			}

			if (cus.getDob() != null) {
				
				customer.setDob(cus.getDob());
			}

			if (cus.getGender() != null) {
				
				customer.setGender(cus.getGender());
			}

			if (cus.getAddress() != null) {
				
				customer.setAddress(cus.getAddress());
			}

			if (cus.getCity() != null) {
				
				customer.setCity(cus.getCity());
			}

			if (cus.getState() != null) {
				
				customer.setState(cus.getState());
			}

			if (cus.getPincode() != null) {
				
				customer.setPincode(cus.getPincode());
			}

			if (cus.getOccupation() != null) {
				
				customer.setOccupation(cus.getOccupation());
			}

			if (cus.getAccountType() != null) {
				
				customer.setAccountType(cus.getAccountType());
			}

			if (cus.getStatus() != null) {
				
				customer.setStatus(cus.getStatus());
			}

			return cri.save(customer);
		}

		throw new ResourceNotFoundException("Customer not found with ID: " + id);
	}

	@Override
	public String changeAccountStatus(String accountStatus, Long id) {

		Optional<Customer> byId = cri.findById(id);

		if (byId.isPresent()) {

			Customer customer = byId.get();

			customer.setStatus(accountStatus);

			cri.save(customer);

			return "Account status updated successfully !";
		}

		throw new ResourceNotFoundException("Customer not found with ID: " + id);
	}

	@Override
	public List<Transaction> viewAllTransactionsById(Long id) {

		Optional<Customer> byId = cri.findById(id);

		if (byId.isPresent()) {

			Customer customer = byId.get();

			List<Transaction> transactions = customer.getTransactions();

			if (transactions == null || transactions.isEmpty()) {

				throw new ResourceNotFoundException("No transactions found for customer ID: " + id);
			}

			return transactions;
		}

		throw new ResourceNotFoundException("Customer not found with ID: " + id);
	}

	@Override
	public List<Customer> viewCustomerByAccountStatus(String accountStatus) {

		List<Customer> byStatus = cri.findByStatus(accountStatus);

		if (byStatus.isEmpty()) {

			throw new ResourceNotFoundException("No customers found with account status: " + accountStatus);
		}

		return byStatus;
	}

	@Override
	public String changePassword(String pass, Long id) {

		Optional<Admin> byId = ari.findById(id);

		if (byId.isPresent()) {
			
			Admin admin = byId.get();
			
			admin.setPassword(pass);
			
			ari.save(admin);
			
			return "Password updated successfully !";
		}

		throw new ResourceNotFoundException("Admin not found with ID: " + id);
	}

	@Override
	public List<ProfileRequest> viewAllProfileRequest() {

		List<ProfileRequest> all = pri.findAll();

		if (all.isEmpty()) {
			
			throw new ResourceNotFoundException("No profile requests found!");
		}

		return all;
	}

	@Override
	public List<ProfileRequest> viewProfileRequestById(long id) {

		Optional<Customer> byId = cri.findById(id);

		if (byId.isPresent()) {
			
			Customer customer = byId.get();
			
			List<ProfileRequest> profileRequests = customer.getProfileRequests();

			if (profileRequests == null || profileRequests.isEmpty()) {
				
				throw new ResourceNotFoundException("No profile requests found for customer ID: " + id);
			}

			return profileRequests;
		}

		throw new ResourceNotFoundException("Customer not found with ID: " + id);
	}

	@Override
	public List<ProfileRequest> viewProfileRequestByStatus(String status) {

		List<ProfileRequest> byStatus = pri.findByStatus(status);

		if (byStatus.isEmpty()) {
			
			throw new ResourceNotFoundException("No profile requests found with status: " + status);
		}

		return byStatus;
	}

	@Override
	public List<ProfileRequest> viewProfileRequestByAccountNumber(String accountNumber) {

		List<ProfileRequest> byAccountNumber = pri.findByAccountNumber(accountNumber);

		if (byAccountNumber.isEmpty()) {
			
			throw new ResourceNotFoundException("No profile requests found for account number: " + accountNumber);
		}

		return byAccountNumber;
	}

	@Override
	public Admin findAdminById(Long id) {

		Optional<Admin> byId = ari.findById(id);

		if (byId.isPresent()) {
			
			Admin admin = byId.get();
			
			return admin;
		}

		throw new ResourceNotFoundException("Admin not found with ID: " + id);
	}

	@Override
	public Admin updateAdmin(Long id, Admin admin) {

		Optional<Admin> optional = ari.findById(id);

		if (optional.isPresent()) {

			Admin existingAdmin = optional.get();

			if (admin.getFullName() != null) {
				
				existingAdmin.setFullName(admin.getFullName());
			}

			if (admin.getEmail() != null) {
				
				existingAdmin.setEmail(admin.getEmail());
			}

			Admin updatedAdmin = ari.save(existingAdmin);
			
			return updatedAdmin;
		}

		throw new ResourceNotFoundException("Admin not found with ID: " + id);
	}

	@Override
	public String processProfileRequest(Long id, String status, String adminRemark) {

		Optional<ProfileRequest> optional = pri.findById(id);

		if (optional.isPresent()) {

			ProfileRequest request = optional.get();

			if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
				
				throw new IllegalArgumentException("This request has already been reviewed.");
			}

			if (!"APPROVED".equalsIgnoreCase(status) && !"REJECTED".equalsIgnoreCase(status)) {
				
				throw new IllegalArgumentException("Invalid request status.");
			}

			if (adminRemark == null || adminRemark.trim().isEmpty()) {

				if ("REJECTED".equalsIgnoreCase(status)) {
					
					throw new IllegalArgumentException("Please provide a rejection reason.");
				}

				adminRemark = "Profile changes approved by administrator.";
			}

			request.setStatus(status.toUpperCase());
			request.setAdminRemark(adminRemark);
			request.setReviewedAt(LocalDateTime.now());

			pri.save(request);

			return "APPROVED".equalsIgnoreCase(status) ? "Profile request approved successfully.": "Profile request rejected successfully.";
		}

		throw new ResourceNotFoundException("Profile request not found with ID: " + id);
	}

	@Override
	public long getActiveCustomers() {

		long count = 0;
		
		List<Customer> all = cri.findAll();

		for (Customer cus : all) {
			
			String status = cus.getStatus();

			if (status != null && status.equalsIgnoreCase("ACTIVE")) {
				
				count++;
			}
		}

		return count;
	}

	@Override
	public long getInactiveCustomers() {

		long count = 0;
		
		List<Customer> all = cri.findAll();

		for (Customer cus : all) {
			
			String status = cus.getStatus();

			if (status != null && status.equalsIgnoreCase("INACTIVE")) {
				
				count++;
			}
		}

		return count;
	}

	@Override
	public double getTotalDeposits() {

		double totalDep = 0;
		
		List<Customer> all = cri.findAll();

		for (Customer cus : all) {
			
			List<Deposite> deposits = cus.getDeposits();

			if (deposits != null) {
				
				for (Deposite dep : deposits) {
					
					totalDep = totalDep + dep.getAmount();
				}
			}
		}

		return totalDep;
	}

	@Override
	public double getTotalWithdrawals() {

		double totalWith = 0;
		
		List<Customer> all = cri.findAll();

		for (Customer cus : all) {
			
			List<Withdrawal> withdrawals = cus.getWithdrawals();

			if (withdrawals != null) {
				
				for (Withdrawal with : withdrawals) {
					
					totalWith = totalWith + with.getAmount();
				}
			}
		}

		return totalWith;
	}

	@Override
	public long getSuccessfulTransactions() {

		long count = 0;
		
		List<Transaction> all = tri.findAll();

		for (Transaction t : all) {
			
			String status = t.getStatus();

			if (status != null && status.equalsIgnoreCase("SUCCESS")) {
				
				count++;
			}
		}

		return count;
	}

	@Override
	public long getFailedTransactions() {

		long count = 0;
		
		List<Transaction> all = tri.findAll();

		for (Transaction t : all) {
			
			String status = t.getStatus();

			if (status != null && status.equalsIgnoreCase("FAILED")) {
				
				count++;
			}
		}

		return count;
	}

	@Override
	public double getTotalBankBalance() {

		double totalBalance = 0;
		
		List<Customer> all = cri.findAll();

		for (Customer c : all) {
			
			double balance = c.getBalance();
			
			totalBalance = totalBalance + balance;
		}

		return totalBalance;
	}

}
