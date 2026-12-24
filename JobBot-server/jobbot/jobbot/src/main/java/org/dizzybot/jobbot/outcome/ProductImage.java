package org.dizzybot.jobbot.outcome;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ProductImage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 2048)
    private String imageUrl;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Outcome outcome;

    ProductImage(Outcome outcome, String imageUrl) {
        this.outcome = outcome;
        this.imageUrl = imageUrl;
    }
}
