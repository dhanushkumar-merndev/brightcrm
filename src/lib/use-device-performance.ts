"use client";

import * as React from "react";

type NavigatorWithSignals = Navigator & {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
};

function detectLowEndDevice() {
  const nav = navigator as NavigatorWithSignals;
  const memoryGb = nav.deviceMemory;
  const cores = nav.hardwareConcurrency;
  const connection = nav.connection;
  const effectiveType = connection?.effectiveType;

  return (
    Boolean(connection?.saveData) ||
    (typeof memoryGb === "number" && memoryGb <= 4) ||
    (typeof cores === "number" && cores <= 4) ||
    effectiveType === "slow-2g" ||
    effectiveType === "2g"
  );
}

export function useLowEndDevice() {
  const [isLowEndDevice, setIsLowEndDevice] = React.useState(false);

  React.useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setIsLowEndDevice(detectLowEndDevice());
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  return isLowEndDevice;
}
