
package com.bank.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	// 404 - Resource Not Found
	@ExceptionHandler(ResourceNotFoundException.class)
	@ResponseStatus(HttpStatus.NOT_FOUND)
	public ApiError handleNotFound(ResourceNotFoundException ex) {

		ApiError error = new ApiError(java.time.LocalDateTime.now(), 404, "Not Found", ex.getMessage(), "");

		return error;
	}

	// 401 - Invalid Credentials
	@ExceptionHandler(InvalidCredentialsException.class)
	@ResponseStatus(HttpStatus.UNAUTHORIZED)
	public ApiError handleInvalidCredentials(InvalidCredentialsException ex) {

		ApiError error = new ApiError(java.time.LocalDateTime.now(), 401, "Unauthorized", ex.getMessage(), "");

		return error;
	}

	// 400 - Invalid Input
	@ExceptionHandler(IllegalArgumentException.class)
	@ResponseStatus(HttpStatus.BAD_REQUEST)
	public ApiError handleBadRequest(IllegalArgumentException ex) {

		ApiError error = new ApiError(java.time.LocalDateTime.now(), 400, "Bad Request", ex.getMessage(), "");

		return error;
	}

	// 409 - Duplicate Records
	@ExceptionHandler(DataIntegrityViolationException.class)
	@ResponseStatus(HttpStatus.CONFLICT)
	public ApiError handleDuplicateData(DataIntegrityViolationException ex) {

		ApiError error = new ApiError(java.time.LocalDateTime.now(), 409, "Conflict", "This record already exists.",
				"");

		return error;
	}

	// 500 - Unexpected Errors
	@ExceptionHandler(Exception.class)
	@ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
	public ApiError handleAllExceptions(Exception ex) {

		ex.printStackTrace();

		ApiError error = new ApiError(java.time.LocalDateTime.now(), 500, "Internal Server Error",
				"Something went wrong. Please try again later.", "");

		return error;
	}
}
