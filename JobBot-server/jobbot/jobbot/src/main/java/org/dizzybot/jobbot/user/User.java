package org.dizzybot.jobbot.user;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.dizzybot.jobbot.payment.Account;

@Entity
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 80)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false, unique = true, length = 254)
    private String email;

    @OneToOne(mappedBy = "user", cascade = CascadeType.PERSIST, optional = false, fetch = FetchType.LAZY)
    private WorkEligibility eligibility;

    @OneToOne(mappedBy = "user", cascade = CascadeType.PERSIST, optional = false, fetch = FetchType.LAZY)
    private UserProfile profile;

    @OneToOne(mappedBy = "user", cascade = CascadeType.PERSIST, optional = false, fetch = FetchType.LAZY)
    private Account account;

    public User(String username, String password, String email) {
        this.username = username.strip();
        this.password = password;
        this.email = email;
        eligibility = new WorkEligibility(this);
        profile = new UserProfile(this);
        account = new Account(this);
    }
}
