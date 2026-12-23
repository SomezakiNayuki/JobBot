package org.dizzybot.jobbot.comment;

import org.dizzybot.jobbot.api.model.CommentView;
import org.dizzybot.jobbot.user.UserMapper;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", uses = UserMapper.class, unmappedTargetPolicy = ReportingPolicy.ERROR)
interface CommentMapper {
    CommentView toView(JobComment comment);
}
