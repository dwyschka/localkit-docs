---
description: "Run the PETKIT Eversweet Ultra fountain locally with Localkit: camera, water change, heater, filter and Home Assistant entities, without the cloud."
---

# Petkit Eversweet Ultra

The Petkit Eversweet Ultra is a smart water fountain with a built-in camera, automatic water change (drain & refill), a heater, separate clean and waste water tanks, and a replaceable filter **cube**. Localkit exposes its full feature set as Home Assistant entities via MQTT.

## Installation

Localkit is installed through the **Provisioning** entry in the Web UI navigation — see [Bluetooth Provisioning](../overview/provisioning). The device does **not** need to be opened: provisioning hands it your WiFi credentials and this server's address over Bluetooth, and while it is being set up Localkit answers every heartbeat with a command that starts the device's built-in telnetd. When the run is finished, telnet is up and you reach the device shell with the credentials from [How to connect](#how-to-connect).

In that shell, run the install script for your model:

```shell
wget -qO- http://tool.localkit.io/scripts/w7h/latest/install | sh
```

To remove Localkit again:

```shell
wget -qO- http://tool.localkit.io/scripts/w7h/1.0.0/uninstall | sh
```

The script downloads all necessary files, places them in the correct directory, and patches the app-run script. Reboot the device afterwards to activate the changes.

## Supported Features

- ✅ Fountain flow modes (off, continuous, interval, sensor)
- ✅ Heater with configurable target temperature
- ✅ Automatic drain & refill and drain & flush cycles
- ✅ Deep clean and disinfect cycles
- ✅ Cube (filter) consumable tracking
- ✅ Camera control (enable/disable) and live stream as Home Assistant entities
- ✅ Panel live view over WebRTC with MPEG-TS fallback and push-to-talk
- ✅ Pet appearance detection with pet recognition (discern)
- ✅ Drinking detection (start/over)
- ✅ Clean/waste water tank and drinking tray monitoring, with alerts and missing-part errors
- ✅ Last drain & flush timestamp and result
- ✅ Do-not-disturb schedules for fountain, prompt tone, and alerts
- ✅ Bluetooth Proxy

## Actions (Buttons)

These appear as **Button** entities in Home Assistant.

| Name | Technical Name | Description |
|------|-----------------|-------------|
| Reset Add Water | `action_add_water_reset` | Ends the block on automatic top-ups after frequent refills (`addWaterFrequent`); sent as the firmware's `add_water_Reset` service |
| Drain and Flush | `action_drain_and_flush` | Drains the tray and flushes it |
| Refill | `action_refill` | Starts a refill cycle |
| Drain | `action_drain` | Drains the water |
| Deep Clean | `action_deep_clean` | Starts a deep cleaning cycle |
| Reset Cube | `action_reset_cube` | Resets the cube consumable counter after replacement |

## Sensors (Read-only)

These appear as **Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Unit | Description |
|------|---------------|------|-------------|
| Device Status | `device_status` | — | Current working state: `IDLE`, `WORKING` |
| Error | `error` | — | Active error (see below) or `Ok` |
| IP Address | `ip_address` | — | The device's local IP address, learned from the broker when the device connects |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the fountain |
| Camera Status | `camera_status` | — | Camera status code |
| Heater Run State | `heat_state` | — | Current heater state |
| Measured Heater Temperature | `heat_real_temp` | °C | Temperature measured at the heater |
| Heater Remaining Run Time | `heat_left_time` | s | Time left in the current heating cycle |
| Time In Current Heat State | `heat_status_time` | s | Time spent in the current heat state |
| Water Pump Run State | `water_pump_state` | — | Current water pump state |
| Lift Valve Run State | `lift_valve_state` | — | Current lift valve state |
| Lift Valve Reset State | `lift_reset_state` | — | Lift valve reset state |
| Clean Water Tank State | `cwt_state` | — | Clean water tank state |
| Waste Tank State | `wt_state` | — | Waste water tank state |
| Add Water State | `add_water_state` | — | Add water (refill) state |
| Flush State | `flush_state` | — | Flush cycle state |
| Last Drain and Flush | `last_flush` | — | Timestamp of the last successful drain & flush, from the `flush_over` event |
| Last Drain and Flush Result | `last_flush_result` | — | Result of the last drain & flush: `ok`, the device's error (`err`), or `error_<result>` |
| Disinfect State | `disinfect_state` | — | Disinfect cycle state |
| Disinfect Time | `disinfect_time` | s | Disinfect cycle duration |
| Next Cube Change in Days | `cube_durability_in_days` | d | Days remaining until the cube should be replaced |
| Stream URL | `stream_url` | — | The device's RTSP URL (see [Camera Stream](#camera-stream)) |

### Error Codes

The `error` sensor reports the most severe active error:

| Code | Meaning |
|------|---------|
| `tray_missing` | The drinking tray is not in place |
| `waste_tank_missing` | The waste water tank is not in place |
| `clean_tank_missing` | The clean water tank is not in place |
| `water_tank_empty` | The clean water tank is empty |
| `wastebin_full` | The waste water tank is full |
| `valve_error` | Lift valve fault |
| `pump_malfunction` | Water pump fault |
| `heater_malfunction` | Heater fault |
| `heater_low_water` | Heater active with low water level |

## Binary Sensors (Read-only)

These appear as **Binary Sensor** entities in Home Assistant under the `diagnostic` category.

| Name | Technical Name | Device Class | Description |
|------|-----------------|--------------|-------------|
| Tray Installed | `tray_installed` | — | `true` when the drinking tray is in place |
| Clean Water Tank Installed | `clean_water_tank_installed` | — | `true` when the clean water tank is inserted |
| Waste Water Tank Installed | `waste_tank_installed` | — | `true` when the waste water tank is inserted |
| Add Water Too Frequent | `add_water_frequent` | problem | `true` when refill cycles happen too frequently |
| Clean Water Tank Low | `clean_water_lack_light` | problem | `true` when `cwt_state` reports the clean water level as low (`3`) or empty (`2`) |
| Clean Water Tank Empty | `clean_water_empty_light` | problem | `true` when `cwt_state` reports `2` (empty) |
| Waste Water Tank Full | `waste_water_full_light` | problem | `true` when `wt_state` reports `2` (full) |

::: info Where the tank sensors get their value
The **Clean Water Tank** and **Waste Water Tank** problem sensors read the device's own tank states, not the warning-light settings: `cwt_state` is `0` when the tank is fine, `3` when it runs low and `2` when it is empty; `wt_state` is `1` when fine and `2` when the waste tank is full. The three install sensors (`tray_installed`, `clean_water_tank_installed`, `waste_tank_installed`) report whether each part is in place, and a missing part raises `tray_missing`, `clean_tank_missing` or `waste_tank_missing` on the **Error** sensor before any other fault. Every binary sensor of this device publishes `1`/`0`, which is what Home Assistant matches against.
:::

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Refill | `add_water_switch` | On | Manually triggers a refill cycle |
| Auto Drain & Refill | `auto_water_change` | On | Drains the tray during the scheduled period, then refills |
| Auto Drain & Flush | `auto_flush` | On | Automatic drain & flush cycles |
| Heater | `heater_switch` | Off | Enables the water heater |
| Camera Switch | `camera` | On | Enables or disables the camera module |
| Microphone | `microphone` | On | Enables or disables the built-in microphone |
| Night Vision | `night` | On | Switches the camera to infrared night vision mode |
| Camera Indicator Light | `camera_light` | On | Camera indicator light |
| Microphone Indicator Light | `micro_light` | On | Microphone indicator light |
| Light Mode | `light_mode` | On | Indicator light active during the configured light period |
| Child Lock | `manual_lock` | Off | Locks the control panel on the device |
| Pet Appearance Detection | `pet_detection` | On | Enables AI-based pet recognition |
| Drinking Detection | `drink_detection` | On | Enables detection of drinking behavior |
| Pet Tracking | `smart_frame` | On | Automatically frames and follows the pet in the camera view |
| System Sound | `system_sound_enable` | Off | Enables system voice guidance |
| Do Not Disturb | `disturb_mode` | Off | Turns the fountain off during the quiet period |
| Prompt Tone Do Not Disturb | `tone_mode` | On | Suppresses prompt tones in the quiet period |
| Water Level Alert Do Not Disturb | `wl_disturb_mode` | Off | Indicator light stays off for water-level alerts in the quiet period |
| Add Water Alert Do Not Disturb | `aw_disturb_mode` | Off | Auto-refill disabled in the quiet period |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Add Water Mode | `add_water_mode` | 0–5 | 1 | 2 | Refill mode |
| Drain & Refill Cycle | `water_change_cycle` | 1–30 | 1 | 1 | Days between automatic water changes |
| Drain & Refill Time | `water_change_time` | 0–86399 | 60 | 32400 | Time of day for the water change (seconds since midnight; 32400 = 09:00) |
| Drain & Flush Time | `flush_time` | 0–86399 | 60 | 36000 | Time of day for the flush cycle (seconds since midnight; 36000 = 10:00) |
| Drain & Flush Cycle | `flush_cycle` | 1–24 | 1 | 1 | Hours between automatic flush cycles |
| Flow Run Time Preset | `fountain_time` | 1–10 | 1 | 3 | Flow run time preset |
| Sleep Time Preset | `sleep_time` | 1–10 | 1 | 3 | Sleep time preset |
| Heater Target Temperature | `heater_temp` | 150–400 | 10 | 300 | Target water temperature in deci-Celsius: `300` = 30.0 °C, so the entity range is 15.0–40.0 °C |
| Volume | `volume` | 0–100 | 1 | 5 | Speaker volume |
| Cube Durability | `cube_durability` | 0–90 | 1 | 30 | Expected lifespan of the cube in days |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Description |
|------|-----------------|---------|-------------|
| Flushing Intensity | `flush_intensity` | `1`, `2`, `3` | Intensity of the flush cycle (default `2`) |
| Flow Mode | `fountain_mode` | `0`, `1`, `2`, `3` | Fountain flow mode: `0` Off, `1` Continuous, `2` Interval, `3` Sensor (default `1`) |

The flow-mode labels are the panel's (`UI.php` infers the order from the app), while the Home Assistant entity publishes the raw codes.

## Drinking & Pet Detection

The camera detects pets and drinking behavior. Each detection is published as a Home Assistant **Event** entity (see [Activity Events](../overview/homeassistant#activity-events)) and recorded in the [Activity Log](../overview/activity-log), including the recognized pet's name. The `drink_start`/`drink_over` events share one activity entry and record the drinking duration.

## Camera Stream

The camera feed can be pulled directly as an **RTSP** stream:

```text
rtsp://<device-ip>:8554/stream0
```

The same URL is published as the `stream_url` diagnostic sensor, so a dashboard can read it instead of hard-coding the address. It is derived from the device's IP and built from `config/camera.php` (port `8554`, path `stream0`), so it follows the device across DHCP leases.

In the panel live view (device edit page, Media section) the player tries **WebRTC** first when the camera runs raptor's `rwd` (`CAMERA_WEBRTC_PORT`, default `8555`) and falls back to ffmpeg remuxing RTSP into MPEG-TS. While WebRTC is playing, a **Hold to talk** button talks through the camera's speaker (the microphone is open only while it is held and needs an HTTPS page). The device card and the edit page header also offer an **Update** action that installs the latest Localkit installer for `w7h` over telnet. See [Live View](../overview/media#live-view) and [Updates](../overview/web-ui#updates).

## How to connect

To access the device:

1. Connect to the device via telnet: `telnet <device-ip>`
2. Log in with user `root` and password `while(&P`.
