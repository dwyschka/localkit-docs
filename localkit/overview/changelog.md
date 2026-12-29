---
description: "What changed in each Localkit release and in the current beta."
---

# Changelog

## Unreleased (beta)

*The version number and release date of this section are not decided yet.*

### Devices

- **Eversweet Ultra**: the tank problem sensors now read the device's real tank states instead of the warning-light settings. `clean_water_lack_light` and `clean_water_empty_light` follow `cwt_state` (`3` low, `2` empty) and `waste_water_full_light` follows `wt_state` (`2` full), and every binary sensor of this device publishes `1`/`0` for Home Assistant. Two new binary sensors, **Tray Installed** (`tray_installed`) and **Waste Water Tank Installed** (`waste_tank_installed`), report whether the drinking tray and waste tank are in place, and a missing part sets the **Error** sensor to `tray_missing`, `clean_tank_missing` or `waste_tank_missing` ahead of any other fault. The `flush_over` event is handled: the **Last Drain and Flush** sensor (`last_flush`, timestamp) moves only on a successful cycle, and **Last Drain and Flush Result** (`last_flush_result`) reports `ok`, the device's error, or `error_<result>`. **Reset Add Water** reaches the fountain again — the firmware only accepts the case-sensitive service `add_water_Reset` with a parameter of the same name, and the topic is now included in the device's subscribed topics so the broker passes it on.
- **Yumshare Dual**: the feeder receives the `_reply` message for its event reports. The firmware repeats `feed_start` and `feed_over` until it gets the acknowledgement, and the broker only forwards topics a device subscribes to; Localkit now subscribes to the `_reply` topic of every state topic, so the feeder stops resending the report.

### Technical

- The broker's topic list for the Eversweet Ultra now includes `thing/service/add_water_Reset`, and the Yumshare Dual's topic list is derived from `stateTopics()` plus a `_reply` for each.

## 1.4.0 — December 28, 2026

### Features

- **System → Configuration** in the panel: **Integrations**, **Devices**, **Camera** and **Storage** tabs hold Localkit's own settings. Each section has its own **Save** button and a value stored there wins over the matching `.env` variable; a section never saved keeps the `.env` value as its default. Secrets are stored encrypted and never sent to the browser, and leaving a password field empty keeps the stored one. The old `HOMEASSISTANT_*` and `LOCALKIT_HOMEASSISTANT_ENABLE` variables are no longer read — a one-time migration imports host, port, credentials, client ID, discovery prefix and the enable flag, while TLS, last will, timeout and logging variables are not carried over.
- **Home Assistant is configured in the panel** under **System → Configuration → Integrations** and is off by default. Saving starts, restarts or stops the `localkit-homeassistant` service to match, TLS and self-signed-certificate switches are part of the form, and **Test connection** checks the broker before saving. The integration is isolated from device handling: an unreachable broker or a failing publish is logged and never blocks a device update or a saved device or pet.
- **Recordings can be kept in a local folder** (`storage/app/recordings`) or any S3-compatible service, chosen under **System → Configuration → Storage**. **Test storage** writes and deletes a test file before the section is saved, and switching disks does not move existing recordings. The address devices upload to follows the **Devices** tab unless it is set explicitly.
- **The scheduler runs as an s6 service** (`localkit-scheduler`), so the daily activity-log and recording cleanup actually happens. Services now show their recent output: each service gets a **log** action on the **System → Services** page that displays the last 200 lines, refreshed every five seconds. The two-column action grid is scoped to the device card layout again, so the Services page buttons no longer overlap.
- **Logs are written one file per day** and kept for `LOG_DAILY_DAYS` (default 14) days — the application log (`LOG_STACK=daily`), the unmatched-route log, and the per-device debug and unknown-topic logs. The per-device log file is now `storage/logs/device_<serial_number>-<date>.log` and the unknown-topic log `storage/logs/localkit_unknown_topics-<date>.log`.
- Devices that sign up or are renamed while Localkit runs are served and announced to Home Assistant (within about ten seconds) without a restart: the device listener and the Home Assistant service reload the device list instead of keeping the copy loaded at start. New pet photos are announced immediately instead of going to a queue nobody reads.
- The **OTA repository** is configurable under **System → Configuration → Devices**, and the firmware proxy uses the scheme and host of the configured repository, so it defaults to `https` instead of `http`.
- **Camera live view over WebRTC**: where a camera runs raptor's `rwd`, the panel plays its live view over WebRTC, which starts faster and lags less. Localkit only relays the signalling (`POST /camera/{device}/whip`, `DELETE /camera/{device}/whip/{session}`); the media flows directly between camera and browser, so the browser has to be on the same network as the device. Where WebRTC is not available or does not connect, the player falls back to the MPEG-TS stream, and a **talking needs WebRTC, try again** button restarts the WebRTC player once the talk button is gone. The camera's WebRTC URL is shown next to the RTSP URL below the player. Configured with `CAMERA_WEBRTC`, `CAMERA_WEBRTC_PORT` (`8555`), `CAMERA_WEBRTC_TIMEOUT` and `CAMERA_WEBRTC_USERNAME` / `CAMERA_WEBRTC_PASSWORD`.
- **Push-to-talk** in the live view: devices with a loudspeaker — Eversweet Ultra, Yumshare Dual, Yumshare Solo and Purobot Ultra; not the Purobot Crystal — get a **Hold to talk** button while WebRTC is playing. The microphone is only open while the button is held and needs a secure (HTTPS) page.
- **Camera installer updates from the panel**: camera devices get an **Update** action on the device card and in the device page header. It compares the version the Localkit installer left on the camera (`/*/localkit/version`) with the latest published installer for its type and, after asking, installs it over telnet. The installer runs detached and restarts the camera; it never runs twice at once, and a failure is shown the next time the button is pressed. A camera that answers but has no version file is treated as older than the first installer that leaves one. **Check OTA** no longer offers the firmware version that is already installed.
- **Update announcements**: twice a day (`LOCALKIT_UPDATE_CHECK`, default on), Localkit compares its own version with the latest GitHub release and each camera's installer version with `scripts.json` in the OTA repository. New versions show up behind the **bell** in the panel, once per version, with a link to the release or installer page. Nothing is installed automatically. **System → Configuration → Devices → Updates** turns the check on or off and has a **Check now** action.
- **Live view fixes**: the live view starts faster (ffmpeg's probe no longer drops the first keyframe), the player regulates its own buffer against the live edge, audio is only fetched once the viewer unmutes and is switched off again if it freezes the picture, and a camera that never answers times out after `CAMERA_RTSP_TIMEOUT` (default `10` s) instead of holding the connection open.
- **Thumbnails are stored instead of cached**: the last still frame of every camera is kept on disk (`storage/app/private/camera-thumbnails/`) and served at once, with a new one fetched after the response once `CAMERA_THUMBNAIL_TTL` (now default `60` s) has passed. A device that is offline keeps its last picture, shown in grey; a camera that has never delivered a picture shows none. Deleting the device removes its thumbnail.
- **The panel redirects to HTTPS.** Opened over plain HTTP, every panel page answers with a redirect to the same page over `https://` (port from `LOCALKIT_HTTPS_PORT`, as for the hint). The device API is never redirected. `LOCALKIT_HTTPS_REDIRECT=false` keeps only the hint.
- **The installer's output while a camera updates**: after **Update** is confirmed, a scrollable **Update log** opens and shows `/tmp/localkit-update.log` from the camera, refreshed every three seconds. It stays readable while the camera reboots and can be opened again from the device card and the device page header.
- **New logo, colours taken from it, dark only.** The logo replaces the name in the top bar and on the login page; the panel uses violet, blue and orange from the logo on slate greys, and the light theme and its switch are gone.
- The **D4** (Fresh Element Solo) asks for its feeding schedule with an empty `POST` to `dev_feed_get`; it is answered like the `GET` instead of being logged as an unmatched route.

### Removed / Breaking changes

- **The IP address only comes from the broker.** The camera models no longer read an address out of their own MQTT state reports, which could carry a stale one and kept overwriting the right address. The Purobot Max's **Keep manual IP** switch still keeps a typed address.
- The S3 access key, the Garage secrets and the private key of the HTTPS certificate were the same in every installation and public. The secrets now come from `.env`, generated by `./scripts/generate-secrets.sh`, and each installation generates its own self-signed certificate on first start in `storage/app/private/certs`. The bundled Garage no longer publishes ports `3900` and `3903`. Generate them into `.env` (see [Secrets](./installation#secrets)), restart the containers, and delete the old public key with `docker exec localkit-storage /garage key delete --yes GKe1fd06e4975f7148c6f4359fa9d50163`. Recordings are kept. S3 credentials saved in the panel win over `.env`; set the new values there if you stored them.
- The legacy `HOMEASSISTANT_*` and `LOCALKIT_HOMEASSISTANT_ENABLE` variables are no longer read (see above). `localkit-homeassistant` is no longer started with the container: the `localkit-integrations` oneshot starts it after the migrations when the integration is enabled.
- `LOG_STACK=daily` replaces `LOG_STACK=single` in `.env.example`; set it in your `.env` if it still says `single`.
- The unused `PetKitClient`, the `app:playground` command, the `enable-services-on-boot` command and the temporary feeder timing logs were removed. Builds now run on PHP 8.5.

### Technical

- One MQTT connection per process and broker: services publish over the connection they listen on, everything else connects briefly with a random client id. Replies no longer get lost on an idle second connection, concurrent processes no longer share a client id, and a running service picks up a broker changed in the panel.
- Home Assistant sits behind an integration layer (`App\Integrations`), fed by `DeviceUpdated` / `DeviceActivity` events; an unreachable integration is logged and skipped.
- Camera uploads are gated by a signed, expiring token bound to the device's folder, so an upload URL can no longer write to another device's objects. Reads stay ungated.
- All log messages share one format — `[Area] What happened` with the variable parts in the context — and no longer contain the cloud session token or the device secret. The sign-up response no longer returns exception details or a stack trace.
- A device's first update after sign-up is compared with its defaults instead of the missing stored configuration, so the TypeError for all supported types is gone. Malformed MQTT messages are logged and skipped instead of raising an unhandled error. The **Custom limit** in the Activities page's **Max Events** filter is now applied.
- The camera thumbnail URL changes with every new picture and whenever one is due, so an open device list asks for a fresh one; a refresh never runs twice at the same time for one device, and a picture is moved into place atomically so half a picture is never served. The `CAMERA_THUMBNAIL_TTL` default moved from `10` to `60` seconds and `CAMERA_RTSP_TIMEOUT` (default `10`) was added.
- Update announcements are stored in the `notifications` table (Filament database notifications, behind the bell in the top bar).
- Device, camera and storage settings saved in the panel override `config/localkit.php`, `config/petkit.php`, `config/camera.php` and `config/filesystems.php`; the env values stay in effect until a section is saved. `LOCALKIT_STORAGE_ENDPOINT` and `LOCALKIT_STORAGE_DISK` are the defaults for their panel fields.
- Builds run on PHP 8.5 and the test suite runs before an image is published; release builds push versioned, minor, major and `latest` tags, while `main` only pushes `:main` and merged branch tags are cleaned up.
- The panel's session cookie over HTTPS has its own name (`…_secure`). Over plain HTTP the browser refuses to replace a secure cookie of the same name, so every form there failed with *This page has expired*.
- The camera **Update log** checks that `/tmp/localkit-update.log` exists before it reads it. A camera that never ran the installer showed the shell's `-sh: can't open /tmp/localkit-update.log: no such file` error; it now says **No installer output on the camera.**

## 1.3.0 — December 25, 2026

### Devices

- **Fresh Element 3**: the hopper level is now reported properly — `0` (empty) sets `food_empty`, `1` (running low) sets the new `food_low` error, and `2` (enough) clears a food warning (`food_empty` or `food_low`) without touching an unrelated fault such as a bowl or motor error. A **Food Level** sensor (`Empty`, `Low`, `Ok`, `Unknown`) and a **Bowl Weight** sensor (`bowl_weight`, grams, taken from the eat and feed event reports) are published; the bowl weight is also shown in a read-only field in the device form. The **Surplus** number accepts up to `500` g and explains that scheduled feeds are skipped while the bowl is above it, while manual feeds bypass the check.
- **Petkit Purobot Max** (T5, device type `21`) — self-cleaning litter box with the N50 purifying-liquid spray and the N60 deodorizer cartridge. Its firmware has no RTSP server (the camera is cloud/P2P based), so it is not exposed as a camera entity.
- **Petkit Purobot Ultra** (T6, device type `27`) — self-cleaning litter box with a waste-packaging unit, a sealing door and a pan motor. The live view gets pan controls, served by the device's own `rptz` server, and the device takes part in pet recognition (`discern`).
- A device whose type has no implementation yet is no longer rejected: sign-up, server info, device info and the heartbeat are answered, so it stays on this server instead of going back to the PetKit cloud. It is listed as *Unknown Device (`<type>`)* with an **unknown device** badge, gets no actions, settings or state parsing, and everything it publishes over MQTT is written to `storage/logs/localkit_unknown_topics.log` as the starting point for real support.
- Purobot Max and Purobot Ultra can relay for BLE devices as **Bluetooth proxies**.
- **Petkit Yumshare Dual**: two new Home Assistant buttons, **Feed Hopper 1** (`action_feed_hopper_1`) and **Feed Hopper 2** (`action_feed_hopper_2`), dispense from a single hopper. Each uses its configured **Feed Amount Hopper 1** / **Feed Amount Hopper 2** and sends `0` for the other hopper, so one hopper can be topped up without dispensing the other. Both are also reachable on the device's `action/start` topic with the payloads `{"action": "feed_hopper_1"}` and `{"action": "feed_hopper_2"}`.

### Features

- **Activities page**: all logged activity is browsed on one **Activities** page in the top navigation with shared filters — devices, pets (including **Unknown**), activity types, media kind, date range, time of day and a maximum result count. The **Activities** buttons on device and pet cards and the old per-device / per-pet URLs open the same page scoped to that record. Filters are kept in the URL; the dashboard widgets link into the page, and the **Pet Activity by Day** widget now also shows event durations and leaves device-level states out.
- **Calibration factor** on the Fresh Element Solo and Yumshare Solo is now an editable **Number** entity in Home Assistant (`0–100`, `0` turns the conversion off) instead of a read-only diagnostic sensor, and the field in the device form is editable too. Both describe the factor as grams per portion: the feeder dispenses whole portions (`amount / factor`, rounded down) and reports each one as this many grams. The Yumshare Dual's hopper factor help texts say the same.
- **Provisioning server default**: the address devices are told to call is resolved in one place — `PETKIT_PROVISION_SERVER` (whole URL) wins over `PETKIT_LOCAL_IP` (bare host, wrapped in `http://<ip>/6/`), and with neither set it is PetKit's own European API, `http://api-eu.petkt.com/6/`. The Bluetooth wizard and both `dev_serverinfo` answers (HTTP and MQTT) hand out the same address again.
- **Plain-HTTP hint**: when the panel is opened over HTTP, a banner on every page — including the login page — links to the same page over `https://`. The port comes from `LOCALKIT_HTTPS_PORT` (`0` disables the hint); trusted reverse proxies are opted into via `LOCALKIT_TRUSTED_PROXIES`. Dismissing it is remembered in the session only.
- A Home Assistant command now reloads the device before it is applied, so a setting changed in the panel or a state reported by the device since `localkit:homeassistant` started is no longer overwritten by the copy the process loaded at startup.
- New devices can be pointed at Localkit **over Bluetooth, straight from the panel**: open **Provisioning**, put the device into pairing mode and hand it your WiFi credentials, this server's address and its timezone. No PetKit app, no cloud account and no DNS redirect. Web Bluetooth needs a secure page and a Chromium-based browser; the credentials go from the browser to the device and never reach this server.
- A provisioned device is told to start its built-in `telnetd` through the heartbeat answer, and the wizard offers to run the install script on it directly. Setting a device up no longer requires opening it or soldering on a serial header first.
- **Activity events** for the feeders: every feed publishes a `dispense` event with source (schedule/remote/manual), success, real amount(s), result and error code, and the documented error events are published for all devices rather than only the Purobot Crystal.
- **Delayed Cleaning** offers the same interval list on all four litter boxes instead of four different ones. The Purobot Max keeps its separate `auto_interval_min` setting.
- **Reset Desiccant** is available as a Home Assistant button for the four feeders, instead of only in the device list.
- **Petkit W5**: the short state report the Bluetooth proxy relays on its own is merged over the last known state, so settings it does not carry are no longer blanked; a report echoed back can no longer undo a change that has just been sent; the binary sensors publish the `on`/`off` payloads Home Assistant expects; writes wait until the proxy holds a connection to the fountain instead of being dropped; and Eversweet Max Cordless (`CTW3`) CMD 230 status frames are decoded as well.
- The hopper-based feeders (D4H/D4SH) handle their surplus setting correctly, and a feed that the surplus control skips now says so in the activity log.
- Activity timestamps now honour `APP_TIMEZONE` instead of a hardcoded `Europe/Berlin`, and are formatted for the configured app locale.
- Schedule fixes: the `:18` offset that kept D4SH scheduled feeds from firing is gone, schedule times are normalised to whole minutes, and the edit form no longer resets times to `00:01` or drops unsubmitted configuration.
- OTA firmware is served as full-file `200` responses, so devices no longer stall on partial downloads.
- Camera previews are grabbed straight from the device's RTSP stream.
- **Every device now learns its IP address from the MQTT broker.** The broker publishes the source address of each connected client on `localkit/clients`, and Localkit stores it for the device with the matching serial number. This is the only automatic source for the ESP32 models (Pura Max, Fresh Element 3, Fresh Element Solo), whose firmware never reports an address: they gain an `ip_address` diagnostic sensor and an **IP Address** field under **Network** in the device page. The value stays `unknown` until the first connect, is kept across a disconnect, and a manual entry is used until the next connect delivers a real address. The Purobot Max keeps its **Keep manual IP** switch, which stops the learned address from replacing a typed one.
- **Pura Max**: the `unit` and `language` selects now keep their chosen value. *Pound* was sent as the value the state template reads back as *Kilogram*, so the weight unit could not be switched; *Japanese* was sent as `js_JP`, which is not a locale, so the select fell back to *French*. Both selects store the value the device expects again. The Purobot Max and Purobot Ultra are unaffected — they publish `unit` as a plain `0`/`1` and translate nothing.
- **Fresh Element Solo**: `food_empty` now clears as soon as a refilled hopper reports food again, instead of lingering until the device's next full state report. The Solo's `feed_start` and `feed_over` reports carry a `state` block with only the fields that changed, and its `food` value is applied directly — `0` sets `food_empty`, `1` clears it only if that is the current error, and a report without a `food` field leaves the error alone.
- **Purobot Ultra**: the **Error** sensor no longer reports `door_closed` for reports that carry no door field. A `pet_discern` post, for example, used to be read as "door is `0`" and set the error on a device with the door shut; the door field is now only evaluated when the report actually contains it.

### Removed / Breaking changes

- On the Fresh Element Solo and Yumshare Solo the read-only `sensor.<device>_factor` is gone; **Calibration Factor** is now a `number` entity (`number.<device>_factor`). Discovery clears the retired sensor with an empty retained payload, so Home Assistant drops it on the next discovery; if it lingers as an unavailable entity, delete it.
- The **snapshot capture** was removed from every camera device. The `last_snapshot` **Image** entity is gone from the **Purobot Crystal, Purobot Ultra and Yumshare Solo** — the three devices that published it; Eversweet Ultra and Yumshare Dual never did. The cause was that the capture had no trigger left: the action existed in the device definition but no panel button or Home Assistant entity reached it, so the image could never be filled. **If you have `image.<device>_last_snapshot` in Home Assistant, delete the orphaned entity** — it will not come back. The RTSP live stream, camera thumbnails and the **Stream URL** sensor are unaffected.

### Technical

- Shared CSS and JavaScript for the activity pages was moved out of the page templates into registered assets (`petkit-activities.css`, `petkit-timeline.css`, `petkit-activity-detail.css`, `petkit-event-counts.css`, `petkit-activities.js`), with `petkit-pet-activities.css` and `petkit-recent-activity.css` dropped. No user-visible change beyond the Activities redesign.
- Configuration now lists **retired discovery entities** (`retiredDiscoveryEntities()`); discovery clears each with an empty retained payload so an entity that changed type does not linger in Home Assistant.
- The device address for provisioning is resolved in one place (`App\Petkit\ProvisionServer`): the wizard and both `dev_serverinfo` responses (HTTP and MQTT) read it, and `PETKIT_LOCAL_IP` no longer has a `127.0.0.1` default. `LOCALKIT_STORAGE_ENDPOINT` still reads `PETKIT_LOCAL_IP` on its own.
- The camera stack moved from **go2rtc to raptor**. The device stream is plain RTSP (`rtsp://<ip>:8554/stream0`), localkit remuxes it with ffmpeg to MPEG-TS for playback in the browser, and the go2rtc binary and its config were removed from the device payloads. Pan control goes through raptor's `rptz`.
- Per-device configuration and entity definitions were split into shared concerns, so the same entity, camera-stream, cleaning-option and schedule logic is no longer copied into every device class.
- Time settings are entered with minute and second pickers in the panel, so the schedule and cleaning delays use the unit the firmware expects.
- The broker publishes client addresses on `localkit/clients` in a second payload shape next to the bare client id; Localkit accepts both, so an old app keeps working against a new broker and the reverse. An IPv4-mapped IPv6 prefix (`::ffff:`) is stripped from the address, and the address is written together with the connection flag in one save, only when it changed.

## 1.2.0 — August 30, 2026

### Devices

- **Petkit Eversweet Ultra** — smart water fountain with a built-in camera, a heater, automatic water change (drain and refill), separate clean and waste water tanks, and a replaceable filter cube. Fully controllable from Home Assistant, including refill, drain, deep clean, drain and flush, and the cube and add-water resets.

### Features

- Full Home Assistant entity platform with **event entities**: every activity (eat, drink, detect, cleaning, error) fires an event in Home Assistant. The old pet/move/eat/drink "detected" binary sensors were replaced by these events.
- **Pet recognition (discern)**: pet photos are served to camera devices for identification; recognized pet names appear on activities and as "Last Used By".
- **Activity log**: per-device and per-pet activity timelines with attached camera recordings and a detail view, plus dashboard widgets for the last activity and for pet activity per day. Duplicate entries are collapsed by event id.
- **Object storage emulation** (S3/Garage): devices upload event images and videos locally; media is decrypted in place and `.ts` recordings are automatically converted to browser-playable MP4.
- Camera thumbnails (an ffmpeg still frame from the device's go2rtc, cached) on the device cards.
- New **Media** page to browse, download, and delete uploaded media, and a new **Logs** page to view, download, clear, and delete log files.
- Redesigned Web UI: top-bar navigation, card-based Devices & Pets pages, device actions on the cards, pet photos and colours, and a "Reset Config" action.
- Feeding schedules are now stored in dedicated database tables and pushed reliably to the device (extensive wire-format fixes, per-hopper amounts `a1`/`a2` for the Yumshare Dual).
- Daily automatic cleanup of old activity entries and media, with configurable retention (`LOCALKIT_ACTIVITY_RETENTION_DAYS`, `LOCALKIT_MEDIA_RETENTION_DAYS`).
- **Petkit W5** — now fully controllable over BLE (power, mode, filter reset) and exposes all state values to Home Assistant.
- Firmware updates: the device now reports OTA start and completion, a failed update surfaces as the device error, and a device that is stuck can be rebooted from the panel over telnet (the unreliable MQTT reboot was removed).
- Docker: bundled Garage S3 storage service in `docker-compose.yml`.

### Technical

- Upgraded to Laravel 13 and Filament 5. The Activities timeline and the log viewer were rewritten as native Filament 5 pages instead of plugins.

## 1.1.0 — August 4, 2026

### Devices

- **Petkit Purobot Crystal** (T7) — self-cleaning litter box for crystal litter with a built-in camera, a deodorizing spray unit, N60 and cardboard consumable tracking, and health monitoring. Adds the deodorize and level actions, more detection sensitivities, and reset actions for both consumables.
- **Petkit Fresh Element 3** (D3) — automatic feeder with feeding schedules, food level warning, desiccant tracking, and the surplus settings.
- **Petkit Yumshare Dual** (D4SH) — dual-hopper camera feeder. Each feeding, manual or scheduled, carries a separate amount for both hoppers (`amount1`/`amount2`), both hopper calibration factors are available in Home Assistant and the panel, and an amount of `0` is allowed. Starting a feed by hand asks for the amount(s).
- Every WiFi device now implements the Bluetooth proxy interface, so any of them can relay for a BLE device (before, only the Pura Max, Fresh Element Solo and Yumshare Solo could). The K3 still links to a Pura Max.
- The Purobot Crystal and Yumshare Dual gain an **IP address** sensor in Home Assistant.

### Features

- Firmware updates: devices are checked against a firmware repository, an available update is shown on the device and can be installed with a **Check OTA** action. The firmware can be proxied through localkit under the hostname the device expects, and devices can be rebooted over MQTT.
- **Per-device debug mode**: all incoming HTTP requests from a device are logged to its own log file.
- Unmatched PetKit endpoints are recorded in a dedicated log instead of failing silently.
- Additional device actions (reset working state, reboot, reset desiccant), the sand-saving switch for the Pura Max, and the K3 device-info and sandtray endpoints, including the missing K3 route for the Pura Max.

### Technical

- The bundled go2rtc service was dropped. Every camera device runs its own go2rtc on its local IP, and the panel now talks to that instance directly (`/stream.html`, `/api/frame.jpeg`) instead of to a central one.
- The firmware repository, the firmware proxy and the OTA repository URL are configurable in `config/localkit.php`.

## 1.0.0 — April 6, 2026

Initial release of Localkit.

### Devices

- **Petkit Pura Max** — automatic self-cleaning litter box with full Home Assistant integration
- **Petkit Fresh Element Solo** — automatic pet feeder with feeding schedules and food level monitoring
- **Petkit Yumshare Solo** — automatic pet feeder with built-in camera, live stream, and detection features

### Bluetooth Devices

- **Petkit W5** — water fountain support via Bluetooth proxy
- **Petkit K3** — odor spray device, linkable to the Pura Max for automatic post-clean triggers

### Features

- Full Home Assistant integration via MQTT for all supported devices
- Bluetooth Proxy support (Currently read-only).
- Feeding schedules for feeder devices
- Live stream and snapshot capture for the Yumshare Solo
- Motion, pet visit, and eating detection for the Yumshare Solo
- K3 odor spray link/unlink and manual trigger from the Pura Max
- Do-not-disturb scheduling, kitten protection mode, and litter monitoring for the Pura Max
- Desiccant and filter tracking with configurable durability reminders
