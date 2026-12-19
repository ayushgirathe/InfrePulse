import test from "node:test";
import assert from "node:assert/strict";

import {
    formatIncidentDuration,
    formatIncidentDate,
    getIncidentServiceName
} from "../src/utils/incidentUtils.js";

const start = "2026-01-01T10:00:00.000Z";

test("formats duration in seconds", () => {
    assert.equal(
        formatIncidentDuration(
            start,
            "2026-01-01T10:00:30.000Z"
        ),
        "30s"
    );
});

test("formats duration in minutes and seconds", () => {
    assert.equal(
        formatIncidentDuration(
            start,
            "2026-01-01T10:05:20.000Z"
        ),
        "5m 20s"
    );
});

test("formats duration in hours and minutes", () => {
    assert.equal(
        formatIncidentDuration(
            start,
            "2026-01-01T12:15:00.000Z"
        ),
        "2h 15m"
    );
});

test("formats incidents lasting multiple days", () => {
    assert.equal(
        formatIncidentDuration(
            start,
            "2026-01-03T13:20:00.000Z"
        ),
        "2d 3h 20m"
    );
});

test("calculates elapsed duration for open incidents", () => {
    const now = new Date(
        "2026-01-01T10:10:00.000Z"
    ).getTime();

    assert.equal(
        formatIncidentDuration(start, null, now),
        "10m 0s"
    );
});

test("resolved duration remains independent of current time", () => {
    const now = new Date(
        "2026-01-05T10:00:00.000Z"
    ).getTime();

    assert.equal(
        formatIncidentDuration(
            start,
            "2026-01-01T11:00:00.000Z",
            now
        ),
        "1h 0m"
    );
});

test("handles missing start timestamp", () => {
    assert.equal(
        formatIncidentDuration(null, null),
        "—"
    );
});

test("handles invalid timestamps", () => {
    assert.equal(
        formatIncidentDuration("invalid", null),
        "—"
    );
});

test("prevents negative incident duration", () => {
    assert.equal(
        formatIncidentDuration(
            start,
            "2026-01-01T09:00:00.000Z"
        ),
        "0s"
    );
});

test("handles invalid incident dates", () => {
    assert.equal(
        formatIncidentDate("invalid"),
        "—"
    );
});

test("extracts populated service name", () => {
    assert.equal(
        getIncidentServiceName({
            serviceId: {
                name: "GitHub API"
            }
        }),
        "GitHub API"
    );
});

test("handles missing service references", () => {
    assert.equal(
        getIncidentServiceName({
            serviceId: null
        }),
        "Unavailable service"
    );
});