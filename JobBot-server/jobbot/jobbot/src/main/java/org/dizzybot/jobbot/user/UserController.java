package org.dizzybot.jobbot.user;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.UsersApi;
import org.dizzybot.jobbot.api.model.*;
import org.dizzybot.jobbot.common.message.Messages;
import org.dizzybot.jobbot.common.security.UserSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

@RestController
@RequiredArgsConstructor
public class UserController implements UsersApi {
    private final UserService users;
    private final UserSession session;
    private final Messages messages;

    @Override
    public ResponseEntity<SessionResponse> register(Registration input) {
        Long id = users.register(input);
        return ResponseEntity.created(URI.create("/api/users/" + id)).body(signIn(id, "USER_CREATED"));
    }

    @Override
    public ResponseEntity<SessionResponse> authenticate(Credentials input) {
        return ResponseEntity.ok(signIn(users.authenticate(input), "USER_AUTHENTICATED"));
    }

    @Override
    public ResponseEntity<Void> logout() {
        session.logout();
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<PublicUser> getUser(Long userId) {
        return ResponseEntity.ok(users.get(userId));
    }

    private SessionResponse signIn(Long id, String key) {
        session.signIn(id);
        return new SessionResponse("SUCCESS", messages.get(key), new SessionUser(id));
    }
}
