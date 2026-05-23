import { prisma } from "@/lib/prisma";
import { NotificationsClient } from "./NotificationsClient";

export default async function NotificationsPage() {
  const settings = await prisma.notificationSetting.findUnique({
    where: { id: "default" },
  });

  if (!settings) {
    return null;
  }

  return (
    <NotificationsClient
      initialSettings={{
        budgetAlertEnabled: settings.budgetAlertEnabled,
        budgetThresholdPercent: settings.budgetThresholdPercent,
        weeklyReportEnabled: settings.weeklyReportEnabled,
        reminderEnabled: settings.reminderEnabled,
        reminderDayOfWeek: settings.reminderDayOfWeek,
        pushEnabled: settings.pushEnabled,
        emailEnabled: settings.emailEnabled,
        emailAddress: settings.emailAddress ?? "",
      }}
    />
  );
}
