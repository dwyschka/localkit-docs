---
description: "The Localkit activity log: feeding, drinking, cleaning and pet visits with camera recordings and pet recognition, published to Home Assistant."
---

# Activity Log & Pet Recognition

Localkit records everything your devices observe — feeding, drinking, cleaning cycles, pet visits, errors — in an **activity log**, links the camera recordings to each event, and publishes the events to Home Assistant.

## Activity Types

| Type | Meaning |
|------|---------|
| `EAT` | A pet ate at a feeder (`eat_start` / `eat_over`) |
| `DRINK` | A pet drank at a water fountain (`drink_start` / `drink_over`) |
| `DETECT` | A pet was detected by a camera |
| `IN_USE` | A pet entered a litter box |
| `CLEANING` | A litter box ran a cleaning cycle |
| `MAINTENANCE` | A maintenance cycle ran (e.g. flush, deep clean) |
| `ERROR` | A device reported an error (`error_start` / `error_over`) |
| `WORKING` | A feeder dispensed food (`feed_start` / `feed_over`) |

Start/over pairs share one entry, so a single activity records the full duration. Every event carries the device's `event_id`, which is used as the deduplication key — a redelivered event never creates a duplicate entry.

A feeding is recorded from the `feed_over` report, because a scheduled feed only ever sends that one. Its entry shows the dispensed portions (`2` for a single hopper, `3 + 2` for a dual-hopper feeder) and the outcome: completed, cancelled, a hopper that ran empty, food jammed in the dispenser, or a feed that **Surplus Food Control** paused because the camera saw leftovers in the bowl. That last one is worth knowing about: the feed is skipped by design, and the entry says so.

## Pet Recognition (Discern)

Camera devices with pet recognition periodically fetch a **reference photo list** from Localkit (`dev_discern_pic`). To make recognition work:

1. Open a pet in the Web UI and upload one or more photos of your pet. Photos are cropped to a square in the image editor and stored per pet.
2. Localkit serves the photos to the device, center-cropped and rescaled to the 224×224 input size the recognition model expects.
3. When the camera sees a pet, it sends a `pet_discern` event with the matched `pet_id`. Localkit attaches the pet's name to the activity entry and to the device's **Last Used By** state in Home Assistant.

Whenever you add a new pet photo, Localkit tells all recognition-capable devices to refresh their reference photos immediately.

::: tip
Recognition works best with clear, well-lit photos of the pet's face and body from a similar angle to the camera's view.
:::

## Camera Recordings

Recordings uploaded by camera devices are linked to their activity via the shared `event_id`: each activity entry shows its preview image and video (see [Media & Object Storage](./media)). Continuous recordings are merged into a single clip per event and re-encoded so they play as one continuous video.

## Activity Pages in the Web UI

![The activities timeline with camera snapshots and recordings](/localkit-activities.webp)

Activities are browsed on one **Activities** page in the top navigation — it lists all logged events across every device and pet as a day-grouped timeline. The **Activities** button on a device card or in a pet card opens the same page scoped to that device or pet. Old per-device and per-pet `activities` URLs redirect to the matching filter.

### Activity Filters

The toolbar above the timeline carries the filters; each is a pill that shows its selected value while active and has its own clear segment, and **Reset filters** in the section header clears them all. The filters are also kept in the page URL, so a filtered view can be bookmarked or shared.

| Filter | What it does |
|---|---|
| Devices | One or more devices. Shows the first selected name and a `+N` count. |
| Pets | One or more pets, plus **Unknown** for events that belong to no pet. |
| Types | The activity types present in the log, named as they appear on the timeline (Eating, Drinking, Motion detected, Error, …). |
| Media | **Videos**, **Photos / Snapshots**, or **Info Only (No Media)** — whether an event has a recording or still, or neither. |
| Date | From and to dates, with presets for **Today**, **Yesterday**, **Last 7 days**, and **Last 30 days**. |
| Time | A time-of-day window — **Early Morning** (05:00–08:00), **Morning** (08:00–12:00), **Afternoon** (12:00–17:00), **Evening** (17:00–21:00), **Night** (21:00–06:00) — or a custom window. A window that ends before it starts crosses midnight. |
| Max Events | A cap on how many events the result includes: 25 (default), 50, 100, 250, 500, 1000, all, or a custom limit. |

The timeline shows **Per page** sizes of 10, 15 (default), 25, 50, 100 or all. A timeline entry's type, its device tag and its pet tag are links that apply the matching filter, so a click narrows the view instead of leaving the page.

Entries with a duration show how long the event took (for example `1m 15s`). The device's own timestamps — `event_start`/`event_end`, `time_in`/`time_out` or `start_time`/`over_time` — are preferred; without them the time between the event's first and last report is used.

- **Dashboard:** the **Last Activity** widget shows the 8 latest entries across all devices with a **View all** button to the Activities page, and the **Pet Activity by Day** widget lists, per pet and per day over the last 3 days, how many events of each type occurred and how long they lasted; each day has a **View Day** button, and the pet names and type badges link into the Activities page with the matching date and filter. Device-level states (such as `IDLE` or `WORKING`) are left out of this widget; events without a pet are grouped as **Unknown**.

Each timeline entry can show one preview image and one video; the full list of files for an event lives on a detail page. That detail page exposes raw MQTT parameters, per-file object keys and the segment breakdown, so it is only reachable while `APP_DEBUG` is on; with debugging off, the info icon on an entry returns 404.

## Home Assistant Events

Every activity is also published to Home Assistant as an **Event** entity — see [Activity Events](./homeassistant#activity-events).

## Retention & Maintenance

- Activity entries older than `LOCALKIT_ACTIVITY_RETENTION_DAYS` (default 30) and media files older than `LOCALKIT_MEDIA_RETENTION_DAYS` (default 7) are deleted by a daily scheduled job. The schedule is run by the `localkit-scheduler` s6 service, which starts with the container; both values can be changed under **System → Configuration → Storage**.
- `php artisan app:media-delete-unlinked --dry-run` — lists recordings whose event never arrived (e.g. an MQTT message was lost) so they can be cleaned up.
- `php artisan history:backfill-pets --dry-run` — assigns pets to older activity entries that were never matched, by comparing the recorded pet weight against your pet profiles.
