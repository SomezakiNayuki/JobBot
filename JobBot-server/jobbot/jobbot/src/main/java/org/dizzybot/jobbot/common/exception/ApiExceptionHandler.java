package org.dizzybot.jobbot.common.exception;

import jakarta.validation.ConstraintViolationException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.dizzybot.jobbot.common.message.Messages;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;

@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {
    private final Messages messages;

    @ExceptionHandler(BusinessException.class)
    ProblemDetail business(BusinessException ex) {
        return problem(ex.getCode());
    }

    @ExceptionHandler(ConstraintViolationException.class)
    ProblemDetail validation(ConstraintViolationException ex) {
        ProblemDetail result = problem(INVALID_REQUEST);
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getConstraintViolations().forEach(v ->
                errors.putIfAbsent(v.getPropertyPath().toString(), v.getMessage()));
        result.setProperty("errors", errors);
        return result;
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail conflict(DataIntegrityViolationException ex) {
        return problem(DATA_CONFLICT);
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
                                                               HttpStatusCode status, WebRequest request) {
        ErrorCode code = switch (status.value()) {
            case 413 -> UPLOAD_TOO_LARGE;
            case 409 -> DATA_CONFLICT;
            default -> status.is5xxServerError() ? INTERNAL_ERROR : INVALID_REQUEST;
        };
        ProblemDetail result = problem(code);
        result.setStatus(status.value());
        if (ex instanceof MethodArgumentNotValidException invalid) {
            Map<String, String> errors = new LinkedHashMap<>();
            invalid.getFieldErrors().forEach(e -> errors.putIfAbsent(e.getField(), e.getDefaultMessage()));
            result.setProperty("errors", errors);
        }
        return super.handleExceptionInternal(ex, result, headers, status, request);
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail unexpected(Exception ex) {
        log.error("Unexpected API failure", ex);
        return problem(INTERNAL_ERROR);
    }

    private ProblemDetail problem(ErrorCode code) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(code.getStatus(), messages.get(code.name()));
        problem.setProperty("code", code.name());
        return problem;
    }
}
