package org.dizzybot.jobbot.controllers.user.requests;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.Setter;

@JsonIgnoreProperties(ignoreUnknown = true) // TODO: testing only
@Getter
@Setter
public class CreateUserRequest {

    public String username;

    public String email;

    public String password;

    public boolean workEligible;

    public String visaType;

    public String idCardNumber;

}
