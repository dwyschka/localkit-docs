---
title: "PETKIT in Home Assistant over MQTT"
description: "Bring PETKIT devices into Home Assistant without the cloud: Localkit publishes MQTT discovery, so every state and control becomes a native entity."
---

# Home Assistant

Localkit brings your devices into Home Assistant over MQTT discovery: every state and control shows up as a native entity, with no custom integration to install. Everything is set up in the Web UI — no environment variables, no container restart.

## Configuration

Open **System → Configuration → Integrations**. The integration is **off by default**; switch it on and fill in the MQTT broker Home Assistant uses:

![System → Configuration, Integrations tab](/localkit-configuration.png)


| Field | Default | Purpose |
|---|---|---|
| Enable Home Assistant integration | off | Switches publishing on or off — no discovery, no state and no events while disabled. |
| Broker host | — | IP or host name of the MQTT broker Home Assistant listens on. |
| Port | `1883` | Broker port. |
| Username / Password | — | Broker credentials, if it requires authentication. The password is stored encrypted; leave the field empty to keep the stored one. |
| Client ID | `localkit` | Must be unique on the broker. |
| Discovery prefix | `homeassistant` | Home Assistant's MQTT discovery prefix — change it only if your broker uses a different one. |
| Use TLS | off | Connect to the broker over TLS (usually port `8883`). |
| Allow self-signed certificate | off | Shown when TLS is on; skips peer and host-name verification for a self-signed broker certificate. |

**Save** stores the settings and starts, restarts or stops the `localkit-homeassistant` service to match, so no restart of the container is required. **Test connection** opens a single connection to the broker and reports whether it accepted it. The Home Assistant integration is isolated from device handling: an unreachable broker or a failing publish is logged and never blocks a device update or a saved pet or device.

::: info The old environment variables are no longer read
`HOMEASSISTANT_*` and `LOCALKIT_HOMEASSISTANT_ENABLE` are gone. On the first start after the upgrade, a one-time migration imports the broker host, port, username, password, client ID, discovery prefix and the enable flag from the environment into the new settings. TLS, last will, timeout and logging variables are not carried over — set the TLS switches in the panel if you used them.
:::

::: tip One broker user is enough
If your broker requires a login, a single user for Localkit is enough — it only has to be allowed to both publish and subscribe.
:::

## Enable
If your devices do not show up in Home Assistant, check under **System → Configuration → Integrations** that **Enable Home Assistant integration** is on, press **Test connection**, and save. Saving starts or restarts the `localkit-homeassistant` service for you; its **log** under **System → Services** shows what it is doing.

![localkit-services.png](../public/localkit-services.png)

Services are started and stopped under **System → Services** in the Web UI: the page lists the Localkit services, refreshes every five seconds and offers **Start**, **Stop** and **Restart** on each row, plus a **log** action that shows the service's most recent output (see [Services Page](./web-ui#services-page)). `localkit-listen` receives the devices' own MQTT messages and starts with the container. `localkit-scheduler` runs the daily cleanup schedule and starts with the container. `localkit-homeassistant` publishes discovery and subscribes to the command topics. It is not in the container's boot bundle: the `localkit-integrations` oneshot starts it after the database migrations when the integration is enabled, and saving the configuration starts, restarts or stops it.

Devices added or renamed while Localkit is running are announced to Home Assistant within about ten seconds, without a restart. A device whose name or topic has not changed is not announced again.

## Entity Types

Localkit publishes devices via MQTT autodiscovery using a broad set of Home Assistant entity types — switches, sensors, binary sensors, buttons, numbers, selects, and **event** entities, among others. Each device's documentation lists the exact entities it exposes.

All settable entities (switches, numbers, selects) write their values straight back to the device, so changes made in Home Assistant take effect immediately. A change made on the device page in the Web UI is pushed to the device the same way.

Entities that are settings rather than measurements carry Home Assistant's `config` entity category; diagnostic values (IP address, stream URL, consumable counters, warnings) carry `diagnostic` and are hidden from the main card by default.

::: info Two kinds of "action"
Only entities declared as Home Assistant **Button** entities appear as buttons in Home Assistant. Many models expose their actions exclusively as buttons on the device card in the Localkit Web UI instead, and some of those actions are additionally reachable over the device's `action/start` MQTT topic. Each device page says which is which — do not expect a button entity for every panel action.
:::

## Activity Events

Every device activity — feeding, drinking, pet detection, cleaning cycles, errors — is published to Home Assistant as an **Event** entity (named `Activity`). Each device gets one event entity that fires for the following event types:

| Event type | Meaning |
|------------|---------|
| `eat_start` / `eat_over` | A pet started / finished eating at a feeder |
| `drink_start` / `drink_over` | A pet started / finished drinking at a fountain |
| `detect` | A pet was detected by a camera |
| `in_use_start` / `in_use_over` | A pet entered / left a litter box |
| `cleaning` | A litter box cleaning cycle started |
| `dispense` | Food was dispensed by a feeder. Extra attributes: `source` (`manual`, `remote` or `schedule`), `success`, `real_amount` (or `real_amount1` / `real_amount2` on a dual-hopper feeder), `result` and `err_code` |
| `maintenance` | A maintenance cycle ran |
| `error_start` / `error_over` | A device error started / cleared |

Use an event entity as an automation trigger and branch on the `event_type` attribute:

```yaml
automation:
  - alias: "Cat ate"
    trigger:
      - trigger: state
        entity_id: event.cat_feeder_activity
    condition:
      - condition: template
        value_template: "{{ trigger.to_state.attributes.event_type == 'eat_over' }}"
    action:
      - action: notify.mobile_app_phone
        data:
          message: "The cat has finished eating."
```

::: tip
Activities are also recorded in Localkit's [Activity Log](./activity-log), with pet names resolved via pet recognition and camera recordings attached.
:::

## Camera Streams

Localkit camera streams can be viewed in a Home Assistant dashboard and exposed as a virtual **Media Player** for audio or TTS playback on devices that support camera two-way audio.

This setup uses the third-party [WebRTC integration](https://github.com/AlexxIT/WebRTC) and [add-on](https://github.com/AlexxIT/hassio-addons), which provide the Home Assistant WebRTC camera card and the `webrtc` media player platform. That add-on brings its own go2rtc — Localkit does not ship or configure go2rtc.

Every camera device exposes a plain RTSP stream on its local IP:

```text
rtsp://<device-ip>:8554/stream0
```

The port and path come from `config/camera.php` (`CAMERA_RTSP_PORT`, `CAMERA_RTSP_PATH`) and the URL is derived from the device's IP. Each camera device publishes it as the `stream_url` diagnostic sensor, so read the address from there instead of hard-coding it. There is no stream index to query. Localkit's own panel plays the same stream — over WebRTC when the camera runs raptor's `rwd` (its WHIP URL is shown next to the RTSP URL in the live view), otherwise as MPEG-TS; see [Live View](./media#live-view).

### Requirements

- WebRTC [integration](https://github.com/AlexxIT/WebRTC) and [add-on](https://github.com/AlexxIT/hassio-addons)
- A Localkit device with an RTSP stream and two-way audio support

### View the Stream

Use the WebRTC camera card to view the stream in a Home Assistant dashboard. The card accepts the RTSP URL directly, and the add-on's go2rtc proxies it:

```yaml
- type: custom:webrtc-camera
  url: rtsp://10.0.0.190:8554/stream0#backchannel=1
  name: Watch
  mode: webrtc
  media: video,audio,microphone

  # Optional: Use visibility to hide when the camera is off
  visibility:
    - condition: state
      entity: switch.cat_feeder_camera_switch
      state: 'on'
```

Replace `10.0.0.190` with the IP address of your Localkit device, or use the value of its `stream_url` sensor. The `#backchannel=1` fragment enables two-way audio.

If you prefer a named stream, add the URL to your WebRTC add-on's own stream list and reference that name from the card instead — that list belongs to the add-on, not to Localkit.

### Create a Media Player

The WebRTC integration can also expose the stream as a virtual media player.

::: tip Speaker quality
The built-in speakers are low quality. They work *okay* for TTS announcements, but are not recommended for music playback.
:::

Add a virtual media player to your Home Assistant `configuration.yaml`.

Example:

```yaml
media_player:
  - platform: webrtc   # Required
    name: Cat Feeder   # Any name you chose
    stream: cat_feeder # Name of the stream in your WebRTC add-on's stream list
    audio: pcma        # Highest quality that YumShare Dual Supports
```

The `stream` name must match a stream you defined in the WebRTC add-on — either the RTSP URL itself or a name you gave it there.

After changing `configuration.yaml` or your WebRTC add-on's stream list, restart Home Assistant or reload the affected configuration.

Source: [WebRTC streaming to cameras and virtual media players](https://github.com/AlexxIT/WebRTC#stream-to-camera)
