// Supabase Edge Function — called every minute by cron-job.org
// Sends Web Push reminders to users whose reminder time matches the current minute.
//
// Required secrets (set via Supabase Dashboard → Edge Functions → Secrets):
//   VAPID_PUBLIC_KEY
//   VAPID_PRIVATE_KEY
//   VAPID_CONTACT       e.g. mailto:you@example.com
//   SUPABASE_SERVICE_ROLE_KEY   (auto-available in Edge Functions)
//   SUPABASE_URL                (auto-available in Edge Functions)

import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
);

webpush.setVapidDetails(
  Deno.env.get('VAPID_CONTACT') ?? 'mailto:admin@recoverwell.app',
  Deno.env.get('VAPID_PUBLIC_KEY')!,
  Deno.env.get('VAPID_PRIVATE_KEY')!,
);

Deno.serve(async (_req) => {
  try {
    const now = new Date();
    const currentUTCTime = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}`;

    // Fetch all profiles with reminders enabled
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, data')
      .filter('data->>reminderEnabled', 'eq', 'true');

    if (profilesError) throw profilesError;
    if (!profiles || profiles.length === 0) {
      return new Response(JSON.stringify({ sent: 0, time: currentUTCTime, checked: 0 }), { status: 200 });
    }

    // Reminder types: check-in (default), meeting, milestone.
    // Times are the user's LOCAL times; compare against now in their timezone.
    const MILESTONE_DAYS = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730, 1825];
    const payloadFor = (p: any): string | null => {
      const data = p.data;
      const timezone = data.timezone || 'UTC';
      const types = data.reminderTypes || { checkin: true };
      let localTime: string;
      try {
        localTime = new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        }).format(now).replace(/^24:/, '00:');
      } catch {
        localTime = currentUTCTime;
      }
      if (types.meeting && data.meetingReminderTime && localTime === data.meetingReminderTime) {
        return JSON.stringify({ title: 'RecoverWell', body: 'Meeting reminder — connection is the opposite of addiction.' });
      }
      if (localTime !== data.reminderTime) return null;
      if (types.milestone && data.sobrietyDate) {
        const days = Math.floor((now.getTime() - new Date(data.sobrietyDate).getTime()) / 86400000);
        if (MILESTONE_DAYS.includes(days)) {
          return JSON.stringify({ title: 'RecoverWell', body: `Milestone day: ${days} day${days === 1 ? '' : 's'} sober. Keep going!` });
        }
      }
      if (types.checkin === false) return null;
      return JSON.stringify({ title: 'RecoverWell', body: 'Time for your daily check-in. How are you feeling today?' });
    };
    const matchingProfiles = profiles
      .map((p: any) => ({ ...p, payload: payloadFor(p) }))
      .filter((p: any) => p.payload);

    if (matchingProfiles.length === 0) {
      return new Response(
        JSON.stringify({ sent: 0, time: currentUTCTime, checked: profiles.length }),
        { status: 200 }
      );
    }

    const userIds = matchingProfiles.map((p: any) => p.id);

    // Fetch their push subscriptions
    const { data: subs, error: subsError } = await supabase
      .from('push_subscriptions')
      .select('user_id, subscription')
      .in('user_id', userIds);

    if (subsError) throw subsError;

    const payloadByUser = new Map(matchingProfiles.map((p: any) => [p.id, p.payload]));

    let sent = 0;
    const errors: string[] = [];

    for (const sub of subs ?? []) {
      try {
        await webpush.sendNotification(sub.subscription, payloadByUser.get(sub.user_id));
        sent++;
      } catch (err: any) {
        // 410 Gone = subscription expired — clean it up
        if (err?.statusCode === 410 || err?.statusCode === 404) {
          await supabase.from('push_subscriptions').delete().eq('user_id', sub.user_id);
        } else {
          errors.push(err?.message ?? 'unknown error');
        }
      }
    }

    return new Response(
      JSON.stringify({ sent, errors, time: currentUTCTime, checked: profiles.length, matched: matchingProfiles.length }),
      { status: 200 }
    );
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
