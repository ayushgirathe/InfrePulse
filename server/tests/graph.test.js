import test from "node:test";
import assert from "node:assert/strict";

import {
    calculateImpact
} from "../src/services/graph.service.js";

const edge = (source, target) => ({
    sourceService: source,
    targetService: target
});

test("Detects direct dependency impact", () => {
    const dependencies = [
        edge("A", "B")
    ];

    const result = calculateImpact("B", dependencies);

    assert.deepEqual(result, [
        {
            serviceId: "A",
            depth: 1,
            impactType: "DIRECT"
        }
    ]);
});

test("Detects indirect dependency impact", () => {
    const dependencies = [
        edge("A", "B"),
        edge("B", "C")
    ];

    const result = calculateImpact("C", dependencies);

    assert.equal(result.length, 2);
    assert.equal(result[0].serviceId, "B");
    assert.equal(result[0].depth, 1);
    assert.equal(result[1].serviceId, "A");
    assert.equal(result[1].depth, 2);
    assert.equal(result[1].impactType, "INDIRECT");
});

test("Handles cyclic dependencies", () => {
    const dependencies = [
        edge("A", "B"),
        edge("B", "C"),
        edge("C", "A")
    ];

    const result = calculateImpact("A", dependencies);

    assert.equal(result.length, 2);

    assert.ok(
        !result.some(service => service.serviceId === "A")
    );
});

test("Does not return duplicate impacted services", () => {
    const dependencies = [
        edge("A", "B"),
        edge("A", "C"),
        edge("B", "D"),
        edge("C", "D")
    ];

    const result = calculateImpact("D", dependencies);

    assert.equal(result.length, 3);

    const ids = result.map(service => service.serviceId);

    assert.equal(new Set(ids).size, 3);
});

test("Handles an isolated service", () => {
    const dependencies = [
        edge("A", "B")
    ];

    const result = calculateImpact("C", dependencies);

    assert.deepEqual(result, []);
});

test("Handles an empty graph", () => {
    assert.deepEqual(
        calculateImpact("A", []),
        []
    );
});

test("Excludes disconnected services", () => {
    const dependencies = [
        edge("A", "B"),
        edge("C", "D")
    ];

    const result = calculateImpact("B", dependencies);

    assert.equal(result.length, 1);
    assert.equal(result[0].serviceId, "A");
});

test("Uses shortest dependency distance", () => {
    const dependencies = [
        edge("A", "B"),
        edge("B", "C"),
        edge("A", "C")
    ];

    const result = calculateImpact("C", dependencies);

    const serviceA = result.find(
        service => service.serviceId === "A"
    );

    assert.equal(serviceA.depth, 1);
    assert.equal(serviceA.impactType, "DIRECT");
});