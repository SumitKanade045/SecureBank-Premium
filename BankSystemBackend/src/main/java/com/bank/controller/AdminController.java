package com.bank.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bank.entity.Admin;
import com.bank.entity.Customer;
import com.bank.entity.ProfileRequest;
import com.bank.entity.Transaction;
import com.bank.service.AdminServiceI;
import com.bank.service.AdminServiceimpl;

@CrossOrigin("*")
@RestController
@RequestMapping("/admin")
public class AdminController {

	@Autowired
	private AdminServiceI asi;

	//Unused
	@PostMapping("/addAdmin")
	public Admin makeAdmin(@RequestBody Admin admin) {

		Admin ad = asi.makeAdmin(admin);

		return ad;
	}

	@GetMapping("/login/{username}/{password}")
	public Admin login(@PathVariable String username, @PathVariable String password) {

		Admin a = asi.adminLogin(username, password);

		return a;

	}

	@GetMapping("/viewAllCustomers")
	public List<Customer> viewAllCustomers() {

		List<Customer> list = asi.viewAllCustomers();

		return list;
	}

	
	@GetMapping("/viewAllTransactions")
	public List<Transaction> viewAllTransactions() {

		List<Transaction> list = asi.viewAllTransactions();

		return list;
	}

	//Unused
	@GetMapping("/viewAllTransactionsById/{id}")
	public List<Transaction> viewAllTransactionsById(@PathVariable Long id) {

		List<Transaction> list = asi.viewAllTransactionsById(id);

		return list;
	}


	//Unused
	@GetMapping("/findById/{id}")
	public Customer findById(@PathVariable long id) {

		Customer c = asi.findById(id);

		return c;

	}

	@DeleteMapping("/deleteById/{id}")
	public String deleteById(@PathVariable Long id) {

		String msg = asi.deleteById(id);

		return msg;
	}

	@PutMapping("/updateCustomer/{id}")
	public Customer updateCustomerById(@PathVariable long id, @RequestBody Customer cus) {

		Customer c = asi.updateCustomerById(id, cus);

		return c;
	}

	@PatchMapping("/changeAccountStatus/{id}/{accountStatus}")
	public String changeAccountStatus(@PathVariable String accountStatus, @PathVariable Long id) {

		String msg = asi.changeAccountStatus(accountStatus, id);

		return msg;

	}
	
	//Unused
	@GetMapping("/viewCustomerByAccountStatus/{accountStatus}")
	public List<Customer> viewCustomerByAccountStatus(@PathVariable String accountStatus) {

		List<Customer> list = asi.viewCustomerByAccountStatus(accountStatus);

		return list;

	}

	@PatchMapping("/changePassword/{id}/{pass}")
	public String changePassword(@PathVariable String pass, @PathVariable Long id) {

		String msg = asi.changePassword(pass, id);

		return msg;
	}

	@GetMapping("/viewAllProfileRequest")
	public List<ProfileRequest> viewAllProfileRequest() {

		List<ProfileRequest> list = asi.viewAllProfileRequest();

		return list;

	}

	//Unused
	@GetMapping("/viewProfileRequestByCustomerId/{id}")
	public List<ProfileRequest> viewProfileRequestById(@PathVariable long id) {

		List<ProfileRequest> list = asi.viewProfileRequestById(id);

		return list;

	}

	//Unused
	@GetMapping("/viewProfileRequestByStatus/{status}")
	public List<ProfileRequest> viewProfileRequestByStatus(@PathVariable String status) {

		List<ProfileRequest> list = asi.viewProfileRequestByStatus(status);

		return list;

	}
	
	//Unused
	@GetMapping("/viewProfileRequestByAccountNumber/{accountNumber}")
	public List<ProfileRequest> viewProfileRequestByAccountNumber(@PathVariable String accountNumber) {

		List<ProfileRequest> list = asi.viewProfileRequestByAccountNumber(accountNumber);

		return list;

	}

	@GetMapping("/findAdminById/{id}")
	public Admin findAdminById(@PathVariable Long id) {
		return asi.findAdminById(id);
	}

	@PutMapping("/updateAdmin/{id}")
	public Admin updateAdmin(@PathVariable Long id, @RequestBody Admin admin) {
		return asi.updateAdmin(id, admin);
	}

	@PatchMapping("/processProfileRequest/{id}/{status}")
	public String processProfileRequest(@PathVariable Long id, @PathVariable String status,
			@RequestBody ProfileRequest request) {

		return asi.processProfileRequest(id, status, request.getAdminRemark());
	}
	
	@GetMapping("/getActiveCustomers")
	public long getActiveCustomers() {

	long active = asi.getActiveCustomers();
	
	return active;
	
	}
	
	@GetMapping("/getInactiveCustomers")
	public long getInactiveCustomers() {

	long inactive = asi.getInactiveCustomers();
	
	return inactive;
		
	}
	
	@GetMapping("/totalDeposits")
	public double totalDeposits() {
		
		double totalDeposits = asi.getTotalDeposits();
		
		return totalDeposits;
	}
	
	@GetMapping("/getTotalWithdrawals")
	public double getTotalWithdrawals() {
		
		double totalWithdrawal = asi.getTotalWithdrawals();
		
		return totalWithdrawal;
	}
	
	@GetMapping("/getSuccessfulTransactions")
	public long getSuccessfulTransactions() {
		
		long successfulTransactions = asi.getSuccessfulTransactions();
		
		return successfulTransactions;
	}
	
	@GetMapping("/getFailedTransactions")
	public long getFailedTransactions() {
		
		long failedTransactions = asi.getFailedTransactions();
		
		return failedTransactions;
	}
	
	@GetMapping("/getTotalBankBalance")
	public double getTotalBankBalance() {
		
		double totalBankBalance = asi.getTotalBankBalance();
		
		return totalBankBalance;
		
	}
	
}
