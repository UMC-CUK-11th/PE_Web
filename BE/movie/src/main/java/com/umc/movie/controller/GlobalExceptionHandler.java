package com.umc.movie.controller;

import com.umc.movie.dto.ApiResponse;
import com.umc.movie.exception.ApiException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ApiException.class)
  public ResponseEntity<ApiResponse<Void>> handleApiException(ApiException exception) {
    return ResponseEntity.status(exception.getStatus())
        .body(ApiResponse.failure(exception.getCode(), exception.getMessage()));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiResponse<Void>> handleValidation(
      MethodArgumentNotValidException exception
  ) {
    String message = exception.getBindingResult()
        .getFieldErrors()
        .get(0)
        .getDefaultMessage();

    return ResponseEntity.badRequest()
        .body(ApiResponse.failure("COMMON4001", message));
  }

  @ExceptionHandler({DataIntegrityViolationException.class, IllegalArgumentException.class})
  public ResponseEntity<ApiResponse<Void>> handleConflict(Exception exception) {
    String causeMessage = exception instanceof DataIntegrityViolationException
        ? exception.getCause() == null ? "" : String.valueOf(exception.getCause().getMessage())
        : "";
    if (causeMessage.toLowerCase().contains("uk_favorite_member_movie")) {
      return ResponseEntity.status(409)
          .body(ApiResponse.failure("FAVORITE409_1", "이미 즐겨찾기에 등록된 영화입니다."));
    }
    String message = exception instanceof IllegalArgumentException
        ? exception.getMessage()
        : "이미 존재하는 데이터입니다.";

    return ResponseEntity.status(409)
        .body(ApiResponse.failure("COMMON4091", message));
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<ApiResponse<Void>> handleResponseStatus(
      ResponseStatusException exception
  ) {
    int status = exception.getStatusCode().value();
    return ResponseEntity.status(status)
        .body(ApiResponse.failure("COMMON" + status, exception.getReason()));
  }
}
