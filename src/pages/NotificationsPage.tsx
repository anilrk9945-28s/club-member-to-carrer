import { ArrowRight, Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function NotificationsPage() {
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    navigate,
  } = useApp();

  if (!currentUser) return null;

  const myNotifs = notifications.filter((n) => n.userId === currentUser.id);
  const unreadCount = myNotifs.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-7 max-w-4xl">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Notifications
          </h1>
          <p className="mt-1.5 text-sm text-white/70 tabular-nums">
            {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'} · Real-time
            updates on club recommendations, shortlists, verifications, and events.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white bg-white/10 hover:bg-[#0b8a78] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all as read</span>
          </button>
          <button
            type="button"
            onClick={clearReadNotifications}
            disabled={myNotifs.filter((n) => n.isRead).length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white/75 bg-white/[0.05] hover:bg-white/12 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear read</span>
          </button>
        </div>
      </section>

      {myNotifs.length === 0 ? (
        <div className="cc-glass rounded-2xl p-12 text-center">
          <Bell className="w-10 h-10 text-white/35 mx-auto" />
          <h2 className="mt-3 font-display text-xl font-bold text-white">You are all caught up</h2>
          <p className="mt-1 text-sm text-white/65">
            New recommendations, certificate verifications, and shortlist updates will appear here.
          </p>
        </div>
      ) : (
        <section className="space-y-3">
          {myNotifs.map((notif) => (
            <article
              key={notif.id}
              className={`rounded-2xl p-5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                notif.isRead
                  ? 'bg-white/[0.03] border-white/8 text-white/75'
                  : 'cc-glass border-[#2dd4bf]/40 text-white'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs font-nav">
                  <span
                    className={
                      notif.isRead ? 'text-white/45' : 'text-[#fbcfe8] font-semibold'
                    }
                  >
                    {notif.isRead ? 'Read' : 'Unread'}
                  </span>
                  <span aria-hidden="true" className="text-white/30">
                    ·
                  </span>
                  <span className="text-white/55 tabular-nums">{notif.createdAt}</span>
                </div>
                <h2 className="font-display text-base font-bold text-white">{notif.title}</h2>
                <p className="text-sm text-white/75 leading-relaxed">{notif.message}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(notif.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-nav font-semibold text-white/80 bg-white/8 hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Mark read</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(notif.id);
                    navigate(notif.targetPage, {
                      clubId: notif.targetId?.startsWith('club-') ? notif.targetId : undefined,
                      studentId: notif.targetId?.startsWith('stu-') ? notif.targetId : undefined,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-nav font-semibold text-white cc-active-gradient hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
