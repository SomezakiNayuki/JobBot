package org.dizzybot.jobbot.comment;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.CommentsApi;
import org.dizzybot.jobbot.api.model.CommentInput;
import org.dizzybot.jobbot.api.model.CommentView;
import org.dizzybot.jobbot.common.security.UserSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CommentController implements CommentsApi {
    private final CommentService comments;
    private final UserSession session;

    @Override
    public ResponseEntity<List<CommentView>> listComments(Long jobId) {
        return ResponseEntity.ok(comments.list(jobId));
    }

    @Override
    public ResponseEntity<CommentView> addComment(Long jobId, CommentInput input) {
        return ResponseEntity.status(HttpStatus.CREATED).body(comments.add(jobId, session.requireUserId(), input));
    }

    @Override
    public ResponseEntity<Void> deleteComment(Long jobId, Long commentId) {
        comments.delete(jobId, commentId, session.requireUserId());
        return ResponseEntity.noContent().build();
    }
}
