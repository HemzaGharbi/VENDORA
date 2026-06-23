"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { notificationApi, Notification } from "@/lib/notification";
import { useLocale } from "next-intl";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";

export default function NotificationBell() {
  const locale = useLocale();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { token, hydrated } = useAuthStore();

  useEffect(() => {
    const fetchCount = async () => {
      if (!hydrated || !token) return;

      try {
        const data = await notificationApi.getUnreadCount();
        setUnreadCount(data.count);
      } catch (error) {
        console.error(error);
      }
    };
    void fetchCount();

    const interval = setInterval(() => {
      void fetchCount();
    }, 30000);

    return () => clearInterval(interval);
  }, [hydrated, token]);

  const handleOpen = async () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      try {
        setLoading(true);
        const data = await notificationApi.findAll();
        setNotifications(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error(error);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.isRead) {
      try {
        await notificationApi.markAsRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, isRead: true } : n,
          ),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="relative text-zinc-400 hover:text-amber-400 transition"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* ✅ Mobile: ثابت بمنتصف الشاشة | Desktop: dropdown عادي بجانب الجرس */}
          <div
            className="
              fixed top-1/5 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-sm
              md:absolute md:top-auto md:left-auto md:translate-x-0 md:translate-y-0 md:mt-2 md:w-80 md:max-w-none
              bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl z-50 max-h-96 overflow-hidden flex flex-col
            "
          >
            <div className="flex items-center justify-between p-4 border-b border-zinc-800">
              <h3 className="font-semibold text-white">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  className="text-xs text-amber-400 hover:text-amber-300 transition"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="overflow-y-auto flex-1">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-400"></div>
                </div>
              ) : notifications.length === 0 ? (
                <p className="text-zinc-500 text-sm text-center py-8">
                  No notifications yet
                </p>
              ) : (
                notifications.map((notification) => (
                  <Link
                    key={notification.id}
                    href={
                      notification.orderId
                        ? `/${locale}/vendor/orders`
                        : `/${locale}/vendor`
                    }
                    onClick={() => {
                      void handleNotificationClick(notification);
                      setIsOpen(false);
                    }}
                    className={`block p-4 border-b border-zinc-800 hover:bg-zinc-800/50 transition ${
                      !notification.isRead ? "bg-zinc-800/30" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {!notification.isRead && (
                        <span className="w-2 h-2 bg-amber-400 rounded-full mt-1.5" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm text-zinc-200">
                          {notification.message}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
