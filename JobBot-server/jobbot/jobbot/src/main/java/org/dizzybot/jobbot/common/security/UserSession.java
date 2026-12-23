package org.dizzybot.jobbot.common.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import static org.dizzybot.jobbot.common.exception.ErrorCode.SIGN_IN_REQUIRED;

@Component
@RequiredArgsConstructor
public class UserSession {
    private static final String USER_ID = "userId";
    private final HttpServletRequest request;

    public Long requireUserId() {
        HttpSession session = request.getSession(false);
        if (session == null || !(session.getAttribute(USER_ID) instanceof Long id)) {
            throw SIGN_IN_REQUIRED.exception();
        }
        return id;
    }

    public void signIn(Long id) {
        HttpSession session = request.getSession();
        request.changeSessionId();
        session.setAttribute(USER_ID, id);
    }

    public void logout() {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }
}
