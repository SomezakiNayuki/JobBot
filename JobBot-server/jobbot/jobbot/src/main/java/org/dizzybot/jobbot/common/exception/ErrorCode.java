package org.dizzybot.jobbot.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

import static org.springframework.http.HttpStatus.*;

@RequiredArgsConstructor
@Getter
public enum ErrorCode {
    SIGN_IN_REQUIRED(UNAUTHORIZED),
    INVALID_CREDENTIALS(UNAUTHORIZED),
    EMAIL_TAKEN(CONFLICT),
    USER_NOT_FOUND(NOT_FOUND),
    JOB_NOT_FOUND(NOT_FOUND),
    COMMENT_NOT_FOUND(NOT_FOUND),
    IMAGE_NOT_FOUND(NOT_FOUND),
    RECIPIENT_NOT_FOUND(NOT_FOUND),
    NOT_OWNER(FORBIDDEN),
    NOT_ASSIGNED(FORBIDDEN),
    OWN_JOB(FORBIDDEN),
    NOT_ELIGIBLE(FORBIDDEN),
    JOB_UNAVAILABLE(CONFLICT),
    INVALID_TRANSITION(CONFLICT),
    INVALID_SCHEDULE(BAD_REQUEST),
    INVALID_PAY(BAD_REQUEST),
    INVALID_IMAGE(UNSUPPORTED_MEDIA_TYPE),
    INVALID_REQUEST(BAD_REQUEST),
    UPLOAD_TOO_LARGE(PAYLOAD_TOO_LARGE),
    DATA_CONFLICT(CONFLICT),
    INTERNAL_ERROR(INTERNAL_SERVER_ERROR);

    private final HttpStatus status;

    public BusinessException exception() {
        return new BusinessException(this);
    }
}
