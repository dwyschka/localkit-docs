---
title: "PETKIT Yumshare Solo (Gen 2) Without the Cloud"
description: "Run the PETKIT Yumshare Solo Gen 2 camera feeder locally with Localkit: feeding, live view with talk back, pet detection, AX620Q/Axera and Home Assistant, cloud-free."
---

# PETKIT Yumshare Solo (Gen 2)

::: warning
No OTA support. To enable local control, provision the device over Bluetooth and run the `d4h2` install script over telnet — the device does not have to be opened or soldered. Serial access remains the fallback if the device cannot be provisioned.
:::

The PETKIT Yumshare Solo (Gen 2) is the second generation of the Yumshare Solo camera feeder, built on an Axera AX620Q SoC. Like the first generation it is an automatic single-hopper pet feeder with a built-in camera, microphone and speaker: scheduled feeding, live video streaming, motion detection, pet recognition and eating detection. The Gen 2 adds move and pet tracking, vomit detection and time-lapse video. Localkit exposes these features as Home Assistant entities via MQTT.

::: tip Gen 1 or Gen 2?
Both generations use the same `/6/d4h/*` endpoints and the same MQTT topic (`d_d4h_<serial>`), so no manual model selection is needed. Localkit recognises the Gen 2 at sign-up from its camelCase `chipId` (or a `hardware` revision of 2 or higher) and switches automatically to the Gen 2 implementation and the `d4h2` installer. The first generation is documented on [Yumshare Solo (Gen 1)](./yumshare-solo).
:::

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — see [Bluetooth Provisioning](../overview/provisioning). The device does **not** need to be opened: provisioning hands it your WiFi credentials and this server's address over Bluetooth, and while it is being set up Localkit answers every heartbeat with a command that starts the device's built-in telnetd. When the run is finished, telnet is up and you reach the device shell with the credentials from [How to connect](#how-to-connect).

In that shell, run the install script for the Gen 2:

```shell
wget -qO- http://tool.localkit.io/scripts/d4h2/latest/install | sh
```

The `d4h2` installer is published as version **1.0.0**, which is also `latest`. The script downloads all necessary files, patches the Localkit CA certificate into the device's `ctrl`, installs `raptor` (`rwd`, `rpd`, `rsd`, `rac`, `ringdump`) for the camera and live view, places everything under `/opt/localkit` and reboots the device to activate the changes.

To remove Localkit again:

```shell
wget -qO- http://tool.localkit.io/scripts/d4h2/1.0.0/uninstall | sh
```

The uninstall script stops the raptor daemons, unmounts the patched `ctrl` and CA certificate bind mounts, restores the stock boot path, removes `/opt/localkit` and reboots the device. The API and DNS entries in `/opt/user.conf` are left unchanged.

The device card and the edit page header also offer an **Update** action that installs the latest `d4h2` installer over telnet — see [Updates](../overview/web-ui#updates).

## Supported Features

- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Camera control (enable/disable)
- ✅ Live stream (RTSP)
- ✅ Panel live view over WebRTC with MPEG-TS fallback and push-to-talk
- ✅ Motion detection with move tracking
- ✅ Pet visit detection with pet tracking
- ✅ Eating detection
- ✅ Vomit detection
- ✅ Time-lapse video
- ✅ Night vision
- ✅ Microphone
- ✅ Food level warning
- ✅ Feed completion sound
- ✅ Editable calibration factor
- ✅ Desiccant tracking
- ✅ Volume control
- ✅ Sensitivity tuning and tracker limit/interval
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|----------------|-------------|
| Feed | `action_feed` | Dispenses one portion of food immediately |
| Reset Desiccant | `action_reset_desiccant` | Restarts the desiccant countdown from today |

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `WORKING` |
| Error | `error` | — | Active error: `food_empty`, `door_closed`, or `Ok` when there is none |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the feeder |
| Bowl | `bowl` | — | Current bowl status as a numeric code |
| Hertz | `hertz` | — | Camera frequency setting (50 or 60 Hz) |
| Detection Interval | `detect_interval` | s | Minimum seconds between detections |
| Selected Sound | `selected_sound` | — | Raw sound id chosen for voice prompts, `-1` when none |
| Num Limit | `num_limit` | — | Firmware limit on the stored number of events |
| Surplus Food Control | `surplus_control` | — | Whether scheduled feeds pause while the camera sees leftover food (`0` off; otherwise the leftover threshold the firmware uses) |
| Surplus Food Standard | `surplus_standard` | — | How much leftover food counts as "enough": `1` Low, `2` Moderate, `3` Full |
| Model Code | `model_code` | — | Model identifier reported by the firmware (`1` for D4H2; Gen 1 reports `0`) |
| Service Status | `service_status` | — | Service status reported by the firmware |
| Type Code | `type_code` | — | Device family code reported by the firmware (`1` for the D4H family) |
| Stream URL | `stream_url` | — | The device's RTSP URL (see [Camera Stream](#camera-stream)) |
| Next Desiccant Change in Days | `durability_in_days` | d | Days remaining until the desiccant packet should be replaced |

`num_limit`, `selected_sound`, `surplus_control`, `surplus_standard`, `model_code`, `type_code`, `service_status` and `hertz` are reported metadata; none of them can be written over MQTT. **Surplus Food Control** is edited on the device page instead — an on/off switch plus a Low/Moderate/Full level, the same three levels the PetKit app offers. Localkit turns them into the percentage the firmware compares the camera's leftover estimate against (`30`, `60` or `80`), because sending the app's raw `1` made the check skip every feed.

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant.

| Name | Technical Name | Category | Description |
|------|----------------|----------|-------------|
| Cloud Upload | `upload` | diagnostic | `on` while the device is allowed to upload recordings to the cloud |
| Feeding Photo | `feed_picture` | diagnostic | `on` when a photo is taken for each feeding |
| Auto Upgrade | `auto_upgrade` | diagnostic | `on` when the firmware may update itself automatically |
| Infrared | `infrared` | — | `on` while the infrared night vision is active |

`upload`, `feed_picture` and `auto_upgrade` are reported by the device and cannot be written over MQTT.

## Camera Stream

The camera feed can be pulled directly as an **RTSP** stream:

```text
rtsp://<device-ip>:8554/stream0
```

The same URL is published as the `stream_url` diagnostic sensor, so a dashboard can read it instead of hard-coding the address. It is derived from the device's IP and built from `config/camera.php` (port `8554`, path `stream0`), so it follows the device across DHCP leases. The stream can be used in any RTSP-capable client — for example go2rtc or VLC — or added to a Home Assistant dashboard as described in [Camera Streams](../overview/homeassistant#camera-streams).

In the panel live view (device edit page, Media section) the player tries **WebRTC** first when the camera runs raptor's `rwd` (`CAMERA_WEBRTC_PORT`, default `8555`) and falls back to ffmpeg remuxing RTSP into MPEG-TS. While WebRTC is playing, a **Hold to talk** button talks through the camera's speaker (the microphone is open only while it is held and needs an HTTPS page). The device card and the edit page header also offer an **Update** action that installs the latest Localkit installer for `d4h2` over telnet. See [Live View](../overview/media#live-view) and [Updates](../overview/web-ui#updates).

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Refill Alarm | `food_warn` | Off | Sends a notification when the food hopper is running low |
| Child Lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Indicator Light | `light_mode` | Off | Turns the status LED on or off |
| Multi Config | `multi_config` | On | Firmware multi-config flag |
| Share Open | `share_open` | Off | Firmware share flag |
| Camera Switch | `camera` | On | Enables or disables the camera module |
| Microphone | `microphone` | On | Enables or disables the built-in microphone |
| Night Vision | `night` | On | Switches the camera to infrared night vision mode |
| Timestamp Display | `time_display` | On | Overlays the current time on the camera image |
| YUMSHARE Video/Photo Upload | `eat_video` | Off | Uploads the video/photo of a feeding to the cloud |
| Move Detection | `move_detection` | On | Enables motion-triggered detection |
| Move Tracking | `move_tracking` | On | Tracks movement between camera frames |
| Pet Visit Detection | `pet_detection` | On | Enables AI-based pet recognition |
| Pet Tracking | `pet_tracking` | On | Tracks the recognized pet in the camera view (Gen 2 AI tracker) |
| Pet Eat Detection | `eat_detection` | On | Enables detection of eating behavior |
| Do Not Disturb | `tone_mode` | Off | Suppresses sounds during the quiet period |
| Voice for Food Dispensing | `sound_enable` | Off | Plays a voice prompt when food is dispensed |
| Voice Prompt | `system_sound_enable` | Off | Enables system voice guidance and status announcements |
| Feed Completion Sound | `feed_sound` | On | Plays a sound when a food dispense completes |
| Pet Tracking | `smart_frame` | On | Highlights the pet in the camera view |
| Vomit Detection | `vomit_detection` | Off | Enables AI-based vomit detection |
| Time Lapse Video | `lapse_video` | Off | Enables time-lapse recording |

::: info Two Pet Tracking switches
The Gen 2 exposes both `pet_tracking` (the Gen 2 AI tracker) and `smart_frame` (highlighting the pet in the camera view). Both are labelled **Pet Tracking**; their entity ids differ by technical name.
:::

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|---------------|---------|---------|-------------|
| Feed Amount | `amount` | 10, 15, 20, 25, 30, 35, 40, 45, 50 | 10 | Portion size per dispense in grams |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Calibration Factor | `factor` | 0–100 | 1 | 10 | Grams per portion. The feeder dispenses whole portions (`amount / factor`, rounded down) and reports each one as this many grams; `0` turns the conversion off, so amounts count portions. |
| Move Sensitivity | `move_sensitivity` | 1–9 | 1 | 1 | Sensitivity of the motion detection (1 = least sensitive, 9 = most sensitive) |
| Pet Visit Sensitivity | `pet_sensitivity` | 1–9 | 1 | 3 | Sensitivity of the pet recognition AI |
| Pet Eat Sensitivity | `eat_sensitivity` | 1–9 | 1 | 3 | Sensitivity of the eating detection AI |
| Tracker Limit | `tracker_limit` | 0–10000 | 1 | 0 | Gen 2 tracker limit |
| Tracker Interval | `tracker_interval` | 0–3600 | 1 | 0 | Gen 2 tracker interval in seconds |
| Volume | `volume` | 0–9 | 1 | 4 | Speaker volume for voice prompts and dispense sounds |
| Time Lapse Interval | `lapse_time` | 0–1440 | 1 | 0 | Time-lapse interval in minutes |
| Time Lapse End | `lapse_end` | 0–1440 | 1 | 0 | Time-lapse end time in minutes of the day |
| Desiccant Durability | `desiccant_durability` | 0–90 | 1 | 30 | Expected lifespan of the desiccant packet in days. Used to calculate the next change reminder. |

::: info Calibration Factor
The firmware stores `factor` unchecked: a feeding divides `amount` by it (integer division) into whole portions, and `real_amount` multiplies the portions back. Both steps are skipped when `factor` is `0`, so amounts are then counted in portions unchanged. Set it to your measured portion weight so the amounts shown in Home Assistant and the activity log read true. The device form edits the same value (0–100); the former read-only diagnostic sensor is replaced by this Number entity.
:::

## Activity Events

Movement, pet visits, eating and feeding are **not** binary sensors. Localkit publishes one **Event** entity per device — `history_event`, shown as *Activity* — and fires it with an `event_type` attribute. That is the entity to use in an automation trigger:

| Event type | Fires when |
|------------|------------|
| `eat_start` | A pet started eating from the bowl |
| `eat_over` | A pet stopped eating |
| `detect` | A pet was detected by the camera |
| `dispense` | Food was dispensed, whether manually or by a schedule. Extra attributes: `source` (`manual` / `remote` / `schedule`), `success`, `real_amount` |
| `error_start` / `error_over` | A device error started or cleared; the `error` attribute carries the code |

```yaml
automation:
  - alias: "Cat started eating"
    trigger:
      - trigger: state
        entity_id: event.yumshare_solo_activity
    condition:
      - condition: template
        value_template: "{{ trigger.to_state.attributes.event_type == 'eat_start' }}"
    action:
      - action: notify.mobile_app_phone
        data:
          message: "The cat is eating."
```

See [Activity Events](../overview/homeassistant#activity-events) for the shared event types and the [Activity Log](../overview/activity-log) for the recorded history.

## Feeding Schedules

The feeder supports time-based feeding schedules. Each schedule entry defines a time of day and a portion amount. Schedules are stored in dedicated schedule tables and processed by Localkit to trigger feed actions at the configured times. Every dispense — manual, from the app, or from the device's own schedule — is reported as a `dispense` activity event.

A feeding triggered by the device's own schedule reports only a `feed_over` event — Localkit records the activity from that event, including the dispensed amount.

## How to connect

To access the device:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
