"use client";

import { useEffect } from "react";
import { startTracking } from "@/lib/track";

export default function VisitorCount() {
  useEffect(() => startTracking(), []);
  return null;
}
