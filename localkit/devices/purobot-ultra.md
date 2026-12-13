# Petkit Purobot Ultra

The Petkit Purobot Ultra is a self-cleaning litter box with a built-in camera, a **waste-packaging unit** that packages the waste into a bag (with NFC bag authentication), a **sealing door**, and a **pan motor** for the camera. Localkit exposes its settings, state, and control actions as Home Assistant entities via MQTT.

::: info Waste packing, not spraying
The Ultra has no purifying-liquid spray module, no N60 deodorizer cartridge, and no cardboard liner. Instead of spraying, it packages the waste into a bag and seals the door. See [How it differs from the other Purobot models](#how-it-differs-from-the-other-purobot-models).
:::

::: info Not the Crystal, not the Max
The Purobot Ultra is a different device from the Purobot Crystal (T7) and the Purobot Max (T5). It is derived from the Crystal and speaks the same Aliyun thing-model protocol, but it adds the waste-packaging unit, the sealing door, and the pan motor, and it drops the N60 cartridge and the spray unit.
:::

::: info Device type
The PetKit app calls this model the T6 and uses device type `27` for it; the Purobot Max is `21`. The device-side controller binary Localkit talks to is called `ctrl_t6`, and where this page says the firmware has no setter for a key, `ctrl_t6` is the source.
:::

## How it differs from the other Purobot models

- **No N60 cartridge and no cardboard liner.** Neither consumable exists on this device, so there is no *Reset N60*, no *Reset Cardboard*, and no "next change" sensor for either. The only consumable localkit tracks is a locally bookkept desiccant reminder.
- **No spray unit.** There is no spray topic (`spray_over`) and no spray-specific settings. A cycle finishes on `dump_over`, `smooth_over`, `melt_over`, `correct_over`, `sand_correct_over`, or `package_over` instead — the names come from `ctrl_t6`'s own event symbols. Each of them clears the working state; without that, a cycle would leave the device stuck on `CLEANING`.

  The *Deodorize* action (work mode `2`) still exists — it is a family-shared code, confirmed on the Pura Max and the Crystal. But `Device.php` notes that the codes `2`, `4`, and `7` are "already reported through their own dedicated `*_over` topics", and on this device there is no `spray_over`; the class does not say which topic completes a deodorize cycle. The action is offered, but its completion is genuinely ambiguous in the source. The **Purifying Liquid Reminder** toggle (`spray_tip`) is likewise an inherited firmware field, not evidence of a spray module.
- **A waste-packaging unit.** Packing a bag is the only command that makes `ctrl_t6` call out to the Petkit cloud for NFC bag authentication. It completes on `package_over`.
- **A sealing door.** It is a single toggle, not an open/close pair — see [Actions (Web UI)](#actions-web-ui).
- **Its own `wander` events.** The firmware posts `wander_over` for a pet loitering around the box without using it; the Crystal does not have this.
- **A pan motor.** The Crystal and Max have a fixed camera. The Ultra can pan — with the caveat in [Pan control](#pan-control).
- **No Button entities.** Unlike the Crystal, the Ultra publishes none of its actions to Home Assistant. They are panel actions in the Localkit Web UI.

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — the device does **not** have to be opened for this. The Purobot Ultra is declouded over telnet, like the other Ingenic/embedded Linux models: put it into pairing mode, pick it in the Bluetooth chooser and hand it your WiFi credentials, this server's address and its timezone. Once provisioning has succeeded, the device's built-in telnetd is running without you touching it, and you reach the device shell with the credentials from [How to connect](#how-to-connect). The wizard also offers to run the install script on the device, provided an install step has been configured.

In that shell, run the Localkit install script for the T6. The scripts are published per model from the Localkit tool host as `/scripts/<model>/<version>/install`, where `<model>` is the device's model code — `t7` for the Crystal, `t5` for the Max, and so on. The Purobot Ultra's model code is `t6`, so the path has the shape:

```
http://tool.localkit.io/scripts/t6/<version>/install
```

Use the script version the **Provisioning console prints**; that output is authoritative. This page deliberately does not pin a version: `tool.localkit.io` was answering HTTP 500 on every path, including already-documented ones, when this page was written, so no T6 script version could be verified. If the console shows a version, substitute it for `<version>`.

The script downloads all necessary files, places them in the correct directory, and patches the app-run script. Reboot the device afterwards to activate the changes.

::: info Uninstall
Every install script has a matching uninstall script at the same path with `uninstall` instead of `install`, which removes the files again and restores the original app-run script.
:::

## Supported Features

- ✅ Automatic and manual cleaning cycles
- ✅ Pause, continue, and terminate a running cycle
- ✅ Litter leveling and recovering (pan motor back to its parked position)
- ✅ Waste-packaging unit — pack a bag on demand, with NFC bag authentication
- ✅ Sealing door toggle
- ✅ Lightning (UV) light unit, start and stop
- ✅ Desiccant consumable tracking (a local Localkit reminder)
- ✅ Camera: RTSP live stream, snapshots, and pan control
- ✅ Camera and microphone settings, night vision, timestamp overlay, camera light
- ✅ Motion, pet appearance, wander, and toilet-use detection with sensitivity
- ✅ pH detection and loose stool mode
- ✅ Screen and toilet light, cleaning light assist
- ✅ Voice prompt and do-not-disturb periods
- ✅ Child lock and OK button
- ✅ Home mode overrides for camera, microphone, and pan motor
- ✅ Bluetooth Proxy

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: in practice `IDLE` or `CLEANING` |
| Error | `error` | — | Active error (e.g. `door_closed`), or `Ok` when there is none |
| IP Address | `ip_address` | — | The device's local IP address, parsed out of its own state report |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the litter box |
| Stream URL | `stream_url` | — | The device's RTSP URL, derived from the IP address |
| Type Code | `type_code` | — | Device type code reported by the firmware |
| Scheduled Cleaning | `fixed_time_clear` | — | Scheduled-cleaning flag reported by the firmware (read-only sensor, not a switch) |
| Service Status | `service_status` | — | Service status reported by the firmware |
| Hertz | `hertz` | — | Camera frequency setting (50 or 60 Hz) |
| Next Desiccant Change in Days | `desiccant_durability_in_days` | d | Days remaining until the desiccant should be replaced |

`type_code`, `service_status`, and `hertz` are reported metadata; `ctrl_t6` has no setter for any of them. `desiccant_durability_in_days` is computed by Localkit from its own bookkeeping — the device has no desiccant counter.

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Device Class | Description |
|------|-----------------|--------------|-------------|
| Light | `lightning` | light | `true` while the device's light unit is running |
| Share Open | `share_open` | — | Firmware share flag |
| Multi Config | `multi_config` | — | Firmware multi-config flag |
| Auto Upgrade | `auto_upgrade` | — | Firmware auto-upgrade flag |

`share_open`, `multi_config`, and `auto_upgrade` are reported by the device and cannot be written over MQTT.

## Snapshot

The most recent still frame appears as an **Image** entity in Home Assistant.

| Name | Technical Name | Description |
|------|-----------------|-------------|
| Snapshot | `last_snapshot` | The latest image captured from the camera |

Only three devices in Localkit publish this entity: the Purobot Crystal, the Purobot Ultra, and the Yumshare Solo. It is deliberately absent on the Eversweet Ultra and the Yumshare Dual, so a missing `last_snapshot` on a sibling page is not an omission.

The frame is grabbed from the device's RTSP stream. There is no *Take Snapshot* button on the device card and no Home Assistant button entity, so in normal use the entity keeps showing the most recent frame that was taken. The `action/start` MQTT topic does accept a `snapshot` payload for an external client.

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category, except *Upload Logs*, which is `diagnostic`.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Auto Cleaning | `auto_work` | On | After the pet leaves, the device starts automatic cleaning |
| Avoid Repeated Cleaning | `avoid_repeat` | On | Skips cleaning if the litter was barely disturbed; set based on cleaning interval or pet weight |
| Refill Ring Replacement Reminder | `bag_tip` | On | Reminds when the waste bag / refill ring needs replacing (wire key `bag_tip_en`) |
| Waste Covering | `bury` | Off | Evenly covers waste with litter before the cleaning cycle |
| Camera Switch | `camera` | On | Enables the camera module; turning it off stops video but not cleaning |
| Camera Light | `camera_light` | On | Camera indicator light |
| OK Button | `click_ok_enable` | On | Enables the physical OK button on the device |
| Deep Cleaning | `deep_clean` | Off | Runs an additional, longer cleaning pass to remove waste residue |
| Do Not Disturb | `disturb_mode` | Off | The device does not work during the do-not-disturb period |
| Kitten Protection | `kitten` | Off | Disables automatic and periodic cleaning while a kitten uses the box |
| Light Assist for Cleaning | `light_assist` | On | Illuminates the box during cleaning; with it off there is no low-light playback of toilet events |
| Set Screen Display | `light_mode` | On | Screen / indicator light; when off the display turns off while the device is idle |
| Upload Logs | `log_upload` | Off | Uploads device logs for diagnostics |
| Child Lock | `manual_lock` | Off | Disables the device's control panel |
| Microphone | `microphone` | On | Enables the camera microphone |
| Move Detection | `move_detection` | Off | Emits events for movement in front of the camera |
| Night Vision | `night` | On | Infrared night vision in dark environments |
| Pet Appearance Detection | `pet_detection` | On | Detects a pet appearing in the camera frame |
| pH Detection | `ph_detection` | On | Enables urine pH measurement |
| Litter-saving Mode | `sand_saving` | Off | Adjusts the cycle when clumps are relatively large |
| Loose Stool Mode | `soft_mode` | Off | The drum rotates several times so the litter wraps the stool; cleaning takes longer while this is on |
| Purifying Liquid Reminder | `spray_tip` | Off | Reminds to refill the purifying liquid (wire key `spary_tip_en`) |
| Voice Prompt | `system_sound_enable` | On | Enables spoken system announcements |
| Timestamp Overlay | `timestamp_enable` | On | Burns the current time into the video |
| Toilet Video Recording | `toilet_detection` | On | Records video of toilet visits |
| Toilet Light | `toilet_light` | Off | The light turns on automatically when the cat enters |
| Do Not Disturb (Voice) | `tone_mode` | Off | Mutes voice prompts during the configured undisturbed period |
| Tumbling | `tumbling` | Off | Tumbling routine; unverified — see [Known limitations](#known-limitations) |
| Disable Auto Cleaning For Light Weight | `underweight` | Off | Skips automatic cleaning when the pet weighs less than **Minimum Weight** |
| Wander Detection | `wander_detection` | On | Emits events for a pet loitering around the box without using it |

::: warning The two reminder keys keep the firmware's spelling
The wire keys are `bag_tip_en` and `spary_tip_en` — "spary", not "spray". Those are the firmware's own key names, forwarded verbatim; the Home Assistant entities are named `bag_tip` and `spray_tip`.
:::

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Desiccant Durability | `desiccant_durability` | 0–90 | 1 | 30 | Expected lifespan of the desiccant in days, used to compute the next change date |
| Detection Interval | `detect_interval` | 0–300 | 1 | 0 | Minimum seconds between detections (unit: s) |
| Minimum Weight | `lightest` | 0–10000 | 1 | 0 | Weight in grams below which auto cleaning is skipped when **Disable Auto Cleaning For Light Weight** is on |
| Move Sensitivity | `move_sensitivity` | 0–9 | 1 | 0 | Sensitivity of motion detection |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|-----------------|---------|---------|-------------|
| Time Interval Of Each Cleaning | `auto_interval_min` | `0`, `30`, `60`, `300`, `600`, `900`, `1800`, `3600` | 0 | Minimum time between cleaning cycles, in seconds |
| Delayed Cleaning | `still_time` | `0`, `30`, `60`, `300`, `600`, `900`, `1200`, `1800`, `2400`, `3000`, `3600` | 1200 | Wait time after a visit before cleaning starts, in seconds |
| Litter Type | `sand_type` | Not set (0), Bentonite / Ore (1), Tofu (2), Mixed (3) | 0 | Adjusts sensor thresholds and cycle behavior |
| Weight Unit | `unit` | Kilogram (0), Pound (1) | 0 | Weight display unit |

::: warning Interval lists are per model
Both lists above are in **seconds**, including `auto_interval_min`: the firmware reads that key as seconds even though its name says "min".

The Purobot Ultra shares these lists with the Crystal. The Purobot Max (T5) does **not**: its firmware accepts a different, longer set for both, so do not carry the Max's numbers over to this page or vice versa.
:::

## Actions (Web UI)

The Ultra's actions are **panel actions on the device card in the Localkit Web UI**, where `DeviceResource` renders `DeviceActions::actions()` filtered per device by `Device::hasAction()`. They are **not published as Home Assistant Button entities** — unlike the Crystal, this device has no `#[Button]` attribute at all, so nothing here appears as a button in Home Assistant.

Each action is only offered while it makes sense: a start action needs an idle device, *Stop Lightning* needs a running light, and pause/continue/terminate need a running cycle.

| Action label | `start_action` code | Available when |
|--------------|--------------------|----------------|
| Start Cleaning | 0 | The device is idle |
| Deodorize | 2 | The device is idle |
| Level | 4 | The device is idle |
| Recover | 3 | The device is idle |
| Pack Waste Bag | 9 | The device is idle |
| Toggle Sealing Door | 11 | The device is idle |
| Start Lightning | 7 | The light is off |
| Stop Lightning | 7 (sent as `end_action`) | The light is on |
| Pause | the running work mode | A cleaning cycle is running |
| Continue | the running work mode | A cleaning cycle is running |
| Terminate | the running work mode | A cleaning cycle is running |
| Reset Desiccant | — | Restarts the desiccant countdown from today |
| Reset State | — | Clears the stored work mode and light state if a cycle got stuck |
| Reset Error | — | Clears the error sensor whenever there is an error to clear |
| Reboot (Telnet) | — | Reboots the device over telnet with its built-in root credentials |

*Pause*, *Continue*, and *Terminate* do not have their own numbers. They echo the code of whatever work mode is currently running, as a `stop_action`, `continue_action`, or `end_action` — the same mechanism the companion app uses. That is why the panel tracks the last reported work mode.

*Pack Waste Bag* is a single command that triggers the device's NFC bag-authentication call to the Petkit cloud; it completes on `package_over`. It is deliberately **not** interruptible by pause/continue/terminate: the app's generic switch only understands work modes 0, 1, 3, and 4, so packing a bag cannot be paused on the real device either.

*Toggle Sealing Door* is one toggle, not an open/close pair. The app always sends `start_action: 11` regardless of the door's current state, and the device decides which way to move from its own hall sensors. There is no dedicated completion topic; the door state comes back on the top-level `door` field of the state report, and `door_closed` is what the **Error** sensor shows when it reports closed.

*Reset Error* is not specific to this device: it appears whenever the device has an error to clear. *Reboot (Telnet)* is offered because this device is camera-equipped; it uses the built-in root credentials over telnet.

Several panel actions that other litter boxes have are **not** offered for the Ultra, because this device's command set does not expose them: *Dump Litter*, *Start Odour*, *Smooth Litter*, *Calibrate Litter*, *Start Maintenance* / *Stop Maintenance*, and *Power On* / *Power Off*. Dumping is a work mode the device enters on its own during a cleaning cycle (see [Known limitations](#known-limitations)), and *Deep Cleaning* is a setting (the switch above), not a one-shot command.

The same actions are also reachable over MQTT on the device's `action/start` topic, so an external MQTT client can trigger them even though Home Assistant has no buttons for them. The accepted payloads are `start_cleaning`, `snapshot`, `deodorize`, `level`, `start_lightning`, `stop_lightning`, `pack_waste_bag`, `recover`, `toggle_door`, `pause_clean`, `continue_clean`, and `terminate_clean`.

## Camera

The Ultra has a local RTSP server, but no WebRTC and no HTTP API — there is no stream index to query and no second stream.

- **Live stream:** `rtsp://<ip>:8554/stream0`. The URL is derived from the device's IP, so it follows the device across DHCP leases, and it is also published as the `stream_url` diagnostic sensor so it can be pasted into a generic/ffmpeg camera. Localkit streams RTSP over TCP.
- **Panel live view:** the Media section shows a live view that ffmpeg remuxes into MPEG-TS for the browser, with a cached still frame as the poster. Playback starts on click, because each viewer holds an RTSP session open on the device.
- **Snapshots:** the `last_snapshot` Image entity, see [Snapshot](#snapshot).

Both the live view and the poster need a known IP address. The device normally reports one; if it stays empty or wrong, set it on the device page — the device overwrites it as soon as it reports an address itself.

### Pan control

The Purobot Ultra is the only device Localkit supports with a pan motor. The Media section renders pan controls next to the live view; they post to Localkit, which relays each command to the device.

| Setting | Default | Meaning |
|---------|---------|---------|
| `CAMERA_PTZ_PORT` | `8081` | Port of the device's PTZ endpoint |
| `CAMERA_PTZ_PASSWORD` | `localkit` | Password that the device's PTZ endpoint expects |
| `CAMERA_PTZ_TIMEOUT` | `3` | Request timeout, in seconds |

The commands are `left`, `right`, `stop`, and `rotate`. The request is a plain `GET http://<ip>:8081/ptz?cmd=<verb>&password=<password>` on the device.

::: warning How pan control actually works, and what it cannot tell you
The pan motor belongs to the vendor's `ctrl` daemon, which also owns the end-stop detection. It is driven by a **dispatch message**, not by an MQTT service, so nothing about moving the motor is exposed as a Home Assistant entity. `rptz` on the device turns each HTTP request into that dispatch message.

`rptz` answers "sent", never "moved": the `ctrl` daemon replies to the vendor's own client, not to Localkit. A successful request means the message reached the daemon's queue — not that the camera moved.

`userHomeMode.ptz` on the device page is **only an on/off override**: value `1` locks the camera in place while home mode is active, anything else leaves it free. It cannot position the motor.
:::

## Settings without Home Assistant entities

These exist in the Localkit device page but are not published to Home Assistant, because they are period windows, grouped objects, or plain metadata rather than single values.

| Setting | Key | Section |
|---------|-----|---------|
| Screen Period | `lightMultiRange` | Lights |
| Undisturbed Period | `distrubMultiRange` | Do Not Disturb |
| Undisturbed Period (Voice) | `toneMultiRange` | Voice Settings |
| Home Mode | `userHomeMode.homeMode` | Home Mode |
| Camera while home | `userHomeMode.camera` | Home Mode |
| Microphone while home | `userHomeMode.mic` | Home Mode |
| Pan motor while home | `userHomeMode.ptz` | Home Mode |
| Yowling Detection | `voice` | Health Monitoring |

Each period is edited as one or more from/till minute pairs. `distrubMultiRange` keeps the firmware's spelling of `distrub`; the wire key is not `disturb`.

The three Home Mode overrides use the firmware's own polarity, which is the opposite of what the key names suggest: "On" for the camera or the microphone means *turned off while you are home*. They only take effect while home mode itself is on.

These settings are stored and forwarded to the device but have no Home Assistant entity: `preLive`, `soundEnable`, `volume`, `selectedSound`, `upload`, and `schedule`.

The camera windows (`cameraMultiRange`, `cameraRangeTable`, `detectMultiRange`) are neither published to Home Assistant nor editable in the panel. Localkit answers the device's multi-config request with a full-day window; the per-day `cameraRangeTable` stays at its default. Use the PetKit app if you need real camera or detection windows.

The litter and packaging thresholds (`sandSetUseConfig`, `sandFullWeight`, `packageStandard`) are device-internal and not exposed by the vendor app either.

## Known limitations

- **There is an "Unverified" section in the panel.** It collects settings the implementation models but whose wire behaviour has not been confirmed against an app screen. At the time of writing it contains exactly one toggle, **Tumbling**. The value is stored and forwarded to the device, but what the device does with it is unknown — do not read the switch as a documented, confirmed feature. Everything else on this page is backed by a firmware key and, where the code names one, an app screen.
- **Upload Logs is a plain switch.** `log_upload` is a `diagnostic` entity, and the shared `SettingSwitch` helper cannot express an entity category other than `config`, so this one is declared as a raw `HASwitch` with `entityCategory: 'diagnostic'`. That is deliberate, not an oversight.
- **No Button entities.** All actions live in the Web UI (see [Actions (Web UI)](#actions-web-ui)). If you are comparing against the Crystal page, its button table has no counterpart here.
- **Packing a bag is not interruptible.** Pause/continue/terminate cover cleaning, dumping, recovering, and leveling only.
- **The desiccant is a local reminder.** `desiccant_durability` and `desiccant_durability_in_days` are Localkit bookkeeping. No app screen or wire key for a desiccant was found on this device.
- **`melt` has no known trigger.** The firmware emits `melt_over` and Localkit listens for it so a cycle cannot get stuck, but no button for it exists in the app under any label, so it is not offered anywhere.
- **Dumping is not separately triggered.** Work mode `1` is documented in the firmware path, but the app has no button that starts it — the device enters it on its own during a cleaning cycle.
- **The install-script version is not pinned.** See [Installation](#installation).
- **The tool host was unavailable.** `tool.localkit.io` returned HTTP 500 on every path, including already-documented ones, when this page was written. That is why the install path is shown as a shape rather than a working URL.

## How to connect

To access the device:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
