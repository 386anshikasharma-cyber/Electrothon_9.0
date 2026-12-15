"use client";
import React from "react";

const Devfolio_Button = () => {
    React.useEffect(() => {
        let script;
        const loadSdk = () => {
            script = document.createElement("script");
            script.src = "https://apply.devfolio.co/v2/sdk.js";
            script.async = true;
            script.defer = true;
            document.body.appendChild(script);
        };

        const idleId =
            typeof window.requestIdleCallback === "function"
                ? window.requestIdleCallback(loadSdk, { timeout: 2000 })
                : window.setTimeout(loadSdk, 1500);

        return () => {
            if (typeof window.cancelIdleCallback === "function") {
                window.cancelIdleCallback(idleId);
            } else {
                window.clearTimeout(idleId);
            }
            if (script && script.parentNode) {
                script.parentNode.removeChild(script);
            }
        };
    }, []);

    return (
        <div
            className="devfolio-button-wrap"
            style={{
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                width: "266px",
                height: "44px",
                overflow: "hidden",
                borderRadius: "4px",
            }}
        >
            <div
                className="apply-button"
                data-hackathon-slug="electrothon-9"
                data-button-theme="light"
                style={{ height: "44px", width: "312px" }}
            />
        </div>
    );
};

export default Devfolio_Button;