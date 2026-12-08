"use client";

import { InsightEditor } from "../../app/admin/insight-editor";

export function AdminDashboard({ email }: { email: string }) { return <InsightEditor email={email} />; }
