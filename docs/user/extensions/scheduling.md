---
id: extensions_scheduling
title: Scheduling
---

Many applications require some sort of scheduled or periodic tasks to be executed, such as switching off lights at a specific time.

There are several ways to do this in .NET that may or may not be suitable for use in NetDaemon apps. NetDaemon has an extension that supports scheduling based on the standard `System.Reactive.Concurrency.IScheduler` interface. It is recommended to use this extension for scheduling tasks as it will automatically cancel them when an app is stopped, and it adds support for Cron expressions.

### Setup

If you use the NetDaemon project template you will already have the scheduler available and you can skip this setup.

To set up the scheduler manually you should:

* Include the NetDaemon.Extensions.Scheduling nuget package

```ps
Install-Package NetDaemon.Extensions.Scheduling 
```

* Make sure to call `.AddNetDaemonScheduler()` on the `ServiceCollection` in the hosts Program.cs

```csharp
.ConfigureServices((_, services) =>
    services
        .AddAppsFromAssembly(Assembly.GetExecutingAssembly())
        .AddNetDaemonStateManager()
        .AddNetDaemonScheduler()
```

* If you want to schedule based on Sun Events (e.g. trigger at sunrise/sunset), then also register the SunEventsScheduler:

```csharp
.ConfigureServices((_, services) =>
    services
        .AddAppsFromAssembly(Assembly.GetExecutingAssembly())
        .AddNetDaemonStateManager()
        .AddNetDaemonScheduler()
        .AddSunEventScheduler(latitude, longitude)
```

### Injecting the scheduler

You can get an instance of the `IScheduler` interface by simply injecting it into your apps constructor:

```csharp
using System.Reactive.Concurrency;

[NetDaemonApp]
class MyApp(IScheduler scheduler)
{ }
```

The scheduler you will receive is based on the `System.Reactive.Concurrency.DefaultScheduler.Instance`. This scheduler is however wrapped with additional behavior that will make sure that any tasks you schedule on this scheduler will be cancelled when the application is stopped. It will also log exceptions from scheduled tasks to the configured `ILogger`.

:::note

__IScheduler.Now always returns UTC. Use `Now.LocalDateTime` to get the current local time.__

:::

For Sun Events, inject the `ISunEventScheduler` instance into your app.

```csharp
using NetDaemon.Extensions.Scheduler.SunEvents;

[NetDaemonApp]
class MyApp(ISunEventScheduler sunEventScheduler)
{ }
```

### Using the Scheduler

The `System.Reactive.Concurrency.Scheduler` namespace provides several extension methods for `IScheduler` that allow you to schedule tasks at a specific time, after a specific `TimeSpan`, or periodically. You can use these framework provided methods directly on the scheduler you received via the constructor and they will be scheduled using the cancellation and logging behavior.

For example, to turn off the lights in my living in 2 minutes from now I can use:

```csharp
scheduler.Schedule(TimeSpan.FromMinutes(2), () => entities.Light.Living.TurnOff());
```

Scheduling periodic jobs using the default scheduling methods have some limitations:

* Setting up more advanced schedules can be complicated.
* Daylight savings time can cause problems when running jobs at a specific time of a day.
* When a job throws an exception it will be logged, but subsequent jobs of this schedule will not be executed.

As a more convenient way to schedule periodic tasks, the NetDaemon Scheduling Extensions provides an extension method `ScheduleCron()`. It can be used like this:

```csharp
public CronSchedulingApp(IHaContext ha, IScheduler scheduler)
{
    var entities = new Entities(ha); 
    scheduler.ScheduleCron("45 23 * * *", () => entities.Light.Living.TurnOff());
}
```

Which will turn off the living room light at 23:45 each day.

The first argument of this method is a [Cron expression](https://en.wikipedia.org/wiki/Cron) that describes the pattern of the schedule. These expressions can meet a large variety of scheduling demands. This Cron expression will be evaluated using the local timezone that is setup for your environment.

The `ScheduleCron()` extension method uses [Cronos](https://github.com/HangfireIO/Cronos) to parse your Cron expression. See its docs for the exact specification.

To schedule with a precision of seconds, use a Cron expression with six fields, where the first field is the second, and pass `hasSeconds: true`:

```csharp
// Every 30 seconds
scheduler.ScheduleCron("*/30 * * * * *", () => entities.Light.Living.Toggle(), hasSeconds: true);
```

`ScheduleCron()` returns an `IDisposable`. Dispose it to cancel the schedule.

### Run periodically from a start time

The `RunEvery()` extension method on `IScheduler` runs an action periodically, starting at a given time:

```csharp
// Every hour, starting at the next full hour
var now = scheduler.Now;
var nextHour = new DateTimeOffset(now.Year, now.Month, now.Day, now.Hour, 0, 0, now.Offset).AddHours(1);
scheduler.RunEvery(TimeSpan.FromHours(1), nextHour, () => entities.Light.Living.TurnOff());
```

### Sun Events

The `ISunEventScheduler` enables triggering an event at Dawn, Sunrise, Sunset and Dusk. The specific times are calculated everyday based on the coordinates you provide when registering the service with `AddSunEventScheduler(latitude, longitude)`.

| Method | Runs the action |
|---|---|
| `RunAtDawn(Action action)` | at civil dawn |
| `RunAtSunrise(Action action)` | at sunrise |
| `RunAtSunset(Action action)` | at sunset |
| `RunAtDusk(Action action)` | at civil dusk |

Each method returns an `IDisposable`. Dispose it to cancel the schedule.

```csharp
public SunriseSchedulingApp(IHaContext ha, ISunEventScheduler scheduler)
{
    var entities = new Entities(ha); 
    scheduler.RunAtSunrise(() => entities.Light.Patio.TurnOff());
}
```

### INetDaemonScheduler

`AddNetDaemonScheduler()` also registers `INetDaemonScheduler`, a simpler alternative to the `IScheduler` extension methods. Inject it into your app like `IScheduler`:

| Member | Description |
|---|---|
| `RunIn(TimeSpan timespan, Action action)` | Runs the action once, after `timespan` |
| `RunAt(DateTimeOffset timeOffset, Action action)` | Runs the action once, at `timeOffset` |
| `RunEvery(TimeSpan period, Action action)` | Runs the action every `period` |
| `RunEvery(TimeSpan period, DateTimeOffset startTime, Action action)` | Runs the action every `period`, starting at `startTime` |
| `Now` | The current time of the scheduler |

Each `Run...` method returns an `IDisposable`. Dispose it to cancel the schedule. If the action throws an exception, the exception is logged and a periodic schedule keeps running. After the app stops, scheduled actions no longer run.

```csharp
using NetDaemon.Extensions.Scheduler;

[NetDaemonApp]
class MyApp
{
    public MyApp(IHaContext ha, INetDaemonScheduler scheduler)
    {
        var entities = new Entities(ha);
        scheduler.RunEvery(TimeSpan.FromMinutes(5), () => entities.Light.Living.Toggle());
    }
}
```

## Unit testing scheduling apps

Timing in some apps can be pretty complicated. It can therefore be useful to create unit tests for your schedules. For this purpose there is a special version of the `IScheduler` interface implemented by `Microsoft.Reactive.Testing.TestScheduler` in the `Microsoft.Reactive.Testing` nuget package.

This scheduler allows you to do time traveling in unit tests:

```csharp
[Fact]
public void TestCron()
{
    var haContextMoq = new Mock<IHaContext>();

    var testScheduler = new Microsoft.Reactive.Testing.TestScheduler();
    testScheduler.AdvanceTo(new DateTime(2020, 2, 1, 23, 44, 0).ToUniversalTime().Ticks);

    var app = new CronSchedulingApp(haContextMoq.Object, testScheduler);

    haContextMoq.VerifyNoOtherCalls();
    testScheduler.AdvanceBy(TimeSpan.FromMinutes(1).Ticks);
    
    haContextMoq.Verify(h => h.CallService("light", "turn_off",
        It.Is<ServiceTarget>(s => s.EntityIds!.Single() == "light.living"),
        It.IsAny<LightTurnOffParameters>()));
}
```

The `TestScheduler` is initially setup to `23:44` local time, just before the lights are supposed to be turned off. The test code then creates an instance of our `CronSchedulingApp` and passes it a mock of the `IHaContext` and the `TestScheduler`. Initially no calls should be made on the `IHaContext`. But when the `TestScheduler` advances 1 minute we expect the app to call `CallService` on the `IHaContext` to turn off the lights in the living room.
