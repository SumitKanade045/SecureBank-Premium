package com.bank.service;

import java.util.List;

import com.bank.entity.ContactMessage;

public interface ContactMessageServiceI {

	ContactMessage sendMessage(ContactMessage contactMessage);

	List<ContactMessage> getAllMessages();

	ContactMessage getMessageById(Long id);

	ContactMessage updateStatus(Long id, String status);

	String deleteMessage(Long id);

}
