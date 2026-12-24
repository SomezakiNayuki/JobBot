package org.dizzybot.jobbot.user;

import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserProfile {
    public enum Gender { MALE, FEMALE, NOT_DISCLOSE }

    @Id
    private Long id;

    @MapsId @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Setter private String name;
    @Setter private String phone;

    @Min(18) @Max(100) @Setter
    private Integer age;

    @Enumerated(EnumType.STRING) @Setter
    private Gender gender;

    UserProfile(User user) {
        this.user = user;
    }
}
