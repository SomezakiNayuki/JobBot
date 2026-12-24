package org.dizzybot.jobbot.job;

import org.dizzybot.jobbot.api.model.JobView;
import org.mapstruct.*;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
interface JobMapper {
    @Mapping(target = "employerId", source = "employer.id")
    @Mapping(target = "employeeId", source = "employee.id")
    @Mapping(target = "status", expression = "java(toStatus(job.statusAt(now)))")
    @Mapping(target = "available", expression = "java(job.availableAt(now))")
    JobView toView(Job job, @Context Instant now);

    List<JobView> toViews(List<Job> jobs, @Context Instant now);

    JobView.StatusEnum toStatus(JobStatus status);

    default OffsetDateTime utc(Instant value) {
        return value.atOffset(ZoneOffset.UTC);
    }
}
