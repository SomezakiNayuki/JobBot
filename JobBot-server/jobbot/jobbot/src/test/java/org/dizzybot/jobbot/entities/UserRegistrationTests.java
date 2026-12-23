package org.dizzybot.jobbot.entities;

import org.dizzybot.jobbot.repositories.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = "spring.jpa.properties.hibernate.auto_quote_keyword=true")
@ActiveProfiles("test")
class UserRegistrationTests {
    @Autowired
    private UserRepository users;

    @Autowired
    private TestEntityManager entityManager;

    @Test
    void registrationPersistsSeparateAccountsBeforeBankDetailsAreProvided() {
        users.saveAndFlush(new User("first", "password", "first@example.com"));
        users.saveAndFlush(new User("second", "password", "second@example.com"));
        entityManager.clear();

        User first = users.findByEmail("first@example.com");
        User second = users.findByEmail("second@example.com");
        assertSame(first, first.getAccount().getUser());
        assertSame(second, second.getAccount().getUser());
        assertNotEquals(first.getAccount().getId(), second.getAccount().getId());
        assertNull(first.getAccount().getAccountNumber());
        assertNull(second.getAccount().getAccountNumber());
    }
}
