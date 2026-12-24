package org.dizzybot.jobbot.job;

public enum JobStatus {
    TO_POST, POSTING, EXPIRED, IN_PROGRESS, DELAYED, COMPLETED;

    public boolean canMoveTo(JobStatus next) {
        return switch (this) {
            case IN_PROGRESS -> next == DELAYED || next == COMPLETED;
            case DELAYED -> next == IN_PROGRESS || next == COMPLETED;
            default -> false;
        };
    }
}
