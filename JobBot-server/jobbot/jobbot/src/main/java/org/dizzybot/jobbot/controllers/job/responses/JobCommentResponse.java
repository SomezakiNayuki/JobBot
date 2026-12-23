package org.dizzybot.jobbot.controllers.job.responses;

import org.dizzybot.jobbot.entities.JobComment;
import org.dizzybot.jobbot.entities.User;

public record JobCommentResponse(Long id, String content, Author author, Author replyToUser) {
    public record Author(Long id, String username) {
        static Author from(User user) {
            return user == null ? null : new Author(user.getId(), user.getUsername());
        }
    }

    public static JobCommentResponse from(JobComment comment) {
        return new JobCommentResponse(comment.getId(), comment.getContent(),
                Author.from(comment.getAuthor()), Author.from(comment.getReplyToUser()));
    }
}
