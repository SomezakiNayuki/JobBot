package org.dizzybot.jobbot.comment;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.model.CommentInput;
import org.dizzybot.jobbot.api.model.CommentView;
import org.dizzybot.jobbot.job.Job;
import org.dizzybot.jobbot.job.JobService;
import org.dizzybot.jobbot.user.User;
import org.dizzybot.jobbot.user.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;

@Service
@RequiredArgsConstructor
class CommentService {
    private final CommentRepository comments;
    private final JobService jobs;
    private final UserService users;
    private final CommentMapper mapper;

    @Transactional(readOnly = true)
    public List<CommentView> list(Long jobId) {
        jobs.require(jobId);
        return comments.findByJobIdOrderByIdAsc(jobId).stream().map(mapper::toView).toList();
    }

    @Transactional
    public CommentView add(Long jobId, Long userId, CommentInput input) {
        Job job = jobs.require(jobId);
        User author = users.require(userId);
        User recipient = null;
        Long replyTo = input.getReplyToUserId();
        if (replyTo != null) {
            if (!comments.existsByJobIdAndAuthorId(jobId, replyTo)) throw RECIPIENT_NOT_FOUND.exception();
            recipient = users.require(replyTo);
        }
        return mapper.toView(comments.save(new JobComment(input.getContent(), job, author, recipient)));
    }

    @Transactional
    public void delete(Long jobId, Long commentId, Long userId) {
        JobComment comment = comments.findByJobIdAndId(jobId, commentId)
                .orElseThrow(COMMENT_NOT_FOUND::exception);
        if (!userId.equals(comment.getAuthor().getId())) throw NOT_OWNER.exception();
        comments.delete(comment);
    }
}
