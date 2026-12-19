import test from "node:test";
import assert from "node:assert/strict";

import {
    classifyHealth
} from "../src/services/monitoring.service.js";

import {
    isPublicIP
} from "../src/utils/safeHttpRequest.js";

import {
    determineSeverity
} from "../src/services/incident.service.js";

test("Classifies successful fast response as UP", () => {
    assert.equal(
        classifyHealth(200, 500, 2000),
        "UP"
    );
});

test("Classifies slow response as DEGRADED", () => {
    assert.equal(
        classifyHealth(200, 3000, 2000),
        "DEGRADED"
    );
});

test("Classifies HTTP 503 as DOWN", () => {
    assert.equal(
        classifyHealth(503, 100, 2000),
        "DOWN"
    );
});

test("Classifies HTTP 404 as DOWN", () => {
    assert.equal(
        classifyHealth(404, 100, 2000),
        "DOWN"
    );
});

test("Classifies latency threshold boundary as UP", () => {
    assert.equal(
        classifyHealth(200, 2000, 2000),
        "UP"
    );
});

test("Classifies redirects as DOWN", () => {
    assert.equal(
        classifyHealth(302, 100, 2000),
        "DOWN"
    );
});

test("Blocks localhost IP", () => {
    assert.equal(isPublicIP("127.0.0.1"), false);
});

test("Blocks private network IP", () => {
    assert.equal(isPublicIP("192.168.1.1"), false);
});

test("Blocks link-local IP", () => {
    assert.equal(isPublicIP("169.254.169.254"), false);
});

test("Blocks IPv6 loopback", () => {
    assert.equal(isPublicIP("::1"), false);
});

test("Blocks IPv4-mapped private IPv6", () => {
    assert.equal(
        isPublicIP("::ffff:127.0.0.1"),
        false
    );
});

test("Allows public IP", () => {
    assert.equal(isPublicIP("8.8.8.8"), true);
});

test("Blocks invalid IP", () => {
    assert.equal(isPublicIP("invalid"), false);
});

test("Determines incident severity correctly", () => {
    assert.equal(determineSeverity(0), "LOW");
    assert.equal(determineSeverity(1), "MEDIUM");
    assert.equal(determineSeverity(2), "MEDIUM");
    assert.equal(determineSeverity(3), "HIGH");
    assert.equal(determineSeverity(4), "HIGH");
    assert.equal(determineSeverity(5), "CRITICAL");
});