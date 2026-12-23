package org.dizzybot.jobbot.controllers.job.requests;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class JobComment {

    public Long authorId;

    public Long replyToUserId;

    @NotBlank
    @Size(max = 255)
    public String content;

}
