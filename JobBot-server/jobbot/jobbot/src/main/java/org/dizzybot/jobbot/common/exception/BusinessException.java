package org.dizzybot.jobbot.common.exception;

import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {
    private final ErrorCode code;

    BusinessException(ErrorCode code) {
        super(code.name());
        this.code = code;
    }
}
