import { dataStore } from '../services/dataStore.js';

export async function getAnalyticsOverview(req, res) {
  try {
    const orgFilter =
      req.user.role === 'super_admin' ? {} : { organizationId: req.user.organizationId };
    const events = await dataStore.listEvents(orgFilter);
    const organizations =
      req.user.role === 'super_admin' ? await dataStore.listOrganizations() : [];
    const activities = await dataStore.listActivities(
      req.user.role === 'super_admin' ? null : req.user.organizationId,
      15
    );

    const totalEvents = events.length;
    const upcomingEvents = events.filter((e) =>
      ['Scheduled', 'Published'].includes(e.status)
    ).length;
    const completedEvents = events.filter((e) => e.status === 'Completed').length;
    const totalScans = events.reduce((acc, e) => acc + (Number(e.scanCount) || 0), 0);
    const totalUniqueVisitors = events.reduce(
      (acc, e) => acc + (Number(e.uniqueVisitors) || 0),
      0
    );

    const statusCounts = ['Draft', 'Scheduled', 'Published', 'Live', 'Completed', 'Cancelled'].map(
      (status) => ({
        status,
        count: events.filter((e) => e.status === status).length,
      })
    );

    const monthlyMap = new Map();
    for (const evt of events) {
      const dateStr = evt.eventDate || evt.createdAt || '';
      const monthKey = dateStr.slice(0, 7) || '2026-12';
      const entry = monthlyMap.get(monthKey) || {
        month: monthKey,
        events: 0,
        completed: 0,
        scans: 0,
      };
      entry.events += 1;
      if (evt.status === 'Completed') entry.completed += 1;
      entry.scans += Number(evt.scanCount) || 0;
      monthlyMap.set(monthKey, entry);
    }
    const monthlyReports = Array.from(monthlyMap.values()).sort((a, b) =>
      a.month.localeCompare(b.month)
    );

    const orgMap = new Map();
    for (const evt of events) {
      const key = evt.organizationName || 'Organization';
      const entry = orgMap.get(key) || {
        organization: key,
        events: 0,
        completed: 0,
        scans: 0,
        uniqueVisitors: 0,
      };
      entry.events += 1;
      if (evt.status === 'Completed') entry.completed += 1;
      entry.scans += Number(evt.scanCount) || 0;
      entry.uniqueVisitors += Number(evt.uniqueVisitors) || 0;
      orgMap.set(key, entry);
    }
    const organizationReports = Array.from(orgMap.values());

    return res.json({
      summary: {
        totalEvents,
        upcomingEvents,
        completedEvents,
        totalScans,
        totalUniqueVisitors,
        totalOrganizations:
          req.user.role === 'super_admin' ? organizations.length : undefined,
      },
      statusCounts,
      monthlyReports,
      organizationReports,
      activities,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
