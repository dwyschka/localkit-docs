# Petkit Fresh Element Solo

![Petkit Fresh Element Solo](../public/petkit-elements-solo.png)

::: info ESP32 Device
The Fresh Element Solo runs on an ESP32 chip and supports firmware updates over the air (OTA).
:::

The Petkit Fresh Element Solo is an automatic pet feeder. Localkit exposes its full feature set as Home Assistant entities via MQTT and supports scheduled feeding.

## Installation

This model needs no telnet access and no install script — its firmware is updated over the air (OTA).

Its WiFi credentials and the address of this Localkit server can be handed to it directly with **[Bluetooth Provisioning](../overview/provisioning)**, straight from the panel: no PetKit app, no cloud account and no DNS redirect. After the device has joined, Localkit answers its sign-up and the device appears in the device list.

Localkit's modified firmware is installed afterwards over the air — see [How to Flash Modified Firmware](#how-to-flash-modified-firmware).

## Supported Features

- ✅ Manual feed trigger
- ✅ Feeding schedules
- ✅ Food level warning
- ✅ Editable calibration factor
- ✅ Desiccant tracking and reset
- ✅ Indicator light control
- ✅ Child lock
- ✅ Feed sound prompt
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
| Next Desiccant Change in Days | `durability_in_days` | d | Days remaining until the desiccant packet should be replaced |
| Last Used By | `last_used_by` | — | Name of the pet most recently recognized at the feeder |

## Switches

These appear as **Switch** entities in Home Assistant under the `config` category.

| Name | Technical Name | Default | Description |
|------|---------------|---------|-------------|
| Refill alarm | `food_warn` | On | Sends a notification when the food hopper is running low |
| Food dispense prompt tone | `feed_sound` | Off | Plays a sound when food is dispensed |
| Indicator Light | `light_mode` | Off | Turns the status LED on or off |
| Child lock | `manual_lock` | Off | Locks the physical buttons on the device |
| Multi Config | `multi_config` | On | Firmware multi-config flag |
| Share Open | `share_open` | Off | Firmware share flag |

## Select Controls

These appear as **Select** entities in Home Assistant under the `config` category.

| Name | Technical Name | Options | Default | Description |
|------|---------------|---------|---------|-------------|
| Amount | `amount` | 10, 15, 20, 25, 30, 35, 40, 45, 50 | 10 | Portion size per dispense in grams |

## Number Controls

These appear as **Number** entities in Home Assistant under the `config` category.

| Name | Technical Name | Range | Step | Default | Description |
|------|---------------|-------|------|---------|-------------|
| Calibration Factor | `factor` | 0–100 | 1 | 10 | Grams per portion. The feeder dispenses whole portions (`amount / factor`, rounded down) and reports each one as this many grams; `0` turns the conversion off, so amounts count portions. |
| Desiccant Durability | `desiccant_durability` | 0–90 | 1 | 30 | Expected lifespan of the desiccant packet in days. Used to calculate the next change reminder. |

::: info Calibration Factor
The firmware stores `factor` unchecked: a feeding divides `amount` by it (integer division) into whole portions, and `real_amount` multiplies the portions back. Both steps are skipped when `factor` is `0`, so amounts are then counted in portions unchanged. Set it to your measured portion weight (about 8.9 g on a Fresh Element Solo) so the amounts shown in Home Assistant and the activity log read true. The same value is editable in the device form; the former read-only diagnostic sensor is replaced by this Number entity.
:::

## Activity Events

Feeding and errors are published as one **Event** entity per device — `history_event`, shown as *Activity* — with an `event_type` attribute rather than as binary sensors. Feeders fire `dispense` (with `source` and `success` attributes) and `error_start` / `error_over`. See [Activity Events](../overview/homeassistant#activity-events).

## How to Flash Modified Firmware

1. Open the device detail page in the Localkit Web UI.
2. Start Action **Check OTA**.
3. Reboot the device — Localkit will automatically serve the modified firmware and the device will install it.

The firmware is loaded directly from Localkit, no manual file transfer is needed.

::: warning Flash twice
The ESP32 has a fallback partition. You need to repeat the OTA process twice to ensure the modified firmware is written to both partitions — otherwise the device may boot back into the original firmware after a reboot.
:::

::: info Reverting to stock firmware
Reverting to the original stock firmware is currently not implemented.
:::

## Feeding Schedules

The feeder supports time-based feeding schedules. Each schedule entry defines a time of day and a portion amount. Schedules are stored in dedicated schedule tables and processed by Localkit to trigger feed actions at the configured times.
