package org.dizzybot.jobbot.job;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.dizzybot.jobbot.user.User;

import java.math.BigDecimal;
import java.time.Instant;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Job {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal pay;

    @Column(nullable = false)
    private String location;

    @Column(name = "starts_at", nullable = false)
    private Instant time;

    @Column(nullable = false)
    private Instant expiresAt;

    @Column(nullable = false, length = 4000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private JobStatus status = JobStatus.POSTING;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private User employer;

    @ManyToOne(fetch = FetchType.LAZY)
    private User employee;

    Job(User employer) {
        this.employer = employer;
    }

    void update(String title, BigDecimal pay, String location, Instant time,
                Instant deadline, String description, Instant now) {
        Instant expires = deadline == null ? time : deadline;
        if (!expires.isAfter(now) || expires.isAfter(time)) throw INVALID_SCHEDULE.exception();
        if (pay.signum() <= 0 || pay.stripTrailingZeros().scale() > 2) throw INVALID_PAY.exception();
        this.title = title.strip();
        this.pay = pay;
        this.location = location.strip();
        this.time = time;
        this.expiresAt = expires;
        this.description = description.strip();
    }

    public JobStatus statusAt(Instant now) {
        return status == JobStatus.POSTING && !expiresAt.isAfter(now) ? JobStatus.EXPIRED : status;
    }

    public boolean availableAt(Instant now) {
        return employee == null && statusAt(now) == JobStatus.POSTING;
    }

    void requireOwner(Long userId) {
        if (!employer.getId().equals(userId)) throw NOT_OWNER.exception();
    }

    void requireEditable(Long userId, Instant now) {
        requireOwner(userId);
        if (!availableAt(now)) throw JOB_UNAVAILABLE.exception();
    }

    void changeStatus(Long userId, JobStatus next) {
        if (employee == null || !employee.getId().equals(userId)) throw NOT_ASSIGNED.exception();
        if (!status.canMoveTo(next)) throw INVALID_TRANSITION.exception();
        status = next;
    }
}
