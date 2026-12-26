# Exhaust Air Heat Pump Card

![Exhaust Air Heat Pump Card schematic with example readings](preview.svg)

A Home Assistant dashboard card for the NIBE F372 exhaust-air heat pump. It shows temperatures, fan activity, compressor state, circulation, auxiliary heater output, and optional power from a dedicated meter. The card reads Home Assistant entities from myUplink or the Nibe Heat Pump integration.

## Install from Marketplace

1. Open **Settings → Marketplace → Add from link** and add `dulcilubio/ha-heatpump-card`.
2. Install **Exhaust Air Heat Pump Card** as a dashboard card.
3. Reload your dashboard, add **Exhaust Air Heat Pump Card**, and expand **Sensor mappings** in the visual editor. Choose an entity for each available measurement. You can also use YAML.

```yaml
type: custom:exhaust-air-heat-pump-card
name: NIBE F372
```

### Automatic matching

The card accepts the myUplink binary alarm or a Nibe Heat Pump numeric alarm. With several pumps or both integrations, select the alarm for the device you want. Manual mappings take precedence. With a device registry the card searches that device for known register numbers and sensor names. It uses register metadata only when exposed by Home Assistant. Without the registry it falls back to the alarm's naming prefix. Check **Sensorkopplingar** and map any unmatched readings manually.

Example for a local F372 with renamed entities:

```yaml
type: custom:exhaust-air-heat-pump-card
alarm_entity: sensor.nibe_f372_alarm
entities:
  priority: sensor.nibe_f372_prio
  fan: sensor.nibe_f372_fan_speed_current_43108
  evaporator: sensor.nibe_f372_eb100_bt16_evaporator_temp
  compressor_temp: sensor.nibe_f372_eb100_bt18_compressor_temp
```

Example for myUplink with an optional dedicated power meter:

```yaml
type: custom:exhaust-air-heat-pump-card
alarm_entity: binary_sensor.example_f372_alarm
entities:
  fan: sensor.example_f372_fan
  total_power: sensor.example_heat_pump_power
```

| Key | Reading |
| --- | --- |
| exhaust, extract | BT20 extract air and BT21 exhaust air |
| fan | Fan percentage or operating mode |
| cold_water | Optional incoming domestic cold water temperature sensor, mapped manually |
| suction | BT17 suction line temperature, when available |
| priority | Operating priority, independent of compressor activity |
| evaporator, compressor_temp | BT16 evaporator and BT18 compressor temperatures |
| compressor | Compressor state |
| supply, return | BT2 supply and BT3 return |
| hot_water_top, hot_water | BT7 tank top and BT6 charging |
| outdoor | Outdoor temperature |
| addition | Auxiliary heater output in kW |
| addition_state | Auxiliary heater status |
| circulation | GP1 circulation pump status |
| current_be1, current_be2, current_be3 | Optional household phase currents in A for load monitoring |
| total_power | Optional dedicated electrical power meter |
| alarm | Binary alarm or numeric code (0 means clear) |

The tap and blue inlet show the domestic water circuit. The tap symbol does not indicate flow. BT7 is tank temperature, not tap temperature. Map a separate inlet probe under `entities.cold_water`. The schematic hides missing BT16, BT17, BT18 and inlet readings.

The fan animation uses a direct percentage from myUplink when available. For a local F372, enable the current fan mode (43108) and the five exhaust fan settings (47265 through 47261). NORMAL and FAN MODE 1–4 select the corresponding setpoint from the same device. An asterisk marks a configured percentage rather than measured speed. Zero stops the animation. Missing or invalid settings leave the mode visible without animation.

For manual mapping under `entities`, use `fan` for current mode or direct percentage and `fan_normal`, `fan_1`, `fan_2`, `fan_3`, `fan_4` for the percentage settings. The card only reads these values. Use BT3 from the same heating circuit as BT2. Keep the auxiliary heater status separate from its power in kW.

BE1–BE3 are optional household current sensors for load monitoring. Zero readings are valid and can occur with no sensors connected. The card does not use them to estimate heat pump consumption. Use a dedicated W or kW meter for total_power. The card never controls load limiting.

Open [the smoke test](tests/card.html) from a local checkout in a browser. It displays PASS after checking simulated local and myUplink data, manual overrides and device isolation.

### Temperature placement and trends

The red supply (BT2) and blue return (BT3) show the calculated supply target (`supply_target`, register 43009) and the difference BT2 − BT3. BT7 and BT6 sit next to the top and charging region of the tank.

Arrows compare numerical readings to approximately five minutes ago. ↑ means rising, ↓ falling and → stable. The temperature threshold is 0.2 °C. On opening or returning to the dashboard, the card requests five minutes of Home Assistant history for mapped numeric readings in one batch. The live window then advances locally. If Recorder is unavailable, inaccessible or missing readings, arrows appear once enough live samples have accumulated.

### Data age and arrow colors

Red ↑ means rising, blue ↓ falling and gray → stable. Arrow size follows the value. The small green dot pulses when the newest temperature report is less than five minutes old and the mapped temperature inputs used for this check are available. If Home Assistant only exposes update times, the label says **Ändring** (last update). This is an indication of recent activity, not a guarantee that every sensor is fresh. Amber indicates older or incomplete data. Gray means disconnected or unknown. Age is recalculated every 30 seconds. Reduced motion and disabling animation stop the pulse.

### Optional controls

The card is read-only by default. In the visual editor enable **Show control panel** and select the writable entities for your own pump. Leave any unwanted control unmapped. Example:

```yaml
type: custom:exhaust-air-heat-pump-card
show_controls: true
heat_entity: number.nibe_f372_heat_offset_s1
water_entity: select.nibe_f372_hot_water_comfort_mode
fan_entity: select.nibe_f372_fan_mode
price_entity: sensor.nibe_f372_smart_price_adaption_heating_offset
```

The plus and minus buttons adjust the heating curve offset by one configured step, within the entity limits. This is not a room temperature in degrees. Hot water and ventilation use the options reported by the selected entities. Each press sends a Home Assistant service call. The card displays reported states and never writes when loading. Smart Price Adaption is informational. Home Assistant permissions apply.

## 1.5.0 · Optional humidity and shower boost

The top panel shows hot water, supply temperature and fan level. Tap **Så arbetar pumpen** to collapse the schematic. Fan targets are identified separately from measured speeds.

Add these example mappings under the existing card's `entities` key. Replace the IDs with your own. The humidity panel stays hidden until a valid reading between 0 and 100 is available. Each additional measurement is optional.

```yaml
entities:
  humidity: sensor.exhaust_relative_humidity
  humidity_rate: sensor.exhaust_relative_rate
  absolute_humidity: sensor.exhaust_absolute_humidity
  absolute_rate: sensor.exhaust_absolute_rate
  shower_until: sensor.shower_boost_end
```

Rates use percentage points/min and g/m³/min respectively. Absolute humidity uses g/m³. Use a numeric Unix timestamp in seconds for the boost deadline, or 0 when inactive. The countdown shows maximum remaining time. Your own Home Assistant automation handles ventilation and computes the sensors. The humidity panel only reads these values. Existing configurations need no new mappings.
