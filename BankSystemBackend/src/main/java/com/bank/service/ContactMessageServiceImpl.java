
package com.bank.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.bank.entity.ContactMessage;
import com.bank.exception.ResourceNotFoundException;
import com.bank.repository.ContactMessageRepository;

@Service
public class ContactMessageServiceImpl implements ContactMessageServiceI {

	@Autowired
	private ContactMessageRepository cri;

	public ContactMessage sendMessage(ContactMessage contactMessage) {

		contactMessage.setId(null);
		contactMessage.setStatus("UNREAD");
		contactMessage.setCreatedAt(LocalDateTime.now());

		return cri.save(contactMessage);
	}

	public List<ContactMessage> getAllMessages() {

		return cri.findAllByOrderByCreatedAtDesc();
	}

	public ContactMessage getMessageById(Long id) {

		Optional<ContactMessage> byId = cri.findById(id);

		if (byId.isPresent()) {

			ContactMessage contactMessage = byId.get();

			return contactMessage;
		}

		else {

			throw new ResourceNotFoundException("Contact message not found with ID: " + id);
		}
	}

	public ContactMessage updateStatus(Long id, String status) {

		ContactMessage contactMessage = getMessageById(id);

		if (!status.equals("UNREAD") && !status.equals("READ") && !status.equals("REPLIED")) {

			throw new ResourceNotFoundException("Invalid message status");
		}

		contactMessage.setStatus(status);

		return cri.save(contactMessage);
	}

	public String deleteMessage(Long id) {

		ContactMessage contactMessage = getMessageById(id);

		cri.delete(contactMessage);

		return "Message deleted successfully";
	}
}
