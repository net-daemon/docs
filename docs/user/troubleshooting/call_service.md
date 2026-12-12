---
id: trouble_call_service
title: Service calls
---

## CallService does not affect the device/entity/area

There are a number of reasons service calls using `CallService` does not work when you use it indirectly through `TurnOn/TurnOff` methods.

### Problems with the actual device/entity

In Home Assistant, open **Developer tools → Actions** and run the same action
with the same parameters as your NetDaemon app. If the device responds,
check the logs and inspect the event from NetDaemon.

### Check the logs

If you do faulty service calls it would normally log an error. Please check your add-on log, container log, or the log where you run the NetDaemon runtime.

### Check the service calls that are created from NetDaemon

1. In Home Assistant, open **Developer tools → Events**.
2. Under **Listen to events**, enter `call_service` and select **Start listening**.
3. Trigger the automation and look for the matching event. Stop listening when you have captured it.

For example, turning on the office light produces an event like this one.

```json title="call_service event excerpt"
{
  "event_type": "call_service",
  "data": {
    "domain": "light",
    "service": "turn_on",
    "service_data": {
      "entity_id": ["light.office"]
    }
  }
}
```

Check that the domain, service and target entity match the call in your app.
