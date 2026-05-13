package com.cts.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TripLogStatus {
    STARTED,
    IN_PROGRESS,
    COMPLETED,
    DELAYED,
    CANCELLED;

    @JsonCreator
    public static TripLogStatus fromString(String value) {
        return TripLogStatus.valueOf(value.toUpperCase());
    }

    @JsonValue
    public String toValue() {
        return name();
    }
}