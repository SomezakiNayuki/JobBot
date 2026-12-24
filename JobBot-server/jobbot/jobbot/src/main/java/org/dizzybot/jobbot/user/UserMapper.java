package org.dizzybot.jobbot.user;

import org.dizzybot.jobbot.api.model.PublicUser;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface UserMapper {
    PublicUser toView(User user);
}
