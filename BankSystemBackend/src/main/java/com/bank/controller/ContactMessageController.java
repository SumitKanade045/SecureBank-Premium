
package com.bank.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.bank.entity.ContactMessage;
import com.bank.service.ContactMessageServiceI;

@RestController
@RequestMapping("/contact")
@CrossOrigin("*")
public class ContactMessageController {

	@Autowired
	private ContactMessageServiceI csi;

	@PostMapping("/send")
	public ContactMessage sendMessage(@RequestBody ContactMessage contactMessage) {

		ContactMessage message = csi.sendMessage(contactMessage);
		
		return message;
	}

	@GetMapping("/admin/messages")
	public List<ContactMessage>getAllMessages() {
		
		List<ContactMessage> list = csi.getAllMessages();

		return list;
	}

	@GetMapping("/admin/message/{id}")
	public ContactMessage getMessageById(@PathVariable Long id) {

		ContactMessage message =  csi.getMessageById(id);
		
		return message;
	}

	@PutMapping("/admin/message/{id}/{status}")
	public ContactMessage updateStatus(@PathVariable Long id, @PathVariable String status) {

		ContactMessage message = csi.updateStatus(id, status);
		
		return message;
	}


	@DeleteMapping("/admin/message/{id}")
	public String deleteMessage(@PathVariable Long id) {

		String msg = csi.deleteMessage(id);
		
		return msg;
	}
}
