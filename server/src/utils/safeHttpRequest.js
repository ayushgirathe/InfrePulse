import http from "node:http";
import https from "node:https";
import dns from "node:dns/promises";
import ipaddr from "ipaddr.js";
import { performance } from "node:perf_hooks";

export const isPublicIP = (address) => {
    try {
        const ip = ipaddr.process(address);

        return ip.range() === "unicast";
    } catch {
        return false;
    }
};

export const safeHttpRequest = async (
    endpoint,
    timeout = 10000
) => {
    const start = performance.now();

    const url = new URL(endpoint);

    if (
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.hash
    ) {
        throw new Error("Invalid monitoring endpoint");
    }

    const expectedPort =
        url.protocol === "https:" ? "443" : "80";

    if (url.port && url.port !== expectedPort) {
        throw new Error("Unsupported monitoring port");
    }

    const hostname = url.hostname.replace(/^\[|\]$/g, "");

    let addresses;
    let dnsTimer;

    try {
        addresses = await Promise.race([
            dns.lookup(hostname, {
                all: true,
                verbatim: true
            }),

            new Promise((_, reject) => {
                dnsTimer = setTimeout(() => {
                    reject(new Error("DNS lookup timed out"));
                }, timeout);
            })
        ]);
    } finally {
        clearTimeout(dnsTimer);
    }

    if (
        addresses.length === 0 ||
        addresses.some(item => !isPublicIP(item.address))
    ) {
        throw new Error("Restricted network destination");
    }

    const selected = addresses[0];

    const transport =
        url.protocol === "https:" ? https : http;

    const remainingTime =
        timeout - (performance.now() - start);

    if (remainingTime <= 0) {
        throw new Error("Request timed out");
    }

    return new Promise((resolve, reject) => {
        const request = transport.request(
            url,
            {
                method: "GET",
                agent: false,
                family: selected.family,
                autoSelectFamily: false,

                headers: {
                    "User-Agent": "InfraPulse-Monitor/1.0",
                    "Accept": "*/*"
                },

                lookup: (_hostname, options, callback) => {
                    if (options.all) {
                        return callback(null, [selected]);
                    }

                    callback(
                        null,
                        selected.address,
                        selected.family
                    );
                }
            },

            response => {
                clearTimeout(timer);

                const result = {
                    statusCode: response.statusCode,
                    responseTime: Math.round(
                        performance.now() - start
                    )
                };

                response.destroy();

                resolve(result);
            }
        );

        const timer = setTimeout(() => {
            request.destroy(
                new Error("Request timed out")
            );
        }, remainingTime);

        request.on("error", error => {
            clearTimeout(timer);
            reject(error);
        });

        request.end();
    });
};