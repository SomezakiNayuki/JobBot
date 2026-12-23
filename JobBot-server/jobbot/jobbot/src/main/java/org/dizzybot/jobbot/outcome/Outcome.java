package org.dizzybot.jobbot.outcome;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.dizzybot.jobbot.job.Job;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Outcome {
    public enum Status { TO_POST, POSTING, TAKEN, IN_PROGRESS, VERIFYING, COMPLETED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", unique = true)
    private Job job;

    @OneToMany(mappedBy = "outcome", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductImage> images = new ArrayList<>();

    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.TO_POST;

    public Outcome(Job job, String description) {
        this.job = job;
        this.description = description;
    }

    public void addImage(String url) {
        images.add(new ProductImage(this, url));
    }
}
