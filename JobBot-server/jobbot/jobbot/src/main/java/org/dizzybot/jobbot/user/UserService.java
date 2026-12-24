package org.dizzybot.jobbot.user;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.model.Credentials;
import org.dizzybot.jobbot.api.model.PublicUser;
import org.dizzybot.jobbot.api.model.Registration;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class UserService {
    private final UserRepository users;
    private final UserMapper mapper;

    @Transactional
    public Long register(Registration input) {
        if (users.existsByEmail(input.getEmail())) throw EMAIL_TAKEN.exception();
        User user = new User(input.getUsername(), input.getPassword(), input.getEmail());
        user.getEligibility().declare(Boolean.TRUE.equals(input.getWorkEligible()),
                Boolean.TRUE.equals(input.getCitizen()), Visa.fromCode(input.getVisaType()), input.getIdCardNumber());
        try {
            return users.saveAndFlush(user).getId();
        } catch (DataIntegrityViolationException ex) {
            // A concurrent registration can win the unique index after the initial check.
            if (ex.getCause() instanceof ConstraintViolationException violation
                    && violation.getConstraintName() != null
                    && violation.getConstraintName().contains("uk_users_email")) {
                throw EMAIL_TAKEN.exception();
            }
            throw ex;
        }
    }

    public Long authenticate(Credentials input) {
        return users.findByEmailAndPassword(input.getEmail(), input.getPassword())
                .orElseThrow(INVALID_CREDENTIALS::exception).getId();
    }

    public PublicUser get(Long id) {
        return mapper.toView(require(id));
    }

    public User require(Long id) {
        return users.findById(id).orElseThrow(USER_NOT_FOUND::exception);
    }
}
