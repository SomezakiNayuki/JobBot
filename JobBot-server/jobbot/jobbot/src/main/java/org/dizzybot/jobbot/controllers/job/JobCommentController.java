package org.dizzybot.jobbot.controllers.job;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.controllers.general.responses.GeneralResponse;
import org.dizzybot.jobbot.controllers.general.responses.ResponseStatusEnum;
import org.dizzybot.jobbot.controllers.job.messages.JobControllerMessage;
import org.dizzybot.jobbot.controllers.job.requests.JobComment;
import org.dizzybot.jobbot.controllers.job.responses.JobCommentResponse;
import org.dizzybot.jobbot.entities.Job;
import org.dizzybot.jobbot.entities.User;
import org.dizzybot.jobbot.repositories.JobCommentRepository;
import org.dizzybot.jobbot.services.JobService;
import org.dizzybot.jobbot.services.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.dizzybot.jobbot.controllers.user.UserController.SESSION_USER_ID;
import static org.springframework.http.HttpStatus.*;

@RestController
@RequestMapping("/api/job")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true")
@RequiredArgsConstructor
public class JobCommentController {
    private final JobCommentRepository comments;
    private final JobService jobService;
    private final UserService userService;

    @GetMapping("/get/{jobId}/comments")
    public List<JobCommentResponse> getComments(@PathVariable Long jobId) {
        requireJob(jobId);
        return comments.findByJobIdOrderByIdAsc(jobId).stream()
                .map(JobCommentResponse::from).toList();
    }

    @PostMapping("/addComment/{jobId}")
    public GeneralResponse addComment(@PathVariable Long jobId, @Valid @RequestBody JobComment request,
            @SessionAttribute(name = SESSION_USER_ID, required = false) Long userId) {
        requireSignedInUser(userId, request.getAuthorId());
        Job job = requireJob(jobId);
        User author = userService.findById(userId);
        if (author == null) {
            throw new ResponseStatusException(UNAUTHORIZED);
        }

        User recipient = null;
        if (request.getReplyToUserId() != null) {
            if (!comments.existsByJobIdAndAuthorId(jobId, request.getReplyToUserId())) {
                throw new ResponseStatusException(NOT_FOUND, "Reply recipient has no comment on this job");
            }
            recipient = userService.findById(request.getReplyToUserId());
        }

        var comment = comments.save(new org.dizzybot.jobbot.entities.JobComment(
                request.getContent().strip(), job, author, recipient));
        return new GeneralResponse(ResponseStatusEnum.SUCCESS, JobControllerMessage.COMMENT_ADDED.getMessage(),
                JobCommentResponse.from(comment));
    }

    @DeleteMapping("/deleteComment/{jobId}/{userId}/{commentId}")
    public GeneralResponse deleteComment(@PathVariable Long jobId, @PathVariable Long userId,
            @PathVariable Long commentId, @SessionAttribute(name = SESSION_USER_ID, required = false) Long sessionUserId) {
        requireSignedInUser(sessionUserId, userId);
        var comment = comments.findByJobIdAndId(jobId, commentId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND));
        if (!sessionUserId.equals(comment.getAuthor().getId())) {
            throw new ResponseStatusException(FORBIDDEN);
        }
        comments.delete(comment);
        return new GeneralResponse(ResponseStatusEnum.SUCCESS, JobControllerMessage.COMMENT_DELETED.getMessage());
    }

    private Job requireJob(Long jobId) {
        Job job = jobService.findById(jobId);
        if (job == null) {
            throw new ResponseStatusException(NOT_FOUND);
        }
        return job;
    }

    private void requireSignedInUser(Long sessionUserId, Long claimedUserId) {
        if (sessionUserId == null) {
            throw new ResponseStatusException(UNAUTHORIZED);
        }
        if (!sessionUserId.equals(claimedUserId)) {
            throw new ResponseStatusException(FORBIDDEN);
        }
    }
}
