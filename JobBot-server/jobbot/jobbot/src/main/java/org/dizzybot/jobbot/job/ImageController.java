package org.dizzybot.jobbot.job;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.ImagesApi;
import org.dizzybot.jobbot.api.model.ImageView;
import org.dizzybot.jobbot.common.security.UserSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class ImageController implements ImagesApi {
    private final ImageService images;
    private final UserSession session;

    @Override
    public ResponseEntity<List<ImageView>> getImages(Long jobId) {
        return ResponseEntity.ok(images.list(jobId));
    }

    @Override
    public ResponseEntity<ImageView> addImage(Long jobId, MultipartFile file) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(images.add(jobId, session.requireUserId(), file.getBytes()));
        } catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
    }

    @Override
    public ResponseEntity<Void> deleteImage(Long jobId, Long imageId) {
        images.delete(jobId, imageId, session.requireUserId());
        return ResponseEntity.noContent().build();
    }
}
