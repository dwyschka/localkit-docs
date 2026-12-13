## Home Assistant

It's possible to integrate the Devices in Home Assistant.
The integration is based on MQTT, Autodiscovery is used.

### Configuration
We need to add following Environment-Variables to the Localkit-Container:
```
HOMEASSISTANT_PORT=HOST_PORT  
HOMEASSISTANT_HOST=HOST_IP
HOMEASSISTANT_CLIENT_ID=localkit  
```

Replace IP and Port with your MQTT-Server.

If your MQTT-Broker requires authentication, add following variables too:
````
HOMEASSISTANT_AUTH_USERNAME=USERNAME
HOMEASSISTANT_AUTH_PASSWORD=PASSWORD
````

::: warning Two users required
When using MQTT authorization, two separate users are needed — one for **subscribing** (used by Localkit to receive messages) and one for **publishing** (used by Home Assistant to send commands). Using a single user for both may cause permission errors.
:::

### Further settings

| Variable | Default | Purpose |
|---|---|---|
| `HOMEASSISTANT_DISCOVERY_PREFIX` | `homeassistant` | MQTT discovery prefix. Change it only if your broker uses a different one. |
| `LOCALKIT_HOMEASSISTANT_ENABLE` | `true` | Set to `false` to switch MQTT publishing to Home Assistant off entirely — no discovery, no state, no events. Useful while troubleshooting a broker. |
| `HOMEASSISTANT_TLS_ENABLED` | `false` | Use TLS to the broker. |
| `HOMEASSISTANT_TLS_CA_FILE` / `HOMEASSISTANT_TLS_CA_PATH` | — | CA to verify the broker against. |
| `HOMEASSISTANT_TLS_VERIFY_PEER` / `HOMEASSISTANT_TLS_VERIFY_PEER_NAME` | `false` | Peer verification. Off by default, so a self-signed broker certificate is accepted. |

## Enable
If your Devices are not connected to Home Assistant, ensure the `localkit-homeassistant` service is enabled and running:

![localkit-services.png](../public/localkit-services.png)

Services are started and stopped under **System → Services** in the Web UI: the page lists every s6 service, refreshes every five seconds and offers **Start**, **Stop** and **Restart** (the web server and PHP services are read-only there). `localkit-listen` receives the devices' own MQTT messages and starts with the container. `localkit-homeassistant` publishes discovery and subscribes to the command topics; it ships marked *down*, so start it once under **System → Services** and check there that it keeps running. With `LOCALKIT_HOMEASSISTANT_ENABLE=false`, Localkit neither publishes discovery nor state nor events whatever the service state: the switch is the hard off.

## Entity Types

Localkit publishes devices via MQTT autodiscovery using a broad set of Home Assistant entity types — switches, sensors, binary sensors, buttons, numbers, selects, images, and **event** entities, among others. Each device's documentation lists the exact entities it exposes.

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

The port and path come from `config/camera.php` (`CAMERA_RTSP_PORT`, `CAMERA_RTSP_PATH`) and the URL is derived from the device's IP. Each camera device publishes it as the `stream_url` diagnostic sensor, so read the address from there instead of hard-coding it. Localkit's own panel plays the same stream as MPEG-TS; there is no WebRTC and no stream index to query.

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
