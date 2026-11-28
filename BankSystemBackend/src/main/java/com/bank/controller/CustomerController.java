package com.bank.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bank.entity.Customer;
import com.bank.entity.Deposite;
import com.bank.entity.ProfileRequest;
import com.bank.entity.Transaction;
import com.bank.entity.Withdrawal;
import com.bank.service.CustomerServiceI;

@CrossOrigin("*")
@RestController
@RequestMapping("/customer")
public class CustomerController {

	@Autowired
	private CustomerServiceI csi;

	@PostMapping("/register")
	public Customer registerCustomer(@RequestBody Customer cus) {

		Customer c = csi.registerCustomer(cus);

		return c;
	}

	@GetMapping("/getCustomerBy/{id}")
	public Customer getCustomerDataById(@PathVariable long id) {

		Customer c = csi.getCustomerDataById(id);

		return c;

	}

	@GetMapping("/login/{email}/{password}")
	public Customer customerLogin(@PathVariable String email, @PathVariable String password) {

		Customer c = csi.customerLogin(email, password);

		return c;

	}

	//Unused
	@GetMapping("/checkBalance/{accountNumber}/{password}")
	public double checkBalance(@PathVariable String accountNumber, @PathVariable String password) {

		double balance = csi.checkBalance(accountNumber, password);

		return balance;

	}

	@PostMapping("/depositeMoney/{accountNumber}")
	public String depositeMoney(@RequestBody Deposite dep, @PathVariable String accountNumber) {

		String msg = csi.depositeMoney(dep, accountNumber);

		return msg;
	}

	@PostMapping("/withdrawalMoney/{accountNumber}/{password}")
	public String withdrawalMoney(@PathVariable String accountNumber, @PathVariable String password,
			@RequestBody Withdrawal with) {

		String msg = csi.withdrawalMoney(accountNumber, password, with);

		return msg;
	}

	@GetMapping("/viewTran/{accountNumber}")
	public List<Transaction> viewTransactionHistory(@PathVariable String accountNumber) {

		List<Transaction> t = csi.viewTransactionHistory(accountNumber);

		return t;
	}



	@PostMapping("/createProfileRequest/{accountNumber}/{password}")
	public String createProfileRequest(@PathVariable String accountNumber, @PathVariable String password,
			@RequestBody ProfileRequest request) {

		return csi.createProfileRequest(accountNumber, password, request);
	}

	@GetMapping("/profileRequests/{accountNumber}")
	public List<ProfileRequest> getProfileRequestsByAccountNumber(@PathVariable String accountNumber) {

		List<ProfileRequest> requests = csi.getProfileRequestsByAccountNumber(accountNumber);

		return requests;
	}
	

}
