package com.bank;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BankSystemBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BankSystemBackendApplication.class, args);
		
        System.out.println("================================");
        System.out.println(" SecureBank Backend Started");
        System.out.println("================================");
	}

}
