---
title: "PETKIT Bluetooth Devices: W5 and K3"
description: "How Localkit reaches PETKIT Bluetooth devices like the W5 fountain and the K3 spray through a nearby PETKIT device acting as a BLE proxy."
---

# Getting Started with Bluetooth Devices


Localkit supports Petkit devices that communicate via Bluetooth Low Energy (BLE). Depending on the device, Localkit can both receive data and send commands.

## How BLE Integration Works

Petkit BLE devices (K3, W5) do not connect to Wi-Fi directly. Instead, they broadcast BLE advertisements that are picked up by a nearby Petkit device acting as a **BLE proxy**.

The proxy device forwards the BLE data to Localkit over MQTT. Localkit decodes the payload and publishes the device state as Home Assistant entities. Commands (where supported) travel the same route in reverse: Localkit sends a BLE frame to the proxy, which writes it to the device.

## Requirements

- At least one WiFi-capable Petkit device configured in Localkit acting as the BLE proxy. Every supported WiFi device can act as a proxy: Pura Max, Fresh Element 3, Fresh Element Solo, Yumshare Dual, Yumshare Solo (Gen 1 and Gen 2), Purobot Crystal, Purobot Max, Purobot Ultra and Eversweet Ultra.
- The BLE device must be **within Bluetooth range** of the proxy device.
- The BLE device must be **linked** to the proxy in Localkit (set via the device's Link With setting).
- The proxy polls the BLE device for status at a configurable **interval** (minutes, minimum 10, default 240). For the W5 you can also press **Refresh Device Data** to request an immediate update.

The interval and the **Link With** proxy are edited in the Bluetooth device's form, under *Proxy Settings* (the interval field is hidden for the K3). On a linked W5, **Refresh Device Data** and **Reset Filter** are available on the device's row in the Bluetooth Devices list and as Home Assistant buttons; both are hidden until a proxy is linked.

## Supported Bluetooth Devices

| Device | Description |
|--------|-------------|
| [Petkit K3](./k3) | Odor spray, pairs with and is triggered by the Pura Max (read-only) |
| [Petkit W5](./w5) | Smart water fountain — full control (power, mode, filter reset) via any proxy |

## Bluetooth Devices in Home Assistant

Each BLE device appears in Home Assistant as its own device, with the proxy it is linked to named in the `link_with` diagnostic sensor. The W5 publishes switches, a select, buttons and read-only telemetry; the K3 only publishes read-only sensors.

## Limitations

- If the proxy device goes offline, BLE device state will no longer update.
- Multiple BLE devices can be linked to the same proxy.
- The K3 is read-only and can only be linked to a Pura Max; the W5 supports commands and can be linked to any proxy-capable device.
- **BLE devices cannot be set up with [Bluetooth Provisioning](../overview/provisioning).** They have no WiFi to configure; the wizard says so and asks you to link them from their proxy instead.
