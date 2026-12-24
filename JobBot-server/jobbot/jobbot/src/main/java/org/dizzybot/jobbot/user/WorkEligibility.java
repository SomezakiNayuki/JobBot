package org.dizzybot.jobbot.user;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.util.StringUtils;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class WorkEligibility {
    @Id
    private Long id;

    @MapsId @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false)
    private boolean declared;

    @Column(nullable = false)
    private boolean citizen;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Visa visa = Visa.NONE;

    @Column(length = 80)
    private String idCardNumber;

    WorkEligibility(User user) {
        this.user = user;
    }

    public void declare(boolean declared, boolean citizen, Visa visa, String idCardNumber) {
        this.declared = declared;
        this.citizen = citizen;
        this.visa = visa;
        this.idCardNumber = idCardNumber;
    }

    // Demo policy only. No external identity or visa verification is performed.
    public boolean isEligibleToWork() {
        return declared && StringUtils.hasText(idCardNumber)
                && (citizen || (visa != null && visa != Visa.NONE && visa != Visa.VISITOR));
    }
}
