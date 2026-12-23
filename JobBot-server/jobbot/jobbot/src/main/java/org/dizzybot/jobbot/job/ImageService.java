package org.dizzybot.jobbot.job;

import lombok.RequiredArgsConstructor;
import org.dizzybot.jobbot.api.model.ImageView;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

import static org.dizzybot.jobbot.common.exception.ErrorCode.*;

@Service
@RequiredArgsConstructor
class ImageService {
    private static final byte[] PNG = {(byte) 137, 80, 78, 71, 13, 10, 26, 10};
    private static final byte[] JPEG = {(byte) 255, (byte) 216, (byte) 255};
    private final ImageRepository images;
    private final JobService jobs;

    @Transactional(readOnly = true)
    public List<ImageView> list(Long jobId) {
        jobs.require(jobId);
        return images.findByJobIdOrderByIdAsc(jobId).stream()
                .map(image -> new ImageView(image.getId(), image.getImage())).toList();
    }

    @Transactional
    public ImageView add(Long jobId, Long userId, byte[] bytes) {
        Job job = jobs.lockEditable(jobId, userId);
        if (!startsWith(bytes, PNG) && !startsWith(bytes, JPEG)) throw INVALID_IMAGE.exception();
        JobImage saved = images.save(new JobImage(job, bytes));
        return new ImageView(saved.getId(), saved.getImage());
    }

    private boolean startsWith(byte[] bytes, byte[] signature) {
        return bytes.length > signature.length
                && Arrays.equals(bytes, 0, signature.length, signature, 0, signature.length);
    }

    @Transactional
    public void delete(Long jobId, Long imageId, Long userId) {
        jobs.lockEditable(jobId, userId);
        if (images.deleteByJobIdAndId(jobId, imageId) == 0) throw IMAGE_NOT_FOUND.exception();
    }
}
