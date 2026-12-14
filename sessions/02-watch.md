# 02 / Five sessions everywhere except on my wrist

**One T3 thread.** The parent selected GPT-6.3 Astra. Across the thread, T3 recorded 19 direct child starts. Their first model selections were 16 Opus 5.5, two Gemini 4 Neon and one GPT-6.3 Astra. They did different jobs over the life of the thread. They weren't all running at once.

## The prompt really does say “farming”

**Verbatim**

```text
Make “T3code for farming” bro start mega cooking this has to be amazing
```

**Verbatim**

```text
Bro you have the whole night to really boil the ocean with this one to make it truly amazing unique mind blowing and disruptive . I want to be productive tomorrow. Let’s fucking go
```

**Verbatim**

```text
ask opus and neon to make the ui truly OMG WOW and remember less is more
```

This was a watch companion for T3. The first reports covered a dashboard, keyboard, thread reader and a separate activity field. Installing files on the device and reading the bytes back succeeded. Then the actual device had something to say.

**Verbatim**

```text
Also the Garmin app says “riprova” it’s as if it’s not connected
```

“Riprova” means “try again.” The phone could reach the coding app but the companion used a separate endpoint. A network change addressed that path. The next bug was much more interesting.

## A successful sync with the wrong answer

**Redacted**

```text
unplugged and opened it, can you check if it synced? I see 0 running and 0 waiting and 6 threads, it's like it's reading an outdated/unsynced version of t3? the data is correct but it's not truly up to date, only 2 projects show [two project names]
also turn "Ask claude" into quick chat so that if you have t3code it lands t3code session with whatever default model the user has (or can select it from the garmin app easily instead too).
the messages are just unreadable.
```

The agent widened the local catalog, compared it to the local CLI and reported a match. **Eight threads, two running, zero waiting.** It also reported that the watch had synced. Every one of those facts could be true.

**Verbatim**

```text
I love that line make sure you save it as well as the articles.
One issue still is that it shows only what's running on my main macbook and not what's running on all the other machines despite the fact they are all available on t3code on every machine (I see 5 working sessions everywhere, every t3code on every machine, except on the garmin).
It would be great if you could set up an environment where you can actually test what I actually see on my garmin so that you can do end to end testing with my real data as a real picky user would.
```

That is the bug report worth keeping. It names two displays, a simultaneous count and the precise mismatch. It also asks for a way to see the problem again after the fix.

The CLI returned one computer’s projects. The desktop combined linked environments. Verifying one against the other required defining the set of environments first.

| Snapshot after the change | Running | Waiting | Threads |
|---|---:|---:|---:|
| Local | 2 | 0 | 8 |
| Peer A | 1 | 0 | 1 |
| Peer B | 2 | 1 | 6 |
| **Combined** | **5** | **1** | **15** |

The session reported matching all 15 thread identities, plus 27 bridge tests and 15 watch tests. It exercised the native simulator with a read-only view of live data. The bridge could read remote work. Sending stayed limited to approved local projects. A fresh physical sync after the bridge restart was still unverified in that report.

## The regression test I'd keep

Use a distinct pair of environment and thread IDs for every row. Compare sets before totals. Drop one worker mid-read. The UI should show an incomplete result. A missing worker with one waiting thread is exactly how a dashboard can tell you it's safe to put the phone away when it isn't.

## In the same thread, a detour through the launch story

**Verbatim**

```text
I want amazing english copywriting.
as a fun excercise and final review, you can write a tech article/theo blog post/x post talking about this "t3code for garmin" explaining why it's amazing, not something you "can't go on the slopes with" or something that replaces t3code or t3mobile or even does its job, but something a skier and tokenmaxxer will love bringing and installing on the garmin because it's so cool
```

**Verbatim**

```text
how do we release this to everybody? do the article/blog-post again and have it written both by astra subagent and neon subagent and compare gaps, differences and implement all that seems nice and disruptive (product must make users truly happy! like t3code, everybody is addicted to t3code)
```

**Redacted**

```text
bro can we make it work on all garmins? why limit ourselves to the [watch model]?
[... cut ...]
```

The follow-up report separated 121 supported app profiles, 69 activity-field profiles and 320 simulator checks on 20 representative devices. These are three different claims. The packaging decision had expanded into a compatibility investigation.

[Next · The swipe UI that couldn't go back](03-swipe.md)
