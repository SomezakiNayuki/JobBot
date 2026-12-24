package org.dizzybot.jobbot.common.message;

import lombok.RequiredArgsConstructor;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class Messages {
    private final MessageSource source;

    public String get(String key) {
        return source.getMessage(key, null, LocaleContextHolder.getLocale());
    }
}
