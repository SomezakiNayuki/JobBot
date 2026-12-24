package org.dizzybot.jobbot.user;

public enum Visa {
    NONE("0"), STUDENT_VISA("500"), TEMPORARY_GRADUATE_VISA("485"),
    VISITOR("600"), EMPLOYER_NOMINATION_SCHEME("186");

    private final String code;

    Visa(String code) {
        this.code = code;
    }

    public static Visa fromCode(String code) {
        if (code == null || code.isEmpty()) return NONE;
        for (Visa visa : values()) {
            if (visa.code.equals(code)) return visa;
        }
        throw new IllegalArgumentException("Unsupported visa code");
    }
}
