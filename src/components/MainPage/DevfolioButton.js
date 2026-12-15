"use client";
import React from "react";

const Devfolio_Button = () => {
    React.useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://apply.devfolio.co/v2/sdk.js";
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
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