package org.dizzybot.jobbot.payment;

import jakarta.persistence.*;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Positive;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.dizzybot.jobbot.job.Job;

import java.math.BigDecimal;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Payment {
    public enum Status { UNPAID, SUCCESSFULLY_PAID, ABNORMAL }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long transactionId;

    @Positive @Digits(integer = 10, fraction = 2)
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Account payer;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Account payee;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Job job;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.UNPAID;

    public Payment(Job job, BigDecimal amount, Account payer, Account payee) {
        this.job = job;
        this.amount = amount;
        this.payer = payer;
        this.payee = payee;
    }
}
